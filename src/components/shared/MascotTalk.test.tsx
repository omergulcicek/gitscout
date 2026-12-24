import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { MascotTalk } from "@/components/shared/MascotTalk"
import * as m from "@/paraglide/messages.js"

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(), trackFeatureOnce: vi.fn() }))

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("MascotTalk", () => {
  it("invites to star on the second click, closes on the third and holds the walk meanwhile", () => {
    const letGo = vi.fn()
    const hold = vi.fn(() => letGo)
    render(<MascotTalk hold={hold} flee={() => {}} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })

    fireEvent.click(mascot)
    expect(screen.getByText(m.mascot_busy())).toBeInTheDocument()
    expect(hold).toHaveBeenCalledOnce()
    fireEvent.click(mascot)
    expect(screen.getByText(m.mascot_star(), { exact: false })).toBeInTheDocument()
    expect(letGo).not.toHaveBeenCalled()
    fireEvent.click(mascot)
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    expect(letGo).toHaveBeenCalledOnce()
  })

  it("moves on to the invitation by itself, then runs off with the pointer still on it", () => {
    vi.useFakeTimers()
    const letGo = vi.fn()
    const flee = vi.fn()
    render(<MascotTalk hold={() => letGo} flee={flee} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })
    fireEvent.pointerEnter(mascot, { pointerType: "mouse" })
    fireEvent.click(mascot, { detail: 1 })
    act(() => vi.advanceTimersByTime(2600))
    expect(screen.getByText(m.mascot_star(), { exact: false })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(5700))
    expect(letGo).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(400))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    expect(letGo).toHaveBeenCalledOnce()
    expect(flee).toHaveBeenCalledOnce()
  })

  it("keeps the invitation open while someone is on it", () => {
    vi.useFakeTimers()
    render(<MascotTalk hold={() => () => {}} flee={() => {}} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })
    fireEvent.click(mascot, { detail: 1 })
    act(() => vi.advanceTimersByTime(2600))
    fireEvent.pointerEnter(screen.getByRole("dialog"))
    act(() => vi.advanceTimersByTime(20_000))
    expect(mascot).toHaveAttribute("aria-expanded", "true")
  })

  it("grumbles by itself without inviting or moving the focus, and stops once it was clicked", () => {
    vi.useFakeTimers()
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(100, 100, 24, 24)
    )
    vi.stubGlobal("matchMedia", () => ({ matches: false }))
    render(<MascotTalk hold={() => () => {}} flee={() => {}} grumbles />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })
    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText(m.mascot_busy())).toBeInTheDocument()
    expect(document.body).toHaveFocus()
    act(() => vi.advanceTimersByTime(2600))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    expect(document.body).toHaveFocus()

    act(() => vi.advanceTimersByTime(60_000))
    expect(mascot).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(mascot, { detail: 1 })
    expect(screen.getByText(m.mascot_star(), { exact: false })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(6100))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    act(() => vi.advanceTimersByTime(120_000))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
  })
})
