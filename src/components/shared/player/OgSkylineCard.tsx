import type { ListPlayer } from "@/types/player.types"
import { BADGE_SIGNATURE } from "@/constants/badge.constants"
import { PLAYER_CARD_SIZE } from "@/constants/card-size.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"
import { OG_CARD_FONT_FAMILY, SKYLINE_COLORS } from "@/constants/skyline-card.constants"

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

type OgSkylineCardProps = {
  player: ListPlayer
  avatar: string | null
  signature?: string
  locale?: Locale
  flag?: string
  /** Leaves out the Hall of Fame face. */
  plain?: boolean
}

/** Space left and right of the text. */
const INSET = 22
const TEXT_WIDTH = PLAYER_CARD_SIZE.width - INSET * 2
/** The name's share of its row: the verified seal and its gap take the rest. */
const NAME_WIDTH = TEXT_WIDTH - 21
const TEXT_TOP = 325
const TEXT_BOTTOM = 19
/** Honour lines longer than this get smaller type, to stay whole beside the address. */
const WISH_FITS = 25

/**
 * `SkylineCard` for the PNGs, with the same measures. Rendered with Satori: only flex layout and inline styles
 * are supported.
 */
export function OgSkylineCard({
  player,
  avatar,
  signature,
  locale,
  flag,
  plain
}: OgSkylineCardProps) {
  const creator = plain ? undefined : creatorCardFor(player.login)
  const colors = creator ? creatorSkylineColors(creator) : SKYLINE_COLORS[player.rarity]
  const line = creator ? creatorHonorWish(creator, locale) : titleText(player.title, locale)
  const art = {
    skyline: skylineOf(player),
    rarity: player.rarity,
    colors,
    shape: fittedSkyline("full", player.position, Boolean(flag), { emblem: Boolean(creator) })
  }
  const { width, height } = PLAYER_CARD_SIZE

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexShrink: 0,
        width,
        height,
        borderRadius: 28,
        fontFamily: OG_CARD_FONT_FAMILY,
        color: colors.ink,
        backgroundColor: colors.ground
      }}
    >
      <SkylineBack {...art} />
      {avatar ? (
        <img
          src={avatar}
          width={width}
          height={width}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            objectFit: "cover",
            borderRadius: "28px 28px 0 0"
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width,
            height: width,
            borderRadius: "28px 28px 0 0",
            backgroundColor: colors.muted
          }}
        />
      )}
      <SkylineArt {...art} />
      {creator ? (
        <div
          style={{
            position: "absolute",
            top: 3,
            right: 4,
            width: 44,
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <CreatorIcon creator={creator} variant="watermark" size={38} />
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: 10,
          left: 12,
          display: "flex",
          flexDirection: "column"
        }}
      >
        <div
          style={{
            display: "flex",
            position: "relative",
            top: 1,
            height: 38,
            fontSize: 44,
            fontWeight: 700,
            lineHeight: "38px",
            letterSpacing: -1.76,
            color: colors.accent
          }}
        >
          {String(player.ovr)}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 5,
            fontSize: 12,
            fontWeight: 700,
            lineHeight: "13px",
            letterSpacing: 0.24,
            textTransform: "uppercase",
            whiteSpace: "nowrap"
          }}
        >
          {player.position}
        </div>
        {flag ? (
          <img src={flag} width={24} height={16} style={{ marginTop: 7, borderRadius: 2.5 }} />
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          top: TEXT_TOP,
          left: INSET,
          width: TEXT_WIDTH,
          height: height - TEXT_TOP - TEXT_BOTTOM,
          display: "flex",
          flexDirection: "column"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div
            style={{
              display: "block",
              maxWidth: NAME_WIDTH,
              overflow: "hidden",
              textOverflow: "ellipsis",
              fontSize: 21,
              fontWeight: 700,
              lineHeight: "25px",
              letterSpacing: -0.21,
              whiteSpace: "nowrap"
            }}
          >
            {fitCardName(drawableName(player.name, player.login), "full")}
          </div>
          {player.verified ? <VerifiedMark size={16} color={colors.verified} /> : null}
        </div>
        <div
          style={{
            display: "block",
            width: TEXT_WIDTH,
            overflow: "hidden",
            textOverflow: "ellipsis",
            marginTop: 2,
            fontSize: player.login.length > 28 ? 10.5 : 13,
            lineHeight: "16px",
            whiteSpace: "nowrap",
            color: colors.muted
          }}
        >
          {`@${player.login}`}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 17 }}>
          {STAT_ORDER.map((key) => (
            <div
              key={key}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 21,
                  fontWeight: 700,
                  lineHeight: "22px"
                }}
              >
                {String(player.stats[key].value)}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 10.5,
                  fontWeight: 400,
                  lineHeight: "13px",
                  letterSpacing: 0.63,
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
            fontSize: 12.5,
            lineHeight: "14px",
            whiteSpace: "nowrap"
          }}
        >
          <div
            style={{
              display: "flex",
              fontWeight: 600,
              ...(creator ? { color: colors.accent } : {}),
              ...(creator && line.length > WISH_FITS ? { fontSize: 11, letterSpacing: -0.28 } : {})
            }}
          >
            {line}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, color: colors.muted }}>
            <GitscoutMark width={12} height={12} />
            {signature ?? BADGE_SIGNATURE}
          </div>
        </div>
      </div>
    </div>
  )
}
