import { describe, expect, it } from "vitest"

import type { SeasonStorySlide } from "@/helpers/season/season-story"

import {
  careerTitle,
  dayMonth,
  fieldPlaceText,
  languageLeadText,
  monthShort
} from "@/features/recaps/helpers/season-story-text"

type CareerSlide = Extract<SeasonStorySlide, { kind: "career" }>

const career: CareerSlide = {
  kind: "career",
  years: [],
  growth: null,
  record: false,
  nth: 8,
  total: 3880
}

describe("dayMonth", () => {
  it("writes the day and the month of a date", () => {
    expect(dayMonth("2026-12-14")).toBe("December 14")
  })

  it("reads the date in UTC, so the first of a month stays in that month", () => {
    expect(dayMonth("2026-03-01")).toBe("March 1")
  })
})

describe("monthShort", () => {
  it("is the month's three-letter name, counted from January as 0", () => {
    expect(monthShort(0, 2026)).toBe("Jan")
    expect(monthShort(8, 2026)).toBe("Sep")
    expect(monthShort(11, 2026)).toBe("Dec")
  })
})

describe("fieldPlaceText", () => {
  it("counts the field on Gitscout when there is no country", () => {
    expect(fieldPlaceText({ total: 1234, country: null, position: "Frontend" })).toBe(
      "among 1,234 Frontend developers on Gitscout"
    )
  })

  it("counts the field in the country when there is one", () => {
    expect(fieldPlaceText({ total: 45, country: "DE", position: "Backend" })).toBe(
      "among 45 Backend developers in Germany"
    )
  })
})

describe("languageLeadText", () => {
  it("names the language after the count, on Gitscout", () => {
    expect(languageLeadText({ name: "C", total: 45, country: null })).toBe(
      "among the 45 developers on Gitscout who write C"
    )
  })

  it("names the country when there is one", () => {
    expect(languageLeadText({ name: "Go", total: 1200, country: "DE" })).toBe(
      "among the 1,200 developers in Germany who write Go"
    )
  })
})

describe("careerTitle", () => {
  it("leads with a record year, in the owner's or a visitor's voice", () => {
    expect(careerTitle({ ...career, record: true }, true)).toBe("Your best year\non GitHub *yet.*")
    expect(careerTitle({ ...career, record: true }, false)).toBe(
      "Their best year\non GitHub *yet.*"
    )
  })

  it("puts a record ahead of growth", () => {
    expect(careerTitle({ ...career, record: true, growth: 42 }, true)).toBe(
      "Your best year\non GitHub *yet.*"
    )
  })

  it("shows growth when the year beat the last one", () => {
    expect(careerTitle({ ...career, growth: 42 }, true)).toBe("*42% more*\nthan last year.")
  })

  it("falls back to the year on GitHub without growth to show", () => {
    expect(careerTitle(career, true)).toBe("Year *8*\non GitHub.")
    expect(careerTitle({ ...career, growth: 0 }, true)).toBe("Year *8*\non GitHub.")
    expect(careerTitle({ ...career, growth: -12 }, true)).toBe("Year *8*\non GitHub.")
  })
})
