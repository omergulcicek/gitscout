import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { SkylineArt, SkylineBack } from "@/components/shared/player/SkylineArt"
import * as m from "@/paraglide/messages.js"

const COLORS = SKYLINE_COLORS.silver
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

/** Pixels falling off the card's crumbling bottom edge, in whole 4px blocks: position, size, drift and delay. */
const BITS = [
  { left: "14%", size: 8, dx: "-18px", dy: "70px", delay: "0s" },
  { left: "26%", size: 4, dx: "6px", dy: "90px", delay: "0.6s" },
  { left: "38%", size: 12, dx: "-8px", dy: "60px", delay: "1.4s" },
  { left: "50%", size: 8, dx: "14px", dy: "100px", delay: "0.3s" },
  { left: "61%", size: 8, dx: "22px", dy: "75px", delay: "2s" },
  { left: "72%", size: 4, dx: "-4px", dy: "95px", delay: "1.1s" },
  { left: "83%", size: 8, dx: "26px", dy: "65px", delay: "2.5s" },
  { left: "44%", size: 4, dx: "30px", dy: "110px", delay: "1.8s" }
] as const

/**
 * A silver card leaving its empty slot and crumbling into pixels, shown next to the card removal note. It
 * mirrors the 2027 card (`SkylineCard`), as `LostCard` does, but stays decorative.
 */
export function RemovedCard() {
  return (
    <div
      aria-hidden
      data-rarity="silver"
      className="relative flex justify-center max-md:[zoom:0.8]"
    >
      {/* The card's old place on the leaderboard, left behind as a dashed outline. */}
      <div className="absolute top-0 left-1/2 h-120 w-80 -translate-x-1/2 rounded-[28px] border-2 border-dashed border-muted-foreground/30" />

      <div className="relative">
        {/* The plate and the skyline stand out of the card; the mask would cut them at its own box, so it has room. */}
        <div className="removed-card -m-2.5 p-2.5">
          <figure
            data-rarity="silver"
            data-design="2027"
            style={{
              "--card-ink": COLORS.ink,
              "--card-muted": COLORS.muted,
              backgroundColor: COLORS.ground
            }}
            className="scout-card relative h-120 w-80 shrink-0 rounded-[28px] font-card shadow-none!"
          >
            <SkylineBack skyline={EMPTY_YEAR} rarity="silver" />
            {/* Where the photo would be: the mascot, since the person is gone. */}
            <div
              style={{ backgroundColor: COLORS.fold }}
              className="absolute inset-x-0 top-0 grid aspect-square place-items-center rounded-t-[28px]"
            >
              <GitscoutMark className="mt-6 size-30 text-(--card-ink) opacity-80" />
            </div>
            <SkylineArt skyline={EMPTY_YEAR} rarity="silver" />

            <div className="absolute top-3 left-3 flex flex-col">
              <span className="text-[39px] leading-9 font-bold tracking-[-0.04em]">0</span>
              <span className="mt-1.25 text-[11px] leading-3.25 font-bold">OFF</span>
            </div>

            <div className="absolute inset-x-5.5 top-81.25 bottom-4.75 flex flex-col">
              <p className="truncate text-[21px] leading-6.25 font-bold">{m.removed_card_name()}</p>
              <p className="scout-card-muted mt-0.5 truncate text-[13px] leading-4">
                {m.removed_card_subtitle()}
              </p>
              <div className="mt-4.25 flex justify-between">
                {STAT_LABELS.map((label, index) => (
                  <span key={index} className="flex flex-col items-center gap-0.5">
                    <span className="text-[21px] leading-5.5 font-bold">–</span>
                    <span className="scout-card-muted text-[10.5px] leading-3.25 font-medium tracking-[0.06em] line-through">
                      {label()}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </figure>
        </div>

        {/* Fragments start where the mask breaks the card up. */}
        <div className="pointer-events-none absolute inset-x-0 top-[88%] translate-x-[18px]">
          {BITS.map((bit, index) => (
            <span
              key={index}
              className="removed-card-bit"
              style={{
                left: bit.left,
                width: bit.size,
                height: bit.size,
                backgroundColor: COLORS.ground,
                "--dx": bit.dx,
                "--dy": bit.dy,
                "--delay": bit.delay
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
