import { useState } from "react"
import type { CSSProperties, ReactNode } from "react"

import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import type { CardOccasion } from "@/types/card-preview.types"
import type { ListPlayer, Position } from "@/types/player.types"
import type { CountryCode } from "@/constants/player-country.constants"

import { getLangParam } from "@/helpers/localized-url"
import { playerCountry } from "@/helpers/player-country"

import { PageHeader } from "@/components/shared/PageHeader"
import { CardTilt } from "@/components/shared/player/CardTilt"
import { PlayerCard } from "@/components/shared/player/PlayerCard"
import { PlayerCardMedium } from "@/components/shared/player/PlayerCardMedium"
import { ShowcaseFilters } from "@/components/shared/player/ShowcaseFilters"
import * as m from "@/paraglide/messages.js"

export type ShowcaseCard = {
  player: ListPlayer
  occasion: CardOccasion
  /** Extra custom properties on the card's frame, such as a creator's own glow color. */
  style?: CSSProperties
}

type CardShowcaseProps = {
  title: string
  lead: ReactNode
  /** Links under the lead: the leaderboard filter and any outside source. */
  links: ReactNode
  cards: readonly ShowcaseCard[]
  /**
   * Two medium cards a row on phones, for a long list. The medium card finds a creator's face by itself, so it
   * suits the Hall of Fame; other occasions here would need passing on.
   */
  hasCompactPhone?: boolean
}

/**
 * Shared layout of the card showcase pages (Hall of Fame, GitHub Stars): header, links, country and role
 * filters, then the cards in the same three-column grid as the special cards page.
 */
export function CardShowcase({
  title,
  lead,
  links,
  cards,
  hasCompactPhone = false
}: CardShowcaseProps) {
  const [country, setCountry] = useState<CountryCode>()
  const [position, setPosition] = useState<Position>()
  const players = cards.map((card) => card.player)
  const shown = cards.filter(
    ({ player }) =>
      (!country || playerCountry(player) === country) && (!position || player.position === position)
  )

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 overflow-x-clip px-4 pt-6 pb-20 outline-none sm:px-6"
    >
      <PageHeader title={title} className="max-w-3xl">
        <p className="text-balance text-muted-foreground">{lead}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">{links}</div>
      </PageHeader>

      <section aria-label={title} className="flex flex-col gap-8">
        <ShowcaseFilters
          players={players}
          shown={shown.length}
          country={country}
          position={position}
          onCountryChange={setCountry}
          onPositionChange={setPosition}
        />
        {shown.length > 0 ? (
          <ul
            className={cn(
              GRID_CLASS,
              hasCompactPhone &&
                "max-md:grid-cols-2 max-md:items-stretch max-md:gap-3 sm:max-md:gap-4"
            )}
          >
            {shown.map((card, index) => (
              <ShowcaseItem
                key={card.player.login}
                card={card}
                index={index}
                hasCompactPhone={hasCompactPhone}
              />
            ))}
          </ul>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">{m.filter_empty()}</p>
        )}
      </section>
    </main>
  )
}

// Three cards a row from tablets up, at 70% and then 90% scale; four 224px cards (70%) fit the 976px page.
const GRID_CLASS =
  "grid justify-items-center gap-x-4 gap-y-12 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-10"

/** Cards in the first row on wide screens; the photos below wait until they near the screen. */
const FIRST_ROW = 4

type ShowcaseItemProps = { card: ShowcaseCard; index: number; hasCompactPhone: boolean }

function ShowcaseItem({
  card: { player, occasion, style },
  index,
  hasCompactPhone
}: ShowcaseItemProps) {
  const lang = getLangParam()
  return (
    <li className="w-full max-w-80 md:max-w-56 lg:max-w-72 xl:max-w-56">
      <div
        data-rarity={player.rarity}
        style={style}
        className="relative md:h-84 md:w-56 lg:h-108 lg:w-72 xl:h-84 xl:w-56"
      >
        <div
          aria-hidden
          className={cn(
            "scout-card-glow pointer-events-none absolute inset-x-3 -top-2 -bottom-10",
            hasCompactPhone && "max-md:hidden"
          )}
        />
        {/* The scale sits outside the card itself: downloads capture the card at full size. */}
        <div className="md:w-80 md:origin-top-left md:scale-70 lg:scale-90 xl:scale-70">
          <Link
            to="/{-$lang}/u/$username"
            params={{ lang, username: player.login }}
            aria-label={m.duel_open_card({ name: player.name })}
            className="card-lift relative block rounded-[28px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            {/* Both sizes are in the page and CSS shows one, so it needs no resize after loading. Lazy photos keep the
                hidden one from being fetched. */}
            <div className={cn(hasCompactPhone && "max-md:hidden")}>
              <CardTilt>
                <PlayerCard
                  player={player}
                  occasion={occasion}
                  photo={
                    hasCompactPhone || index >= FIRST_ROW
                      ? "later"
                      : index === 0
                        ? "first"
                        : undefined
                  }
                />
              </CardTilt>
            </div>
            {hasCompactPhone ? (
              <PlayerCardMedium player={player} photo="later" className="md:hidden" />
            ) : null}
          </Link>
        </div>
      </div>
    </li>
  )
}
