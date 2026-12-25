import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import type { RankedPlayer } from "@/types/player.types"
import { STAT_ORDER } from "@/constants/scoring.constants"
import { leaderboardSearchSchema } from "@/schemas/leaderboard-search.schema"

import { LeaderboardTable } from "@/features/leaderboard/components/LeaderboardTable"
import { renderWithProviders } from "@/test/render"

vi.mock("@/hooks/use-leaderboard-search", () => ({
  useLeaderboardSearch: () => ({ search: leaderboardSearchSchema.parse({}), update: vi.fn() })
}))
vi.mock("@/hooks/use-viewer", () => ({ useViewer: () => ({ data: undefined }) }))

describe("LeaderboardTable headers", () => {
  it("speak the full name of abbreviated columns once", () => {
    render(<LeaderboardTable players={[]} extraColumns={["stars", "trend"]} />)

    expect(screen.getByRole("button", { name: "RATING Rating" })).toBeInTheDocument()
    // The short and full names match, so it isn't read twice.
    expect(screen.getByRole("button", { name: "Stars" })).toBeInTheDocument()
    expect(
      screen.getByRole("columnheader", { name: "Lang Programming language" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("columnheader", { name: "Trend Trend (last 6 months)" })
    ).toBeInTheDocument()
  })

  it("has no change column: the change sits under the rank", () => {
    render(<LeaderboardTable players={[]} />)
    expect(screen.queryByRole("columnheader", { name: /^Change/ })).not.toBeInTheDocument()
  })
})

describe("LeaderboardTable rows", () => {
  it("pass a click anywhere on the row to the name's link, with the keys held", async () => {
    const player = {
      login: "ada",
      name: "Ada Dev",
      avatarUrl: "https://avatars.githubusercontent.com/ada",
      position: "Frontend",
      ovr: 90,
      ovrExact: 90,
      rarity: "icon",
      title: { stat: "exp", rarity: "icon", variant: 1 },
      stats: Object.fromEntries(
        STAT_ORDER.map((key) => [key, { key, value: 90 }])
      ) as RankedPlayer["stats"],
      year: {},
      career: {},
      rank: 1
    } as unknown as RankedPlayer
    renderWithProviders(
      <LeaderboardTable players={[player]} hiddenColumns={["stats", "language"]} />,
      { route: { path: "/{-$lang}/leaderboard" }, initialPath: "/leaderboard" }
    )
    const link = await screen.findByRole("link", { name: /Ada Dev/ })
    const clicked = vi.fn((event: MouseEvent) => event.preventDefault())
    link.addEventListener("click", clicked)

    const user = userEvent.setup()
    await user.keyboard("{Meta>}")
    await user.click(screen.getByText("Frontend"))
    await user.keyboard("{/Meta}")

    expect(clicked).toHaveBeenCalledOnce()
    expect(clicked.mock.calls[0]?.[0].metaKey).toBe(true)
  })
})
