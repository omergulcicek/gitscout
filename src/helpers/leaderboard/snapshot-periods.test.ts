import { describe, expect, it } from "vitest"

import { monthlyRounds, snapshotPeriods } from "@/helpers/leaderboard/snapshot-periods"

const round = (day: string, scoreVersion: number) => ({ takenAt: new Date(day), scoreVersion })
const rules = { sameSince: 7, dayOfMonth: 1 }

describe("monthlyRounds", () => {
  it("skips the extra snapshot of a version that kept the ratings", () => {
    const first = round("2026-12-04", 7)
    expect(monthlyRounds([round("2026-12-22", 8), first], rules)).toEqual([first])
  })

  it("keeps a scheduled snapshot that is the first of a new version", () => {
    const rounds = [round("2027-01-01", 8), round("2026-12-04", 7)]
    expect(monthlyRounds(rounds, rules)).toEqual(rounds)
  })

  it("starts over when the ratings themselves changed", () => {
    const rounds = [round("2026-12-22", 9), round("2026-12-04", 8)]
    expect(monthlyRounds(rounds, { ...rules, sameSince: 9 })).toEqual(rounds)
    expect(snapshotPeriods(rounds, 9)).toEqual([])
  })
})

describe("the first month", () => {
  it("runs from the very first snapshot, over the weekly ones, to the 1st", () => {
    const first = round("2026-11-27", 7)
    const early = [round("2026-12-22", 8), round("2026-12-04", 7), first]
    expect(monthlyRounds(early, rules)).toEqual([first])
    expect(snapshotPeriods(monthlyRounds([round("2027-01-01", 8), ...early], rules), 7)).toEqual([
      { takenAt: new Date("2027-01-01"), previousAt: new Date("2026-11-27") }
    ])
  })
})

describe("snapshotPeriods", () => {
  it("covers the whole month across an extra snapshot", () => {
    const rounds = monthlyRounds(
      [round("2027-01-01", 8), round("2026-12-22", 8), round("2026-12-04", 7)],
      rules
    )
    expect(snapshotPeriods(rounds, 7)).toEqual([
      { takenAt: new Date("2027-01-01"), previousAt: new Date("2026-12-04") }
    ])
  })
})
