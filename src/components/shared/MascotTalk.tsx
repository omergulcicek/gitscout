import { useEffect, useRef, useState } from "react"

import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "cn"

import { SKYLINE_MASCOT_SIZE } from "@/constants/pixel-skyline.constants"
import { siteConfig } from "@/config/site.config"

import { trackEvent, trackFeatureOnce } from "@/lib/analytics"

import { GitscoutMark } from "@/components/shared/icons/GitscoutMark"
import { Popover, PopoverContent, PopoverDescription } from "@/components/ui/popover"
import * as m from "@/paraglide/messages.js"

/** What the mascot says, in order. The next line comes by itself, or sooner with another click. */
const LINES = ["busy", "star"] as const

/** How long the star invitation stays without anyone on it: enough to read it twice and reach for the link. */
const STAR_MS = 6000
/** The grumble is short, and nothing holds it: the invitation is what it leads to. */
const BUSY_MS = 2500

/** Time on screen before it grumbles unasked, and before each time after that. */
const FIRST_GRUMBLE_MS = 10_000
const NEXT_GRUMBLE_MS = 60_000
const LOOK_MS = 1000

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
  /** Now and then it grumbles by itself, until someone clicks it. */
  grumbles?: boolean
}

/** On screen, with nobody typing: a bubble over a form would be a nuisance. */
function canGrumble(box: HTMLElement | null) {
  if (!box || document.hidden || document.activeElement?.matches("input, textarea")) return false
  const { top, bottom } = box.getBoundingClientRect()
  return top > 0 && bottom < window.innerHeight
}

/** A small hop with each line. */
function jump(box: HTMLElement | null) {
  if (!box || typeof box.animate !== "function") return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  box.animate(JUMP, { duration: 420 })
}

/** The mascot as a button that says a line in a pixel bubble. It waits while someone is on it or reading. */
export function MascotTalk({ hold, flee, grumbles = false }: MascotTalkProps) {
  const [open, setOpen] = useState(false)
  const [line, setLine] = useState(0)
  const [isNear, setIsNear] = useState(false)
  const [isReading, setIsReading] = useState(false)
  const [isUnasked, setIsUnasked] = useState(false)
  const [wasClicked, setWasClicked] = useState(false)
  const hasGrumbled = useRef(false)
  const mark = useRef<HTMLSpanElement>(null)
  const isHeld = open || isNear
  const isBusy = LINES[line] === "busy"

  useEffect(() => (isHeld ? hold() : undefined), [isHeld, hold])

  useEffect(() => {
    if (!open || (isReading && !isBusy)) return
    const timer = setTimeout(
      () => {
        // Nobody asked, so it goes back to its walk without the invitation.
        // It stays unasked while it closes, or the focus would move to the mascot.
        if (isUnasked) {
          setOpen(false)
          return
        }
        if (isBusy) {
          setLine((current) => current + 1)
          jump(mark.current)
          return
        }
        setIsReading(false)
        setOpen(false)
        // Back to work, so a pointer still on it doesn't hold it.
        setIsNear(false)
        flee()
      },
      isBusy ? BUSY_MS : STAR_MS
    )
    return () => clearTimeout(timer)
  }, [open, isBusy, isUnasked, isReading, flee])

  useEffect(() => {
    if (!grumbles || open || wasClicked) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const wait = hasGrumbled.current ? NEXT_GRUMBLE_MS : FIRST_GRUMBLE_MS
    let seen = 0
    const looking = setInterval(() => {
      if (!canGrumble(mark.current)) return
      seen += LOOK_MS
      if (seen < wait) return
      hasGrumbled.current = true
      setLine(0)
      setIsUnasked(true)
      setOpen(true)
      jump(mark.current)
    }, LOOK_MS)
    return () => clearInterval(looking)
  }, [grumbles, open, wasClicked])

  return (
    <Popover
      open={open}
      onOpenChange={(next, { reason }) => {
        setIsUnasked(false)
        if (next || reason === "trigger-press") {
          trackFeatureOnce("mascot_talk")
          setWasClicked(true)
        }
        if (next) {
          setLine(0)
          jump(mark.current)
        } else if (reason === "trigger-press" && line < LINES.length - 1) {
          // Another click asks for the next line; only the last one closes.
          setLine(line + 1)
          jump(mark.current)
          return
        }
        if (!next && !isBusy) {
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
        // Nor may a grumble nobody asked for move it.
        initialFocus={(type) => !isUnasked && type !== "mouse" && type !== "touch"}
        finalFocus={isUnasked ? false : undefined}
        aria-label={m.mascot_name()}
        onPointerEnter={() => setIsReading(true)}
        onPointerLeave={() => setIsReading(false)}
        onFocus={() => setIsReading(true)}
        onBlur={() => setIsReading(false)}
        className={cn(
          "w-auto max-w-64 bg-transparent p-0 text-background shadow-none ring-0",
          isUnasked && "pointer-events-none"
        )}
      >
        <PopoverDescription
          aria-live={isUnasked ? "off" : "polite"}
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
  if (line === "busy") return m.mascot_busy()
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
