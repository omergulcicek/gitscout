import type { Rarity, StatKey } from "@/types/player.types"

/** The card's own pixel, in px: photo, city and mascot all sit on this grid. The small text uses half of it. */
export const PIXEL_UNIT = 4
export const PIXEL_COLUMNS = 80
export const PIXEL_ROWS = 120

/** How many of the card's pixels one pixel of the photo covers: 1.5 and 2 give a coarser picture. */
export const PIXEL_PHOTO_SIZE = 1

/** Colours kept from the photo, about what a 16-bit console gave one picture. */
export const PIXEL_PHOTO_COLORS = 28

/** Weeks are paired into 26 buildings, three pixels wide each, between the two sides of the frame. */
export const PIXEL_BUILDINGS = 26
export const PIXEL_BUILDING_WIDTH = 3
/** The row an empty week's roof lies on, and the rows one level of a week adds. */
export const PIXEL_BASELINE = 74
export const PIXEL_RISE = 1.6

type PixelRamp = {
  frame: string
  ground: string
  /** The lit and the shaded side of a building. */
  light: string
  shade: string
  edge: string
  ink: string
  muted: string
  accent: string
  windowLit: string
  windowDark: string
  /** Share of the windows with the light on. */
  lit: number
}

/** One colour ramp per rarity; the Icon card is the same city at night. */
export const PIXEL_RAMPS: Record<Rarity, PixelRamp> = {
  icon: {
    frame: "#f3d27a",
    ground: "#1d1a2b",
    light: "#2c2840",
    shade: "#13111e",
    edge: "#f3d27a",
    ink: "#fff6df",
    muted: "#b3a9c4",
    accent: "#f3d27a",
    windowLit: "#ffdf80",
    windowDark: "#3a3556",
    lit: 0.45
  },
  gold: {
    frame: "#f0bd3a",
    ground: "#f0bd3a",
    light: "#ffd766",
    shade: "#d2921f",
    edge: "#fff4b8",
    ink: "#2a1a02",
    muted: "#6e4a08",
    accent: "#2a1a02",
    windowLit: "#fffbe0",
    windowDark: "#a8690f",
    lit: 0.3
  },
  silver: {
    frame: "#c3ccd9",
    ground: "#c3ccd9",
    light: "#dfe6ee",
    shade: "#94a1b8",
    edge: "#ffffff",
    ink: "#171c28",
    muted: "#48536a",
    accent: "#171c28",
    windowLit: "#fff3b0",
    windowDark: "#6d7b96",
    lit: 0.3
  },
  bronze: {
    frame: "#dd9460",
    ground: "#dd9460",
    light: "#f2b583",
    shade: "#b5673a",
    edge: "#ffe4c8",
    ink: "#2d1207",
    muted: "#64300f",
    accent: "#2d1207",
    windowLit: "#fff0c0",
    windowDark: "#8c4523",
    lit: 0.3
  }
}

/** The rating's digits, six wide and eight tall with strokes two thick. */
export const BIG_DIGITS: Record<string, readonly string[]> = {
  "0": [".####.", "######", "##..##", "##..##", "##..##", "##..##", "######", ".####."],
  "1": ["..##..", ".###..", "####..", "..##..", "..##..", "..##..", "######", "######"],
  "2": ["#####.", "######", "....##", "..####", ".####.", "###...", "######", "######"],
  "3": ["#####.", "######", "....##", "..###.", "..####", "....##", "######", "#####."],
  "4": ["##..##", "##..##", "##..##", "######", "######", "....##", "....##", "....##"],
  "5": ["######", "######", "##....", "#####.", "######", "....##", "######", "#####."],
  "6": [".#####", "######", "##....", "#####.", "######", "##..##", "######", ".####."],
  "7": ["######", "######", "....##", "...###", "..###.", "..##..", "..##..", "..##.."],
  "8": [".####.", "######", "##..##", ".####.", "######", "##..##", "######", ".####."],
  "9": [".####.", "######", "##..##", "######", ".#####", "....##", "######", "#####."]
}
export const BIG_DIGIT_WIDTH = 6

/** The game window the stats sit in: the same night blue on every rarity, so its colours always glow. */
export const PIXEL_HUD = {
  ground: "#17142f",
  border: "#fff4d6",
  shadow: "#0a0818",
  login: "#ffd75e",
  label: "#b9b3dc",
  value: "#ffffff",
  empty: "#332e59"
}

/** The name's colours, one per row of its letters: white that turns to gold, like a game's title. */
export const PIXEL_TITLE = [
  "#ffffff",
  "#ffffff",
  "#fff6cf",
  "#ffe88f",
  "#ffd75e",
  "#ffbf33",
  "#ffbf33"
] as const

type PixelStat = {
  color: string
  /** The lit upper half of a full block. */
  light: string
  /** Eight by eight: `#` is the colour, `o` the light and `w` white. */
  icon: readonly string[]
}

/** Each stat as an item of a game: a bolt, a star, a heart, a crown, a flame and an hourglass. */
export const PIXEL_STATS: Record<StatKey, PixelStat> = {
  act: {
    color: "#f5b81f",
    light: "#ffe98a",
    icon: [
      "...oo#..",
      "..oo#...",
      ".oo#....",
      "ooooo#..",
      "..oo#...",
      ".oo#....",
      ".o#.....",
      "o#......"
    ]
  },
  imp: {
    color: "#3d8bff",
    light: "#9fd0ff",
    icon: [
      "...oo...",
      "...oo...",
      "oooooo##",
      ".ooww##.",
      "..oo##..",
      ".oo####.",
      ".o#..##.",
      ".#....#."
    ]
  },
  com: {
    color: "#f0416c",
    light: "#ff9db3",
    icon: [
      ".oo..##.",
      "owwo####",
      "owo#####",
      "oo######",
      ".o#####.",
      "..####..",
      "...##...",
      "........"
    ]
  },
  rep: {
    color: "#b45cff",
    light: "#e2b8ff",
    icon: [
      "........",
      "o..oo..#",
      "oo.oo.##",
      "oooo####",
      "oooo####",
      ".oo####.",
      "........",
      ".oo####."
    ]
  },
  con: {
    color: "#ff7a2b",
    light: "#ffd080",
    icon: [
      "...#....",
      "...##...",
      "..###.#.",
      ".##o####",
      "##oo#o##",
      "##owwo##",
      ".#owwo#.",
      "..####.."
    ]
  },
  exp: {
    color: "#2fc46b",
    light: "#a4f5b8",
    icon: [
      "oooo####",
      ".w....w.",
      ".w#o##w.",
      "..w##w..",
      "..w.#w..",
      ".w..#.w.",
      ".w#o##w.",
      "oooo####"
    ]
  }
}
