import { describe, expect, it } from "vitest"

import { PIXEL_DUSK } from "@/constants/pixel-card.constants"

import { mixHex } from "@/helpers/card/color-mix"
import { pixelScenery, SCENE_H, SCENE_W } from "@/helpers/card/pixel-scenery"

const SKY = "#1b1a4a"

describe("pixelScenery", () => {
  it("draws the same scene for the same seed", () => {
    expect(pixelScenery(SKY, 42)).toEqual(pixelScenery(SKY, 42))
  })

  it("draws a different scene for another seed", () => {
    expect(pixelScenery(SKY, 42)).not.toEqual(pixelScenery(SKY, 43))
  })

  it("starts with the sky over the whole scene", () => {
    expect(pixelScenery(SKY, 42)[0]).toEqual({ x: 0, y: 0, w: SCENE_W, h: SCENE_H, fill: SKY })
  })

  it("keeps every block inside the scene's width", () => {
    for (const seed of [1, 42, 4294967295]) {
      for (const rect of pixelScenery(SKY, seed)) {
        expect(rect.x).toBeGreaterThanOrEqual(0)
        expect(rect.x + rect.w).toBeLessThanOrEqual(SCENE_W)
      }
    }
  })

  it("runs both ranges of hills across the scene and down to its bottom edge", () => {
    const scene = pixelScenery(SKY, 42)
    for (const fill of [
      mixHex(PIXEL_DUSK.hillFar, 55, SKY),
      mixHex(PIXEL_DUSK.hillNear, 80, SKY)
    ]) {
      const hills = scene.filter((rect) => rect.fill === fill)
      expect(hills.map((rect) => rect.x)).toEqual(
        Array.from({ length: SCENE_W / 2 }, (_, index) => index * 2)
      )
      expect(hills.every((rect) => rect.y + rect.h === SCENE_H)).toBe(true)
    }
  })

  it("warms the sky toward the horizon, one band per step", () => {
    const scene = pixelScenery(SKY, 42)
    const bands = PIXEL_DUSK.bands.map((share) => mixHex(PIXEL_DUSK.glow, share, SKY))
    const tops = bands.map((fill) => scene.find((rect) => rect.fill === fill)?.y ?? -1)
    expect(tops).toEqual([...tops].sort((a, b) => a - b))
    expect(new Set(tops).size).toBe(bands.length)
  })

  it("still draws a scene for seed 0", () => {
    expect(pixelScenery(SKY, 0).length).toBeGreaterThan(SCENE_W)
  })
})
