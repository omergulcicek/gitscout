import type { ReactNode } from "react"

import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import type { PlayerRanking, ScoredPlayer } from "@/types/player.types"
import { COUNTRY_FLAG_URLS, FLAG_CLASS } from "@/constants/country-flag.constants"
import type { CtaPlacement } from "@/schemas/analytics.schema"
import { POSITION_SLUGS } from "@/schemas/leaderboard-search.schema"

import { trackEvent } from "@/lib/analytics"
import { serializeCountry, serializeLanguage } from "@/helpers/leaderboard/filter-params"
import { getLangParam } from "@/helpers/localized-url"
import { countryName } from "@/helpers/player-country"

import { FlagImage } from "@/components/shared/FlagImage"
import { LanguageIcon } from "@/components/shared/icons/LanguageIcon"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type PlayerRankProps = {
  ranking: PlayerRanking
  position: ScoredPlayer["position"]
}

const GRID_COLUMNS = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" } as const

/**
 * Country, position and language rank side by side under the card, each opening the leaderboard it counts in.
 * The label sits above the number, so three fit in the card's width. A player without a known country or language
 * goes without that cell.
 */
export function PlayerRank({ ranking, position }: PlayerRankProps) {
  const format = new Intl.NumberFormat(getLocale())
  const { inCountry, inLanguage } = ranking
  const country = inCountry ? countryName(inCountry.country) : null
  const columns = inCountry && inLanguage ? 3 : inCountry || inLanguage ? 2 : 1
  const spoken = [
    inCountry && country ? { name: country, ...inCountry } : null,
    { name: position, rank: ranking.inPosition, total: ranking.positionTotal },
    inLanguage ? { name: inLanguage.language, ...inLanguage } : null
  ].filter((list) => list !== null)

  return (
    <div className={cn("surface grid w-full max-w-80 divide-x", GRID_COLUMNS[columns])}>
      <p className="sr-only">
        {spoken.map(({ name, rank, total }) => m.rank_in_list({ name, rank, total })).join(" · ")}
      </p>
      {inCountry && country ? (
        <RankCell
          label={
            <>
              {/* The flag names the country, so the label stays short enough for any country's name. */}
              <FlagImage src={COUNTRY_FLAG_URLS[inCountry.country]} className={FLAG_CLASS} />
              {m.rank_country()}
            </>
          }
          rank={format.format(inCountry.rank)}
          total={format.format(inCountry.total)}
          linkLabel={m.country_leaderboard({ country })}
          placement="profile_rank_country"
          search={{ country: serializeCountry(inCountry.country) }}
        />
      ) : null}
      <RankCell
        label={<span lang="en">{position}</span>}
        rank={format.format(ranking.inPosition)}
        total={format.format(ranking.positionTotal)}
        linkLabel={m.rank_open_position({ position })}
        placement="profile_rank_position"
        search={{ pos: POSITION_SLUGS[position] }}
      />
      {inLanguage ? (
        <RankCell
          label={
            <>
              <LanguageIcon name={inLanguage.language} className="size-3" />
              <span lang="en" className="truncate">
                {inLanguage.language}
              </span>
            </>
          }
          rank={format.format(inLanguage.rank)}
          total={format.format(inLanguage.total)}
          linkLabel={m.rank_open_language({ language: inLanguage.language })}
          placement="profile_rank_language"
          search={{ language: serializeLanguage(inLanguage.language) }}
        />
      ) : null}
    </div>
  )
}

type RankCellProps = {
  label: ReactNode
  rank: string
  total: string
  /** Accessible name of the link; the numbers are already read out by the summary above. */
  linkLabel: string
  /** The leaderboard's filter for this rank. */
  search: { pos?: string; country?: string | undefined; language?: string | undefined }
  /** Which of the three cells was opened, counted apart. */
  placement: CtaPlacement
}

/** Each cell opens the leaderboard it counts in, filtered to the country, position or language. */
function RankCell({ label, rank, total, linkLabel, search, placement }: RankCellProps) {
  return (
    <Link
      to="/{-$lang}/leaderboard"
      params={{ lang: getLangParam() }}
      search={search}
      onClick={() => trackEvent({ name: "cta_clicked", placement })}
      aria-label={linkLabel}
      className="flex min-w-0 flex-col items-center gap-1 px-1.5 py-2 transition-colors outline-none first:rounded-s-xl last:rounded-e-xl hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      {/* One fixed height, so a cell with an icon keeps its number level with the others. */}
      <span className="flex h-3.5 max-w-full min-w-0 items-center gap-1 text-[0.625rem] leading-none tracking-wider whitespace-nowrap text-muted-foreground uppercase">
        {label}
      </span>
      <span className="font-card text-lg leading-none font-bold whitespace-nowrap tabular-nums">
        #{rank}
      </span>
      <span className="text-[0.6875rem] leading-none whitespace-nowrap text-muted-foreground tabular-nums">
        {m.rank_out_of({ total })}
      </span>
    </Link>
  )
}
