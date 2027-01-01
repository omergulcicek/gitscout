import type { CSSProperties, ReactNode } from "react"

import { PIXEL_ART_COLORS } from "@/constants/pixel-art.constants"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { usePauseOffscreen } from "@/hooks/use-pause-offscreen"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { LanguageIcon } from "@/components/shared/icons/LanguageIcon"
import { useSeenOnce } from "@/features/recaps/hooks/use-seen-once"
import * as m from "@/paraglide/messages.js"

/** How busy each day of the small contribution grid looks, 0 to 4; 14 weeks of 7 days, read column by column. */
const GRID_LEVELS = [
  0, 1, 0, 2, 1, 0, 0, 1, 2, 1, 3, 2, 1, 0, 2, 3, 2, 1, 0, 1, 0, 0, 1, 2, 3, 4, 2, 1, 1, 2, 3, 2, 1,
  0, 0, 2, 3, 4, 3, 2, 1, 1, 0, 1, 2, 1, 3, 2, 0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 4, 3, 1, 0, 1, 2, 3,
  2, 1, 0, 0, 2, 3, 4, 4, 3, 2, 1, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 4, 4, 3, 2, 3, 4, 3, 4, 2, 3, 4
] as const

/** The mentors' faces, one in each card metal; the middle one is a step ahead and sits a little higher. */
const MENTOR_METALS = ["bronze", "gold", "silver"] as const

/** A face in a frame with cut corners: `e` its edge, `g` the ground, `p` the person. */
const PORTRAIT = [
  ".eeeeeeeee.",
  "eggggggggge",
  "egggpppggge",
  "eggpppppgge",
  "eggpppppgge",
  "eggpppppgge",
  "egggpppggge",
  "eggggggggge",
  "egpppppppge",
  "gpppppppppg",
  ".ppppppppp."
] as const

const FLAME = [
  "...r...",
  "...rr..",
  ".r.rrr.",
  ".rrrorr",
  "rrroorr",
  "rrooyor",
  "rooyyor",
  ".ooyyo.",
  "..ooo.."
] as const

const FLAME_COLORS = { r: "#f0432e", o: "#ff8a1f", y: "#ffd84a" }

/** The gold card: plate, photo with the mascot, skyline and the lines of text under it. */
const CARD = [
  "GGGGGddddddd",
  "gkgkgddddddd",
  "gkgkgddddkdd",
  "gggggdkkkkdd",
  "gggddkkkkkkd",
  "dddddkdkkdkd",
  "dddddkkkkkkd",
  "GddddGkddkGd",
  "gGdGGgGGdGgG",
  "gggggggggggg",
  "gkkkkkkggggg",
  "gggggggggggg",
  "gkgkgkgkgkgg",
  "gggggggggggg",
  "gkkkgggggkkg",
  ".gggggggggg."
] as const

/** Heights of the steps up the ranking, in pixels; the last one is where the year ends. */
const RANK_STEPS = [8, 12, 12, 20, 16, 24, 32, 40] as const

/** Days in the streak row; the run lights up from the left. */
const STREAK_DAYS = 10

/**
 * The language bar's three shares, largest first: blue, yellow and red, so no two look alike. Each share is wide
 * enough for its logo and name to sit under its own part of the bar, which is `BAR_BLOCKS` blocks long in all. Ruby's colour is its logo's red, since
 * GitHub's darker one sinks into the dark card.
 */
const LANGUAGE_SHARES = [
  { name: "TypeScript", blocks: 9, color: "#3178c6" },
  { name: "JavaScript", blocks: 7, color: "#f1e05a" },
  { name: "Ruby", blocks: 4, color: "#cc342d" }
] as const

const BAR_BLOCKS = 20

