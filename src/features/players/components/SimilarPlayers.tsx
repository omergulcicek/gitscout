import { Link } from "@tanstack/react-router"
import { cn } from "cn"

import { trackEvent } from "@/lib/analytics"
import { getLangParam } from "@/helpers/localized-url"
import { titleText } from "@/helpers/player-text"
import type { SimilarMatch } from "@/helpers/similar-matches"

import { DuelSwordsIcon } from "@/features/players/components/DuelSwordsIcon"
import { MatchPopover } from "@/features/players/components/MatchPopover"
import type { MatchSide } from "@/features/players/components/MatchPopover"
import {
  SUGGESTION_BUTTON,
  SUGGESTION_FOCUS_RING,
  SUGGESTION_ROW,
  SuggestionCard,
  SuggestionMatch
} from "@/features/players/components/SuggestionCard"
import * as m from "@/paraglide/messages.js"

/** One row of cards; the duel picker lists the rest. */
const SHOWN = 2

type SimilarPlayersProps = {
  /** The profile being viewed; the duel buttons put them on the home side. */
  login: string
  /** The profile's own scores, set beside each one's. */
  own: MatchSide
  players: SimilarMatch[]
}

/**
 * A light "where to next" row: same-position developers near the score, the most alike first, each with how alike
 * they are, the reasons behind it and a duel button.
 */
export function SimilarPlayers({ login, own, players }: SimilarPlayersProps) {
  if (players.length === 0) return null
  const lang = getLangParam()

  return (
    <section aria-labelledby="similar-heading" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="similar-heading" className="text-xl font-semibold">
          {m.similar_title()}
        </h2>
        {/* Without language data the row is only the closest ratings. */}
        <p className="text-sm text-balance text-muted-foreground">
          {players.some(({ match }) => match !== null) ? m.similar_text() : m.similar_text_rating()}
        </p>
      </div>
      <ul className={SUGGESTION_ROW}>
        {players.slice(0, SHOWN).map(({ player, languages, match }) => (
          <SuggestionCard
            key={player.login}
            player={player}
            action={
              <Link
                to="/{-$lang}/vs/$left/$right"
                params={{ lang, left: login, right: player.login }}
                aria-label={m.similar_duel({ name: player.name })}
                onClick={() => trackEvent({ name: "cta_clicked", placement: "profile_similar" })}
                className={cn(SUGGESTION_BUTTON, "duel-trigger", SUGGESTION_FOCUS_RING)}
              >
                <DuelSwordsIcon />
                {m.similar_duel_short()}
              </Link>
            }
          >
            {match !== null ? (
              <SuggestionMatch
                match={match}
                why={
                  <MatchPopover
                    own={own}
                    player={player}
                    match={match}
                    languages={languages}
                    note={m.suggestion_note_similar()}
                  />
                }
              />
            ) : (
              <span className="text-sm text-balance text-muted-foreground">
                {titleText(player.title)}
              </span>
            )}
          </SuggestionCard>
        ))}
      </ul>
    </section>
  )
}
