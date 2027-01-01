import type { ListPlayer } from "@/types/player.types"
import type { BadgeLocale, BadgeRank, BadgeType, CodeBadgeSize } from "@/schemas/badge.schema"
import { usernameSchema } from "@/schemas/player.schema"

import { codeBadgeSvg, unrankedCodeBadgeSvg } from "@/helpers/card/code-badge-svg"
import { countryName } from "@/helpers/player-country"
import { playerBadgeSvg, unrankedBadgeSvg } from "@/helpers/scoring/player-badge"

import { ogFlagSrc } from "@/features/og/components/OgFlag"
import { canonicalUrl } from "@/features/og/helpers/canonical-url"
import { badgeCacheHeaders } from "@/features/og/server/badge-cache.server"
import { redirectTo } from "@/features/og/server/og-image.server"
import * as m from "@/paraglide/messages.js"
import { getBadgeCountryRank, getBadgePlayer } from "@/server/player-reads.server"

/**
 * Since usernames stay in READMEs for years, an unknown or invalid name also returns 200 and
 * the "not ranked" badge; a 404 would show as a broken image on GitHub.
 */
type SvgBadgeOptions = {
  locale?: BadgeLocale | undefined
  /** `card` (default) is the mini strip; `code` is the code snippet. */
  type?: BadgeType | undefined
  /** Only the code badge has sizes; the strip drops it from the address. */
  size?: CodeBadgeSize | undefined
  /** Only the mini strip has a rank; the code badge drops it from the address. */
  rank?: BadgeRank | undefined
}

/** README badge. The TTL is short because GitHub caches the image in its own proxy. */
export async function playerBadgeResponse(
  username: string,
  url: URL,
  { locale: requestedLocale, type = "card", size, rank }: SvgBadgeOptions = {}
): Promise<Response> {
  const parsed = usernameSchema.safeParse(username)
  const entry = parsed.success ? await getBadgePlayer(parsed.data) : null
  // Only the stored login and a non-English `lang` make a cacheable URL; see the PNG badge.
  // An invalid name keeps its path; only valid logins are rewritten, so nothing odd lands in Location.
  const login = entry?.player.login ?? (parsed.success ? parsed.data.toLowerCase() : null)
  // Defaults are left out, so the pasted snippet (see `readmeBadgeParts`) is canonical as it is.
  const isCode = type === "code"
  const canonical = canonicalUrl(
    url,
    {
      type: type === "card" ? undefined : type,
      size: isCode && size !== "medium" ? size : undefined,
      rank: isCode ? undefined : rank,
      lang: requestedLocale === "en" ? undefined : requestedLocale
    },
    login ? `/badge/${login}.svg` : url.pathname
  )
  if (canonical) return redirectTo(canonical)

  const locale = requestedLocale ?? "en"
  const svg = isCode
    ? entry
      ? codeBadgeSvg(entry.player, { size, locale })
      : unrankedCodeBadgeSvg({ size, locale })
    : entry
      ? playerBadgeSvg({
          ...entry.player,
          locale,
          countryRank: rank ? await countryRankOf(entry.player, locale) : undefined
        })
      : unrankedBadgeSvg(locale)
  return svgResponse(svg, login, entry?.player ?? null)
}

/** The flag and rank for the mini strip; undefined for an unknown country, which leaves the plain strip. */
async function countryRankOf(player: ListPlayer, locale: BadgeLocale) {
  const inCountry = await getBadgeCountryRank(player)
  const flag = inCountry && ogFlagSrc(inCountry.country)
  if (!inCountry || !flag) return undefined
  const { country, rank, total } = inCountry
  const spoken = m.rank_in_list({ name: countryName(country, locale), rank, total }, { locale })
  return { flag, rank, spoken }
}

/** `player` sets how long the CDN keeps it; `null` keeps it as briefly as an unknown name. */
function svgResponse(svg: string, login: string | null, player: ListPlayer | null): Response {
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      ...badgeCacheHeaders(login, player)
    }
  })
}
