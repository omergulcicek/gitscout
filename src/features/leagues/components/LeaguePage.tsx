import { Link, useHydrated } from "@tanstack/react-router"
import { ArrowLeft, Trophy } from "lucide-react"

import type { League } from "@/types/league.types"
import { FRIEND_LEAGUE_PUBLIC_MIN } from "@/constants/league.constants"

import { monthEnd, monthStart } from "@/helpers/league-month"
import { getLangParam } from "@/helpers/localized-url"
import { monthName } from "@/helpers/month-name"

import { useDevPreview } from "@/hooks/use-dev-preview"
import { useLeague, useMyLeagues } from "@/hooks/use-league"
import { useViewer } from "@/hooks/use-viewer"

import { PageBackdrop } from "@/components/shared/PageBackdrop"
import { PageHeader } from "@/components/shared/PageHeader"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { LeagueCrest } from "@/features/leagues/components/LeagueCrest"
import { LeagueExitButton } from "@/features/leagues/components/LeagueExitButton"
import { LeagueInviteButton } from "@/features/leagues/components/LeagueInviteButton"
import { LeagueJoinBox } from "@/features/leagues/components/LeagueJoinBox"
import { LeagueOwnMonth } from "@/features/leagues/components/LeagueOwnMonth"
import { LeagueRaceLine } from "@/features/leagues/components/LeagueRaceLine"
import { LeagueStandings } from "@/features/leagues/components/LeagueStandings"
import { LeagueWinMoment } from "@/features/leagues/components/LeagueWinMoment"
import { RacePanel } from "@/features/leagues/components/RacePanel"
import * as m from "@/paraglide/messages.js"

/** How far behind last month the local preview stands. */
const PREVIEW_GAP = 24

const DAY_MS = 24 * 60 * 60_000

const daysInMonth = (month: string) =>
  Math.round((monthEnd(month).getTime() - Date.parse(`${month}T00:00:00Z`)) / DAY_MS)

/**
 * One league: everyone with the link sees the race; people outside it get the invite beside it. Who is
 * looking is known only in the browser, so the server's page is the same for everybody.
 */
export function LeaguePage({ code }: { code: string }) {
  const { data: league } = useLeague(code)
  const viewerQuery = useViewer()
  // The page can hydrate after the session request has answered; until then it renders as the server did.
  const hydrated = useHydrated()
  const viewer = hydrated ? viewerQuery.data : undefined
  const isKnown = hydrated && !viewerQuery.isPending
  // Local-only: the page as its leader sees it, a little short of a made-up last month.
  const preview = useDevPreview("own-month")
  const own = preview
    ? league.members[0]
    : league.members.find((member) => member.login === viewer?.login)
  const isMember = own !== undefined
  // Their own request: the league itself is the same for everyone with the link.
  const { data: myLeagues } = useMyLeagues()
  const lastPoints = preview
    ? (own?.points ?? 0) + PREVIEW_GAP
    : (myLeagues?.find((mine) => mine.code === league.code)?.standing?.lastPoints ?? 0)
  const ownLogin = own?.login
  const hasDays = league.members.some((member) => member.days)

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pt-2 pb-20 outline-none sm:px-6"
    >
      <PageBackdrop />
      <div className="flex flex-col gap-3">
        <Link
          to="/{-$lang}/league"
          params={{ lang: getLangParam() }}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "-ms-2 w-fit ps-2"
          })}
        >
          <ArrowLeft aria-hidden />
          {m.company_league_back()}
        </Link>
        <div className="flex items-center gap-4">
          <LeagueCrest leagueKey={league.boardKey} size={64} />
          <PageHeader title={league.name} className="min-w-0 gap-1 wrap-anywhere">
            <p className="text-sm text-balance text-muted-foreground">
              <span className="max-sm:hidden">{m.league_title()} · </span>
              {m.league_meta({ members: league.members.length, days: league.daysLeft })}
            </p>
          </PageHeader>
        </div>
      </div>

      <RacePanel
        month={league.month}
        daysLeft={league.daysLeft}
        members={league.members}
        viewerLogin={ownLogin}
      >
        {own ? <LeagueWinMoment player={own.player} enabled={!preview} /> : null}
        {/* Outsiders see who leads on the podium; the invite needs the room. */}
        {isMember ? <LeagueRaceLine members={league.members} ownLogin={ownLogin} /> : null}
        {own && own.points !== null && lastPoints > 0 ? (
          <LeagueOwnMonth last={lastPoints} current={own.points} />
        ) : null}
        {!isKnown ? (
          <div className="mt-auto flex flex-col gap-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-9 w-36" />
          </div>
        ) : isMember ? (
          <MemberActions league={league} />
        ) : (
          <LeagueJoinBox league={league} />
        )}
      </RacePanel>

      <section aria-labelledby="league-standings-heading" className="flex flex-col gap-3">
        <h2 id="league-standings-heading" className="text-lg font-semibold text-balance">
          {m.league_board_heading()}
        </h2>
        <LeagueStandings
          members={league.members}
          viewerLogin={ownLogin}
          monthLength={daysInMonth(league.month)}
        />
        {hasDays ? (
          <div className="flex flex-col gap-1 px-1 text-xs text-muted-foreground">
            <p className="text-pretty">{m.league_days_legend()}</p>
            <p className="text-pretty">{m.league_tie_rule()}</p>
          </div>
        ) : null}
      </section>

      <Champions league={league} />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-t pt-4">
        <p className="max-w-prose flex-1 basis-80 text-xs text-pretty text-muted-foreground">
          {m.league_rules()}
        </p>
        {isMember ? (
          <div className="ms-auto">
            <LeagueExitButton
              code={league.code}
              isOwner={league.ownerLogin === viewer?.login}
              successor={league.successor}
            />
          </div>
        ) : null}
      </div>
    </main>
  )
}

function MemberActions({ league }: { league: League }) {
  const missing = FRIEND_LEAGUE_PUBLIC_MIN - league.members.length
  return (
    <div className="mt-auto flex flex-col items-start gap-3">
      {/* A new league is missing from the public ranking until it is big enough. */}
      {missing > 0 ? (
        <p className="text-sm text-balance text-muted-foreground">
          {m.league_forming_hint({ min: FRIEND_LEAGUE_PUBLIC_MIN, left: missing })}
        </p>
      ) : null}
      <LeagueInviteButton code={league.code} name={league.name} />
    </div>
  )
}

/** Every finished month's winners, last month first and marked. */
function Champions({ league }: { league: League }) {
  const lastMonth = monthStart(new Date(`${league.month}T00:00:00Z`), -1)
  const titles = [
    ...(league.champions.length > 0 ? [{ month: lastMonth, names: league.champions }] : []),
    ...league.pastChampions
  ]
  if (titles.length === 0) return null
  return (
    <section aria-labelledby="past-champions-heading" className="flex flex-col gap-3">
      <h2 id="past-champions-heading" className="text-lg font-semibold text-balance">
        {m.league_past_champions()}
      </h2>
      <ol className="surface flex flex-col divide-y overflow-hidden text-sm">
        {titles.map((title) => (
          <li key={title.month} className="flex items-center gap-3 px-3 py-3 sm:px-4">
            <Trophy
              aria-hidden
              className={
                title.month === lastMonth
                  ? "size-4 shrink-0 text-github-star"
                  : "size-4 shrink-0 text-muted-foreground"
              }
            />
            <span className="min-w-0 flex-1 font-medium text-pretty">{title.names.join(", ")}</span>
            <span className="shrink-0 text-muted-foreground">
              {monthName(title.month, { year: true })}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
