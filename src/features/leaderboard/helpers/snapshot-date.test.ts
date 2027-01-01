import { describe, expect, it } from "vitest"

import { periodEndDate, snapshotDate } from "@/features/leaderboard/helpers/snapshot-date"

describe("snapshotDate", () => {
  it("writes the day and the month in the page's language", () => {
    expect(snapshotDate("2026-12-14T00:00:00Z", "en")).toBe("December 14")
    expect(snapshotDate("2026-12-14T00:00:00Z", "tr")).toBe("14 Aralık")
  })

  it("adds the weekday when asked", () => {
    expect(snapshotDate("2026-12-14T00:00:00Z", "en", true)).toBe("Monday, December 14")
    expect(snapshotDate("2026-12-14T00:00:00Z", "tr", true)).toBe("14 Aralık Pazartesi")
  })

  it("reads the date in UTC, whatever the machine's time zone", () => {
    expect(snapshotDate("2026-12-14T23:30:00Z", "en")).toBe("December 14")
    expect(snapshotDate("2026-12-14T00:30:00Z", "en")).toBe("December 14")
  })
})

describe("periodEndDate", () => {
  it("is the day before the snapshot", () => {
    expect(periodEndDate("2026-12-14T00:00:00.000Z")).toBe("2026-12-13T00:00:00.000Z")
  })

  it("closes on the last day of the previous month and year", () => {
    expect(periodEndDate("2026-03-01T00:00:00.000Z")).toBe("2026-02-28T00:00:00.000Z")
    expect(periodEndDate("2027-01-01T00:00:00.000Z")).toBe("2026-12-31T00:00:00.000Z")
  })
})
