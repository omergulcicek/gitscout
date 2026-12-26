type RollingLimitOptions = {
  max: number
  windowMs: number
  clock?: () => number
}

/** Allows `max` uses in any `windowMs`. Kept in this server's memory, so every running server has its own count. */
export function createRollingLimit({ max, windowMs, clock = Date.now }: RollingLimitOptions) {
  let uses: number[] = []

  return {
    /** Counts one use and returns true, or returns false when none is left; a refused use is not counted. */
    take(): boolean {
      const now = clock()
      uses = uses.filter((at) => now - at < windowMs)
      if (uses.length >= max) return false
      uses.push(now)
      return true
    }
  }
}
