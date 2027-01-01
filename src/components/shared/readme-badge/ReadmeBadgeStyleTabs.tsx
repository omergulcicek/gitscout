import { BADGE_STYLES } from "@/constants/badge.constants"
import { badgeStyleSchema } from "@/schemas/badge.schema"
import type { BadgeStyle } from "@/schemas/badge.schema"

import { trackFeatureOnce } from "@/lib/analytics"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import * as m from "@/paraglide/messages.js"

const SIZE_LABELS = {
  mini: m.readme_size_mini,
  "mini-rank": m.readme_size_mini_rank,
  medium: m.readme_size_medium,
  full: m.readme_size_full,
  code: m.readme_size_code
} as const satisfies Record<BadgeStyle, () => string>

type ReadmeBadgeStyleTabsProps = {
  value: BadgeStyle
  onChange: (style: BadgeStyle) => void
  /** Offers the mini strip with the country rank; off when the player's country is unknown. */
  hasCountry: boolean
}

/**
 * Small tabs for the README badge: the mini strips, the medium and full cards, a divider, then the code
 * snippet.
 */
export function ReadmeBadgeStyleTabs({ value, onChange, hasCountry }: ReadmeBadgeStyleTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        trackFeatureOnce("readme_style_switch")
        const parsed = badgeStyleSchema.safeParse(next)
        if (parsed.success) onChange(parsed.data)
      }}
    >
      {/* One row on every width: on a phone it scrolls sideways instead of wrapping under the language. */}
      <div className="-mx-1 max-w-[calc(100%+0.5rem)] [scrollbar-width:none] overflow-x-auto px-1">
        <TabsList aria-label={m.readme_size_label()} className="h-8">
          {BADGE_STYLES.filter((item) => hasCountry || item !== "mini-rank").map((item) => [
            <TabsTrigger key={item} value={item} className="px-2 text-xs sm:px-3">
              {SIZE_LABELS[item]()}
            </TabsTrigger>,
            // The card sizes, then the code badge: the same split as the copy event's size and type.
            item === "full" ? (
              <span key="divider" aria-hidden className="mx-1 h-4 w-px shrink-0 bg-border" />
            ) : null
          ])}
        </TabsList>
      </div>
    </Tabs>
  )
}
