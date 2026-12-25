import type { ReactNode } from "react"

import { cn } from "cn"

import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"

/** Places a podium has. */
export const PODIUM_SIZE = 3

/** First, second and third; read in that order, drawn with the first in the middle. */
const COLORS = [SKYLINE_COLORS.gold, SKYLINE_COLORS.silver, SKYLINE_COLORS.bronze] as const
const ORDER = ["order-2", "order-1", "order-3"] as const

export const podiumOrder = (index: number) => ORDER[index]

/** The lowest step still holds its place and score; the rest of a step's height is its share of the best score. */
const STEP = { base: 88, share: 96, block: 4 } as const

const stepHeight = (score: number, best: number) => {
  const height = STEP.base + (best > 0 ? score / best : 0) * STEP.share
  return Math.round(height / STEP.block) * STEP.block
}

type PodiumStepProps = {
  /** 0 for the first place. */
  index: number
  score: number
  best: number
  /** Where the mascot stands on the first step. */
  mascotClassName?: string
  /** What stands under the place number. */
  children: ReactNode
}

/** One step of a podium, as high as its score, with the mascot on the first. */
export function PodiumStep({ index, score, best, mascotClassName, children }: PodiumStepProps) {
  const colors = COLORS[index]
  if (!colors) return null
  return (
    <span
      style={{
        height: stepHeight(score, best),
        color: colors.ink,
        backgroundColor: colors.ground,
        borderColor: colors.edge
      }}
      className="relative flex w-full flex-col items-center justify-between border-t-4 pt-2 pb-3 font-card"
    >
      {index === 0 ? (
        <GitscoutMark
          style={{ color: colors.ground }}
          className={cn("absolute bottom-[calc(100%+4px)] size-5 sm:size-6", mascotClassName)}
        />
      ) : null}
      <span className="text-3xl leading-none font-bold">{index + 1}</span>
      {children}
    </span>
  )
}

/** A step nobody stands on yet. */
export function OpenPodiumStep({ children }: { children?: ReactNode }) {
  return (
    <span
      style={{ height: STEP.base }}
      className="grid w-full place-items-center border-t-4 border-muted-foreground/40 bg-muted text-muted-foreground"
    >
      {children}
    </span>
  )
}
