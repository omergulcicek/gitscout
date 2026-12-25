import { useMemo } from "react"
import type { ReactNode } from "react"

import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { computeDuel } from "@/helpers/duel"
import type { DuelSide } from "@/helpers/duel"
import { getLangParam } from "@/helpers/localized-url"

import { CardTilt } from "@/components/shared/player/CardTilt"
import { PlayerCard } from "@/components/shared/player/PlayerCard"
import { PlayerCardMedium } from "@/components/shared/player/PlayerCardMedium"
import { DuelArena } from "@/features/duels/components/DuelArena"
import { DuelBurst } from "@/features/duels/components/DuelBurst"
import { duelBeats } from "@/features/duels/helpers/duel-beats"
import { useCardBeat } from "@/features/duels/hooks/use-card-beat"
import { useDuelPlayback } from "@/features/duels/hooks/use-duel-playback"
import * as m from "@/paraglide/messages.js"

type DuelPlayProps = {
  left: ListPlayer
  right: ListPlayer
  animateIn: boolean
  /** What sits under a side's card; the suffix keeps ids apart, since phones and wide screens each render one. */
  renderSwap: (side: DuelSide, idSuffix?: string) => ReactNode
}

/** The duel itself: two cards that react to every round and the arena between them. Remount it for another pair. */
export function DuelPlay({ left, right, animateIn, renderSwap }: DuelPlayProps) {
  const duel = useMemo(() => computeDuel(left, right), [left, right])
  const beats = useMemo(() => duelBeats(duel), [duel])
  const { beat, isDone, skip, replay } = useDuelPlayback(beats.length, duel.rounds.length)
  const taker = beats[beat - 1] ?? null

  const renderCorner = (side: DuelSide) => (
    <DuelCorner
      player={side === "left" ? left : right}
      side={side}
      beat={beat}
      taker={taker}
      result={!isDone || duel.winner === null ? null : duel.winner === side ? "won" : "lost"}
      animateIn={animateIn}
    >
      {renderSwap(side)}
    </DuelCorner>
  )

  return (
    <div className="grid grid-cols-2 items-start gap-x-3 gap-y-5 lg:grid-cols-[20rem_minmax(0,1fr)_20rem] lg:gap-x-6 xl:gap-x-10">
      {renderCorner("left")}
      <div className="max-lg:order-1 max-lg:col-span-2 max-lg:mx-auto max-lg:w-full max-lg:max-w-md">
        <DuelArena
          left={left}
          right={right}
          duel={duel}
          beats={beats}
          beat={beat}
          isDone={isDone}
          onSkip={skip}
          onReplay={replay}
        />
      </div>
      {renderCorner("right")}
      {/* On phones the cards and the rounds share the first screen, so changing a side comes after them. */}
      <div className="order-2 lg:hidden">{renderSwap("left", "-mobile")}</div>
      <div className="order-2 lg:hidden">{renderSwap("right", "-mobile")}</div>
    </div>
  )
}

type DuelCornerProps = {
  player: ListPlayer
  side: DuelSide
  beat: number
  taker: DuelSide | null
  result: "won" | "lost" | null
  animateIn: boolean
  /** Shown under the card on wide screens. */
  children: ReactNode
}

function DuelCorner({ player, side, beat, taker, result, animateIn, children }: DuelCornerProps) {
  const ref = useCardBeat<HTMLDivElement>(side, beat, taker)
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-4",
        animateIn && (side === "left" ? "duel-enter-left" : "duel-enter-right")
      )}
    >
      <div data-result={result} className="duel-card isolate">
        {result === "won" ? <DuelBurst /> : null}
        <div ref={ref}>
          <Link
            to="/{-$lang}/u/$username"
            params={{ lang: getLangParam(), username: player.login }}
            aria-label={m.duel_open_card({ name: player.name })}
            className={cn(
              "card-lift block rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring lg:rounded-[28px]",
              // The names match the corners on the picker page: the cards slide in from there.
              side === "left"
                ? "lg:[view-transition-name:duel-card-left]"
                : "lg:[view-transition-name:duel-card-right]"
            )}
          >
            <span className="block lg:hidden">
              <PlayerCardMedium player={player} />
            </span>
            <span className="block max-lg:hidden">
              <CardTilt>
                <PlayerCard player={player} />
              </CardTilt>
            </span>
          </Link>
        </div>
      </div>
      <div className="max-lg:hidden">{children}</div>
    </div>
  )
}
