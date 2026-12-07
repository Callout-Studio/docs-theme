// What the site adds to the graph (@quartz-community/graph): a title and a
// legend in the full graph, and the zoom it opens at. Its options are in
// quartz.config.yaml, its colors and window in custom.scss ("graph").
//
// The title and the legend: at the top of the full graph, what each color
// means. "Visited" is the list the plugin keeps in the browser (graph-visited in
// localStorage) of every page that was opened.
//
// Draws nothing. theme/site.ts places it once.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

interface Options {
  /** The full graph's title: "Map of the guide". */
  title: string
}

export default ((opts: Options) => {
  const GraphExtras: QuartzComponent = () => null
  const head =
    `<h2>${opts.title}</h2>` +
    '<ul aria-label="Legend">' +
    '<li class="cs-graph-current">This page</li>' +
    '<li class="cs-graph-visited">Pages you have opened</li>' +
    '<li class="cs-graph-other">Not yet</li>' +
    "</ul>"
  GraphExtras.afterDOMLoaded = `
if (!window.__csGraphExtras) {
  window.__csGraphExtras = true

  // The plugin empties the window every time it draws, so the title comes back
  // whenever it goes.
  const HEAD = ${JSON.stringify(head)}
  const watched = new WeakSet()
  function addHead(container) {
    if (container.querySelector(":scope > .cs-graph-head")) return
    const head = document.createElement("div")
    head.className = "cs-graph-head"
    head.innerHTML = HEAD
    container.prepend(head)
  }
  function watch() {
    for (const container of document.querySelectorAll(".global-graph-container")) {
      addHead(container)
      if (watched.has(container)) continue
      watched.add(container)
      new MutationObserver(() => addHead(container)).observe(container, { childList: true })
    }
  }
  watch()
  document.addEventListener("nav", watch)

  // The full map opens zoomed out to 0.9, so that every page fits the window:
  // the plugin does not fit the zoom to the graph by itself. When such a graph
  // is added to the page, the script sends it a wheel turn; d3 turns a wheel
  // into a zoom of 2 to the power of (-deltaY × 0.002).
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLCanvasElement) || !node.closest(".global-graph-container")) continue
        requestAnimationFrame(() => {
          const box = node.getBoundingClientRect()
          node.dispatchEvent(new WheelEvent("wheel", {
            deltaY: 76,
            clientX: box.left + box.width / 2,
            clientY: box.top + box.height / 2,
            bubbles: true,
            cancelable: true,
          }))
        })
      }
    }
  }).observe(document.body, { childList: true, subtree: true })
}
`
  return GraphExtras
}) satisfies QuartzComponentConstructor<Options>
