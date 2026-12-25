import { describe, expect, it } from "vitest"

import type { Position } from "@/types/player.types"
import { SKYLINE_BLEED } from "@/constants/skyline-card.constants"

import { encodeSkyline, fittedSkyline, skylineArt, skylineOf } from "@/helpers/card/skyline"

const year = {
  commits: 0,
  prs: 0,
  reviews: 0,
  issues: 0,
  activeDays: 0,
  longestStreak: 0
}

describe("encodeSkyline", () => {
  it("writes one digit a week, from empty to the tallest", () => {
    expect(encodeSkyline([0, 1, 60, 240, 960])).toBe("0148f")
  })

  it("keeps a quiet year low", () => {
    expect(encodeSkyline([3, 0, 15])).toBe("204")
  })

  it("is empty without weeks", () => {
    expect(encodeSkyline([])).toBe("")
  })
})

describe("skylineOf", () => {
  it("prefers the full card's weeks over the list's digits, which can be older", () => {
    expect(skylineOf({ skyline: "00f", year: { ...year, weeklyTotals: [240] } })).toBe("f")
    expect(skylineOf({ skyline: "00f", year })).toBe("00f")
    expect(skylineOf({ year })).toBe("")
  })
})

describe("skylineArt", () => {
  const mascotBox = (path: string) => {
    const cells = [...path.matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)]
    const xs = cells.map((cell) => Number(cell[1]))
    const ys = cells.map((cell) => Number(cell[2]))
    return { left: Math.min(...xs), right: Math.max(...xs) + 4, bottom: Math.max(...ys) + 4 }
  }

  it("puts a short history at the right end", () => {
    expect(skylineArt("f")).toEqual(skylineArt("f".padStart(52, "0")))
  })

  it("keeps the mascot on the card wherever the busiest week is", () => {
    for (const skyline of ["f".padEnd(52, "0"), "f".padStart(52, "0"), "", "f".repeat(52)]) {
      const { left, right } = mascotBox(skylineArt(skyline).halo + skylineArt(skyline).mascot)
      expect(left).toBeGreaterThanOrEqual(-SKYLINE_BLEED)
      expect(right).toBeLessThanOrEqual(320 + SKYLINE_BLEED)
    }
  })

  it("stands the mascot on top of the busiest week, also at the card's sides", () => {
    for (let week = 0; week < 52; week += 1) {
      const skyline = `${"1".repeat(week)}f${"1".repeat(51 - week)}`
      expect(mascotBox(skylineArt(skyline).mascot).bottom).toBe(216)
    }
  })

  it.each(["full", "medium"] as const)("steps the %s plate out to the role", (size) => {
    const plate = (position: Position) => fittedSkyline(size, position, false).plate
    expect(plate("Frontend").far).toBeGreaterThan(plate("Frontend").head)
    expect(plate("Full Stack").far).toBeGreaterThanOrEqual(plate("Frontend").far)
    // The digits are wider than the shortest role, so its plate needs no second tier.
    expect(plate("Data").far).toBe(plate("Data").head)
  })

  it.each(["full", "medium"] as const)("hangs a tier for the flag under the %s plate", (size) => {
    const plain = fittedSkyline(size, "Frontend", false)
    const flagged = fittedSkyline(size, "Frontend", true)
    expect(plain.plate.flag).toBeUndefined()
    expect(flagged.plate.flag?.low).toBeGreaterThan(flagged.plate.low)
    // The narrow tier covers less of the photo than the role's.
    expect(flagged.plate.flag?.far).toBeLessThan(flagged.plate.far)
    expect(skylineArt("", flagged).ground).not.toBe(skylineArt("", plain).ground)
  })

  it("keeps everything inside the bleed that pictures leave around the card", () => {
    const { ground, folds } = skylineArt("f".repeat(52))
    const starts = [...(ground + folds).matchAll(/M(-?[\d.]+) (-?[\d.]+)h?(-?[\d.]+)?/g)]
    for (const [, x, y] of starts) {
      expect(Number(x)).toBeGreaterThanOrEqual(-SKYLINE_BLEED)
      expect(Number(y)).toBeGreaterThanOrEqual(-SKYLINE_BLEED)
      expect(Number(x)).toBeLessThanOrEqual(320 + SKYLINE_BLEED)
    }
  })

  it("stands the mascot on the ground in an empty year", () => {
    expect(mascotBox(skylineArt("").mascot).bottom).toBe(308)
  })

  it("draws unreadable digits as empty weeks", () => {
    expect(skylineArt("zz").ground).toBe(skylineArt("00").ground)
  })
})
