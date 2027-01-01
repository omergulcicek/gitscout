import { createFileRoute } from "@tanstack/react-router"

import {
  badgeLocaleSchema,
  badgeRankSchema,
  badgeTypeSchema,
  codeBadgeSizeSchema
} from "@/schemas/badge.schema"

import { retiredBadgeTarget } from "@/features/og/helpers/retired-badge"
import { playerBadgeResponse } from "@/features/og/server/badge.server"
import { redirectTo } from "@/features/og/server/og-image.server"

/**
 * The badge added to profile READMEs; the address is permanent and does not depend on a language prefix. The language is chosen with `?lang=tr`;
 * a missing or unrecognised language falls back to English. `?type=code` draws the code badge, `?size=full` scales it up; `?rank=country` adds the country rank to the mini strip;
 * unknown values fall back to the defaults so the README does not break. The retired pixel art and LEGO badges go to
 * the full card instead of the strip.
 */
export const Route = createFileRoute("/badge/{$username}.svg")({
  server: {
    handlers: {
      GET: ({ params, request }) => {
        const url = new URL(request.url)
        const retired = retiredBadgeTarget(params.username, url.searchParams)
        if (retired) return redirectTo(retired)
        const locale = badgeLocaleSchema
          .optional()
          .catch(undefined)
          .parse(url.searchParams.get("lang") ?? undefined)
        const type = badgeTypeSchema
          .optional()
          .catch(undefined)
          .parse(url.searchParams.get("type") ?? undefined)
        const size = codeBadgeSizeSchema
          .optional()
          .catch(undefined)
          .parse(url.searchParams.get("size") ?? undefined)
        const rank = badgeRankSchema
          .optional()
          .catch(undefined)
          .parse(url.searchParams.get("rank") ?? undefined)
        return playerBadgeResponse(params.username, url, { locale, type, size, rank })
      }
    }
  }
})
