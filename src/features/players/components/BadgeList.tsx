import { useState } from "react"

import type { ScoredPlayer } from "@/types/player.types"

import { trackFeatureOnce } from "@/lib/analytics"
import { badgeDetail, badgeName } from "@/helpers/player-text"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { BadgeIcon } from "@/features/players/components/BadgeIcon"
import * as m from "@/paraglide/messages.js"

/** Number of badges visible at first glance: four rows of three on wide screens, six of two on phones. */
const VISIBLE_COUNT = 12

type BadgeListProps = {
  badges: ScoredPlayer["badges"]
}

/** The player's badges as small icons with their names beside them; how each was earned opens on hover, or on a tap where there
 * is no mouse, so one box holds many. */
export function BadgeList({ badges }: BadgeListProps) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? badges : badges.slice(0, VISIBLE_COUNT)
  const hiddenCount = badges.length - VISIBLE_COUNT

  return (
    <section className="flex flex-col gap-4" aria-labelledby="badges-heading">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h2 id="badges-heading" className="text-xl font-semibold text-balance">
          {m.badges_heading()}
        </h2>
        {hiddenCount > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            className="-me-2"
            aria-expanded={expanded}
            onClick={() => {
              trackFeatureOnce("badges_expand")
              setExpanded((value) => !value)
            }}
          >
            {expanded ? m.badges_show_less() : m.badges_show_all({ count: hiddenCount })}
          </Button>
        ) : null}
      </div>
      {badges.length === 0 ? (
        <p className="surface px-4 py-6 text-center text-sm text-balance text-muted-foreground">
          {m.badges_empty()}
        </p>
      ) : (
        <ul className="surface grid grid-cols-2 gap-x-1 p-2 sm:grid-cols-3 md:max-lg:grid-cols-2">
          {visible.map((badge) => (
            <li key={badge.id} className="min-w-0">
              <Popover>
                <PopoverTrigger
                  openOnHover
                  delay={100}
                  type="button"
                  className="flex h-full min-h-10 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring aria-expanded:bg-muted"
                >
                  <span
                    data-badge={badge.id}
                    className="badge-tint grid size-6 shrink-0 place-items-center rounded-md"
                  >
                    <BadgeIcon id={badge.id} className="size-3.5" />
                  </span>
                  <span className="text-[13px] leading-tight font-medium text-balance">
                    {badgeName(badge.id)}
                  </span>
                </PopoverTrigger>
                {/* The mouse passes through it, or the badge under it could not be reached. */}
                <PopoverContent
                  side="top"
                  className="pointer-events-none w-auto max-w-60 gap-1 p-3 text-center text-xs text-balance"
                >
                  <p>{badgeDetail(badge)}</p>
                </PopoverContent>
              </Popover>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
