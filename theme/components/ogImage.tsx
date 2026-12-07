// The picture a link to the site shows when shared (1200 × 630), drawn by
// Satori (flexbox layouts only) for theme/shareImages.tsx:
//   - a page: the logo and the site's name, the page's group of chapters, its
//     title and description, and, on the right, the page's own picture (its
//     banner, theme/banners/<page>.svg) on the band's dark purple; a page with
//     no picture shows the brush there instead, faint;
//   - the home page: the hero's heading, with its accent in purple, and the
//     hero's picture (the window the home page shows).
// The site's address is at the bottom, for apps that do not print it.

export const WIDTH = 1200
export const HEIGHT = 630

const INK = "#f5f2ff"
const MUTED = "#c9bce6"
const ADDRESS = "rgba(201, 188, 230, 0.75)"
const EYEBROW = "#cfc0ff"
const ACCENT = "#b49cff"

/** The band's purple in the dark theme (custom.scss: --cs-purple). */
export const BAND = "168, 130, 255"

/** The banner's box (its viewBox is 280 × 160), drawn at the right edge. */
export const BANNER = { width: 700, viewWidth: 280, viewHeight: 160 }

export const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`

// The brush of the logo (Lucide's, ISC License), alone.
const BRUSH = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="rgb(${BAND})" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/><path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"/></svg>`,
)

const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`

export interface ShareImage {
  /** The logo, as a data URI. */
  logo: string
  siteName: string
  /** The site's address, without https:// */
  address: string
  /** Above the title: the page's group of chapters ("Styling"). */
  eyebrow?: string
  title: string
  /** The end of the title drawn in purple (the home page's "Your style."). */
  accent?: string
  description?: string
  /** The page's banner, or the home page's picture, as a data URI. */
  picture?: { src: string; kind: "banner" | "hero"; width: number; height: number }
}

export function ShareImage({ logo, siteName, address, eyebrow, title, accent, description, picture }: ShareImage) {
  const lead = accent && title.endsWith(accent) ? title.slice(0, -accent.length).trim() : title
  const tail = accent && title.endsWith(accent) ? accent : undefined
  const hero = picture?.kind === "hero"
  // Two lines at most for the title, and three for the description.
  const size = hero ? 68 : title.length > 26 ? 50 : title.length > 20 ? 56 : title.length > 14 ? 64 : 72
  const textWidth = picture ? (hero ? 520 : 490) : 720

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        fontFamily: "Inter",
        color: INK,
        backgroundColor: "#15101f",
        backgroundImage: `radial-gradient(circle at 82% 50%, rgba(${BAND}, 0.26), rgba(21, 16, 31, 0) 48%), linear-gradient(135deg, #2a2040 0%, #1b1529 55%, #14101e 100%)`,
      }}
    >
      {picture?.kind === "banner" && (
        // Faded in from the left, where the text may reach it.
        <img
          src={picture.src}
          width={picture.width}
          height={picture.height}
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            maskImage: "linear-gradient(to right, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 1) 24%)",
          }}
        />
      )}
      {hero && picture && (
        <img
          src={picture.src}
          width={610}
          height={Math.round((610 * picture.height) / picture.width)}
          style={{ position: "absolute", right: 28, top: 75 }}
        />
      )}
      {!picture && (
        <img src={BRUSH} width={440} height={440} style={{ position: "absolute", right: -10, top: 120, opacity: 0.12 }} />
      )}

      <div style={{ display: "flex", position: "absolute", left: 72, top: 60, alignItems: "center", gap: 18 }}>
        <img src={logo} width={60} height={60} />
        <div style={{ display: "flex", fontSize: 28, fontWeight: 600, color: MUTED }}>{siteName}</div>
      </div>

      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 72,
          top: hero ? 190 : 168,
          width: textWidth,
          flexDirection: "column",
          gap: hero ? 22 : 18,
        }}
      >
        {eyebrow && (
          <div style={{ display: "flex", fontSize: 22, fontWeight: 600, letterSpacing: 3, color: EYEBROW, textTransform: "uppercase" }}>
            {eyebrow}
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: size,
            fontWeight: 700,
            letterSpacing: hero ? -2 : -1.5,
            lineHeight: hero ? 1.04 : 1.06,
          }}
        >
          <div style={{ display: "flex" }}>{lead}</div>
          {tail && <div style={{ display: "flex", color: ACCENT }}>{tail}</div>}
        </div>
        {description && (
          <div style={{ display: "block", lineClamp: 3, fontSize: 26, lineHeight: 1.4, color: MUTED }}>
            {clip(description, picture ? 120 : 160)}
          </div>
        )}
      </div>

      <div style={{ display: "flex", position: "absolute", left: 72, bottom: 54, fontSize: 24, color: ADDRESS }}>{address}</div>
    </div>
  )
}
