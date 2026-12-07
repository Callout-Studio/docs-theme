// When an icon moves, and until when. The movements themselves are in
// custom.scss ("icons that move").
//
// A movement that returns to where it started (@keyframes) runs while the
// pointer is over the link or button (:hover), or while it has data-cs-play. On
// :hover alone it is cut short the moment the pointer leaves, and the icon jumps
// back. So when the pointer comes in, this script puts data-cs-play on the
// trigger, and takes it off only once every movement in it has finished. Coming
// back in halfway through does not start them again. Only for a mouse: not on
// touch, and not when the device has no hover or asks for less motion (the same
// media query as in custom.scss).
//
// One set of listeners for the whole page. Draws nothing. theme/site.ts places
// it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const IconMotion: QuartzComponent = () => null
  IconMotion.afterDOMLoaded = `
if (!window.__csIconMotion) {
  window.__csIconMotion = true

  const hover = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
  // What the pointer comes into, as in custom.scss: a link or button with an
  // icon, a fold's title (its arrow is not an <svg>), and the home page's label.
  const TRIGGER = "a, button, summary, .is-collapsible > .callout-title, .cs-hero-eyebrow"

  // The icon's movements (cs-icon-…) running in an element now, those still
  // waiting to start included.
  const finished = (element) =>
    Promise.allSettled(
      element
        .getAnimations({ subtree: true })
        .filter((animation) => animation.animationName?.startsWith("cs-icon-"))
        .map((animation) => animation.finished),
    )

  document.addEventListener(
    "pointerover",
    (event) => {
      if (event.pointerType !== "mouse" || !hover.matches) return
      const trigger = event.target instanceof Element && event.target.closest(TRIGGER)
      // Moving between the parts of one button is not coming in.
      if (!trigger || trigger.hasAttribute("data-cs-play") || trigger.contains(event.relatedTarget)) return
      trigger.setAttribute("data-cs-play", "")
      // The movements start on the next style change; wait for it.
      requestAnimationFrame(() => finished(trigger).then(() => trigger.removeAttribute("data-cs-play")))
    },
    { passive: true },
  )
}
`
  return IconMotion
}) satisfies QuartzComponentConstructor
