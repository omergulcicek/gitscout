import type { ReactNode } from "react"

import { cn } from "cn"

import type { LeagueMember } from "@/types/league.types"

import { sameLogin } from "@/helpers/same-login"

import { MiniPlayerCard } from "@/components/shared/player/MiniPlayerCard"
import { LeagueMonth } from "@/features/leagues/components/LeagueMonth"
import {
  OpenPodiumStep,
  PODIUM_SIZE,
  podiumOrder,
  PodiumStep
} from "@/features/leagues/components/PodiumStep"
import * as m from "@/paraglide/messages.js"

const COLUMN_CLASS = "flex min-w-0 flex-col items-center gap-3"

type RacePanelProps = {
  /** First day of the month, YYYY-MM-DD. */
  month: string
  daysLeft: number
  /** Best first. */
  members: readonly LeagueMember[]
  viewerLogin: string | undefined
  /** Under the month: how the race stands and what the person can do. */
  children?: ReactNode
}

/** The month's race inside one league: its calendar beside the best three members' cards on a podium. */
export function RacePanel({ month, daysLeft, members, viewerLogin, children }: RacePanelProps) {
  const top = members.slice(0, PODIUM_SIZE)
  const best = top[0]?.points ?? 0

  return (
    <div className="surface grid overflow-hidden lg:grid-cols-[17rem_1fr]">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:border-e">
        <LeagueMonth month={month} daysLeft={daysLeft} />
        {children}
      </div>
      <ol className="mx-auto grid w-full max-w-2xl grid-cols-3 items-end gap-1 self-end px-3 pt-4 sm:px-6 lg:pt-8">
        {top.map((member, index) => (
          <li key={member.login} className={cn(COLUMN_CLASS, podiumOrder(index))}>
            <div className="w-full max-w-34 px-1.5 sm:px-0">
              <MiniPlayerCard player={member.player} showFlag={false} />
            </div>
            <PodiumStep
              index={index}
              score={member.points ?? 0}
              best={best}
              mascotClassName="end-1.5 max-sm:hidden"
            >
              {sameLogin(member.login, viewerLogin) ? (
                <span className="text-sm leading-none font-semibold">{m.league_you()}</span>
              ) : null}
              <MemberPoints points={member.points} />
            </PodiumStep>
          </li>
        ))}
        {Array.from({ length: PODIUM_SIZE - top.length }, (_, index) => (
          <li key={`open-${index}`} className={cn(COLUMN_CLASS, podiumOrder(top.length + index))}>
            <span className="text-sm text-muted-foreground">{m.league_empty_seat()}</span>
            <OpenPodiumStep />
          </li>
        ))}
      </ol>
    </div>
  )
}

function MemberPoints({ points }: { points: number | null }) {
  if (points === null) {
    return (
      <span className="text-sm leading-none font-semibold sm:text-base">
        <span aria-hidden>–</span>
        <span className="sr-only">{m.league_points_pending()}</span>
      </span>
    )
  }
  return (
    <span className="text-sm leading-none font-semibold tabular-nums sm:text-base">
      {points} <span aria-hidden>{m.league_points()}</span>
      <span className="sr-only">{m.league_points_label()}</span>
    </span>
  )
}
