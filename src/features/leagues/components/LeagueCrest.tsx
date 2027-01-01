import { cn } from "cn"

import { CREST_SIDE } from "@/features/leagues/constants/league-crests.constants"
import { leagueCrest, leagueHue } from "@/features/leagues/helpers/league-hue"

type LeagueCrestProps = {
  /** The league's ranking key, which decides the drawing and its colour. */
  leagueKey: string
  /** CSS pixels. */
  size: number
  className?: string
}

/** A friend league's pixel crest, picked by its key, so leagues without a logo can be told apart. Decorative. */
export function LeagueCrest({ leagueKey, size, className }: LeagueCrestProps) {
  // One empty block around the drawing.
  const side = CREST_SIDE + 2
  return (
    <span
      aria-hidden
      style={{ "--league-hue": leagueHue(leagueKey), width: size, height: size }}
      className={cn("league-tone pixel-corners flex shrink-0", className)}
    >
      <svg viewBox={`-1 -1 ${side} ${side}`} shapeRendering="crispEdges" className="size-full">
        {leagueCrest(leagueKey).flatMap((row, y) =>
          [...row].map((cell, x) =>
            cell === "#" ? (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
            ) : null
          )
        )}
      </svg>
    </span>
  )
}
