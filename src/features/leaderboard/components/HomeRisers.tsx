import { Link } from "@tanstack/react-router"
import { ArrowRight, ArrowUp } from "lucide-react"
import { cn } from "cn"

import type { RiserEntry, WeeklyRisers } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import { avatarSrc } from "@/helpers/avatar-src"
import { getLangParam } from "@/helpers/localized-url"
import { number } from "@/helpers/player-text"

import { RarityChip } from "@/components/shared/player/RarityChip"
import { buttonVariants } from "@/components/ui/button"
import * as m from "@/paraglide/messages.js"

/** Phones show two rows of two; wide screens all eight. */
const PHONE_COUNT = 4

/** The month's biggest risers on the home page, linking to the full list; hidden in a month with none. */
export function HomeRisers({ risers }: { risers: WeeklyRisers | undefined }) {
  if (!risers || risers.entries.length === 0) return null

  return (
    <section className="flex flex-col gap-4" aria-labelledby="home-risers-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex max-w-xl flex-col gap-1">
          <h2 id="home-risers-heading" className="text-xl font-semibold text-balance">
            {m.home_risers_title()}
          </h2>
          <p className="text-sm text-balance text-muted-foreground">{m.home_risers_lead()}</p>
        </div>
        <Link
          to="/{-$lang}/risers"
          params={{ lang: getLangParam() }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "home_risers" })}
          className={buttonVariants({ variant: "gitscout-outline", size: "sm" })}
        >
          {m.home_risers_all({ count: number(risers.total) })}
          <ArrowRight aria-hidden />
        </Link>
      </div>
      {/* A list rather than another strip of cards: the change is the news here, so the numbers lead. */}
      <ol className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {risers.entries.map((entry, index) => (
          <li
            key={entry.player.login}
            className={cn("min-w-0", index >= PHONE_COUNT && "max-sm:hidden")}
          >
            <RiserTile {...entry} />
          </li>
        ))}
      </ol>
    </section>
  )
}

/** One riser: who, the rating before and after, and the gain. */
function RiserTile({ player, before, after }: RiserEntry) {
  return (
    <Link
      to="/{-$lang}/u/$username"
      params={{ lang: getLangParam(), username: player.login }}
      className="surface flex h-full flex-col gap-2.5 p-3 transition-colors outline-none hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        <img
          src={avatarSrc(player.avatarUrl, 24)}
          alt=""
          width={24}
          height={24}
          loading="lazy"
          className="size-6 shrink-0 rounded-full bg-muted object-cover"
        />
        <span className="truncate text-sm font-medium">{player.name}</span>
      </span>
      <span className="flex items-center justify-between gap-2">
        <span className="sr-only">{m.risers_change_label({ before, after })}</span>
        <span
          aria-hidden
          className="flex items-center gap-1.5 font-card text-lg leading-none font-bold tabular-nums"
        >
          <span className="text-muted-foreground">{before}</span>
          <ArrowRight className="size-3.5 text-muted-foreground" />
          <RarityChip ovr={after} rarity={player.rarity} size="sm" />
        </span>
        <span
          aria-hidden
          className="inline-flex items-center gap-0.5 font-card text-sm font-bold text-emerald-700 tabular-nums dark:text-emerald-400"
        >
          <ArrowUp className="size-3.5" strokeWidth={3} />
          {after - before}
        </span>
      </span>
    </Link>
  )
}
