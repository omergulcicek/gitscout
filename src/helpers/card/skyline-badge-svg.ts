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
  /** A dark part after the rating: a flag, as an embedded image address, and the rank beside it. */
  rank?: { flag: string; text: string } | undefined
}

/** The badge of someone without a card. */
const NONE = { ground: "#6e7681", edge: "#9aa3ad", ink: "#ffffff" }

/** The dark side that carries the brand. */
const BRAND_GROUND = "#161b22"

const HEIGHT = 20
const FONT_SIZE = 11.5
const BASELINE = 14
const PADDING = 7
const MARK = 12
const MARK_GAP = 5
/** One pixel step where the card's colour rises out of the brand's side. */
const STEP = 3
const FLAG = { width: 13.5, height: 9, gap: 5 }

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

const rankWidth = (rank: SkylineBadgeInput["rank"]) =>
  rank ? Math.ceil(PADDING + FLAG.width + FLAG.gap + textWidth(rank.text) + PADDING) : 0

/** Pixel size of the badge `renderSkylineBadgeSvg` draws, so an `<img>` can reserve its space before it decodes. */
export function skylineBadgeSize({ label, value }: Pick<SkylineBadgeInput, "label" | "value">) {
  return { width: leftWidth(label) + rightWidth(value), height: HEIGHT }
}

/**
 * The mini README badge of the 2027 card: the mascot and the brand, then the rating on the card's own colour, which
 * steps up out of the dark side like the skyline. With a `rank`, a dark part with the flag and the rank follows; without
 * one the drawing is exactly the plain strip.
 */
export function renderSkylineBadgeSvg({
  label,
  value,
  tone,
  spoken = value,
  rank
}: SkylineBadgeInput): string {
  const { ground, edge, ink } = tone === "none" ? NONE : SKYLINE_COLORS[tone]
  const accent = tone === "none" ? ink : SKYLINE_COLORS[tone].accent
  const { width } = skylineBadgeSize({ label, value })
  const left = leftWidth(label)
  const title = escapeXml(`${label}: ${spoken}`)
  const steps = `M${left} ${HEIGHT}V13H${left + STEP}V6H${left + STEP * 2}V0`

  const full = width + rankWidth(rank)
  const flagX = width + PADDING
  const rankBase = rank
    ? `<rect width="${full}" height="${HEIGHT}" rx="4" fill="${BRAND_GROUND}"/>`
    : ""
  const rankPart = rank
    ? `<image href="${escapeXml(rank.flag)}" x="${flagX}" y="${(HEIGHT - FLAG.height) / 2}" width="${FLAG.width}" height="${FLAG.height}"/>${outlines(rank.text, flagX + FLAG.width + FLAG.gap, "#ffffff")}`
    : ""

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${full}" height="${HEIGHT}" viewBox="0 0 ${full} ${HEIGHT}" role="img" aria-label="${title}"><title>${title}</title>${rankBase}<clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="4"/></clipPath><g clip-path="url(#r)"><rect width="${width}" height="${HEIGHT}" fill="${BRAND_GROUND}"/><path d="${steps}H${width}V${HEIGHT}z" fill="${ground}"/><path d="${steps}" fill="none" stroke="${edge}" stroke-width="1.5"/></g><rect x="0.5" y="0.5" width="${full - 1}" height="${HEIGHT - 1}" rx="3.5" fill="none" stroke="#ffffff" stroke-opacity="0.14"/><path transform="translate(${PADDING} 4) scale(${MARK / 6})" fill="#f3d27a" fill-rule="evenodd" d="${GITSCOUT_MARK_PATH}"/>${outlines(label, PADDING + MARK + MARK_GAP, "#ffffff")}${outlines(value, left + STEP * 2 + PADDING, accent)}${rankPart}</svg>`
}
