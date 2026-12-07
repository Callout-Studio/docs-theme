// The top of the home page: the tagline, the two buttons, and a picture in an
// Obsidian window (the user guide's shows the three callout forms, the
// internal docs' the plugin's core loop). Other pages render nothing.
//
// The picture is an SVG written into the page itself rather than loaded as a
// file: it is the largest thing on the first screen, and a separate request
// would delay the moment the page looks ready.

import { readFileSync } from "node:fs"
import path from "node:path"
import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../../quartz/components/types"
import type { FullSlug } from "../../quartz/util/path"
import { Icon } from "./icons"

// Both pictures draw their window from y=24 to y=457 of a 519-high view. The
// page shows only the top 438 of it, so the panel's lower edge cuts the window
// off above its own bottom edge and rounded corners: it looks like it carries
// on below the panel.
const PICTURE_HEIGHT = 438

/** The SVG with its ids prefixed, so they cannot clash with the page's own. */
function inlineSvg(file: string, prefix: string): string {
  let svg = readFileSync(path.join("quartz", "static", file), "utf8").replace(/^<\?xml[^>]*>\s*/, "")
  // Crop the view; without width and height the box takes the view's ratio.
  svg = svg.replace(/^<svg\b[^>]*>/, (tag) =>
    tag
      .replace(/\s(?:width|height)="[^"]*"/g, "")
      .replace(/viewBox="0 0 (\S+) \S+"/, (_, width) => `viewBox="0 0 ${width} ${PICTURE_HEIGHT}"`),
  )
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    svg = svg
      .replace(new RegExp(`\\sid="${escaped}"`, "g"), ` id="${prefix}${id}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "g"), `url(#${prefix}${id})`)
      .replace(new RegExp(`href="#${escaped}"`, "g"), `href="#${prefix}${id}"`)
      .replace(new RegExp(`(aria-labelledby="[^"]*)\\b${escaped}\\b`, "g"), `$1${prefix}${id}`)
  }
  // Quartz's base styles color every <text> on the page (fill: var(--darkgray)),
  // which beats a fill attribute; an inline style keeps the picture's own.
  svg = svg.replace(/<text\b[^>]*>/g, (tag) => {
    const fill = /\sfill="([^"]+)"/.exec(tag)?.[1]
    if (!fill) return tag
    return /\sstyle="/.test(tag)
      ? tag.replace(/\sstyle="/, ` style="fill:${fill};`)
      : tag.replace(/>$/, ` style="fill:${fill}">`)
  })
  return svg.replace("<svg ", '<svg class="cs-hero-art" ')
}


interface Options {
  eyebrow: string
  /** The heading, and the words at its end drawn in the accent colour. */
  title: string
  titleAccent: string
  lead: string
  primary: { text: string; href: string }
  secondary: { text: string; href: string; icon: "star" | "github" }
  /** An SVG in the site's theme/static/, which names itself (<title> and <desc>). */
  image: string
}

export default ((opts: Options) => {
  let art: string | undefined
  const HomeHero: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    const slug = fileData.slug as FullSlug
    if (slug !== "index") return null
    art ??= inlineSvg(opts.image, "cs-hero-art-")
    return (
      <section class="cs-hero" aria-labelledby="cs-hero-title">
        <div class="cs-hero-text">
          <p class="cs-hero-eyebrow">
            <Icon name="brush" class="cs-hero-brush" />
            <span>{opts.eyebrow}</span>
          </p>
          <h1 id="cs-hero-title">
            {opts.title} <span class="cs-hero-accent">{opts.titleAccent}</span>
          </h1>
          <p class="cs-hero-lead">{opts.lead}</p>
          <div class="cs-hero-actions">
            <a class="cs-button cs-button-primary" href={opts.primary.href}>
              {opts.primary.text}
            </a>
            <a class="cs-button" href={opts.secondary.href}>
              <Icon name={opts.secondary.icon} />
              {opts.secondary.text}
            </a>
          </div>
        </div>
        <div class="cs-hero-picture" dangerouslySetInnerHTML={{ __html: art }} />
      </section>
    )
  }
  return HomeHero
}) satisfies QuartzComponentConstructor<Options>
