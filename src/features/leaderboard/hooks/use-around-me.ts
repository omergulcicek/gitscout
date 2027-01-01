import { useEffect, useRef } from "react"

import { useQuery } from "@tanstack/react-query"

import { filterPlayers } from "@/helpers/leaderboard/leaderboard-query"

import { useLeaderboardSearch } from "@/hooks/use-leaderboard-search"
import { useViewer } from "@/hooks/use-viewer"

import { playersByLoginQueryOptions } from "@/api/players.queries"

type AroundMeOptions = {
  /** False while the rows on screen still belong to the previous search. */
  ready: boolean
  /** The rank the list is opened around, once its rows are here. */
  rank: number | undefined
}

/**
 * Opens the leaderboard around the signed-in developer and brings their row into view. Offered only when they are
 * on the list the filters leave, so "Türkiye" or "Frontend" also answers where they stand there.
 */
export function useAroundMe({ ready, rank }: AroundMeOptions) {
  const { search, update } = useLeaderboardSearch()
  const { data: viewer } = useViewer()
  const { data: own } = useQuery({
    ...playersByLoginQueryOptions(viewer ? [viewer.login] : []),
    enabled: Boolean(viewer)
  })
  const rowRef = useRef<HTMLTableRowElement>(null)
  // Only a press scrolls: a shared link or the back button keeps the page where it is.
  const shouldScroll = useRef(false)

  useEffect(() => {
    if (!shouldScroll.current || !ready || rank === undefined) return
    shouldScroll.current = false
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    rowRef.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" })
  }, [ready, rank])

  return {
    canShow: Boolean(viewer) && !search.q && filterPlayers(own ?? [], search).length > 0,
    show: () => {
      if (!viewer) return
      shouldScroll.current = true
      update({ around: viewer.login }, "leaderboard_my_rank")
    },
    rowRef
  }
}
