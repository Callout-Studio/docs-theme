// Quartz puts a "#" link inside every heading with role="anchor", which is not
// an ARIA role, and an empty aria-hidden, which assistive technology reads as
// "false". The link is only a mouse convenience (it is out of the tab order),
// so it is hidden from assistive technology properly instead.
//
// Quartz shows a page preview when the pointer rests on any "internal" link.
// For this link that preview would be the page the reader is already on, so the
// class is dropped and no preview opens.
//
// The heading's own text is wrapped in a span: a long heading is cut with "…"
// (custom.scss, "one line") and the link must stay beside it, not be cut away.
//
// A click on it only copies the link, without going to the section
// (components/HeadingLink.tsx). Its icon is Lucide's link; each of its two
// strokes gets pathLength="1", so its movement on hover ("icons that move" in
// custom.scss) can shorten them without knowing their length.

import type { Element, Root } from "hast"
import { visit } from "unist-util-visit"
import type { QuartzTransformerPluginInstance } from "../quartz/plugins/types"

export const HeadingAnchors = (): QuartzTransformerPluginInstance => ({
  name: "CalloutStudioHeadingAnchors",
  htmlPlugins() {
    return [
      () => (tree: Root) => {
        visit(tree, "element", (node: Element) => {
          if (!/^h[1-6]$/.test(node.tagName)) return
          const isAnchor = (child: Element["children"][number]) =>
            child.type === "element" && child.tagName === "a" && child.properties?.role === "anchor"
          const anchor = node.children.find(isAnchor)
          if (!anchor) return
          const text = node.children.filter((child) => child !== anchor)
          node.children = [
            { type: "element", tagName: "span", properties: { className: ["cs-heading-text"] }, children: text },
            anchor,
          ]
        })
        visit(tree, "element", (node: Element) => {
          if (node.tagName !== "a" || node.properties?.role !== "anchor") return
          delete node.properties.role
          node.properties.ariaHidden = "true"
          node.properties.dataTip = "Copy the link to this section"
          const classes = node.properties.className
          node.properties.className = [
            ...(Array.isArray(classes) ? classes.filter((c) => c !== "internal") : []),
            "cs-heading-link",
          ]
          for (const svg of node.children) {
            if (svg.type !== "element" || svg.tagName !== "svg") continue
            svg.properties.dataIcon = "link"
            for (const path of svg.children) {
              if (path.type === "element" && path.tagName === "path") path.properties.pathLength = 1
            }
          }
        })
      },
    ]
  },
})
