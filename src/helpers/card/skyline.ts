import type { ListPlayer, Position } from "@/types/player.types"
import { GITSCOUT_MARK_CELLS } from "@/constants/gitscout-mark.constants"
import {
  EMBLEM_FLAG_LOW,
  EMBLEM_SIZE,
  FLAG_TIER,
  FULL_SKYLINE,
  MEDIUM_SKYLINE,
  ROLE_WIDTH,
  SKYLINE_FULL_WEEK,
  SKYLINE_LEVELS,
  SKYLINE_WEEKS
} from "@/constants/skyline-card.constants"
import type { SkylineShape } from "@/constants/skyline-card.constants"

/**
 * The last year as one hex digit per week, oldest first: 0 is an empty week, F the tallest. Heights follow the
 * square root, so one very busy week doesn't flatten the rest. The list query writes the same digits in SQL
 * (`getListPlayers`); keep the two in step.
 */
export function encodeSkyline(weeklyTotals: readonly number[]): string {
  const top = Math.max(...weeklyTotals, SKYLINE_FULL_WEEK)
  return weeklyTotals
    .map((total) =>
      total > 0
        ? Math.max(1, Math.floor(Math.sqrt(total / top) * SKYLINE_LEVELS + 0.5)).toString(16)
        : "0"
    )
    .join("")
}

/** The player's skyline: worked out from the weeks where the full card is at hand, else as the list sent it. */
export function skylineOf(player: Pick<ListPlayer, "skyline" | "year">): string {
  const weekly = player.year.weeklyTotals
  return weekly?.length ? encodeSkyline(weekly) : (player.skyline ?? "")
}

/** The role on each card's plate: where it starts, its type size, and the room left after it for the plate's steps. */
const ROLE_TEXT = {
  full: { left: 12, size: 12, after: 14 },
  medium: { left: 7, size: 11.76, after: 7.5 }
} as const

/** Steps the plate grows by for the birthday card's 100. */
const THIRD_DIGIT_STEPS = 3

/**
 * The drawing of a card with the plate fitted to what it carries: its lower tier to the role, where a short role
 * leaves only the upper one, and a last tier for the flag when the country is known.
 */
export function fittedSkyline(
  size: keyof typeof ROLE_TEXT,
  position: Position,
  hasFlag: boolean,
  { digits = 2, emblem = false }: { digits?: number; emblem?: boolean | "flag" } = {}
): SkylineShape {
  const shape: SkylineShape = size === "full" ? FULL_SKYLINE : MEDIUM_SKYLINE
  const { step } = shape.plate
  const head = shape.plate.head + (digits > 2 ? THIRD_DIGIT_STEPS * step : 0)
  const text = ROLE_TEXT[size]
  const needed = text.left + ROLE_WIDTH[position] * text.size + text.after - head
  // Whole steps, so the plate stays on the card's pixel grid; a single step would look like a mistake.
  const steps = Math.ceil(needed / step)
  return {
    ...shape,
    emblem: emblem ? EMBLEM_SIZE[size] : undefined,
    emblemLow: emblem === "flag" ? EMBLEM_FLAG_LOW[size] : undefined,
    plate: {
      ...shape.plate,
      head,
      far: steps > 1 ? head + steps * step : head,
      flag: hasFlag ? FLAG_TIER[size] : undefined
    }
  }
}

/** Overlap between neighbours, so no hairline shows between columns when the card is scaled. */
const OVERLAP = 0.05

/** The mascot's width in blocks. */
const MASCOT_BLOCKS = 6

const px = (value: number) => String(Math.round(value * 100) / 100)

const box = (x: number, y: number, width: number, height: number) =>
  `M${px(x)} ${px(y)}h${px(width)}v${px(height)}h${px(-width)}z`

/** The mascot's top left corner and the size of its blocks, in the card's pixels. */
export type MascotSpot = { left: number; top: number; block: number }

