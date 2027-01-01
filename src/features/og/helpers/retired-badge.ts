const RETIRED_TYPES: ReadonlySet<string | null> = new Set(["pixel", "lego"])

/**
 * Where a README address of the retired pixel art and LEGO badges leads: the full card, the closest in size, instead
 * of the small strip that unknown types fall back to. Null for every other badge.
 */
export function retiredBadgeTarget(username: string, params: URLSearchParams): string | null {
  if (!RETIRED_TYPES.has(params.get("type"))) return null
  const target = new URLSearchParams({ size: "full" })
  const lang = params.get("lang")
  if (lang) target.set("lang", lang)
  return `/badge/${encodeURIComponent(username)}.png?${target.toString()}`
}
