// The site is always dark, with no switch. Quartz marks dark mode with
// saved-theme="dark" on <html>, and its darkmode plugin (off in
// quartz.config.yaml) would set it from the visitor's choice; here it is set
// before the page is drawn (beforeDOMLoaded runs in <head>) and stays: moving to
// another page in the site keeps <html>.
//
// Nothing else was removed: the light colors (quartz.config.yaml) and every
// light-mode rule in custom.scss are still there. To bring light mode back,
// take this out of theme/site.ts and turn the darkmode plugin on again.

import type { QuartzComponent, QuartzComponentConstructor } from "../../quartz/components/types"

export default (() => {
  const DarkOnly: QuartzComponent = () => null
  DarkOnly.beforeDOMLoaded = `
document.documentElement.setAttribute("saved-theme", "dark")
document.documentElement.style.colorScheme = "dark"
`
  return DarkOnly
}) satisfies QuartzComponentConstructor
