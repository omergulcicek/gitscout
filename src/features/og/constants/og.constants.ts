/** Colors shared by the link previews drawn with Satori; the static pictures in `public/og-pages` use the same. */
export const OG_GOLD = "#ffd766"
export const OG_LEAD = "#c3c8d0"
export const OG_MUTED = "#a5abb5"
export const OG_DIM = "#7d838d"
export const OG_RULE = "rgba(255,255,255,0.08)"
export const OG_PANEL = "#15171b"

/** The scene's band between the title block and the address, the same on every picture. */
export const OG_SCENE = { top: 211, height: 300 } as const
/** Width of the 340px card canvas on a preview; a 2:3 card this wide fills the scene's height. */
export const OG_CARD_WIDTH = 200
