import { z } from "zod"

import { locales } from "@/paraglide/runtime.js"

/** README badge size: mini SVG strip, medium and full-size PNG card. */
export const badgeSizeSchema = z.enum(["mini", "medium", "full"])

export type BadgeSize = z.infer<typeof badgeSizeSchema>

/** Card badge size; the mini badge is served from a separate URL as SVG. */
export const badgeCardSizeSchema = badgeSizeSchema.exclude(["mini"])

export type BadgeCardSize = z.infer<typeof badgeCardSizeSchema>

/**
 * What the badge draws, chosen with `?type=`: the card (default, so existing README addresses keep working) or the
 * player as a code snippet.
 */
export const badgeTypeSchema = z.enum(["card", "code"])

export type BadgeType = z.infer<typeof badgeTypeSchema>

/**
 * Sizes of the code badge: one drawing, scaled. Declared on its own rather than as an alias of the card sizes, which knip
 * reports as a duplicate export and fails CI on.
 */
export const codeBadgeSizeSchema = z.enum(["medium", "full"])

export type CodeBadgeSize = z.infer<typeof codeBadgeSizeSchema>

/** What the mini badge adds after the rating, chosen with `?rank=`; without it the badge shows the rating alone. */
export const badgeRankSchema = z.enum(["country"])

export type BadgeRank = z.infer<typeof badgeRankSchema>

/** The options in the README picker: the three card sizes, the mini strip with the country rank and the code badge. */
export const badgeStyleSchema = z.enum([...badgeSizeSchema.options, "mini-rank", "code"])

export type BadgeStyle = z.infer<typeof badgeStyleSchema>

/** Badge image language; chosen in the URL with `?lang=`, English if not given. */
export const badgeLocaleSchema = z.enum(locales)

export type BadgeLocale = z.infer<typeof badgeLocaleSchema>
