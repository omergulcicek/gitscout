import { Link } from "@tanstack/react-router"

import type { Rarity, TopEntry } from "@/types/player.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"
import { RARITIES } from "@/schemas/leaderboard-search.schema"

import { topName } from "@/helpers/leaderboard/top-text"
import { getLangParam } from "@/helpers/localized-url"
import { number, rarityLabel } from "@/helpers/player-text"

import { TopIcon } from "@/components/shared/icons/TopIcon"
import { SkylineCardMini } from "@/components/shared/player/SkylineCardMini"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

/** A country or language with its own top page: name, how many developers, their tiers, and its number one's card. */
export function TopEntryCard({ entry }: { entry: TopEntry }) {
  const { leader } = entry
  return (
    <Link
      to="/{-$lang}/top/$country"
      params={{ lang: getLangParam(), country: entry.slug }}
      className="surface card-lift flex h-full gap-4 p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start gap-2 text-lg leading-6 font-semibold">
          <TopIcon
            subject={entry}
            flagClassName="mt-1 h-4 shrink-0"
            languageClassName="mt-0.5 size-5 shrink-0"
          />
          <span className="min-w-0 text-balance">{topName(entry)}</span>
        </span>
        <span className="text-sm text-muted-foreground">
          {m.top_count({ count: number(entry.total) })}
        </span>
        <span className="mt-auto">
          <RaritySplit counts={entry.rarityCounts} total={entry.total} />
        </span>
      </span>
      <span className="relative flex w-26 shrink-0">
        <span className="sr-only">{m.top_leader()}: </span>
        {/* On a country's own card the flag would only repeat the one beside its name. */}
        <SkylineCardMini player={leader} showFlag={entry.kind === "language"} />
      </span>
    </Link>
  )
}

/** The smallest width a tier with anyone in it keeps, so a handful of Icons still shows. */
const MIN_SHARE = 1.5

/** A tier's flat card colour; the dark Icon card keeps its gold line, which also tells it from Gold. */
const tierStyle = (rarity: Rarity) => {
  const { ground, edge, outlined } = SKYLINE_COLORS[rarity]
  return { backgroundColor: ground, boxShadow: outlined ? `inset 0 0 0 1px ${edge}` : undefined }
}

/** One bar split by the tiers' card colours, best first, with each tier's count under it. */
function RaritySplit({ counts, total }: { counts: Record<Rarity, number>; total: number }) {
  const tiers = RARITIES.filter((rarity) => counts[rarity] > 0)
  if (total === 0 || tiers.length === 0) return null
  // Thousands shortened the way the page's language does it ("1,3 B", "1.3K"), so two tiers fit one line.
  const compact = new Intl.NumberFormat(getLocale(), {
    notation: "compact",
    maximumFractionDigits: 1
  })

  return (
    <span className="flex flex-col gap-2">
      <span aria-hidden className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
        {tiers.map((rarity) => (
          <span
            key={rarity}
            className="h-full basis-0"
            // Grows by its share, so the gaps between the tiers never push the bar past its width.
            style={{
              flexGrow: Math.max(MIN_SHARE, (counts[rarity] / total) * 100),
              ...tierStyle(rarity)
            }}
          />
        ))}
      </span>
      {/* Each tier named beside its count; the bar above already carries the colours. */}
      <span className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-xs whitespace-nowrap text-muted-foreground">
        {RARITIES.map((rarity) => (
          <span key={rarity}>
            <span className="font-medium text-foreground tabular-nums">
              {compact.format(counts[rarity])}
            </span>{" "}
            {rarityLabel(rarity)}
          </span>
        ))}
      </span>
    </span>
  )
}
