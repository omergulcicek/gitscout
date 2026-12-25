import type { Rarity } from "@/types/player.types"
import { FULL_SKYLINE, SKYLINE_COLORS } from "@/constants/skyline-card.constants"
import type { SkylineColors, SkylineShape } from "@/constants/skyline-card.constants"

import { skylineArt } from "@/helpers/card/skyline"

type SkylineArtProps = {
  skyline: string
  rarity: Rarity
  /** A special card's own colours instead of the rarity's. */
  colors?: SkylineColors
  shape?: SkylineShape
  /** Scales with the box it lies in, for the site's cards of varying width; the PNGs draw at the shape's own size. */
  fluid?: boolean
}

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`

/**
 * Both layers are larger than the card by its bleed; Satori cuts a drawing at its own box. A drawing that ends
 * above the text gets no room below, so nothing of it lands on the text's ground. `cut` shortens a layer.
 */
function layer({ width, height, bleed, radius }: SkylineShape, fluid = false, cut = 0) {
  const full = { width: width + bleed * 2, height: height + bleed * (radius > 0 ? 2 : 1) - cut }
  return {
    "aria-hidden": true,
    ...(fluid ? {} : full),
    viewBox: `${-bleed} ${-bleed} ${full.width} ${full.height}`,
    style: {
      position: "absolute",
      top: fluid ? percent(-bleed, height) : -bleed,
      left: fluid ? percent(-bleed, width) : -bleed,
      ...(fluid ? { width: percent(full.width, width), height: percent(full.height, height) } : {}),
      // Tailwind's base style caps drawings at their parent's width.
      maxWidth: "none",
      pointerEvents: "none"
    }
  } as const
}

/** Widths of the strokes that add up to the soft shadow on the photo: a blur filter would cost more to draw. */
const SHADOW = [9, 6, 3]

/** Under the photo: the folds, and on Icon, whose card is black, the gold line around the whole outline. */
export function SkylineBack({
  skyline,
  rarity,
  colors = SKYLINE_COLORS[rarity],
  shape = FULL_SKYLINE,
  fluid
}: SkylineArtProps) {
  const art = skylineArt(skyline, shape)
  const { width, height, radius } = shape
  // Only the full card's drawing covers the whole card; the smaller ones outline the rest themselves.
  const card =
    radius > 0
      ? `M28 0H${width - 28}A28 28 0 0 1 ${width} 28V${height - 28}A28 28 0 0 1 ${width - 28} ${height}H28A28 28 0 0 1 0 ${height - 28}V28A28 28 0 0 1 28 0z`
      : ""
  // Ends a pixel early above the text, or the outline's own bottom line would show there.
  return (
    <svg {...layer(shape, fluid, radius > 0 ? 0 : 1)}>
      {colors.outlined ? (
        <path d={art.ground + card} fill="none" stroke={colors.edge} strokeWidth={3} />
      ) : null}
      <path d={art.folds} fill={colors.fold} />
    </svg>
  )
}

/**
 * The card's ground over the photo: the last 52 weeks as columns, the plate behind the rating and the mascot on
 * the busiest week. Decorative. Plain SVG with inline colours, so the site and Satori draw the same shape.
 */
export function SkylineArt({
  skyline,
  rarity,
  colors = SKYLINE_COLORS[rarity],
  shape = FULL_SKYLINE,
  fluid
}: SkylineArtProps) {
  const art = skylineArt(skyline, shape)
  return (
    <svg {...layer(shape, fluid)}>
      {SHADOW.map((width) => (
        <path
          key={width}
          d={art.relief}
          fill="none"
          stroke="#000000"
          strokeOpacity={0.12}
          strokeWidth={(width * shape.block) / FULL_SKYLINE.block}
        />
      ))}
      <path d={art.ground} fill={colors.ground} />
      <path d={art.edges} fill={colors.edge} />
      {art.mascot ? (
        <>
          <path d={art.halo} fill={colors.halo ?? colors.edge} />
          <path
            d={art.mascot}
            fill={colors.mascot ?? (colors.outlined ? colors.ground : colors.ink)}
          />
        </>
      ) : null}
    </svg>
  )
}
