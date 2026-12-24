import type { ReactNode } from "react"

import { cn } from "cn"

import { PIXEL_ART, PIXEL_ART_COLORS } from "@/constants/pixel-art.constants"

/** The box's link; its `::after` stretches over the box, so the whole box opens it. */
export const FEATURE_CARD_LINK_CLASS =
  "inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap text-foreground outline-none after:absolute after:inset-0 [&_svg]:size-4 [&_svg]:text-[#edc04a] motion-safe:[&_svg]:transition-transform motion-safe:[&_svg]:duration-300 motion-safe:[&_svg]:ease-(--ease-out) group-hover:[&_svg]:translate-x-1"

/** Drawings that hang in the corner; the others stand on the box's bottom edge. */
const FLOATING = new Set<keyof typeof PIXEL_ART>(["recap", "duel"])

type FeatureCardProps = {
  art: keyof typeof PIXEL_ART
  title: string
  text: string
  className?: string
  /**
   * For a narrow row of three: less padding and a smaller drawing. On phones it becomes a tile, the drawing over the
   * title and the link, with the text left to screen readers.
   */
  compact?: boolean
  /** The link; it must be the box's only interactive element. */
  children: ReactNode
}

/** A box that leads to another part of the site, with a pixel drawing in its bottom corner. */
export function FeatureCard({
  art,
  title,
  text,
  className,
  compact = false,
  children
}: FeatureCardProps) {
  return (
    <section
      className={cn(
        "feature-card surface group relative flex flex-col gap-1.5 overflow-hidden outline-offset-2 outline-ring has-[a:focus-visible]:outline-2",
        compact
          ? "min-h-32 px-4 py-4 max-sm:items-center max-sm:px-1.5 max-sm:py-3 max-sm:text-center sm:min-h-38"
          : "min-h-38 px-5 py-4",
        className
      )}
    >
      <h2
        className={cn(
          "font-display text-base font-semibold text-balance",
          compact && "max-sm:text-[13px] max-sm:leading-tight"
        )}
      >
        {title}
      </h2>
      <p className={cn("text-sm text-balance text-muted-foreground", compact && "max-sm:sr-only")}>
        {text}
      </p>
      <div
        className={cn(
          "mt-auto flex",
          compact
            ? "sm:pe-12 sm:pt-2 max-sm:[&_a]:text-xs max-sm:[&_a]:text-muted-foreground max-sm:[&_svg]:hidden"
            : "pe-18 pt-2"
        )}
      >
        {children}
      </div>
      <PixelArt rows={PIXEL_ART[art]} floats={FLOATING.has(art)} compact={compact} />
    </section>
  )
}

type PixelArtProps = { rows: readonly string[]; floats: boolean; compact: boolean }

function PixelArt({ rows, floats, compact }: PixelArtProps) {
  const width = rows[0]?.length ?? 0
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${rows.length}`}
      style={{ width: `calc(${width} * var(--block))` }}
      shapeRendering="crispEdges"
      className={cn(
        // Whole pixels a block keep the edges sharp; smaller where four boxes share a narrow row.
        "feature-card-art",
        compact
          ? "end-4 [--block:3px] max-sm:-order-1 max-sm:my-auto sm:absolute"
          : "absolute end-5 [--block:4px] lg:max-xl:end-3 lg:max-xl:[--block:3px]",
        floats ? "bottom-5" : "bottom-[calc(var(--block)*-1)]"
      )}
    >
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={PIXEL_ART_COLORS[cell]}
            />
          )
        )
      )}
    </svg>
  )
}