/**
 * What the recap holds, as six small animated cards under the recap page's hero: the contribution grid, the mentors
 * suggested to bronze and silver cards, the longest streak, the languages, the rank and the summary card. The pictures are drawings, not anyone's
 * numbers, so nothing is read from the database. Their animations wait until the row first comes on screen; then
 * one small detail on each card keeps moving, gently and without end, while the row is on screen.
 */
export function RecapPeek() {
  const ref = useSeenOnce<HTMLElement>()
  const listRef = usePauseOffscreen<HTMLUListElement>()
  return (
    <section
      ref={ref}
      aria-labelledby="recap-peek-title"
      className="recap-peek flex flex-col gap-4"
    >
      <h2 id="recap-peek-title" className="text-xl font-semibold text-balance">
        {m.recap_peek_title()}
      </h2>
      <ul ref={listRef} className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <PeekCard title={m.season_summary_contributions()} text={m.recap_peek_contributions()}>
          <ContributionGrid />
        </PeekCard>
        <PeekCard title={m.recap_peek_mentors_title()} text={m.recap_peek_mentors()}>
          <Mentors />
        </PeekCard>
        <PeekCard title={m.season_summary_streak()} text={m.recap_peek_streak()}>
          <StreakRow />
        </PeekCard>
        <PeekCard title={m.season_summary_languages()} text={m.recap_peek_languages()}>
          <LanguageBar />
        </PeekCard>
        <PeekCard title={m.recap_peek_rank_title()} text={m.recap_peek_rank()}>
          <RankSteps />
        </PeekCard>
        <PeekCard title={m.recap_peek_card_title()} text={m.recap_peek_card()}>
          <MiniCard />
        </PeekCard>
      </ul>
    </section>
  )
}

function PeekCard({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
      {/* A drawing only; the title and line below say what it stands for. */}
      <div aria-hidden className="flex h-16 items-end">
        {children}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="text-xs text-pretty text-muted-foreground">{text}</p>
      </div>
    </li>
  )
}

type PixelDrawingProps = {
  rows: readonly string[]
  /** Colour of each letter in `rows`; a dot is empty. */
  colors: Record<string, string>
  className: string
}

/** A drawing in square blocks; `--block` in the class sets their size, in whole pixels so the edges stay sharp. */
function PixelDrawing({ rows, colors, className }: PixelDrawingProps) {
  const width = rows[0]?.length ?? 0
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      style={{ width: `calc(${width} * var(--block))` }}
      shapeRendering="crispEdges"
      className={`block ${className}`}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "." ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[cell]} />
          )
        )
      )}
    </svg>
  )
}

/** A stagger index for the CSS animation delay. */
const step = (index: number) => ({ "--i": index }) as CSSProperties

const LEVEL_CLASS = [
  "bg-foreground/8",
  "bg-emerald-400/30",
  "bg-emerald-400/50",
  "bg-emerald-400/75",
  "bg-emerald-400"
] as const

function ContributionGrid() {
  return (
    <div className="relative grid h-full w-full grid-flow-col grid-rows-7 gap-0.5 overflow-hidden">
      {GRID_LEVELS.map((level, index) => (
        <span
          key={index}
          style={step(Math.floor(index / 7))}
          className={`recap-peek-pop ${LEVEL_CLASS[level]}`}
        >
          {/* Today, the newest day, keeps blinking softly. */}
          {index === GRID_LEVELS.length - 1 ? (
            <span className="recap-peek-blink block size-full bg-emerald-200" />
          ) : null}
        </span>
      ))}
      {/* A faint light drifts across the year now and then. */}
      <span className="recap-peek-sheen recap-peek-sheen-slow absolute inset-y-0 w-1/4 bg-linear-to-r from-transparent via-white/15 to-transparent" />
    </div>
  )
}

