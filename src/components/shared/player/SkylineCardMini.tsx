import type { ReactNode } from "react"

import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"
import { COUNTRY_FLAG_URLS, FLAG_CLASS } from "@/constants/country-flag.constants"
import { FLAG_TIER, MINI_SKYLINE, SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { avatarSrc } from "@/helpers/avatar-src"
import { fitCardName } from "@/helpers/card/card-name"
import { creatorCardFor } from "@/helpers/card/creator-card"
import { skylineOf } from "@/helpers/card/skyline"
import { creatorSkylineColors } from "@/helpers/card/skyline-face"
import { countryName, playerCountry } from "@/helpers/player-country"

import { FlagImage } from "@/components/shared/FlagImage"
import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import * as m from "@/paraglide/messages.js"

/** The drawing with a tier for the flag under the rating, so the name has its row to itself. */
const FLAGGED = { ...MINI_SKYLINE, plate: { ...MINI_SKYLINE.plate, flag: FLAG_TIER.mini } }

/** Names longer than this get slightly smaller type, so most show whole beside the verified seal. */
const NAME_FITS = 12

type SkylineCardMiniProps = {
  player: ListPlayer
  showFlag: boolean
  /** The project's logo or the GitHub Star badge, in the photo's free corner. */
  badge?: ReactNode
  /** Fetches the photo at once instead of lazily. */
  isFirst?: boolean
}

/**
 * The 2027 card at mini size: photo, rating, skyline, name and flag. The plate and the skyline's ends stand up to
 * 5px outside the box, so a strip that scrolls needs padding above the cards.
 */
export function SkylineCardMini({
  player,
  showFlag,
  badge,
  isFirst = false
}: SkylineCardMiniProps) {
  const creator = creatorCardFor(player.login)
  const colors = creator ? creatorSkylineColors(creator) : SKYLINE_COLORS[player.rarity]
  const country = showFlag ? playerCountry(player) : undefined
  const name = fitCardName(player.name, "mini")
  const art = {
    skyline: skylineOf(player),
    rarity: player.rarity,
    colors,
    shape: country ? FLAGGED : MINI_SKYLINE,
    fluid: true
  }
  return (
    <span
      style={{
        color: colors.ink,
        backgroundColor: colors.ground,
        // The dark cards need their line.
        outline: colors.outlined ? `1.5px solid ${colors.edge}` : undefined
      }}
      className="@container relative flex w-full flex-col rounded-xl font-card"
    >
      <span className="relative block aspect-[120/108] w-full shrink-0">
        <SkylineBack {...art} />
        {/* Ends under the skyline, a little above the box's end, so no line of it shows over the text. */}
        <img
          src={avatarSrc(player.avatarUrl, MINI_SKYLINE.width)}
          alt=""
          width={MINI_SKYLINE.width}
          height={MINI_SKYLINE.height}
          loading={isFirst ? undefined : "lazy"}
          fetchPriority={isFirst ? "high" : undefined}
          className="absolute inset-x-0 top-0 h-[99%] w-full rounded-t-xl bg-muted object-cover object-[50%_20%]"
        />
        <SkylineArt {...art} />
        <span
          style={{ color: colors.accent }}
          className="absolute top-[0.5%] left-[1.7%] text-[20cqw] leading-[1.1] font-bold tracking-[-0.03em]"
        >
          {player.ovr}
        </span>
        {country ? (
          <FlagImage
            src={COUNTRY_FLAG_URLS[country]}
            label={countryName(country)}
            title={countryName(country)}
            className={cn(FLAG_CLASS, "absolute top-[22%] left-[2.1%] h-[8.4cqw]")}
          />
        ) : null}
        {badge ? <span className="absolute top-1.5 right-1.5 flex">{badge}</span> : null}
      </span>
      <span className="flex flex-1 items-center px-1.5 pb-1 @min-[120px]:px-2">
        <span className="flex min-w-0 items-center gap-0.5">
          <span
            className={cn(
              "truncate text-[11px] leading-4 font-semibold tracking-tight",
              name.length <= NAME_FITS && "@min-[105px]:text-xs @min-[105px]:tracking-normal"
            )}
          >
            {name}
          </span>
          {player.verified ? (
            <VerifiedMark size={12} color={colors.verified} label={m.verified_label()} />
          ) : null}
        </span>
      </span>
    </span>
  )
}
