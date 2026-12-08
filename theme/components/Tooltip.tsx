// Titles and names are kept to one line and cut with "…" (custom.scss, "one
// line"). When one is cut, resting the pointer on it, or reaching it with the
// keyboard, shows the whole text in a tooltip. A text that fits shows none.
//
// A control that needs a hint carries it in data-tip, and shows it in the same
// box. Use that instead of title, whose tooltip is the system's and looks
// different.
//
// Nothing has to be added to the markup for a cut title: the elements are found
// by CLIPPED below, the plugin's own (search results, the site's name, the
// headings) too. A new kind of one-line title goes both there and in
// custom.scss.
//
// One box for the whole site, shown as a popover: it is in the top layer, above
// the search window, the full graph and the drawer, and no column clips it. It
// closes on a click, Escape, scrolling and a change of page. On a touch screen
// a tap on a cut title shows it; a tap on a cut link or fold does what it
// always does, and shows none.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

const CLIPPED = [
  ".cs-nav-title",
  ".cs-nav-group-title",
  ".toc-header",
  ".toc-content a",
  ".cs-onpage li a",
  ".cs-link-text",
  ".cs-rail-group h3",
  ".sidebar.right .graph > h3",
  ".page-title a",
  ".article-title",
  ".cs-band-eyebrow",
  ".cs-hero-eyebrow > span",
  ".cs-hero h1",
  "article :is(h1, h2, h3, h4, h5, h6)",
  ".cs-heading-text",
  ".card-title",
  ".cs-graph-head > h2",
].join(", ")

export default (() => {
  const Tooltip: QuartzComponent = () => null
  Tooltip.afterDOMLoaded = `
if (!window.__csTooltip) {
  window.__csTooltip = true
  const CLIPPED = ${JSON.stringify(CLIPPED)}
  const DELAY = 450 // before it appears
  const GROUP = 400 // after one closes, the next appears at once within this
  const GAP = 8 // from the text
  const EDGE = 8 // the least from the screen's edge

  let box
  let target = null // the text it is open on, or about to open on
  let dismissed = null // clicked: no tooltip until the pointer leaves it
  let timer
  let closedAt = 0
  let touched = false // the last press was a finger's

  const cut = (element) => element.scrollWidth > element.clientWidth + 1

  // What the box says on this element: its hint, or its own text when cut.
  const tip = (element) => element.dataset.tip || (cut(element) ? element.textContent.trim() : "")

  // The element with something to say at this node: one with a hint, or the cut
  // text it is in, or, from the rest of a link or a summary (its number, its
  // padding), the one inside it.
  function owner(node) {
    if (!(node instanceof Element)) return null
    const hinted = node.closest("[data-tip]")
    if (hinted) return hinted
    const own = node.closest(CLIPPED)
    const inside = own ? [] : [...(node.closest("a, summary")?.querySelectorAll(CLIPPED) ?? [])]
    return [own, ...inside].find((element) => element && cut(element)) ?? null
  }

  function ensure() {
    if (!box) {
      box = document.createElement("div")
      box.className = "cs-tooltip"
      box.setAttribute("role", "tooltip")
      box.popover = "manual"
    }
    // A change of page replaces the body, and the box with it.
    if (!box.isConnected) document.body.append(box)
    return box
  }

  function place(element) {
    const rect = element.getBoundingClientRect()
    const width = box.offsetWidth
    const height = box.offsetHeight
    const viewWidth = document.documentElement.clientWidth
    const side = rect.top - height - GAP < EDGE ? "bottom" : "top"
    // The middle of what is seen of the text, not of its whole length.
    const middle = rect.left + rect.width / 2
    const x = Math.max(EDGE, Math.min(viewWidth - width - EDGE, middle - width / 2))
    const y = side === "top" ? rect.top - height - GAP : rect.bottom + GAP
    box.dataset.side = side
    box.style.translate = x + "px " + y + "px"
    // The arrow points at the text even when the box was moved to stay on screen.
    box.style.setProperty("--cs-tip-arrow", Math.max(12, Math.min(width - 12, middle - x)) + "px")
  }

  function open(element) {
    const text = element.isConnected && tip(element)
    if (!text) return
    ensure()
    box.textContent = text
    // Shown again each time, so it is above whatever opened since.
    if (box.matches(":popover-open")) box.hidePopover()
    box.showPopover()
    place(element)
  }

  function close() {
    clearTimeout(timer)
    if (box?.isConnected && box.matches(":popover-open")) {
      box.hidePopover()
      closedAt = Date.now()
    }
    target = null
  }

  function schedule(element, immediate) {
    clearTimeout(timer)
    target = element
    if (immediate || Date.now() - closedAt < GROUP) open(element)
    else timer = setTimeout(() => open(element), DELAY)
  }

  if (HTMLElement.prototype.showPopover) {
    document.addEventListener("pointerover", (event) => {
      if (event.pointerType === "touch") return
      const element = owner(event.target)
      if (dismissed && element !== dismissed) dismissed = null
      if (element === target) return
      close()
      if (element && element !== dismissed) schedule(element)
    })
    document.documentElement.addEventListener("pointerleave", () => {
      dismissed = null
      close()
    })
    document.addEventListener("pointerdown", (event) => {
      touched = event.pointerType === "touch"
      dismissed = owner(event.target)
      close()
    })
    // A finger cannot hover: a tap on a title that leads nowhere shows it.
    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return
      // A control's hint may change when it is pressed, from the keyboard too.
      if (event.target.closest("[data-tip]")) close()
      if (!touched || event.target.closest("a, summary, button")) return
      const element = owner(event.target)
      if (element) schedule(element, true)
    })
    // Keyboard focus only: with a mouse, hovering already does it.
    document.addEventListener("focusin", (event) => {
      if (!(event.target instanceof Element) || !event.target.matches(":focus-visible")) return
      const element = owner(event.target)
      if (!element) return
      close()
      schedule(element, true)
    })
    document.addEventListener("focusout", close)
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close()
    })
    // The box belongs to the text: when the page moves, it closes.
    window.addEventListener("scroll", close, { capture: true, passive: true })
    window.addEventListener("resize", close, { passive: true })
    document.addEventListener("nav", () => {
      dismissed = null
      close()
    })
  }
}
`
  return Tooltip
}) satisfies QuartzComponentConstructor
