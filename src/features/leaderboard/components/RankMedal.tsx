import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

/**
 * The top three ranks get medal metals: gold, silver, bronze. Color only on the rank badge; the card
 * type beside it (e.g. Icon) stays as is, and a silver medal doesn't turn an Icon card silver.
 */
const MEDALS = { 1: "gold", 2: "silver", 3: "bronze" } as const

export type MedalRank = keyof typeof MEDALS

export const isMedalRank = (rank: number): rank is MedalRank => rank in MEDALS

/** The top three's rank on a flat plate in the colour of that metal's card. */
export function RankMedal({ rank }: { rank: MedalRank }) {
  const { ground, ink } = SKYLINE_COLORS[MEDALS[rank]]
  return (
    <span
      style={{ backgroundColor: ground, color: ink }}
      className="inline-grid size-7 place-items-center rounded-md font-card text-base font-bold"
    >
      {rank}
    </span>
  )
}
