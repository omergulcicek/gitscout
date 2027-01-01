import { describe, expect, it } from "vitest"

import { layoutBitmapText } from "@/helpers/card/bitmap-layout"

describe("layoutBitmapText", () => {
  it("draws a letter as its 3×5 blocks", () => {
    expect(layoutBitmapText("I", "en")).toEqual({
      width: 3,
      rows: 5,
      letterTop: 0,
      cells: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 1, y: 1 },
        { x: 1, y: 2 },
        { x: 1, y: 3 },
        { x: 0, y: 4 },
        { x: 1, y: 4 },
        { x: 2, y: 4 }
      ]
    })
  })

  it("leaves one empty column between letters", () => {
    const layout = layoutBitmapText("II", "en")
    expect(layout?.width).toBe(7)
    expect(layout?.cells).toContainEqual({ x: 4, y: 0 })
    expect(layout?.cells.some((cell) => cell.x === 3)).toBe(false)
  })

  it("draws lowercase text as capitals", () => {
    expect(layoutBitmapText("ada", "en")).toEqual(layoutBitmapText("ADA", "en"))
  })

  it("uppercases by the locale, so a Turkish i gets its dot", () => {
    const turkish = layoutBitmapText("i", "tr")
    expect(turkish?.rows).toBe(7)
    expect(turkish?.cells).toContainEqual({ x: 1, y: 0 })
    expect(layoutBitmapText("i", "en")).toEqual(layoutBitmapText("I", "en"))
  })

  it("adds a row below for a cedilla", () => {
    const layout = layoutBitmapText("ş", "tr")
    expect(layout?.rows).toBe(6)
    expect(layout?.cells).toContainEqual({ x: 1, y: 5 })
  })

  it("draws other accented letters as their base letter", () => {
    expect(layoutBitmapText("é", "en")).toEqual(layoutBitmapText("E", "en"))
  })

  it("keeps room for accents when asked, so rows of text line up", () => {
    const plain = layoutBitmapText("I", "en", { reserve: true })
    expect(plain?.rows).toBe(8)
    expect(plain?.letterTop).toBe(2)
    expect(plain?.cells).toContainEqual({ x: 0, y: 2 })
    expect(layoutBitmapText("Ş", "tr", { reserve: true })?.rows).toBe(8)
  })

  it("is null for text the font can't draw", () => {
    expect(layoutBitmapText("日本", "en")).toBeNull()
    expect(layoutBitmapText("ada 🚀", "en")).toBeNull()
  })

  it("has no blocks for empty text", () => {
    expect(layoutBitmapText("", "en")).toEqual({
      width: 1,
      rows: 5,
      letterTop: 0,
      cells: []
    })
  })
})
