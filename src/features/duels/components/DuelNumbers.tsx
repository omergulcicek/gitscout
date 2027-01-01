import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"

import { number } from "@/helpers/player-text"

import * as m from "@/paraglide/messages.js"

type DuelNumbersProps = {
  left: ListPlayer
  right: ListPlayer
}

/** The raw counts behind the ratings; the line under each pair splits by its two sides' shares. */
export function DuelNumbers({ left, right }: DuelNumbersProps) {
  const rows = [
    { label: m.duel_row_commits(), left: left.year.commits, right: right.year.commits },
    { label: m.duel_row_prs(), left: left.year.prs, right: right.year.prs },
    { label: m.duel_row_reviews(), left: left.year.reviews, right: right.year.reviews },
    {
      label: m.duel_row_active_days(),
      left: left.year.activeDays,
      right: right.year.activeDays
    },
    { label: m.duel_row_stars(), left: left.career.stars, right: right.career.stars },
    { label: m.duel_row_followers(), left: left.career.followers, right: right.career.followers },
    {
      label: m.duel_row_contributions(),
      left: left.career.contributions,
      right: right.career.contributions
    }
  ]

  return (
    <section
      aria-labelledby="duel-numbers-heading"
      className="surface flex min-w-0 flex-col gap-3 px-4 py-4 only:col-span-full sm:px-5"
    >
      <h2 id="duel-numbers-heading" className="text-sm font-medium text-balance">
        {m.duel_numbers()}
      </h2>
      <table className="w-full text-sm">
        <caption className="sr-only">
          {m.duel_numbers_caption({ left: left.name, right: right.name })}
        </caption>
        <thead>
          <tr className="text-xs text-muted-foreground">
            <th scope="col" className="w-[30%] max-w-0 truncate pb-1 text-left font-normal">
              {left.name}
            </th>
            <th scope="col">
              <span className="sr-only">{m.duel_metric()}</span>
            </th>
            <th scope="col" className="w-[30%] max-w-0 truncate pb-1 text-right font-normal">
              {right.name}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="relative">
              <td className={cn("pt-2 pb-3.5", valueClass(row.left, row.right))}>
                {number(row.left)}
                <ShareLine left={row.left} right={row.right} />
              </td>
              <th
                scope="row"
                className="px-1 pt-2 pb-3.5 text-center text-xs font-normal text-muted-foreground"
              >
                {row.label}
              </th>
              <td className={cn("pt-2 pb-3.5 text-right", valueClass(row.right, row.left))}>
                {number(row.right)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

const valueClass = (own: number, other: number) =>
  cn(
    "font-card tabular-nums",
    own > other ? "font-semibold text-[#edc04a]" : "text-muted-foreground"
  )

/** Runs across the whole row from its first cell. Two zeros leave both halves quiet. */
function ShareLine({ left, right }: { left: number; right: number }) {
  const total = left + right
  const share = total > 0 ? left / total : 0.5
  const color = (wins: boolean) => (wins ? "bg-[#edc04a]" : "bg-foreground/15")
  return (
    <span aria-hidden className="absolute inset-x-0 bottom-1 flex h-1 gap-0.5">
      <span className={color(left > right)} style={{ flexGrow: share }} />
      <span className={color(right > left)} style={{ flexGrow: 1 - share }} />
    </span>
  )
}
