import { useEffect, useState } from "react"

import type { LeagueWin } from "@/types/league.types"

import { monthStart } from "@/helpers/league-month"

import { useDevPreview } from "@/hooks/use-dev-preview"
import { useMyLeagueWin } from "@/hooks/use-league"

const storageKey = (login: string) => `gitscout-league-win:${login.toLowerCase()}`

function readSeen(login: string): string {
  try {
    return window.localStorage.getItem(storageKey(login)) ?? ""
  } catch {
    // Storage can be blocked (private mode, settings): then the moment may play again on the next visit.
    return ""
  }
}

function writeSeen(login: string, month: string) {
  try {
    window.localStorage.setItem(storageKey(login), month)
  } catch (error) {
    console.warn("Could not remember the celebrated league title", error)
  }
}

/** Last month's title of the signed-in person, once per browser; `null` when there is nothing to celebrate. */
export function useLeagueWin(login: string, enabled: boolean) {
  const preview = useDevPreview("title")
  const { data } = useMyLeagueWin(enabled && !preview)
  // Decided once per visit, so remembering the title doesn't close its own dialog.
  const [win, setWin] = useState<LeagueWin | null | undefined>(undefined)
  const [dismissed, setDismissed] = useState(false)

  if (win === undefined) {
    if (preview) setWin({ month: monthStart(new Date(), -1), points: 214 })
    else if (enabled && data !== undefined)
      setWin(data && data.month > readSeen(login) ? data : null)
  }

  useEffect(() => {
    // Storage is outside React: the title counts as celebrated once its dialog is up.
    if (win && !preview) writeSeen(login, win.month)
  }, [win, preview, login])

  return { win: dismissed ? null : (win ?? null), dismiss: () => setDismissed(true) }
}
