import { cn } from "cn"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"

/** Steps to each side of the middle: a player who takes every round brings the mascot to their edge. */
const REACH = 6
/** `sm` is the sample on the home page. */
const SIZES = {
  md: { step: 5, ground: 6, mascot: 24, height: "h-18" },
  sm: { step: 3, ground: 5, mascot: 20, height: "h-14" }
} as const

const COLUMNS = Array.from({ length: REACH * 2 + 1 }, (_, index) => index - REACH)

type DuelTrackProps = {
  /** Where the mascot stands: 0 in the middle, negative towards the left player. */
  step: number
  /** Changes with every beat, so the mascot hops even when a level round leaves it in place. */
  beat: number
  isDone: boolean
  size?: keyof typeof SIZES
}

/** Stairs rising to both players; the mascot climbs one step toward whoever takes a round. Decorative. */
export function DuelTrack({ step, beat, isDone, size = "md" }: DuelTrackProps) {
  const { step: rise, ground, mascot, height } = SIZES[size]
  const heightOf = (column: number) => ground + Math.abs(column) * rise
  return (
    <div aria-hidden className={cn("relative min-w-0 flex-1", height)}>
      <div className="flex h-full items-end">
        {COLUMNS.map((column) => (
          <span
            key={column}
            data-lit={
              column === 0 ||
              (step < 0 ? column < 0 && column >= step : column > 0 && column <= step)
            }
            className="duel-stair flex-1"
            style={{ height: heightOf(column) }}
          />
        ))}
      </div>
      <span
        className="duel-mascot absolute text-[#edc04a]"
        style={{
          left: `${((step + REACH + 0.5) / COLUMNS.length) * 100}%`,
          bottom: heightOf(step),
          marginLeft: -mascot / 2
        }}
      >
        <span
          key={beat}
          data-hop={isDone ? "win" : beat > 0 ? "step" : undefined}
          className="duel-hop block"
        >
          <GitscoutMark width={mascot} height={mascot} className="block" />
        </span>
      </span>
    </div>
  )
}
