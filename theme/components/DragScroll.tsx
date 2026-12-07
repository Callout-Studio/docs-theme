// Dragging with the mouse whatever scrolls sideways: a wide table, and a long
// line of code.
//
// Table: Quartz wraps every table in a <div class="table-container"> that
// scrolls sideways. The table itself takes the width it needs and is not
// squeezed into the page's (custom.scss, "tables"), so a wide table runs out of
// its box. Code: the <code> inside a <pre> scrolls when a line is longer than
// it. Mermaid diagrams (also <pre><code>) are left alone. This script makes
// them pleasant to use:
//
//   - data-scrollable on the box when its contents are wider than it, and only
//     then: the stylesheet shows an open hand over it, and a closed one while
//     dragging (data-cs-drag on <html>, so the hand stays when the pointer leaves
//     the box).
//   - Dragging with the mouse moves it sideways, without reaching for the
//     scrollbar. A drag starts after a few pixels, so a click on a row or a link
//     still works, and the click that ends a drag is swallowed. At the edge,
//     with the pointer inside the box, the drag turns back at once; outside the
//     box it ends, until the next press. Touch and trackpads scroll by
//     themselves and are left alone. A code block's copy button (CodeCopy) is a
//     sibling of the <code>, not inside it, so it never starts a drag.
//   - A table that scrolls is a place the keyboard can reach (the arrow keys
//     scroll it), with a name for a screen reader. Code already is, by itself.
//
// A ResizeObserver keeps the mark right when the page, the side column or the
// fonts change width.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const DragScroll: QuartzComponent = () => null
  DragScroll.afterDOMLoaded = `
(() => {
  const LABEL = "Table, scrolls sideways"
  // How far the pointer moves before a press is a drag, not a click.
  const THRESHOLD = 4
  const HOSTS = ".table-container, pre > code:not(.mermaid)"
  const ready = new WeakSet()
  // A ResizeObserver reports the element that changed (a table, a line of
  // code); this finds its box.
  const hostOf = new WeakMap()
  let observer

  function sync(box) {
    const scrollable = box.scrollWidth > box.clientWidth + 1
    box.toggleAttribute("data-scrollable", scrollable)
    if (!box.matches(".table-container")) return
    if (scrollable) {
      box.tabIndex = 0
      box.setAttribute("role", "region")
      box.setAttribute("aria-label", LABEL)
    } else {
      box.removeAttribute("tabindex")
      box.removeAttribute("role")
      box.removeAttribute("aria-label")
    }
  }

  const root = document.documentElement

  function enableDrag(box) {
    let drag
    let swallow = false

    const outside = (event) => {
      const r = box.getBoundingClientRect()
      return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom
    }
    // The drag ends while the button is still down. drag stays (ended) until
    // the release, so the click after it is still swallowed.
    const end = () => {
      drag.ended = true
      root.removeAttribute("data-cs-drag")
    }
    const release = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      if (drag.active) {
        root.removeAttribute("data-cs-drag")
        // A click follows a drag; if none comes, the flag clears itself.
        swallow = true
        setTimeout(() => { swallow = false }, 0)
      }
      drag = undefined
    }

    const down = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || !box.hasAttribute("data-scrollable")) return
      // The box's own scrollbar scrolls by itself.
      if (event.clientY - box.getBoundingClientRect().top - box.clientTop > box.clientHeight) return
      drag = { id: event.pointerId, x: event.clientX, left: box.scrollLeft, active: false, ended: false }
    }
    const move = (event) => {
      if (!drag || event.pointerId !== drag.id) return
      // Released outside the window without our hearing of it: no drag any more.
      if (!(event.buttons & 1)) return release(event)
      if (drag.ended) return
      const dx = event.clientX - drag.x
      if (!drag.active) {
        if (Math.abs(dx) < THRESHOLD) return
        drag.active = true
        // Only now: capturing earlier would take an ordinary click on a link too.
        try { box.setPointerCapture(event.pointerId) } catch {}
        root.setAttribute("data-cs-drag", "")
      }
      const want = drag.left - dx
      box.scrollLeft = want
      if (Math.abs(box.scrollLeft - want) <= 1) return
      // At the edge, and the pointer goes on. Outside the box the drag ends, so
      // the pointer coming back does not move the table the other way. Inside
      // it the edge is a wall: measure again from here, and the table moves
      // back as soon as the pointer does.
      if (outside(event)) return end()
      drag.x = event.clientX
      drag.left = box.scrollLeft
    }
    box.addEventListener("pointerdown", down)
    box.addEventListener("pointermove", move)
    box.addEventListener("pointerup", release)
    box.addEventListener("pointercancel", release)
    box.addEventListener("lostpointercapture", release)
    box.addEventListener("click", (event) => {
      if (!swallow) return
      event.preventDefault()
      event.stopPropagation()
    }, true)
    // Links and pictures drag by default (the browser's own drag and drop).
    box.addEventListener("dragstart", (event) => event.preventDefault())
  }

  function setup() {
    if (observer) observer.disconnect()
    observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const box = hostOf.get(entry.target)
        if (box) sync(box)
      }
    })
    const boxes = [...document.querySelectorAll(HOSTS)].filter((box) => !box.closest("pre")?.querySelector(".mermaid"))
    for (const box of boxes) {
      if (!ready.has(box)) {
        ready.add(box)
        enableDrag(box)
      }
      for (const el of [box, box.firstElementChild]) {
        if (!el) continue
        hostOf.set(el, box)
        observer.observe(el)
      }
    }
    // The code font loads after the page, and the lines' width changes with it.
    if (document.fonts) document.fonts.ready.then(() => boxes.forEach(sync))
  }

  document.addEventListener("nav", setup)
  document.addEventListener("render", setup)
})()
`
  return DragScroll
}) satisfies QuartzComponentConstructor
