import { describe, expect, it } from "vitest"

import type { ListPlayer } from "@/types/player.types"

import { companyPlace } from "@/features/leagues/helpers/company-place"

const league = { members: [{ login: "Ada", player: {} as ListPlayer }] }

describe("companyPlace", () => {
  it("lets only a verified member race, whatever the letter case of their login", () => {
    expect(companyPlace(league, { login: "ada", eligible: true })).toBe("racing")
    expect(companyPlace(league, { login: "ada", eligible: false })).toBe("listed")
  })

  it("keeps everyone else outside, verified or not", () => {
    expect(companyPlace(league, { login: "linus", eligible: true })).toBe("outside")
  })
})
