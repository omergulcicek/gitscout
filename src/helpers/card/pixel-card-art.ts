import type { Rarity } from "@/types/player.types"
import { GITSCOUT_MARK_CELLS } from "@/constants/gitscout-mark.constants"
import {
  BIG_DIGIT_WIDTH,
  BIG_DIGITS,
  PIXEL_BASELINE,
  PIXEL_BUILDING_WIDTH,
  PIXEL_BUILDINGS,
  PIXEL_COLUMNS,
  PIXEL_PHOTO_COLORS,
  PIXEL_PHOTO_SIZE,
  PIXEL_RAMPS,
  PIXEL_RISE,
  PIXEL_ROWS
} from "@/constants/pixel-card.constants"

import { enhance, pixelArt, readPhotoCells } from "@/helpers/card/photo-cells"
import { columnHeights } from "@/helpers/card/skyline"

export type CardArt = {
  rarity: Rarity
  skyline: string
  ovr: number
  /** Width of the role's text in px, which the plate is fitted to. */
  roleWidth: number
  hasFlag: boolean
  /** Same for the same player, so windows and bricks don't change between visits. */
  seed: number
}

/** A number from 0 to 1 that depends only on the place and the seed. */
function noise(x: number, y: number, seed: number): number {
  let value = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ seed
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

/** Steps of the round corners: cells left out of each of the first rows. */
const CORNER = [4, 2, 1, 1]

/** How many cells a row starts in, for the card's stepped corners. */
const cornerInset = (row: number) => CORNER[Math.min(row, PIXEL_ROWS - 1 - row)] ?? 0

/** The plate's tiers in cells: where each one ends, and the row it ends at. */
function plateTiers({ ovr, roleWidth, hasFlag }: CardArt): { far: number; low: number }[] {
  const digits = String(ovr).length
  const head = 3 + digits * (BIG_DIGIT_WIDTH + 1) - 1 + 3
  const role = Math.max(head + 1, 3 + Math.ceil(roleWidth / 4) + 2)
  return [
    { far: head, low: 12 },
    { far: role, low: 18 },
    ...(hasFlag ? [{ far: 13, low: 25 }] : [])
  ]
}

/** Draws the pixel card's picture, one canvas pixel per cell. */
export function paintPixelCard(
  context: CanvasRenderingContext2D,
  card: CardArt,
  image: HTMLImageElement | null
) {
  const ramp = PIXEL_RAMPS[card.rarity]
  const dot = (x: number, y: number, color: string, w = 1, h = 1) => {
    context.fillStyle = color
    context.fillRect(x, y, w, h)
  }
  context.clearRect(0, 0, PIXEL_COLUMNS, PIXEL_ROWS)
  dot(0, 0, ramp.ground, PIXEL_COLUMNS, PIXEL_ROWS)

  const size = PIXEL_PHOTO_SIZE
  const across = Math.ceil(PIXEL_COLUMNS / size)
  const cells = image && readPhotoCells(image, across)
  if (cells) {
    const labs = enhance(cells, across, { sharpen: 0.55, chroma: 1.15 })
    for (const [index, color] of pixelArt(labs, across, PIXEL_PHOTO_COLORS).entries()) {
      dot((index % across) * size, Math.floor(index / across) * size, color, size, size)
    }
  } else {
    dot(0, 0, ramp.shade, PIXEL_COLUMNS, PIXEL_BASELINE)
  }

  const heights = columnHeights(card.skyline, PIXEL_BUILDINGS)
  const roofs = heights.map((level) => PIXEL_BASELINE - Math.round(level * PIXEL_RISE))
  const left = (building: number) => 1 + building * PIXEL_BUILDING_WIDTH

  // The city's shadow on the photo: a solid row, then a checkerboard.
  for (const [building, roof] of roofs.entries()) {
    for (let x = left(building) - 1; x < left(building) + PIXEL_BUILDING_WIDTH + 1; x++) {
      for (let y = roof - 2; y < PIXEL_BASELINE; y++) {
        if (y > roof - 2 || (x + y) % 2 === 0) dot(x, y, "rgb(10 8 30 / 0.34)")
      }
    }
  }

  dot(0, PIXEL_BASELINE, ramp.ground, PIXEL_COLUMNS, PIXEL_ROWS - PIXEL_BASELINE)
  for (const [building, roof] of roofs.entries()) {
    const x = left(building)
    const next = roofs[building + 1] ?? PIXEL_BASELINE
    const previous = roofs[building - 1] ?? PIXEL_BASELINE
    dot(x, roof, ramp.ground, PIXEL_BUILDING_WIDTH, PIXEL_BASELINE - roof)
    // Light comes from the left: a wall that stands free is lit there and shaded on the right.
    if (previous > roof + 1) dot(x, roof, ramp.light, 1, previous - roof)
    if (next > roof + 1) dot(x + PIXEL_BUILDING_WIDTH - 1, roof, ramp.shade, 1, next - roof)
    for (let y = roof + 2; y < PIXEL_BASELINE; y += 2) {
      const lit = noise(building, y, card.seed)
      dot(x + 1, y, lit < ramp.lit ? ramp.windowLit : ramp.windowDark)
    }
    dot(x, roof, ramp.edge, PIXEL_BUILDING_WIDTH, 1)
  }

  // The ground darkens towards the bottom through a checkerboard, as few colours do it.
  for (let y = PIXEL_ROWS - 3; y < PIXEL_ROWS; y++) {
    for (let x = 0; x < PIXEL_COLUMNS; x++) {
      if (y >= PIXEL_ROWS - 2 || (x + y) % 2 === 0) dot(x, y, ramp.shade)
    }
  }

  paintPlate(dot, card)

  // The frame, with stepped corners.
  for (let y = 0; y < PIXEL_ROWS; y++) {
    const inset = cornerInset(y)
    const above =
      y === 0 || y === PIXEL_ROWS - 1
        ? PIXEL_COLUMNS / 2
        : cornerInset(y < PIXEL_ROWS / 2 ? y - 1 : y + 1)
    const thick = Math.max(1, above - inset)
    dot(inset, y, ramp.frame, thick)
    dot(PIXEL_COLUMNS - inset - thick, y, ramp.frame, thick)
    context.clearRect(0, y, inset, 1)
    context.clearRect(PIXEL_COLUMNS - inset, y, inset, 1)
  }
}

type Dot = (x: number, y: number, color: string, w?: number, h?: number) => void

/** The plate behind the rating, stepped around the digits, the role and the flag. */
function paintPlate(dot: Dot, card: CardArt) {
  const ramp = PIXEL_RAMPS[card.rarity]
  const tiers = plateTiers(card)
  const farAt = (row: number) => tiers.find((tier) => row < tier.low)?.far ?? 0
  const bottom = tiers.at(-1)?.low ?? 0
  for (let y = 0; y < bottom + 2; y++) {
    for (let x = 0; x < PIXEL_COLUMNS / 2; x++) {
      if (x < farAt(y)) continue
      const near = x < farAt(y - 1) || x - 1 < farAt(y) || x - 1 < farAt(y - 1)
      const far = x < farAt(y - 2) || x - 2 < farAt(y)
      if ((y > 0 && near) || (y > 1 && far && (x + y) % 2 === 0)) dot(x, y, "rgb(10 8 30 / 0.34)")
    }
  }
  for (let y = 0; y < bottom; y++) {
    const far = farAt(y)
    dot(0, y, ramp.ground, far)
    dot(far - 1, y, ramp.shade)
    const below = farAt(y + 1)
    if (below < far) dot(below, y, ramp.edge, far - below)
    const above = y > 0 ? farAt(y - 1) : far
    if (above < far) dot(above, y, ramp.edge, far - above)
  }
  for (const [index, digit] of [...String(card.ovr)].entries()) {
    for (const [y, row] of (BIG_DIGITS[digit] ?? []).entries()) {
      for (const [x, bit] of [...row].entries()) {
        if (bit === "#") dot(4 + index * (BIG_DIGIT_WIDTH + 1) + x, 3 + y, ramp.accent)
      }
    }
  }
}

/** Where the mascot stands: its top left cell, on the tallest building. */
export function pixelMascotSpot(skyline: string): { x: number; y: number } {
  const heights = columnHeights(skyline, PIXEL_BUILDINGS)
  const tallest = heights.lastIndexOf(Math.max(...heights))
  const size = 6
  const x = Math.min(PIXEL_COLUMNS - size - 3, Math.max(2, 1 + tallest * PIXEL_BUILDING_WIDTH - 1))
  // It rests on the highest roof under its feet.
  const under = heights.filter((_, building) => {
    const start = 1 + building * PIXEL_BUILDING_WIDTH
    return start < x + size && start + PIXEL_BUILDING_WIDTH > x
  })
  return { x, y: PIXEL_BASELINE - Math.round(Math.max(...under) * PIXEL_RISE) - size }
}

/** The mascot's outline, one cell wide, as [column, row] pairs that also cover the mascot itself. */
export function mascotHalo(): [number, number][] {
  const filled = new Set(GITSCOUT_MARK_CELLS.map(([x, y]) => `${x},${y}`))
  const halo: [number, number][] = []
  for (let y = -1; y < 6; y++) {
    for (let x = -1; x <= 6; x++) {
      const beside = [-1, 0, 1].some((dy) =>
        [-1, 0, 1].some((dx) => (dx === 0 || dy === 0) && filled.has(`${x + dx},${y + dy}`))
      )
      if (beside) halo.push([x, y])
    }
  }
  return halo
}

/** The mascot and its outline as path data, in cells from the mascot's top left. */
export function pixelMascotPaths(): { body: string; halo: string } {
  const box = ([x, y]: readonly [number, number]) => `M${x} ${y}h1v1h-1z`
  return { body: GITSCOUT_MARK_CELLS.map(box).join(""), halo: mascotHalo().map(box).join("") }
}
