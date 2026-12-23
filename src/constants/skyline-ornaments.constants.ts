import type { SkylineColors } from "@/constants/skyline-card.constants"

/** The special days and the GitHub Star card, which bring their own colours and ornaments. */
export type SkylineDay =
  | "birthday"
  | "womens-day"
  | "programmers-day"
  | "republic-day"
  | "halloween"
  | "new-year"
  | "github-star"

export const SKYLINE_DAY_COLORS: Record<SkylineDay, SkylineColors> = {
  birthday: {
    ground: "#0c4650",
    edge: "#ff9f7f",
    ink: "#f2fbfb",
    muted: "#a9c9cc",
    accent: "#ffb38a",
    verified: "#3cbbf9",
    fold: "#a8452f",
    outlined: true
  },
  "womens-day": {
    ground: "#f7a3c5",
    edge: "#ffe3ef",
    ink: "#4a0322",
    muted: "#6d1238",
    accent: "#5a0628",
    verified: "#0063a3",
    fold: "#b8386f"
  },
  "programmers-day": {
    ground: "#0d2a1b",
    edge: "#34d399",
    ink: "#e8fff0",
    muted: "#9dc4ae",
    accent: "#4ade80",
    verified: "#3cbbf9",
    fold: "#0f6b46",
    outlined: true
  },
  "republic-day": {
    ground: "#c80815",
    edge: "#ffffff",
    ink: "#ffffff",
    muted: "#ffd9dc",
    accent: "#ffffff",
    verified: "#ffffff",
    fold: "#8c0610",
    outlined: true
  },
  halloween: {
    ground: "#2b1607",
    edge: "#fb923c",
    ink: "#fff4e6",
    muted: "#cdb49c",
    accent: "#fb923c",
    verified: "#3cbbf9",
    fold: "#9a3a08",
    outlined: true
  },
  "new-year": {
    ground: "#ffffff",
    edge: "#c9a24f",
    ink: "#13233f",
    muted: "#4d5d7a",
    accent: "#1b3466",
    verified: "#0072b8",
    fold: "#8a6a26",
    outlined: true,
    mascot: "#1b3466",
    halo: "#ffffff"
  },
  "github-star": {
    ground: "#241347",
    edge: "#b79bff",
    ink: "#f5f3ff",
    muted: "#b9acd8",
    accent: "#d8b4fe",
    verified: "#3cbbf9",
    fold: "#5b35b0",
    outlined: true
  }
}

/** A drawing in blocks: one character is one block, looked up in the day's palette; a dot is empty. */
type Sprite = readonly string[]

type Placement = {
  sprite: Sprite
  x: number
  y: number
  /** Pixels per block. */
  cell: number
  delay: number
  /** Swaps palette letters, so one drawing serves several colours. */
  swap?: Readonly<Record<string, string>>
}

type Ornaments = {
  palette: Readonly<Record<string, string>>
  sprites: readonly Placement[]
  /** What the mascot wears, in its own blocks; `x` and `y` are where the drawing starts from its top left. */
  costume?: { sprite: Sprite; x: number; y: number }
}

const BALLOON = [
  ".###.",
  "#w###",
  "#####",
  "#####",
  ".###.",
  "..#..",
  "..s..",
  "..s..",
  ".s...",
  ".s...",
  "..s.."
]
const FLOWER = [".##.##.", "#######", "##yyy##", ".#yyy#.", "##yyy##", "#######", ".##.##."]
const FLAKE = ["...#...", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "...#..."]
const STAR = [
  "....#....",
  "....#....",
  "...###...",
  "#########",
  ".#######.",
  "..#####..",
  "..#####..",
  ".###.###.",
  ".#.....#."
]
const SPARK = ["..#..", "..#..", "#####", "..#..", "..#.."]
const BAT = ["#...#.#...#", "##..###..##", "###########", ".###.#.###.", "..#.....#.."]
const PUMPKIN = [
  "....gg...",
  "....g....",
  ".#######.",
  "#########",
  "##k###k##",
  "#########",
  "#k#k#k#k#",
  "##kkkkk##",
  ".#######."
]
const GHOST = [".wwww.", "wwwwww", "wkwwkw", "wwwwww", "wwwwww", "wwwwww", "w.ww.w"]
const TERMINAL = [
  "eeeeeeeeeeeee",
  "erdydgddddddd",
  "eeeeeeeeeeeee",
  "edddddddddddd",
  "edgdddddddddd",
  "eddgddddddddd",
  "edgddgggddddd",
  "edddddddddddd"
].map((row) => `${row.slice(0, 12)}e`)
const BRACES = [".##.", ".#..", "#...", ".#..", ".##."]
const BRACES_END = [".##.", "..#.", "...#", "..#.", ".##."]

/**
 * Ornaments of the special cards on the 2027 layout. They hang in the photo's top right
 * corner and at its left side, so a face in the middle stays clear.
 */
