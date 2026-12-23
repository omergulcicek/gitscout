import { describe, expect, it } from "vitest"

import { pairNames } from "@/helpers/pair-names"

const person = (name: string, login = name.toLowerCase().replaceAll(" ", "")) => ({ name, login })

describe("pairNames", () => {
  it("uses first names when they differ", () => {
    expect(pairNames(person("Ömer Gülçiçek"), person("Nedim Arabacı"))).toEqual(["Ömer", "Nedim"])
    expect(pairNames(person("Ömer Gülçiçek"), person("Ali 🎯"))).toEqual(["Ömer", "Ali"])
  })

  it("adds the surname's initial for the same first name, whatever its case", () => {
    expect(pairNames(person("Ömer Gülçiçek"), person("ömer Can Kaya"))).toEqual([
      "Ömer G.",
      "ömer K."
    ])
    expect(pairNames(person("Ali Veli"), person("Ali 🎯"))).toEqual(["Ali V.", "Ali"])
  })

  it("falls back to usernames when the initials are the same too", () => {
    expect(pairNames(person("Ömer Gül", "og1"), person("Ömer Gün", "og2"))).toEqual([
      "@og1",
      "@og2"
    ])
  })

  it("uses the login of a name without letters", () => {
    expect(pairNames(person("🎯", "target"), person("Ali"))).toEqual(["target", "Ali"])
  })
})
