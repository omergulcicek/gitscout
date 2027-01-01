import type { Rarity } from "@/types/player.types"
import { BADGE_GLYPHS } from "@/constants/badge-glyphs.constants"
import { GITSCOUT_MARK_PATH } from "@/constants/gitscout-mark.constants"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { escapeXml } from "@/helpers/card/badge-svg"

type SkylineBadgeInput = {
  label: string
  value: string
  tone: Rarity | "none"
  /** Read out instead of `value`, to name the tier the drawing shows only by its colour. */
  spoken?: string
}

/** The badge of someone without a card. */
const NONE = { ground: "#6e7681", edge: "#9aa3ad", ink: "#ffffff" }

const HEIGHT = 20
const FONT_SIZE = 11.5
const BASELINE = 14
const PADDING = 7
const MARK = 12
const MARK_GAP = 5
/** One pixel step where the card's colour rises out of the brand's side. */
const STEP = 3

const advance = (char: string) => BADGE_GLYPHS[char]?.[0] ?? 0

const textWidth = (text: string) =>
  ([...text].reduce((sum, char) => sum + advance(char), 0) * FONT_SIZE) / 1000

/** The text as outlines, starting at `x`. */
function outlines(text: string, x: number, fill: string): string {
  let at = 0
  let glyphs = ""
  for (const char of text) {
    const path = BADGE_GLYPHS[char]?.[1]
    if (path) glyphs += `<path transform="translate(${at})" d="${path}"/>`
    at += advance(char)
  }
  return `<g fill="${fill}" transform="translate(${x} ${BASELINE}) scale(${FONT_SIZE / 1000})">${glyphs}</g>`
}

const leftWidth = (label: string) =>
  Math.ceil(PADDING + MARK + MARK_GAP + textWidth(label) + PADDING)

const rightWidth = (value: string) => Math.ceil(STEP * 2 + PADDING + textWidth(value) + PADDING)

/** Pixel size of the badge `renderSkylineBadgeSvg` draws, so an `<img>` can reserve its space before it decodes. */
export function skylineBadgeSize({ label, value }: Pick<SkylineBadgeInput, "label" | "value">) {
  return { width: leftWidth(label) + rightWidth(value), height: HEIGHT }
}

/**
 * The mini README badge of the 2027 card: the mascot and the brand, then the rating on the card's own colour, which
 * steps up out of the dark side like the skyline.
 */
export function renderSkylineBadgeSvg({
  label,
  value,
  tone,
  spoken = value
}: SkylineBadgeInput): string {
  const { ground, edge, ink } = tone === "none" ? NONE : SKYLINE_COLORS[tone]
  const accent = tone === "none" ? ink : SKYLINE_COLORS[tone].accent
  const { width } = skylineBadgeSize({ label, value })
  const left = leftWidth(label)
  const title = escapeXml(`${label}: ${spoken}`)
  const steps = `M${left} ${HEIGHT}V13H${left + STEP}V6H${left + STEP * 2}V0`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" role="img" aria-label="${title}"><title>${title}</title><clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="4"/></clipPath><g clip-path="url(#r)"><rect width="${width}" height="${HEIGHT}" fill="#161b22"/><path d="${steps}H${width}V${HEIGHT}z" fill="${ground}"/><path d="${steps}" fill="none" stroke="${edge}" stroke-width="1.5"/></g><rect x="0.5" y="0.5" width="${width - 1}" height="${HEIGHT - 1}" rx="3.5" fill="none" stroke="#ffffff" stroke-opacity="0.14"/><path transform="translate(${PADDING} 4) scale(${MARK / 6})" fill="#f3d27a" fill-rule="evenodd" d="${GITSCOUT_MARK_PATH}"/>${outlines(label, PADDING + MARK + MARK_GAP, "#ffffff")}${outlines(value, left + STEP * 2 + PADDING, accent)}</svg>`
}
