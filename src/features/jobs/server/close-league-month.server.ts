import { monthClosesAt, monthStart } from "@/helpers/league-month"

import { getLeagueChampions, getUnrecordedLeagues } from "@/server/league-store.server"
import { findLeague } from "@/server/leagues.server"

type CloseLeagueMonth = {
  status: "idle" | "done" | "failed"
  /** Logins whose profile now carries a new title. */
  winners: string[]
}

/**
 * Records last month's friend league titles once its points are final, so a winner has the badge without anyone
 * opening the league page first. One read when there is nothing left to record.
 */
export async function closeLeagueMonth(now = new Date()): Promise<CloseLeagueMonth> {
  const month = monthStart(now, -1)
  if (now < monthClosesAt(month)) return { status: "idle", winners: [] }
  try {
    const codes = await getUnrecordedLeagues(month)
    const winners: string[] = []
    // One after the other: the pooler connection can't take overlapping queries.
    for (const code of codes) {
      // Opening a league is what records its closed month; the page does the same.
      await findLeague(code)
      const titles = await getLeagueChampions(code)
      for (const title of titles) {
        if (title.month === month && title.login) winners.push(title.login)
      }
    }
    return { status: codes.length > 0 ? "done" : "idle", winners }
  } catch (error) {
    console.error("[league] could not close the month", error)
    return { status: "failed", winners: [] }
  }
}
