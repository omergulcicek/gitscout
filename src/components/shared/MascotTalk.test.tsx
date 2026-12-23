import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { MascotTalk } from "@/components/shared/MascotTalk"
import * as m from "@/paraglide/messages.js"

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn(), trackFeatureOnce: vi.fn() }))

afterEach(() => vi.useRealTimers())

describe("MascotTalk", () => {
  it("says goodbye on the second click, closes on the third and holds the walk meanwhile", () => {
    const letGo = vi.fn()
    const hold = vi.fn(() => letGo)
    render(<MascotTalk hold={hold} flee={() => {}} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })

    fireEvent.click(mascot)
    expect(screen.getByText(m.mascot_star(), { exact: false })).toBeInTheDocument()
    expect(hold).toHaveBeenCalledOnce()
    fireEvent.click(mascot)
    expect(screen.getByText(m.mascot_bye())).toBeInTheDocument()
    expect(letGo).not.toHaveBeenCalled()
    fireEvent.click(mascot)
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    expect(letGo).toHaveBeenCalledOnce()
  })

  it("closes by itself when nobody is on the bubble", () => {
    vi.useFakeTimers()
    render(<MascotTalk hold={() => () => {}} flee={() => {}} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })
    fireEvent.click(mascot, { detail: 1 })
    expect(mascot).toHaveAttribute("aria-expanded", "true")
    act(() => vi.advanceTimersByTime(6100))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
  })

  it("runs off two seconds after the goodbye, with the pointer still on it", () => {
    vi.useFakeTimers()
    const letGo = vi.fn()
    const flee = vi.fn()
    render(<MascotTalk hold={() => letGo} flee={flee} />)
    const mascot = screen.getByRole("button", { name: m.mascot_talk() })
    fireEvent.pointerEnter(mascot, { pointerType: "mouse" })
    fireEvent.click(mascot, { detail: 1 })
    fireEvent.click(mascot, { detail: 1 })
    act(() => vi.advanceTimersByTime(1900))
    expect(letGo).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(200))
    expect(mascot).toHaveAttribute("aria-expanded", "false")
    expect(letGo).toHaveBeenCalledOnce()
    expect(flee).toHaveBeenCalledOnce()
  })
})
