import { describe, expect, it } from "vitest"

import { mixHex } from "@/helpers/card/color-mix"

describe("mixHex", () => {
  it("returns the colour at 100% and the base at 0%", () => {
    expect(mixHex("#ff0000", 100, "#0000ff")).toBe("#ff0000")
    expect(mixHex("#ff0000", 0, "#0000ff")).toBe("#0000ff")
  })

  it("mixes each channel by the share", () => {
    expect(mixHex("#ffffff", 50, "#000000")).toBe("#808080")
    expect(mixHex("#ff0000", 25, "#0000ff")).toBe("#4000bf")
  })

  it("keeps two digits for dark channels", () => {
    expect(mixHex("#000000", 50, "#0a0a0a")).toBe("#050505")
  })
})
