import { useCallback } from "react"
import type { Ref } from "react"

import { Check } from "lucide-react"

import type { ListPlayer } from "@/types/player.types"
import { BADGE_SIGNATURE } from "@/constants/badge.constants"
import { COUNTRY_FLAG_URLS } from "@/constants/country-flag.constants"
import { LEGO_COLORS, LEGO_LETTER, LEGO_SCALE } from "@/constants/lego-card.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"

import { cn } from "@/lib/utils"
import { fitCardName } from "@/helpers/card/card-name"
import { LEGO_RATING, LEGO_STATS, paintLegoCard } from "@/helpers/card/lego-card-art"
import { skylineOf } from "@/helpers/card/skyline"
import { loginSeed, nameLocale } from "@/helpers/card/style-card"
import { countryName, playerCountry } from "@/helpers/player-country"
import { rarityLabel, statShort, titleText } from "@/helpers/player-text"

import { useCardArt } from "@/hooks/use-card-art"

import { FlagImage } from "@/components/shared/FlagImage"
import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

/** A smooth printed tile that lies on the studs: a lit upper edge, a shaded lower one and a small shadow. */
const TILE =
  "rounded-[2.5px] bg-linear-to-b from-white/20 via-white/5 to-black/10 shadow-[inset_0_1px_rgb(255_255_255/0.5),inset_0_-1.3px_rgb(0_0_0/0.28),1px_2px_2.5px_rgb(0_0_0/0.5)]"

/** A letter tile's largest side, its least height and the room for all of them, in px. */
const LETTER_MAX = 23
const LETTER_MIN_HEIGHT = 20
const LETTERS_ROOM = 294

type LegoCardProps = { player: ListPlayer; ref?: Ref<HTMLElement> }

/**
 * The regular card built from bricks: the photo as a 48×48 stud mosaic in real brick colours, the player's year as
 * towers of bricks in front of it and the text printed on smooth tiles. Drawn only in the browser and only on the
 * profile; link previews keep the real card.
 */
