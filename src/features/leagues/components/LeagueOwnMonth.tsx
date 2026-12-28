import * as m from "@/paraglide/messages.js"

type LeagueOwnMonthProps = {
  /** The viewer's points over the whole of last month. */
  last: number
  current: number
}

/**
 * The viewer against their own last month: a goal for everyone, whoever leads the table. Only they see it, as last
 * month's points may be from before they joined.
 */
export function LeagueOwnMonth({ last, current }: LeagueOwnMonthProps) {
  const gap = last - current
  return (
    <div className="flex flex-col gap-2 border-t pt-4 text-sm">
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-muted-foreground">
          {m.league_own_last()} <span className="font-card font-semibold tabular-nums">{last}</span>
        </span>
        <span>
          {m.league_own_now()}{" "}
          <span className="font-card font-semibold tabular-nums">{current}</span>
        </span>
      </p>
      <span aria-hidden className="h-2 bg-muted">
        <span
          className="block h-full bg-[#edc04a]"
          style={{ width: `${Math.min(100, (current / last) * 100)}%` }}
        />
      </span>
      <p className="font-medium text-balance">
        {gap > 0
          ? m.league_own_left({ gap })
          : gap === 0
            ? m.league_own_level()
            : m.league_own_ahead({ gap: -gap })}
      </p>
    </div>
  )
}
