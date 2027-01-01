import type { LeagueBoardEntry } from "@/types/league.types"

import { CompanyLogo } from "@/components/shared/CompanyLogo"
import { LeagueCrest } from "@/features/leagues/components/LeagueCrest"

/** A company's logo, or a friend league's crest; `size` in CSS pixels. */
export function LeagueMark({ entry, size }: { entry: LeagueBoardEntry; size: number }) {
  if (entry.kind === "company") {
    return <CompanyLogo name={entry.name} logo={entry.logo} size={size} />
  }
  return <LeagueCrest leagueKey={entry.id} size={size} />
}
