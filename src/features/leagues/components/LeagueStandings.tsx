import type { LeagueMember } from "@/types/league.types"

import { sameLogin } from "@/helpers/same-login"

import { LEAGUE_ROW, LeagueRow } from "@/features/leagues/components/LeagueRow"
import * as m from "@/paraglide/messages.js"

type LeagueStandingsProps = {
  members: readonly LeagueMember[]
  viewerLogin: string | undefined
  /** Days in the month, for the leagues whose members' days are known. */
  monthLength?: number
}

/** Everyone in a league, best first, under the same tinted band as the site's other tables. */
export function LeagueStandings({ members, viewerLogin, monthLength }: LeagueStandingsProps) {
  const max = Math.max(0, ...members.map((member) => member.points ?? 0))
  const hasDays = members.some((member) => member.days)
  return (
    <div className="surface overflow-hidden">
      <div
        aria-hidden
        className="flex items-center gap-3 border-b bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] px-3 py-2 text-xs font-medium text-muted-foreground uppercase sm:px-4"
      >
        <span className={LEAGUE_ROW.rank}>#</span>
        <span className="min-w-0 flex-1">{m.league_board_column_members()}</span>
        {hasDays ? <span className={LEAGUE_ROW.recent}>{m.league_stat_last_week()}</span> : null}
        <span className={LEAGUE_ROW.points}>{m.league_board_column_score()}</span>
        <span className={LEAGUE_ROW.card} />
      </div>
      <ol className="flex flex-col divide-y">
        {members.map((member) => (
          <LeagueRow
            key={member.login}
            member={member}
            max={max}
            isViewer={sameLogin(member.login, viewerLogin)}
            monthLength={monthLength}
          />
        ))}
      </ol>
    </div>
  )
}
