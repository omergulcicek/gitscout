import { describe, expect, it } from "vitest"

import {
  capitalize,
  monthName,
  recapTitleLines,
  summaryValue,
  weekdayName
} from "@/helpers/season/season-summary-text"

describe("monthName", () => {
  it("counts months from January as 0", () => {
    expect(monthName(0, 2026)).toBe("January")
    expect(monthName(11, 2026)).toBe("December")
  })
})

describe("weekdayName", () => {
  it("counts weekdays from Monday as 0", () => {
    expect(weekdayName(0, "long")).toBe("Monday")
    expect(weekdayName(6, "long")).toBe("Sunday")
    expect(weekdayName(2, "short")).toBe("Wed")
  })
})

describe("recapTitleLines", () => {
  it("keeps a short name and the year on one line", () => {
    expect(recapTitleLines("Ada", 2026)).toEqual(["Ada · 2026 recap"])
  })

  it("fits up to 32 characters on one line", () => {
    const name = "a".repeat(19)
    expect(recapTitleLines(name, 2026)).toEqual([`${name} · 2026 recap`])
  })

  it("puts a longer name and the year on lines of their own", () => {
    const name = "a".repeat(20)
    expect(recapTitleLines(name, 2026)).toEqual([name, "2026 recap"])
  })
})

describe("capitalize", () => {
  it("raises only the first letter", () => {
    expect(capitalize("ocak ayı")).toBe("Ocak ayı")
    expect(capitalize("")).toBe("")
  })
})

describe("summaryValue", () => {
  it("groups the digits of counts and ranks", () => {
    expect(summaryValue({ kind: "contributions", value: 1234, weeks: [] }, 2026)).toBe("1,234")
    expect(
      summaryValue({ kind: "place", rank: 1412, position: "Backend", country: null }, 2026)
    ).toBe("#1,412")
  })

  it("writes the streak in days", () => {
    expect(summaryValue({ kind: "streak", value: 14 }, 2026)).toBe("14 days")
  })

  it("names the month and the weekday", () => {
    expect(summaryValue({ kind: "month", month: 2 }, 2026)).toBe("March")
    expect(summaryValue({ kind: "weekday", day: 4 }, 2026)).toBe("Friday")
  })

  it("joins languages and repos with a middle dot", () => {
    expect(summaryValue({ kind: "languages", names: ["TypeScript", "Go"] }, 2026)).toBe(
      "TypeScript · Go"
    )
    expect(summaryValue({ kind: "repos", names: ["engine"] }, 2026)).toBe("engine")
  })
})
