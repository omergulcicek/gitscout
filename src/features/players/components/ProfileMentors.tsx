import type { StatKey } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import { percent, statLabel } from "@/helpers/player-text"
import type { SeasonMentor, SeasonMentors } from "@/helpers/season/season-mentors"

import { RichInlineText } from "@/components/shared/RichText"
import { MatchPopover } from "@/features/players/components/MatchPopover"
import type { MatchSide } from "@/features/players/components/MatchPopover"
import {
  SUGGESTION_ROW,
  SuggestionCard,
  SuggestionLead
} from "@/features/players/components/SuggestionCard"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type ProfileMentorsProps = {
  /** The profile's own scores, set beside each one's and quoted when the names were picked for its gaps. */
  own: MatchSide
  mentors: SeasonMentors
}

/**
 * The recap's people to learn from, under the similar developers: the same names, each with why they were
 * picked (how far ahead they are, and what the two share).
 */
export function ProfileMentors({ own, mentors }: ProfileMentorsProps) {
  if (mentors.list.length === 0) return null
  const list = new Intl.ListFormat(getLocale(), { type: "conjunction" })
  const gapScores = list.format(
    mentors.gaps.map((stat) => `**${statLabel(stat)} (${own.stats[stat].value})**`)
  )

  return (
    <section aria-labelledby="mentors-heading" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="mentors-heading" className="text-xl font-semibold">
          {m.profile_mentors_title()}
        </h2>
        <p className="text-sm text-balance text-muted-foreground">
          <RichInlineText
            text={
              mentors.gaps.length > 0
                ? m.profile_mentors_gaps_text({ gaps: gapScores })
                : m.profile_mentors_text()
            }
          />
        </p>
      </div>
      <ul className={SUGGESTION_ROW}>
        {mentors.list.map((mentor) => (
          <SuggestionCard
            key={mentor.player.login}
            player={mentor.player}
            onOpen={() => trackEvent({ name: "cta_clicked", placement: "profile_mentor" })}
          >
            <MentorReason own={own} mentor={mentor} gaps={mentors.gaps} />
          </SuggestionCard>
        ))}
      </ul>
    </section>
  )
}

type MentorReasonProps = { own: MatchSide; mentor: SeasonMentor; gaps: StatKey[] }

/** Why this person: how far ahead they are where the card trails, or overall, then how well they match. */
function MentorReason({ own, mentor, gaps }: MentorReasonProps) {
  const { player, languages, match } = mentor
  return (
    <>
      {gaps.length > 0 ? (
        gaps.map((stat) => (
          <SuggestionLead
            key={stat}
            label={statLabel(stat)}
            name={player.name}
            ownName={own.name}
            own={own.stats[stat].value}
            theirs={player.stats[stat].value}
          />
        ))
      ) : (
        <SuggestionLead
          label={m.suggestion_rating()}
          name={player.name}
          ownName={own.name}
          own={own.ovr}
          theirs={player.ovr}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span className="font-card font-semibold text-foreground tabular-nums">
            {percent(match * 100)}
          </span>
          {m.suggestion_match()}
        </p>
        <MatchPopover
          own={own}
          player={player}
          match={match}
          languages={languages}
          note={m.suggestion_note_mentor()}
        />
      </div>
    </>
  )
}
