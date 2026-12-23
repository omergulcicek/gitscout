import { describe, expect, it } from "vitest"

import { mascotKeyframes, mascotSpot, mascotWalk, msToLanding } from "@/helpers/skyline-walk"

describe("mascotSpot", () => {
  it("stands on the taller of the two columns, left of the middle too", () => {
    expect(mascotSpot(6)).toEqual({ x: 72, y: -24 })
    expect(mascotSpot(0)).toEqual({ x: 0, y: -12 })
  })
})

describe("mascotWalk", () => {
  it("stays on the screen on a phone and goes no farther than its range on a wide one", () => {
    const phone = mascotWalk(375)
    expect(phone[0]?.x).toBe(72)
    expect(phone.at(-1)?.x).toBeGreaterThanOrEqual(-375 / 2 + 12)
    expect(mascotWalk(3000).at(-1)?.x).toBe(-34 * 12)
  })
})

describe("mascotKeyframes", () => {
  it("gives rising offsets from 0 to 1 and never lifts the mascot out of the drawing", () => {
    const { across, up } = mascotKeyframes(mascotWalk(1200))
    for (const frames of [across, up]) {
      const offsets = frames.map((frame) => frame.offset)
      expect(offsets[0]).toBe(0)
      expect(offsets.at(-1)).toBe(1)
      expect(offsets).toEqual([...offsets].sort((a, b) => a - b))
    }
    const highest = Math.min(...up.map((frame) => parseFloat(frame.transform.slice(11))))
    expect(-highest + 24).toBeLessThanOrEqual(72)
  })
})

describe("msToLanding", () => {
  it("lets a hop end in the direction of the walk and is 0 at rest", () => {
    const hops = [{ from: 1000, to: 1700 }]
    expect(msToLanding(hops, 500, false)).toBe(0)
    expect(msToLanding(hops, 1200, false)).toBe(500)
    expect(msToLanding(hops, 1200, true)).toBe(200)
  })
})