export function LegoCard({ player, ref }: LegoCardProps) {
  const locale = getLocale()
  const colors = LEGO_COLORS[player.rarity]
  const country = playerCountry(player)
  const title = titleText(player.title)
  const { rarity, ovr, login } = player
  const skyline = skylineOf(player)
  const stats = STAT_ORDER.map((key) => player.stats[key].value).join()
  // `fitCardName` keeps the name to 19 characters; the tiles share the card's width between them.
  const letters = Array.from(
    fitCardName(player.name, "full").toLocaleUpperCase(nameLocale(player.name))
  )
  const spaces = letters.filter((letter) => letter === " ").length
  const columns = letters.length - spaces / 2 + (player.verified ? 1 : 0)
  const letterSize = Math.min(LETTER_MAX, Math.floor(((LETTERS_ROOM - 4) / columns) * 2) / 2)
  const letterTile = {
    width: letterSize,
    height: Math.max(LETTER_MIN_HEIGHT, letterSize),
    fontSize: letterSize * 0.72,
    color: LEGO_LETTER.ink
  }
  const tile = { backgroundColor: colors.tile }
  const paint = useCallback(
    (context: CanvasRenderingContext2D, image: HTMLImageElement | null) => {
      context.setTransform(LEGO_SCALE, 0, 0, LEGO_SCALE, 0, 0)
      paintLegoCard(
        context,
        { rarity, skyline, ovr, stats: stats.split(",").map(Number), seed: loginSeed(login) },
        image
      )
    },
    [rarity, skyline, ovr, stats, login]
  )
  const canvasRef = useCardArt(player.avatarUrl, paint)

  return (
    <figure
      ref={ref}
      data-rarity={player.rarity}
      className="relative h-120 w-80 shrink-0 max-[351px]:[zoom:0.9]"
      style={{ color: colors.ink }}
    >
      <figcaption className="sr-only">
        {m.card_caption({
          name: player.name,
          ovr: player.ovr,
          position: player.position,
          title
        })}
      </figcaption>
      {/* The bricks' colour shows the rarity, as on the plain card; only screen readers hear its name. */}
      <span className="sr-only">{rarityLabel(player.rarity)}</span>

      <canvas
        ref={canvasRef}
        aria-hidden
        width={320 * LEGO_SCALE}
        height={480 * LEGO_SCALE}
        className="absolute inset-0 size-full rounded-xl"
        style={{ backgroundColor: colors.brick }}
      />

      <div aria-hidden className="font-black">
        <div
          className="absolute flex flex-col items-start gap-0.5"
          style={{ left: LEGO_RATING.x, top: LEGO_RATING.y + LEGO_RATING.h + 2 }}
        >
          <span
            lang="en"
            className={cn(TILE, "px-2 text-[12px] leading-5.5 tracking-[0.03em] uppercase")}
            style={tile}
          >
            {player.position}
          </span>
          {country ? (
            // Eager: the card is also captured off screen, where a lazy flag may never load.
            <span className={cn(TILE, "p-1.25")} style={tile}>
              <FlagImage
                src={COUNTRY_FLAG_URLS[country]}
                label={countryName(country)}
                title={countryName(country)}
                loading="eager"
                className="block h-4 w-auto rounded-[1.5px]"
              />
            </span>
          ) : null}
        </div>

        {/* The name is laid letter by letter with printed tiles, as with the brand's own alphabet. */}
        <div className="absolute top-78 left-3.25 flex" lang={nameLocale(player.name)}>
          {letters.map((letter, index) =>
            letter === " " ? (
              // The baseplate shows between words.
              <span key={index} style={{ width: letterSize / 2 }} />
            ) : (
              <span
                key={index}
                className={cn(TILE, "grid place-items-center leading-none")}
                style={{ ...letterTile, backgroundColor: LEGO_LETTER.tile }}
              >
                {letter}
              </span>
            )
          )}
          {player.verified ? (
            <span
              role="img"
              aria-label={m.verified_label()}
              className={cn(TILE, "ml-1 grid place-items-center")}
              style={{ ...letterTile, backgroundColor: "#0a7fd6" }}
            >
              <Check className="size-3/5 text-white" strokeWidth={5} />
            </span>
          ) : null}
        </div>
        <span
          className={cn(
            TILE,
            "absolute top-85.5 left-3.25 max-w-73.5 truncate px-2 text-[11.5px] leading-5 font-bold"
          )}
          style={{ backgroundColor: LEGO_LETTER.ink, color: LEGO_LETTER.tile }}
        >
          @{player.login}
        </span>

        <dl
          className="absolute grid grid-cols-6"
          style={{
            left: LEGO_STATS.x,
            top: LEGO_STATS.y,
            width: LEGO_STATS.w,
            columnGap: LEGO_STATS.gap
          }}
        >
          {STAT_ORDER.map((key) => (
            <div key={key} className="relative">
              {/* The canvas builds the number from studs. */}
              <dd className="sr-only">{player.stats[key].value}</dd>
              <dt
                className={cn(TILE, "text-center text-[10.5px] leading-4.25 tracking-[0.05em]")}
                style={{ ...tile, marginTop: LEGO_STATS.h + 1 }}
              >
                {statShort(key)}
              </dt>
            </div>
          ))}
        </dl>

        <div className="absolute inset-x-3.25 bottom-3.25 flex items-center justify-between gap-3 text-[11.5px] leading-5.75">
          <span
            lang={locale}
            className={cn(TILE, "min-w-0 truncate px-2 font-extrabold")}
            style={tile}
          >
            {title}
          </span>
          <span
            className={cn(TILE, "flex shrink-0 items-center gap-1.25 px-2 font-bold")}
            style={tile}
          >
            <GitscoutMark className="size-3" />
            {BADGE_SIGNATURE}
          </span>
        </div>
      </div>
    </figure>
  )
}
