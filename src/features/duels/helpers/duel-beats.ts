import type { Duel, DuelSide } from "@/helpers/duel"

/** Blocks one side's lane holds; a round fills them by the size of its margin. */
export const MARGIN_BLOCKS = 7

/** Points a full lane stands for at least, so a duel of narrow margins doesn't look like a rout. */
const FULL_LANE_POINTS = 28

/** Who takes each beat of the duel: the six rounds, then extra time when only the overall rating settles it. */
export function duelBeats(
  duel: Pick<Duel, "rounds" | "winner" | "decidedBy">
): (DuelSide | null)[] {
  const rounds = duel.rounds.map((round) => round.winner)
  return duel.decidedBy === "ovr" ? [...rounds, duel.winner] : rounds
}

/** Where the mascot stands after these beats: one step to the side that took each, 0 in the middle, left negative. */
export function mascotStep(beats: readonly (DuelSide | null)[]): number {
  return beats.reduce((step, side) => step + (side === "left" ? -1 : side === "right" ? 1 : 0), 0)
}

/** How many blocks a round's margin fills, on one scale for the whole duel. */
export function marginBlocks(
  round: { left: number; right: number },
  rounds: Duel["rounds"]
): number {
  const margin = Math.abs(round.left - round.right)
  if (margin === 0) return 0
  const full = Math.max(FULL_LANE_POINTS, ...rounds.map((item) => Math.abs(item.left - item.right)))
  return Math.max(1, Math.round((margin / full) * MARGIN_BLOCKS))
}
