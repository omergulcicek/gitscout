import type { ReactNode } from "react"

import { Link } from "@tanstack/react-router"
import { ChevronRight } from "lucide-react"
import { cn } from "cn"

import type { LeagueBoard, LeagueBoardEntry, MyLeague } from "@/types/league.types"
import { FRIEND_LEAGUE_PUBLIC_MIN } from "@/constants/league.constants"

import { getLangParam } from "@/helpers/localized-url"

import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { CompanyLeagues } from "@/features/leagues/components/CompanyLeagues"
import { LeagueCrest } from "@/features/leagues/components/LeagueCrest"
import { LeagueMark } from "@/features/leagues/components/LeagueMark"
import { LeagueMembers } from "@/features/leagues/components/LeagueMembers"
import { LeagueMonth } from "@/features/leagues/components/LeagueMonth"
import { LeaguePodium } from "@/features/leagues/components/LeaguePodium"
import { LEAGUE_LINK_CLASS, LeagueRowLink } from "@/features/leagues/components/LeagueRowLink"
import { LeagueSubLine } from "@/features/leagues/components/LeagueSubLine"
import { PODIUM_SIZE } from "@/features/leagues/components/PodiumStep"
import * as m from "@/paraglide/messages.js"

const ROW_CLASS = "flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4"
/** Fixed columns, so the headings sit over them on every row. */
const RANK_CLASS = "w-6 shrink-0 text-center sm:w-7"
const MEMBERS_CLASS = "flex w-10 shrink-0 justify-end sm:w-28"
const SCORE_CLASS = "w-10 shrink-0 text-end sm:w-12"

type LeagueBoardTableProps = {
  board: LeagueBoard
  /**
   * The person's own friend leagues by their ranking key: only their rows link to the league, show its members'
   * faces and the person's place in it.
   */
  mine: ReadonlyMap<string, MyLeague>
  /** The person's own leagues not in the ranking yet, shown to them alone under it. */
  forming?: readonly MyLeague[]
  /** The row naming a new league, opened at the end of the person's leagues outside the ranking. */
  draft?: ReactNode
  /** Under the month's calendar: the way to a new league, or why there isn't one. */
  actions?: ReactNode
  /** Starts a new league for the person, or their sign-in first; without it the open place isn't offered. */
  onStartLeague?: () => void
}

/**
 * This month's ranking: the best three on a podium beside the month's calendar, the rest as rows under it, then
 * the company leagues that have no score yet.
 */
