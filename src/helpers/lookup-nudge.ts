const storageKey = (login: string) => `gitscout:lookup-nudge:${login.toLowerCase()}`

/** Whether this browser was already offered to verify this card after looking it up; true where storage is blocked. */
export function hasSeenLookupNudge(login: string): boolean {
  try {
    return localStorage.getItem(storageKey(login)) !== null
  } catch {
    // Blocked storage can't remember a dismissal, so the offer isn't shown at all rather than on every lookup.
    return true
  }
}

/** Remembers that the offer was shown, so looking the same card up again doesn't repeat it. */
export function rememberLookupNudge(login: string): void {
  try {
    localStorage.setItem(storageKey(login), "1")
  } catch {
    // Blocked or full storage: hasSeenLookupNudge already reads that as seen.
  }
}
