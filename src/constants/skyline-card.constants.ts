import type { Position, Rarity } from "@/types/player.types"

/** Weeks across the card; each is one column, and the column is the pixel every edge on the card steps by. */
export const SKYLINE_WEEKS = 52

/** The tallest column, in pixels of the card's own grid; a height is stored as one hex digit. */
export const SKYLINE_LEVELS = 15

/** A year whose best week is under this many contributions stays low instead of filling the full height. */
export const SKYLINE_FULL_WEEK = 240

export type SkylineColors = {
  /** The card's one flat colour: the panel, the year's columns and the plate behind the rating. */
  ground: string
  /** The light edge on top of every column. */
  edge: string
  ink: string
  muted: string
  /** Colour of the rating: gold on Icon, the ink elsewhere. */
  accent: string
  verified: string
  /** The parts that fold back behind the card. */
  fold: string
  /** The card has its edge colour all around, and the mascot takes the ground's colour. */
  outlined?: boolean
  /** The mascot's own colours, where the usual ones would melt together. */
  mascot?: string
  halo?: string
}

export const SKYLINE_COLORS: Record<Rarity, SkylineColors> = {
  icon: {
    ground: "#141316",
    edge: "#f3d27a",
    ink: "#f7f1e1",
    muted: "#b5ae9d",
    accent: "#f3d27a",
    verified: "#3cbbf9",
    fold: "#8f6a22",
    outlined: true
  },
  gold: {
    ground: "#edc04a",
    edge: "#ffeaa0",
    ink: "#241900",
    muted: "#5c4508",
    accent: "#241900",
    verified: "#0072b8",
    fold: "#96690d"
  },
  silver: {
    ground: "#cfd5dc",
    edge: "#ffffff",
    ink: "#161b22",
    muted: "#48515c",
    accent: "#161b22",
    verified: "#0072b8",
    fold: "#78828f"
  },
  bronze: {
    ground: "#e6b48a",
    edge: "#ffe6d0",
    ink: "#2b1406",
    muted: "#522d10",
    accent: "#2b1406",
    verified: "#00629f",
    fold: "#96612f"
  }
}

/** How far the plate, the skyline's ends and the Icon outline reach past the card's 320×480 box. */
export const SKYLINE_BLEED = 10

/** A canvas that holds the card with its bleed, in the card's own 2:3 ratio. */
export const SKYLINE_CANVAS = { width: 340, height: 510 } as const

/**
 * The card's typeface in the PNGs; the site's `--font-card` is the same one. The variable names are for the
 * README preview, which draws the PNG's components in the browser. JetBrains Mono covers what Oxanium lacks.
 */
export const OG_CARD_FONT_FAMILY =
  "Oxanium, Oxanium Ext, Oxanium Variable, JetBrains Mono, JetBrains Mono Ext, JetBrains Mono Variable"

/** Measures of the drawing over the photo, in the card's own pixels. */
export type SkylineShape = {
  width: number
  height: number
  /** How many columns the 52 weeks are gathered into; a column shows its busiest week. */
  columns: number
  /** Height of one level of a column. */
  rise: number
  /** Where an empty week lies; everything below is the card's flat ground. */
  baseline: number
  /** Thickness of the light edges. */
  edge: number
  /** Corner radius at the bottom; 0 where the drawing ends above the text. */
  radius: number
  /** How far the skyline's ends stand out at the sides; 0 keeps everything inside the card. */
  end: number
  /** Where those ends fold back behind the card. */
  endsBottom: number
  /**
   * The plate behind the rating, in two tiers: `head` is where the upper one ends, with as much room after the two
   * digits as before them; at `shoulder` it steps out to `far`, just after the role. `out` is how far it stands out
   * of the card, `low` its bottom and `step` the size of its pixel steps. With `far` at `head` it is one plain tier.
   * `flag` is a narrower tier below, for the country; a card without one leaves it out.
   */
  plate: {
    out: number
    head: number
    shoulder: number
    far: number
    low: number
    step: number
    flag?: { far: number; low: number }
  }
  /** Side of the plate in the top right corner that carries a crest or a project's logo. */
  emblem?: number
  /** Where that plate ends, when it is a flag and not a square. */
  emblemLow?: number
  /** Leaves the mascot out: at mini size it is a blot, often on the face. */
  noMascot?: boolean
  /** One block of the mascot. */
  block: number
  /** Room the drawing needs around the card. */
  bleed: number
}

