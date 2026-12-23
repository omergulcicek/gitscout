export type SnapshotRound = { takenAt: Date; scoreVersion: number }

/** Two monthly snapshots whose ratings compare: one period on the risers page. */
export type SnapshotPeriod = { takenAt: Date; previousAt: Date }

type RatingRules = {
  /** Versions from this one on give the same ratings. */
  sameSince: number
  /** The day of the month a scheduled snapshot is taken on, UTC. */
  dayOfMonth: number
}

/** Whether ratings scored by the two versions can be compared. */
export const comparableVersions = (a: number, b: number, sameSince: number) =>
  a === b || (a >= sameSince && b >= sameSince)

/**
 * The snapshots that open and close a month, newest first: the very first one and those taken on the scheduled day.
 * Others (the weekly ones of the first days, one a new score version takes at once) would cut a month in two, so
 * they are left out, unless the ratings themselves changed there.
 */
export function monthlyRounds(
  newestFirst: readonly SnapshotRound[],
  { sameSince, dayOfMonth }: RatingRules
): SnapshotRound[] {
  return newestFirst.filter((round, index) => {
    const previous = newestFirst[index + 1]
    const extra =
      previous !== undefined &&
      comparableVersions(previous.scoreVersion, round.scoreVersion, sameSince) &&
      round.takenAt.getUTCDate() !== dayOfMonth
    return !extra
  })
}

/** Neighbouring monthly snapshots, newest first; a pair scored by different formulas is not a period. */
export function snapshotPeriods(
  rounds: readonly SnapshotRound[],
  sameSince: number
): SnapshotPeriod[] {
  return rounds.flatMap((round, index) => {
    const previous = rounds[index + 1]
    return previous && comparableVersions(previous.scoreVersion, round.scoreVersion, sameSince)
      ? [{ takenAt: round.takenAt, previousAt: previous.takenAt }]
      : []
  })
}
