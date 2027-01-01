import { cn } from "cn"

import { LEAGUE_ACTIVE_MIN } from "@/constants/league.constants"

import * as m from "@/paraglide/messages.js"

/** One block per verified person the ranking asks for. */
export function VerifiedProgress({ count }: { count: number }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <span aria-hidden className="flex shrink-0 gap-0.5">
        {Array.from({ length: LEAGUE_ACTIVE_MIN }, (_, index) => (
          <span key={index} className={cn("size-2", index < count ? "bg-verified" : "bg-muted")} />
        ))}
      </span>
      <span className="truncate font-medium text-verified">
        {m.league_board_verified_progress({ count, min: LEAGUE_ACTIVE_MIN })}
      </span>
    </span>
  )
}
