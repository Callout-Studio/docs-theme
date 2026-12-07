// The search window and the full graph open above the whole page. Quartz puts
// them (position: fixed) inside the sidebars, which scroll on their own, and
// Safari cuts them to the sidebar's bounds: only the strip inside the sidebar
// shows, in its corner. So when one of them opens it moves into the browser's
// top layer (a popover), above every column and its scrolling. It does not move
// in the DOM, so Quartz's styles and scripts work on it as before. The styles
// that undo a popover's defaults are in custom.scss ("search").
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const TopLayer: QuartzComponent = () => null
  TopLayer.afterDOMLoaded = `
if (!window.__csTopLayer) {
  window.__csTopLayer = true
  // Quartz opens and closes the windows with the class "active"; follow it.
  document.addEventListener("nav", () => {
    for (const overlay of document.querySelectorAll(".search > .search-container, .graph > .global-graph-outer")) {
      if (!overlay.showPopover) continue
      overlay.popover = "manual"
      const sync = () => {
        const open = overlay.classList.contains("active")
        if (open !== overlay.matches(":popover-open")) overlay.togglePopover(open)
      }
      const observer = new MutationObserver(sync)
      observer.observe(overlay, { attributes: true, attributeFilter: ["class"] })
      sync()
      window.addCleanup?.(() => observer.disconnect())
    }
  })
}
`
  return TopLayer
}) satisfies QuartzComponentConstructor
