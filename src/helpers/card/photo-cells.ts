import type { Rgb } from "@/helpers/card/oklab"
import { fromLab, labDistance, toHex, toLab } from "@/helpers/card/oklab"

/** Turns a profile photo into a grid of flat colours for the pixel and LEGO cards. */

/** Samples read per cell and side: averaging them keeps thin lines from flickering in and out. */
const OVERSAMPLE = 6
/** The photo's darkest and lightest hundredth become black and white, so a dull photo still reads in few colours. */
const CLIP = 0.01
/** The most the range is stretched, so a photo that is meant to be soft stays so. */
const MAX_STRETCH = 1.35

/** The photo's cells, row by row, `size`×`size`; `null` when the browser won't let it be read. */
export function readPhotoCells(image: HTMLImageElement, size: number): Rgb[] | null {
  const canvas = document.createElement("canvas")
  const full = size * OVERSAMPLE
  canvas.width = full
  canvas.height = full
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return null
  context.imageSmoothingQuality = "high"
  // A see-through logo lies on white, as GitHub shows it.
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, full, full)
  // Covers the square from the middle, like the photo on the regular card.
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  context.drawImage(
    image,
    (image.naturalWidth - side) / 2,
    (image.naturalHeight - side) / 2,
    side,
    side,
    0,
    0,
    full,
    full
  )
  const { data } = context.getImageData(0, 0, full, full)
  const cells: Rgb[] = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum: Rgb = [0, 0, 0]
      for (let dy = 0; dy < OVERSAMPLE; dy++) {
        for (let dx = 0; dx < OVERSAMPLE; dx++) {
          const at = ((y * OVERSAMPLE + dy) * full + x * OVERSAMPLE + dx) * 4
          sum[0] += data[at] ?? 0
          sum[1] += data[at + 1] ?? 0
          sum[2] += data[at + 2] ?? 0
        }
      }
      const count = OVERSAMPLE * OVERSAMPLE
      cells.push([sum[0] / count, sum[1] / count, sum[2] / count])
    }
  }
  return cells
}

/**
 * Makes a small picture readable: stretches the light range, lifts the colour and sharpens each cell against its
 * neighbours, so eyes, brows and edges survive the few colours that follow. Returns OKLab cells.
 */
export function enhance(
  cells: readonly Rgb[],
  size: number,
  { sharpen, chroma }: { sharpen: number; chroma: number }
): Rgb[] {
  const labs = cells.map(toLab)
  const lights = labs.map((lab) => lab[0]).sort((a, b) => a - b)
  const low = lights[Math.floor(lights.length * CLIP)] ?? 0
  const high = lights[Math.ceil(lights.length * (1 - CLIP)) - 1] ?? 1
  const stretch = Math.min(MAX_STRETCH, 0.94 / Math.max(0.2, high - low))
  const middle = (low + high) / 2
  const center = Math.min(0.62, Math.max(0.42, middle))
  return labs.map((lab, index) => {
    const x = index % size
    let around = 0
    let count = 0
    for (const [dx, dy] of NEIGHBOURS) {
      if (x + dx < 0 || x + dx >= size) continue
      const next = labs[index + dy * size + dx]
      if (!next) continue
      around += next[0]
      count++
    }
    const detail = count ? lab[0] - around / count : 0
    const light = center + (lab[0] - middle) * stretch + detail * sharpen
    return [Math.min(1, Math.max(0, light)), lab[1] * chroma, lab[2] * chroma]
  })
}

const NEIGHBOURS = [-1, 0, 1].flatMap((dy) =>
  [-1, 0, 1].filter((dx) => dx || dy).map((dx) => [dx, dy] as const)
)

/** Index of the nearest colour of `palette` (OKLab). */
export function nearestIndex(lab: Rgb, palette: readonly Rgb[]): number {
  let best = 0
  let bestDistance = Number.POSITIVE_INFINITY
  for (const [index, candidate] of palette.entries()) {
    const distance = labDistance(lab, candidate)
    if (distance < bestDistance) {
      bestDistance = distance
      best = index
    }
  }
  return best
}

/**
 * The photo's own `count` colours: starts from the cells farthest apart, so a small red badge gets its own colour,
 * then settles each one in the middle of its cells. Always the same for the same photo.
 */
