import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import { avatarSrc } from "@/helpers/avatar-src"
import { computeDuel, pickShowcaseDuel } from "@/helpers/duel"
import type { Duel, DuelSide } from "@/helpers/duel"
import { getLangParam } from "@/helpers/localized-url"
import { statLabel } from "@/helpers/player-text"

import { usePauseOffscreen } from "@/hooks/use-pause-offscreen"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { RarityChip } from "@/components/shared/player/RarityChip"
import { buttonVariants } from "@/components/ui/button"
import {
  duelBeats,
  MARGIN_BLOCKS,
  marginBlocks,
  mascotStep
} from "@/features/duels/helpers/duel-beats"
import * as m from "@/paraglide/messages.js"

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
 * The duel page's stairs and blocks in small. Rounds come in one by one on a loop driven by one clock on the box (see `.home-duel-clock`), so
 * every part fades out together before the next loop. Reduced motion shows the result. The whole box
 * opens this duel.
 */
function SampleDuel({ left, right, duel }: SampleDuelProps) {
  const ref = usePauseOffscreen<HTMLAnchorElement>()
  return (
    <Link
      ref={ref}
      // Paused from the server render on: the clock starts once it is seen, not while the page is still hydrating.
      data-paused=""
      to="/{-$lang}/vs/$left/$right"
      params={{ lang: getLangParam(), left: left.login, right: right.login }}
      onClick={() => trackEvent({ name: "cta_clicked", placement: "home_duel_preset" })}
      aria-label={m.home_duel_sample_label({ left: left.name, right: right.name })}
      className="home-duel-clock surface flex h-full w-full flex-col justify-center gap-4 p-5 text-start transition-colors outline-none hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <div
        aria-hidden
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"
      >
        <Side player={left} side="left" wins={duel.winner === "left"} />
        <span className="home-duel-score font-card text-2xl leading-none font-bold tabular-nums">
          {duel.score.left}
          <span className="px-1 text-muted-foreground">–</span>
          {duel.score.right}
        </span>
        <Side player={right} side="right" wins={duel.winner === "right"} />
      </div>
      <SampleTrack duel={duel} />
      <ul aria-hidden className="flex flex-col gap-2.5">
        {duel.rounds.map((round, index) => {
          const blocks = marginBlocks(round, duel.rounds)
          return (
            <li
              key={round.key}
              style={{ "--round": index }}
              className="home-duel-round grid grid-cols-[1.75rem_minmax(0,1fr)_4.75rem_minmax(0,1fr)_1.75rem] items-center gap-2"
            >
              <Value value={round.left} wins={round.winner === "left"} side="left" />
              <Lane side="left" blocks={round.winner === "left" ? blocks : 0} />
              <span className="text-center text-xs font-medium text-muted-foreground">
                {statLabel(round.key)}
              </span>
              <Lane side="right" blocks={round.winner === "right" ? blocks : 0} />
              <Value value={round.right} wins={round.winner === "right"} side="right" />
            </li>
          )
        })}
      </ul>
    </Link>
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
        {/* Only the ring comes and goes; the avatar itself stays for the whole loop. */}
        {wins ? (
          <span className="home-duel-winner absolute inset-0 rounded-full ring-2 ring-[#edc04a] ring-offset-2 ring-offset-card" />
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

function Value({ value, wins, side }: { value: number; wins: boolean; side: DuelSide }) {
  return (
    <span
      className={cn(
        "font-card text-base leading-none font-bold tabular-nums",
        side === "left" ? "text-left" : "text-right",
        wins ? "text-[#edc04a]" : "text-muted-foreground"
      )}
    >
      {value}
    </span>
  )
}

/** Steps to each side of the middle; a player who takes every round brings the mascot to their edge. */
const REACH = 6
const STEP_PX = 3
const GROUND_PX = 5
const MASCOT_PX = 20

const COLUMNS = Array.from({ length: REACH * 2 + 1 }, (_, index) => index - REACH)

/**
 * The duel page's stairs in small: the mascot climbs toward whoever takes each round. It reads the box's clock in
 * CSS, so nothing here renders while the loop runs. Decorative.
 */
function SampleTrack({ duel }: { duel: Duel }) {
  const beats = duelBeats(duel)
  const end = mascotStep(beats)
  // Each beat adds its step as its round comes in, or as the score does for the one that settles a tie.
  const step = beats
    .map((side, index) => {
      const delta = side === "left" ? -1 : side === "right" ? 1 : 0
      const start = index < duel.rounds.length ? (0.4 + index * 0.45).toFixed(2) : "3.4"
      return `clamp(0, (var(--duel-t) - ${start}) / 0.2, 1) * ${delta}`
    })
    .join(" + ")

  return (
    <div aria-hidden className="relative h-11">
      <div className="flex h-full items-end">
        {COLUMNS.map((column) => (
          <span
            key={column}
            className="relative flex-1 bg-foreground/9"
            style={{ height: GROUND_PX + Math.abs(column) * STEP_PX }}
          >
            {/* The way from the middle to the winner lights up with the score. */}
            {column === 0 ||
            (end < 0 ? column < 0 && column >= end : column > 0 && column <= end) ? (
              <span className="home-duel-lit absolute inset-0" />
            ) : null}
          </span>
        ))}
      </div>
      <span
        className="home-duel-mascot absolute text-[#edc04a]"
        style={{
          "--duel-step": `calc(${step})`,
          "--track-columns": COLUMNS.length,
          "--track-ground": `${GROUND_PX}px`,
          "--track-rise": `${STEP_PX}px`,
          marginLeft: -MASCOT_PX / 2
        }}
      >
        <GitscoutMark width={MASCOT_PX} height={MASCOT_PX} className="block" />
      </span>
    </div>
  )
}

/** A round's margin in blocks, growing from the label toward the side that took it; one element cut into blocks. */
function Lane({ side, blocks }: { side: DuelSide; blocks: number }) {
  return (
    <span
      style={{ "--blocks": MARGIN_BLOCKS }}
      className={cn("block-track flex h-2 bg-foreground/9", side === "left" && "justify-end")}
    >
      <span
        className="h-full bg-[#edc04a]"
        style={{ width: `${(blocks / MARGIN_BLOCKS) * 100}%` }}
      />
    </span>
  )
}
