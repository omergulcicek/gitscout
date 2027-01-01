import { beforeEach, describe, expect, it, vi } from "vitest"

import type { PlayerFacts, ScoredPlayer } from "@/types/player.types"

import { createPlayer } from "@/server/add-player.server"
import { purgePlayerPages } from "@/server/cdn-cache.server"
import { fetchPlayerFacts } from "@/server/fetch-player-facts.server"
import { GithubError, isLoginInUse } from "@/server/get-github-data.server"
import { getRenamedLogin, getScoredPlayer } from "@/server/player-store.server"
import { getLoginByGithubId, insertPlayer } from "@/server/player-write-store.server"

vi.mock("@/env.server", () => ({ serverEnv: {}, usesSampleData: false }))
vi.mock("@/server/bot-id.server", () => ({ requestIsBot: vi.fn() }))
vi.mock("@/server/cdn-cache.server", () => ({ purgePlayerPages: vi.fn() }))
vi.mock("@/server/fetch-player-facts.server", () => ({ fetchPlayerFacts: vi.fn() }))
vi.mock("@/server/get-github-data.server", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isLoginInUse: vi.fn()
}))
vi.mock("@/server/list-cache.server", () => ({
  cachedList: vi.fn(async () => ({ players: [] })),
  markListStale: vi.fn()
}))
vi.mock("@/server/player-activity-store.server", () => ({
  countRecentPlayers: vi.fn(async () => 0)
}))
vi.mock("@/server/player-store.server", () => ({
  getRenamedLogin: vi.fn(async () => null),
  getScoredPlayer: vi.fn(async () => null)
}))
vi.mock("@/server/player-write-store.server", () => ({
  getLoginByGithubId: vi.fn(async () => null),
  insertPlayer: vi.fn(async ({ login }: { login: string }) => ({ login })),
  takeLookup: vi.fn(async () => true)
}))
vi.mock("@/server/profile-cache.server", () => ({ cachedProfile: vi.fn() }))

const add = (login: string) => createPlayer(login, "bucket", Promise.resolve(false))

describe("createPlayer", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(fetchPlayerFacts).mockImplementation(
      async (login) => ({ login, githubId: 7 }) as PlayerFacts
    )
  })

  it("adds an account without a card", async () => {
    expect((await add("Brand-New")).login).toBe("Brand-New")
    expect(insertPlayer).toHaveBeenCalledWith(expect.objectContaining({ login: "Brand-New" }), {
      keepOld: false
    })
    expect(isLoginInUse).not.toHaveBeenCalled()
  })

  it("moves the card an account has under an older name, whose links then lead here", async () => {
    vi.mocked(getLoginByGithubId).mockResolvedValueOnce("before")
    vi.mocked(isLoginInUse).mockResolvedValueOnce(false)

    await add("after")

    expect(insertPlayer).toHaveBeenCalledWith(expect.anything(), { keepOld: true })
    expect(purgePlayerPages).toHaveBeenCalledWith(["after", "before"], "delete")
  })

  it("drops the older name when someone else has it now", async () => {
    vi.mocked(getLoginByGithubId).mockResolvedValueOnce("taken-over")
    vi.mocked(isLoginInUse).mockResolvedValueOnce(true)

    await add("moved-on")

    expect(insertPlayer).toHaveBeenCalledWith(expect.anything(), { keepOld: false })
  })

  it("opens the card of a name that is gone from GitHub but was renamed here", async () => {
    vi.mocked(fetchPlayerFacts).mockRejectedValue(new GithubError("gone", "not-found"))
    vi.mocked(getRenamedLogin).mockResolvedValueOnce("current")
    vi.mocked(getScoredPlayer)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ login: "current" } as ScoredPlayer)

    expect((await add("long-gone")).login).toBe("current")
    expect(insertPlayer).not.toHaveBeenCalled()
  })

  it("still reports a name nobody ever had", async () => {
    vi.mocked(fetchPlayerFacts).mockRejectedValue(new GithubError("gone", "not-found"))

    await expect(add("nobody-at-all")).rejects.toThrow("github:not-found")
  })
})
