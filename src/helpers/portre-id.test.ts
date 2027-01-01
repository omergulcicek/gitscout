import { describe, expect, it } from "vitest"

import { readPortreId } from "@/helpers/portre-id"

const ID = "a0121142707755000230"

describe("readPortreId", () => {
  it.each([
    ["the ID itself", ` ${ID} `],
    ["the portrait's address", `https://portre.io/tr?p=${ID}`],
    ["the React code", `<Portre id="${ID}" />`],
    ["the HTML code", `<portre-avatar code="${ID}"></portre-avatar>`]
  ])("reads %s", (_, text) => {
    expect(readPortreId(text)).toBe(ID)
  })

  it("keeps the name of a ready-made portrait and an empty text", () => {
    expect(readPortreId("Einstein")).toBe("einstein")
    expect(readPortreId("  ")).toBe("")
  })
})
