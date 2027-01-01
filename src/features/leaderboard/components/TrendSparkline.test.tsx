import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { TrendSparkline } from "@/features/leaderboard/components/TrendSparkline"

const strokeOf = (container: HTMLElement) =>
  container.querySelector("path[stroke]")?.getAttribute("stroke")

describe("TrendSparkline", () => {
  it("draws the line in the card's colour", () => {
    const { container } = render(<TrendSparkline weeks={[1, 5, 3]} rarity="gold" />)
    expect(strokeOf(container)).toBe(SKYLINE_COLORS.gold.ground)
  })

  it("uses the light edge for the dark Icon card", () => {
    const { container } = render(<TrendSparkline weeks={[1, 5, 3]} rarity="icon" />)
    expect(strokeOf(container)).toBe(SKYLINE_COLORS.icon.edge)
  })

  it("draws a flat line for a player without contributions", () => {
    const { container } = render(<TrendSparkline weeks={[0, 0]} rarity="silver" />)
    expect(screen.getByRole("img")).toBeInTheDocument()
    expect(container.querySelectorAll("path")).toHaveLength(1)
  })
})
