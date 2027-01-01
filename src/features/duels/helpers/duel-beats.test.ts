import { describe, expect, it } from "vitest"

import type { Duel } from "@/helpers/duel"

import {
  duelBeats,
  MARGIN_BLOCKS,
  marginBlocks,
  mascotStep
} from "@/features/duels/helpers/duel-beats"

const round = (left: number, right: number): Duel["rounds"][number] => ({
  key: "act",
  left,
  right,
  winner: left === right ? null : left > right ? "left" : "right"
})

describe("duelBeats", () => {
  const rounds = [round(90, 80), round(70, 75), round(60, 60)]

  it("has one beat per round", () => {
    expect(duelBeats({ rounds, winner: "left", decidedBy: "rounds" })).toEqual([
      "left",
      "right",
      null
    ])
  })

  it("adds extra time when the overall rating decides, but not for a draw", () => {
    expect(duelBeats({ rounds, winner: "right", decidedBy: "ovr" })).toHaveLength(4)
    expect(duelBeats({ rounds, winner: "right", decidedBy: "ovr" }).at(-1)).toBe("right")
    expect(duelBeats({ rounds, winner: null, decidedBy: "draw" })).toHaveLength(3)
  })
})

describe("mascotStep", () => {
  it("moves one step per taken beat and stays on level ones", () => {
    expect(mascotStep([])).toBe(0)
    expect(mascotStep(["left", "left", null, "right"])).toBe(-1)
    expect(mascotStep(["right", "right"])).toBe(2)
  })
})

describe("marginBlocks", () => {
  it("fills nothing for a level round and at least one block for a narrow one", () => {
    const rounds = [round(80, 80), round(81, 80)]
    expect(rounds.map((item) => marginBlocks(item, rounds))).toEqual([0, 1])
  })

  it("fills the lane for the widest margin and scales the rest to it", () => {
    const rounds = [round(90, 20), round(20, 55)]
    expect(rounds.map((item) => marginBlocks(item, rounds))).toEqual([
      MARGIN_BLOCKS,
      Math.round(MARGIN_BLOCKS / 2)
    ])
  })
})
