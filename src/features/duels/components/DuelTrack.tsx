import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"

/** Steps to each side of the middle: a player who takes every round brings the mascot to their edge. */
const REACH = 6
const STEP_PX = 5
const GROUND_PX = 6
const MASCOT_PX = 24

const COLUMNS = Array.from({ length: REACH * 2 + 1 }, (_, index) => index - REACH)

const heightOf = (step: number) => GROUND_PX + Math.abs(step) * STEP_PX

type DuelTrackProps = {
  /** Where the mascot stands: 0 in the middle, negative towards the left player. */
  step: number
  /** Changes with every beat, so the mascot hops even when a level round leaves it in place. */
  beat: number
  isDone: boolean
}

/** Stairs rising to both players; the mascot climbs one step toward whoever takes a round. Decorative. */
export function DuelTrack({ step, beat, isDone }: DuelTrackProps) {
  return (
    <div aria-hidden className="relative h-18 min-w-0 flex-1">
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
          marginLeft: -MASCOT_PX / 2
        }}
      >
        <span
          key={beat}
          data-hop={isDone ? "win" : beat > 0 ? "step" : undefined}
          className="duel-hop block"
        >
          <GitscoutMark width={MASCOT_PX} height={MASCOT_PX} className="block" />
        </span>
      </span>
    </div>
  )
}
