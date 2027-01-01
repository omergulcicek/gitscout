import type { ReactNode } from "react"

import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { percent } from "@/helpers/player-text"

import { MiniPlayerCard } from "@/components/shared/player/MiniPlayerCard"
import * as m from "@/paraglide/messages.js"

export const SUGGESTION_FOCUS_RING = "outline-none focus-visible:ring-[3px] focus-visible:ring-ring"

/** Two cards: side by side on wide screens, else one under the other. */
export const SUGGESTION_ROW = "grid gap-3 lg:grid-cols-2"

export const SUGGESTION_BUTTON =
  "framed-button flex h-9 w-full rounded-md items-center justify-center gap-1.5 px-3 text-sm font-medium transition-colors"

type SuggestionCardProps = {
  player: ListPlayer
  /** Why they were suggested, beside their card. */
  children?: ReactNode
  /** The button under the reasons; without one, their card is the only link. */
  action?: ReactNode
  /** Runs as their card is opened. */
  onOpen?: () => void
}

/** One suggested developer on a profile: their mini card, then why they were picked and an action. */
export function SuggestionCard({ player, children, action, onOpen }: SuggestionCardProps) {
  return (
    <li className="surface flex min-w-0 gap-4 p-4 lg:gap-5">
      <div className="w-26 shrink-0 self-center sm:w-32">
        <MiniPlayerCard player={player} onOpen={onOpen} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-4">
        {children}
        {action}
      </div>
    </li>
  )
}

const MATCH_BLOCKS = 10

/** How alike the two are, the first thing read on a similar developer; `why` opens the reasons. */
export function SuggestionMatch({ match, why }: { match: number; why: ReactNode }) {
  const filled = Math.round(match * MATCH_BLOCKS)
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="font-card text-2xl leading-none font-bold tabular-nums sm:text-3xl">
            {percent(match * 100)}
          </span>
          <span className="text-xs text-muted-foreground sm:text-sm">{m.suggestion_match()}</span>
        </p>
        {why}
      </div>
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: MATCH_BLOCKS }, (_, index) => (
          <span
            key={index}
            className={cn("h-2 flex-1", index < filled ? "bg-chart-accent" : "bg-muted")}
          />
        ))}
      </span>
    </div>
  )
}

/** A score where the suggested developer is ahead: the profile's own part in grey, their lead in gold. */
export function SuggestionLead({
  label,
  name,
  ownName,
  own,
  theirs
}: {
  label: string
  name: string
  ownName: string
  own: number
  theirs: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="sr-only">{m.suggestion_lead({ label, name, theirs, ownName, own })}</p>
      <p aria-hidden className="flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium">{label}</span>
        <span className="flex shrink-0 items-baseline gap-1.5 font-card leading-none tabular-nums">
          <span className="text-sm text-muted-foreground">{own} →</span>
          <span className="text-2xl leading-none font-bold">{theirs}</span>
        </span>
      </p>
      <span aria-hidden className="flex h-2 bg-muted">
        <span className="bg-foreground/30" style={{ width: `${own}%` }} />
        <span className="bg-chart-accent" style={{ width: `${Math.max(0, theirs - own)}%` }} />
      </span>
    </div>
  )
}
