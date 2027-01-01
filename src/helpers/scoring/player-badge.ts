import type { Rarity } from "@/types/player.types"
import type { BadgeLocale } from "@/schemas/badge.schema"

import { badgeSvgSize, renderBadgeSvg } from "@/helpers/card/badge-svg"
import { CURRENT_CARD_DESIGN } from "@/helpers/card/card-design"
import type { CardDesign } from "@/helpers/card/card-design"
import { renderSkylineBadgeSvg, skylineBadgeSize } from "@/helpers/card/skyline-badge-svg"

import * as m from "@/paraglide/messages.js"

/**
 * The README badge address carries no language prefix; the language is chosen with `?lang=`, English if not given. The
 * preview on the page always gets the language explicitly, so it stays identical to the chosen language
 * whatever the page language is.
 */

/** The rarity name on the badge is lowercase; these are separate messages from the headings on the page. */
const TIER_NAMES = {
  icon: m.badge_tier_icon,
  gold: m.badge_tier_gold,
  silver: m.badge_tier_silver,
  bronze: m.badge_tier_bronze
} as const

type PlayerBadgeInput = {
  ovr: number
  rarity: Rarity
  locale?: BadgeLocale
  /** Today's design if omitted. */
  design?: CardDesign
  /** The rank in the player's country, drawn after the rating; `spoken` reads it out. Only the 2027 strip draws it. */
  countryRank?: { flag: string; rank: number; spoken: string } | undefined
}

const DRAWINGS = {
  "2026": { render: renderBadgeSvg, size: badgeSvgSize },
  "2027": { render: renderSkylineBadgeSvg, size: skylineBadgeSize }
} as const satisfies Record<CardDesign, unknown>

const designOf = (design: CardDesign = CURRENT_CARD_DESIGN) => design

function playerBadgeText({ ovr, rarity, locale = "en", design }: PlayerBadgeInput) {
  const options = { locale }
  const spoken = m.badge_value({ ovr, tier: TIER_NAMES[rarity]({}, options) }, options)
  return {
    label: m.badge_label({}, options),
    // The 2027 strip leaves the tier to its colour; only its accessible name still says it.
    value: designOf(design) === "2026" ? spoken : m.badge_rating({ ovr }, options),
    spoken
  }
}

/** Badge of a player who has a card; the server response and the preview on the profile page use the same output. */
export function playerBadgeSvg(input: PlayerBadgeInput): string {
  const text = playerBadgeText(input)
  const { countryRank } = input
  if (countryRank && designOf(input.design) === "2027") {
    return renderSkylineBadgeSvg({
      ...text,
      spoken: `${text.spoken} · ${countryRank.spoken}`,
      tone: input.rarity,
      rank: { flag: countryRank.flag, text: `#${countryRank.rank}` }
    })
  }
  return DRAWINGS[designOf(input.design)].render({ ...text, tone: input.rarity })
}

/** Pixel size of `playerBadgeSvg` for the same input, for the `<img>` width and height. */
export function playerBadgeSize(input: PlayerBadgeInput) {
  return DRAWINGS[designOf(input.design)].size(playerBadgeText(input))
}

/** Gray badge for a user with no card or an invalid username. */
export function unrankedBadgeSvg(locale: BadgeLocale = "en"): string {
  const options = { locale }
  return DRAWINGS[CURRENT_CARD_DESIGN].render({
    label: m.badge_label({}, options),
    value: m.badge_not_ranked({}, options),
    tone: "none"
  })
}

/** SVG address that can be shown as `<img src>` without a network request. */
export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
