type SkyStar = {
  /** Percent of the sky's width and height. */
  x: number
  y: number
  /** Side in pixels: half a step of the skyline, or a whole one. */
  size: 3 | 6
  /** How bright it is at rest: four levels, like a contribution calendar's. */
  level: 1 | 2 | 3 | 4
}

/** A fixed sky, mostly at the sides and between the title and the card, so few stars lie behind text. */
export const SKY_STARS: readonly SkyStar[] = [
  { x: 3, y: 26, size: 3, level: 3 },
  { x: 6, y: 58, size: 6, level: 1 },
  { x: 9, y: 38, size: 3, level: 2 },
  { x: 12, y: 21, size: 6, level: 2 },
  { x: 8, y: 69, size: 3, level: 3 },
  { x: 22, y: 19, size: 3, level: 2 },
  { x: 31, y: 24, size: 3, level: 1 },
  { x: 41, y: 18, size: 3, level: 3 },
  { x: 48, y: 28, size: 6, level: 1 },
  { x: 52, y: 41, size: 3, level: 2 },
  { x: 57, y: 53, size: 3, level: 1 },
  { x: 87, y: 24, size: 3, level: 2 },
  { x: 90, y: 60, size: 3, level: 3 },
  { x: 93, y: 33, size: 6, level: 2 },
  { x: 97, y: 49, size: 3, level: 1 }
]

/** The few that twinkle, apart from the rest: each is its own tiny layer, so the sky itself is never repainted. */
export const SKY_TWINKLES: readonly SkyStar[] = [
  { x: 7, y: 31, size: 3, level: 4 },
  { x: 9, y: 48, size: 3, level: 4 },
  { x: 54, y: 21, size: 3, level: 4 },
  { x: 88, y: 43, size: 3, level: 4 },
  { x: 95, y: 22, size: 3, level: 4 }
]
