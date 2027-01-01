import { Languages } from "lucide-react"

import { trackFeatureOnce } from "@/lib/analytics"

import * as m from "@/paraglide/messages.js"
import { getLocale, setLocale } from "@/paraglide/runtime.js"

/**
 * Switches between two languages. `setLocale` opens the localized address as a new document,
 * so the server-rendered HTML and the URL are always in the same language.
 */
export function LanguageSwitcher() {
  const next = getLocale() === "tr" ? "en" : "tr"

  return (
    <button
      type="button"
      lang={next}
      onClick={() => {
        trackFeatureOnce("language_switch")
        void setLocale(next)
      }}
      className="relative inline-flex h-8 items-center gap-1.5 rounded-md px-2 font-card text-[0.9375rem] font-medium text-muted-foreground transition-colors outline-none after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <Languages aria-hidden className="size-4" />
      {/* The short code keeps the header narrow; the full language name stays for screen readers. */}
      <span>
        {next.toUpperCase()}
        <span className="sr-only"> {m.language_switch()}</span>
      </span>
    </button>
  )
}
