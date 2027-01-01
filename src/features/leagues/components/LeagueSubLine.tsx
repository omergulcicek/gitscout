import type { LeagueBoardEntry, MyLeague } from "@/types/league.types"

import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import * as m from "@/paraglide/messages.js"

/**
 * One fact under a ranked league's name: the person's place in their own league, the kind for the rest. A company
 * league adds its verified members, the one place where they differ from its size.
 */
export function LeagueSubLine({
  entry,
  own
}: {
  entry: LeagueBoardEntry
  own: MyLeague | undefined
}) {
  if (own) {
    return own.standing
      ? m.league_board_own_place({ place: own.standing.place })
      : m.league_board_own_pending()
  }
  if (entry.kind === "friend") return m.league_board_friend()
  return (
    <>
      {m.league_board_company()} ·{" "}
      <span className="inline-flex items-center gap-1 align-bottom font-medium text-verified">
        <VerifiedMark size={12} color="var(--verified)" />
        {m.league_board_verified({ count: entry.verified })}
      </span>
    </>
  )
}
