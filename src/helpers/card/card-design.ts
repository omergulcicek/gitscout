/**
 * The card's design, named after the year it belongs to: a whole new card, not a touch-up (those only raise
 * `OG_DESIGN_VERSION`). It covers every size: full, medium and mini. A design is never removed once a year has
 * ended with it: kept cards and that year's recap go on being drawn in it, and people can still wear it.
 * - `2026`: the framed metal card with a round portrait.
 * - `2027`: the full-width photo with the year's weeks rising into it (`SkylineCard`).
 */
export type CardDesign = "2026" | "2027"

/** What every card wears today. */
export const CURRENT_CARD_DESIGN: CardDesign = "2027"

/** The first year that ends in each design, newest first; a new design is added on top. */
const DESIGN_SINCE: readonly { year: number; design: CardDesign }[] = [
  { year: 2027, design: "2027" }
]

/** The design a year's card is kept in. */
export function cardDesignOfYear(year: number): CardDesign {
  return DESIGN_SINCE.find((entry) => year >= entry.year)?.design ?? "2026"
}

/** Whether today's PNG card is the 2027 one, which needs room around it. */
export function hasSkylinePng(): boolean {
  return CURRENT_CARD_DESIGN === "2027"
}
