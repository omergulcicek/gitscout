import { describe, expect, it } from "vitest"

import type { AvatarCells, Rgb } from "@/helpers/card/avatar-cells"
import {
  fitPixelName,
  legoPortrait,
  loginSeed,
  nameLocale,
  pixelPortrait
} from "@/helpers/card/style-card"

const RED: Rgb = [255, 0, 0]
const PALETTE = ["#ff0000"]

/** A square of cells, red where `filled` lists the index and background elsewhere. */
function cellsWith(size: number, filled: number[]): AvatarCells {
  return {
    size,
    colors: Array.from({ length: size * size }, (_, index) => (filled.includes(index) ? RED : null))
  }
}

describe("loginSeed", () => {
  it("gives a login the same number every time", () => {
    expect(loginSeed("ada")).toBe(loginSeed("ada"))
  })

  it("tells logins apart, down to the letter case", () => {
    expect(loginSeed("ada")).not.toBe(loginSeed("adb"))
    expect(loginSeed("ada")).not.toBe(loginSeed("Ada"))
  })

  it("is a whole number that fits 32 bits", () => {
    for (const login of ["", "ada", "a-very-long-login-name-39-characters-max"]) {
      const seed = loginSeed(login)
      expect(Number.isInteger(seed)).toBe(true)
      expect(seed).toBeGreaterThanOrEqual(0)
      expect(seed).toBeLessThanOrEqual(0xffffffff)
    }
  })
})

describe("nameLocale", () => {
  it("reads a name with Turkish letters as Turkish", () => {
    expect(nameLocale("Gamze Şirin")).toBe("tr")
    expect(nameLocale("İsmail")).toBe("tr")
    expect(nameLocale("Işık")).toBe("tr")
  })

  it("reads every other name as English", () => {
    expect(nameLocale("Ada Lovelace")).toBe("en")
    expect(nameLocale("José")).toBe("en")
  })
})

describe("fitPixelName", () => {
  it("draws a short name at the largest size", () => {
    expect(fitPixelName("a".repeat(15))).toEqual({ text: "a".repeat(15), scale: 4 })
  })

  it("steps the size down as the name grows", () => {
    expect(fitPixelName("a".repeat(16)).scale).toBe(3)
    expect(fitPixelName("a".repeat(19)).scale).toBe(3)
    expect(fitPixelName("a".repeat(20)).scale).toBe(2)
    expect(fitPixelName("a".repeat(29))).toEqual({ text: "a".repeat(29), scale: 2 })
  })

  it("cuts a name that is too long even at the smallest size and ends it with a dot", () => {
    expect(fitPixelName("a".repeat(30))).toEqual({ text: `${"a".repeat(28)}.`, scale: 2 })
  })

  it("counts an emoji as one letter", () => {
    expect(fitPixelName("🚀".repeat(15)).scale).toBe(4)
  })
})

describe("pixelPortrait", () => {
  it("is empty without a photo", () => {
    expect(pixelPortrait(null, PALETTE, "#ffffff")).toEqual([])
  })

  it("leaves a photo without a background as it is", () => {
    expect(pixelPortrait(cellsWith(2, [0, 1, 2, 3]), PALETTE, "#ffffff")).toEqual([
      "#ff0000",
      "#ff0000",
      "#ff0000",
      "#ff0000"
    ])
  })

  it("rims the background cells that touch the figure", () => {
    // Two cells side by side in the second row of a 4×4 grid.
    const portrait = pixelPortrait(cellsWith(4, [5, 6]), PALETTE, "#ffffff")
    const rim = portrait.flatMap((color, index) => (color === "#ffffff" ? [index] : []))
    expect(rim).toEqual([1, 2, 4, 7, 9, 10])
    expect(portrait[5]).toBe("#ff0000")
    expect(portrait[0]).toBeNull()
    expect(portrait[15]).toBeNull()
  })

  it("doesn't carry the rim over the edge to the next row", () => {
    // Two cells stacked in the last column: the first cells of the rows below are not neighbours.
    const portrait = pixelPortrait(cellsWith(4, [3, 7]), PALETTE, "#ffffff")
    const rim = portrait.flatMap((color, index) => (color === "#ffffff" ? [index] : []))
    expect(rim).toEqual([2, 6, 11])
  })
})

describe("legoPortrait", () => {
  const options = { grid: 8, palette: PALETTE, colors: 4, ring: "#111111", sky: "#00aaff" }
  const at = (portrait: ReturnType<typeof legoPortrait>, x: number, y: number) =>
    portrait.find((cell) => cell.x === x && cell.y === y)?.color

  it("draws nothing outside the circle", () => {
    const portrait = legoPortrait(null, options)
    for (const [x, y] of [
      [0, 0],
      [7, 0],
      [0, 7],
      [7, 7]
    ] as const) {
      expect(at(portrait, x, y)).toBeUndefined()
    }
  })

  it("rings the circle in the frame's colour", () => {
    const portrait = legoPortrait(null, options)
    expect(at(portrait, 1, 3)).toBe("#111111")
    expect(at(portrait, 3, 0)).toBe("#111111")
    expect(at(portrait, 6, 4)).toBe("#111111")
  })

  it("fills the inside with sky when there is no photo", () => {
    const portrait = legoPortrait(null, options)
    expect(at(portrait, 3, 3)).toBe("#00aaff")
    expect(at(portrait, 2, 2)).toBe("#00aaff")
  })

  it("shows the photo inside and turns its background to sky", () => {
    // The photo fills the grid except one background cell in the middle.
    const filled = Array.from({ length: 64 }, (_, index) => index).filter((index) => index !== 28)
    const portrait = legoPortrait(cellsWith(8, filled), options)
    expect(at(portrait, 3, 3)).toBe("#ff0000")
    expect(at(portrait, 4, 3)).toBe("#00aaff")
    expect(at(portrait, 1, 3)).toBe("#111111")
  })
})