export function photoPalette(labs: readonly Rgb[], count: number): Rgb[] {
  const first = labs[0]
  if (!first) return []
  const palette: Rgb[] = [first]
  const distances = labs.map((lab) => labDistance(lab, first))
  while (palette.length < count) {
    let far = 0
    for (const [index, distance] of distances.entries()) {
      if (distance > (distances[far] ?? 0)) far = index
    }
    const next = labs[far]
    if (!next || (distances[far] ?? 0) < 0.0004) break
    palette.push(next)
    for (const [index, lab] of labs.entries()) {
      distances[index] = Math.min(distances[index] ?? 0, labDistance(lab, next))
    }
  }
  for (let round = 0; round < 10; round++) {
    const sums = palette.map(() => [0, 0, 0, 0] as [number, number, number, number])
    for (const lab of labs) {
      const sum = sums[nearestIndex(lab, palette)]
      if (!sum) continue
      sum[0] += lab[0]
      sum[1] += lab[1]
      sum[2] += lab[2]
      sum[3]++
    }
    for (const [index, [l, a, b, n]] of sums.entries()) {
      if (n > 0) palette[index] = [l / n, a / n, b / n]
    }
  }
  return palette
}

/** Gives a cell with fewer than `least` neighbours of its own colour the colour most of them have. */
function withoutSpecks(cells: readonly number[], size: number, least: number): number[] {
  return cells.map((color, index) => {
    const x = index % size
    const around = new Map<number, number>()
    for (const [dx, dy] of NEIGHBOURS) {
      if (x + dx < 0 || x + dx >= size) continue
      const next = cells[index + dy * size + dx]
      if (next !== undefined) around.set(next, (around.get(next) ?? 0) + 1)
    }
    if ((around.get(color) ?? 0) >= least) return color
    const [common] = [...around].sort((a, b) => b[1] - a[1])[0] ?? [color]
    return common
  })
}

/** Counts a wrong hue double: a grey wall is drawn with greys, not pale lilac, and a face gets no grey specks. */
const vivid = ([light, a, b]: Rgb): Rgb => [light, a * 2, b * 2]
const plain = ([light, a, b]: Rgb): Rgb => [light, a / 2, b / 2]

/** Colours closer than this may share a checkerboard; farther ones would look like noise on a face. */
const DITHER_REACH = 0.012
/** How near the halfway point between two colours a cell must be to take the checkerboard. */
const DITHER_FROM = 0.4

/**
 * Pixel art from the cells: each takes the nearest colour, lone specks join their surroundings, and soft
 * transitions such as a sky become a checkerboard of the two colours beside them.
 */
export function pixelArt(cells: readonly Rgb[], size: number, colors: number): string[] {
  const labs = cells.map(vivid)
  const palette = photoPalette(labs, colors)
  const flat = labs.map((lab) => nearestIndex(lab, palette))
  const clean = withoutSpecks(flat, size, 2)
  return clean.map((color, index) => {
    const lab = labs[index]
    const own = palette[color]
    if (!lab || !own) return "#000000"
    if ((index + Math.floor(index / size)) % 2 === 0) {
      for (const other of palette) {
        const span = labDistance(own, other)
        if (span === 0 || span > DITHER_REACH) continue
        const share =
          ((lab[0] - own[0]) * (other[0] - own[0]) +
            (lab[1] - own[1]) * (other[1] - own[1]) +
            (lab[2] - own[2]) * (other[2] - own[2])) /
          span
        if (share > DITHER_FROM) return toHex(fromLab(plain(other)))
      }
    }
    return toHex(fromLab(plain(own)))
  })
}

/**
 * A mosaic from real brick colours: what each brick misses is passed on to the next ones, by `spread`, so a cheek
 * or a sky keeps its shading although no brick has that exact colour.
 */
export function mosaic(
  labs: readonly Rgb[],
  size: number,
  bricks: readonly string[],
  { colors, spread }: { colors: number; spread: number }
): string[] {
  const work = labs.map(vivid)
  const all = bricks.map((hex) => vivid(toLab(hexToRgb(hex))))
  // A set uses a handful of brick colours: those nearest to the photo's own, so a sky isn't sprinkled with strays.
  const used = [...new Set(photoPalette(work, colors).map((lab) => nearestIndex(lab, all)))]
  const palette = used.map((index): Rgb => all[index] ?? [0, 0, 0])
  const picks = work.map((lab, index) => {
    const pick = nearestIndex(lab, palette)
    const chosen = palette[pick] ?? lab
    const x = index % size
    for (const [dx, dy, share] of DIFFUSION) {
      if (x + dx < 0 || x + dx >= size) continue
      const next = work[index + dy * size + dx]
      if (!next) continue
      for (const channel of [0, 1, 2] as const) {
        next[channel] += (lab[channel] - chosen[channel]) * share * spread
      }
    }
    return pick
  })
  return withoutSpecks(picks, size, 1).map((pick) => bricks[used[pick] ?? 0] ?? "#000000")
}

/** Floyd–Steinberg shares. */
const DIFFUSION = [
  [1, 0, 7 / 16],
  [-1, 1, 3 / 16],
  [0, 1, 5 / 16],
  [1, 1, 1 / 16]
] as const

function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}
