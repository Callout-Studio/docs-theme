// A copy button in the corner of every code block, in place of the
// syntax-highlighting plugin's (clipboard: false in quartz.config.yaml). It
// appears while the pointer is over the block (or the keyboard is on it; on a
// touch screen, which has no hover, it is always there), and shows that the
// copy worked: the copy icon shrinks and turns away, a check is drawn in its
// place, and a "Copied" label slides out beside it. A moment later all is back.
// Its look is in custom.scss ("code copy button").
//
// Draws nothing itself: on every page view the script adds a button to each
// <pre> that holds a <code>. Mermaid diagrams (also <pre><code>) get none.
//
// theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"
import { CALM, WRITE_CLIPBOARD } from "./browser"

// Lucide copy and check (ISC License), one over the other.
const ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><g class="cs-copy-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></g><path class="cs-copy-check" pathLength="1" d="M20 6 9 17l-5-5"/></svg>`

export default (() => {
  const CodeCopy: QuartzComponent = () => null
  CodeCopy.afterDOMLoaded = `
(() => {
  const LABEL = "Copy code"
  const DONE = "Copied"
  const FAILED = "Couldn't copy"
  const ICON = ${JSON.stringify(ICON)}
  const timers = new WeakMap()

  // The code as written. Each line of rehype-pretty-code is a <span data-line>,
  // with a line break between them. textContent (not innerText) does not depend
  // on CSS and leaves out the line numbers, which are drawn in ::before.
  const source = (code) => code.textContent.replace(/\\n$/, "")

  ${WRITE_CLIPBOARD}

  async function copy(button, code, note) {
    const ok = await write(source(code))
    clearTimeout(timers.get(button))
    button.dataset.copied = ok ? "yes" : "failed"
    note.textContent = ok ? DONE : FAILED
    if (!${CALM}) {
      button.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.86)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }],
        { duration: 380, easing: "ease-out" },
      )
    }
    timers.set(button, setTimeout(() => {
      delete button.dataset.copied
      // After the label has faded, so a second copy is announced again by a
      // screen reader (role="status").
      timers.set(button, setTimeout(() => { note.textContent = "" }, 400))
    }, 1800))
  }

  function setup() {
    for (const pre of document.querySelectorAll("pre")) {
      const code = pre.querySelector(":scope > code")
      if (!code || pre.querySelector(":scope > .cs-copy")) continue
      if (code.classList.contains("mermaid") || pre.querySelector(".mermaid")) continue
      const button = document.createElement("button")
      button.type = "button"
      button.className = "cs-copy"
      button.dataset.tip = LABEL
      button.setAttribute("aria-label", LABEL)
      button.innerHTML = ICON
      const note = document.createElement("span")
      note.className = "cs-copy-note"
      note.setAttribute("role", "status")
      const onClick = () => copy(button, code, note)
      button.addEventListener("click", onClick)
      if (window.addCleanup) window.addCleanup(() => button.removeEventListener("click", onClick))
      pre.prepend(button, note)
    }
  }

  document.addEventListener("nav", setup)
  document.addEventListener("render", setup)
})()
`
  return CodeCopy
}) satisfies QuartzComponentConstructor
