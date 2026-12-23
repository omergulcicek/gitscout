import { cn } from "cn"

import type { Rarity } from "@/types/player.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

const FAN_RARITIES: Rarity[] = ["bronze", "silver", "gold", "icon"]

/**
 * A small fan of unrevealed cards in every rarity, for the get-your-card boxes. It spreads wider while the
 * surrounding `.cta-band` is hovered; `className` places and sizes it.
 */
export function CtaCardFan({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("h-16 w-12", className)}>
      {FAN_RARITIES.map((rarity, index) => (
        <div
          key={rarity}
          data-rarity={rarity}
          className="cta-fan-card pixel-corners absolute top-0 left-1/2 p-0.5 [--step:3px]"
          style={{ "--fan-index": index - 1.5, backgroundColor: SKYLINE_COLORS[rarity].edge }}
        >
          <div
            style={{
              color: SKYLINE_COLORS[rarity].accent,
              backgroundColor: SKYLINE_COLORS[rarity].ground
            }}
            className="pixel-corners grid h-14 w-10 place-items-center font-card text-lg font-bold [--step:3px]"
          >
            ?
          </div>
        </div>
      ))}
    </div>
  )
}
