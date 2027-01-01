import type { Rarity } from "@/types/player.types"

/** Canvas pixels per px of the card: every stud of the photo lands on whole pixels. */
export const LEGO_SCALE = 3

/** Studs across the photo, the size of the brand's own portrait sets. */
export const LEGO_STUDS = 48

/** How much of a colour a brick misses is passed on to its neighbours. */
export const LEGO_SPREAD = 0.25

/** Brick colours one photo is built from, at most. */
export const LEGO_COLORS_PER_PHOTO = 18

/** Weeks are paired into 26 towers, each as wide as one brick stud. */
export const LEGO_TOWERS = 26

type LegoColors = {
  /** The bricks of the wall and the towers. */
  brick: string
  /** The tiles around the mascot, which keep it clear of a dark or busy photo. */
  halo: string
  /** The printed tiles on the wall. */
  tile: string
  ink: string
  muted: string
  accent: string
}

export const LEGO_COLORS: Record<Rarity, LegoColors> = {
  icon: {
    brick: "#24222a",
    halo: "#24222a",
    tile: "#2f2c37",
    ink: "#fbf3e0",
    muted: "#b9afa0",
    accent: "#f5cf6a"
  },
  gold: {
    brick: "#f2b21b",
    halo: "#fff3cf",
    tile: "#ffc93c",
    ink: "#241900",
    muted: "#694a05",
    accent: "#241900"
  },
  silver: {
    brick: "#a9b3bf",
    halo: "#ffffff",
    tile: "#c6ced7",
    ink: "#161b22",
    muted: "#465160",
    accent: "#161b22"
  },
  bronze: {
    brick: "#c97b42",
    halo: "#ffeedd",
    tile: "#e29a63",
    ink: "#2b1406",
    muted: "#5c300f",
    accent: "#2b1406"
  }
}

/** The stats' bricks in card order, in the brand's classic colours, and the studs their numbers are built from. */
export const LEGO_STAT_BRICKS = [
  { color: "#c91a09", dot: "#ffffff" },
  { color: "#0055bf", dot: "#ffffff" },
  { color: "#237841", dot: "#ffffff" },
  { color: "#f1f1ee", dot: "#1b1c20" },
  { color: "#0a86c4", dot: "#ffffff" },
  { color: "#7a2c86", dot: "#ffffff" }
] as const

/** The name's printed letter tiles; the username's tile is the same pair the other way round. */
export const LEGO_LETTER = { tile: "#f6f5f0", ink: "#1b1c20" } as const

/** Solid colours real bricks come in, which the photo is built from. */
export const LEGO_BRICKS = [
  "#f4f4f4",
  "#d9d9d6",
  "#a0a5a9",
  "#6c6e68",
  "#474a4e",
  "#111215",
  "#2b2d33",
  "#c91a09",
  "#720e0f",
  "#fc97ac",
  "#c870a0",
  "#923978",
  "#fe8a18",
  "#a95500",
  "#ffa70b",
  "#f2cd37",
  "#fff03a",
  "#bbe90b",
  "#4b9f4a",
  "#237841",
  "#184632",
  "#9b9a5a",
  "#008f9b",
  "#55a5af",
  "#36aebf",
  "#9fc3e9",
  "#5a93db",
  "#0055bf",
  "#0a3463",
  "#6074a1",
  "#ac78ba",
  "#3f3691",
  "#e4cd9e",
  "#958a73",
  "#f6d7b3",
  "#e0ac84",
  "#d09168",
  "#aa7d55",
  "#ad6140",
  "#7c503a",
  "#582a12",
  "#33200f",
  "#078bc9",
  "#f8bb3d"
] as const
