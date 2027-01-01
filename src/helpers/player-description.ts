import type { PlayerDetail, Position } from "@/types/player.types"

import { countryName } from "@/helpers/player-country"

import * as m from "@/paraglide/messages.js"

/** Roles that read as a kind of developer; the others (Data, DevOps, Systems, Game Dev) stand on their own. */
const DEVELOPER_ROLES: ReadonlySet<Position> = new Set([
  "Frontend",
  "Backend",
  "Full Stack",
  "Mobile"
])

/**
 * The profile's description for search results and link previews: role, country and main language first, so every
 * profile reads differently. An unknown country or language is left out. No rank: the page stays cached while ranks move.
 */
export function playerDescription(
  player: Pick<PlayerDetail, "name" | "ovr" | "position" | "ranking">
): string {
  const { name, ovr, position, ranking } = player
  const facts = [
    DEVELOPER_ROLES.has(position) ? m.meta_player_role({ role: position }) : position,
    ranking.inCountry ? countryName(ranking.inCountry.country) : null,
    ranking.inLanguage?.language
  ]
    .filter(Boolean)
    .join(" · ")
  return m.meta_player_description({ facts, name, ovr })
}
