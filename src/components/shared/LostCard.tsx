import { BADGE_SIGNATURE } from "@/constants/badge.constants"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import * as m from "@/paraglide/messages.js"

const COLORS = SKYLINE_COLORS.gold
/** No weeks at all: the skyline lies flat. */
const EMPTY_YEAR = ""

const STAT_LABELS = [
  m.stat_short_act,
  m.stat_short_imp,
  m.stat_short_com,
  m.stat_short_rep,
  m.stat_short_con,
  m.stat_short_exp
] as const

type LostCardProps = {
  /** Shown where a player's name would be, e.g. "@octocat". */
  name: string
  /** The line under the name, where a player's title would be. */
  subtitle: string
}

/**
 * A gold card rated 404 for "not found" pages. It mirrors the 2027 card (`SkylineCard`)
 * but stays decorative, so it doesn't need a real player.
 */
export function LostCard({ name, subtitle }: LostCardProps) {
  return (
    // Same rarity scope and glow as a player card on its own page; smaller on phones so the form stays close.
    <div aria-hidden data-rarity="gold" className="relative flex justify-center max-md:[zoom:0.8]">
      <div className="scout-card-glow pointer-events-none absolute inset-x-3 -top-2 -bottom-10" />
      <figure
        data-rarity="gold"
        data-design="2027"
        style={{
          "--card-ink": COLORS.ink,
          "--card-muted": COLORS.muted,
          backgroundColor: COLORS.ground
        }}
        className="lost-card scout-card relative h-120 w-80 shrink-0 rounded-[28px] font-card max-[351px]:[zoom:0.9]"
      >
        <SkylineBack skyline={EMPTY_YEAR} rarity="gold" />
        {/* Where the photo would be: the mascot, since there is no one to show. */}
        <div
          style={{ backgroundColor: COLORS.fold }}
          className="absolute inset-x-0 top-0 grid aspect-square place-items-center rounded-t-[28px]"
        >
          <GitscoutMark className="mt-6 size-30 text-(--card-ink) opacity-80" />
        </div>
        <SkylineArt skyline={EMPTY_YEAR} rarity="gold" />

        <div className="absolute top-3 left-3 flex flex-col">
          <span className="text-[39px] leading-9 font-bold tracking-[-0.04em]">404</span>
          <span className="mt-1.25 text-[11px] leading-3.25 font-bold">???</span>
        </div>

        <div className="absolute inset-x-5.5 top-81.25 bottom-4.75 flex flex-col">
          <p className="truncate text-[21px] leading-6.25 font-bold">{name}</p>
          <p className="scout-card-muted mt-0.5 truncate text-[13px] leading-4">{subtitle}</p>
          <div className="mt-4.25 flex justify-between">
            {STAT_LABELS.map((label, index) => (
              <span key={index} className="flex flex-col items-center gap-0.5">
                <span className="text-[21px] leading-5.5 font-bold">–</span>
                <span className="scout-card-muted text-[10.5px] leading-3.25 font-medium tracking-[0.06em]">
                  {label()}
                </span>
              </span>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between text-[12.5px] leading-3.5">
            <span className="font-semibold">{m.lost_card_chip()}</span>
            <span className="scout-card-muted inline-flex items-center gap-1.25 font-medium">
              <GitscoutMark className="size-3" />
              {BADGE_SIGNATURE}
            </span>
          </div>
        </div>
      </figure>
    </div>
  )
}
