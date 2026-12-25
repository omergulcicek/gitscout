import { SKY_STARS, SKY_TWINKLES } from "@/constants/pixel-sky.constants"

type PixelSkyProps = {
  /** For a page without a skyline: the dawn hangs from the header and only the stars beside the content stay. */
  hanging?: boolean
  /** Off where snow already falls, or on a small frame full of text. */
  stars?: boolean
}

/** Percent of the screen at each side that a page's content leaves free. */
const SIDE = 12

const isBeside = ({ x }: { x: number }) => x < SIDE || x > 100 - SIDE

/**
 * The sky over the pixel skyline: a dithered dawn in the card's colour, a few square stars and a rare shooting
 * star. It is all markup and CSS, so it is there at first paint and runs no script. Its box is the parent's.
 */
export function PixelSky({ hanging = false, stars: hasStars = true }: PixelSkyProps) {
  const stars = hanging ? SKY_STARS.filter(isBeside) : SKY_STARS
  const twinkles = hanging ? SKY_TWINKLES.filter(isBeside) : SKY_TWINKLES
  return (
    <div aria-hidden data-hanging={hanging || undefined} className="pixel-sky">
      <div className="pixel-sky-dawn" />
      {hasStars ? (
        <>
          <svg width="100%" height="100%" className="pixel-sky-stars" shapeRendering="crispEdges">
            {stars.map(({ x, y, size, level }) => (
              <rect
                key={`${x}-${y}`}
                x={`${x}%`}
                y={`${y}%`}
                width={size}
                height={size}
                data-level={level}
              />
            ))}
          </svg>
          {twinkles.map(({ x, y, size }) => (
            <span
              key={`${x}-${y}`}
              style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
              className="pixel-sky-twinkle"
            />
          ))}
          <span className="pixel-sky-shooting" />
        </>
      ) : null}
    </div>
  )
}
