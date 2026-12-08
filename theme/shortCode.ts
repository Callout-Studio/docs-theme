// A short piece of inline code stays on one line: it moves to the next line as a
// whole instead of breaking at a space or a hyphen. Longer code still wraps, so
// it never sticks out of a narrow screen (custom.scss, .cs-nowrap).

import type { Element, ElementContent, Root } from "hast"
import { visit } from "unist-util-visit"
import type { QuartzTransformerPluginInstance } from "../quartz/plugins/types"

// In characters: this many still fit in one line of a phone.
const MAX_LENGTH = 30

const textLength = (node: ElementContent): number =>
  node.type === "element"
    ? node.children.reduce((sum, child) => sum + textLength(child), 0)
    : node.type === "text"
      ? node.value.length
      : 0

export const ShortCode = (): QuartzTransformerPluginInstance => ({
  name: "CalloutStudioShortCode",
  htmlPlugins() {
    return [
      () => (tree: Root) => {
        visit(tree, "element", (node: Element, _index, parent) => {
          if (node.tagName !== "code") return
          if (parent?.type === "element" && parent.tagName === "pre") return
          if (textLength(node) > MAX_LENGTH) return
          const classes = node.properties.className
          node.properties.className = [...(Array.isArray(classes) ? classes : []), "cs-nowrap"]
        })
      },
    ]
  },
})
