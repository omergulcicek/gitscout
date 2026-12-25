import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { CardFaceField } from "@/features/accounts/components/CardFaceField"
import { renderWithProviders } from "@/test/render"

describe("CardFaceField", () => {
  it("lets anyone go back to the 2026 card", async () => {
    const onChange = vi.fn()
    renderWithProviders(
      <CardFaceField
        value={null}
        onChange={onChange}
        team={null}
        githubStar={false}
        disabled={false}
      />
    )

    await userEvent.click(screen.getByRole("radio", { name: /2026/ }))
    expect(onChange).toHaveBeenCalledWith("card-2026")
  })
})
