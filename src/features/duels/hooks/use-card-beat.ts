import { useEffect, useRef } from "react"

import type { DuelSide } from "@/helpers/duel"
import { prefersReducedMotion } from "@/helpers/prefers-reduced-motion"

/** Just under a beat, so one move settles before the next begins. */
const NUDGE_MS = 600

/** Moves a card with each beat: it leans toward the middle on the ones it takes and dims a little on the others. */
export function useCardBeat<T extends HTMLElement>(
  side: DuelSide,
  beat: number,
  taker: DuelSide | null
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const card = ref.current
    if (!card || beat === 0 || taker === null || typeof card.animate !== "function") return
    if (prefersReducedMotion()) return
    const inward = side === "left" ? 1 : -1
    const frames =
      taker === side
        ? [
            { transform: "none" },
            { transform: `translateX(${inward * 5}px)`, offset: 0.4 },
            { transform: "none" }
          ]
        : [
            { filter: "brightness(1)" },
            { filter: "brightness(0.82)", offset: 0.4 },
            { filter: "brightness(1)" }
          ]
    const animation = card.animate(frames, {
      duration: NUDGE_MS,
      easing: "ease-in-out"
    })
    return () => animation.cancel()
  }, [side, beat, taker])

  return ref
}
