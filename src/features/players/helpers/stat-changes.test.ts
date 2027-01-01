import { describe, expect, it } from "vitest"

import type { Stat, StatKey } from "@/types/player.types"

import { statChanges } from "@/features/players/helpers/stat-changes"

const before = { act: 80, imp: 70, com: 61, rep: 50, con: 60, exp: 90 }
const now = { ...before, act: 79, com: 66, rep: 52 }
const stats = Object.fromEntries(
  Object.entries(now).map(([key, value]) => [key, { key, value }])
) as unknown as Record<StatKey, Stat>

describe("statChanges", () => {
  it("lists only the stats that moved, biggest rise first and falls last", () => {
    expect(statChanges(stats, before)).toEqual([
      { key: "com", before: 61, now: 66 },
      { key: "rep", before: 50, now: 52 },
      { key: "act", before: 80, now: 79 }
    ])
  })

  it("has nothing to compare with a round that kept no stats", () => {
    expect(statChanges(stats, null)).toEqual([])
  })
})
