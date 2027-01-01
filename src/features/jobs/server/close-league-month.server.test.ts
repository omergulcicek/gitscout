import { beforeEach, describe, expect, it, vi } from "vitest"

import { closeLeagueMonth } from "@/features/jobs/server/close-league-month.server"
import { getLeagueChampions, getUnrecordedLeagues } from "@/server/league-store.server"
import { findLeague } from "@/server/leagues.server"

vi.mock("@/server/league-store.server", () => ({
  getLeagueChampions: vi.fn(),
  getUnrecordedLeagues: vi.fn()
}))
vi.mock("@/server/leagues.server", () => ({ findLeague: vi.fn() }))

describe("closeLeagueMonth", () => {
  beforeEach(() => vi.clearAllMocks())

  it("waits a day after the month, while points can still change", async () => {
    expect(await closeLeagueMonth(new Date("2027-01-01T23:00:00Z"))).toEqual({
      status: "idle",
      winners: []
    })
    expect(getUnrecordedLeagues).not.toHaveBeenCalled()
  })

  it("records each open league and returns only that month's winners", async () => {
    vi.mocked(getUnrecordedLeagues).mockResolvedValue(["abcdefgh23"])
    vi.mocked(getLeagueChampions).mockResolvedValue([
      { month: "2026-12-01", githubId: 1, login: "ada", points: 90 },
      { month: "2026-12-01", githubId: 2, login: null, points: 90 },
      { month: "2026-11-01", githubId: 3, login: "linus", points: 80 }
    ])

    expect(await closeLeagueMonth(new Date("2027-01-02T04:00:00Z"))).toEqual({
      status: "done",
      winners: ["ada"]
    })
    expect(getUnrecordedLeagues).toHaveBeenCalledWith("2026-12-01")
    expect(findLeague).toHaveBeenCalledWith("abcdefgh23")
  })

  it("reports a failure instead of stopping the run", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    vi.mocked(getUnrecordedLeagues).mockRejectedValue(new Error("down"))
    expect((await closeLeagueMonth(new Date("2027-01-02T04:00:00Z"))).status).toBe("failed")
  })
})
