import { number } from "@/helpers/player-text"

import * as m from "@/paraglide/messages.js"

type LeaderboardResultStatusProps = {
  matched: number
  total: number
  /** The rank the list is opened around. */
  aroundRank?: number
}

/** The result count as a live region, so filtering and searching are announced. */
export function LeaderboardResultStatus({
  matched,
  total,
  aroundRank
}: LeaderboardResultStatusProps) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {/* The visible empty message below the filters is not live; this copy is the one announced. */}
      {matched === 0 ? <span className="sr-only">{m.filter_empty()} </span> : null}
      {aroundRank !== undefined
        ? m.leaderboard_rank_of({ rank: number(aroundRank), total: number(matched) })
        : matched === total
          ? m.players_count({ count: number(matched) })
          : m.players_count_filtered({ shown: number(matched), total: number(total) })}
    </p>
  )
}
