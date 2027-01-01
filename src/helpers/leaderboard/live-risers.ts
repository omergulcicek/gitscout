import type { ListPlayer, RiserEntry } from "@/types/player.types"

type Ratings = Readonly<Record<string, number>>

/**
 * Cards whose rating is above the one the month opened with, biggest gain first, like the monthly list. A card with
 * no rating to compare is left out.
 */
export function risersSince(players: readonly ListPlayer[], ratings: Ratings): RiserEntry[] {
  return players
    .flatMap((player) => {
      const before = ratings[player.login.toLowerCase()]
      return before !== undefined && player.ovr > before
        ? [{ player, before, after: player.ovr }]
        : []
    })
    .sort(
      (a, b) =>
        b.after - b.before - (a.after - a.before) ||
        b.after - a.after ||
        a.player.login.localeCompare(b.player.login)
    )
}

/**
 * Verified owners' risers since the month opened. Only their cards refresh daily, which makes this a perk of
 * verifying; everyone else waits for the monthly list.
 */
export function liveRisers(players: readonly ListPlayer[], ratings: Ratings): RiserEntry[] {
  return risersSince(
    players.filter((player) => player.verified === true),
    ratings
  )
}
