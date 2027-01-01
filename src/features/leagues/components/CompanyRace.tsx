import { useQuery } from "@tanstack/react-query"

import { useViewer } from "@/hooks/use-viewer"

import { Skeleton } from "@/components/ui/skeleton"
import { LeagueRaceLine } from "@/features/leagues/components/LeagueRaceLine"
import { LeagueStandings } from "@/features/leagues/components/LeagueStandings"
import { RacePanel } from "@/features/leagues/components/RacePanel"
import { companyRaceQueryOptions } from "@/api/league.queries"
import * as m from "@/paraglide/messages.js"

/**
 * The monthly race among a company's verified members, asked for in the browser only by one of them. The server
 * decides who gets it; this only keeps everyone else from asking.
 */
export function CompanyRace({ slug }: { slug: string }) {
  const { data: viewer } = useViewer()
  const { data: race, isPending } = useQuery(companyRaceQueryOptions(slug))
  const login = viewer?.login

  if (isPending) return <Skeleton className="h-96 w-full rounded-xl" />
  if (!race) return null

  return (
    <section aria-labelledby="company-race-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="company-race-heading" className="text-lg font-semibold text-balance">
          {m.company_race_heading()}
        </h2>
        <p className="text-sm text-muted-foreground">
          {m.company_race_meta({ count: race.members.length, days: race.daysLeft })}
        </p>
      </div>
      <RacePanel
        month={race.month}
        daysLeft={race.daysLeft}
        members={race.members}
        viewerLogin={login}
      >
        <LeagueRaceLine members={race.members} ownLogin={login} />
      </RacePanel>
      <LeagueStandings members={race.members} viewerLogin={login} />
      <p className="px-1 text-xs text-pretty text-muted-foreground">{m.company_race_note()}</p>
    </section>
  )
}
