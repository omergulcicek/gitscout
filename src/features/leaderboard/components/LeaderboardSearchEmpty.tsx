import { X } from "lucide-react"

import { number } from "@/helpers/player-text"

import { AddPlayerForm } from "@/components/shared/AddPlayerForm"
import { UnscoutedCards } from "@/components/shared/player/UnscoutedCards"
import { Button } from "@/components/ui/button"
import * as m from "@/paraglide/messages.js"

type LeaderboardSearchEmptyProps = {
  /** The name that matched no card; it fills the form. */
  query: string
  /** Cards on the list, for the count line. */
  total: number
  onClear: () => void
}

/**
 * A search that matched no one: the person may simply not have a card yet. Drawn like the duel page's get-your-card
 * box (`GetYourCard`), with the searched name already in the form and its cards standing on the button.
 */
export function LeaderboardSearchEmpty({ query, total, onClear }: LeaderboardSearchEmptyProps) {
  return (
    <section
      aria-labelledby="leaderboard-search-empty-heading"
      className="surface group relative flex w-full flex-col items-start gap-4 overflow-hidden p-5 sm:p-7"
    >
      <div className="relative flex w-full flex-col gap-3">
        <div className="flex flex-col gap-1.5 pe-28 sm:pe-56">
          <p className="text-xs font-medium text-balance text-[#edc04a]">
            {m.cta_band_count({ total: number(total) })}
          </p>
          <h2
            id="leaderboard-search-empty-heading"
            className="font-display text-xl font-semibold tracking-tight text-balance wrap-anywhere sm:text-3xl"
          >
            {m.leaderboard_search_empty({ query })}
          </h2>
        </div>
        <p className="text-sm text-balance text-muted-foreground sm:pe-56">
          {m.leaderboard_search_empty_hint()}
        </p>
        {/* In the corner on a phone. Wider, they stand on the submit button and are cut where it begins. */}
        <UnscoutedCards className="absolute top-1 right-6 w-14 sm:top-auto sm:right-11 sm:-bottom-4 sm:h-28 sm:w-22 sm:[clip-path:inset(-4rem_-6rem_0)]" />
      </div>
      <AddPlayerForm
        key={query}
        source="leaderboard"
        defaultUsername={query}
        submitLabel={m.leaderboard_search_submit()}
        compact
      />
      <Button
        type="button"
        variant="link"
        size="sm"
        className="-my-2 px-0 has-[>svg]:px-0"
        onClick={onClear}
      >
        <X aria-hidden />
        {m.leaderboard_search_clear()}
      </Button>
    </section>
  )
}
