import type { Ref } from "react"

import { cn } from "cn"

import type { CardOccasion } from "@/types/card-preview.types"
import type { ListPlayer } from "@/types/player.types"
import { BADGE_SIGNATURE } from "@/constants/badge.constants"
import { CARD_OCCASIONS } from "@/constants/card-occasion.constants"
import { PLAYER_CARD_SIZE } from "@/constants/card-size.constants"
import { COUNTRY_FLAG_URLS, FLAG_CLASS } from "@/constants/country-flag.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"
import { TEAM_NAMES } from "@/constants/team.constants"

import { avatarSrc } from "@/helpers/avatar-src"
import { fitCardName } from "@/helpers/card/card-name"
import { fittedSkyline, skylineArt, skylineOf } from "@/helpers/card/skyline"
import { skylineFace } from "@/helpers/card/skyline-face"
import { countryName, playerCountry } from "@/helpers/player-country"
import { rarityLabel, statShort, titleText } from "@/helpers/player-text"

import { FlagImage } from "@/components/shared/FlagImage"
import { CreatorIcon } from "@/components/shared/icons/CreatorIcon"
import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { SkylineOrnaments } from "@/components/shared/icons/SkylineOrnaments"
import { TeamCrest } from "@/components/shared/icons/TeamCrest"
import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { LivePortrait } from "@/components/shared/player/LivePortrait"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import * as m from "@/paraglide/messages.js"

type SkylineCardProps = {
  player: ListPlayer
  ref?: Ref<HTMLElement>
  /** Keeps the stat row's space but leaves it blank, for an old card whose stats weren't stored. */
  statsHidden?: boolean
  /** A special card: its own colours, ornaments or emblem, and its wish in place of the title. */
  occasion?: CardOccasion
  /** `first`: the page's main picture, fetched ahead of the rest. `later`: one of many, fetched as it nears the screen. */
  photo?: "first" | "later"
  /** Shows the owner's portre.io portrait instead of the photo; see `PlayerCard`. */
  portrait?: "reacts" | "watches"
}

/** Where a crest or a logo lies on the emblem plate. */
const EMBLEM_BOX = { top: 3, right: 4, width: 44, height: 44 }

/** Usernames longer than this get smaller type; GitHub allows 39 characters. */
const LOGIN_FITS = 28

/** Wishes longer than this get smaller type, to stay whole beside the address. */
const WISH_FITS = 25

/**
 * The card everyone wears from 2027: the photo across the full width and the last 52 weeks rising into it. The
 * plate and the skyline reach up to `SKYLINE_BLEED` past the box, so nothing around the card may cut it there.
 * Every text that varies in length has a row of its own, so long names, usernames and roles never meet.
 * `OgSkylineCard` is its twin for the PNGs; change both together.
 */