type SkylineArt = {
  /** The panel with the columns, and the plate behind the rating. Both may reach past the card's edges. */
  ground: string
  /** Light edges of the columns and the plate. */
  edges: string
  /** Pixel steps where those parts turn back behind the card; drawn under the photo. */
  folds: string
  /** Open line along the parts that lie on the photo, for their shadow. */
  relief: string
  /** The mascot on the busiest week, and the one-block outline that keeps it readable on any photo. */
  mascot: string
  halo: string
  /** Where the mascot stands, for what a special card puts on it; null without one. */
  spot: MascotSpot | null
}

/** One height per column, oldest first; a column of several weeks takes its busiest one. */
export function columnHeights(skyline: string, columns: number): number[] {
  // Right-aligned: a new account has fewer weeks, and the newest one is always the last column.
  const weeks = [...skyline.slice(-SKYLINE_WEEKS).padStart(SKYLINE_WEEKS, "0")].map(
    (digit) => Number.parseInt(digit, 16) || 0
  )
  const span = SKYLINE_WEEKS / columns
  return Array.from({ length: columns }, (_, column) =>
    Math.max(...weeks.slice(column * span, (column + 1) * span))
  )
}

/** The drawing over the photo as SVG paths in the card's own pixels, shared by the site and the PNGs. */
export function skylineArt(skyline: string, shape: SkylineShape = FULL_SKYLINE): SkylineArt {
  const { width, height, rise, baseline, edge, radius, end, endsBottom } = shape
  const column = width / shape.columns
  const heights = columnHeights(skyline, shape.columns)
  const tops = heights.map((level) => baseline - level * rise)
  // The ends step down once more on their way out.
  const leftTop = (tops[0] ?? baseline) + rise
  const rightTop = (tops.at(-1) ?? baseline) + rise

  let columns = ""
  let edges =
    end > 0 ? box(-end, leftTop, end + OVERLAP, edge) + box(width, rightTop, end, edge) : ""
  for (const [index, top] of tops.entries()) {
    columns += `V${px(top)}H${px((index + 1) * column)}`
    edges += box(index * column, top, column + OVERLAP, edge)
  }
  const [leftEnd, rightEnd] =
    end > 0
      ? [
          `V${px(endsBottom)}H${px(-end)}V${px(leftTop)}H0`,
          `V${px(rightTop)}H${px(width + end)}V${px(endsBottom)}H${width}`
        ]
      : ["", ""]
  const panel =
    `M${radius} ${height}A${radius} ${radius} 0 0 1 0 ${height - radius}${leftEnd}${columns}` +
    `${rightEnd}V${height - radius}A${radius} ${radius} 0 0 1 ${width - radius} ${height}z`

  const plate = plateArt(shape)
  const emblem = emblemArt(shape)
  return {
    ground: panel + plate.ground + emblem.ground,
    edges: edges + plate.edges + emblem.edges,
    folds:
      plate.folds +
      emblem.folds +
      (end > 0
        ? box(-end, endsBottom, end, 3) +
          box(-end / 2, endsBottom + 3, end / 2, 3) +
          box(width, endsBottom, end, 3) +
          box(width, endsBottom + 3, end / 2, 3)
        : ""),
    relief: `M0 ${px(tops[0] ?? baseline)}${columns}${plate.relief}${emblem.relief}`,
    ...(shape.noMascot ? { mascot: "", halo: "", spot: null } : mascotOn(heights, shape))
  }
}

/**
 * The plate behind the rating: a tier around the digits, a wider one around the role that steps out below it, and a
 * narrow one around the flag under both.
 */
