// The home page's chapter tables become the groups of the chapter list.
//
// In a docs folder's README (which GitHub shows too) each group is a heading
// followed by a table whose columns are "Chapter" (or "File") and "What it
// covers". The group's name is the heading's text, up to a " - ": "Subsystems
// - reference, as needed" is listed as "Subsystems". The groups, with the pages
// in them, are kept on the home page's data as `chapterGroups`, where
// theme/components/chapters.ts reads them.
//
// With `hideOnHome`, the home page itself leaves those tables out: the section
// that holds them (from its "## " heading to the next one, or to a "---") is
// taken out of the page and out of its table of contents. The chapter list
// beside every page already lists them all.

import type { Element, ElementContent, Root } from "hast"
import { toText } from "hast-util-to-text"
import { visit } from "unist-util-visit"
import type { VFile } from "vfile"
import type { QuartzTransformerPluginInstance } from "../quartz/plugins/types"

export interface ChapterGroupData {
  title: string
  pages: string[]
}

declare module "vfile" {
  interface DataMap {
    chapterGroups?: ChapterGroupData[]
  }
}

const isElement = (node: unknown, tagName?: string): node is Element =>
  typeof node === "object" &&
  node !== null &&
  (node as Element).type === "element" &&
  (tagName === undefined || (node as Element).tagName === tagName)
const cellsOf = (row: Element) => row.children.filter((c): c is Element => isElement(c) && /^t[hd]$/.test(c.tagName))
const rowsOf = (section: Element | undefined) => (section?.children ?? []).filter((c): c is Element => isElement(c, "tr"))
const child = (node: Element, tagName: string) => node.children.find((c): c is Element => isElement(c, tagName))

function slugOf(link: Element): string {
  const dataSlug = link.properties?.dataSlug
  if (typeof dataSlug === "string" && dataSlug) return dataSlug
  const href = String(link.properties?.href ?? "")
  let path = href.split("#")[0].replace(/^\.\//, "").replace(/\.md$/, "")
  try {
    path = decodeURI(path)
  } catch {
    // Not percent-encoded: use it as written.
  }
  return path
}

/** The pages a chapter table links to, or undefined when it is some other table. */
function pagesOf(table: Element): string[] | undefined {
  const head = rowsOf(child(table, "thead"))[0]
  const headers = head ? cellsOf(head).map((cell) => toText(cell).trim()) : []
  const chapterTable = ["Chapter", "File"].includes(headers[0]) && headers[1] === "What it covers"
  if (headers.length !== 2 || !chapterTable) return undefined
  const pages: string[] = []
  for (const row of rowsOf(child(table, "tbody"))) {
    const link = cellsOf(row)[0] && child(cellsOf(row)[0], "a")
    if (link) pages.push(slugOf(link))
  }
  return pages
}

const holdsChapterTable = (node: ElementContent) => {
  let found = false
  visit(node, "element", (el: Element) => {
    if (el.tagName === "table" && pagesOf(el)) found = true
  })
  return found
}

export const ChapterGroups = (opts: { hideOnHome: boolean }): QuartzTransformerPluginInstance => ({
  name: "CalloutStudioChapterGroups",
  htmlPlugins() {
    return [
      () => (tree: Root, file: VFile) => {
        if (file.data.slug !== "index") return
        const groups: ChapterGroupData[] = []
        let group = ""
        visit(tree, "element", (node: Element) => {
          if (node.tagName === "h2" || node.tagName === "h3") group = toText(node).split(" - ")[0].trim()
          if (node.tagName !== "table") return
          const pages = pagesOf(node)
          if (pages && group) groups.push({ title: group, pages })
          return "skip"
        })
        if (groups.length > 0) file.data.chapterGroups = groups
        if (!opts.hideOnHome) return

        // The sections of the page, each from a "## " heading to the next one
        // (or to a "---"); those with a chapter table in them go.
        const removed = new Set<string>()
        const kept: Root["children"] = []
        let section: Root["children"] | undefined
        const flush = () => {
          if (!section) return
          if (section.some((node) => isElement(node) && holdsChapterTable(node))) {
            for (const node of section) {
              visit(node, "element", (el: Element) => {
                if (/^h[1-6]$/.test(el.tagName) && typeof el.properties?.id === "string") removed.add(el.properties.id)
              })
            }
          } else kept.push(...section)
          section = undefined
        }
        for (const node of tree.children) {
          if (isElement(node, "h2")) {
            flush()
            section = [node]
          } else if (isElement(node, "hr")) {
            flush()
            kept.push(node)
          } else if (section) section.push(node)
          else kept.push(node)
        }
        flush()
        tree.children = kept
        const toc = (file.data as { toc?: { slug: string }[] }).toc
        if (toc) (file.data as { toc?: { slug: string }[] }).toc = toc.filter((entry) => !removed.has(entry.slug))
      },
    ]
  },
})
