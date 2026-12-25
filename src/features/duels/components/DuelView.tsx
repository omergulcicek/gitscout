import { useState } from "react"

import { useLocation, useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"

import { trackEvent } from "@/lib/analytics"
import type { DuelSide } from "@/helpers/duel"
import { errorText } from "@/helpers/error-text"
import { getLangParam } from "@/helpers/localized-url"

import { useAddPlayer } from "@/hooks/use-add-player"
import { usePlayer } from "@/hooks/use-player"

import { GithubStarLink } from "@/components/shared/GithubStarLink"
import { PageBackdrop } from "@/components/shared/PageBackdrop"
import { PageHeader } from "@/components/shared/PageHeader"
import { DuelMore } from "@/features/duels/components/DuelMore"
import { DuelNumbers } from "@/features/duels/components/DuelNumbers"
import { DuelPlay } from "@/features/duels/components/DuelPlay"
import { DuelSwap } from "@/features/duels/components/DuelSwap"
import { DuelWeeks } from "@/features/duels/components/DuelWeeks"
import * as m from "@/paraglide/messages.js"

type DuelViewProps = {
  left: string
  right: string
}

export function DuelView({ left: leftLogin, right: rightLogin }: DuelViewProps) {
  const { data: left } = usePlayer(leftLogin)
  const { data: right } = usePlayer(rightLogin)
  const navigate = useNavigate()
  const addPlayer = useAddPlayer({ source: "duel_swap" })
  // The picker closes its popup on create, so the side being filled shows the wait under its own card.
  const [creatingSide, setCreatingSide] = useState<DuelSide | null>(null)
  const fromPicker = useLocation({ select: (location) => location.state.duelTransition === true })

  /** Replaces one side; the other side stays in place. */
  const replace = (side: DuelSide, login: string) => {
    trackEvent({
      name: "duel_started",
      left: side === "left" ? login : left.login,
      right: side === "right" ? login : right.login,
      via: "swap"
    })
    void navigate({
      to: "/{-$lang}/vs/$left/$right",
      params: {
        lang: getLangParam(),
        left: side === "left" ? login : left.login,
        right: side === "right" ? login : right.login
      }
    })
  }

  /** If someone not in the list is typed, their card is created first, then they enter the duel. */
  const createAndReplace = (side: DuelSide, username: string) => {
    setCreatingSide(side)
    addPlayer.mutate(username, {
      onSuccess: (player) => {
        replace(side, player.login)
      },
      onError: (error) => toast.error(errorText(error)),
      onSettled: () => setCreatingSide(null)
    })
  }

  const renderSwap = (side: DuelSide, idSuffix = "") => (
    <DuelSwap
      id={`duel-${side}${idSuffix}`}
      side={side}
      player={side === "left" ? left : right}
      exclude={[left.login, right.login]}
      onPick={(login) => replace(side, login)}
      onCreate={(username) => createAndReplace(side, username)}
      isBusy={addPlayer.isPending}
      isCreating={creatingSide === side}
    />
  )

  return (
    <>
      <PageBackdrop />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 overflow-x-clip px-4 pt-5 pb-20 outline-none sm:px-6 lg:gap-8 lg:pt-6"
      >
        {/* On phones the names are on the cards: the title is hidden so it doesn't push the duel down,
            but stays on the page as the H1 (SEO and screen readers). */}
        <PageHeader
          className="max-lg:sr-only"
          title={
            <>
              {left.name} <span className="text-muted-foreground">{m.duel_vs()}</span> {right.name}
            </>
          }
          align="center"
        />

        <DuelPlay
          key={`${left.login}-${right.login}`}
          left={left}
          right={right}
          // Arriving from the picker page the cards are already in place; the entrance doesn't play twice.
          animateIn={!fromPicker}
          renderSwap={renderSwap}
        />

        <div className="flex justify-center">
          <GithubStarLink placement="duel" />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <DuelWeeks left={left} right={right} />
          <DuelNumbers left={left} right={right} />
        </div>

        <div className="lg:mt-8">
          <DuelMore total={left.ranking.total} />
        </div>
      </main>
    </>
  )
}
