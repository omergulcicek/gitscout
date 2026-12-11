import { afterEach, describe, expect, it, vi } from "vitest"

import { hasSeenLookupNudge, rememberLookupNudge } from "@/helpers/lookup-nudge"

describe("lookup nudge", () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("offers once per card, whatever the login's case", () => {
    expect(hasSeenLookupNudge("Octocat")).toBe(false)
    rememberLookupNudge("octocat")
    expect(hasSeenLookupNudge("OCTOCAT")).toBe(true)
    expect(hasSeenLookupNudge("someone-else")).toBe(false)
  })

  it("stays quiet where storage is blocked, so it never repeats on every lookup", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(hasSeenLookupNudge("octocat")).toBe(true)
  })
})
