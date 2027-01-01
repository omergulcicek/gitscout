import type { Rarity } from "@/types/player.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { number } from "@/helpers/player-text"
import { sparklinePaths } from "@/helpers/sparkline"

import * as m from "@/paraglide/messages.js"

const WIDTH = 72
const HEIGHT = 24

type TrendSparklineProps = {
  /** Weekly contributions, oldest first; missing while they load and for a player added just now. */
  weeks: readonly number[] | undefined
  rarity: Rarity
}

/** The last six months of weekly contributions as a line in the card's colour; a flat line when there were none. */
export function TrendSparkline({ weeks, rarity }: TrendSparklineProps) {
  // Same size while loading, so turning the column on doesn't shift the rows.
  if (!weeks) return <span aria-hidden className="inline-block h-6 w-18 align-middle" />
  const paths = sparklinePaths(weeks, { width: WIDTH, height: HEIGHT })
  const { ground, edge, outlined } = SKYLINE_COLORS[rarity]
  // The dark card's ground would vanish on the table; its edge is the colour it is known by.
  const color = outlined ? edge : ground
  const total = weeks.reduce((sum, week) => sum + week, 0)

  return (
    <svg
      role="img"
      aria-label={paths ? m.trend_label({ count: number(total) }) : m.trend_empty()}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="inline-block h-6 w-18 align-middle"
    >
      {paths ? (
        <>
          <path d={paths.area} fill={color} fillOpacity="0.15" />
          <path
            d={paths.line}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <path
          d={`M1.5 ${HEIGHT - 1.5}H${WIDTH - 1.5}`}
          className="stroke-muted-foreground/40"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
