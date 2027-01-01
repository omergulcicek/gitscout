import type { Stat, StatKey } from "@/types/player.types"

export type StatChange = { key: StatKey; before: number; now: number }

/** The stats that moved since a stored round, biggest rise first; empty when none did or the round kept no stats. */
export function statChanges(
  stats: Record<StatKey, Stat>,
  before: Record<StatKey, number> | null
): StatChange[] {
  if (!before) return []
  return Object.values(stats)
    .map(({ key, value }) => ({ key, before: before[key], now: value }))
    .filter((change) => change.now !== change.before)
    .sort((a, b) => b.now - b.before - (a.now - a.before))
}
