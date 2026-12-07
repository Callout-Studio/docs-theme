// The picture a link to the site shows when shared (1200 × 630), drawn by
// Satori (flexbox layouts only) for theme/shareImages.tsx. Few words, large:
// the chat app prints the page's description under the picture anyway.
//   - a page: the logo and the site's name, the page's group of chapters and
//     its title, and, on the right, the page's own picture (its banner,
//     theme/banners/<page>.svg) on the band's dark purple; a page with no
//     picture shows the brush there instead, faint;
//   - the home page: the hero's heading, with its accent in purple, and the
//     hero's picture (the window the home page shows).

export const WIDTH = 1200
export const HEIGHT = 630

const INK = "#f5f2ff"
const MUTED = "#c9bce6"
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

export interface ShareImage {
  /** The logo, as a data URI. */
  logo: string
  siteName: string
  /** Above the title: the page's group of chapters ("Styling"). */
  eyebrow?: string
  title: string
  /** The end of the title drawn in purple (the home page's "Your style."). */
  accent?: string
  /** The page's banner, or the home page's picture, as a data URI. */
  picture?: { src: string; kind: "banner" | "hero"; width: number; height: number }
}

/** The title's size: as large as its length allows, its longest word on one line. */
function titleSize(title: string, hero: boolean) {
  if (hero) return 68
  if (title.length <= 12) return 80
  if (title.length <= 20) return 72
  if (title.length <= 26) return 64
  return 58
}

export function ShareImage({ logo, siteName, eyebrow, title: words, accent, picture }: ShareImage) {
  // A hyphen inside a word does not break the line ("right-click").
  const title = words.replace(/(\w)-(\w)/g, "$1‑$2")
  const lead = accent && title.endsWith(accent) ? title.slice(0, -accent.length).trim() : title
  const tail = accent && title.endsWith(accent) ? accent : undefined
  const hero = picture?.kind === "hero"
  const textWidth = picture ? (hero ? 520 : 490) : 700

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
        // Faded in from the left, where the title may reach it.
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

      {/* The group and the title, in the middle of the space under the logo. */}
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: 72,
          top: 130,
          width: textWidth,
          height: 440,
          flexDirection: "column",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {eyebrow && (
          <div style={{ display: "flex", fontSize: 24, fontWeight: 600, letterSpacing: 3, color: EYEBROW, textTransform: "uppercase" }}>
            {eyebrow}
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: titleSize(title, hero),
            fontWeight: 700,
            letterSpacing: hero ? -2 : -1.5,
            lineHeight: 1.06,
          }}
        >
          <div style={{ display: "flex" }}>{lead}</div>
          {tail && <div style={{ display: "flex", color: ACCENT }}>{tail}</div>}
        </div>
      </div>
    </div>
  )
}
