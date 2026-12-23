import {
  SKYLINE_COLUMN,
  SKYLINE_HEIGHTS,
  SKYLINE_MASCOT_SIZE,
  SKYLINE_MASCOT_START,
  SKYLINE_STEP
} from "@/constants/pixel-skyline.constants"

/** Two columns a hop: the mascot's own width. */
const HOP_COLUMNS = 2
/** How far left of the middle the walk may go, on screens with the room. */
const FARTHEST_COLUMN = -34
/** Space kept between the mascot and the edge of the screen. */
const EDGE_GAP = 8

const HOP_MS = 480
const HOP_LIFT = 9
/** How long it stays squashed before and after a hop. */
const SQUASH_MS = 110
/** Rests between hops, in turn: uneven, so it wanders rather than ticks. */
const RESTS_MS = [1100, 700, 1900, 900] as const

type Spot = { x: number; y: number }

/** One hop in the walk's time, from the first squash to the last. */
type Hop = { from: number; to: number }

/** Where the mascot stands on the line left of `column`: on the taller of the two columns under it. */
export function mascotSpot(column: number): Spot {
  const count = SKYLINE_HEIGHTS.length
  const level = (index: number) => SKYLINE_HEIGHTS[((index % count) + count) % count] ?? 0
  return {
    x: column * SKYLINE_COLUMN,
    y: -Math.max(level(column - 1), level(column)) * SKYLINE_STEP
  }
}

/** The spots of one walk, from the start to the far left; `width` is the skyline's own width. */
export function mascotWalk(width: number): Spot[] {
  const leftmost = -(width / 2 - SKYLINE_MASCOT_SIZE / 2 - EDGE_GAP) / SKYLINE_COLUMN
  const spots: Spot[] = []
  for (
    let column: number = SKYLINE_MASCOT_START;
    column >= Math.max(FARTHEST_COLUMN, leftmost);
    column -= HOP_COLUMNS
  ) {
    spots.push(mascotSpot(column))
  }
  return spots
}

/**
 * The walk as keyframes. Sideways and upward moves are apart, so a hop is an even step across and an arc up;
 * played alternately, the same frames bring the mascot back.
 */
export function mascotKeyframes(spots: readonly Spot[]) {
  const across: { at: number; x: number }[] = []
  const up: { at: number; y: number; squash: number; easing: string }[] = []
  const hops: Hop[] = []
  let time = 0
  spots.forEach((spot, index) => {
    const rest = RESTS_MS[index % RESTS_MS.length] ?? RESTS_MS[0]
    across.push({ at: time, x: spot.x }, { at: time + rest, x: spot.x })
    up.push(
      { at: time, y: spot.y, squash: 0.84, easing: "ease-out" },
      { at: time + SQUASH_MS, y: spot.y, squash: 1, easing: "linear" },
      { at: time + rest - SQUASH_MS, y: spot.y, squash: 1, easing: "ease-in" },
      { at: time + rest, y: spot.y, squash: 0.84, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" }
    )
    time += rest
    const next = spots[index + 1]
    if (!next) return
    up.push({
      at: time + HOP_MS / 2,
      y: Math.min(spot.y, next.y) - HOP_LIFT,
      squash: 1,
      easing: "cubic-bezier(0.6, 0, 0.8, 0.4)"
    })
    hops.push({ from: time - SQUASH_MS, to: time + HOP_MS + SQUASH_MS })
    time += HOP_MS
  })
  return {
    duration: time,
    hops,
    across: across.map(({ at, x }) => ({ offset: at / time, translate: `${x}px 0` })),
    up: up.map(({ at, y, squash, easing }) => ({
      offset: at / time,
      transform: `translateY(${y}px) scaleY(${squash})`,
      easing
    }))
  }
}

/** Milliseconds until the mascot stands still, from `time` into the walk; 0 when it already does. */
export function msToLanding(hops: readonly Hop[], time: number, isWalkingBack: boolean): number {
  const hop = hops.find(({ from, to }) => time > from && time < to)
  if (!hop) return 0
  return isWalkingBack ? time - hop.from : hop.to - time
}
