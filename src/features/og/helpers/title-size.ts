const MAX_SIZE = 64
/** The 1200px picture without its 64px safe area and 20px of air on each side. */
const MAX_WIDTH = 1032

/** Advance widths of Oxanium ExtraBold in em, by letter; Satori can't be asked how wide a text came out. */
const ADVANCES: readonly [string, number][] = [
  [" ", 0.24],
  ["'’.,·!:ijıİIl", 0.33],
  ["()-rft", 0.43],
  ["scz", 0.53],
  ["mwM", 0.91],
  ["W", 0.97],
  ["ABCDGHKNOPQRUVXÇÖÜŞĞ", 0.7]
]
const OTHER = 0.61
/** Letter spacing of the title, in em. */
export const TITLE_TRACKING = -0.025

/** The title's type size: full size when it fits on one line, else as much smaller as it needs. */
export function titleSize(text: string): number {
  const ems = [...text].reduce(
    (sum, letter) =>
      sum +
      TITLE_TRACKING +
      (ADVANCES.find(([letters]) => letters.includes(letter === "\u00a0" ? " " : letter))?.[1] ??
        OTHER),
    0
  )
  return Math.min(MAX_SIZE, Math.floor(MAX_WIDTH / Math.max(ems, 1)))
}
