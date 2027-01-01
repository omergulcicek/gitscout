import { useCallback } from "react"
import type { Ref } from "react"

import type { ListPlayer, StatKey } from "@/types/player.types"
import { FONT_3X5, FONT_5X7 } from "@/constants/bitmap-font.constants"
import { COUNTRY_FLAG_URLS } from "@/constants/country-flag.constants"
import {
  PIXEL_COLUMNS,
  PIXEL_HUD,
  PIXEL_RAMPS,
  PIXEL_ROWS,
  PIXEL_STATS,
  PIXEL_TITLE,
  PIXEL_UNIT
} from "@/constants/pixel-card.constants"
import { STAT_ORDER } from "@/constants/scoring.constants"

import { layoutBitmapText } from "@/helpers/card/bitmap-layout"
import { paintPixelCard, pixelMascotPaths, pixelMascotSpot } from "@/helpers/card/pixel-card-art"
import { skylineOf } from "@/helpers/card/skyline"
import { fitPixelName, loginSeed, nameLocale } from "@/helpers/card/style-card"
import { countryName, playerCountry } from "@/helpers/player-country"
import { rarityLabel, statShort, titleText } from "@/helpers/player-text"

import { useCardArt } from "@/hooks/use-card-art"

import { FlagImage } from "@/components/shared/FlagImage"
import { PixelGitscoutMark } from "@/components/shared/icons/PixelGitscoutMark"
import { BitmapText } from "@/components/shared/player/BitmapText"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

/** Canvas pixels per cell: sharp on a retina screen and in a download without relying on the browser's scaling. */
const CELL = 8

/** Room for the name beside the seal, and for the title beside the address, in px. */
const NAME_ROOM = 252
const TITLE_ROOM = 170

/** Characters of the username that fit on its line; every letter is as wide as the next. */
const LOGIN_ROOM = 34

/** The seal beside the name, in cells of 2px. */
const SEAL = ["..###..", ".#####.", "#####w#", "#w##w##", "##ww###", ".#####.", "..###.."]

const MASCOT = pixelMascotPaths()

/** A stat's bar: this many blocks, each worth ten points. */
const BAR_BLOCKS = 10

type PixelCardProps = { player: ListPlayer; ref?: Ref<HTMLElement> }

/**
 * The regular card as a 16-bit game would draw it: the photo in a few colours on a coarse grid, the player's year as
 * a city with its lights on, and the mascot on the tallest roof. Drawn in the browser on the profile; link previews
 * keep the real card.
 */
