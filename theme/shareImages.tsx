// The picture each page shows when a link to it is shared (its Open Graph
// image): <page>-og-image.jpg, drawn from components/ogImage.tsx every time
// the site is built, so it always has the page's current title, description,
// group and banner. A new chapter with a banner gets a picture with that
// banner, with nothing else to do.
//
// It takes the place of Quartz's og-image plugin (off in quartz.config.yaml),
// which writes WebP at quality 40: LinkedIn and others show no WebP picture,
// and that quality blurs a banner's thin lines. This one writes JPEG (about
// 50 KB, under WhatsApp's limit). It keeps that plugin's name, which tells
// Quartz's <head> not to point at a default picture.
//
// Satori draws the picture with the Inter files in share-fonts/ (it reads no
// WOFF2, the site's own fonts), and sharp turns it into a JPEG. Satori is not
// one of Quartz's packages: the deploy workflow and dev.sh install it, at the
// version in satori-version.txt.

import satori from "satori"
import sharp from "sharp"
import { readFileSync } from "node:fs"
import path from "node:path"
import type { QuartzEmitterPluginInstance } from "../quartz/plugins/types"
import type { QuartzPluginData } from "../quartz/plugins/vfile"
import type { BuildCtx } from "../quartz/util/ctx"
import { write } from "../quartz/plugins/emitters/helpers"
import { unescapeHTML } from "../quartz/util/escape"
import type { FullSlug } from "../quartz/util/path"
import { chapterGroups } from "./components/chapters"
import { pictureOf } from "./components/PageHeader"
import { BAND, BANNER, HEIGHT, ShareImage, WIDTH, svgUri } from "./components/ogImage"

export interface ShareImagesOptions {
  /** The home page's picture: the hero's heading (its accent in purple), a line, and the hero's picture. */
  home: { heading: string; accent?: string; text: string; image?: string }
}

/** The page whose picture a page without its own uses (a folder page, "Not found"). */
const HOME = "index"
const imageOf = (slug: string) => `${slug}-og-image`

// A banner's colours in the dark band: custom.scss, .cs-band-picture, with
// --band at the dark theme's purple and --band-pane at #181220. Keep them in step.
const PANE = "#181220"
/** color-mix(in srgb, rgb(var(--band)) 7%, var(--band-pane)), worked out. */
const PANE_FILL = "#221a30"
const BAND_CSS = [
  `.pane{fill:${PANE_FILL};stroke:rgba(${BAND},.55);stroke-width:1}`,
  `.tint{fill:rgba(${BAND},.16);stroke:rgba(${BAND},.5);stroke-width:1}`,
  `.hit{fill:rgba(${BAND},.24);stroke:rgba(${BAND},.7);stroke-width:1}`,
  `.soft{fill:rgba(${BAND},.1)}`,
  `.solid{fill:rgb(${BAND})}`,
  `.bar{fill:rgba(${BAND},.85)}`,
  `.line{fill:rgba(${BAND},.38)}`,
  `.glyph{fill:none;stroke:rgb(${BAND});stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`,
  `.glyph.bold{stroke-width:2.6}`,
  `.glyph.dim{stroke:rgba(${BAND},.6)}`,
  `.ink{fill:none;stroke:rgb(${BAND});stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}`,
  `.ink.dim{stroke:rgba(${BAND},.45)}`,
  `.cursor{fill:rgb(${BAND});stroke:${PANE};stroke-width:1.6;stroke-linejoin:round}`,
  `.lens{fill:${PANE};stroke:rgb(${BAND});stroke-width:2.6}`,
].join("")

/**
 * A banner, coloured, with its view grown to the picture's full height: on the
 * page the band cuts off what is drawn above and below its box, and here the
 * picture's edges do, with the box in the middle.
 */
function banner(svg: string) {
  const [, w, h] = /viewBox="0 0 (\S+) (\S+)"/.exec(svg) ?? []
  const viewWidth = Number(w) || BANNER.viewWidth
  const viewHeight = Number(h) || BANNER.viewHeight
  const scale = BANNER.width / viewWidth
  const top = (HEIGHT / scale - viewHeight) / 2
  const coloured = svg
    // Colours a shape gives itself in a style attribute, in the browser's terms.
    .replaceAll("color-mix(in srgb, rgb(var(--band)) 7%, var(--band-pane))", PANE_FILL)
    .replaceAll("var(--band-pane)", PANE)
    .replaceAll("var(--band)", BAND)
    .replace(/viewBox="0 0 \S+ \S+"/, `viewBox="0 ${-top} ${viewWidth} ${HEIGHT / scale}"`)
    .replace(/<svg\b([^>]*)>/, `<svg$1 color="rgb(${BAND})"><style>${BAND_CSS}</style>`)
  return { src: svgUri(coloured), kind: "banner" as const, width: BANNER.width, height: HEIGHT }
}

