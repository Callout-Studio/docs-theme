// A click on the chain icon beside a heading copies the link to that section to
// the clipboard, and a short note at the bottom of the screen says so. Nothing
// more: the page does not jump to the heading, and the address bar does not
// change. A click with a modifier key (new tab, new window) stays the browser's.
// theme/headingAnchors.ts gives the link its class and its label.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"
import { SHOW_TOAST, WRITE_CLIPBOARD } from "./browser"

export default (() => {
  const HeadingLink: QuartzComponent = () => null
  HeadingLink.afterDOMLoaded = `
if (!window.__csHeadingLink) {
  window.__csHeadingLink = true

  ${WRITE_CLIPBOARD}
  ${SHOW_TOAST}

  document.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest("a.cs-heading-link")
    if (!link) return
    // Neither the browser nor Quartz's router (listening on window, after
    // document) goes to the section.
    event.preventDefault()
    event.stopPropagation()
    write(link.href).then((ok) => toast(ok ? "Link copied" : "Couldn't copy the link", !ok))
  })
}
`
  return HeadingLink
}) satisfies QuartzComponentConstructor
