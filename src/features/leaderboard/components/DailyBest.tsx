import { getRouteApi, Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import type { DailyBestSlot } from "@/helpers/leaderboard/daily-best"
import { getLangParam } from "@/helpers/localized-url"

import { MiniPlayerCard } from "@/components/shared/player/MiniPlayerCard"
import { TopViewSwitch } from "@/features/leaderboard/components/TopViewSwitch"
import type { TopView } from "@/features/leaderboard/components/TopViewSwitch"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

const routeApi = getRouteApi("/{-$lang}/leaderboard")

type DailyBestProps = {
  /** Every role in a fixed order, for everyone and for Türkiye; see `dailyBest`. */
  slots: Record<TopView, DailyBestSlot[]>
}

const hasPlayers = (slots: DailyBestSlot[]) => slots.some((slot) => slot.player !== null)

/** The best new card of each role from the last 24 hours, above the leaderboard. */
export function DailyBest({ slots }: DailyBestProps) {
  const { top } = routeApi.useSearch()
  // Same rule as the home page's top 10: Türkiye by default on the Turkish page, everyone in English.
  const canSwitch = getLocale() === "tr" && hasPlayers(slots.tr)
  const view: TopView = canSwitch && top !== "world" ? "tr" : "world"
  if (!hasPlayers(slots.world)) return null
  const filled = slots[view].flatMap(({ player }) => player ?? [])
  const open = slots[view].flatMap(({ position, player }) => (player ? [] : position))

  return (
    <section className="flex flex-col gap-4" aria-labelledby="daily-best-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 id="daily-best-heading" className="text-xl font-semibold text-balance">
            {m.daily_best_title()}
          </h2>
          {canSwitch ? <TopViewSwitch view={view} label={m.daily_best_switch_label()} /> : null}
        </div>
        <p className="text-sm text-balance text-muted-foreground">{m.daily_best_hint()}</p>
      </div>
      {/* Scrolls on its own on narrow screens; on wide ones the cards and the open roles share eight columns. */}
      <ul className="relative -mx-4 -mt-1.5 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1.5 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0 lg:pb-0">
        {filled.map((player, index) => (
          <li
            key={player.position}
            className="flex w-28 shrink-0 snap-start flex-col gap-1.5 lg:w-auto"
          >
            <span lang="en" className="text-center text-xs font-medium text-muted-foreground">
              {player.position}
            </span>
            <MiniPlayerCard player={player} isFirst={index === 0} />
          </li>
        ))}
        {open.length > 0 ? (
          <li
            style={{ gridColumn: `span ${open.length}` }}
            className="flex min-w-64 shrink-0 snap-start pt-5.5 max-lg:max-w-72 lg:min-w-0"
          >
            {/* One invitation for every role without a card, so empty boxes never outnumber the cards. */}
            <Link
              to="/{-$lang}"
              params={{ lang: getLangParam() }}
              aria-label={m.daily_best_empty_label({ position: open.join(", ") })}
              className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/60 px-3 py-3 text-center text-muted-foreground transition-colors outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span className="flex flex-wrap justify-center gap-1.5">
                {open.map((position) => (
                  <span
                    key={position}
                    lang="en"
                    data-role={position}
                    className="role-tint inline-flex h-5 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap"
                  >
                    {position}
                  </span>
                ))}
              </span>
              <span className="flex flex-wrap items-center justify-center gap-x-1.5 text-sm">
                {m.daily_best_empty()}
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                  {m.daily_best_empty_cta()}
                  <ArrowRight aria-hidden className="size-4" />
                </span>
              </span>
            </Link>
          </li>
        ) : null}
      </ul>
    </section>
  )
}
