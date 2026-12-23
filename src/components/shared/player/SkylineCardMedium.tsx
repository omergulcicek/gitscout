import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"
import { COUNTRY_FLAG_URLS, FLAG_CLASS } from "@/constants/country-flag.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"
import { MEDIUM_SKYLINE, SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { avatarSrc } from "@/helpers/avatar-src"
import { fitCardName } from "@/helpers/card/card-name"
import { creatorCardFor } from "@/helpers/card/creator-card"
import { fittedSkyline, skylineOf } from "@/helpers/card/skyline"
import { creatorSkylineColors } from "@/helpers/card/skyline-face"
import { countryName, playerCountry } from "@/helpers/player-country"
import { statShort, titleText } from "@/helpers/player-text"

import { FlagImage } from "@/components/shared/FlagImage"
import { CreatorIcon } from "@/components/shared/icons/CreatorIcon"
import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import * as m from "@/paraglide/messages.js"

type SkylineCardMediumProps = {
  player: ListPlayer
  className?: string
  /** Keeps the stat row's space but leaves it blank, for an old card whose stats weren't stored. */
  statsHidden?: boolean
}

/**
 * The 2027 card at medium size. The photo and what lies on it scale with the card's width; the text below keeps
 * a readable size, and the six stats take two rows where the card is narrow. The plate and the skyline's ends
 * stand a few pixels outside the box. `OgSkylineCardMedium` is its twin for the README picture.
 */
export function SkylineCardMedium({ player, className, statsHidden }: SkylineCardMediumProps) {
  const creator = creatorCardFor(player.login)
  const colors = creator ? creatorSkylineColors(creator) : SKYLINE_COLORS[player.rarity]
  const country = playerCountry(player)
  const art = {
    skyline: skylineOf(player),
    rarity: player.rarity,
    colors,
    shape: fittedSkyline("medium", player.position, Boolean(country), { emblem: Boolean(creator) }),
    fluid: true
  }
  return (
    <figure
      data-rarity={player.rarity}
      data-design="2027"
      data-creator={creator}
      style={{
        "--card-ink": colors.ink,
        "--card-muted": colors.muted,
        "--card-accent": colors.accent,
        backgroundColor: colors.ground,
        // The classic Hall of Fame cards paint a metal frame here.
        backgroundImage: "none",
        outline: colors.outlined ? `1.5px solid ${colors.edge}` : undefined
      }}
      className={cn(
        "scout-card @container relative flex w-full flex-col rounded-[18px] font-card",
        className
      )}
    >
      <figcaption className="sr-only">
        {m.card_caption({
          name: player.name,
          ovr: player.ovr,
          position: player.position,
          title: titleText(player.title)
        })}
      </figcaption>

      <div aria-hidden className="relative aspect-[210/192] w-full shrink-0">
        <SkylineBack {...art} />
        {/* Ends under the skyline, a little above the box's end, so no line of it shows over the text. */}
        <img
          src={avatarSrc(player.avatarUrl, MEDIUM_SKYLINE.width)}
          alt=""
          width={MEDIUM_SKYLINE.width}
          height={MEDIUM_SKYLINE.height}
          className="absolute inset-x-0 top-0 h-[97%] w-full rounded-t-[18px] bg-muted object-cover object-[50%_20%]"
        />
        <SkylineArt {...art} />
        {creator ? (
          <span className="absolute top-[1%] right-[0.5%] grid size-[15cqw] place-items-center">
            <CreatorIcon creator={creator} size={24} className="h-[11.5cqw] w-auto" />
          </span>
        ) : null}
        <div className="absolute top-[2.2%] left-[3.33%] flex flex-col">
          <span className="scout-card-accent text-[13cqw] leading-[0.95] font-bold tracking-[-0.04em]">
            {player.ovr}
          </span>
          <span
            lang="en"
            className="mt-[0.9cqw] text-[5.6cqw] leading-none font-bold whitespace-nowrap uppercase"
          >
            {player.position}
          </span>
          {country ? (
            <FlagImage
              src={COUNTRY_FLAG_URLS[country]}
              label={countryName(country)}
              className={cn(FLAG_CLASS, "mt-[0.6cqw] h-[5.2cqw] self-start")}
            />
          ) : null}
        </div>
      </div>

      <div aria-hidden className="flex flex-1 flex-col px-3 pt-1.5 pb-2.5 @min-[195px]:px-3.5">
        <div className="flex items-center gap-1">
          <span className="truncate text-[13px] leading-4.75 font-bold @min-[195px]:text-[15px]">
            {fitCardName(player.name, "medium")}
          </span>
          {player.verified ? <VerifiedMark size={13} color={colors.verified} /> : null}
        </div>

        {/* Hidden rather than removed, so a card without its stats keeps the same height as the one beside it. */}
        <dl
          className={cn(
            "mt-2 grid grid-cols-3 gap-x-1 gap-y-1.5 @min-[195px]:grid-cols-6",
            statsHidden && "invisible"
          )}
        >
          {STAT_ORDER.map((key) => (
            <div key={key} className="flex flex-col-reverse items-center">
              <dt className="scout-card-muted text-[10.5px] leading-2.75 font-medium tracking-wide">
                {statShort(key)}
              </dt>
              <dd className="text-base leading-4.5 font-bold">{player.stats[key].value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-[10.5px] leading-3">
          <span className="truncate font-semibold">{titleText(player.title)}</span>
          <GitscoutMark className="scout-card-muted size-2.5 shrink-0" />
        </div>
      </div>
    </figure>
  )
}
