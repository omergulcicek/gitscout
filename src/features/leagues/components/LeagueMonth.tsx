import { cn } from "cn"

import { getLocale } from "@/paraglide/runtime.js"

const DAY_MS = 24 * 60 * 60_000

type LeagueMonthProps = {
  /** First day of the month, YYYY-MM-DD. */
  month: string
  /** Days left, today included. */
  daysLeft: number
}

/**
 * The race's month as one block per day: past days filled, today bright, the rest empty. A calendar where it has a
 * column of its own, one row on narrow screens. Drawn from the board's own dates, never the clock: the HTML is cached.
 */
export function LeagueMonth({ month, daysLeft }: LeagueMonthProps) {
  const start = new Date(`${month}T00:00:00Z`)
  const end = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1)
  const total = Math.round((end - start.getTime()) / DAY_MS)
  const today = total - daysLeft + 1
  // Weeks start on Monday.
  const firstColumn = ((start.getUTCDay() + 6) % 7) + 1
  const label = new Intl.DateTimeFormat(getLocale(), {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(start)

  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-xl font-semibold">{label}</p>
      <div
        aria-hidden
        style={{ "--month-days": total, "--first-column": firstColumn }}
        className="grid grid-cols-[repeat(var(--month-days),minmax(0,1fr))] gap-0.5 lg:grid-cols-7 lg:gap-1"
      >
        {Array.from({ length: total }, (_, index) => index + 1).map((day) => (
          <span
            key={day}
            className={cn(
              "h-4 lg:h-5",
              day === 1 && "lg:col-start-(--first-column)",
              day < today && "bg-[#6b4b0c]",
              day === today && "bg-[#edc04a]",
              day > today && "bg-muted"
            )}
          />
        ))}
      </div>
    </div>
  )
}
