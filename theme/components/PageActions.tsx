// The links that belong to the page rather than to the site. prepare-content.mjs
// writes the page's source path into it as `sourcePath`.
//
// theme/site.ts places the component twice, and the stylesheet shows the one that
// fits:
//   - `rail`, in the right-hand column under the table of contents and the
//     graph, which stays in view while reading: groups of links, each under a
//     small heading, with a line between the groups. Help, then the page itself
//     (edit it, see its history), then `extra`, a site's own group, if it has
//     one. With `replaceHelp`, that group is first, in Help's place.
//   - `end`, under the article, for the widths where that column is hidden: only
//     the two links most worth keeping, where to ask (or, with `replaceHelp`,
//     the first link of the site's group) and where to edit.

import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../../quartz/components/types"

import { Icon, type IconName } from "./icons"

interface Link {
  text: string
  href: string
  icon: IconName
}

interface Group {
  title: string
  links: Link[]
}

interface Options {
  /** owner/name on GitHub */
  repository: string
  branch: string
  place: "rail" | "end"
  /** The site's own group of links, last in the rail. */
  extra?: Group
  /** Show `extra` in place of the Help group. */
  replaceHelp?: boolean
}

const Links = ({ links }: { links: Link[] }) => (
  <>
    {links.map((link) => (
      <a href={link.href}>
        <Icon name={link.icon} />
        <span class="cs-link-text">{link.text}</span>
      </a>
    ))}
  </>
)

export default ((opts: Options) => {
  const PageActions: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const sourcePath = fileData.frontmatter?.sourcePath as string | undefined
    if (!sourcePath) return null
    const repo = `https://github.com/${opts.repository}`
    const title = String(fileData.frontmatter?.title ?? "")
    const file = encodeURI(sourcePath)

    // The question form opens with the title and the question's text already
    // started: where it was asked, as a link to this page and to its file.
    // GitHub fills a form's field from the query parameter that has the
    // field's id, and `question` is the id of the form's text box.
    const slug = String(fileData.slug ?? "")
    const address = cfg.baseUrl ? `https://${cfg.baseUrl}/${slug === "index" ? "" : slug}` : undefined
    const context = [
      address ? `**Page:** [${title}](${address})` : `**Page:** ${title}`,
      `**Source:** \`${sourcePath}\``,
      "",
      "**My question:**",
      "",
    ].join("\n")
    const ask: Link = {
      text: "Ask a question",
      href:
        `${repo}/issues/new?template=question.yml` +
        `&title=${encodeURIComponent(`[Question]: ${title} - `)}` +
        `&question=${encodeURIComponent(context)}`,
      icon: "question",
    }
    const edit: Link = { text: "Edit this page", href: `${repo}/blob/${opts.branch}/${file}`, icon: "pencil" }

    const own = opts.replaceHelp ? opts.extra : undefined

    if (opts.place === "end") {
      return (
        <aside class="cs-page-actions cs-page-actions-end" aria-label="About this page">
          <Links links={[own?.links[0] ?? ask, edit]} />
        </aside>
      )
    }

    const groups: Group[] = [
      own ?? {
        title: "Help",
        links: [
          ask,
          { text: "Report a bug", href: `${repo}/issues/new?template=bug_report.yml`, icon: "bug" },
          { text: "Suggest an idea", href: `${repo}/issues/new?template=feature_request.yml`, icon: "lightbulb" },
        ],
      },
      {
        title: "This page",
        links: [edit, { text: "Page history", href: `${repo}/commits/${opts.branch}/${file}`, icon: "history" }],
      },
    ]
    if (opts.extra && !own) groups.push(opts.extra)

    return (
      <aside class="cs-page-actions cs-page-actions-rail" aria-label="About this page">
        {groups.map((group) => (
          <section class="cs-rail-group">
            <h3>{group.title}</h3>
            <Links links={group.links} />
          </section>
        ))}
      </aside>
    )
  }
  return PageActions
}) satisfies QuartzComponentConstructor<Options>
