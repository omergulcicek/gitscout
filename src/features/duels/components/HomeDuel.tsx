import { useMemo, useRef } from "react"

import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import { avatarSrc } from "@/helpers/avatar-src"
import { computeDuel, pickShowcaseDuel } from "@/helpers/duel"
import type { Duel, DuelSide } from "@/helpers/duel"
import { getLangParam } from "@/helpers/localized-url"
import { tiebreakRatings } from "@/helpers/scoring/tiebreak-ratings"

import { useOnScreen } from "@/hooks/use-on-screen"

import { RarityChip } from "@/components/shared/player/RarityChip"
import { buttonVariants } from "@/components/ui/button"
import { DuelRounds } from "@/features/duels/components/DuelRounds"
import { DuelTrack } from "@/features/duels/components/DuelTrack"
import { duelBeats, mascotStep } from "@/features/duels/helpers/duel-beats"
import { useDuelPlayback } from "@/features/duels/hooks/use-duel-playback"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type HomeDuelProps = {
  /** The top of the list; the sample duel is picked from it, so the section needs no request of its own. */
  players: ListPlayer[]
  /** A fixed pair to show instead, left then right; used only when it has both players. */
  pair?: ListPlayer[]
}

/**
 * The home page's invitation to a duel: a sample duel from the top of the list that plays its six
 * rounds out, and a link to the duel page. Hidden when the list has fewer than two players.
 */
export function HomeDuel({ players, pair }: HomeDuelProps) {
  const [left, right] = pair ?? []
  const showcase =
    left && right ? { left, right, duel: computeDuel(left, right) } : pickShowcaseDuel(players)
  if (!showcase) return null

  return (
    // A panel of the home "play" pair: the subgrid lines its header and demo up with the league's.
    <section
      className="row-span-2 grid grid-rows-subgrid gap-4"
      aria-labelledby="home-duel-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:flex-nowrap">
        <div className="flex max-w-md min-w-0 flex-col gap-1">
          <h2 id="home-duel-heading" className="text-xl font-semibold">
            {m.duel_title()}
          </h2>
          <p className="text-sm text-balance text-muted-foreground">{m.home_duel_lead()}</p>
        </div>
        <Link
          to="/{-$lang}/vs"
          params={{ lang: getLangParam() }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "home_duel" })}
          className={buttonVariants({
            variant: "gitscout-outline",
            size: "sm",
            className: "shrink-0"
          })}
        >
          {m.home_duel_find_rival()}
          <ArrowRight aria-hidden />
        </Link>
      </div>
      <SampleDuel {...showcase} />
    </section>
  )
}

type SampleDuelProps = { left: ListPlayer; right: ListPlayer; duel: Duel }

/**
 * The duel page's own playback in small: the same stairs, hops and rounds, and the same note when extra time settles
 * it. It loops while on screen; reduced motion shows the result. The whole box opens this duel.
 */
function SampleDuel({ left, right, duel }: SampleDuelProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const isPaused = !useOnScreen(ref)
  const beats = useMemo(() => duelBeats(duel), [duel])
  const { beat, isDone } = useDuelPlayback(beats.length, duel.rounds.length, {
    isLooping: true,
    isPaused
  })
  const played = Math.min(beat, duel.rounds.length)
  const taken = (side: DuelSide) =>
    duel.rounds.slice(0, played).filter((round) => round.winner === side).length
  const winner = duel.winner === "left" ? left : duel.winner === "right" ? right : null

  return (
    <Link
      ref={ref}
      to="/{-$lang}/vs/$left/$right"
      params={{ lang: getLangParam(), left: left.login, right: right.login }}
      onClick={() => trackEvent({ name: "cta_clicked", placement: "home_duel_preset" })}
      aria-label={m.home_duel_sample_label({ left: left.name, right: right.name })}
      className="surface flex h-full w-full flex-col justify-center gap-3 p-5 text-start transition-colors outline-none hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <div
        aria-hidden
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"
      >
        <Side player={left} side="left" wins={isDone && duel.winner === "left"} />
        <span className="font-card text-2xl leading-none font-bold tabular-nums">
          <Score value={taken("left")} />
          <span className="px-1 text-muted-foreground">–</span>
          <Score value={taken("right")} />
        </span>
        <Side player={right} side="right" wins={isDone && duel.winner === "right"} />
      </div>
      <div aria-hidden className="flex">
        <DuelTrack size="sm" step={mascotStep(beats.slice(0, beat))} beat={beat} isDone={isDone} />
      </div>
      <div aria-hidden>
        <DuelRounds rounds={duel.rounds} played={played} size="sm" />
      </div>
      {/* Always in the layout, so the box keeps its height through the loop. */}
      <div
        aria-hidden
        data-done={isDone}
        className="duel-result flex flex-col gap-0.5 text-center text-balance"
      >
        <span className="font-display text-base leading-tight font-semibold">
          {winner ? m.duel_winner({ name: winner.name }) : m.duel_draw()}
        </span>
        {duel.decidedBy === "ovr" ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {m.duel_overtime_note(tiebreakRatings(left.ovrExact, right.ovrExact, getLocale()))}
          </span>
        ) : null}
      </div>
    </Link>
  )
}

function Score({ value }: { value: number }) {
  return (
    <span key={value} className="score-tick">
      {value}
    </span>
  )
}

function Side({ player, side, wins }: { player: ListPlayer; side: DuelSide; wins: boolean }) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-2",
        side === "right" && "flex-row-reverse text-right"
      )}
    >
      <span className="relative shrink-0">
        <img
          src={avatarSrc(player.avatarUrl, 36)}
          alt=""
          width={36}
          height={36}
          loading="lazy"
          className="size-9 rounded-full bg-muted"
        />
        {/* The ring comes with the result; the avatar itself stays for the whole loop. */}
        {wins ? (
          <span className="absolute inset-0 rounded-full ring-2 ring-[#edc04a] ring-offset-2 ring-offset-card" />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-sm font-medium">{player.name}</span>
        <span className={cn("flex", side === "right" && "justify-end")}>
          <RarityChip ovr={player.ovr} rarity={player.rarity} size="sm" />
        </span>
      </span>
    </span>
  )
}
