import type { ReactNode } from "react"

import { cn } from "cn"

import type { ListPlayer } from "@/types/player.types"
import type { BadgeLocale, BadgeStyle } from "@/schemas/badge.schema"

import { codeBadgeSvg } from "@/helpers/card/code-badge-svg"
import { readmeBadgeParts } from "@/helpers/card/readme-badge"
import { playerBadgeSize, playerBadgeSvg, svgDataUri } from "@/helpers/scoring/player-badge"

import { BadgeCardPreview } from "@/components/shared/BadgeCardPreview"
import { GithubProfileMock } from "@/components/shared/readme-badge/GithubProfileMock"
import * as m from "@/paraglide/messages.js"

/** The cards' widths in the mock, scaled down from the README's 220 and 320 px to sit beside its text. */
const CARD_WIDTH = { medium: 150, full: 200 } as const

type ReadmeBadgePreviewProps = {
  player: ListPlayer
  style: BadgeStyle
  locale?: BadgeLocale
  /**
   * `profile` always draws the whole GitHub profile around the README; `adaptive` only the README box on narrow
   * widths (a phone, a dialog) and the faded profile around it once there is room.
   */
  frame?: "profile" | "adaptive"
  /** A control for the README box's header, such as the language picker. */
  headerAction?: ReactNode
  className?: string
}

function Badge({
  player,
  style,
  locale
}: {
  player: ListPlayer
  style: BadgeStyle
  locale: BadgeLocale
}) {
  const { login, ovr, rarity } = player
  const alt = m.readme_badge_preview({ username: login })
  if (style === "mini") {
    return (
      <img
        src={svgDataUri(playerBadgeSvg({ ovr, rarity, locale }))}
        alt={alt}
        {...playerBadgeSize({ ovr, rarity, locale })}
        className="h-5 w-fit max-w-full"
      />
    )
  }
  if (style === "mini-rank") {
    // The rank is counted in the whole list, which only the server has, so this one is the server's own image.
    return (
      <img
        src={readmeBadgeParts("", login, style, locale).image}
        alt={alt}
        className="h-5 w-auto max-w-full"
      />
    )
  }
  if (style === "code") {
    // The same SVG the server sends, so the preview can't drift from the README.
    return (
      <img
        src={svgDataUri(codeBadgeSvg(player, { locale }))}
        alt={alt}
        className="h-auto w-full max-w-90"
      />
    )
  }
  return <BadgeCardPreview player={player} size={style} locale={locale} width={CARD_WIDTH[style]} />
}

/** Grey lines standing in for the rest of the README's text. */
function TextLines() {
  return (
    <div aria-hidden className="flex flex-col gap-1.5">
      <span className="h-2 w-11/12 rounded-full bg-muted" />
      <span className="h-2 w-3/4 rounded-full bg-muted" />
      <span className="h-2 w-1/2 rounded-full bg-muted" />
    </div>
  )
}

/**
 * The README badge as it will sit on the person's GitHub profile, drawn from the data at hand without waiting
 * for the server's image, inside a drawn profile page.
 */
export function ReadmeBadgePreview({
  player,
  style,
  locale = "en",
  frame = "profile",
  headerAction,
  className
}: ReadmeBadgePreviewProps) {
  const adaptive = frame === "adaptive"
  return (
    <figure className={className}>
      <figcaption className="sr-only">{m.readme_teaser_mock()}</figcaption>
      <GithubProfileMock player={player} adaptive={adaptive} headerAction={headerAction}>
        {/* Room for the tallest badge, the full card, so switching sizes doesn't move the page; the adaptive
            frame sits beside the copy buttons, whose column already holds the height. */}
        <div className={cn("flex max-w-full items-start", adaptive ? undefined : "h-75")}>
          <Badge player={player} style={style} locale={locale} />
        </div>
        <TextLines />
      </GithubProfileMock>
    </figure>
  )
}
