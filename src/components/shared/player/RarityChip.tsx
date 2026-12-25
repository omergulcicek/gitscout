import { cn } from "cn"

import type { Rarity } from "@/types/player.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { rarityLabel } from "@/helpers/player-text"

type RarityChipProps = {
  ovr: number
  rarity: Rarity
  /** `sm`: tight places such as search lists. */
  size?: "sm" | "md"
  /** Text shown in place of the score (e.g. "75–89"); the card width grows with the text. */
  label?: string
}

/**
 * Overall score as the smallest form of the card: the plate behind the rating, in the rarity's flat colour with
 * its light edge and stepped corners. The card type's name is in the tooltip and for screen readers.
 */
export function RarityChip({ ovr, rarity, size = "md", label }: RarityChipProps) {
  const { ground, edge, accent } = SKYLINE_COLORS[rarity]
  return (
    <span data-rarity={rarity} title={rarityLabel(rarity)} className="inline-flex shrink-0">
      <span
        style={{ backgroundColor: edge }}
        className={cn("pixel-corners inline-flex", size === "md" ? "p-0.5" : "p-[1.5px]")}
      >
        {/* Highlighting a list item changes the color of all its children; the score must stay in the card color. */}
        <span
          style={{ "--chip-ink": accent, backgroundColor: ground }}
          className={cn(
            "pixel-corners flex items-center justify-center font-card font-bold text-(--chip-ink)! tabular-nums",
            size === "md" ? "h-8 min-w-9 text-base" : "h-6 min-w-7 text-xs",
            label && "px-2"
          )}
        >
          {label ?? ovr}
        </span>
      </span>
      <span className="sr-only"> ({rarityLabel(rarity)})</span>
    </span>
  )
}
