import { FRIEND_LEAGUE_HUES } from "@/constants/league.constants"

import { LEAGUE_CRESTS } from "@/features/leagues/constants/league-crests.constants"

/** FNV-1a: a plain multiply-and-add hash put the first live leagues all on one hue. */
function hashKey(key: string): number {
  let hash = 2166136261
  for (const char of key) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619) >>> 0
  }
  return hash
}

/**
 * The hue of a friend league's mark, from its stable ranking key: the same league gets the same colour every
 * month, and no colour has to be stored.
 */
export function leagueHue(key: string): number {
  return FRIEND_LEAGUE_HUES[hashKey(key) % FRIEND_LEAGUE_HUES.length] ?? 0
}

/** The drawing of a friend league's crest. Salted, so a drawing isn't tied to one hue. */
export function leagueCrest(key: string): readonly string[] {
  return LEAGUE_CRESTS[hashKey(`badge:${key}`) % LEAGUE_CRESTS.length] ?? LEAGUE_CRESTS[0]
}
