/** The shape of an ID from portre.io: a portrait's code, or the name of a ready-made one. */
export const PORTRE_ID_PATTERN = /^[a-z0-9-]{1,64}$/

/** The places people copy an ID from: the address of a portrait, or the code for a site. */
const AROUND_ID = [/[?&]p=([^&#\s]+)/, /\b(?:id|code)=["']([^"']+)["']/]

/** The ID in what was typed or pasted; empty when there is none. Whether such a portrait exists is not checked. */
export function readPortreId(text: string): string {
  const typed = text.trim()
  const found = AROUND_ID.map((pattern) => pattern.exec(typed)?.[1]).find(Boolean)
  return (found ?? typed).toLowerCase()
}
