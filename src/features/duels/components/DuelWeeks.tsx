import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import type { DuelSide } from "@/helpers/duel"

import { duelWeeks } from "@/features/duels/helpers/duel-weeks"
import * as m from "@/paraglide/messages.js"

const COLUMN = 8
const BLOCK = 6
/** The dark line between the two years. */
const GAP = 4

type DuelWeeksProps = {
  left: ListPlayer
  right: ListPlayer
}

/**
 * The two cards' skylines against each other: the left player's year stands on the line and the right one's hangs
 * from it, on one scale. The busier side of each week is gold. Hidden when a card carries no weeks.
 */
export function DuelWeeks({ left, right }: DuelWeeksProps) {
  const data = duelWeeks(left.year.weeklyTotals, right.year.weeklyTotals)
  if (!data) return null
  const { weeks, ahead } = data
  // Each side gets only the height its tallest week needs, so a quiet year leaves no empty band.
  const middle = Math.max(...weeks.map((week) => week.left)) * BLOCK
  const height = middle + GAP + Math.max(...weeks.map((week) => week.right)) * BLOCK

  return (
    <section
      aria-labelledby="duel-weeks-heading"
      className="surface flex min-w-0 flex-col gap-4 px-4 py-4 sm:px-5"
    >
      <h2 id="duel-weeks-heading" className="text-sm font-medium text-balance">
        {m.duel_weeks()}
      </h2>
      <WeeksLine player={left} weeks={ahead.left} leads={ahead.left > ahead.right} />
      <svg
        aria-hidden
        viewBox={`0 0 ${weeks.length * COLUMN} ${height}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="min-h-44 w-full flex-1"
      >
        {weeks.map((week, index) => (
          <g key={index}>
            <Bar
              index={index}
              middle={middle}
              side="left"
              blocks={week.left}
              wins={week.winner === "left"}
            />
            <Bar
              index={index}
              middle={middle}
              side="right"
              blocks={week.right}
              wins={week.winner === "right"}
            />
          </g>
        ))}
      </svg>
      <WeeksLine player={right} weeks={ahead.right} leads={ahead.right > ahead.left} />
    </section>
  )
}

type BarProps = { index: number; middle: number; side: DuelSide; blocks: number; wins: boolean }

function Bar({ index, middle, side, blocks, wins }: BarProps) {
  const height = blocks * BLOCK
  return (
    <rect
      x={index * COLUMN}
      y={side === "left" ? middle - height : middle + GAP}
      width={COLUMN - 1}
      height={height}
      className={wins ? "fill-[#edc04a]" : "fill-foreground/20"}
    />
  )
}

function WeeksLine({
  player,
  weeks,
  leads
}: {
  player: ListPlayer
  weeks: number
  leads: boolean
}) {
  return (
    <p className="flex items-baseline justify-between gap-3 text-sm">
      <span className="min-w-0 truncate">{player.name}</span>
      <span
        className={cn(
          "shrink-0 tabular-nums",
          leads ? "font-semibold text-[#edc04a]" : "text-muted-foreground"
        )}
      >
        {m.duel_weeks_ahead({ count: weeks })}
      </span>
    </p>
  )
}
