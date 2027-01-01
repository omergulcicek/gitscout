import type { Rarity } from "@/types/player.types"
import { FONT_3X5 } from "@/constants/bitmap-font.constants"
import { GITSCOUT_MARK_CELLS } from "@/constants/gitscout-mark.constants"
import {
  LEGO_BRICKS,
  LEGO_COLORS,
  LEGO_COLORS_PER_PHOTO,
  LEGO_SCALE,
  LEGO_SPREAD,
  LEGO_STAT_BRICKS,
  LEGO_STUDS,
  LEGO_TOWERS
} from "@/constants/lego-card.constants"
import { BIG_DIGITS } from "@/constants/pixel-card.constants"

import { enhance, mosaic, readPhotoCells } from "@/helpers/card/photo-cells"
import { mascotHalo } from "@/helpers/card/pixel-card-art"
import { columnHeights } from "@/helpers/card/skyline"

const WIDTH = 320
const HEIGHT = 480
/** One stud of the photo. */
const STUD = WIDTH / LEGO_STUDS
/** A brick's width per stud and its height, in the real proportions; a plate is a third of a brick. */
const UNIT = WIDTH / LEGO_TOWERS
const BRICK = UNIT * 1.2
const PLATE = BRICK / 3
/** Where the wall meets the towers. */
const BASELINE = 480 - 13 * (320 / 24)
/** Plates one level of a week adds. */
const RISE = 1.25
/** The photo goes on a little below the wall's top, so no gap shows between towers. */
const PHOTO_ROWS = Math.ceil((BASELINE + BRICK) / STUD)
/** One brick of the rating's digits, and one of the mascot. */
const DIGIT = 4.5
/** The baseplate under the towers: 24 studs across, 13 rows. */
const PLATE_STUD = WIDTH / 24
/** One round stud of a stat's number. */
const DOT = 5
const MASCOT = 4.5

export type LegoArt = {
  rarity: Rarity
  skyline: string
  ovr: number
  /** The six stats in card order. */
  stats: readonly number[]
  /** Same for the same player, so bricks don't change between visits. */
  seed: number
}

type Context = CanvasRenderingContext2D

