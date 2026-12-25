import { describe, expect, it } from "vitest"

import { FRIEND_LEAGUE_HUES } from "@/constants/league.constants"

import { CREST_SIDE, LEAGUE_CRESTS } from "@/features/leagues/constants/league-crests.constants"
import { leagueCrest, leagueHue } from "@/features/leagues/helpers/league-hue"

describe("leagueHue", () => {
  it("gives a league the same hue every time", () => {
    expect(leagueHue("3f9a0c2b7e1d")).toBe(leagueHue("3f9a0c2b7e1d"))
  })

  it("picks only from the palette", () => {
    for (const key of ["a", "3f9a0c2b7e1d", "ffffffffffff", ""]) {
      expect(FRIEND_LEAGUE_HUES).toContain(leagueHue(key))
    }
  })

  it("spreads different keys over several hues", () => {
    const keys = Array.from({ length: 48 }, (_, index) => index.toString(16).padStart(12, "0"))
    expect(new Set(keys.map(leagueHue)).size).toBeGreaterThan(6)
  })
})

describe("leagueCrest", () => {
  const keys = Array.from({ length: 200 }, (_, index) => `league-${index}`)

  it("gives a league the same drawing every time and spreads leagues over all of them", () => {
    expect(leagueCrest("3f9a0c2b7e1d")).toBe(leagueCrest("3f9a0c2b7e1d"))
    expect(new Set(keys.map(leagueCrest)).size).toBe(LEAGUE_CRESTS.length)
  })

  it("keeps every drawing on the same square grid", () => {
    for (const drawing of LEAGUE_CRESTS) {
      expect(drawing).toHaveLength(CREST_SIDE)
      for (const row of drawing) expect(row).toMatch(new RegExp(`^[.#]{${CREST_SIDE}}$`))
    }
  })
})
