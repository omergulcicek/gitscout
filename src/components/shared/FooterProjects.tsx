import type { ComponentType } from "react"

import { Sparkles } from "lucide-react"
import { cn } from "cn"

import type { OutboundTarget } from "@/schemas/analytics.schema"

import { trackEvent } from "@/lib/analytics"

import { ViraStackMark } from "@/components/shared/ViraStackMark"
import { CalendarMark } from "@/components/ui/svgs/calendarMark"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type Project = {
  name: string
  text: () => string
  href: string
  target: OutboundTarget
  Icon: ComponentType<{ className?: string }>
}

/** The ViraStack logo with the AI product's stars in the empty corner beside the V's foot, so they never cover it. */
function ViraStackAiMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative", className)}>
      <ViraStackMark className="size-full" />
      <Sparkles className="absolute -right-1 bottom-0 size-3 fill-current text-[#c800de] dark:text-[#e131fa]" />
    </span>
  )
}

// Takvim is only in Turkish, so the English page shows two ViraStack products instead.
const PROJECTS: Record<"tr" | "en", readonly Project[]> = {
  tr: [
    {
      name: "ViraStack",
      text: m.footer_project_virastack,
      href: "https://virastack.com/tr",
      target: "virastack",
      Icon: ViraStackMark
    },
    {
      name: "Takvim",
      text: m.footer_project_takvim,
      href: "https://takvim.omergulcicek.com",
      target: "takvim",
      Icon: CalendarMark
    }
  ],
  en: [
    {
      name: "ViraStack Start",
      text: m.footer_project_start,
      href: "https://virastack.com/start",
      target: "virastack_start",
      Icon: ViraStackMark
    },
    {
      name: "ViraStack AI",
      text: m.footer_project_ai,
      href: "https://virastack.com/ai",
      target: "virastack_ai",
      Icon: ViraStackAiMark
    }
  ]
}

/** The author's other projects, in the footer. */
export function FooterProjects() {
  return (
    <div className="border-t pt-5">
      <p id="footer-projects" className="text-xs text-balance">
        {m.footer_projects()}
      </p>
      <ul
        aria-labelledby="footer-projects"
        className="-mx-2 mt-2 grid gap-1 md:grid-cols-2 md:gap-4"
      >
        {PROJECTS[getLocale()].map(({ name, text, href, target, Icon }) => (
          <li key={name}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent({ name: "outbound_clicked", target, placement: "footer" })}
              className="flex items-center gap-3 rounded-sm p-2 transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <Icon aria-hidden className="size-7 shrink-0" />
              <span className="min-w-0">
                <span className="block font-card font-semibold text-foreground">{name}</span>
                <span className="block text-balance">{text()}</span>
                <span className="sr-only"> {m.new_tab()}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
