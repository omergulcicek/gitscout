import { Trophy } from "lucide-react"

import { monthName } from "@/helpers/month-name"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import * as m from "@/paraglide/messages.js"

/**
 * The friend league months a player won, under their card: the newest by name, the rest in the popover. A league's
 * name and link are private to it, so neither appears here.
 */
export function LeagueTitleBadge({ months }: { months: readonly string[] }) {
  const [latest] = months
  if (!latest) return null
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={100}
        type="button"
        className="inline-flex min-h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring aria-expanded:bg-muted"
      >
        <Trophy aria-hidden className="size-3.5 text-github-star" />
        {m.league_title_badge({ month: monthName(latest) })}
        {months.length > 1 ? (
          <span className="text-muted-foreground tabular-nums">+{months.length - 1}</span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto max-w-60 gap-1 p-3 text-center text-xs">
        <p className="text-balance">{m.league_title_detail()}</p>
        <p className="font-medium text-balance">
          {months.map((month) => monthName(month, { year: true })).join(", ")}
        </p>
      </PopoverContent>
    </Popover>
  )
}
