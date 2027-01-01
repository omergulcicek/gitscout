import { Link } from "@tanstack/react-router"
import { toast } from "sonner"

import type { League } from "@/types/league.types"

import { errorText } from "@/helpers/error-text"
import { getLangParam } from "@/helpers/localized-url"

import { useJoinLeague } from "@/hooks/use-league"
import { useStartGithubLogin, useViewer } from "@/hooks/use-viewer"

import { GithubMark } from "@/components/shared/GithubMark"
import { Button } from "@/components/ui/button"
import * as m from "@/paraglide/messages.js"

/** The invite shown to people outside the league, under the month. Signing in only brings them back here; joining is their click. */
export function LeagueJoinBox({ league }: { league: League }) {
  const { data: viewer } = useViewer()
  const signIn = useStartGithubLogin("league_invite", `league:${league.code}`)
  const join = useJoinLeague()
  const owner = league.members.find((member) => member.login === league.ownerLogin)

  return (
    <section aria-labelledby="league-join-heading" className="mt-auto flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h2 id="league-join-heading" className="font-display text-xl font-semibold text-balance">
          {m.league_join_title({ name: league.name })}
        </h2>
        <p className="text-sm text-balance text-muted-foreground">
          <FounderLead login={league.ownerLogin} name={owner?.player.name ?? league.ownerLogin} />
        </p>
      </div>
      {league.full ? (
        <p className="text-sm font-medium">{m.error_league_full()}</p>
      ) : viewer ? (
        <Button
          variant="gitscout"
          className="self-start"
          disabled={join.isPending}
          onClick={() =>
            join.mutate(league.code, { onError: (error) => toast.error(errorText(error)) })
          }
        >
          {m.league_join()}
        </Button>
      ) : (
        <Button
          variant="gitscout"
          className="self-start"
          disabled={signIn.isPending || signIn.isSuccess}
          onClick={() =>
            signIn.mutate(undefined, {
              onError: (error) => toast.error(errorText(error, m.login_failed))
            })
          }
        >
          <GithubMark />
          {m.league_join_github()}
        </Button>
      )}
      <p className="text-xs text-balance text-muted-foreground">{m.league_join_privacy()}</p>
    </section>
  )
}

/** "Founded by …" with the founder's name linking to their profile, wherever the translation puts it. */
function FounderLead({ login, name }: { login: string; name: string }) {
  const MARK = "\u0000"
  const [before = "", after = ""] = m.league_join_lead({ owner: MARK }).split(MARK)
  return (
    <>
      {before}
      <Link
        to="/{-$lang}/u/$username"
        params={{ lang: getLangParam(), username: login }}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        {name}
      </Link>
      {after}
    </>
  )
}
