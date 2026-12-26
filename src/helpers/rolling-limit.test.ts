import { describe, expect, it } from "vitest"

import { createRollingLimit } from "@/helpers/rolling-limit"

describe("createRollingLimit", () => {
  it("refuses past the limit and frees a use once it leaves the window", () => {
    let now = 0
    const limit = createRollingLimit({ max: 2, windowMs: 100, clock: () => now })

    expect(limit.take()).toBe(true)
    now = 60
    expect(limit.take()).toBe(true)
    expect(limit.take()).toBe(false)
    now = 100
    expect(limit.take()).toBe(true)
    expect(limit.take()).toBe(false)
  })
})
