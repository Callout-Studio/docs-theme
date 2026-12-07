// Opening and closing slide instead of jumping: the folded boxes in a page (a
// <details>, such as the questions and the longer parts of a reference page),
// "On this page" under the title, and foldable callouts (`> [!tip]-`).
//
// The click on the box's title is caught before the browser (or Quartz, for a
// callout) handles it, and the box's height is animated between its folded and
// open heights, its contents fading with it. A click halfway through goes back
// from wherever the box is. When the device asks for less motion, the boxes
// open and close at once, as before.
//
//   - <details>: the box stays open (its contents drawn) until the closing
//     slide has ended, then the browser's own `open` is taken away. The
//     chapter list's groups slide by CSS alone (custom.scss) and are left out.
//   - A callout: Quartz folds one with a grid and a 0.1s transition, so in
//     practice it jumps. Here its content's height is animated, and at the end
//     of a closing the callout gets is-collapsed, as with Quartz. Its title can
//     be reached with the keyboard too: role="button", Tab stops on it, Enter
//     or Space folds it, and aria-expanded tells a screen reader its state.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"
import { CALM } from "./browser"

export default (() => {
  const Folds: QuartzComponent = () => null
  Folds.afterDOMLoaded = `
if (!window.__csFolds) {
  window.__csFolds = true
  const DURATION = 320
  const EASING = "cubic-bezier(0.2, 0, 0, 1)"
  const DETAILS = "details.cs-onpage, article details:not(.cs-nav-group)"
  const running = new WeakMap()

  const fade = (elements, from, to) =>
    elements.forEach((element) => element.animate([{ opacity: from }, { opacity: to }], { duration: DURATION, easing: EASING }))

  // ---------------------------------------------------------------- <details>

  function toggleDetails(details) {
    const summary = details.querySelector(":scope > summary")
    if (!summary) return
    const opening = details.dataset.csFolding ? details.dataset.csFolding === "close" : !details.open
    if (${CALM}) {
      details.open = opening
      return
    }
    // Where it starts: halfway through a slide, where the slide is now.
    const from = details.getBoundingClientRect().height
    running.get(details)?.cancel()
    details.open = true
    const full = details.getBoundingClientRect().height
    const folded = summary.getBoundingClientRect().height + (details.offsetHeight - details.clientHeight)
    const to = opening ? full : folded
    details.dataset.csFolding = opening ? "open" : "close"
    const contents = [...details.children].filter((child) => child !== summary)
    fade(contents, opening ? 0 : 1, opening ? 1 : 0)
    const animation = details.animate([{ height: from + "px" }, { height: to + "px" }], { duration: DURATION, easing: EASING })
    running.set(details, animation)
    animation.onfinish = () => {
      running.delete(details)
      delete details.dataset.csFolding
      if (!opening) details.open = false
    }
  }
  // For other scripts (PageHeader.tsx closes "On this page" after a choice).
  window.csToggleDetails = toggleDetails

  document.addEventListener("click", (event) => {
    if (event.button !== 0) return
    const summary = event.target instanceof Element && event.target.closest("summary")
    const details = summary?.parentElement
    if (!details || !details.matches(DETAILS) || summary !== details.querySelector(":scope > summary")) return
    // A link inside the title stays a link.
    if (event.target.closest("a")) return
    event.preventDefault()
    toggleDetails(details)
  }, true)

  // ---------------------------------------------------------------- callouts

  function toggleCallout(callout, content, title) {
    const opening = callout.classList.contains("is-collapsed") || callout.dataset.csFolding === "close"
    const from = !running.has(callout) && callout.classList.contains("is-collapsed") ? 0 : content.getBoundingClientRect().height
    const fromOpacity = running.has(callout) ? getComputedStyle(content).opacity : opening ? "0" : "1"
    running.get(callout)?.cancel()
    running.delete(callout)

    // Quartz writes grid-template-rows on the content; here only the animation
    // sets its height.
    content.style.gridTemplateRows = ""
    callout.classList.remove("is-collapsed")
    title.setAttribute("aria-expanded", String(opening))
    if (${CALM}) {
      callout.classList.toggle("is-collapsed", !opening)
      return
    }
    const to = opening ? content.scrollHeight : 0
    callout.dataset.csFolding = opening ? "open" : "close"
    const animation = content.animate(
      [
        { height: from + "px", opacity: fromOpacity },
        { height: to + "px", opacity: opening ? 1 : 0 },
      ],
      { duration: DURATION, easing: EASING },
    )
    running.set(callout, animation)
    animation.onfinish = () => {
      running.delete(callout)
      delete callout.dataset.csFolding
      if (!opening) callout.classList.add("is-collapsed")
    }
  }

  function handleCallout(event) {
    const title = event.target instanceof Element && event.target.closest(".callout.is-collapsible > .callout-title")
    if (!title || event.target.closest("a")) return
    const callout = title.parentElement
    const content = callout.querySelector(":scope > .callout-content")
    if (!content) return
    // Quartz's listener on the title must not run: it would fold without a slide.
    event.stopImmediatePropagation()
    event.preventDefault()
    toggleCallout(callout, content, title)
  }
  document.addEventListener("click", (event) => {
    if (event.button === 0) handleCallout(event)
  }, true)
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return
    if (!(event.target instanceof Element) || !event.target.matches(".callout.is-collapsible > .callout-title")) return
    handleCallout(event)
  }, true)

  function setup() {
    for (const title of document.querySelectorAll(".callout.is-collapsible > .callout-title")) {
      title.setAttribute("role", "button")
      title.tabIndex = 0
      title.setAttribute("aria-expanded", String(!title.parentElement.classList.contains("is-collapsed")))
    }
  }
  setup()
  document.addEventListener("nav", setup)
}
`
  return Folds
}) satisfies QuartzComponentConstructor
