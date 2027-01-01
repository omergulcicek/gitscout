import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { ListPlayer } from "@/types/player.types"
import { CREATOR_CARD_BY_ID } from "@/constants/creator-cards.constants"

import { cardDesignOfYear } from "@/helpers/card/card-design"
import { toFallbackCreatorPlayer } from "@/helpers/card/creator-card"

import { OgPlayerCard } from "@/components/shared/player/OgPlayerCard"
import { OgPlayerCardMedium } from "@/components/shared/player/OgPlayerCardMedium"
import { PlayerCard } from "@/components/shared/player/PlayerCard"
import { PlayerCardMedium } from "@/components/shared/player/PlayerCardMedium"
import { renderWithProviders } from "@/test/render"

const player: ListPlayer = {
  ...toFallbackCreatorPlayer(CREATOR_CARD_BY_ID.torvalds),
  name: "Ömer Gülçiçek",
  login: "omergulcicek",
  rarity: "gold"
}

const skyline = 'figure[data-design="2027"]'

describe("card design", () => {
  it("keeps 2026 in the classic design and later years in the skyline one", () => {
    expect(cardDesignOfYear(2026)).toBe("2026")
    expect(cardDesignOfYear(2027)).toBe("2027")
    expect(cardDesignOfYear(2030)).toBe("2027")
  })

  it("draws a card without a special face as the skyline card", () => {
    const { container } = renderWithProviders(<PlayerCard player={player} />)

    expect(container.querySelector(skyline)).toBeInTheDocument()
    expect(screen.getByText("Ömer Gülçiçek")).toBeInTheDocument()
    expect(screen.getByText("@omergulcicek")).toBeInTheDocument()
  })

  it("draws a 2026 card in the classic design", () => {
    const { container } = renderWithProviders(
      <PlayerCard player={player} design={cardDesignOfYear(2026)} />
    )

    expect(container.querySelector(skyline)).not.toBeInTheDocument()
    expect(container.querySelector(".scout-card-portrait")).toBeInTheDocument()
  })

  it("draws the special faces on the skyline card too, and their 2026 ones in the classic design", () => {
    const faces = (design?: "2026") => (
      <>
        <PlayerCard player={player} occasion="new-year" design={design} />
        <PlayerCard player={player} occasion="galatasaray" design={design} />
        <PlayerCard player={{ ...player, login: "torvalds" }} design={design} />
      </>
    )
    const current = renderWithProviders(faces())
    expect(current.container.querySelectorAll(skyline)).toHaveLength(3)
    expect(screen.getByText("Happy New Year!")).toBeInTheDocument()
    expect(screen.getByAltText("Galatasaray")).toBeInTheDocument()
    expect(screen.getByText("Creator of Linux & Git")).toBeInTheDocument()
    current.unmount()

    const past = renderWithProviders(faces("2026"))
    expect(past.container.querySelectorAll(".scout-card-portrait")).toHaveLength(3)
  })

  it("follows the same choice in the PNG card", () => {
    const current = renderWithProviders(<OgPlayerCard player={player} avatar={null} />)
    expect(current.container.querySelector("svg[viewBox='-10 -10 340 500']")).toBeInTheDocument()
    current.unmount()

    const past = renderWithProviders(<OgPlayerCard player={player} avatar={null} design="2026" />)
    expect(past.container.querySelector("svg[viewBox='-10 -10 340 500']")).not.toBeInTheDocument()
  })

  it("draws the medium card in the same designs", () => {
    const current = renderWithProviders(<PlayerCardMedium player={player} />)
    expect(current.container.querySelector(skyline)).toBeInTheDocument()
    current.unmount()

    const past = renderWithProviders(<PlayerCardMedium player={player} design="2026" />)
    expect(past.container.querySelector(skyline)).not.toBeInTheDocument()
    expect(past.container.querySelector(".scout-card-avatar")).toBeInTheDocument()
    past.unmount()

    const creator = renderWithProviders(
      <PlayerCardMedium player={{ ...player, login: "torvalds" }} />
    )
    expect(
      creator.container.querySelector(`${skyline}[data-creator="torvalds"]`)
    ).toBeInTheDocument()
  })

  it("draws the medium README card in the same designs", () => {
    const drawing = "svg[viewBox^='-5 -5']"
    const current = renderWithProviders(<OgPlayerCardMedium player={player} avatar={null} />)
    expect(current.container.querySelector(drawing)).toBeInTheDocument()
    current.unmount()

    const past = renderWithProviders(
      <OgPlayerCardMedium player={player} avatar={null} design="2026" />
    )
    expect(past.container.querySelector(drawing)).not.toBeInTheDocument()
  })
})
