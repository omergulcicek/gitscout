import type { Locale } from "@/paraglide/runtime.js"

/**
 * A snapshot date such as "Monday, December 14". UTC, like the snapshot schedule, so the server and the
 * browser write the same text.
 */
export function snapshotDate(iso: string, locale: Locale, weekday = false): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    ...(weekday ? { weekday: "long" as const } : {}),
    timeZone: "UTC"
  }).format(new Date(iso))
}

/**
 * The last day a period ending at the snapshot `iso` covers: a snapshot taken on 1 January closes the period
 * that ran to 31 December, so labels read "1 December – 31 December".
 */
export function periodEndDate(iso: string): string {
  return new Date(Date.parse(iso) - 24 * 60 * 60 * 1000).toISOString()
}

/**
 * A date's month, such as "January". One from another year than `current` names it: "December (2026)", so the same
 * month of two years never reads alike.
 */
export function monthName(iso: string, current: string, locale: Locale): string {
  const month = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
    new Date(iso)
  )
  const year = new Date(iso).getUTCFullYear()
  return year === new Date(current).getUTCFullYear() ? month : `${month} (${year})`
}
