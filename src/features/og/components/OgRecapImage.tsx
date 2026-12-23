import type { ReactNode } from "react"

import type { SeasonReport } from "@/types/season.types"
import { RECAP_VOLT } from "@/constants/recap-theme.constants"

import { OG_FONT_FAMILY } from "@/lib/og-image"
import { cardDesignOfYear } from "@/helpers/card/card-design"
import { drawableName, fitCardName } from "@/helpers/card/card-name"
import { countryName } from "@/helpers/player-country"
import { growthPercent, number } from "@/helpers/player-text"
import { seasonGrowth } from "@/helpers/season/season"
import { dailyCell, dailyLevels } from "@/helpers/season/season-story"
import type { SummaryFact } from "@/helpers/season/season-story"
import { capitalize, monthName } from "@/helpers/season/season-summary-text"

import { OgFlag } from "@/features/og/components/OgFlag"
import { OgSceneCard } from "@/features/og/components/OgSceneCard"
import { OgTemplate } from "@/features/og/components/OgTemplate"
import { OG_MUTED } from "@/features/og/constants/og.constants"
import * as m from "@/paraglide/messages.js"

/** The calendar's cell and the gap between cells; its 53 weeks set the width of the column beside the card. */
const CELL = 11
const CELL_GAP = 2
const WEEKS = 53
const COLUMN_WIDTH = WEEKS * (CELL + CELL_GAP) - CELL_GAP
/** How strong each calendar level is: a day without contributions faint, the busiest in full. */
const CALENDAR_ALPHAS = [0.08, 0.32, 0.55, 0.78, 1] as const

/** One of the year's numbers. */
type RecapFigure = { key: string; label: string; value: string; color?: string; icon?: ReactNode }

type OgRecapImageProps = {
  report: SeasonReport
  avatar: string | null
  facts: SummaryFact[]
}

/** The recap's link preview: the year's card, its numbers and the whole year day by day. */
export function OgRecapImage({ report, avatar, facts }: OgRecapImageProps) {
  const { card, season } = report
  const year = season.year
  const fact = <TKind extends SummaryFact["kind"]>(kind: TKind) =>
    facts.find((item): item is Extract<SummaryFact, { kind: TKind }> => item.kind === kind)
  const contributions = fact("contributions")
  const streak = fact("streak")
  const month = fact("month")
  const place = fact("place")
  const growth = season.previous ? seasonGrowth(season) : null
  const name = fitCardName(drawableName(card.name, card.login), "full")
  const title = m.recap_cover_title({ name, year })

  const figures: RecapFigure[] = [
    contributions && {
      key: "contributions",
      label: m.season_summary_contributions(),
      value: number(contributions.value),
      color: RECAP_VOLT
    },
    growth !== null && {
      key: "growth",
      label: m.recap_cover_growth(),
      value: growthPercent(Math.abs(growth)),
      icon: <TrendIcon up={growth >= 0} />
    },
    { key: "stars", label: m.recap_cover_stars(), value: number(report.player.career.stars) },
    streak && {
      key: "streak",
      label: m.season_summary_streak(),
      value: m.recap_cover_days({ days: number(streak.value) })
    },
    month && {
      key: "month",
      label: m.recap_cover_month(),
      value: capitalize(monthName(month.month, year))
    },
    place && {
      key: "place",
      label: `${place.position} · ${place.country ? countryName(place.country) : m.recap_cover_world()}`,
      value: `#${number(place.rank)}`,
      icon: place.country ? <OgFlag country={place.country} height={22} /> : undefined
    }
  ].filter((item) => typeof item === "object")

  return (
    <OgTemplate
      title={title}
      accent={title.slice(name.length).trim()}
      lead={`@${card.login} · GitHub`}
      gap={52}
    >
      {/* The year's picture shows the card by its rarity: a Hall of Fame face could stop being true. */}
      <div style={{ display: "flex", fontFamily: OG_FONT_FAMILY }}>
        <OgSceneCard player={card} avatar={avatar} design={cardDesignOfYear(year)} plain />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, width: COLUMN_WIDTH }}>
        <Figures items={figures.slice(0, 3)} />
        <YearCalendar daily={season.daily} year={year} />
        <Figures items={figures.slice(3)} />
      </div>
    </OgTemplate>
  )
}

function Figures({ items }: { items: RecapFigure[] }) {
  return (
    <div style={{ display: "flex" }}>
      {items.map((item) => (
        <div
          key={item.key}
          style={{ display: "flex", flexDirection: "column", gap: 6, width: COLUMN_WIDTH / 3 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1,
              color: item.color ?? "#fff"
            }}
          >
            {item.value}
            {item.icon ?? null}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 600,
              lineHeight: 1.1,
              color: OG_MUTED,
              whiteSpace: "nowrap"
            }}
          >
            {item.label}
          </div>
        </div>
      ))}
    </div>
  )
}

/** The change against last year, lucide's trend lines. */
function TrendIcon({ up }: { up: boolean }) {
  return (
    <svg
      width={34}
      height={34}
      viewBox="0 0 24 24"
      fill="none"
      stroke={up ? RECAP_VOLT : OG_MUTED}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={up ? "M22 7l-8.5 8.5-5-5L2 17" : "M22 17l-8.5-8.5-5 5L2 7"} />
      <path d={up ? "M16 7h6v6" : "M16 17h6v-6"} />
    </svg>
  )
}

/** Volt at one of the calendar's strengths, mixed by hand: Satori has no `color-mix`. */
function volt(alpha: number): string {
  const value = Number.parseInt(RECAP_VOLT.slice(1), 16)
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`
}

/**
 * The whole year day by day, a column a week, Monday on top, as on the page: each day in volt by how busy it
 * was, the days still to come left faint and the days before 1 January left out.
 */
function YearCalendar({ daily, year }: { daily: readonly number[]; year: number }) {
  const levels = dailyLevels(daily)
  const days = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365
  const columns: (number | null | undefined)[][] = Array.from({ length: WEEKS }, () =>
    Array.from({ length: 7 }, () => null)
  )
  for (let day = 0; day < days; day += 1) {
    const cell = dailyCell(day, year)
    const column = columns[cell.column]
    if (column) column[cell.row] = levels[day]
  }
  return (
    <div style={{ display: "flex", gap: CELL_GAP }}>
      {columns.map((column, x) => (
        <div key={x} style={{ display: "flex", flexDirection: "column", gap: CELL_GAP }}>
          {column.map((level, y) => (
            <div
              key={y}
              style={{
                width: CELL,
                height: CELL,
                borderRadius: 2,
                backgroundColor:
                  level === null
                    ? "transparent"
                    : level === undefined
                      ? "rgba(255,255,255,0.04)"
                      : volt(CALENDAR_ALPHAS[level] ?? 1)
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
