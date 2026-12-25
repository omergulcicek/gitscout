import { useEffect, useRef } from "react"
import type { RefObject } from "react"

import { avatarSrc } from "@/helpers/avatar-src"

/** Draws the card's picture; first without the photo, then again once it has loaded. */
export type PaintCard = (context: CanvasRenderingContext2D, image: HTMLImageElement | null) => void

/**
 * Paints a card on a canvas in the browser. `paint` must stay the same between renders while its card does, or the
 * photo is read again. On the server the canvas is empty and the card shows its plain colours.
 */
export function useCardArt(url: string, paint: PaintCard): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = ref.current?.getContext("2d")
    if (!context) return
    paint(context, null)
    const image = new Image()
    // The canvas must stay readable: GitHub avatars answer with open CORS.
    image.crossOrigin = "anonymous"
    image.onload = () => paint(context, image)
    image.src = avatarSrc(url, 230)
    return () => {
      image.onload = null
    }
  }, [url, paint])
  return ref
}
