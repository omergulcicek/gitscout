import { describe, expect, it } from "vitest"

import { retiredBadgeTarget } from "@/features/og/helpers/retired-badge"

const target = (query: string) => retiredBadgeTarget("octocat", new URLSearchParams(query))

describe("retiredBadgeTarget", () => {
  it("sends the pixel art and LEGO badges to the full card and keeps the language", () => {
    expect(target("type=pixel")).toBe("/badge/octocat.png?size=full")
    expect(target("type=lego&lang=tr")).toBe("/badge/octocat.png?size=full&lang=tr")
  })

  it("leaves the strip and the code badge alone", () => {
    expect(target("")).toBeNull()
    expect(target("lang=tr")).toBeNull()
    expect(target("type=code")).toBeNull()
  })
})
