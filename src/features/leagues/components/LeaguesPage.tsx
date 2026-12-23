import { useState } from "react"

import { useSuspenseQuery } from "@tanstack/react-query"
import { useHydrated } from "@tanstack/react-router"
import { Plus } from "lucide-react"
import { toast } from "sonner"

import { FRIEND_LEAGUE_PUBLIC_MIN, LEAGUE_LIMITS } from "@/constants/league.constants"

import { errorText } from "@/helpers/error-text"

import { useMyLeagues } from "@/hooks/use-league"
import { useStartGithubLogin, useViewer } from "@/hooks/use-viewer"

import { PageBackdrop } from "@/components/shared/PageBackdrop"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { LeagueBoardTable } from "@/features/leagues/components/LeagueBoardTable"
import { LeagueDraftRow } from "@/features/leagues/components/LeagueDraftRow"
import { leagueBoardQueryOptions } from "@/api/league.queries"
import * as m from "@/paraglide/messages.js"

/**
 * Every league ranked against the others, the person's own marked in it. The ranking is the same for
 * everyone and comes with the page; the person's own leagues are asked for in the browser.
 */
export function LeaguesPage() {
  const { data: board } = useSuspenseQuery(leagueBoardQueryOptions())
  const viewerQuery = useViewer()
  // This page's code loads on its own, so it can hydrate after the header's session request has answered. Until
  // it has hydrated it renders as the server did, with the viewer and their leagues unknown, so the markup matches.
  const hydrated = useHydrated()
  const viewer = hydrated ? viewerQuery.data : undefined
  const leaguesQuery = useMyLeagues()
  const leagues = hydrated ? (leaguesQuery.data ?? []) : []
  const mine = new Map(leagues.map((league) => [league.boardKey, league]))
  // The person's leagues outside the ranking, too small yet or not in it until the next refresh: drawn under it for
  // them alone, so a new league doesn't seem to vanish.
  const ranked = new Set(
    board.entries.flatMap((entry) => (entry.kind === "friend" ? [entry.id] : []))
  )
  const forming = leagues.filter((league) => !ranked.has(league.boardKey))
  const [isDrafting, setIsDrafting] = useState(false)
  const signIn = useStartGithubLogin("league", "league")
  const canCreate = !viewer || leagues.length < LEAGUE_LIMITS.perAccount
  const startLeague = () => {
    if (!hydrated || viewerQuery.isPending) return
    if (!viewer) {
      signIn.mutate(undefined, {
        onError: (error) => toast.error(errorText(error, m.login_failed))
      })
      return
    }
    // The row's input takes the focus; the browser scrolls only when it's off screen, as on a phone.
    setIsDrafting(true)
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pt-6 pb-20 outline-none sm:px-6"
    >
      <PageBackdrop />
      <PageHeader title={m.league_board_title()}>
        <p className="max-w-prose text-balance text-muted-foreground">{m.league_board_lead()}</p>
      </PageHeader>
      <LeagueBoardTable
        board={board}
        mine={mine}
        forming={forming}
        draft={isDrafting ? <LeagueDraftRow onClose={() => setIsDrafting(false)} /> : null}
        actions={
          <LeagueActions
            isError={leaguesQuery.isError}
            isSignedIn={Boolean(viewer)}
            isStarting={signIn.isPending || signIn.isSuccess}
            canCreate={canCreate}
            isDrafting={isDrafting}
            onCreate={startLeague}
          />
        }
        onStartLeague={canCreate ? startLeague : undefined}
      />
    </main>
  )
}

type LeagueActionsProps = {
  isError: boolean
  isSignedIn: boolean
  /** On the way to GitHub to sign in. */
  isStarting: boolean
  canCreate: boolean
  isDrafting: boolean
  onCreate: () => void
}

/**
 * The way to a new league, or why there isn't one. The button is the same for everyone, so nothing moves once the
 * page knows who is looking; someone signed out reads that it starts with signing in.
 */
function LeagueActions({
  isError,
  isSignedIn,
  isStarting,
  canCreate,
  isDrafting,
  onCreate
}: LeagueActionsProps) {
  if (isError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {m.error_generic()}
      </p>
    )
  }
  if (!canCreate) {
    return <p className="text-sm text-muted-foreground">{m.error_league_too_many()}</p>
  }
  const note = isDrafting
    ? m.league_limits({
        members: LEAGUE_LIMITS.members,
        leagues: LEAGUE_LIMITS.perAccount,
        min: FRIEND_LEAGUE_PUBLIC_MIN
      })
    : isSignedIn
      ? m.league_lead()
      : m.league_sign_in()
  return (
    <div className="mt-auto flex flex-col items-start gap-3">
      <p id="league-create-note" className="text-sm text-balance text-muted-foreground">
        {note}
      </p>
      <Button
        variant="gitscout"
        disabled={isStarting || isDrafting}
        aria-describedby="league-create-note"
        onClick={onCreate}
      >
        <Plus aria-hidden />
        {m.league_create_title()}
      </Button>
    </div>
  )
}
