import { useEffect, useRef } from "react"

import { Link } from "@tanstack/react-router"
import { FastForward, RotateCcw, Swords } from "lucide-react"
import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import type { Duel, DuelSide } from "@/helpers/duel"
import { getLangParam } from "@/helpers/localized-url"
import { prefersReducedMotion } from "@/helpers/prefers-reduced-motion"
import { tiebreakRatings } from "@/helpers/scoring/tiebreak-ratings"

import { Button, buttonVariants } from "@/components/ui/button"
import { DuelRounds } from "@/features/duels/components/DuelRounds"
import { DuelShare } from "@/features/duels/components/DuelShare"
import { DuelTrack } from "@/features/duels/components/DuelTrack"
import { mascotStep } from "@/features/duels/helpers/duel-beats"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type DuelArenaProps = {
  left: ListPlayer
  right: ListPlayer
  duel: Duel
  /** Who takes each beat; see `duelBeats`. */
  beats: readonly (DuelSide | null)[]
  /** How many beats are over. */
  beat: number
  isDone: boolean
  onSkip: () => void
  onReplay: () => void
}

/** Between the two cards: the score and the mascot's climb, the six rounds, then the result and its actions. */
export function DuelArena({
  left,
  right,
  duel,
  beats,
  beat,
  isDone,
  onSkip,
  onReplay
}: DuelArenaProps) {
  const winner = duel.winner === "left" ? left : duel.winner === "right" ? right : null
  const played = Math.min(beat, duel.rounds.length)
  const taken = (side: DuelSide) =>
    duel.rounds.slice(0, played).filter((round) => round.winner === side).length

  const result = useRef<HTMLDivElement>(null)

  // On a short phone the result lands just under the screen's edge: bring it in, unless the visitor has left the duel.
  useEffect(() => {
    const box = result.current?.getBoundingClientRect()
    if (!isDone || !box || prefersReducedMotion()) return
    const isJustBelow = box.bottom > window.innerHeight && box.top < window.innerHeight + box.height
    if (isJustBelow) result.current?.scrollIntoView({ block: "end", behavior: "smooth" })
  }, [isDone])

  return (
    <section
      aria-label={m.duel_summary()}
      className="flex min-w-0 flex-col gap-3 lg:min-h-120 lg:justify-between lg:[view-transition-name:duel-middle]"
    >
      {/* Screen readers get the final score; the beats are visual only. */}
      <p className="sr-only">{m.duel_score({ left: duel.score.left, right: duel.score.right })}</p>
      <div aria-hidden className="flex items-end gap-3">
        <Score value={taken("left")} wins={isDone && duel.winner === "left"} />
        <DuelTrack step={mascotStep(beats.slice(0, beat))} beat={beat} isDone={isDone} />
        <Score value={taken("right")} wins={isDone && duel.winner === "right"} />
      </div>

      <DuelRounds rounds={duel.rounds} played={played} />

      {/* Always in the layout, so nothing below moves when the result comes in. */}
      <div
        ref={result}
        data-done={isDone}
        className="duel-result flex scroll-mb-16 flex-col items-center gap-3 text-center"
      >
        <div className="flex max-w-full flex-col gap-1">
          <p className="font-display text-2xl leading-tight font-semibold text-balance break-words">
            {winner ? m.duel_winner({ name: winner.name }) : m.duel_draw()}
          </p>
          {duel.decidedBy === "ovr" ? (
            <p className="text-sm text-balance text-muted-foreground tabular-nums">
              {m.duel_overtime_note(tiebreakRatings(left.ovrExact, right.ovrExact, getLocale()))}
            </p>
          ) : null}
        </div>
        <DuelShare left={left} right={right} duel={duel} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/{-$lang}/vs"
          params={{ lang: getLangParam() }}
          search={winner && isDone ? { left: winner.login } : {}}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "duel_challenge" })}
          className={buttonVariants({ variant: "gitscout-outline", size: "sm" })}
        >
          <Swords aria-hidden />
          {/* Before the result is in, the button must not give the winner away. */}
          {winner && isDone ? m.duel_challenge_winner() : m.duel_new()}
        </Link>
        <Button type="button" variant="ghost" size="sm" onClick={isDone ? onReplay : onSkip}>
          {isDone ? <RotateCcw aria-hidden /> : <FastForward aria-hidden />}
          {isDone ? m.duel_replay() : m.duel_skip()}
        </Button>
      </div>
    </section>
  )
}

function Score({ value, wins }: { value: number; wins: boolean }) {
  return (
    <span
      className={cn(
        "w-11 text-center font-card text-6xl leading-none font-bold tabular-nums transition-colors duration-300",
        wins && "text-[#edc04a]"
      )}
    >
      <span key={value} className="score-tick">
        {value}
      </span>
    </span>
  )
}