function noise(x: number, y: number, seed: number): number {
  let value = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ seed
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

/** A second canvas of the card's size, to draw a layer on before it casts its shadow. */
function layer(draw: (context: Context) => void): HTMLCanvasElement | null {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH * LEGO_SCALE
  canvas.height = HEIGHT * LEGO_SCALE
  const context = canvas.getContext("2d")
  if (!context) return null
  context.scale(LEGO_SCALE, LEGO_SCALE)
  draw(context)
  return canvas
}

/** Lays a layer on the card with its shadow; shadow sizes are canvas pixels. */
function lay(context: Context, canvas: HTMLCanvasElement | null, blur: number, drop: number) {
  if (!canvas) return
  context.save()
  context.shadowColor = "rgb(0 0 0 / 0.55)"
  context.shadowBlur = blur * LEGO_SCALE
  context.shadowOffsetX = drop * 0.6 * LEGO_SCALE
  context.shadowOffsetY = drop * LEGO_SCALE
  context.drawImage(canvas, 0, 0, WIDTH, HEIGHT)
  context.restore()
}

/** One stud of the photo seen from above: light on its upper left, shade and a cast shadow on its lower right. */
function studOverlay(): HTMLCanvasElement | null {
  const size = STUD * LEGO_SCALE
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext("2d")
  if (!context) return null
  const middle = size / 2
  const radius = size * 0.34
  // The seam between two plates.
  context.fillStyle = "rgb(0 0 0 / 0.2)"
  context.fillRect(size - 1, 0, 1, size)
  context.fillRect(0, size - 1, size, 1)
  context.fillStyle = "rgb(255 255 255 / 0.1)"
  context.fillRect(0, 0, size - 1, 1)
  context.fillRect(0, 0, 1, size - 1)
  // The shadow the stud casts on its plate.
  context.fillStyle = "rgb(0 0 0 / 0.22)"
  context.beginPath()
  context.arc(middle + 1.2, middle + 1.6, radius + 0.6, 0, Math.PI * 2)
  context.fill()
  const top = context.createLinearGradient(
    middle - radius,
    middle - radius,
    middle + radius,
    middle + radius
  )
  top.addColorStop(0, "rgb(255 255 255 / 0.34)")
  top.addColorStop(0.5, "rgb(255 255 255 / 0.1)")
  top.addColorStop(1, "rgb(255 255 255 / 0.02)")
  context.save()
  context.beginPath()
  context.arc(middle, middle, radius, 0, Math.PI * 2)
  context.clip()
  // The top shows the plate's own colour again, over the shadow.
  context.clearRect(0, 0, size, size)
  context.fillStyle = top
  context.fillRect(0, 0, size, size)
  context.restore()
  context.lineWidth = 1
  context.strokeStyle = "rgb(255 255 255 / 0.32)"
  context.beginPath()
  context.arc(middle, middle, radius - 0.5, Math.PI * 0.95, Math.PI * 1.6)
  context.stroke()
  context.strokeStyle = "rgb(0 0 0 / 0.24)"
  context.beginPath()
  context.arc(middle, middle, radius - 0.5, Math.PI * -0.05, Math.PI * 0.6)
  context.stroke()
  return canvas
}

function paintPhoto(context: Context, image: HTMLImageElement | null) {
  const cells = image && readPhotoCells(image, LEGO_STUDS)
  const colors =
    cells &&
    mosaic(enhance(cells, LEGO_STUDS, { sharpen: 0.6, chroma: 1.1 }), LEGO_STUDS, LEGO_BRICKS, {
      colors: LEGO_COLORS_PER_PHOTO,
      spread: LEGO_SPREAD
    })
  const stud = studOverlay()
  for (let y = 0; y < PHOTO_ROWS; y++) {
    for (let x = 0; x < LEGO_STUDS; x++) {
      const row = Math.min(y, LEGO_STUDS - 1)
      context.fillStyle = colors?.[row * LEGO_STUDS + x] ?? "#a0a5a9"
      context.fillRect(x * STUD, y * STUD, STUD, STUD)
      if (stud) context.drawImage(stud, x * STUD, y * STUD, STUD, STUD)
    }
  }
}

/** A brick or plate seen from the front, with its rounded edges catching the light. */
function brick(
  context: Context,
  { x, y, w, h, color, tone }: Record<"x" | "y" | "w" | "h" | "tone", number> & { color: string }
) {
  context.fillStyle = color
  context.fillRect(x, y, w, h)
  // Bricks of one colour never match exactly.
  context.fillStyle = tone > 0 ? `rgb(255 255 255 / ${tone})` : `rgb(0 0 0 / ${-tone})`
  context.fillRect(x, y, w, h)
  const edge = 1 / LEGO_SCALE
  context.fillStyle = "rgb(255 255 255 / 0.38)"
  context.fillRect(x + edge, y + edge, w - edge * 2, edge * 2)
  context.fillStyle = "rgb(255 255 255 / 0.18)"
  context.fillRect(x + edge, y + edge, edge, h - edge * 2)
  context.fillStyle = "rgb(0 0 0 / 0.16)"
  context.fillRect(x + edge, y + h - edge * 3, w - edge * 2, edge * 2)
  context.fillStyle = "rgb(0 0 0 / 0.38)"
  context.fillRect(x, y + h - edge, w, edge)
  context.fillRect(x + w - edge, y, edge, h)
}

/** Studs along the top of a brick, seen from the front. */
function sideStud(context: Context, x: number, y: number, color: string, pitch = UNIT) {
  const w = pitch * 0.6
  const h = pitch * 0.22
  const left = x + (pitch - w) / 2
  context.fillStyle = color
  context.beginPath()
  context.roundRect(left, y - h, w, h + 0.4, [1, 1, 0, 0])
  context.fill()
  const round = context.createLinearGradient(left, 0, left + w, 0)
  round.addColorStop(0, "rgb(255 255 255 / 0.1)")
  round.addColorStop(0.3, "rgb(255 255 255 / 0.45)")
  round.addColorStop(0.65, "rgb(0 0 0 / 0.02)")
  round.addColorStop(1, "rgb(0 0 0 / 0.32)")
  context.fillStyle = round
  context.fill()
}

/** Splits a run of towers into bricks of up to `most` studs, shifted every other row so the joints alternate. */
function bond(from: number, to: number, row: number, most: number): [number, number][] {
  const parts: [number, number][] = []
  let start = from
  while (start < to) {
    const cut = (Math.floor((start + (row % 2)) / most) + 1) * most - (row % 2)
    const end = Math.min(to, Math.max(start + 1, cut))
    parts.push([start, end])
    start = end
  }
  return parts
}

/** Plates in each tower above the wall. */
const towerPlates = (skyline: string) =>
  columnHeights(skyline, LEGO_TOWERS).map((level) => Math.round(level * RISE))

function paintWall(context: Context, { rarity, skyline, seed }: LegoArt) {
  const { brick: color } = LEGO_COLORS[rarity]
  const plates = towerPlates(skyline)
  const tone = (x: number, y: number) => (noise(x, y, seed) - 0.5) * 0.14
  for (const [tower, count] of plates.entries()) {
    sideStud(context, tower * UNIT, BASELINE - count * PLATE, color)
  }
  const tallest = Math.max(...plates)
  for (let row = 0; row * 3 < tallest; row++) {
    const y = BASELINE - (row + 1) * BRICK
    // Full bricks across neighbours that both reach this high, then the plates that finish a tower.
    let start = 0
    while (start < LEGO_TOWERS) {
      const full = (plates[start] ?? 0) >= (row + 1) * 3
      let end = start + 1
      while (end < LEGO_TOWERS && (plates[end] ?? 0) >= (row + 1) * 3 === full) end++
      if (full) {
        for (const [a, b] of bond(start, end, row, 2)) {
          brick(context, {
            x: a * UNIT,
            y,
            w: (b - a) * UNIT,
            h: BRICK,
            color,
            tone: tone(a, row)
          })
        }
      }
      start = end
    }
  }
  for (const [tower, count] of plates.entries()) {
    const base = BASELINE - Math.floor(count / 3) * BRICK
    for (let plate = 0; plate < count % 3; plate++) {
      brick(context, {
        x: tower * UNIT,
        y: base - (plate + 1) * PLATE,
        w: UNIT,
        h: PLATE,
        color,
        tone: tone(tower, 40 + plate)
      })
    }
  }
  paintBaseplate(context, color)
}

/** The ground of the card: a studded plate seen from above, like the photo's. */
function paintBaseplate(context: Context, color: string) {
  context.fillStyle = color
  context.fillRect(0, BASELINE, WIDTH, HEIGHT - BASELINE)
  context.fillStyle = "rgb(255 255 255 / 0.35)"
  context.fillRect(0, BASELINE, WIDTH, 0.8)
  for (let y = BASELINE + PLATE_STUD / 2; y < HEIGHT; y += PLATE_STUD) {
    for (let x = PLATE_STUD / 2; x < WIDTH; x += PLATE_STUD) {
      topStud(context, x, y, PLATE_STUD * 0.33, color)
    }
  }
}

/** A stud seen from above, lit from the upper left. */
function topStud(context: Context, x: number, y: number, radius: number, color: string) {
  const disc = (dx: number, dy: number, size: number) => {
    context.beginPath()
    context.arc(x + dx, y + dy, size, 0, Math.PI * 2)
    context.fill()
  }
  context.fillStyle = "rgb(0 0 0 / 0.2)"
  disc(radius * 0.28, radius * 0.38, radius * 1.05)
  context.fillStyle = color
  disc(0, 0, radius)
  const light = context.createLinearGradient(x - radius, y - radius, x + radius, y + radius)
  light.addColorStop(0, "rgb(255 255 255 / 0.55)")
  light.addColorStop(0.45, "rgb(255 255 255 / 0.08)")
  light.addColorStop(1, "rgb(0 0 0 / 0.3)")
  context.fillStyle = light
  disc(0, 0, radius)
  context.fillStyle = color
  disc(0, 0, radius * 0.78)
  context.fillStyle = "rgb(255 255 255 / 0.12)"
  disc(0, 0, radius * 0.78)
}

/** A smooth printed tile: flat and glossy, with a soft edge. */
function tile(context: Context, x: number, y: number, w: number, h: number, color: string) {
  context.save()
  context.beginPath()
  context.roundRect(x, y, w, h, 2.5)
  context.fillStyle = color
  context.fill()
  context.clip()
  const gloss = context.createLinearGradient(x, y, x, y + h)
  gloss.addColorStop(0, "rgb(255 255 255 / 0.2)")
  gloss.addColorStop(0.5, "rgb(255 255 255 / 0.04)")
  gloss.addColorStop(1, "rgb(0 0 0 / 0.07)")
  context.fillStyle = gloss
  context.fillRect(x, y, w, h)
  context.fillStyle = "rgb(255 255 255 / 0.5)"
  context.fillRect(x, y, w, 1)
  context.fillStyle = "rgb(255 255 255 / 0.22)"
  context.fillRect(x, y, 1, h)
  context.fillStyle = "rgb(0 0 0 / 0.26)"
  context.fillRect(x, y + h - 1.3, w, 1.3)
  context.fillStyle = "rgb(0 0 0 / 0.12)"
  context.fillRect(x + w - 1, y, 1, h)
  context.restore()
}

/** Small square tiles laid as a drawing: the rating's digits and the mascot. */
function smallTile(context: Context, x: number, y: number, size: number, color: string) {
  context.fillStyle = color
  context.fillRect(x, y, size, size)
  const edge = 1 / LEGO_SCALE
  context.fillStyle = "rgb(255 255 255 / 0.3)"
  context.fillRect(x, y, size - edge, edge * 2)
  context.fillStyle = "rgb(255 255 255 / 0.12)"
  context.fillRect(x, y, edge * 2, size)
  context.fillStyle = "rgb(0 0 0 / 0.35)"
  context.fillRect(x, y + size - edge, size, edge)
  context.fillRect(x + size - edge, y, edge, size)
}

/** Where the rating's plate and the stats' bricks lie; the card's text is laid out around them. */
export const LEGO_RATING = { x: 8, y: 8, h: 49 } as const
export const LEGO_STATS = {
  x: PLATE_STUD,
  y: 374,
  w: WIDTH - PLATE_STUD * 2,
  h: 35,
  gap: 5
} as const

/** One brick per stat, in its own colour, with the number built from round studs. */
function paintStats(context: Context, stats: readonly number[]) {
  const { x: left, y, w, h, gap } = LEGO_STATS
  const width = (w - gap * (stats.length - 1)) / stats.length
  for (const [index, value] of stats.entries()) {
    const { color, dot } = LEGO_STAT_BRICKS[index % LEGO_STAT_BRICKS.length] ?? LEGO_STAT_BRICKS[0]
    const x = left + index * (width + gap)
    for (let stud = 0; stud < 3; stud++)
      sideStud(context, x + (stud * width) / 3, y, color, width / 3)
    brick(context, { x, y, w: width, h, color, tone: 0 })
    const digits = [...String(value)]
    const columns = digits.length * 4 - 1
    const size = Math.min(DOT, (width - 3) / columns)
    const start = x + (width - columns * size) / 2
    const top = y + (h - 5 * size) / 2
    for (const [place, digit] of digits.entries()) {
      for (const [row, bits] of (FONT_3X5.glyphs[digit] ?? []).entries()) {
        for (const [column, bit] of [...bits].entries()) {
          if (bit !== "#") continue
          const cx = start + (place * 4 + column + 0.5) * size
          topStud(context, cx, top + (row + 0.5) * size, size * 0.48, dot)
        }
      }
    }
  }
}

function paintTiles(context: Context, { rarity, ovr, stats }: LegoArt) {
  const { tile: color, accent } = LEGO_COLORS[rarity]
  const rating = LEGO_RATING
  const width = (String(ovr).length * 7 - 1) * DIGIT + 16
  tile(context, rating.x, rating.y, width, rating.h, color)
  paintStats(context, stats)
  for (const [index, digit] of [...String(ovr)].entries()) {
    for (const [y, row] of (BIG_DIGITS[digit] ?? []).entries()) {
      for (const [x, bit] of [...row].entries()) {
        if (bit !== "#") continue
        smallTile(
          context,
          rating.x + 8 + (index * 7 + x) * DIGIT,
          rating.y + 6.5 + y * DIGIT,
          DIGIT,
          accent
        )
      }
    }
  }
}

/** The mascot built from small tiles, on the tallest tower. */
function paintMascot(context: Context, { rarity, skyline }: LegoArt) {
  const plates = towerPlates(skyline)
  const tallest = plates.lastIndexOf(Math.max(...plates))
  const size = MASCOT * 6
  const left = Math.min(WIDTH - size - 8, Math.max(8, (tallest + 0.5) * UNIT - size / 2))
  const under = plates.filter(
    (_, tower) => tower * UNIT < left + size - 1 && (tower + 1) * UNIT > left + 1
  )
  const top = BASELINE - Math.max(...under) * PLATE - UNIT * 0.22 - size
  const color = rarity === "icon" ? LEGO_COLORS.icon.accent : "#23262d"
  if (rarity !== "icon") {
    for (const [x, y] of mascotHalo()) {
      smallTile(context, left + x * MASCOT, top + y * MASCOT, MASCOT, LEGO_COLORS[rarity].halo)
    }
  }
  for (const [x, y] of GITSCOUT_MARK_CELLS) {
    smallTile(context, left + x * MASCOT, top + y * MASCOT, MASCOT, color)
  }
}

/** Draws the whole LEGO card except its text, in px of the card. */
export function paintLegoCard(context: Context, art: LegoArt, image: HTMLImageElement | null) {
  context.clearRect(0, 0, WIDTH, HEIGHT)
  context.save()
  context.beginPath()
  context.roundRect(0, 0, WIDTH, HEIGHT, 12)
  context.clip()
  paintPhoto(context, image)
  lay(
    context,
    layer((next) => paintMascot(next, art)),
    3,
    2
  )
  lay(
    context,
    layer((next) => paintWall(next, art)),
    7,
    2.5
  )
  lay(
    context,
    layer((next) => paintTiles(next, art)),
    2.5,
    1.6
  )
  // The card's own edge, so it reads as one solid piece.
  context.lineWidth = 2
  context.strokeStyle = "rgb(255 255 255 / 0.28)"
  context.beginPath()
  context.roundRect(1, 1, WIDTH - 2, HEIGHT - 2, 11)
  context.stroke()
  context.restore()
}
