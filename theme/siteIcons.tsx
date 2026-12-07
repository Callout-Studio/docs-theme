// The site's icon beyond the one Quartz links (static/icon.png, and the
// favicon.ico its favicon plugin makes from it): the logo itself as SVG, sharp
// at any size in browsers that take one, and the square picture iOS shows for
// a page saved to the home screen (it rounds the corners itself).
// The paths start at the site's base path, so they also hold on the "Not found"
// page, which is served at whatever address was missing.

import type { QuartzTransformerPluginInstance } from "../quartz/plugins/types"

export const SiteIcons = (): QuartzTransformerPluginInstance => ({
  name: "CalloutStudioSiteIcons",
  externalResources(ctx) {
    const base = new URL(`https://${ctx.cfg.configuration.baseUrl ?? "example.com"}`).pathname.replace(/\/$/, "")
    return {
      additionalHead: [
        <link rel="icon" type="image/svg+xml" href={`${base}/static/logo.svg`} />,
        <link rel="apple-touch-icon" href={`${base}/static/apple-touch-icon.png`} />,
      ],
    }
  },
})
