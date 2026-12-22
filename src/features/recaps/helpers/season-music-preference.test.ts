import { afterEach, describe, expect, it, vi } from "vitest"

import { SEASON_MUSIC_STORAGE_KEY } from "@/features/recaps/constants/season-music.constants"
import {
  readMusicPreference,
  rememberMusicPreference
} from "@/features/recaps/helpers/season-music-preference"

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe("season music preference", () => {
  it("plays on a first visit", () => {
    expect(readMusicPreference()).toBe(true)
  })

  it("remembers that the music was turned off", () => {
    rememberMusicPreference(false)
    expect(localStorage.getItem(SEASON_MUSIC_STORAGE_KEY)).toBe("off")
    expect(readMusicPreference()).toBe(false)
  })

  it("forgets the choice once the music is turned back on", () => {
    rememberMusicPreference(false)
    rememberMusicPreference(true)
    expect(localStorage.getItem(SEASON_MUSIC_STORAGE_KEY)).toBeNull()
    expect(readMusicPreference()).toBe(true)
  })

  it("plays where storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked")
    })
    expect(readMusicPreference()).toBe(true)
  })

  it("doesn't throw when the choice can't be saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full")
    })
    expect(() => rememberMusicPreference(false)).not.toThrow()
  })
})
