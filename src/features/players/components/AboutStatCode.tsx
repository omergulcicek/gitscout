import type { StatKey } from "@/types/player.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { statShort } from "@/helpers/player-text"

/** The stat's three-letter code on a flat plate in the gold card's colour, like the leaderboard's top ranks. */
export function AboutStatCode({ statKey }: { statKey: StatKey }) {
  const { ground, ink } = SKYLINE_COLORS.gold
  return (
    <span
      aria-hidden
      style={{ backgroundColor: ground, color: ink }}
      className="inline-flex h-7 min-w-11 shrink-0 items-center justify-center rounded-md px-1.5 font-card text-sm font-bold"
    >
      {statShort(statKey)}
    </span>
  )
}
