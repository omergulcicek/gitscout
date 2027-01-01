import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import type { LeagueMember } from "@/types/league.types"

import { avatarSrc } from "@/helpers/avatar-src"
import { recentPoints } from "@/helpers/league-month"
import { getLangParam } from "@/helpers/localized-url"

import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { RarityChip } from "@/components/shared/player/RarityChip"
import { activeDays, currentStreak } from "@/features/leagues/helpers/league-stats"
import * as m from "@/paraglide/messages.js"

/** Fixed columns, so the headings sit over them on every row. */
export const LEAGUE_ROW = {
  rank: "w-6 shrink-0 text-center",
  recent: "w-20 shrink-0 text-end max-sm:hidden",
  points: "w-10 shrink-0 text-end sm:w-12",
  card: "w-8 shrink-0"
} as const

/** Shorter runs are too common to be worth a mention. */
const STREAK_MIN = 3

type LeagueRowProps = {
  member: LeagueMember
  /** The leader's points; the bar is measured against it. */
  max: number
  isViewer: boolean
  /** Days in the month; with it, a member's `days` show as one block per day in place of the bar. */
  monthLength?: number
}

export function LeagueRow({ member, max, isViewer, monthLength }: LeagueRowProps) {
  const { player, points, rank, login, days } = member
  const share = points && max > 0 ? (points / max) * 100 : 0
  const streak = days ? currentStreak(days) : 0
  return (
    <li>
      <Link
        to="/{-$lang}/u/$username"
        params={{ lang: getLangParam(), username: login }}
        className={cn(
          "flex items-center gap-3 px-3 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset sm:px-4",
          isViewer && "bg-muted/60 shadow-[inset_3px_0_0_var(--github-star)]"
        )}
      >
        <span
          className={cn(LEAGUE_ROW.rank, "font-card text-sm text-muted-foreground tabular-nums")}
        >
          {rank}
        </span>
        <img
          src={avatarSrc(player.avatarUrl, 36)}
          alt=""
          width={36}
          height={36}
          loading="lazy"
          className="size-9 shrink-0 rounded-full bg-muted"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium">{player.name}</span>
            {/* A company league mixes people who joined with people only their GitHub profile put in. */}
            {player.verified ? (
              <VerifiedMark size={14} color="var(--verified)" label={m.league_verified_member()} />
            ) : null}
            {isViewer ? (
              <span className="shrink-0 text-xs text-muted-foreground">{m.league_you()}</span>
            ) : null}
            {streak >= STREAK_MIN ? (
              <span className="ms-auto shrink-0 text-xs text-muted-foreground tabular-nums max-sm:hidden">
                {m.league_stat_streak()}: {m.league_stat_streak_value({ count: streak })}
              </span>
            ) : null}
          </span>
          {days && monthLength ? (
            <DayStrip days={days} monthLength={monthLength} name={player.name} />
          ) : (
            <span aria-hidden className="h-2 bg-muted">
              <span className="block h-full bg-[#edc04a]" style={{ width: `${share}%` }} />
            </span>
          )}
        </span>
        {days ? (
          <span className={cn(LEAGUE_ROW.recent, "text-sm text-muted-foreground tabular-nums")}>
            <Recent days={days} />
          </span>
        ) : null}
        <span className={cn(LEAGUE_ROW.points, "flex flex-col gap-0.5")}>
          <span className="font-card text-base leading-none font-semibold tabular-nums">
            {points === null ? (
              <>
                <span aria-hidden>–</span>
                <span className="sr-only">{m.league_points_pending()}</span>
              </>
            ) : (
              <>
                {points}
                <span className="sr-only"> {m.league_points_label()}</span>
              </>
            )}
          </span>
          {days ? (
            <span className="text-xs text-muted-foreground tabular-nums sm:hidden">
              <Recent days={days} />
            </span>
          ) : null}
        </span>
        <span className={cn(LEAGUE_ROW.card, "flex justify-end")}>
          <RarityChip ovr={player.ovr} rarity={player.rarity} size="sm" />
        </span>
      </Link>
    </li>
  )
}

/** The last week's points; hidden from one of its two places at any width, so it is read once. */
function Recent({ days }: { days: readonly number[] }) {
  return (
    <>
      +{recentPoints(days)}
      <span className="sr-only"> {m.league_last_week_label()}</span>
    </>
  )
}

/** A day's block, brighter with more contributions; the daily cap of 10 is the brightest. */
const dayTone = (count: number) =>
  count === 0
    ? "bg-muted"
    : count < 4
      ? "bg-[#edc04a]/35"
      : count < 7
        ? "bg-[#edc04a]/65"
        : "bg-[#edc04a]"

/** The month so far as one block per day; days still to come are faint. */
function DayStrip({
  days,
  monthLength,
  name
}: {
  days: number[]
  monthLength: number
  name: string
}) {
  return (
    <span
      role="img"
      aria-label={m.league_days_label({ name, active: activeDays(days) })}
      className="grid h-2.5 min-w-0 gap-px sm:gap-0.5"
      style={{ gridTemplateColumns: `repeat(${monthLength}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: monthLength }, (_, index) => {
        const count = days[index]
        return <span key={index} className={count === undefined ? "bg-muted/40" : dayTone(count)} />
      })}
    </span>
  )
}
