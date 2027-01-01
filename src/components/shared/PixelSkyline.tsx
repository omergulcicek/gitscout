import { useId } from "react"

import { cn } from "cn"

import {
  SKYLINE_COLUMN,
  SKYLINE_HEIGHTS,
  SKYLINE_MASCOT_SIZE,
  SKYLINE_MASCOT_START,
  SKYLINE_STEP
} from "@/constants/pixel-skyline.constants"

import { mascotSpot } from "@/helpers/skyline-walk"

import { useMascotWalk } from "@/hooks/use-mascot-walk"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { MascotTalk } from "@/components/shared/MascotTalk"

const EDGE = 2
const WIDTH = SKYLINE_HEIGHTS.length * SKYLINE_COLUMN
const TALLEST = Math.max(...SKYLINE_HEIGHTS) * SKYLINE_STEP
const HEIGHT = 72

const START = mascotSpot(SKYLINE_MASCOT_START)

type PixelSkylineProps = {
  /** Text colour is the light edge, `--skyline-ground` the fill; the default fill is the card surface. */
  className?: string
  /** `wide` hides the mascot below `lg`, where it would walk behind the text. */
  mascot?: "always" | "wide"
  /** The mascot can be clicked and says a line. */
  talks?: boolean
  /** Now and then the mascot that talks grumbles by itself, so visitors notice it can be clicked. */
  grumbles?: boolean
}

/**
 * The card's skyline across the whole width of its parent, counted from the middle so it looks the same on every
 * screen, with the mascot hopping slowly along its steps. The columns are a fixed drawing, not anyone's year.
 * Decorative unless it `talks`; its height is `h-18` (72px).
 */
export function PixelSkyline({
  className,
  mascot = "always",
  talks = false,
  grumbles = false
}: PixelSkylineProps) {
  const id = useId()
  const { skyline, across, up, hold, flee } = useMascotWalk()
  return (
    <div
      ref={skyline}
      aria-hidden={!talks || undefined}
      className={cn("pointer-events-none relative h-18 w-full overflow-hidden", className)}
    >
      <svg aria-hidden width="100%" height={HEIGHT} className="absolute inset-0">
        <defs>
          <pattern id={id} width={WIDTH} height={HEIGHT} patternUnits="userSpaceOnUse">
            {SKYLINE_HEIGHTS.map((level, index) => (
              <g key={index} shapeRendering="crispEdges">
                <rect
                  x={index * SKYLINE_COLUMN}
                  y={HEIGHT - level * SKYLINE_STEP}
                  width={SKYLINE_COLUMN}
                  height={level * SKYLINE_STEP}
                  fill="var(--skyline-ground, var(--card))"
                />
                <rect
                  x={index * SKYLINE_COLUMN}
                  y={HEIGHT - level * SKYLINE_STEP}
                  width={SKYLINE_COLUMN}
                  height={EDGE}
                  fill="currentColor"
                />
              </g>
            ))}
          </pattern>
        </defs>
        {/* Drawn from the middle outwards: a nested drawing moves the pattern's origin there. */}
        <svg x="50%" overflow="visible">
          <rect
            x={-WIDTH * 6}
            y={HEIGHT - TALLEST}
            width={WIDTH * 12}
            height={TALLEST}
            fill={`url(#${id})`}
          />
        </svg>
      </svg>
      {/* Two boxes, so the step across and the hop up can each have their own pace. */}
      <span
        ref={across}
        style={{ marginLeft: -SKYLINE_MASCOT_SIZE / 2, translate: `${START.x}px 0` }}
        className={cn("absolute bottom-0 left-1/2", mascot === "wide" && "max-lg:hidden")}
      >
        <span
          ref={up}
          style={{ transform: `translateY(${START.y}px)` }}
          className="block origin-bottom"
        >
          {talks ? (
            <MascotTalk hold={hold} flee={flee} grumbles={grumbles} />
          ) : (
            <GitscoutMark
              width={SKYLINE_MASCOT_SIZE}
              height={SKYLINE_MASCOT_SIZE}
              className="block text-(--skyline-mascot,#edc04a)"
            />
          )}
        </span>
      </span>
    </div>
  )
}