export const SKYLINE_ORNAMENTS: Record<SkylineDay, Ornaments> = {
  birthday: {
    palette: {
      c: "#ff7a59",
      y: "#ffd166",
      b: "#3cbbf9",
      p: "#ff8fc7",
      w: "#ffffff",
      s: "#f2fbfb"
    },
    sprites: [
      { sprite: BALLOON, x: 250, y: 38, cell: 5, delay: 400, swap: { "#": "y" } },
      { sprite: BALLOON, x: 281, y: 16, cell: 5, delay: 250, swap: { "#": "c" } },
      { sprite: BALLOON, x: 283, y: 84, cell: 5, delay: 550, swap: { "#": "p" } }
    ],
    costume: { sprite: ["..yy..", "..cc..", ".cyyc.", ".cccc."], x: 0, y: -4 }
  },
  "womens-day": {
    palette: { m: "#d6246e", l: "#a855f7", w: "#ffffff", y: "#ffd84d", g: "#3f9d5a" },
    sprites: [
      { sprite: FLOWER, x: 268, y: 14, cell: 6, delay: 250, swap: { "#": "m" } },
      { sprite: FLOWER, x: 236, y: 44, cell: 4, delay: 400, swap: { "#": "w" } },
      { sprite: FLOWER, x: 280, y: 72, cell: 4, delay: 520, swap: { "#": "l" } },
      { sprite: FLOWER, x: 10, y: 132, cell: 4, delay: 460, swap: { "#": "m" } }
    ],
    costume: { sprite: [".m.m..", "myym..", ".mm...", "..g..."], x: 0, y: -3 }
  },
  "programmers-day": {
    palette: {
      "#": "#4ade80",
      g: "#4ade80",
      e: "#34d399",
      d: "#071a10",
      r: "#ff5f57",
      y: "#febc2e",
      h: "#ffffff"
    },
    sprites: [
      { sprite: TERMINAL, x: 240, y: 16, cell: 5, delay: 250 },
      { sprite: BRACES, x: 10, y: 138, cell: 5, delay: 420 },
      { sprite: BRACES_END, x: 36, y: 138, cell: 5, delay: 480 }
    ],
    // Headphones over the head.
    costume: { sprite: [".hhhhhh.", "h......h", "h......h", "hh....hh", "hh....hh"], x: -1, y: -1 }
  },
  "republic-day": {
    palette: { w: "#ffffff", r: "#e30a17" },
    sprites: [
      { sprite: STAR, x: 270, y: 82, cell: 4, delay: 380, swap: { "#": "r" } },
      { sprite: STAR, x: 10, y: 132, cell: 3, delay: 460, swap: { "#": "r" } }
    ]
  },
  halloween: {
    palette: {
      o: "#fb923c",
      g: "#65a30d",
      k: "#2b1607",
      w: "#fff4e6",
      p: "#8b5cf6",
      b: "#1b0d04"
    },
    sprites: [
      { sprite: PUMPKIN, x: 262, y: 18, cell: 5, delay: 250, swap: { "#": "o" } },
      { sprite: BAT, x: 206, y: 20, cell: 4, delay: 420, swap: { "#": "b" } },
      { sprite: BAT, x: 270, y: 82, cell: 4, delay: 540, swap: { "#": "b" } },
      { sprite: GHOST, x: 12, y: 132, cell: 5, delay: 380 }
    ],
    costume: { sprite: ["....p...", "...pp...", "..pppp..", "..oooo..", "pppppppp"], x: -1, y: -4 }
  },
  "new-year": {
    palette: { w: "#ffffff", i: "#8fc7f5", r: "#dc2626" },
    sprites: [
      { sprite: FLAKE, x: 264, y: 16, cell: 6, delay: 250, swap: { "#": "w" } },
      { sprite: FLAKE, x: 230, y: 48, cell: 4, delay: 420, swap: { "#": "i" } },
      { sprite: FLAKE, x: 282, y: 78, cell: 4, delay: 520, swap: { "#": "w" } },
      { sprite: FLAKE, x: 10, y: 134, cell: 4, delay: 380, swap: { "#": "w" } }
    ],
    costume: { sprite: [".....ww", "..rrrww", ".rrrr..", "wwwwww."], x: 0, y: -3 }
  },
  "github-star": {
    palette: { a: "#d8b4fe", w: "#ffffff", c: "#7ee8fa", p: "#ff9ad5", y: "#ffd84d" },
    sprites: [
      { sprite: STAR, x: 262, y: 14, cell: 5, delay: 250, swap: { "#": "a" } },
      { sprite: STAR, x: 232, y: 50, cell: 3, delay: 400, swap: { "#": "c" } },
      { sprite: STAR, x: 280, y: 74, cell: 3, delay: 500, swap: { "#": "p" } },
      { sprite: SPARK, x: 12, y: 132, cell: 4, delay: 360, swap: { "#": "a" } },
      { sprite: SPARK, x: 36, y: 166, cell: 3, delay: 460, swap: { "#": "c" } }
    ],
    costume: { sprite: ["..y..", ".yyy.", "yyyyy", ".y.y."], x: 0, y: -4 }
  }
}
