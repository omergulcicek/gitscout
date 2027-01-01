/** One column and one step of the page's skyline, in pixels: the card's own step, enlarged. */
export const SKYLINE_COLUMN = 12
export const SKYLINE_STEP = 6

/** Heights in steps, repeated across the screen and counted from its middle. */
export const SKYLINE_HEIGHTS = [
  1, 2, 2, 1, 3, 4, 3, 2, 2, 3, 1, 1, 2, 4, 5, 3, 3, 2, 1, 2, 3, 3, 5, 4, 2, 1, 1, 2, 3, 2, 4, 6, 4,
  3, 2, 2, 1, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 2
] as const

/** The mascot is two columns wide, so it stands on the line between two of them; it starts right of the middle. */
export const SKYLINE_MASCOT_SIZE = 24
export const SKYLINE_MASCOT_START = 6
