import type { ReactNode } from "react"

import { PLAYER_CARD_SIZE } from "@/constants/card-size.constants"
import { SKYLINE_CANVAS } from "@/constants/skyline-card.constants"

/** Room around a skyline card where the picture ends right at it. Rendered with Satori and in the README preview. */
export function OgCardCanvas({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexShrink: 0,
        width: SKYLINE_CANVAS.width,
        height: SKYLINE_CANVAS.height
      }}
    >
      <div
        style={{
          position: "absolute",
          top: (SKYLINE_CANVAS.height - PLAYER_CARD_SIZE.height) / 2,
          left: (SKYLINE_CANVAS.width - PLAYER_CARD_SIZE.width) / 2,
          display: "flex"
        }}
      >
        {children}
      </div>
    </div>
  )
}
