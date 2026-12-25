import { FONT_5X7 } from "@/constants/bitmap-font.constants"

import { layoutBitmapText } from "@/helpers/card/bitmap-layout"
import { fitCardName } from "@/helpers/card/card-name"

/** A stable number from a login: each player's card is the same on every visit. */
export function loginSeed(text: string): number {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619)
  return value >>> 0
}

/** Names keep their own case rules: Turkish ones uppercase i to İ, every other name the English way. */
export const nameLocale = (name: string) => (/[çğıöşüÇĞİÖŞÜ]/.test(name) ? "tr" : "en")

/** The name on the pixel card: big when it fits `room` px, else shortened like on the regular card and smaller. */
export function fitPixelName(name: string, room: number): { text: string; scale: number } {
  const layout = layoutBitmapText(name, nameLocale(name), { font: FONT_5X7 })
  if (layout && layout.width * 3 <= room) return { text: name, scale: 3 }
  // The font has no ellipsis.
  return { text: fitCardName(name, "full").replace("…", "."), scale: 2 }
}
