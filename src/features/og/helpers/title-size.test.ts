import { describe, expect, it } from "vitest"

import { titleSize } from "@/features/og/helpers/title-size"

describe("titleSize", () => {
  it("keeps a short title at full size", () => {
    expect(titleSize("Kazanan: Ada Lovelace")).toBe(64)
  })

  it("steps a long title down so it stays on one line", () => {
    const long = titleSize("Birleşik Arap Emirlikleri · En iyi GitHub geliştiricileri")
    expect(long).toBeLessThan(48)
    expect(titleSize("W".repeat(40))).toBeLessThan(long)
  })
})
