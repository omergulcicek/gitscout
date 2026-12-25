import type { ReactNode } from "react"

import { Link } from "@tanstack/react-router"
import { ChevronRight, Lock } from "lucide-react"
import { cn } from "cn"

import type { LeagueBoardEntry, MyLeague } from "@/types/league.types"

import { getLangParam } from "@/helpers/localized-url"

import * as m from "@/paraglide/messages.js"

export const LEAGUE_LINK_CLASS =
  "transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"

/** Where a row leads: a company's page, one of the person's own friend leagues, or nowhere for the rest. */
export function LeagueRowLink({
  entry,
  own,
  className,
  children
}: {
  entry: LeagueBoardEntry
  own: MyLeague | undefined
  className: string
  children: (end: ReactNode) => ReactNode
}) {
  const lang = getLangParam()
  const chevron = <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />

  if (entry.kind === "company") {
    return (
      <Link
        to="/{-$lang}/league/c/$slug"
        params={{ lang, slug: entry.id }}
        className={cn(LEAGUE_LINK_CLASS, className)}
      >
        {children(chevron)}
      </Link>
    )
  }
  if (own) {
    return (
      <Link
        to="/{-$lang}/league/$code"
        params={{ lang, code: own.code }}
        className={cn(LEAGUE_LINK_CLASS, className)}
      >
        {children(chevron)}
      </Link>
    )
  }
  // A friend league's code is its invite, so outsiders see the row without a way in.
  return (
    <div className={className}>
      {children(
        <span className="flex size-4 shrink-0 items-center justify-center">
          <Lock aria-hidden className="size-3.5 text-muted-foreground" />
          <span className="sr-only">{m.league_board_private()}</span>
        </span>
      )}
    </div>
  )
}
