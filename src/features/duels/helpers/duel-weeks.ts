import { SKYLINE_WEEKS } from "@/constants/skyline-card.constants"

import type { DuelSide } from "@/helpers/duel"

/** Blocks the busiest week of the pair stands tall. */
export const WEEK_BLOCKS = 12

type DuelWeek = { left: number; right: number; winner: DuelSide | null }

type DuelWeeks = {
  /** Heights in blocks, oldest week first. */
  weeks: DuelWeek[]
  /** In how many weeks each side had more contributions. */
  ahead: { left: number; right: number }
}

/**
 * The two years week by week on one scale. As on the cards, heights follow the square root, so one very busy
 * week doesn't flatten the rest. Null when either side's weeks aren't known.
 */
export function duelWeeks(
  left: readonly number[] | undefined,
  right: readonly number[] | undefined
): DuelWeeks | null {
  if (!left?.length || !right?.length) return null
  const top = Math.max(...left, ...right, 1)
  const height = (total: number) =>
    total > 0 ? Math.max(1, Math.round(Math.sqrt(total / top) * WEEK_BLOCKS)) : 0
  // Counted back from the newest week: a new account has fewer of them.
  const at = (weeks: readonly number[], index: number) =>
    weeks[weeks.length - SKYLINE_WEEKS + index] ?? 0

  const ahead = { left: 0, right: 0 }
  const weeks = Array.from({ length: SKYLINE_WEEKS }, (_, index): DuelWeek => {
    const [a, b] = [at(left, index), at(right, index)]
    const winner = a === b ? null : a > b ? "left" : "right"
    if (winner) ahead[winner] += 1
    return { left: height(a), right: height(b), winner }
  })
  return { weeks, ahead }
}