function plateArt({
  plate: { out, head, shoulder, far, low, step, flag },
  edge,
  block
}: SkylineShape): Pick<SkylineArt, "ground" | "edges" | "folds" | "relief"> {
  const tiered = far > head
  // The lower tier is only as tall as the role: two corner steps would turn its end into a point.
  const corner = tiered ? 1 : 2
  const [middle, high] = [low - step, low - corner * step]
  const [near, mid] = [far - corner * step, far - step]
  const down = tiered
    ? `V${px(shoulder - step)}H${px(head + step)}V${px(shoulder)}H${px(far)}V${px(high)}`
    : `V${px(high)}`
  const tail = flag
    ? `H${px(flag.far)}V${px(flag.low - step)}H${px(flag.far - step)}V${px(flag.low)}`
    : ""
  const steps = `${down}H${px(mid)}V${px(middle)}H${px(near)}V${px(low)}${tail}`
  const bottom = flag?.low ?? low
  const stepEdges =
    (tiered
      ? box(head, shoulder - step, step, edge) + box(head + step, shoulder, far - head - step, edge)
      : "") +
    (tiered ? "" : box(near, middle - edge, step, edge)) +
    box(mid, high - edge, step, edge) +
    (flag
      ? box(flag.far, low - edge, near - flag.far, edge) +
        box(flag.far - step, flag.low - step - edge, step, edge)
      : "")
  const bottomEnd = flag ? flag.far - step : near
  const relief = `M${px(head)} 0${steps}H0`
  const notch = block - out
  return {
    ground: `M${notch} ${-out}H${px(head)}${steps}H${-out}V${notch}H${notch}z`,
    edges:
      box(notch, -out, head - notch, edge) +
      box(-out, notch, block, edge) +
      box(-out, bottom - edge, bottomEnd + out, edge) +
      stepEdges,
    folds:
      box(head, -out, block, block) +
      box(head, notch, block * 2, block) +
      box(-out, bottom, block * 2, block) +
      box(notch, bottom + block, block, block),
    relief
  }
}

/** The plate for a crest or a logo: the rating plate's plain form, mirrored into the top right corner. */
function emblemArt({
  width,
  emblem,
  emblemLow: low = emblem,
  plate: { out, step },
  edge,
  block
}: SkylineShape): Pick<SkylineArt, "ground" | "edges" | "folds" | "relief"> {
  if (!emblem || !low) return { ground: "", edges: "", folds: "", relief: "" }
  const left = width - emblem
  const [first, second] = [left + step, left + step * 2]
  const [high, middle] = [low - step * 2, low - step]
  const end = width + out
  const notch = block - out
  const steps = `V${px(high)}H${px(first)}V${px(middle)}H${px(second)}V${px(low)}`
  return {
    ground: `M${width - notch} ${-out}H${px(left)}${steps}H${end}V${notch}H${width - notch}z`,
    edges:
      box(left, -out, width - notch - left, edge) +
      box(width - notch, notch, block, edge) +
      box(left, high - edge, step, edge) +
      box(first, middle - edge, step, edge) +
      box(second, low - edge, end - second, edge),
    folds:
      box(left - block, -out, block, block) +
      box(left - block * 2, notch, block * 2, block) +
      box(end - block * 2, low, block * 2, block) +
      box(width - notch - block, low + block, block, block),
    relief: `M${px(left)} 0${steps}H${width}`
  }
}

/** The mascot stands on the tallest column, or at the right end of an empty year. */
function mascotOn(
  heights: readonly number[],
  { width, columns, rise, baseline, block }: SkylineShape
): Pick<SkylineArt, "mascot" | "halo" | "spot"> {
  const column = width / columns
  const peak = Math.max(...heights)
  const size = MASCOT_BLOCKS * block
  const margin = block * 3
  const index = peak > 0 ? heights.indexOf(peak) : columns - Math.ceil((size + margin) / column)
  const inset = Math.min(width - size - margin, Math.max(margin, (index + 0.5) * column - size / 2))
  // It keeps clear of the card's sides, but not so far that it steps off its own column.
  const left = Math.round(Math.min(index * column, Math.max((index + 1) * column - size, inset)))
  const under = heights.slice(Math.floor(left / column), Math.ceil((left + size) / column))
  const top = Math.round(baseline - Math.max(...under) * rise) - size

  const cells = new Set(GITSCOUT_MARK_CELLS.map(([x, y]) => `${x},${y}`))
  const at = (x: number, y: number) => box(left + x * block, top + y * block, block, block)
  let mascot = ""
  let halo = ""
  for (let y = -1; y < MASCOT_BLOCKS; y += 1) {
    for (let x = -1; x <= MASCOT_BLOCKS; x += 1) {
      if (cells.has(`${x},${y}`)) mascot += at(x, y)
      else if (
        [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`].some((cell) =>
          cells.has(cell)
        )
      ) {
        halo += at(x, y)
      }
    }
  }
  return { mascot, halo, spot: { left, top, block } }
}
