import type { ComponentProps, ReactNode } from "react"

import { PLAYER_CARD_SIZE } from "@/constants/card-size.constants"
import { SKYLINE_CANVAS } from "@/constants/skyline-card.constants"

import { playerCountry } from "@/helpers/player-country"

import { OgPlayerCard } from "@/components/shared/player/OgPlayerCard"
import { ogFlagSrc } from "@/features/og/components/OgFlag"
import { OG_CARD_WIDTH, OG_GOLD, OG_SCENE } from "@/features/og/constants/og.constants"

const SCALE = OG_CARD_WIDTH / SKYLINE_CANVAS.width

/** A player's whole card at the size the scenes use, with the owner's flag. */
export function OgSceneCard(props: Omit<ComponentProps<typeof OgPlayerCard>, "flag">) {
  const country = playerCountry(props.player)
  return (
    <CardSlot>
      <OgPlayerCard {...props} flag={country ? ogFlagSrc(country) : undefined} />
    </CardSlot>
  )
}

/** The opponent nobody has picked yet: an empty card with a question mark. */
export function OgMysteryCard() {
  return (
    <CardSlot>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: PLAYER_CARD_SIZE.width,
          height: PLAYER_CARD_SIZE.height,
          flexShrink: 0,
          borderRadius: 28,
          boxSizing: "border-box",
          border: "5px dashed #4a4f58",
          backgroundColor: "#121316",
          color: OG_GOLD,
          fontSize: 200,
          fontWeight: 800,
          lineHeight: 1
        }}
      >
        ?
      </div>
    </CardSlot>
  )
}

/** Scaling leaves an element's own room as it was, so the card is hung in a box of its drawn size. */
function CardSlot({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexShrink: 0,
        width: OG_CARD_WIDTH,
        height: OG_SCENE.height
      }}
    >
      <div
        style={{
          position: "absolute",
          top: (OG_SCENE.height - PLAYER_CARD_SIZE.height) / 2,
          left: (OG_CARD_WIDTH - PLAYER_CARD_SIZE.width) / 2,
          display: "flex",
          // Sized by hand: Satori would squeeze it into the box and scale around the wrong middle.
          width: PLAYER_CARD_SIZE.width,
          height: PLAYER_CARD_SIZE.height,
          transform: `scale(${SCALE})`
        }}
      >
        {children}
      </div>
    </div>
  )
}
