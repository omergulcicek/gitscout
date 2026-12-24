import { cn } from "cn"

import { PLAYER_CARD_SIZE } from "@/constants/card-size.constants"
import { SKYLINE_ORNAMENTS } from "@/constants/skyline-ornaments.constants"
import type { SkylineDay } from "@/constants/skyline-ornaments.constants"

import type { MascotSpot } from "@/helpers/card/skyline"

/** The crescent and star in the Turkish flag's own proportions. */
const CRESCENT_STAR =
  "M301.45 17.55A14.88 14.88 0 1 0 301.45 33.45A11.9 11.9 0 1 1 301.45 17.55z" +
  "M300.53 25.5L305.67 23.83L305.67 18.43L308.85 22.8L313.99 21.13L310.81 25.5L313.99 29.87L308.85 28.2L305.67 32.57L305.67 27.17z"

/** Brings it to the middle of the flag plate, a little over half as tall as the plate. */
const ON_FLAG = "translate(291 14.5) scale(0.8) translate(-295.5 -25.5)"

type Drawing = {
  sprite: readonly string[]
  x: number
  y: number
  cell: number
  palette: Readonly<Record<string, string>>
  swap?: Readonly<Record<string, string>>
}

/** A drawing in blocks as one path per colour. The colours are plain attributes, so downloads keep them. */
export function PixelSprite({ sprite, x, y, cell, palette, swap }: Drawing) {
  const paths = new Map<string, string>()
  for (const [row, line] of sprite.entries()) {
    for (const [column, letter] of [...line].entries()) {
      const color = palette[swap?.[letter] ?? letter]
      if (!color) continue
      const block = `M${x + column * cell} ${y + row * cell}h${cell}v${cell}h${-cell}z`
      paths.set(color, (paths.get(color) ?? "") + block)
    }
  }
  return [...paths].map(([color, d]) => <path key={color} d={d} fill={color} />)
}

type SkylineOrnamentsProps = {
  day: SkylineDay
  /** In the full card's pixels. */
  mascot: MascotSpot | null
  /** Scales with the width of the box it lies in, for the medium card. */
  fluid?: boolean
}

/** A special day's ornaments on the 2027 card: drawings on the photo and the mascot's costume. */
export function SkylineOrnaments({ day, mascot, fluid = false }: SkylineOrnamentsProps) {
  const { width, height } = PLAYER_CARD_SIZE
  const { palette, sprites, costume } = SKYLINE_ORNAMENTS[day]
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      {...(fluid ? {} : { width, height })}
      shapeRendering="crispEdges"
      className={cn(
        "pointer-events-none absolute overflow-visible",
        fluid ? "inset-x-0 top-0 h-auto w-full" : "inset-0"
      )}
    >
      {sprites.map(({ delay, ...drawing }) => (
        <g
          key={`${drawing.x},${drawing.y}`}
          className="card-float-in"
          style={{ animationDelay: `${delay}ms` }}
        >
          <PixelSprite {...drawing} palette={palette} />
        </g>
      ))}
      {day === "republic-day" ? (
        <path
          d={CRESCENT_STAR}
          transform={ON_FLAG}
          fill="#ffffff"
          shapeRendering="geometricPrecision"
        />
      ) : null}
      {mascot && costume ? (
        <PixelSprite
          sprite={costume.sprite}
          x={mascot.left + costume.x * mascot.block}
          y={mascot.top + costume.y * mascot.block}
          cell={mascot.block}
          palette={palette}
        />
      ) : null}
    </svg>
  )
}
