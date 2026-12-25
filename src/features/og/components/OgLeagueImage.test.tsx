import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { League, LeagueMember } from "@/types/league.types"
import { STAT_ORDER } from "@/constants/scoring.constants"

import { OgLeagueImage } from "@/features/og/components/OgLeagueImage"
import * as m from "@/paraglide/messages.js"

function member(index: number, points: number | null): LeagueMember {
  return {
    login: `dev${index}`,
    player: {
      login: `dev${index}`,
      name: `Dev ${index}`,
      rarity: "gold",
      ovr: 80,
      position: "Frontend",
      title: { stat: "act", rarity: "gold", variant: 0 },
      year: {},
      stats: Object.fromEntries(STAT_ORDER.map((key) => [key, { value: 70 }]))
    },
    points,
    rank: index
  } as unknown as LeagueMember
}

function league(count: number, full = false): League {
  return {
    code: "abcdefghjk",
    boardKey: "3f9a0c2b7e1d",
    name: "Friends",
    ownerLogin: "dev1",
    successor: null,
    month: "2026-12-01",
    daysLeft: 28,
    full,
    members: Array.from({ length: count }, (_, index) => member(index + 1, 100 - index)),
    champions: [],
    pastChampions: []
  }
}

const avatars = (count: number) => Array.from({ length: count }, () => null)

describe("OgLeagueImage", () => {
  it("shows the top five by name and counts everyone in the lead", () => {
    render(<OgLeagueImage league={league(8)} avatars={avatars(8)} />)
    expect(screen.getByText("Dev 5")).toBeInTheDocument()
    expect(screen.queryByText("Dev 6")).not.toBeInTheDocument()
    expect(screen.getByText("Friends")).toBeInTheDocument()
    expect(screen.getByText(m.league_members({ count: 8 }), { exact: false })).toBeInTheDocument()
  })

  it("offers the free seat as a table row while the table has room", () => {
    render(<OgLeagueImage league={league(3)} avatars={avatars(3)} />)
    expect(screen.getByText(m.league_empty_seat())).toBeInTheDocument()
  })

  it("draws no free seat once the table or the league is full", () => {
    const { unmount } = render(<OgLeagueImage league={league(8)} avatars={avatars(8)} />)
    expect(screen.queryByText(m.league_empty_seat())).not.toBeInTheDocument()
    unmount()
    render(<OgLeagueImage league={league(3, true)} avatars={avatars(3)} />)
    expect(screen.queryByText(m.league_empty_seat())).not.toBeInTheDocument()
  })

  it("draws no crown or points before anyone has scored", () => {
    const empty = { ...league(2), members: [member(1, null), member(2, null)] }
    render(<OgLeagueImage league={empty} avatars={avatars(2)} />)
    expect(screen.getAllByText("—")).toHaveLength(2)
  })
})
