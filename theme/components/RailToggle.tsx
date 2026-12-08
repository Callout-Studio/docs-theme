// A button that hides the right-hand column (the table of contents, the graph
// and the page's links) and brings it back. The choice is kept in the browser,
// for the next page and the next visit.
//
// The button sits at the column's top corner, on the outer side. While the
// column is hidden a narrow strip of it is left with only the button, in the
// very same place, so the column comes back with a click on the same spot. It
// exists only on a wide screen: below that the column is a row under the
// article.
//
// The state is data-cs-rail="hidden" on <html>, set before the page is drawn
// (beforeDOMLoaded) so the column never flashes before it goes. The look is in
// custom.scss ("hiding the right-hand column"): the column closes and opens
// with a short slide, and the button's chevron turns round.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"
import { Icon } from "./icons"

const HIDE = "Hide the side column"
const SHOW = "Show the side column"
const KEY = "cs-rail"

const RailToggle: QuartzComponent = () => (
  <button
    type="button"
    class="cs-rail-toggle"
    aria-label="Side column"
    aria-expanded="true"
    data-tip={HIDE}
    data-hide={HIDE}
    data-show={SHOW}
  >
    <Icon name="panelRight" />
  </button>
)

RailToggle.beforeDOMLoaded = `
try {
  if (localStorage.getItem("${KEY}") === "hidden") document.documentElement.dataset.csRail = "hidden"
} catch {}
`

RailToggle.afterDOMLoaded = `
(() => {
  const root = document.documentElement
  const hidden = () => root.dataset.csRail === "hidden"
  const sync = () => {
    for (const button of document.querySelectorAll(".cs-rail-toggle")) {
      button.setAttribute("aria-expanded", String(!hidden()))
      button.dataset.tip = hidden() ? button.dataset.show : button.dataset.hide
    }
  }
  const toggle = () => {
    const hide = !hidden()
    if (hide) root.dataset.csRail = "hidden"
    else delete root.dataset.csRail
    try {
      if (hide) localStorage.setItem("${KEY}", "hidden")
      else localStorage.removeItem("${KEY}")
    } catch {}
    sync()
  }
  document.addEventListener("nav", () => {
    sync()
    for (const button of document.querySelectorAll(".cs-rail-toggle")) {
      button.addEventListener("click", toggle)
      if (window.addCleanup) window.addCleanup(() => button.removeEventListener("click", toggle))
    }
  })
})()
`

export default (() => RailToggle) satisfies QuartzComponentConstructor
