import { lazy, Suspense } from "react"
import type { ReactNode } from "react"

/** Loaded only where a card shows a portrait, so nobody else fetches its drawings. */
const Portre = lazy(() => import("portre/react").then((module) => ({ default: module.Portre })))

/** How much larger than its box it is drawn, so its own round corners fall outside the box. */
const OVERSIZE = 1.1
/** Share of the box it is moved up by, so the face stands clear of what covers the photo's lower part. */
const LIFT = 0.06

type LivePortraitProps = {
  id: string
  /** For screen readers. */
  title: string
  /** Side of the box it fills, in pixels. */
  size: number
  /** Off inside a link, where a click has to open the page. */
  reactions: boolean
  /** Shown until the portrait's code is here. */
  fallback: ReactNode
}

/** A portre.io portrait in place of a square photo: it blinks, looks at the pointer and answers clicks. */
export function LivePortrait({ id, title, size, reactions, fallback }: LivePortraitProps) {
  const drawn = Math.round(size * OVERSIZE)
  return (
    <Suspense fallback={fallback}>
      <span
        className="absolute block"
        style={{ left: (size - drawn) / 2, top: -Math.round(size * LIFT) }}
      >
        <Portre id={id} title={title} size={drawn} reactions={reactions} />
      </span>
    </Suspense>
  )
}
