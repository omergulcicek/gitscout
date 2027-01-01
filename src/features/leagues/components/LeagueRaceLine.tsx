import type { LeagueMember } from "@/types/league.types"

import { gapAbove, raceSummary, shortNames } from "@/features/leagues/helpers/league-stats"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type LeagueRaceLineProps = {
  members: readonly LeagueMember[]
  /** The viewer's login when they are in the league. */
  ownLogin: string | undefined
}

/** How the race stands in a sentence or two: who leads by how much, and the viewer's distance to the next place. */
export function LeagueRaceLine({ members, ownLogin }: LeagueRaceLineProps) {
  const race = shortNames(
    members.map(({ login, player, points }) => ({ login, name: player.name, points }))
  )
  const summary = raceSummary(race)
  if (!summary) return null
  const behind = ownLogin ? gapAbove(race, ownLogin) : null
  const lead =
    summary.kind === "tie"
      ? m.league_race_tie({
          names: new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(summary.names),
          points: summary.points
        })
      : summary.login === ownLogin
        ? m.league_race_you_lead({ gap: summary.gap })
        : m.league_race_lead({ name: summary.name, gap: summary.gap })

  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="font-medium text-balance">{lead}</p>
      {behind ? (
        <p className="text-balance text-muted-foreground">
          {behind.gap === 0
            ? m.league_race_level({ place: behind.place, name: behind.name })
            : m.league_race_behind(behind)}
        </p>
      ) : null}
    </div>
  )
}
