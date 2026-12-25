import { describe, expect, it } from "vitest"

import { duelWeeks, WEEK_BLOCKS } from "@/features/duels/helpers/duel-weeks"

const year = (total: number) => Array.from({ length: 52 }, () => total)

describe("duelWeeks", () => {
  it("is null without both years", () => {
    expect(duelWeeks(undefined, year(1))).toBeNull()
    expect(duelWeeks(year(1), [])).toBeNull()
  })

  it("puts both years on one scale and counts the weeks each side leads", () => {
    const data = duelWeeks([...year(25).slice(1), 0], year(100).fill(0, 0, 10))
    expect(data?.ahead).toEqual({ left: 10, right: 42 })
    expect(data?.weeks[20]).toEqual({
      left: WEEK_BLOCKS / 2,
      right: WEEK_BLOCKS,
      winner: "right"
    })
  })

  it("lines a shorter year up with the newest week", () => {
    const data = duelWeeks([5], year(0))
    expect(data?.weeks).toHaveLength(52)
    expect(data?.weeks[51]?.winner).toBe("left")
    expect(data?.ahead).toEqual({ left: 1, right: 0 })
  })
})
