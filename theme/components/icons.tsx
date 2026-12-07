// Every icon the site draws, in one place. Lucide icons (ISC License),
// https://lucide.dev, exactly as Lucide draws them.
//
// Each icon moves when the pointer is over the link or button it is in ("icons
// that move" in custom.scss, matched by data-icon; IconMotion.tsx keeps a
// movement going to its end once it has started). So the order of an icon's
// strokes matters, and a stroke that is drawn again on hover has
// pathLength="1" (drawing a stroke in CSS needs its length).
//
// The site's stylesheet also draws a few Lucide icons as CSS masks (the fold
// arrows, the search box's magnifier, the graph's button), where there is no
// element of our own to hold an <svg>.

export const ICON = {
  // Help
  question:
    '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
  lightbulb:
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path pathLength="1" d="M9 18h6"/><path pathLength="1" d="M10 22h4"/>',
  // The page
  pencil:
    '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  history:
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  // The sites' own links (quartz.ts → rail)
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  // git-pull-request, with the branch written from its commit upwards, and one
  // stroke more, hidden except while it moves: the rest of the way into the
  // other branch's commit, which the merge takes.
  pullRequest:
    '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path pathLength="1" d="M18 15V8a2 2 0 0 0-2-2h-3"/><path d="M6 9v12"/><path pathLength="1" d="M13 6H9" opacity="0"/>',
  // file-text, with its lines written from left to right.
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path pathLength="1" d="M8 9h2"/><path pathLength="1" d="M8 13h8"/><path pathLength="1" d="M8 17h8"/>',
  github:
    '<path pathLength="1" d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path pathLength="1" d="M9 18c-4.51 2-5-2-7-2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  // paintbrush: the plugin's logo without its tile.
  brush:
    '<path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/><path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"/>',
  // The frame
  menu: '<path d="M4 12h16"/><path d="M4 18h16"/><path d="M4 6h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  chevronUp: '<path d="m18 15-6-6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  // panel-right-close; the chevron turns round (panel-right-open) while the
  // column is hidden (RailToggle.tsx).
  panelRight:
    '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/><path class="cs-rail-chevron" d="m8 9 3 3-3 3"/>',
}

export type IconName = keyof typeof ICON

export const Icon = ({ name, class: className }: { name: IconName; class?: string }) => (
  <svg
    class={className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    data-icon={name}
    dangerouslySetInnerHTML={{ __html: ICON[name] }}
  />
)

/** The same icon as markup, for scripts that build their own elements. */
export const iconMarkup = (name: IconName, className?: string) =>
  `<svg${className ? ` class="${className}"` : ""} viewBox="0 0 24 24" aria-hidden="true" data-icon="${name}">${ICON[name]}</svg>`
