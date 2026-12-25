import type { CardOccasion } from "@/types/card-preview.types"
import { CREATOR_CARD_BY_ID } from "@/constants/creator-cards.constants"
import type { CreatorId } from "@/constants/creator-cards.constants"
import type { SkylineColors } from "@/constants/skyline-card.constants"
import { SKYLINE_DAY_COLORS } from "@/constants/skyline-ornaments.constants"
import type { SkylineDay } from "@/constants/skyline-ornaments.constants"
import { TEAM_THEMES } from "@/constants/team-theme.constants"
import { TEAMS } from "@/constants/team.constants"
import type { Team } from "@/constants/team.constants"

import { isCreatorId } from "@/helpers/card/creator-card"

/** A special face on the 2027 layout: its colours, and what is drawn on it. */
export type SkylineFace = { colors: SkylineColors } & (
  | { kind: "day"; day: SkylineDay }
  | { kind: "team"; team: Team }
  | { kind: "creator"; creator: CreatorId }
)

const FOLD_SHADE = 0.55

/** The same colour in shade, for the parts that fold back behind the card. */
function shaded(hex: string): string {
  const channels = [1, 3, 5].map((at) =>
    Math.round(Number.parseInt(hex.slice(at, at + 2), 16) * FOLD_SHADE)
  )
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`
}

function teamColors(team: Team): SkylineColors {
  const { bg, accent, line, tone } = TEAM_THEMES[team]
  const light = tone === "light"
  return {
    ground: bg[0],
    edge: line,
    ink: light ? "#0f1a2e" : "#ffffff",
    muted: light ? "#4a5364" : "rgba(255, 255, 255, 0.78)",
    accent,
    // Blue melts into the red and blue grounds.
    verified: light ? "#0072b8" : "#ffffff",
    fold: shaded(line),
    outlined: true,
    ...(light ? { mascot: accent, halo: "#ffffff" } : {})
  }
}

export function creatorSkylineColors(creator: CreatorId): SkylineColors {
  const { theme } = CREATOR_CARD_BY_ID[creator]
  return {
    ground: theme.face[0],
    edge: theme.line,
    ink: theme.ink,
    muted: theme.muted,
    accent: theme.accent,
    verified: "#3cbbf9",
    fold: shaded(theme.line),
    outlined: true
  }
}

const isDay = (occasion: CardOccasion): occasion is SkylineDay =>
  Object.hasOwn(SKYLINE_DAY_COLORS, occasion)

/** The face of a special card; none for the Pixel and LEGO cards, which draw the whole card themselves. */
export function skylineFace(occasion: CardOccasion): SkylineFace | undefined {
  if (isDay(occasion)) return { kind: "day", day: occasion, colors: SKYLINE_DAY_COLORS[occasion] }
  if (isCreatorId(occasion)) {
    return { kind: "creator", creator: occasion, colors: creatorSkylineColors(occasion) }
  }
  const team = TEAMS.find((item) => item === occasion)
  return team && { kind: "team", team, colors: teamColors(team) }
}
