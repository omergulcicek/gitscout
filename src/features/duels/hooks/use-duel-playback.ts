import { useCallback, useEffect, useState } from "react"

import { prefersReducedMotion } from "@/helpers/prefers-reduced-motion"

/** The cards settle in first. */
const START_MS = 900
const BEAT_MS = 640
/** Extra time waits a little longer, so the level score can be read. */
const EXTRA_TIME_MS = 1100
/** Between the last beat and the result. */
const RESULT_MS = 600

/**
 * Plays a duel beat by beat: `beat` is how many are over, `isDone` comes shortly after the last. `skip` jumps to
 * the result and `replay` starts over. Reduced motion shows the result right away. For another pair, remount with `key`.
 */
export function useDuelPlayback(beats: number, rounds: number) {
  // One past the beats is the result.
  const end = beats + 1
  const [position, setPosition] = useState(0)

  useEffect(() => {
    if (position >= end) return
    const reduce = prefersReducedMotion()
    const wait = reduce
      ? 0
      : position === 0
        ? START_MS
        : position === beats
          ? RESULT_MS
          : position === rounds
            ? EXTRA_TIME_MS
            : BEAT_MS
    let timer: number | undefined
    // A link opened in a background tab waits there, or the duel would be over before anyone looks.
    const sync = () => {
      window.clearTimeout(timer)
      if (document.visibilityState === "hidden") return
      timer = window.setTimeout(() => setPosition(reduce ? end : position + 1), wait)
    }
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [position, end, beats, rounds])

  const skip = useCallback(() => setPosition(end), [end])
  const replay = useCallback(() => setPosition(0), [])

  return { beat: Math.min(position, beats), isDone: position >= end, skip, replay }
}
