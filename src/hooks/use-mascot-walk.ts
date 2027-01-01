import { useCallback, useEffect, useRef } from "react"

import { mascotKeyframes, mascotWalk, msToLanding } from "@/helpers/skyline-walk"

/** After a goodbye it runs off: this many times its usual pace, for this long. */
const FLEE_PACE = 3
const FLEE_MS = 2500

/**
 * Walks the mascot along the skyline: `skyline` goes on the drawing, `across` and `up` on two nested boxes around
 * the mascot. `hold` stops it once it stands and returns the way to let it go on; `flee` hurries it for a moment.
 * It runs only while the skyline is on screen, and not at all for visitors who ask for less motion.
 */
export function useMascotWalk() {
  const skyline = useRef<HTMLDivElement>(null)
  const across = useRef<HTMLSpanElement>(null)
  const up = useRef<HTMLSpanElement>(null)
  const holding = useRef<(isHeld: boolean) => void>(null)
  const fleeing = useRef<() => void>(null)

  useEffect(() => {
    const box = skyline.current
    if (!box || typeof box.animate !== "function") return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    let animations: Animation[] = []
    let hops: ReturnType<typeof mascotKeyframes>["hops"] = []
    let width = 0
    let visible = false
    let held = false
    let landing: ReturnType<typeof setTimeout> | undefined
    let calming: ReturnType<typeof setTimeout> | undefined

    const sync = () => {
      clearTimeout(landing)
      for (const animation of animations) {
        if (visible && !held) animation.play()
        else animation.pause()
      }
    }
    // A hop under way ends first, or the mascot would hang in the air.
    const land = () => {
      const { progress, currentIteration, duration } =
        animations[0]?.effect?.getComputedTiming() ?? {}
      const time = (progress ?? 0) * Number(duration ?? 0)
      return msToLanding(hops, time, (currentIteration ?? 0) % 2 === 1)
    }
    holding.current = (isHeld) => {
      held = isHeld
      clearTimeout(landing)
      const wait = held && visible ? land() : 0
      if (wait > 0) landing = setTimeout(sync, wait)
      else sync()
    }

    const pace = (rate: number) => {
      for (const animation of animations) animation.updatePlaybackRate(rate)
    }
    fleeing.current = () => {
      clearTimeout(calming)
      pace(FLEE_PACE)
      calming = setTimeout(() => pace(1), FLEE_MS)
    }

    const stop = () => {
      for (const animation of animations) animation.cancel()
      animations = []
    }
    const start = () => {
      stop()
      const spots = mascotWalk(width)
      if (still.matches || !across.current || !up.current || spots.length < 2) return
      const walk = mascotKeyframes(spots)
      hops = walk.hops
      const timing = {
        duration: walk.duration,
        iterations: Infinity,
        direction: "alternate"
      } as const
      animations = [
        across.current.animate(walk.across, timing),
        up.current.animate(walk.up, timing)
      ]
      sync()
    }

    const resize = new ResizeObserver(() => {
      if (box.clientWidth === width) return
      width = box.clientWidth
      start()
    })
    const view = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      sync()
    })
    resize.observe(box)
    view.observe(box)
    still.addEventListener("change", start)
    return () => {
      resize.disconnect()
      view.disconnect()
      still.removeEventListener("change", start)
      clearTimeout(landing)
      clearTimeout(calming)
      holding.current = null
      fleeing.current = null
      stop()
    }
  }, [])

  const hold = useCallback(() => {
    holding.current?.(true)
    return () => holding.current?.(false)
  }, [])

  const flee = useCallback(() => fleeing.current?.(), [])

  return { skyline, across, up, hold, flee }
}
