import { describe, expect, it } from "vitest"

import { flatten, sampleAvatarWith } from "@/helpers/card/avatar-cells"
import type { AvatarCells, PixelReader, Rect, Rgb } from "@/helpers/card/avatar-cells"

const RED: Rgb = [250, 10, 10]
const BLUE: Rgb = [10, 10, 250]
const PALETTE = ["#ff0000", "#0000ff"]

const cells = (size: number, colors: (Rgb | null)[]): AvatarCells => ({ size, colors })

/** `size`×`size` RGBA pixels, each coloured by `colorAt`. */
function pixels(size: number, colorAt: (x: number, y: number) => Rgb): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      data.set([...colorAt(x, y), 255], (y * size + x) * 4)
    }
  }
  return data
}

describe("flatten", () => {
  it("is empty without a photo", () => {
    expect(flatten(null, PALETTE, 4)).toEqual([])
  })

  it("moves each cell to the nearest palette colour", () => {
    expect(flatten(cells(2, [RED, RED, BLUE, BLUE]), PALETTE, 4)).toEqual([
      "#ff0000",
      "#ff0000",
      "#0000ff",
      "#0000ff"
    ])
  })

  it("keeps only the most used colours", () => {
    expect(flatten(cells(2, [RED, RED, RED, BLUE]), PALETTE, 1)).toEqual([
      "#ff0000",
      "#ff0000",
      "#ff0000",
      "#ff0000"
    ])
  })

  it("gives a lone cell the colour around it", () => {
    const photo = cells(3, [RED, RED, RED, RED, BLUE, RED, RED, RED, RED])
    expect(flatten(photo, PALETTE, 2)).toEqual(Array.from({ length: 9 }, () => "#ff0000"))
  })

  it("drops a lone cell that floats in the background", () => {
    const photo = cells(3, [null, null, null, null, RED, null, null, null, null])
    expect(flatten(photo, PALETTE, 2)).toEqual(Array.from({ length: 9 }, () => null))
  })

  it("leaves the background empty", () => {
    expect(flatten(cells(2, [RED, RED, null, null]), PALETTE, 2)).toEqual([
      "#ff0000",
      "#ff0000",
      null,
      null
    ])
  })
})

describe("sampleAvatarWith", () => {
  it("is null when the photo can't be read", () => {
    expect(sampleAvatarWith(() => null, 100, 100, 4)).toBeNull()
  })

  it("is null when only the crop can't be read", () => {
    const read: PixelReader = (_rect, size) =>
      size === 64 ? pixels(64, () => [128, 128, 128]) : null
    expect(sampleAvatarWith(read, 100, 100, 4)).toBeNull()
  })

  it("keeps every cell of a photo without a flat background", () => {
    const rects: Rect[] = []
    const read: PixelReader = (rect, size) => {
      rects.push(rect)
      return pixels(size, () => [128, 128, 128])
    }
    const avatar = sampleAvatarWith(read, 100, 100, 4)
    expect(avatar?.size).toBe(4)
    expect(avatar?.colors).toEqual(Array.from({ length: 16 }, () => [128, 128, 128]))
    // The centre 80% of the photo, nudged up, for the mask and again for the cells.
    expect(rects).toEqual([
      { x: 10, y: 4, w: 80, h: 80 },
      { x: 10, y: 4, w: 80, h: 80 }
    ])
  })

  it("raises the contrast and keeps colours in range", () => {
    const avatar = sampleAvatarWith((_rect, size) => pixels(size, () => [255, 0, 178]), 64, 64, 2)
    // (178 − 128) × 1.2 + 128 = 188; 255 and 0 stay at the ends.
    expect(avatar?.colors[0]).toEqual([255, 0, 188])
  })

  it("crops to the figure and empties the cells over a flat background", () => {
    // A dark figure in the lower middle of a white photo.
    const figure = (x: number, y: number) => x >= 12 && x <= 51 && y >= 16
    const rects: Rect[] = []
    const read: PixelReader = (rect, size) => {
      rects.push(rect)
      return pixels(size, (x, y) => (size === 64 && !figure(x, y) ? [255, 255, 255] : [0, 0, 0]))
    }
    const avatar = sampleAvatarWith(read, 64, 64, 10)
    const [base, crop] = rects
    expect(crop?.w).toBeLessThan(base?.w ?? 0)
    expect(crop?.y).toBeGreaterThan(base?.y ?? 0)
    // The crop starts just above the head, so its first row is still background.
    expect(avatar?.colors.slice(0, 10)).toEqual(Array.from({ length: 10 }, () => null))
    expect(avatar?.colors.slice(10).every((color) => color !== null)).toBe(true)
  })
})