export function LeagueBoardTable({
  board,
  mine,
  forming = [],
  draft,
  actions,
  onStartLeague
}: LeagueBoardTableProps) {
  const ranked = board.entries.filter((entry) => entry.rank !== null)
  const rest = ranked.slice(PODIUM_SIZE)

  return (
    <>
      <section aria-labelledby="league-board-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="league-board-heading" className="text-lg font-semibold text-balance">
            {m.league_board_heading()}
          </h2>
          <p className="text-sm text-muted-foreground">
            {m.league_board_meta({ count: ranked.length, days: board.daysLeft })}
          </p>
        </div>
        <div className="surface grid overflow-hidden lg:grid-cols-[17rem_1fr]">
          <div className="flex flex-col gap-5 p-5 sm:p-6 lg:border-e">
            <LeagueMonth month={board.month} daysLeft={board.daysLeft} />
            {actions}
          </div>
          {ranked.length === 0 ? (
            <p className="self-center px-5 pb-6 text-sm text-balance text-muted-foreground sm:px-6 lg:py-6">
              {m.league_board_empty()}
            </p>
          ) : (
            <LeaguePodium
              entries={ranked.slice(0, PODIUM_SIZE)}
              mine={mine}
              onStartLeague={onStartLeague}
            />
          )}
        </div>
        {rest.length > 0 ? (
          <div className="surface overflow-hidden">
            <ColumnHeadings />
            <ol start={PODIUM_SIZE + 1} className="flex flex-col divide-y border-t">
              {rest.map((entry) => (
                <li key={`${entry.kind}:${entry.id}`}>
                  <BoardRow entry={entry} own={ownLeague(mine, entry)} />
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {forming.length > 0 || draft ? <FormingRows leagues={forming} draft={draft} /> : null}
        <Legend />
      </section>
      <CompanyLeagues entries={board.entries} />
    </>
  )
}

/**
 * The person's own leagues still below the public size, under the ranking and dashed: they see where the league
 * will stand and how many people it needs. Nobody else gets these rows.
 */
function FormingRows({ leagues, draft }: { leagues: readonly MyLeague[]; draft: ReactNode }) {
  const lang = getLangParam()
  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">
        {m.league_board_forming_heading()}
        <span className="text-xs font-normal text-muted-foreground">
          {m.league_board_forming_note()}
        </span>
      </p>
      <ul className="flex flex-col divide-y overflow-hidden rounded-xl border border-dashed">
        {leagues.map((league) => (
          <li key={league.code}>
            <Link
              to="/{-$lang}/league/$code"
              params={{ lang, code: league.code }}
              className={cn(LEAGUE_LINK_CLASS, ROW_CLASS)}
            >
              <span className="w-6 shrink-0 text-center text-sm text-muted-foreground">–</span>
              <LeagueCrest leagueKey={league.boardKey} size={32} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{league.name}</span>
                <span className="text-xs text-balance text-muted-foreground">
                  {/* Big enough but not in the ranking yet: it joins with the next refresh. */}
                  {league.members < FRIEND_LEAGUE_PUBLIC_MIN
                    ? m.my_league_forming({
                        count: league.members,
                        min: FRIEND_LEAGUE_PUBLIC_MIN,
                        left: FRIEND_LEAGUE_PUBLIC_MIN - league.members
                      })
                    : m.my_league_waiting({ count: league.members })}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
        {draft}
      </ul>
    </div>
  )
}

/** Visible headings over the ranked rows, so the bare numbers on the right read as the score. */
function ColumnHeadings() {
  return (
    // The same tinted band as the leaderboard's header, so the site's tables read alike.
    <div
      aria-hidden
      className="flex items-center gap-2 border-b bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] px-3 py-2 text-xs font-medium text-muted-foreground uppercase sm:gap-3 sm:px-4"
    >
      <span className={RANK_CLASS}>#</span>
      <span className="min-w-0 flex-1 ps-10 sm:ps-11">{m.league_board_column_league()}</span>
      <span className={MEMBERS_CLASS}>{m.league_board_column_members()}</span>
      <span className={SCORE_CLASS}>{m.league_board_column_score()}</span>
      <span className="size-4 shrink-0" />
    </div>
  )
}

/** A friend league the person is in; company leagues have no member list on the board. */
function ownLeague(mine: ReadonlyMap<string, MyLeague>, entry: LeagueBoardEntry) {
  return entry.kind === "friend" ? mine.get(entry.id) : undefined
}

function BoardRow({ entry, own }: { entry: LeagueBoardEntry; own: MyLeague | undefined }) {
  return (
    // No own-row mark: the members' faces already set the person's leagues apart from the letters of the rest.
    <LeagueRowLink entry={entry} own={own} className={ROW_CLASS}>
      {(end) => (
        <>
          <span className={cn(RANK_CLASS, "font-card text-sm text-muted-foreground tabular-nums")}>
            {entry.rank}
          </span>
          <LeagueMark entry={entry} size={32} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-sm font-medium max-sm:line-clamp-2 sm:truncate">
              {entry.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              <LeagueSubLine entry={entry} own={own} />
            </span>
          </span>
          <span className={MEMBERS_CLASS}>
            <LeagueMembers entry={entry} own={own} />
            <span className="sr-only">{m.league_board_members_sr({ count: entry.members })}</span>
          </span>
          <span className={cn(SCORE_CLASS, "font-card text-sm font-semibold tabular-nums")}>
            {entry.score}
            <span className="sr-only"> {m.league_points_label()}</span>
          </span>
          {end}
        </>
      )}
    </LeagueRowLink>
  )
}

/** What the ranked table's columns mean, each term drawn the way the table draws it. */
function Legend() {
  const items = [
    {
      term: (
        <span className="font-card font-semibold text-foreground">
          {m.league_board_legend_score_term()}
        </span>
      ),
      key: "score",
      text: m.league_board_legend_score()
    },
    {
      term: (
        <span className="inline-flex items-center gap-1 font-medium text-verified">
          <VerifiedMark size={14} color="var(--verified)" />
          {m.league_board_legend_verified_term()}
        </span>
      ),
      key: "verified",
      text: m.league_board_legend_verified()
    }
  ]
  return (
    // One column for the terms, as wide as the longest in this language, so every explanation starts at the same line.
    <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1.5 px-1 text-xs text-muted-foreground">
      {items.map((item) => (
        <div key={item.key} className="col-span-2 grid grid-cols-subgrid">
          <dt className="flex h-4 shrink-0 items-center">{item.term}</dt>
          <dd className="text-pretty">{item.text}</dd>
        </div>
      ))}
    </dl>
  )
}
