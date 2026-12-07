// What the search finds, in what order, and what is marked. The window, the
// search bar, the keyboard and the preview are the plugin's
// (@quartz-community/search); this component replaces the list of results and
// the marks after it. In the plugin:
//   - a word starts only after a space, so "(palette" or "callout's" are not
//     found by a search for palette;
//   - every word of the search is marked everywhere, inside other words too
//     ("in" in "line"), even when the whole sentence searched for is on the
//     page;
//   - the first 8 results by its own ranking are shown, even when the sentence
//     itself is on another page;
//   - the preview scrolls to the longest word marked, and its arithmetic
//     overshoots it.
//
// Here:
//   - a word is a run of letters and digits. A word of the text matches a word
//     of the search when it is the same word; a search word of 3 letters or
//     more also matches the words it starts ("pal" finds "palette"), so the
//     results keep up with the typing. Letter case and accents do not count.
//   - a result is a page that has the search as a phrase (its words in a row,
//     in their order), or all its words, each in its own place. Short, common
//     words ("the", "of", in STOP) are looked for only as part of the phrase.
//     First come the pages with the phrase in their title, then those with it
//     in their text, then those with every word in their title, then the rest;
//     in each, the one with more matches first, then the chapters' order.
//   - in a result and in the preview the phrase is marked, and only when it is
//     not on the page, each word apart. Under the result's title is the passage
//     where the phrase is (or where most words of the search are close
//     together), and the preview scrolls to it, a third of its height down. It
//     stays on it even when pictures above it load and push it down, until you
//     scroll the preview yourself.
//   - when there is no such result (after a word's first two letters, say),
//     the plugin's results stay, and so does tag search (#).
//
// Draws nothing; theme/site.ts places it once. It relies on what the plugin
// builds (.results-container, .result-card, .preview-container,
// .preview-inner, Quartz's fetchData): if an update of the plugin changes that,
// fix it here.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const Component: QuartzComponent = () => null

  Component.afterDOMLoaded = `
if (!window.__csSearch) {
  window.__csSearch = true
  const LIMIT = 8
  // Words looked for only as part of the phrase: they are in almost every paragraph.
  const STOP = "the a an of to in on at is are be and or for with by it as its this that you your can"
  const WORD = /[\\p{L}\\p{M}\\p{N}]+(?:['’][\\p{L}\\p{M}\\p{N}]+)*/gu
  // A boundary between paragraphs in the preview: a phrase does not run past it.
  const BREAK = "\\u0000"
  // What is never marked inside: formulas and drawings.
  const SKIP = ".katex, svg, script, style"
  const BLOCKS = "p, li, td, th, h1, h2, h3, h4, h5, h6, pre, blockquote, figcaption, dt, dd, summary, div"

  const norm = (word) => word.toLowerCase().normalize("NFD").replace(/[\\p{M}'’]/gu, "")
  const stop = new Set(STOP.split(" ").map(norm))
  const tokenize = (text) =>
    [...text.matchAll(WORD)].map((m) => ({ start: m.index, end: m.index + m[0].length, word: norm(m[0]) }))

  // Whether a word of the text matches a word of the search (both through norm).
  const same = (word, term) => word === term || (term.length >= 3 && word.startsWith(term))

  function parse(value) {
    if (/(^|\\s)#/.test(value)) return null
    const terms = tokenize(value).map(({ word }) => word).filter(Boolean)
    if (!terms.length) return null
    const keys = [...new Set(terms.filter((term) => term.length > 1 && !stop.has(term)))]
    return { terms, keys: keys.length ? keys : [...new Set(terms)] }
  }
  const queryOf = (element) => parse(element.closest(".search")?.querySelector(".search-bar")?.value ?? "")

  // Every place where the search's words come in a row, in their order, as
  // [start, end] in the text.
  function phrases(text, tokens, terms) {
    const found = []
    for (let i = 0; i + terms.length <= tokens.length; i++) {
      let j = 0
      while (
        j < terms.length &&
        same(tokens[i + j].word, terms[j]) &&
        (j === 0 || adjacent(text, tokens[i + j - 1], tokens[i + j]))
      )
        j++
      if (j < terms.length) continue
      found.push([tokens[i].start, tokens[i + j - 1].end])
      i += j - 1
    }
    return found
  }
  const adjacent = (text, a, b) => b.start - a.end <= 3 && !text.slice(a.end, b.start).includes(BREAK)

  // What to mark in a text, and where to look: the phrase (its first
  // occurrence), and when it is not there, each important word apart, and the
  // place where most different words of the search come within 15 words.
  function focus(text, tokens, query) {
    const spans = phrases(text, tokens, query.terms)
    if (spans.length) return { spans, at: spans[0][0] }
    const hits = []
    tokens.forEach((token, index) => {
      const key = query.keys.find((key) => same(token.word, key))
      if (key) hits.push({ index, key })
    })
    if (!hits.length) return null
    let best = hits[0]
    let most = 0
    hits.forEach((hit, h) => {
      const near = new Set()
      for (let k = h; k < hits.length && hits[k].index < hit.index + 15; k++) near.add(hits[k].key)
      if (near.size > most) [best, most] = [hit, near.size]
    })
    return { spans: hits.map(({ index }) => [tokens[index].start, tokens[index].end]), at: tokens[best.index].start }
  }

  // ---------------------------------------------------------------- the results

  // The pages, from the file the plugin searches (contentIndex.json, Quartz's
  // fetchData). Split into words at the first search.
  let index = null
  let pages = null
  if (typeof fetchData !== "undefined") fetchData.then((data) => (index = data)).catch(() => {})
  const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#039;": "'" }
  const decode = (text) => String(text ?? "").replace(/&(?:amp|lt|gt|quot|#0?39);/g, (entity) => ENTITIES[entity])
  function ready() {
    if (!pages && index && typeof index === "object") {
      pages = Object.entries(index).map(([slug, page], order) => {
        const title = decode(page?.title)
        const text = decode(page?.content)
        // The chapters' order (the number in the file's name), for results that
        // are otherwise equal.
        const chapter = Number(slug.match(/(?:^|\\/)(\\d+)-[^/]*$/)?.[1] ?? 1e6)
        return { slug, title, text, order: chapter * 1e4 + order, titleTokens: tokenize(title), textTokens: tokenize(text) }
      })
    }
    return pages
  }

  function search(query) {
    const found = []
    for (const page of pages) {
      const inTitle = phrases(page.title, page.titleTokens, query.terms).length > 0
      const inText = phrases(page.text, page.textTokens, query.terms).length
      const keys = new Set()
      let hits = 0
      for (const token of page.textTokens)
        for (const key of query.keys)
          if (same(token.word, key)) {
            keys.add(key)
            hits++
          }
      const titleKeys = query.keys.filter((key) => page.titleTokens.some((token) => same(token.word, key)))
      for (const key of titleKeys) keys.add(key)
      if (!inTitle && !inText && keys.size < query.keys.length) continue
      const rank = inTitle ? 3 : inText ? 2 : titleKeys.length === query.keys.length ? 1 : 0
      found.push({ page, rank, count: inText || hits })
    }
    return found
      .sort((a, b) => b.rank - a.rank || b.count - a.count || a.page.order - b.page.order)
      .slice(0, LIMIT)
      .map(({ page }) => page)
  }

  // The text from \`from\` to \`to\`, with span.highlight on the spans (as the
  // plugin does, for the same look).
  function marked(text, from, to, spans) {
    const fragment = document.createDocumentFragment()
    let at = from
    for (const [start, end] of spans) {
      if (end <= from || start >= to) continue
      if (start > at) fragment.append(text.slice(at, start))
      const mark = document.createElement("span")
      mark.className = "highlight"
      mark.textContent = text.slice(Math.max(start, at), Math.min(end, to))
      fragment.append(mark)
      at = Math.min(end, to)
    }
    if (to > at) fragment.append(text.slice(at, to))
    return fragment
  }

  // A result, as the plugin builds one: the title, and under it some 30 words
  // around the place found.
  function card(page, query) {
    const link = document.createElement("a")
    link.className = "result-card"
    link.id = page.slug
    link.href = (document.body.dataset.basepath ?? "") + "/" + page.slug
    const title = document.createElement("h3")
    title.className = "card-title"
    title.append(marked(page.title, 0, page.title.length, focus(page.title, page.titleTokens, query)?.spans ?? []))
    const excerpt = document.createElement("p")
    excerpt.className = "card-description"
    const tokens = page.textTokens
    if (tokens.length) {
      const found = focus(page.text, tokens, query)
      const center = found ? tokens.findIndex((token) => token.start >= found.at) : 0
      const first = Math.max(0, center - 8)
      const last = Math.min(tokens.length - 1, first + 30)
      if (first > 0) excerpt.append("…")
      excerpt.append(marked(page.text, tokens[first].start, tokens[last].end, found?.spans ?? []))
      if (last < tokens.length - 1) excerpt.append("…")
    }
    link.append(title, excerpt)
    return link
  }

  // The plugin draws its results and right after (await) marks the first and
  // opens it in the preview. The MutationObserver runs in between, so it is our
  // first result that gets marked and opened.
  function rewriteResults(container) {
    if (!container.querySelector(".result-card")) return
    const query = queryOf(container)
    if (!query || !ready()) return
    const found = search(query)
    if (found.length) container.replaceChildren(...found.map((page) => card(page, query)))
  }

  // ---------------------------------------------------------------- the preview

  // The page's text nodes as one text: where each node starts, and BREAK
  // between paragraphs.
  function collect(root) {
    const nodes = []
    let text = ""
    let block
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    })
    for (let node; (node = walker.nextNode()); ) {
      const own = node.parentElement.closest(BLOCKS)
      if (own !== block) [text, block] = [text + BREAK, own]
      nodes.push({ node, start: text.length })
      text += node.nodeValue
    }
    return { text, nodes }
  }

  // Wraps each span in a span.highlight, a span that runs across several nodes
  // too. From the end back: wrapping part of a node leaves what comes before it
  // in the same node, so the earlier spans' places do not move. Returns the
  // first mark of each span.
  function wrap(nodes, spans) {
    const firsts = []
    let k = nodes.length - 1
    for (let s = spans.length - 1; s >= 0; s--) {
      const [start, end] = spans[s]
      while (k > 0 && nodes[k].start >= end) k--
      for (let n = k; n >= 0; n--) {
        const { node, start: at } = nodes[n]
        if (at + node.nodeValue.length <= start) break
        const from = Math.max(start, at) - at
        const to = Math.min(end, at + node.nodeValue.length) - at
        if (to <= from) continue
        const range = document.createRange()
        range.setStart(node, from)
        range.setEnd(node, to)
        const mark = document.createElement("span")
        mark.className = "highlight"
        range.surroundContents(mark)
        firsts[s] = mark
        k = n
      }
    }
    return firsts
  }

  // Scroll to the mark, and stay on it as what is above it grows (pictures
  // loading), until you scroll yourself.
  let following = null
  const stopFollowing = () => {
    following?.disconnect()
    following = null
  }
  function follow(container, inner, mark) {
    stopFollowing()
    const place = () => {
      if (!mark.isConnected) return stopFollowing()
      const top = mark.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop
      container.scrollTop = Math.max(0, top - container.clientHeight / 3)
    }
    // The plugin scrolls on the next frame (requestAnimationFrame), to the
    // longest word. Ours was asked for after it, so it comes last.
    requestAnimationFrame(place)
    following = new ResizeObserver(place)
    following.observe(inner)
  }

  function rewritePreview(container) {
    const inner = container.querySelector(".preview-inner")
    if (!inner) return stopFollowing()
    const query = queryOf(container)
    if (!query) return
    const before = collect(inner)
    const found = focus(before.text, tokenize(before.text), query)
    if (!found) return
    for (const mark of inner.querySelectorAll("span.highlight")) mark.replaceWith(...mark.childNodes)
    inner.normalize()
    // The very same text, only without the plugin's marks: the places found
    // are still right.
    const marks = wrap(collect(inner).nodes, found.spans)
    // Scroll to the first mark from the place found on that is shown on the
    // page: not inside something hidden, such as "On this page" under the title.
    const shown = (mark) => mark?.getClientRects().length > 0
    const from = found.spans.findIndex(([start]) => start >= found.at)
    const target = marks.slice(from).find(shown) ?? marks.find(shown)
    if (target) follow(container, inner, target)
  }

  // ---------------------------------------------------------------- wiring

  // The plugin creates the results and the preview in .search-layout only once
  // it has built its index, so wait for them to appear there.
  const watched = new WeakSet()
  function watch(element, rewrite) {
    if (!element || watched.has(element)) return
    watched.add(element)
    const observer = new MutationObserver(() => {
      rewrite(element)
      observer.takeRecords()
    })
    observer.observe(element, { childList: true })
  }
  function attach(layout) {
    watch(layout.querySelector(".results-container"), rewriteResults)
    const preview = layout.querySelector(".preview-container")
    if (preview && !watched.has(preview))
      for (const type of ["wheel", "touchstart", "pointerdown"])
        preview.addEventListener(type, stopFollowing, { passive: true })
    watch(preview, rewritePreview)
  }
  document.addEventListener("nav", () => {
    for (const layout of document.querySelectorAll(".search-layout")) {
      attach(layout)
      watch(layout, attach)
    }
  })
}
`
  return Component
}) satisfies QuartzComponentConstructor
