import type { ReactNode } from "react"

import { Info } from "lucide-react"

import type { ListPlayer } from "@/types/player.types"

import { pairNames } from "@/helpers/pair-names"
import { percent, statLabel } from "@/helpers/player-text"
import { sharedStrengths } from "@/helpers/season/season-mentors"
import type { SharedLanguage } from "@/helpers/season/season-mentors"

import { LanguageIcon } from "@/components/shared/icons/LanguageIcon"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { SUGGESTION_FOCUS_RING } from "@/features/players/components/SuggestionCard"
import * as m from "@/paraglide/messages.js"

/** The profile's side of the comparison. */
export type MatchSide = Pick<ListPlayer, "name" | "login" | "ovr" | "stats">

type MatchPopoverProps = {
  own: MatchSide
  player: ListPlayer
  match: number
  languages: SharedLanguage[]
  /** What the share is worked out from. */
  note: string
}

/** Why the two match, out of the card's way: both sides' numbers in the languages, strengths and rating they share. */
export function MatchPopover({ own, player, match, languages, note }: MatchPopoverProps) {
  const share = percent(match * 100)
  const [ownName, theirName] = pairNames(own, player)
  return (
    <Popover>
      <PopoverTrigger
        type="button"
        aria-label={m.suggestion_why_label({ name: player.name, percent: share })}
        className={`-my-1 inline-flex h-7 min-w-7 shrink-0 items-center justify-end gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground data-popup-open:text-foreground ${SUGGESTION_FOCUS_RING}`}
      >
        <span className="max-sm:hidden">{m.suggestion_why()}</span>
        <Info aria-hidden className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-3">
        <PopoverTitle className="text-balance">
          {m.suggestion_why_title({ percent: share })}
        </PopoverTitle>
        <table className="w-full table-fixed border-separate border-spacing-y-1 text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <td />
              <th scope="col" className="w-20 truncate ps-2 text-end font-normal">
                {ownName}
              </th>
              <th scope="col" className="w-20 truncate ps-2 text-end font-normal">
                {theirName}
              </th>
            </tr>
          </thead>
          <tbody>
            <Row label={m.suggestion_rating()} own={own.ovr} theirs={player.ovr} />
          </tbody>
          {languages.length > 0 ? (
            <Rows title={m.suggestion_languages()}>
              {languages.map(({ name, own: mine, theirs }) => (
                <Row
                  key={name}
                  label={
                    <span lang="en" className="flex items-center gap-1.5">
                      <LanguageIcon name={name} />
                      <span className="truncate">{name}</span>
                    </span>
                  }
                  own={percent(mine * 100)}
                  theirs={percent(theirs * 100)}
                />
              ))}
            </Rows>
          ) : null}
          <Rows title={m.suggestion_strengths()}>
            {sharedStrengths(own, player).map((key) => (
              <Row
                key={key}
                label={statLabel(key)}
                own={own.stats[key].value}
                theirs={player.stats[key].value}
              />
            ))}
          </Rows>
        </table>
        <p className="border-t pt-3 text-xs text-balance text-muted-foreground">{note}</p>
      </PopoverContent>
    </Popover>
  )
}

function Rows({ title, children }: { title: string; children: ReactNode }) {
  return (
    <tbody>
      <tr>
        <th
          scope="rowgroup"
          colSpan={3}
          className="pt-1 text-start text-xs font-normal text-muted-foreground"
        >
          {title}
        </th>
      </tr>
      {children}
    </tbody>
  )
}

function Row({
  label,
  own,
  theirs
}: {
  label: ReactNode
  own: string | number
  theirs: string | number
}) {
  return (
    <tr className="tabular-nums">
      <th scope="row" className="text-start font-medium">
        {label}
      </th>
      <td className="text-end text-muted-foreground">{own}</td>
      <td className="text-end font-semibold">{theirs}</td>
    </tr>
  )
}
