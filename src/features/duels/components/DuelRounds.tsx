import { cn } from "cn"

import type { Duel, DuelSide } from "@/helpers/duel"
import { statLabel } from "@/helpers/player-text"

import { MARGIN_BLOCKS, marginBlocks } from "@/features/duels/helpers/duel-beats"
import * as m from "@/paraglide/messages.js"

const LANE = Array.from({ length: MARGIN_BLOCKS }, (_, index) => index)

type DuelRoundsProps = {
  rounds: Duel["rounds"]
  /** How many rounds are over; the others keep their values hidden from sight. */
  played: number
  /** `sm` is the sample on the home page. */
  size?: "sm" | "md"
}

/** The six rounds. Each one's margin grows in blocks from the label toward the side that took it. */
export function DuelRounds({ rounds, played, size = "md" }: DuelRoundsProps) {
  return (
    <ol className="flex flex-col" aria-label={m.duel_rounds()}>
      {rounds.map((round, index) => {
        const blocks = marginBlocks(round, rounds)
        return (
          <li
            key={round.key}
            data-played={index < played}
            data-current={index === played - 1}
            className={cn(
              "duel-round grid items-center gap-2",
              size === "sm"
                ? "grid-cols-[1.75rem_minmax(0,1fr)_4.75rem_minmax(0,1fr)_1.75rem] py-1 text-base"
                : "grid-cols-[2rem_minmax(0,1fr)_5.25rem_minmax(0,1fr)_2rem] py-1.5 text-xl"
            )}
          >
            <RoundValue value={round.left} wins={round.winner === "left"} side="left" />
            <Lane side="left" blocks={round.winner === "left" ? blocks : 0} />
            <span className="duel-round-label text-center text-xs font-medium">
              {statLabel(round.key)}
              <span className="sr-only">
                {" "}
                (
                {round.winner === "left"
                  ? m.duel_left_won()
                  : round.winner === "right"
                    ? m.duel_right_won()
                    : m.duel_tied()}
                )
              </span>
            </span>
            <Lane side="right" blocks={round.winner === "right" ? blocks : 0} />
            <RoundValue value={round.right} wins={round.winner === "right"} side="right" />
          </li>
        )
      })}
    </ol>
  )
}

function RoundValue({ value, wins, side }: { value: number; wins: boolean; side: DuelSide }) {
  return (
    <span
      className={cn(
        "duel-round-value font-card leading-none font-bold tabular-nums",
        side === "left" ? "text-left" : "text-right",
        wins ? "text-[#edc04a]" : "text-muted-foreground"
      )}
    >
      {value}
    </span>
  )
}

function Lane({ side, blocks }: { side: DuelSide; blocks: number }) {
  return (
    <span aria-hidden className={cn("flex gap-0.5", side === "left" && "flex-row-reverse")}>
      {LANE.map((index) => (
        <span
          key={index}
          data-on={index < blocks}
          className="duel-block h-2 flex-1"
          style={{ transitionDelay: `${index * 35}ms` }}
        />
      ))}
    </span>
  )
}
