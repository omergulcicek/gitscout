import { beforeEach, describe, expect, it, vi } from "vitest"

import type { PlayerFacts } from "@/types/player.types"
import { REFRESH } from "@/constants/scoring.constants"

import { refreshStalePlayers } from "@/features/jobs/server/refresh-players.server"
import { fetchPlayerFacts } from "@/server/fetch-player-facts.server"
import { fetchLoginById, fetchRateLimit, GithubError } from "@/server/get-github-data.server"
import type * as GithubApi from "@/server/get-github-data.server"
import {
  getStalePlayers,
  postponePlayer,
  renameRefreshedPlayer,
  replacePlayerFacts
} from "@/server/player-write-store.server"

vi.mock("@/server/fetch-player-facts.server", () => ({ fetchPlayerFacts: vi.fn() }))
vi.mock("@/server/get-github-data.server", async (importOriginal) => ({
  ...(await importOriginal<typeof GithubApi>()),
  fetchLoginById: vi.fn(),
  fetchRateLimit: vi.fn()
}))
vi.mock("@/server/player-write-store.server", () => ({
  getStalePlayers: vi.fn(),
  postponePlayer: vi.fn(),
  renameRefreshedPlayer: vi.fn(),
  replacePlayerFacts: vi.fn()
}))

const facts = (login: string, githubId?: number) => ({ login, githubId }) as PlayerFacts
/** Cards due for a refresh, stored before the account id was kept. */
const stale = (logins: string[]) => logins.map((login) => ({ login, githubId: null }))

/** A fake clock that advances as if each card takes `cardMs`. */
function fakeClock(cardMs: number) {
  let now = 0
  vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
    now += cardMs
    return facts(login)
  })
  return () => now
}

