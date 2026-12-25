import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

const { gold, silver, bronze } = SKYLINE_COLORS

/** One letter per colour in the drawings below: the card metals with their light edge and dark fold, and the recap's ice. */
export const PIXEL_ART_COLORS: Record<string, string> = {
  g: gold.ground,
  G: gold.edge,
  d: gold.fold,
  k: gold.ink,
  s: silver.ground,
  S: silver.edge,
  b: bronze.ground,
  B: bronze.edge,
  w: "#e8f4ff",
  i: "#8ec5ff",
  m: "#6b7280"
}

/** What stands in the corner of each box that leads to another feature, in blocks; a dot is empty. */
export const PIXEL_ART = {
  /** The mascot on the gold step of a podium. */
  leaderboard: [
    "..........g.......",
    ".......gggg.......",
    "......gggggg......",
    "......g.gg.g......",
    "......gggggg......",
    ".......g..g.......",
    "......GGGGGG......",
    "......gggggg......",
    "SSSSSSgggggg......",
    "ssssssgggggg......",
    "ssssssggggggBBBBBB",
    "ssssssggggggbbbbbb",
    "ssssssggggggbbbbbb"
  ],
  /** The mascot at the top of steps that go from bronze to gold. */
  risers: [
    "................g.",
    ".............gggg.",
    "............gggggg",
    "............g.gg.g",
    "............gggggg",
    ".............g..g.",
    "............GGGGGG",
    ".........SSSgggggg",
    ".........sssgggggg",
    "......SSSsssgggggg",
    "...BBBssssssgggggg",
    "BBBbbbssssssgggggg",
    "bbbbbbssssssgggggg"
  ],
  /** Two crossed swords. */
  duel: [
    "SS.........SS",
    "SsS.......SsS",
    ".SsS.....SsS.",
    "..SsS...SsS..",
    "...SsS.SsS...",
    "....SsSsS....",
    ".....SsS.....",
    "....SsSsS....",
    "g..SsS.SsS..g",
    "ggSsS...SsSgg",
    ".ggS.....Sgg.",
    ".dggg...gggd.",
    "dd..g...g..dd"
  ],
  /** A page with a gold card on it. */
  readme: [
    "SSSSSSSSSS.",
    "sssssssssSS",
    "skkkkkssssS",
    "sssssssssss",
    "sGGGGsmmmms",
    "sggggssssss",
    "sgkkgsmmmms",
    "sggggssssss",
    "sggggsmmsss",
    "sssssssssss",
    "smmmmmmmmss",
    "sssssssssss",
    "sssssssssss"
  ],
  birthday: [
    "......G......",
    "......g......",
    "......w......",
    "......w......",
    "..wwwwwwwww..",
    "..wwbwwbwww..",
    "..bbbbbbbbb..",
    ".GGGGGGGGGGG.",
    ".ggggggggggg.",
    ".gdgggdgggdg.",
    ".ggggggggggg.",
    "SSSSSSSSSSSSS",
    "sssssssssssss"
  ],
  email: [
    "GGGGGGGGGGGGG",
    "gdgggggggggdg",
    "ggdgggggggdgg",
    "gggdgggggdggg",
    "ggggdgggdgggg",
    "gggggdddggggg",
    "ggggggggggggg",
    "ggggggggggggg",
    "ggggggggggggg"
  ],
  /** Three mascots in the card metals. */
  dreamTeam: [
    "..........g.......",
    ".......gggg.......",
    "....s.gggggg....b.",
    ".ssss.g.gg.g.bbbb.",
    "ssssssggggggbbbbbb",
    "s.ss.sggggggb.bb.b",
    "ssssssggggggbbbbbb",
    ".s..s..g..g..b..b.",
    ".s..s..g..g..b..b."
  ],
  league: [
    "..GGGGGGGGGG..",
    "ggggggggggdddd",
    "g.ggggggggdd.d",
    "g.ggggggggdd.d",
    "gg.ggggggdd.dd",
    ".ggggggggdddd.",
    "....ggggdd....",
    ".....gggd.....",
    "......gd......",
    "......gd......",
    "....GGGGGG....",
    "...gggggddd...",
    "...gggggddd..."
  ],
  recap: [
    "......w......",
    "....i.w.i....",
    ".w...iwi...w.",
    "..w...w...w..",
    ".i.w..w..w.i.",
    "..i.w.w.w.i..",
    "wwwwwwiwwwwww",
    "..i.w.w.w.i..",
    ".i.w..w..w.i.",
    "..w...w...w..",
    ".w...iwi...w.",
    "....i.w.i....",
    "......w......"
  ],
  support: [
    "..m...m......",
    "...m...m.....",
    "..m...m......",
    ".............",
    "GGGGGGGGGG...",
    "ggggggggdd...",
    "ggkggkggddggg",
    "ggkggkggdd..g",
    "ggggggggdd..g",
    "ggggggggddggg",
    "ggggggggdd...",
    "ggggggggdd...",
    ".ggggggdd...."
  ]
} as const satisfies Record<string, readonly string[]>
