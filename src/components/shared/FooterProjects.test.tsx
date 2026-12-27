import { screen } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

import { FooterProjects } from "@/components/shared/FooterProjects"
import * as runtime from "@/paraglide/runtime.js"
import { renderWithProviders } from "@/test/render"

vi.mock("@/paraglide/runtime.js", { spy: true })

afterEach(() => {
  vi.mocked(runtime.getLocale).mockReset()
})

function hrefs() {
  return screen.getAllByRole("link").map((link) => link.getAttribute("href"))
}

it("shows three projects in Turkish", () => {
  vi.mocked(runtime.getLocale).mockReturnValue("tr")
  renderWithProviders(<FooterProjects />)

  expect(hrefs()).toEqual([
    "https://virastack.com/tr",
    "https://portre.io/tr",
    "https://takvim.omergulcicek.com"
  ])
})

it("leaves Takvim, which is only in Turkish, out of the English page", () => {
  vi.mocked(runtime.getLocale).mockReturnValue("en")
  renderWithProviders(<FooterProjects />)

  expect(hrefs()).toEqual(["https://virastack.com", "https://portre.io"])
})