export function SkylineCard({
  player,
  ref,
  statsHidden,
  occasion,
  photo,
  portrait
}: SkylineCardProps) {
  const face = occasion ? skylineFace(occasion) : undefined
  const colors = face?.colors ?? SKYLINE_COLORS[player.rarity]
  // The Republic Day card is the flag itself, so it shows no second one.
  const republicDay = occasion === "republic-day"
  const country = republicDay ? undefined : playerCountry(player)
  const art = {
    skyline: skylineOf(player),
    rarity: player.rarity,
    colors,
    shape: fittedSkyline("full", player.position, Boolean(country), {
      digits: String(player.ovr).length,
      emblem: republicDay ? "flag" : face?.kind === "team" || face?.kind === "creator"
    })
  }
  const wish = occasion ? CARD_OCCASIONS[occasion].wish() : ""
  const { ground, spot } = skylineArt(art.skyline, art.shape)

  const photoImage = (
    <img
      src={avatarSrc(player.avatarUrl, PLAYER_CARD_SIZE.width)}
      alt={m.avatar_alt({ name: player.name })}
      crossOrigin="anonymous"
      fetchPriority={photo === "first" ? "high" : undefined}
      loading={photo === "later" ? "lazy" : undefined}
      width={PLAYER_CARD_SIZE.width}
      height={PLAYER_CARD_SIZE.width}
      className="absolute inset-x-0 top-0 aspect-square w-full rounded-t-[28px] object-cover"
    />
  )

  return (
    <figure
      ref={ref}
      data-rarity={player.rarity}
      data-design="2027"
      data-occasion={occasion}
      data-tone={colors.outlined && !colors.mascot ? "dark" : undefined}
      data-team={face?.kind === "team" ? face.team : undefined}
      data-creator={face?.kind === "creator" ? face.creator : undefined}
      style={{
        "--card-ink": colors.ink,
        "--card-muted": colors.muted,
        "--card-accent": colors.accent,
        "--card-edge": colors.edge,
        ...(face ? { "--frame-2": colors.edge } : {}),
        backgroundColor: colors.ground,
        // The classic special cards paint a metal frame here.
        backgroundImage: "none"
      }}
      className="scout-card relative h-120 w-80 shrink-0 rounded-[28px] font-card max-[351px]:[zoom:0.9]"
    >
      <figcaption className="sr-only">
        {m.card_caption({
          name: player.name,
          ovr: player.ovr,
          position: player.position,
          title: titleText(player.title)
        })}
        {/* The ground's colour shows the rarity; a printed "Bronze" or "Silver" put people off sharing. */}
        <span>{rarityLabel(player.rarity)}</span>
      </figcaption>

      <SkylineBack {...art} />
      {portrait && player.portreId ? (
        <div className="absolute inset-x-0 top-0 aspect-square overflow-hidden rounded-t-[28px]">
          <LivePortrait
            id={player.portreId}
            title={m.avatar_alt({ name: player.name })}
            size={PLAYER_CARD_SIZE.width}
            reactions={portrait === "reacts"}
            fallback={photoImage}
          />
        </div>
      ) : (
        photoImage
      )}
      <SkylineArt {...art} />
      {/* The metal's shine and the light that follows the pointer. Cut to the coloured ground, so the photo stays
          clear, and under the text. Off in downloads, which match the PNGs. */}
      <div
        aria-hidden
        style={{ clipPath: `path("${ground}")` }}
        className="skyline-light pointer-events-none absolute inset-0"
      >
        <div className="scout-card-finish absolute -inset-2.5" />
        <div className="scout-card-glare absolute -inset-2.5" />
      </div>

      {face?.kind === "day" ? <SkylineOrnaments day={face.day} mascot={spot} /> : null}
      {face?.kind === "team" ? (
        <TeamCrest
          team={face.team}
          onGround
          alt={TEAM_NAMES[face.team]}
          className="absolute"
          style={EMBLEM_BOX}
        />
      ) : null}
      {face?.kind === "creator" ? (
        <span className="absolute grid place-items-center" style={EMBLEM_BOX}>
          <CreatorIcon creator={face.creator} variant="watermark" size={38} />
        </span>
      ) : null}

      <div className="absolute top-2.5 left-3 flex flex-col">
        <span className="scout-card-accent relative top-px text-[44px] leading-9.5 font-bold tracking-[-0.04em]">
          {player.ovr}
        </span>
        <span
          lang="en"
          className="mt-1.25 text-[12px] leading-3.25 font-bold tracking-[0.02em] whitespace-nowrap uppercase"
        >
          {player.position}
        </span>
        {country ? (
          // Eager: the card is also captured off screen, where a lazy flag may never load.
          <FlagImage
            src={COUNTRY_FLAG_URLS[country]}
            label={countryName(country)}
            title={countryName(country)}
            loading="eager"
            className={cn(FLAG_CLASS, "mt-1.75 h-4 self-start")}
          />
        ) : null}
      </div>

      <div className="absolute inset-x-5.5 top-81.25 bottom-4.75 flex flex-col">
        <div className="flex items-center gap-1.25 text-[21px] leading-6.25 font-bold tracking-[-0.01em]">
          <p className="truncate">{fitCardName(player.name, "full")}</p>
          {player.verified ? (
            <VerifiedMark
              size={16}
              color={colors.verified}
              check={colors.verified === "#ffffff" ? colors.ground : undefined}
              label={m.verified_label()}
            />
          ) : null}
        </div>
        {/* The username sits right under the name: it is what the verified seal vouches for. */}
        <p
          className={cn(
            "scout-card-muted mt-0.5 truncate leading-4",
            player.login.length > LOGIN_FITS ? "text-[10.5px]" : "text-[13px]"
          )}
        >
          @{player.login}
        </p>

        {/* Hidden rather than removed, so a card without its stats keeps the same height as the one beside it. */}
        <dl
          aria-hidden={statsHidden || undefined}
          className={cn("mt-4.25 flex justify-between", statsHidden && "invisible")}
        >
          {STAT_ORDER.map((key) => (
            <div key={key} className="flex flex-col-reverse items-center gap-0.5">
              <dt className="scout-card-muted -mr-[0.06em] text-[10.5px] leading-3.25 font-medium tracking-[0.06em]">
                {statShort(key)}
              </dt>
              <dd className="text-[21px] leading-5.5 font-bold">{player.stats[key].value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-2.5 text-[12.5px] leading-3.5">
          {occasion ? (
            <span
              className={cn(
                "truncate font-semibold",
                // Some club colours are too faint on each other for small type.
                face?.kind !== "team" && "scout-card-accent",
                wish.length > WISH_FITS && "text-[11px] tracking-tight"
              )}
            >
              {wish}
            </span>
          ) : (
            <span className="truncate font-semibold">{titleText(player.title)}</span>
          )}
          <span className="scout-card-muted inline-flex shrink-0 items-center gap-1.25 font-medium">
            <GitscoutMark className="size-3" />
            {BADGE_SIGNATURE}
          </span>
        </div>
      </div>
    </figure>
  )
}
