// An area that scrolls on its own, with a hint that there is more: while there
// is more above or below, that edge fades out (a gradient) and a small arrow
// sits on it. At the very edge the fade and the arrow go away. A click on an
// arrow scrolls about a screenful of the area that way. Used by the chapter
// list and the table of contents.
//
// To give a component one, wrap what scrolls:
//
//   import { ScrollArea } from "./ScrollArea"
//   <ScrollArea class="cs-something">…</ScrollArea>
//
// Its parent needs a bounded height: the area is a flex item that shrinks
// (min-height: 0), so it is as tall as its contents when there is room, and
// scrolls when there is not. Its look is in custom.scss ("scroll area").
//
// The script (ScrollAreas, below) runs on every page view for each .cs-scroll:
// it marks data-more-start / data-more-end from the scroll position, and keeps
// them right as the area scrolls, as it changes height (a resized window) and as
// its contents do (a group folding).

import type { ComponentChildren } from "preact"
import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"
import { CALM } from "./browser"
import { Icon } from "./icons"

export function ScrollArea({ class: className, children }: { class?: string; children: ComponentChildren }) {
  return (
    <div class={className ? `cs-scroll ${className}` : "cs-scroll"}>
      <div class="cs-scroll-box">{children}</div>
      {/* The arrows are for a mouse: a keyboard and a screen reader scroll the area itself. */}
      <button type="button" class="cs-scroll-more" data-edge="start" tabindex={-1} aria-hidden="true">
        <Icon name="chevronUp" />
      </button>
      <button type="button" class="cs-scroll-more" data-edge="end" tabindex={-1} aria-hidden="true">
        <Icon name="chevronDown" />
      </button>
    </div>
  )
}

/** reveal(item, smooth): scrolls such an area so that an item in it is in the
 * middle, unless it is already in view (clear of the fade). Never scrolls the
 * page itself. For scripts in the browser (ChapterNav.tsx, TableOfContents.tsx). */
export const REVEAL_IN_SCROLL_AREA = `
  function reveal(item, smooth) {
    const box = item.closest(".cs-scroll-box")
    if (!box || box.scrollHeight <= box.clientHeight + 1) return
    const area = box.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    const fade = 40
    if (rect.top >= area.top + fade && rect.bottom <= area.bottom - fade) return
    const top = box.scrollTop + rect.top - area.top - (area.height - rect.height) / 2
    box.scrollTo({ top, behavior: smooth && !${CALM} ? "smooth" : "auto" })
  }
`

export const ScrollAreas = (() => {
  const Component: QuartzComponent = () => null
  Component.afterDOMLoaded = `
(() => {
  // Less than this from the edge counts as at the edge (pixel rounding when
  // zoomed and on dense screens).
  const SLACK = 2

  function setup() {
    for (const area of document.querySelectorAll(".cs-scroll")) {
      const box = area.querySelector(":scope > .cs-scroll-box")
      if (!box) continue
      const sync = () => {
        const { scrollTop, scrollHeight, clientHeight } = box
        area.toggleAttribute("data-more-start", scrollTop > SLACK)
        area.toggleAttribute("data-more-end", scrollTop + clientHeight < scrollHeight - SLACK)
      }
      const step = (event) => {
        const direction = event.currentTarget.dataset.edge === "start" ? -1 : 1
        box.scrollBy({ top: direction * box.clientHeight * 0.7, behavior: ${CALM} ? "auto" : "smooth" })
      }
      const buttons = area.querySelectorAll(":scope > .cs-scroll-more")
      const resize = new ResizeObserver(sync)
      resize.observe(box)
      for (const child of box.children) resize.observe(child)
      box.addEventListener("scroll", sync, { passive: true })
      for (const button of buttons) button.addEventListener("click", step)
      sync()
      window.addCleanup?.(() => {
        resize.disconnect()
        box.removeEventListener("scroll", sync)
        for (const button of buttons) button.removeEventListener("click", step)
      })
    }
  }

  document.addEventListener("nav", setup)
})()
`
  return Component
}) satisfies QuartzComponentConstructor
