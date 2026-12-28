import { getLocale } from "@/paraglide/runtime.js"

/** A month (YYYY-MM-DD) by name in the page's language: "Aralık", or "Aralık 2026" with its year. */
export function monthName(month: string, { year = false }: { year?: boolean } = {}): string {
  return new Intl.DateTimeFormat(getLocale(), {
    month: "long",
    ...(year ? { year: "numeric" } : {}),
    timeZone: "UTC"
  }).format(new Date(`${month}T00:00:00Z`))
}