describe("refreshStalePlayers", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.mocked(fetchRateLimit).mockResolvedValue({ core: 5000, graphql: 5000 })
  })

  it("haftalık kayıttan önce verilen andan önce yenilenmiş kartları sıraya alır", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue([])
    const before = new Date("2026-12-13T22:00:00Z")

    await refreshStalePlayers(fakeClock(1_000), REFRESH.timeBudgetMs, 1, before)

    expect(getStalePlayers).toHaveBeenCalledWith(REFRESH.maxPerRun, before, before)
  })

  it("counts verified cards stale from the start of the UTC day, the rest after maxAgeDays", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue([])
    const now = Date.parse("2026-12-06T12:00:00Z")
    const day = 24 * 60 * 60_000

    await refreshStalePlayers(() => now)

    expect(getStalePlayers).toHaveBeenCalledWith(
      REFRESH.maxPerRun,
      new Date(now - REFRESH.maxAgeDays * day),
      new Date("2026-12-06T00:00:00Z")
    )
  })

  it("süre yettiği sürece bütün eskimiş kartları yeniler", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a", "b", "c", "d", "e"]))
    const clock = fakeClock(1_000)

    const result = await refreshStalePlayers(clock)

    expect(getStalePlayers).toHaveBeenCalledWith(
      REFRESH.maxPerRun,
      expect.any(Date),
      expect.any(Date)
    )
    expect(result.refreshed).toEqual(["a", "b", "c", "d", "e"])
    expect(result.skipped).toEqual([])
    expect(replacePlayerFacts).toHaveBeenCalledTimes(5)
  })

  it("süre dolunca durur, kalanları sonraki çalışmaya bırakır", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a", "b", "c", "d"]))
    const clock = fakeClock(REFRESH.timeBudgetMs / 2)

    const result = await refreshStalePlayers(clock, REFRESH.timeBudgetMs, 1)

    expect(result.refreshed).toEqual(["a", "b"])
    expect(result.skipped).toEqual(["c", "d"])
    expect(fetchPlayerFacts).toHaveBeenCalledTimes(2)
  })

  it("bulunamayan hesabı erteler, diğer hatalarda sıradakine geçer", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["gone", "broken", "ok"]))
    vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
      if (login === "gone") throw new GithubError("yok", "not-found")
      if (login === "broken") throw new GithubError("502", "request")
      return facts(login)
    })

    const result = await refreshStalePlayers(() => 0)

    expect(postponePlayer).toHaveBeenCalledWith("gone")
    expect(result).toEqual({
      refreshed: ["ok"],
      renamed: [],
      postponed: ["gone"],
      failed: ["broken"],
      skipped: [],
      reserved: false
    })
  })

  it("GitHub kotası bitince çalışmayı bitirir", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a", "b", "c"]))
    vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
      if (login === "b") throw new GithubError("limit", "rate-limit")
      return facts(login)
    })

    const result = await refreshStalePlayers(() => 0, REFRESH.timeBudgetMs, 1)

    expect(result).toEqual({
      refreshed: ["a"],
      renamed: [],
      postponed: [],
      failed: ["b"],
      skipped: ["c"],
      reserved: false
    })
    expect(fetchPlayerFacts).toHaveBeenCalledTimes(2)
  })

  it("stops before the visitors' share of the GitHub limit is touched", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a", "b", "c"]))
    vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => facts(login))
    vi.mocked(fetchRateLimit)
      .mockResolvedValueOnce({ core: 1600, graphql: 4000 })
      .mockResolvedValueOnce({ core: REFRESH.reserve.core, graphql: 4000 })

    const result = await refreshStalePlayers(() => 0)

    expect(result).toEqual({
      refreshed: ["a"],
      renamed: [],
      postponed: [],
      failed: [],
      skipped: ["b", "c"],
      reserved: true
    })
  })

  it("also keeps the GraphQL reserve", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a"]))
    vi.mocked(fetchRateLimit).mockResolvedValue({ core: 4000, graphql: 1000 })

    const result = await refreshStalePlayers(() => 0)

    expect(result.reserved).toBe(true)
    expect(fetchPlayerFacts).not.toHaveBeenCalled()
  })

  it("refreshes several cards at once and still covers the whole queue", async () => {
    vi.mocked(getStalePlayers).mockResolvedValue(stale(["a", "b", "c", "d", "e"]))
    let running = 0
    let peak = 0
    vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
      running += 1
      peak = Math.max(peak, running)
      await new Promise((resolve) => setTimeout(resolve, 5))
      running -= 1
      return facts(login)
    })

    const result = await refreshStalePlayers(() => 0, REFRESH.timeBudgetMs, 3)

    expect(peak).toBe(3)
    expect([...result.refreshed].sort()).toEqual(["a", "b", "c", "d", "e"])
    expect(replacePlayerFacts).toHaveBeenCalledTimes(5)
  })

  describe("a card whose account changed its username", () => {
    const gone = () => new GithubError("gone", "not-found")

    beforeEach(() => {
      vi.mocked(getStalePlayers).mockResolvedValue([{ login: "old", githubId: 7 }])
      vi.mocked(renameRefreshedPlayer).mockResolvedValue("renamed")
    })

    it("moves to the new name and keeps the old one leading to it", async () => {
      vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
        if (login === "old") throw gone()
        return facts("New", 7)
      })
      vi.mocked(fetchLoginById).mockResolvedValue("New")

      const result = await refreshStalePlayers(() => 0)

      expect(fetchLoginById).toHaveBeenCalledWith(7)
      expect(renameRefreshedPlayer).toHaveBeenCalledWith(
        expect.objectContaining({ login: "New", facts: facts("New", 7) }),
        { keepOld: true }
      )
      expect(result.refreshed).toEqual(["new"])
      expect(result.renamed).toEqual([{ from: "old", to: "new" }])
      expect(postponePlayer).not.toHaveBeenCalled()
    })

    it("never takes the data of whoever holds the old name now", async () => {
      vi.mocked(fetchPlayerFacts).mockImplementation(async (login) =>
        login === "old" ? facts("old", 99) : facts("new", 7)
      )
      vi.mocked(fetchLoginById).mockResolvedValue("new")

      await refreshStalePlayers(() => 0)

      expect(replacePlayerFacts).not.toHaveBeenCalled()
      expect(renameRefreshedPlayer).toHaveBeenCalledWith(
        expect.objectContaining({ login: "new" }),
        { keepOld: false }
      )
    })

    it("stays where it is when the account is gone", async () => {
      vi.mocked(fetchPlayerFacts).mockRejectedValue(gone())
      vi.mocked(fetchLoginById).mockResolvedValue(null)

      const result = await refreshStalePlayers(() => 0)

      expect(postponePlayer).toHaveBeenCalledWith("old")
      expect(result.postponed).toEqual(["old"])
      expect(renameRefreshedPlayer).not.toHaveBeenCalled()
    })

    it("is postponed while another card still holds the new name", async () => {
      vi.mocked(fetchPlayerFacts).mockImplementation(async (login) => {
        if (login === "old") throw gone()
        return facts("new", 7)
      })
      vi.mocked(fetchLoginById).mockResolvedValue("new")
      vi.mocked(renameRefreshedPlayer).mockResolvedValue("taken")

      expect((await refreshStalePlayers(() => 0)).postponed).toEqual(["old"])
    })
  })
})
