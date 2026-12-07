// Small pieces of code shared by the scripts that run in the browser. Each is
// the source of a function (or an expression), pasted into a component's
// afterDOMLoaded script.

/** Whether to move less: the device asks for it (prefers-reduced-motion). An
 * expression, usable anywhere: `if (!${CALM}) element.animate(…)` */
export const CALM = `window.matchMedia("(prefers-reduced-motion: reduce)").matches`

/** write(text): puts text on the clipboard; resolves to true when it worked. */
export const WRITE_CLIPBOARD = `
  async function write(text) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {}
    // No Clipboard API (an insecure address, an old browser, a blocked
    // permission): through a short-lived textarea instead.
    const area = document.createElement("textarea")
    area.value = text
    area.readOnly = true
    area.style.cssText = "position:fixed;top:0;opacity:0;pointer-events:none"
    document.body.append(area)
    area.select()
    let ok = false
    try { ok = document.execCommand("copy") } catch {}
    area.remove()
    return ok
  }
`

/** toast(message, failed): a short note at the bottom of the screen. Every
 * script shares one element, so a new note replaces the one before. Its look is
 * in custom.scss ("toast"). */
export const SHOW_TOAST = `
  function toast(message, failed) {
    // Moving to another page replaces <body>, and the note with it.
    let box = document.querySelector("body > .cs-toast")
    if (!box) {
      box = document.createElement("div")
      box.className = "cs-toast"
      box.setAttribute("role", "status")
      document.body.append(box)
      box.offsetWidth // so that the first note slides in too
    }
    box.textContent = message
    box.toggleAttribute("data-failed", Boolean(failed))
    box.dataset.open = ""
    clearTimeout(box.csTimer)
    box.csTimer = setTimeout(() => delete box.dataset.open, 2200)
  }
`
