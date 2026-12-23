import { cn } from "cn"

import type { CardRequestSource } from "@/schemas/analytics.schema"

import { number } from "@/helpers/player-text"

import { AddPlayerForm } from "@/components/shared/AddPlayerForm"
import { UnscoutedCards } from "@/features/duels/components/UnscoutedCards"
import * as m from "@/paraglide/messages.js"

type GetYourCardProps = {
  /** The page it sits at the foot of, for the card request's analytics. */
  source: Extract<CardRequestSource, "duel">
  /** How many developers have a card, for the count line. */
  total: number
  /** Sizes the box to the sections around it. */
  className?: string
}

/**
 * The wide get-your-card box: the form itself, so a duel visitor makes their card without leaving the page, and
 * three cards no one owns yet standing on its button.
 */
export function GetYourCard({ source, total, className }: GetYourCardProps) {
  return (
    <section
      aria-labelledby="get-your-card-heading"
      className={cn(
        "surface group relative flex w-full items-center overflow-hidden p-5 sm:p-7",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="relative flex flex-col gap-3">
          <div className="flex flex-col gap-1.5 pe-28 sm:pe-56">
            <p className="text-xs font-medium text-[#edc04a]">
              {m.cta_band_count({ total: number(total) })}
            </p>
            <h2
              id="get-your-card-heading"
              className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            >
              {m.cta_title()}
            </h2>
          </div>
          <p className="text-sm text-balance text-muted-foreground sm:pe-56">{m.cta_lead()}</p>
          {/* In the corner on a phone. Wider, they stand on the submit button: centred over its width, and cut where
            it begins, one row gap below this block. */}
          <UnscoutedCards className="absolute top-1 right-6 w-14 sm:top-auto sm:right-11 sm:-bottom-4 sm:h-28 sm:w-22 sm:[clip-path:inset(-4rem_-6rem_0)]" />
        </div>
        <AddPlayerForm source={source} compact />
      </div>
    </section>
  )
}
