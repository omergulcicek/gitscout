import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useDuelPlayback } from "@/features/duels/hooks/use-duel-playback"

describe("useDuelPlayback", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  /** Runs one waiting step at a time: each is set only after the last one has rendered. */
  const next = () => act(() => vi.runOnlyPendingTimers())

  it("plays every beat, then shows the result", () => {
    const { result } = renderHook(() => useDuelPlayback(7, 6))
    expect(result.current).toMatchObject({ beat: 0, isDone: false })
    for (let beat = 1; beat <= 7; beat += 1) {
      next()
      expect(result.current).toMatchObject({ beat, isDone: false })
    }
    next()
    expect(result.current).toMatchObject({ beat: 7, isDone: true })
    expect(vi.getTimerCount()).toBe(0)
  })

  it("skips to the result and replays from the start", () => {
    const { result } = renderHook(() => useDuelPlayback(6, 6))
    act(() => result.current.skip())
    expect(result.current).toMatchObject({ beat: 6, isDone: true })
    act(() => result.current.replay())
    expect(result.current).toMatchObject({ beat: 0, isDone: false })
    next()
    expect(result.current.beat).toBe(1)
  })

  it("waits while the tab is in the background", () => {
    const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden")
    const { result } = renderHook(() => useDuelPlayback(6, 6))
    expect(vi.getTimerCount()).toBe(0)
    visibility.mockReturnValue("visible")
    act(() => void document.dispatchEvent(new Event("visibilitychange")))
    next()
    expect(result.current.beat).toBe(1)
    visibility.mockRestore()
  })

  it("starts over after the result when it loops", () => {
    const { result } = renderHook(() => useDuelPlayback(6, 6, { isLooping: true }))
    act(() => result.current.skip())
    expect(result.current.isDone).toBe(true)
    next()
    expect(result.current).toMatchObject({ beat: 0, isDone: false })
  })

  it("holds its place while paused", () => {
    const { result, rerender } = renderHook(
      ({ isPaused }) => useDuelPlayback(6, 6, { isLooping: true, isPaused }),
      { initialProps: { isPaused: true } }
    )
    expect(vi.getTimerCount()).toBe(0)
    rerender({ isPaused: false })
    next()
    expect(result.current.beat).toBe(1)
  })

  it("shows the result right away under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }))
    const { result } = renderHook(() => useDuelPlayback(6, 6))
    act(() => vi.advanceTimersByTime(0))
    expect(result.current).toMatchObject({ beat: 6, isDone: true })
  })
})
