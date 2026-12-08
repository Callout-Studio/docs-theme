// Everything the two docs sites build the same way. Each site's quartz.ts only
// gives its own texts and links:
//
//   import { createSite } from "./theme/site"
//   const site = await createSite({ … })
//   export default site.config
//   export const layout = site.layout
//
// assemble.mjs copies theme/ next to that quartz.ts, so the paths below are the
// ones inside the Quartz folder.

import { loadQuartzConfig, loadQuartzLayout } from "../quartz/plugins/loader/config-loader"
import ChapterNav from "./components/ChapterNav"
import CodeCopy from "./components/CodeCopy"
import DarkOnly from "./components/DarkOnly"
import DragScroll from "./components/DragScroll"
import FocusRing from "./components/FocusRing"
import Folds from "./components/Folds"
import GraphExtras from "./components/GraphExtras"
import HeadingLink from "./components/HeadingLink"
import HomeHero from "./components/HomeHero"
import IconMotion from "./components/IconMotion"
import NotFound from "./components/NotFound"
import PageActions from "./components/PageActions"
import PageHeader from "./components/PageHeader"
import RailToggle from "./components/RailToggle"
import { ScrollAreas } from "./components/ScrollArea"
import SearchResults from "./components/SearchResults"
import TableOfContents from "./components/TableOfContents"
import Tooltip from "./components/Tooltip"
import TopLayer from "./components/TopLayer"
import { ChapterGroups } from "./chapterGroups"
import { FontPreload } from "./fontPreload"
import { HeadingAnchors } from "./headingAnchors"
import { LazyImages } from "./lazyImages"
import { ShareImages } from "./shareImages"
import { ShortCode } from "./shortCode"
import { SiteIcons } from "./siteIcons"

type Options<T extends (...args: never[]) => unknown> = NonNullable<Parameters<T>[0]>

export interface SiteOptions {
  /** owner/name of the repository the pages are written in. */
  repository: string
  /** Its default branch, for the "edit" and "history" links. */
  branch: string
  /** The share picture of the home page: the heading (its end in purple when
   * it is the hero's accent) and the hero's picture. See shareImages.tsx.
   * `text` is no longer drawn: the chat app prints the page's description. */
  ogImage: { heading: string; text?: string }
  /** Whether the home page leaves out its chapter tables, which the chapter
   * list beside every page shows anyway (chapterGroups.ts). */
  hideChapterTables: boolean
  /** The full graph's title, above its legend: "Map of the guide". */
  graphTitle: string
  /** The page for an address that does not exist: see components/NotFound.tsx. */
  notFound: Omit<Options<typeof NotFound>, "repository">
  /** The site's own group of links in the right-hand column, if it has one. */
  rail?: Options<typeof PageActions>["extra"]
  /** Whether that group stands in place of the Help group. */
  railReplacesHelp?: boolean
  /** The top of the home page: see components/HomeHero.tsx. */
  hero: Options<typeof HomeHero>
}

export async function createSite(site: SiteOptions) {
  const { repository, branch } = site

  const config = await loadQuartzConfig()
  config.plugins.transformers.push(
    ChapterGroups({ hideOnHome: site.hideChapterTables }),
    HeadingAnchors(),
    LazyImages(),
    ShortCode(),
    FontPreload(),
    SiteIcons(),
  )

  // The picture shown when a page is shared, in place of Quartz's og-image
  // plugin (off in quartz.config.yaml): see shareImages.tsx.
  const { heading } = site.ogImage
  const accent = heading.endsWith(site.hero.titleAccent) ? site.hero.titleAccent : undefined
  config.plugins.emitters.push(ShareImages({ home: { heading, accent, image: site.hero.image } }))

  // The page for an address that does not exist (404.html) is the site's own,
  // in place of Quartz's bare heading.
  const notFound = config.plugins.pageTypes?.find((pageType) => pageType.name === "404")
  if (notFound) {
    notFound.body = () => NotFound({ ...site.notFound, repository })
  }

  // The layout quartz.config.yaml builds, with the site's components added.
  // The components that only bring a script (they draw nothing) go at the end
  // of the left column, once each. There is no footer.
  const base = await loadQuartzLayout()
  const layout = await loadQuartzLayout({
    defaults: {
      left: [
        ...(base.defaults.left ?? []),
        ChapterNav(),
        DarkOnly(),
        FocusRing(),
        TopLayer(),
        SearchResults(),
        ScrollAreas(),
        IconMotion(),
        CodeCopy(),
        HeadingLink(),
        Folds(),
        DragScroll(),
        GraphExtras({ title: site.graphTitle }),
        Tooltip(),
      ],
      // The button that hides this column, then the table of contents, the
      // graph and the page's links, in groups. The table of contents is the
      // site's own (components/TableOfContents.tsx): Quartz's, which its plugin
      // places by itself, is left out.
      right: [
        RailToggle(),
        TableOfContents(),
        ...(base.defaults.right ?? []).filter((component) => component.name !== "TableOfContents"),
        PageActions({
          repository,
          branch,
          place: "rail",
          extra: site.rail,
          replaceHelp: site.railReplacesHelp,
        }),
      ],
      beforeBody: [
        HomeHero(site.hero),
        PageHeader({ repository, branch }),
        ...(base.defaults.beforeBody ?? []),
      ],
      afterBody: [
        ...(base.defaults.afterBody ?? []),
        // The same links under the article, for widths with no right-hand column.
        PageActions({
          repository,
          branch,
          place: "end",
          extra: site.rail,
          replaceHelp: site.railReplacesHelp,
        }),
      ],
      footer: [],
    },
  })

  return { config, layout }
}
