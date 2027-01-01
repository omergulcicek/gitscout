import { describe, expect, it } from "vitest"

import { BADGE_GLYPHS } from "@/constants/badge-glyphs.constants"

import * as m from "@/paraglide/messages.js"

describe("mini README badge outlines", () => {
  it.each(["en", "tr"] as const)("has every character of the %s texts", (locale) => {
    const options = { locale }
    const text = [
      m.badge_label({}, options),
      m.badge_not_ranked({}, options),
      m.badge_rating({ ovr: "0123456789" }, options),
      "#"
    ].join("")
    expect([...text].filter((char) => !(char in BADGE_GLYPHS))).toEqual([])
  })
})
