import { useEffect, useRef, useState } from "react"

import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { SKYLINE_MASCOT_SIZE } from "@/constants/pixel-skyline.constants"
import { siteConfig } from "@/config/site.config"

import { trackEvent, trackFeatureOnce } from "@/lib/analytics"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { Popover, PopoverContent, PopoverDescription } from "@/components/ui/popover"
import * as m from "@/paraglide/messages.js"

/** What the mascot says, in order: one line per click. */
const LINES = ["star", "bye"] as const

/** How long a line stays without anyone on it: enough to read the longest one twice. */
const LINE_MS = 6000
/** The goodbye is short, and nothing keeps it open. */
const BYE_MS = 2000

const JUMP: Keyframe[] = [
  { transform: "scaleY(0.8)", easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
  { transform: "translateY(-10px)", offset: 0.45, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
  { transform: "scaleY(0.84)", offset: 0.85 },
  { transform: "none" }
]

const linkClass =
  "rounded-xs font-semibold underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-background"

type MascotTalkProps = {
  /** Stops the walk; the returned function lets it go on. */
  hold: () => () => void
  /** Hurries the walk for a moment. */
  flee: () => void
}

/** The mascot as a button that says a line in a pixel bubble. It waits while someone is on it or reading. */
export function MascotTalk({ hold, flee }: MascotTalkProps) {
  const [open, setOpen] = useState(false)
  const [line, setLine] = useState(0)
  const [isNear, setIsNear] = useState(false)
  const [isReading, setIsReading] = useState(false)
  const mark = useRef<HTMLSpanElement>(null)
  const isHeld = open || isNear
  const isBye = LINES[line] === "bye"

  useEffect(() => (isHeld ? hold() : undefined), [isHeld, hold])

  useEffect(() => {
    if (!open || (isReading && !isBye)) return
    const timer = setTimeout(
      () => {
        setIsReading(false)
        setOpen(false)
        if (!isBye) return
        // It said it was leaving, so a pointer still on it doesn't hold it back.
        setIsNear(false)
        flee()
      },
      isBye ? BYE_MS : LINE_MS
    )
    return () => clearTimeout(timer)
  }, [open, isBye, isReading, flee])

  const jump = () => {
    const box = mark.current
    if (!box || typeof box.animate !== "function") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    box.animate(JUMP, { duration: 420 })
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next, { reason }) => {
        if (next) {
          trackFeatureOnce("mascot_talk")
          setLine(0)
          jump()
        } else if (reason === "trigger-press" && line < LINES.length - 1) {
          // Another click asks for the next line; only the last one closes.
          setLine(line + 1)
          jump()
          return
        }
        if (!next && isBye) {
          setIsNear(false)
          flee()
        }
        setIsReading(false)
        setOpen(next)
      }}
    >
      <PopoverPrimitive.Trigger
        aria-label={m.mascot_talk()}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setIsNear(true)
        }}
        onPointerLeave={() => setIsNear(false)}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setIsNear(true)
        }}
        onBlur={() => setIsNear(false)}
        className="pointer-events-auto relative block cursor-pointer rounded-xs outline-none after:absolute after:-inset-2.5 focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <span ref={mark} className="block origin-bottom">
          <GitscoutMark
            width={SKYLINE_MASCOT_SIZE}
            height={SKYLINE_MASCOT_SIZE}
            className="block text-(--skyline-mascot,#edc04a)"
          />
        </span>
      </PopoverPrimitive.Trigger>
      <PopoverContent
        side="top"
        sideOffset={18}
        // A mouse click would otherwise put the focus on the link and keep the bubble open for good.
        initialFocus={(type) => type !== "mouse" && type !== "touch"}
        aria-label={m.mascot_name()}
        onPointerEnter={() => setIsReading(true)}
        onPointerLeave={() => setIsReading(false)}
        onFocus={() => setIsReading(true)}
        onBlur={() => setIsReading(false)}
        className="w-auto max-w-64 bg-transparent p-0 text-background shadow-none ring-0"
      >
        <PopoverDescription
          aria-live="polite"
          className="pixel-corners bg-foreground px-3.5 py-2.5 text-center text-balance text-background"
        >
          <MascotLine line={LINES[line] ?? LINES[0]} />
        </PopoverDescription>
        <PopoverPrimitive.Arrow className="h-2 w-3 data-[side=bottom]:bottom-full data-[side=bottom]:rotate-180 data-[side=top]:top-full">
          <svg viewBox="0 0 12 8" className="block h-2 w-3" shapeRendering="crispEdges" aria-hidden>
            <path d="M0 0h12v4H8v4H4V4H0z" className="fill-foreground" />
          </svg>
        </PopoverPrimitive.Arrow>
      </PopoverContent>
    </Popover>
  )
}

type MascotLineProps = {
  line: (typeof LINES)[number]
}

function MascotLine({ line }: MascotLineProps) {
  if (line === "bye") return m.mascot_bye()
  return (
    <>
      {m.mascot_star()}{" "}
      <a
        href={siteConfig.links.github}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackEvent({ name: "github_star_clicked", placement: "mascot" })}
        className={linkClass}
      >
        {m.mascot_star_link()}
        <span className="sr-only"> {m.new_tab()}</span>
      </a>
    </>
  )
}