export function PixelCard({ player, ref }: PixelCardProps) {
  const locale = getLocale()
  const ramp = PIXEL_RAMPS[player.rarity]
  const country = playerCountry(player)
  const name = fitPixelName(player.name, NAME_ROOM)
  const title = titleText(player.title)
  const titleWidth = (layoutBitmapText(title, locale)?.width ?? 0) * 2
  const { rarity, ovr, login } = player
  const skyline = skylineOf(player)
  const hasFlag = Boolean(country)
  const roleWidth = (layoutBitmapText(player.position, "en")?.width ?? 0) * 2
  const paint = useCallback(
    (context: CanvasRenderingContext2D, image: HTMLImageElement | null) => {
      context.setTransform(CELL, 0, 0, CELL, 0, 0)
      paintPixelCard(
        context,
        { rarity, ovr, skyline, roleWidth, hasFlag, seed: loginSeed(login) },
        image
      )
    },
    [rarity, ovr, skyline, roleWidth, hasFlag, login]
  )
  const canvasRef = useCardArt(player.avatarUrl, paint)
  const mascot = pixelMascotSpot(skyline)

  return (
    <figure
      ref={ref}
      data-rarity={player.rarity}
      className="relative h-120 w-80 shrink-0 max-[351px]:[zoom:0.9]"
      style={{ color: ramp.ink }}
    >
      <figcaption className="sr-only">
        {m.card_caption({
          name: player.name,
          ovr: player.ovr,
          position: player.position,
          title
        })}
      </figcaption>
      {/* The frame's colour shows the rarity, as on the plain card; only screen readers hear its name. */}
      <span className="sr-only">{rarityLabel(player.rarity)}</span>

      <canvas
        ref={canvasRef}
        aria-hidden
        width={PIXEL_COLUMNS * CELL}
        height={PIXEL_ROWS * CELL}
        className="absolute inset-0 size-full"
      />
      <svg
        aria-hidden
        viewBox="-1 -1 8 7"
        width={8 * PIXEL_UNIT}
        height={7 * PIXEL_UNIT}
        shapeRendering="crispEdges"
        className="pixel-hop absolute"
        style={{ left: (mascot.x - 1) * PIXEL_UNIT, top: (mascot.y - 1) * PIXEL_UNIT }}
      >
        <path d={MASCOT.halo} fill={ramp.edge} />
        <path d={MASCOT.body} fill={rarity === "icon" ? ramp.ground : ramp.ink} />
      </svg>

      <div aria-hidden>
        <div className="absolute top-14 left-4 flex flex-col gap-2">
          <BitmapText text={player.position} scale={2} color={ramp.ink} locale="en" />
          {country ? (
            // Eager: the card is also captured off screen, where a lazy flag may never load.
            <span className="self-start p-0.5" style={{ background: ramp.ink }}>
              <FlagImage
                src={COUNTRY_FLAG_URLS[country]}
                label={countryName(country)}
                title={countryName(country)}
                loading="eager"
                className="block h-4 w-6 object-cover"
              />
            </span>
          ) : null}
        </div>

        <div className="absolute inset-x-4 top-75 bottom-4.5 flex flex-col">
          <div className="-ml-0.75 flex h-9 items-end gap-1.5">
            <PixelTitle
              text={name.text}
              scale={name.scale}
              locale={nameLocale(player.name)}
              color={ramp.ink}
            />
            {player.verified ? <PixelSeal label={m.verified_label()} /> : null}
          </div>

          {/* The username is the tab of the stats' window. */}
          <div
            className="relative z-1 mt-1.5 self-start px-2 pt-1.25 pb-1"
            style={{
              background: PIXEL_HUD.ground,
              boxShadow: `0 -2px ${PIXEL_HUD.border}, -2px 0 ${PIXEL_HUD.border}, 2px 0 ${PIXEL_HUD.border}`
            }}
          >
            <BitmapText
              text={fitLogin(player.login)}
              scale={2}
              color={PIXEL_HUD.login}
              locale="en"
            />
          </div>
          <dl
            className="grid grid-cols-2 gap-x-2.5 gap-y-1 px-2 py-1.75"
            style={{
              background: PIXEL_HUD.ground,
              // Four bars without corners: the window's corners are cut by one pixel.
              boxShadow: `0 -2px ${PIXEL_HUD.border}, 0 2px ${PIXEL_HUD.border}, -2px 0 ${PIXEL_HUD.border}, 2px 0 ${PIXEL_HUD.border}, 0 6px ${PIXEL_HUD.shadow}`
            }}
          >
            {STAT_ORDER.map((key) => {
              const { value } = player.stats[key]
              const { color, light } = PIXEL_STATS[key]
              return (
                <div key={key} className="flex h-4 items-center">
                  <PixelIcon stat={key} />
                  <dt className="ml-1 flex h-4 w-6 items-end pb-0.75">
                    <BitmapText
                      text={statShort(key)}
                      scale={2}
                      color={PIXEL_HUD.label}
                      locale={locale}
                      font={FONT_3X5}
                    />
                  </dt>
                  <span className="ml-0.75 flex gap-px">
                    {Array.from({ length: BAR_BLOCKS }, (_, index) => {
                      const full = index < Math.round(value / 10)
                      return (
                        <span
                          key={index}
                          className="h-2.5 w-1"
                          style={{
                            background: full ? color : PIXEL_HUD.empty,
                            borderTop: full ? `4px solid ${light}` : undefined
                          }}
                        />
                      )
                    })}
                  </span>
                  <dd className="ml-auto">
                    <BitmapText
                      text={String(value)}
                      scale={2}
                      color={PIXEL_HUD.value}
                      locale="en"
                      font={FONT_5X7}
                    />
                  </dd>
                </div>
              )
            })}
          </dl>

          <div className="mt-auto flex items-end justify-between">
            <BitmapText text={title} scale={2} color={ramp.ink} locale={locale} />
            <span className="flex items-end gap-1.5">
              <PixelGitscoutMark scale={2} color={ramp.muted} />
              {/* A long title leaves room for the mascot alone. */}
              {titleWidth <= TITLE_ROOM ? (
                <BitmapText text="gitscout.io" scale={2} color={ramp.muted} locale="en" />
              ) : null}
            </span>
          </div>
        </div>
      </div>
    </figure>
  )
}

/** The name like a game's title: light at the top, gold below, with a dark outline that is thicker underneath. */
function PixelTitle({
  text,
  scale,
  locale,
  color
}: {
  text: string
  scale: number
  locale: string
  color: string
}) {
  const layout = layoutBitmapText(text, locale, { font: FONT_5X7 })
  // Another script stays plain text.
  if (!layout) {
    return (
      <span className="ml-0.75 flex min-w-0">
        <BitmapText text={text} scale={3} color={color} locale={locale} font={FONT_5X7} />
      </span>
    )
  }
  const { width, rows, cells, letterTop } = layout
  return (
    <svg
      role="img"
      aria-label={text}
      width={(width + 2) * scale}
      height={(rows + 3) * scale}
      viewBox={`-1 -1 ${width + 2} ${rows + 3}`}
      shapeRendering="crispEdges"
      className="block shrink-0"
    >
      <path
        d={cells.map(({ x, y }) => `M${x - 1} ${y - 1}h3v4h-3z`).join("")}
        fill={PIXEL_HUD.ground}
      />
      {cells.map(({ x, y }) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={1}
          height={1}
          fill={PIXEL_TITLE[Math.min(PIXEL_TITLE.length - 1, Math.max(0, y - letterTop))]}
        />
      ))}
    </svg>
  )
}

function PixelIcon({ stat }: { stat: StatKey }) {
  const { icon, color, light } = PIXEL_STATS[stat]
  const fills: Record<string, string> = { "#": color, o: light, w: "#ffffff" }
  return (
    <svg viewBox="0 0 8 8" width={16} height={16} shapeRendering="crispEdges" className="shrink-0">
      {icon.flatMap((row, y) =>
        [...row].map((cell, x) =>
          fills[cell] ? (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fills[cell]} />
          ) : null
        )
      )}
    </svg>
  )
}

function fitLogin(login: string): string {
  const text = `@${login}`
  // The font has no ellipsis.
  return text.length > LOGIN_ROOM ? `${text.slice(0, LOGIN_ROOM - 2)}..` : text
}

function PixelSeal({ label }: { label: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 7 7"
      width={14}
      height={14}
      shapeRendering="crispEdges"
      className="mb-2.5 shrink-0"
    >
      {SEAL.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={cell === "w" ? "#ffffff" : "#1d7fe0"}
            />
          )
        )
      )}
    </svg>
  )
}
