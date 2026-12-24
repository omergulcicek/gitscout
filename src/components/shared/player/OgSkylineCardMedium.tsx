import type { ListPlayer } from "@/types/player.types"
import { BADGE_SIGNATURE } from "@/constants/badge.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"
import {
  MEDIUM_SKYLINE,
  MEDIUM_SKYLINE_CANVAS,
  OG_CARD_FONT_FAMILY,
  SKYLINE_COLORS
} from "@/constants/skyline-card.constants"

import { drawableName, fitCardName } from "@/helpers/card/card-name"
import { creatorCardFor, creatorHonorWish } from "@/helpers/card/creator-card"
import { fittedSkyline, skylineOf } from "@/helpers/card/skyline"
import { creatorSkylineColors } from "@/helpers/card/skyline-face"
import { statShort, titleText } from "@/helpers/player-text"

import { CreatorIcon } from "@/components/shared/icons/CreatorIcon"
import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { VerifiedMark } from "@/components/shared/icons/VerifiedMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import type { Locale } from "@/paraglide/runtime.js"

type OgSkylineCardMediumProps = {
  player: ListPlayer
  avatar: string | null
  locale?: Locale
  flag?: string
}

const { width: WIDTH, height: PHOTO_HEIGHT, bleed: BLEED } = MEDIUM_SKYLINE
const HEIGHT = MEDIUM_SKYLINE_CANVAS.height - BLEED * 2
const RADIUS = 18
const INSET = 14
const TEXT_WIDTH = WIDTH - INSET * 2
const TEXT_TOP = PHOTO_HEIGHT + 5
/** The outline of the black Icon card. */
const LINE = 1.5

const line = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const

/**
 * `SkylineCardMedium` for the README picture, drawn with its bleed on `MEDIUM_SKYLINE_CANVAS`. Rendered with Satori:
 * only flex layout and inline styles are supported.
 */
export function OgSkylineCardMedium({ player, avatar, locale, flag }: OgSkylineCardMediumProps) {
  const creator = creatorCardFor(player.login)
  const colors = creator ? creatorSkylineColors(creator) : SKYLINE_COLORS[player.rarity]
  const art = {
    skyline: skylineOf(player),
    rarity: player.rarity,
    colors,
    shape: fittedSkyline("medium", player.position, Boolean(flag), { emblem: Boolean(creator) })
  }

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexShrink: 0,
        width: MEDIUM_SKYLINE_CANVAS.width,
        height: MEDIUM_SKYLINE_CANVAS.height,
        fontFamily: OG_CARD_FONT_FAMILY
      }}
    >
      {colors.outlined ? (
        <div
          style={{
            position: "absolute",
            top: BLEED - LINE,
            left: BLEED - LINE,
            width: WIDTH + LINE * 2,
            height: HEIGHT + LINE * 2,
            borderRadius: RADIUS + LINE,
            backgroundColor: colors.edge
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          top: BLEED,
          left: BLEED,
          display: "flex",
          width: WIDTH,
          height: HEIGHT,
          borderRadius: RADIUS,
          color: colors.ink,
          backgroundColor: colors.ground
        }}
      >
        <SkylineBack {...art} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            display: "flex",
            width: WIDTH,
            // Ends under the skyline, so no line of it shows over the text.
            height: PHOTO_HEIGHT - 4,
            overflow: "hidden",
            borderRadius: `${RADIUS}px ${RADIUS}px 0 0`,
            backgroundColor: colors.muted
          }}
        >
          {avatar ? (
            <img
              src={avatar}
              width={WIDTH}
              height={WIDTH}
              // A fifth of what doesn't fit is cut at the top, as on the site.
              style={{ position: "absolute", top: -(WIDTH - PHOTO_HEIGHT) / 5, left: 0 }}
            />
          ) : null}
        </div>
        <SkylineArt {...art} />
        {creator ? (
          <div
            style={{
              position: "absolute",
              top: 2,
              right: 1,
              width: 31,
              height: 31,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <CreatorIcon creator={creator} size={24} />
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 5,
            left: 7,
            display: "flex",
            flexDirection: "column"
          }}
        >
          <div
            style={{
              display: "flex",
              height: 26,
              fontSize: 27.3,
              fontWeight: 700,
              lineHeight: "26px",
              letterSpacing: -1.2,
              color: colors.accent
            }}
          >
            {String(player.ovr)}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 1.5,
              fontSize: 11.76,
              fontWeight: 700,
              lineHeight: "11.5px",
              textTransform: "uppercase",
              whiteSpace: "nowrap"
            }}
          >
            {player.position}
          </div>
          {flag ? (
            <img src={flag} width={16.5} height={11} style={{ marginTop: 1.5, borderRadius: 2 }} />
          ) : null}
        </div>

        <div
          style={{
            position: "absolute",
            top: TEXT_TOP,
            left: INSET,
            display: "flex",
            flexDirection: "column",
            width: TEXT_WIDTH,
            height: HEIGHT - TEXT_TOP - 10
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div
              style={{
                ...line,
                display: "block",
                maxWidth: TEXT_WIDTH - 17,
                fontSize: 15,
                fontWeight: 700,
                lineHeight: "19px"
              }}
            >
              {fitCardName(drawableName(player.name, player.login), "medium")}
            </div>
            {player.verified ? <VerifiedMark size={13} color={colors.verified} /> : null}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7 }}>
            {STAT_ORDER.map((key) => (
              <div
                key={key}
                style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
              >
                <div style={{ display: "flex", fontSize: 16, fontWeight: 700, lineHeight: "18px" }}>
                  {String(player.stats[key].value)}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 10,
                    lineHeight: "11px",
                    letterSpacing: 0.2,
                    color: colors.muted
                  }}
                >
                  {statShort(key, locale)}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "auto",
              fontSize: 9.5,
              lineHeight: "12px",
              whiteSpace: "nowrap"
            }}
          >
            <div
              style={{
                ...line,
                display: "block",
                maxWidth: 112,
                fontWeight: 600,
                ...(creator ? { color: colors.accent } : {})
              }}
            >
              {creator ? creatorHonorWish(creator, locale) : titleText(player.title, locale)}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 3, color: colors.muted }}>
              <GitscoutMark width={9} height={9} />
              {BADGE_SIGNATURE}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
