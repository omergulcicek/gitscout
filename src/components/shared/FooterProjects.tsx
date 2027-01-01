import type { ComponentType } from "react"

import type { OutboundTarget } from "@/schemas/analytics.schema"

import { trackEvent } from "@/lib/analytics"

import { PortreMark } from "@/components/shared/icons/PortreMark"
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

// Takvim is only in Turkish, so the English page leaves it out.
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
      name: "Portre",
      text: m.footer_project_portre,
      href: "https://portre.io/tr",
      target: "portre",
      Icon: PortreMark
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
      name: "ViraStack",
      text: m.footer_project_virastack,
      href: "https://virastack.com",
      target: "virastack",
      Icon: ViraStackMark
    },
    {
      name: "Portre",
      text: m.footer_project_portre,
      href: "https://portre.io",
      target: "portre",
      Icon: PortreMark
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
        className="-mx-2 mt-2 grid gap-1 md:auto-cols-fr md:grid-flow-col md:gap-4"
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
                <span className="block text-pretty">{text()}</span>
                <span className="sr-only"> {m.new_tab()}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
