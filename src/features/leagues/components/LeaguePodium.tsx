import { Plus } from "lucide-react"
import { cn } from "cn"

import type { LeagueBoardEntry, MyLeague } from "@/types/league.types"

import { LeagueMark } from "@/features/leagues/components/LeagueMark"
import { LeagueMembers } from "@/features/leagues/components/LeagueMembers"
import { LEAGUE_LINK_CLASS, LeagueRowLink } from "@/features/leagues/components/LeagueRowLink"
import { LeagueSubLine } from "@/features/leagues/components/LeagueSubLine"
import {
  OpenPodiumStep,
  PODIUM_SIZE,
  podiumOrder,
  PodiumStep
} from "@/features/leagues/components/PodiumStep"
import * as m from "@/paraglide/messages.js"

const COLUMN_CLASS = "flex w-full flex-col items-center gap-3 pt-3 text-center"

type LeaguePodiumProps = {
  /** The first three ranked leagues, best first. */
  entries: readonly LeagueBoardEntry[]
  mine: ReadonlyMap<string, MyLeague>
  /** Without it the open place isn't offered. */
  onStartLeague?: () => void
}

/** The month's best leagues on steps as high as their scores, with the mascot beside the leader. */
export function LeaguePodium({ entries, mine, onStartLeague }: LeaguePodiumProps) {
  const best = entries[0]?.score ?? 0
  const hasOpenPlace = Boolean(onStartLeague) && entries.length < PODIUM_SIZE

  return (
    <ol className="mx-auto grid w-full max-w-2xl grid-cols-3 items-end gap-1 self-end px-3 pt-2 sm:px-6 lg:pt-6">
      {entries.map((entry, index) => {
        const own = entry.kind === "friend" ? mine.get(entry.id) : undefined
        return (
          <li key={`${entry.kind}:${entry.id}`} className={cn("min-w-0", podiumOrder(index))}>
            <LeagueRowLink entry={entry} own={own} className={COLUMN_CLASS}>
              {(end) => (
                <>
                  <LeagueMark entry={entry} size={index === 0 ? 56 : 44} />
                  <span className="flex w-full min-w-0 flex-col items-center gap-0.5 px-1">
                    <span className="line-clamp-2 max-w-full text-sm font-semibold text-balance wrap-anywhere sm:text-base">
                      {entry.name}
                    </span>
                    <span className="flex max-w-full items-center gap-1 text-xs text-muted-foreground">
                      <span className="min-w-0 text-balance">
                        <LeagueSubLine entry={entry} own={own} />
                      </span>
                      {end}
                    </span>
                  </span>
                  <LeagueMembers entry={entry} own={own} />
                  <span className="sr-only">
                    {m.league_board_members_sr({ count: entry.members })}
                  </span>
                  <PodiumStep
                    index={index}
                    score={entry.score ?? 0}
                    best={best}
                    mascotClassName="end-1 sm:end-3"
                  >
                    <span className="text-sm leading-none font-semibold tabular-nums sm:text-base">
                      {entry.score} <span aria-hidden>{m.league_points()}</span>
                      <span className="sr-only">{m.league_points_label()}</span>
                    </span>
                  </PodiumStep>
                </>
              )}
            </LeagueRowLink>
          </li>
        )
      })}
      {hasOpenPlace ? (
        <li className={cn("min-w-0", podiumOrder(entries.length))}>
          <button
            type="button"
            onClick={onStartLeague}
            className={cn(LEAGUE_LINK_CLASS, COLUMN_CLASS)}
          >
            <span className="flex flex-col items-center gap-0.5 px-1">
              <span className="text-sm font-semibold text-balance">
                {m.league_board_open_place({ place: entries.length + 1 })}
              </span>
              <span className="text-xs text-balance text-muted-foreground">
                {m.league_board_open_place_cta()}
              </span>
            </span>
            <OpenPodiumStep>
              <Plus aria-hidden className="size-6" />
            </OpenPodiumStep>
          </button>
        </li>
      ) : null}
    </ol>
  )
}