/** The home page's picture, an SVG in quartz/static/, at its own ratio. */
function hero(file: string) {
  const svg = readFileSync(path.join("quartz", "static", file), "utf8")
  const [, w, h] = /viewBox="\S+ \S+ (\S+) (\S+)"/.exec(svg) ?? []
  return { src: svgUri(svg), kind: "hero" as const, width: Number(w), height: Number(h) }
}

let assets: { fonts: Parameters<typeof satori>[1]["fonts"]; logo: string } | undefined
function load() {
  assets ??= {
    fonts: ([400, 600, 700] as const).map((weight) => ({
      name: "Inter",
      weight,
      style: "normal" as const,
      data: readFileSync(path.join("theme", "share-fonts", `Inter-${weight}.ttf`)),
    })),
    logo: svgUri(readFileSync(path.join("quartz", "static", "logo.svg"), "utf8")),
  }
  return assets
}

async function render(ctx: BuildCtx, page: QuartzPluginData, allFiles: QuartzPluginData[], opts: ShareImagesOptions) {
  const slug = page.slug as string
  const cfg = ctx.cfg.configuration
  const { fonts, logo } = load()
  const site = { logo, siteName: cfg.pageTitle, address: cfg.baseUrl ?? "" }

  let image: ShareImage
  if (slug === HOME) {
    const { heading, accent, text, image: picture } = opts.home
    image = { ...site, title: heading, accent, description: text, picture: picture ? hero(picture) : undefined }
  } else {
    // The same words as the page's <head> (Quartz's Head.tsx).
    const description =
      page.frontmatter?.socialDescription ?? page.frontmatter?.description ?? unescapeHTML(page.description?.trim() ?? "")
    const picture = pictureOf(slug)
    image = {
      ...site,
      eyebrow: chapterGroups(allFiles).find((group) => group.chapters.some((chapter) => chapter.slug === slug))?.title,
      title: String(page.frontmatter?.title ?? ""),
      description: String(description ?? ""),
      picture: picture ? banner(picture) : undefined,
    }
  }

  const svg = await satori(ShareImage(image) as never, { width: WIDTH, height: HEIGHT, fonts })
  const jpeg = await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
  return write({ ctx, slug: imageOf(slug) as FullSlug, ext: ".jpg", content: jpeg })
}

export const ShareImages = (opts: ShareImagesOptions): QuartzEmitterPluginInstance => ({
  name: "CustomOgImages",
  async *emit(ctx, content) {
    const allFiles = content.map(([, file]) => file.data)
    for (const page of allFiles) {
      if (page.slug) yield await render(ctx, page, allFiles, opts)
    }
  },
  async *partialEmit(ctx, content, _resources, changeEvents) {
    const allFiles = content.map(([, file]) => file.data)
    for (const { type, file } of changeEvents) {
      if (file?.data.slug && (type === "add" || type === "change")) yield await render(ctx, file.data, allFiles, opts)
    }
  },
  externalResources(ctx) {
    const baseUrl = ctx.cfg.configuration.baseUrl
    if (!baseUrl) return {}
    return {
      additionalHead: [
        (page: QuartzPluginData) => {
          // A page made from a file has its own picture; the others (a folder
          // page, "Not found") show the home page's.
          const url = `https://${baseUrl}/${imageOf(page.filePath ? (page.slug as string) : HOME)}.jpg`
          return (
            <>
              <meta property="og:site_name" content={ctx.cfg.configuration.pageTitle} />
              <meta property="og:image" content={url} />
              <meta property="og:image:secure_url" content={url} />
              <meta property="og:image:type" content="image/jpeg" />
              <meta property="og:image:width" content={String(WIDTH)} />
              <meta property="og:image:height" content={String(HEIGHT)} />
              <meta name="twitter:image" content={url} />
            </>
          )
        },
      ],
    }
  },
})
