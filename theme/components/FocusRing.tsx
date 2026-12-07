// The keyboard's focus ring (:focus-visible) only for someone using the
// keyboard. The browser decides by itself when to show it, and Safari (on a Mac
// and an iPhone) shows it after a click or a tap too: on the drawer's close
// button, for example, which showModal() gives the focus to.
//
// So the script remembers how the page was last used: a click or a tap marks
// <html> with data-cs-pointer, and a key (not Shift, Ctrl, Alt or Cmd alone)
// takes the mark away. custom.scss ("focus") hides the ring while the mark is
// there. A page starts without it: someone who opens it and presses Tab sees
// the ring at once.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const FocusRing: QuartzComponent = () => null
  FocusRing.afterDOMLoaded = `
if (!window.__csFocusRing) {
  window.__csFocusRing = true
  const root = document.documentElement
  document.addEventListener("pointerdown", () => root.setAttribute("data-cs-pointer", ""), true)
  document.addEventListener(
    "keydown",
    (event) => {
      if (!/^(Shift|Control|Alt|Meta)$/.test(event.key)) root.removeAttribute("data-cs-pointer")
    },
    true,
  )
}
`
  return FocusRing
}) satisfies QuartzComponentConstructor
