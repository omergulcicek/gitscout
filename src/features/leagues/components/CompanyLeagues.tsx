import { useState } from "react"

import { Search } from "lucide-react"
import { cn } from "cn"

import type { LeagueBoardEntry } from "@/types/league.types"
import { COMPANY_LEAGUE_MIN, LEAGUE_ACTIVE_MIN } from "@/constants/league.constants"

import { matchesText } from "@/helpers/search-text"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { LeagueMark } from "@/features/leagues/components/LeagueMark"
import { LeagueFaces } from "@/features/leagues/components/LeagueMembers"
import { LeagueRowLink } from "@/features/leagues/components/LeagueRowLink"
import { VerifiedProgress } from "@/features/leagues/components/VerifiedProgress"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

const GRID_CLASS = "grid grid-cols-2 gap-2 lg:grid-cols-3"

/**
 * Company leagues without enough verified members to be ranked: the ones with someone verified first, then the
 * rest as an alphabetical grid. The search looks through every company, ranked ones too.
 */
export function CompanyLeagues({ entries }: { entries: readonly LeagueBoardEntry[] }) {
  const [query, setQuery] = useState("")
  const collator = new Intl.Collator(getLocale())
  const companies = entries.filter((entry) => entry.kind === "company")
  const unranked = companies.filter((entry) => entry.rank === null)
  // A company's size says nothing about whether its people verify, so only the verified count and the name order them.
  const closest = unranked
    .filter((entry) => entry.verified > 0)
    .sort((a, b) => b.verified - a.verified || collator.compare(a.name, b.name))
  const waiting = unranked.filter((entry) => entry.verified === 0)
  const isSearching = query.trim() !== ""
  const shown = isSearching
    ? companies
        .filter((entry) => matchesText(entry.name, query))
        .sort((a, b) => collator.compare(a.name, b.name))
    : waiting

  return (
    <>
      {closest.length > 0 ? (
        <section aria-labelledby="league-closest-heading" className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="league-closest-heading" className="text-lg font-semibold text-balance">
              {m.league_board_closest_heading()}
            </h2>
            <p className="text-sm text-balance text-muted-foreground">
              {m.league_board_closest_note({ min: LEAGUE_ACTIVE_MIN })}
            </p>
          </div>
          <CompanyGrid entries={closest} />
        </section>
      ) : null}

      {waiting.length > 0 ? (
        <section aria-labelledby="league-waiting-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="flex max-w-2xl flex-col gap-1">
              <h2
                id="league-waiting-heading"
                className="flex flex-wrap items-baseline gap-x-2 text-lg font-semibold text-balance"
              >
                {m.league_board_waiting_heading()}
                <span className="text-sm font-normal text-muted-foreground">
                  {m.league_board_waiting_meta({ count: waiting.length })}
                </span>
              </h2>
              <p className="text-sm text-balance text-muted-foreground">
                {m.league_board_legend_auto()}
              </p>
            </div>
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon>
                <Search aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={m.league_company_search()}
                aria-label={m.league_company_search()}
              />
            </InputGroup>
          </div>
          <CompanyGrid entries={shown} />
          <p role="status" className="text-sm text-balance text-muted-foreground empty:hidden">
            {isSearching && shown.length === 0
              ? m.league_company_search_none({ query: query.trim(), min: COMPANY_LEAGUE_MIN })
              : null}
          </p>
        </section>
      ) : null}
    </>
  )
}

function CompanyGrid({ entries }: { entries: readonly LeagueBoardEntry[] }) {
  if (entries.length === 0) return null
  return (
    <ul className={GRID_CLASS}>
      {entries.map((entry) => (
        <li key={entry.id} className="min-w-0">
          <CompanyCard entry={entry} />
        </li>
      ))}
    </ul>
  )
}

/** A company's name and size, with its verified people out of the number that puts it in the ranking. */
function CompanyCard({ entry }: { entry: LeagueBoardEntry }) {
  const hasProgress = entry.rank === null && entry.verified > 0
  return (
    <LeagueRowLink
      entry={entry}
      own={undefined}
      className="feature-card surface flex h-full items-center gap-2.5 p-3 sm:gap-3"
    >
      {() => (
        <>
          <LeagueMark entry={entry} size={36} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-sm font-medium">{entry.name}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn("shrink-0", hasProgress && "max-sm:sr-only")}>
                {m.league_board_people({ count: entry.members })}
              </span>
              {hasProgress ? <VerifiedProgress count={entry.verified} /> : null}
            </span>
          </span>
          <LeagueFaces entry={entry} className="max-sm:hidden" />
        </>
      )}
    </LeagueRowLink>
  )
}
