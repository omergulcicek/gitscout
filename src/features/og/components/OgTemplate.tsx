import type { ReactNode } from "react"

import { GITSCOUT_MARK_PATH } from "@/constants/gitscout-mark.constants"
import { OG_CARD_FONT_FAMILY } from "@/constants/skyline-card.constants"

import { OG_SIZE } from "@/lib/og-image"

import { OG_GOLD, OG_LEAD, OG_SCENE } from "@/features/og/constants/og.constants"
import { svgDataUri } from "@/features/og/helpers/svg-data-uri"
import { TITLE_TRACKING, titleSize } from "@/features/og/helpers/title-size"

type OgTemplateProps = {
  title: string
  /** The part of `title` drawn in gold; the rest is white. */
  accent?: string
  lead: string
  /** Shown before the title, `size` tall like its capitals. */
  icon?: ReactNode
  /** Laid out in a row, centered in the scene's band. */
  children: ReactNode
  /** Space between the scene's parts. */
  gap?: number
}

/**
 * The one layout every link preview shares (1200×630), and the static pictures in `public/og-pages` with it: a
 * one-line title, a one-line lead, a scene, and the address always in the same spot, 64px clear of every edge.
 * Drawn with Satori: flex layout and inline styles only.
 */
export function OgTemplate({ title, accent, lead, icon, children, gap = 0 }: OgTemplateProps) {
  const at = accent ? title.lastIndexOf(accent) : -1
  const parts =
    accent && at >= 0
      ? [title.slice(0, at), accent, title.slice(at + accent.length)]
      : [title, "", ""]
  // The icon takes about as much room as four letters.
  const size = titleSize(icon ? `${title}0000` : title)

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        backgroundColor: "#0a0a0b",
        color: "#fff",
        fontFamily: OG_CARD_FONT_FAMILY
      }}
    >
      <img
        src={GROUND}
        width={OG_SIZE.width}
        height={OG_SIZE.height}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <Row top={74} height={64} gap={18}>
        {icon ?? null}
        <div
          style={{
            display: "flex",
            fontSize: size,
            fontWeight: 800,
            letterSpacing: size * TITLE_TRACKING,
            lineHeight: 1,
            whiteSpace: "pre"
          }}
        >
          {parts.map((part, index) =>
            part ? (
              <span key={index} style={{ color: index === 1 ? OG_GOLD : "#fff" }}>
                {part}
              </span>
            ) : null
          )}
        </div>
      </Row>
      <Row top={150} height={32}>
        <div
          style={{
            display: "flex",
            fontSize: 27,
            fontWeight: 600,
            lineHeight: 1,
            color: OG_LEAD,
            whiteSpace: "nowrap"
          }}
        >
          {lead}
        </div>
      </Row>
      <Row top={OG_SCENE.top} height={OG_SCENE.height} gap={gap}>
        {children}
      </Row>
      <Row top={535} height={30} gap={12}>
        <svg width={30} height={30} viewBox="0 0 6 6">
          <path fillRule="evenodd" d={GITSCOUT_MARK_PATH} fill={OG_GOLD} />
        </svg>
        <div
          style={{ display: "flex", fontSize: 27, fontWeight: 700, lineHeight: 1, color: OG_GOLD }}
        >
          gitscout.io
        </div>
      </Row>
    </div>
  )
}

type RowProps = { top: number; height: number; gap?: number; children: ReactNode }

/** A full-width line of the layout, its content centered. */
function Row({ top, height, gap = 0, children }: RowProps) {
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap,
        width: OG_SIZE.width,
        height
      }}
    >
      {children}
    </div>
  )
}

/** Neutral light from the top over a faint grid that fades out, as on the site's own heroes. */
const GROUND = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs>
<radialGradient id="light"><stop offset="0" stop-color="#24272e"/><stop offset="1" stop-color="#24272e" stop-opacity="0"/></radialGradient>
<linearGradient id="fade" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="top"><rect width="1200" height="630" fill="url(#fade)"/></mask></defs>
<rect width="1200" height="630" fill="#0a0a0b"/><ellipse cx="600" cy="0" rx="900" ry="420" fill="url(#light)"/>
<path mask="url(#top)" stroke="#fff" stroke-opacity=".043" d="${gridLines()}"/></svg>`
)

function gridLines(): string {
  const columns = Array.from({ length: 60 }, (_, index) => `M${index * 20 + 0.5} 0V630`)
  const rows = Array.from({ length: 32 }, (_, index) => `M0 ${index * 20 + 9.5}H1200`)
  return [...columns, ...rows].join("")
}