function Mentors() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex gap-1.5">
        {MENTOR_METALS.map((metal, index) => {
          const { ground, edge, fold } = SKYLINE_COLORS[metal]
          return (
            // The outer face sways in a slow wave, one after another; the inner one plays the entrance.
            <span key={metal} style={step(index)} className="recap-peek-wave">
              <span
                style={step(index * 3)}
                className={`recap-peek-pop recap-peek-avatar block ${index === 1 ? "-translate-y-1.5" : ""}`}
              >
                <PixelDrawing
                  rows={PORTRAIT}
                  colors={{ e: edge, g: ground, p: fold }}
                  className="[--block:3px] sm:[--block:4px]"
                />
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

/** The streak warms from yellow through orange to red as it runs on, ending at the flame's red. */
const streakColor = (index: number) => {
  const t = index / (STREAK_DAYS - 1)
  // Darker and stronger towards red, so the last days read red rather than coral.
  return `oklch(${0.84 - t * 0.2} ${0.17 + t * 0.07} ${90 - t * 65})`
}

function StreakRow() {
  return (
    <div className="flex w-full items-center gap-1">
      {Array.from({ length: STREAK_DAYS }, (_, index) => (
        <span
          key={index}
          style={{ ...step(index), background: streakColor(index) }}
          className="recap-peek-light aspect-square flex-1"
        />
      ))}
      <span style={step(STREAK_DAYS)} className="recap-peek-pop ms-1 shrink-0">
        <PixelDrawing
          rows={FLAME}
          colors={FLAME_COLORS}
          className="recap-peek-flicker [--block:3px]"
        />
      </span>
    </div>
  )
}

function LanguageBar() {
  return (
    <div className="relative grid w-full grid-cols-20 gap-x-0.5">
      {LANGUAGE_SHARES.map((part, index) => (
        // Each language spans as many columns as its share has blocks: its part of the bar, and its logo under where it starts.
        <div
          key={part.name}
          style={{ gridColumn: `span ${part.blocks}` }}
          className="flex min-w-0 flex-col gap-2.5"
        >
          <span
            style={{
              ...step(index * 3),
              background: part.color,
              "--blocks": part.blocks
            }}
            className="recap-peek-fill block-track h-3"
          />
          <span
            style={step(index * 3 + 4)}
            className="recap-peek-pop flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground"
          >
            <LanguageIcon name={part.name} loading="eager" className="size-4" />
            {/* Logos alone on narrow cards, where the names don't fit. */}
            <span className="truncate max-sm:sr-only">{part.name}</span>
          </span>
        </div>
      ))}
      {/* A light that slides across the bar now and then. */}
      <span
        style={{ "--blocks": BAR_BLOCKS }}
        className="block-track pointer-events-none absolute inset-x-0 top-0 h-3 overflow-hidden"
      >
        <span className="recap-peek-sheen absolute inset-y-0 w-1/4 bg-linear-to-r from-transparent via-white/45 to-transparent" />
      </span>
    </div>
  )
}

/** Steps up the ranking, the newest in gold with the mascot on it. */
function RankSteps() {
  return (
    <div className="recap-peek-draw flex h-full w-full items-end">
      {RANK_STEPS.map((height, index) => {
        const isLast = index === RANK_STEPS.length - 1
        return (
          <span
            key={index}
            style={{ height }}
            className={`relative flex-1 border-t-2 ${isLast ? "border-[#ffeaa0] bg-[#edc04a]" : "border-[#edc04a] bg-[#6b4b0c]"}`}
          >
            {isLast ? (
              <span className="recap-peek-bob absolute bottom-full left-1/2 mb-0.5 -ml-2.25 text-[#edc04a]">
                <GitscoutMark width={18} height={18} className="block" />
              </span>
            ) : null}
          </span>
        )
      })}
    </div>
  )
}

function MiniCard() {
  return (
    <div className="flex h-full w-full items-end justify-center">
      <div className="recap-peek-tilt">
        <PixelDrawing
          rows={CARD}
          colors={PIXEL_ART_COLORS}
          className="recap-peek-float [--block:4px]"
        />
      </div>
    </div>
  )
}
