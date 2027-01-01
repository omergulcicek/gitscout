import { describe, expect, it } from "vitest"

import { fitPixelName, loginSeed, nameLocale } from "@/helpers/card/style-card"

describe("loginSeed", () => {
  it("gives a login the same number every time", () => {
    expect(loginSeed("ada")).toBe(loginSeed("ada"))
  })

  it("tells logins apart, down to the letter case", () => {
    expect(loginSeed("ada")).not.toBe(loginSeed("adb"))
    expect(loginSeed("ada")).not.toBe(loginSeed("Ada"))
  })

  it("is a whole number that fits 32 bits", () => {
    for (const login of ["", "ada", "a-very-long-login-name-39-characters-max"]) {
      const seed = loginSeed(login)
      expect(Number.isInteger(seed)).toBe(true)
      expect(seed).toBeGreaterThanOrEqual(0)
      expect(seed).toBeLessThanOrEqual(0xffffffff)
    }
  })
})

describe("nameLocale", () => {
  it("reads a name with Turkish letters as Turkish", () => {
    expect(nameLocale("Gamze Şirin")).toBe("tr")
    expect(nameLocale("İsmail")).toBe("tr")
    expect(nameLocale("Işık")).toBe("tr")
  })

  it("reads every other name as English", () => {
    expect(nameLocale("Ada Lovelace")).toBe("en")
    expect(nameLocale("José")).toBe("en")
  })
})

describe("fitPixelName", () => {
  // A letter is 5 blocks wide with a 1 block gap, so 11 letters take 65 × 3 = 195 px at the large size.
  const room = 195

  it("draws a name that fits at the large size", () => {
    expect(fitPixelName("a".repeat(11), room)).toEqual({ text: "a".repeat(11), scale: 3 })
  })

  it("draws a longer name at the small size", () => {
    expect(fitPixelName("a".repeat(12), room)).toEqual({ text: "a".repeat(12), scale: 2 })
  })

  it("ends a shortened name with a dot, as the font has no ellipsis", () => {
    const { text, scale } = fitPixelName("a".repeat(60), room)
    expect(scale).toBe(2)
    expect(text).toMatch(/^a+\.$/)
    expect(text.length).toBeLessThan(60)
  })

  it("uses the small size for a name the font can't draw", () => {
    expect(fitPixelName("日本", room)).toEqual({ text: "日本", scale: 2 })
  })
})
