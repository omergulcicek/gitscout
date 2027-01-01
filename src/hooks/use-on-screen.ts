import { useEffect, useState } from "react"
import type { RefObject } from "react"

/**
 * Whether the element is on screen, for work that should wait until it is seen; false until the first check. For CSS
 * loops, `usePauseOffscreen` does the same without a render.
 */
export function useOnScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false)

  useEffect(() => {
    const element = ref.current
    // Missing in jsdom and very old browsers, where the element then stays at rest.
    if (!element || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setIsOnScreen(entry.isIntersecting)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return isOnScreen
}
