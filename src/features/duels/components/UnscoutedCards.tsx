import { cn } from "cn"

import type { Rarity } from "@/types/player.types"
import { MINI_SKYLINE, SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"

/** Made-up years, one hex digit a week, so each card has its own skyline. */
const CARDS = [
  { rarity: "bronze", skyline: "1122113211223321123211223211233212112332211232112321" },
  { rarity: "silver", skyline: "2334432345543234565432345676543234565434567654345654" },
  { rarity: "gold", skyline: "3456543567865456789876567898765678a98767889a9876789a" }
] as const satisfies readonly { rarity: Rarity; skyline: string }[]

/** Three cards no one owns yet, one per metal, the gold one in front. Decorative; `className` places the group. */
export function UnscoutedCards({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative", className)}>
      {CARDS.map(({ rarity, skyline }, index) => {
        const colors = SKYLINE_COLORS[rarity]
        const art = { skyline, rarity, shape: MINI_SKYLINE, fluid: true }
        return (
          <div
            key={rarity}
            data-index={index}
            style={{ color: colors.ink, backgroundColor: colors.ground }}
            className="unscouted-card @container absolute top-0 left-1/2 flex w-full flex-col rounded-xl font-card"
          >
            <span className="relative block aspect-[120/108] w-full">
              <SkylineBack {...art} />
              <span
                style={{ backgroundColor: colors.fold }}
                className="absolute inset-x-0 top-0 grid h-[97%] place-items-center rounded-t-xl"
              >
                <GitscoutMark className="mb-[4%] size-[38%] opacity-75" />
              </span>
              <SkylineArt {...art} />
              <span className="absolute top-[0.5%] left-[8%] text-[20cqw] leading-[1.1] font-bold">
                ?
              </span>
            </span>
            {/* Bars where the name and the username would be. */}
            <span className="flex h-[62cqw] flex-col gap-[6cqw] px-[9cqw] pt-[7cqw]">
              <span className="h-[8cqw] w-[62%] bg-current opacity-70" />
              <span className="h-[5cqw] w-[40%] bg-current opacity-35" />
            </span>
          </div>
        )
      })}
    </div>
  )
}
