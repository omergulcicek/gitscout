import { describe, expect, it } from "vitest"

import type { PlayerRanking } from "@/types/player.types"

import { playerDescription } from "@/helpers/player-description"

const RANKING: PlayerRanking = {
  overall: 1,
  total: 1,
  inPosition: 1,
  positionTotal: 1,
  inCountry: { country: "TR", rank: 1, total: 1 },
  inLanguage: { language: "TypeScript", rank: 1, total: 1 }
}

describe("playerDescription", () => {
  it("opens with the role, country and main language", () => {
    const text = playerDescription({
      name: "Ada",
      ovr: 81,
      position: "Frontend",
      ranking: RANKING
    })
    expect(text).toMatch(/^Frontend developer · Türkiye · TypeScript\. Ada is rated 81 /)
  })

  it("leaves out what is unknown and keeps other roles as they are", () => {
    const text = playerDescription({
      name: "Ada",
      ovr: 40,
      position: "Game Dev",
      ranking: { ...RANKING, inCountry: null, inLanguage: null }
    })
    expect(text).toMatch(/^Game Dev\. Ada is rated 40 /)
  })
})
