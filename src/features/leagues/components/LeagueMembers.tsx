import type { ReactNode } from "react"

import { cn } from "cn"

import type { LeagueBoardEntry, LeagueFace, MyLeague } from "@/types/league.types"

import { avatarSrc } from "@/helpers/avatar-src"

/** Members drawn before the rest become a "+N" circle; a phone has room for fewer. */
const STACK_DESKTOP = 5
const STACK_PHONE = 1
/** Faces on a card waiting for the ranking, where the name needs the room. */
const CARD_FACES = 3

const CIRCLE_CLASS =
  "flex size-6 shrink-0 items-center justify-center rounded-full ring-2 ring-card"

/**
 * A ranked league's members as one row of circles: faces for its members, letters for outsiders, and the rest as
 * "+N" in the last circle, so the stack is the count. A phone keeps one circle and the rest.
 */
export function LeagueMembers({
  entry,
  own
}: {
  entry: LeagueBoardEntry
  own: MyLeague | undefined
}) {
  const marks: { key: string; node: ReactNode }[] = own
    ? own.faces.map((face) => ({ key: face.login, node: <FaceImage face={face} /> }))
    : [
        ...entry.initials.map((initial, index) => ({
          key: `${index}:${initial}`,
          node: <Initial letter={initial} />
        })),
        ...entry.faces.map((face) => ({ key: face.login, node: <FaceImage face={face} /> }))
      ]
  const desktop = Math.min(marks.length, STACK_DESKTOP)
  const phone = Math.min(marks.length, STACK_PHONE)
  return (
    <span aria-hidden className="flex shrink-0 items-center -space-x-1.5">
      {marks.slice(0, desktop).map((mark, index) => (
        <span key={mark.key} className={cn("flex", index >= phone && "max-sm:hidden")}>
          {mark.node}
        </span>
      ))}
      <Rest count={entry.members - phone} className="sm:hidden" />
      <Rest count={entry.members - desktop} className="max-sm:hidden" />
    </span>
  )
}

function Rest({ count, className }: { count: number; className: string }) {
  if (count <= 0) return null
  return (
    <span
      className={cn(
        CIRCLE_CLASS,
        "w-auto min-w-6 bg-muted px-1 text-[0.6875rem] font-medium text-muted-foreground tabular-nums",
        className
      )}
    >
      +{count}
    </span>
  )
}

function Initial({ letter }: { letter: string }) {
  return (
    <span className={cn(CIRCLE_CLASS, "bg-accent text-[0.6875rem] font-semibold text-foreground")}>
      {letter}
    </span>
  )
}

function FaceImage({ face }: { face: LeagueFace }) {
  return (
    <img
      src={avatarSrc(face.avatarUrl, 24)}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      className="size-6 rounded-full bg-muted ring-2 ring-card"
    />
  )
}

/** A waiting company's first faces on its card. */
export function LeagueFaces({ entry, className }: { entry: LeagueBoardEntry; className?: string }) {
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center -space-x-2", className)}>
      {entry.initials.slice(0, CARD_FACES).map((initial, index) => (
        <Initial key={index} letter={initial} />
      ))}
      {entry.faces.slice(0, CARD_FACES).map((face) => (
        <FaceImage key={face.login} face={face} />
      ))}
    </span>
  )
}