/** The full 320×480 card: its drawing runs to the bottom, under the text. */
export const FULL_SKYLINE = {
  width: 320,
  height: 480,
  columns: SKYLINE_WEEKS,
  rise: 320 / SKYLINE_WEEKS,
  baseline: 308,
  edge: 2.5,
  radius: 28,
  end: 320 / SKYLINE_WEEKS,
  endsBottom: 308 + (4 * 320) / SKYLINE_WEEKS,
  plate: {
    out: 8,
    head: 81,
    shoulder: (8 * 320) / SKYLINE_WEEKS,
    far: (15 * 320) / SKYLINE_WEEKS,
    low: (13 * 320) / SKYLINE_WEEKS,
    step: 320 / SKYLINE_WEEKS
  },
  block: 4,
  bleed: SKYLINE_BLEED
} as const satisfies SkylineShape

/**
 * The medium card's photo area: almost square and with a low skyline, so a face stays clear at this size. The plate
 * is fitted to the role (`fittedSkyline`).
 */
export const MEDIUM_SKYLINE = {
  width: 210,
  height: 192,
  columns: SKYLINE_WEEKS / 2,
  rise: 2,
  baseline: 184,
  edge: 2,
  radius: 0,
  end: 4,
  endsBottom: 190,
  plate: { out: 4, head: 48, shoulder: 29, far: 68, low: 47, step: 4 },
  block: 3,
  bleed: 5
} as const satisfies SkylineShape

/** The README picture of the medium card, with its bleed; as wide as the 2026 one, but taller for the photo. */
export const MEDIUM_SKYLINE_CANVAS = { width: 220, height: 296 } as const

/** The mini card's photo area. It stands out a few pixels too, so a strip that scrolls needs room above its cards. */
export const MINI_SKYLINE = {
  noMascot: true,
  width: 120,
  height: 108,
  columns: SKYLINE_WEEKS / 2,
  // Low, so a busy year doesn't climb over the face.
  rise: 1.2,
  baseline: 105,
  edge: 1.5,
  radius: 0,
  end: 3,
  endsBottom: 107,
  plate: { out: 3, head: 35, shoulder: 0, far: 35, low: 28, step: 3 },
  block: 2,
  bleed: 5
} as const satisfies SkylineShape

/** Side of the emblem plate per card size, in whole steps of the card's pixel grid. */
export const EMBLEM_SIZE = { full: (10 * 320) / SKYLINE_WEEKS, medium: 40 } as const

/** Bottom of the full card's flag plate: with its bleed it comes out about 3:2, as flags are. */
export const EMBLEM_FLAG_LOW = { full: (6 * 320) / SKYLINE_WEEKS, medium: 24 } as const

/** The plate's tier for the country flag, per card size; it hangs under the role, or under the rating on the mini card. */
export const FLAG_TIER = {
  full: { far: (8 * 320) / SKYLINE_WEEKS, low: (16 * 320) / SKYLINE_WEEKS },
  medium: { far: 32, low: 62 },
  mini: { far: 23, low: 39 }
} as const

/** Width of each role in capitals on the plate, in ems of Oxanium Bold; a PNG can't measure its text. */
export const ROLE_WIDTH: Record<Position, number> = {
  Frontend: 5.32,
  Backend: 4.644,
  "Full Stack": 5.728,
  DevOps: 3.882,
  Mobile: 3.716,
  Data: 2.532,
  Systems: 4.492,
  "Game Dev": 5.032
}
