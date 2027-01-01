import { useQuery } from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import type { ListPlayer, PlayerDetail } from "@/types/player.types"
import type { YearCard } from "@/types/year-card.types"
import { CREATOR_CARD_BY_ID } from "@/constants/creator-cards.constants"

import { toFallbackCreatorPlayer } from "@/helpers/card/creator-card"

import { CardHistoryPage } from "@/features/players/components/CardHistoryPage"
import { renderWithProviders } from "@/test/render"

const card: ListPlayer = {
  ...toFallbackCreatorPlayer(CREATOR_CARD_BY_ID.torvalds),
  name: "The Octocat",
  login: "octocat"
}

const kept = (year: number): YearCard => ({
  year,
  rank: 7,
  capturedAt: `${year + 1}-01-01T12:00:00Z`,
  card
})

vi.mock("@/hooks/use-viewer", () => ({
  useViewer: () => ({ data: { login: "octocat" }, isPending: false })
}))

vi.mock("@/features/players/hooks/use-year-cards", () => ({
  useMyYearCards: () => ({ data: [kept(2027), kept(2026)], isPending: false })
}))

vi.mock("@tanstack/react-query", async (original) => ({
  ...(await original<object>()),
  useQuery: vi.fn()
}))

describe("CardHistoryPage", () => {
  it("draws each kept card in the design its year had", () => {
    vi.useFakeTimers({ now: new Date("2028-02-01T00:00:00Z") })
    const live = { ...card, ranking: { overall: 5 } } as unknown as PlayerDetail
    vi.mocked(useQuery).mockReturnValue({ data: live, isPending: false } as ReturnType<
      typeof useQuery
    >)

    const { container } = renderWithProviders(<CardHistoryPage signIn={null} />)
    vi.useRealTimers()

    const [today, card2027, card2026] = container.querySelectorAll("ol > li")
    expect(today?.querySelector("figure")).toHaveAttribute("data-design", "2027")
    expect(card2027).toHaveTextContent("2027")
    expect(card2027?.querySelector("figure")).toHaveAttribute("data-design", "2027")
    expect(card2026).toHaveTextContent("2026")
    expect(card2026?.querySelector("figure")).not.toHaveAttribute("data-design")
    expect(card2026?.querySelector(".scout-card-portrait")).toBeInTheDocument()
  })
})
