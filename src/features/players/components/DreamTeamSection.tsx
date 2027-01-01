import { useEffect, useRef, useState } from "react"

import { Plus } from "lucide-react"
import { cn } from "cn"
import { toast } from "sonner"

import type { ListPlayer } from "@/types/player.types"
import { CREATOR_CARD_BY_ID } from "@/constants/creator-cards.constants"
import { DREAM_TEAM_SIZE } from "@/constants/profile.constants"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { trackEvent } from "@/lib/analytics"
import { reportError } from "@/lib/report-error"
import { toFallbackCreatorPlayer } from "@/helpers/card/creator-card"
import { titleText } from "@/helpers/player-text"
import { sameLogin } from "@/helpers/same-login"

import { usePlayersByLogin } from "@/hooks/use-players-by-login"

import { MiniPlayerCard } from "@/components/shared/player/MiniPlayerCard"
import { SkylineCardMini } from "@/components/shared/player/SkylineCardMini"
import { PlayerCombobox } from "@/components/shared/PlayerCombobox"
import { useDreamTeam } from "@/features/players/hooks/use-dream-team-pick"
import * as m from "@/paraglide/messages.js"

type DreamTeamSectionProps = {
  /** Whose profile this is. */
  owner: { login: string; name: string }
  /** The owner's picks in order, as the page was rendered; empty when they haven't picked any. */
  players: ListPlayer[]
}

// One column per slot: a fixed width on phones, where the row scrolls; an equal share on wide screens. The auto
// margins center a short squad on phones without pushing a long one out of reach.
const SLOT_CLASS =
  "flex w-36 shrink-0 snap-start flex-col items-center gap-3 max-lg:first:ms-auto max-lg:last:me-auto lg:max-w-46 lg:shrink lg:basis-0 lg:grow"

const CARD_CLASS = "w-28 lg:w-34"

/**
 * Where each pick stands, in the owner's order: the first ones highest and in the middle, the rest in pairs beside
 * them. Wide screens seat them by `seat`; phones scroll them first to last. An even squad has no middle place, so
 * its first two share the top, or the whole row would lean to one side.
 */
const ODD_PLACES = [
  { seat: "lg:order-3", height: 108 },
  { seat: "lg:order-2", height: 84 },
  { seat: "lg:order-4", height: 84 },
  { seat: "lg:order-1", height: 60 },
  { seat: "lg:order-5", height: 60 }
] as const
const EVEN_PLACES = [
  { seat: "lg:order-2", height: 108 },
  { seat: "lg:order-3", height: 108 },
  { seat: "lg:order-1", height: 84 },
  { seat: "lg:order-4", height: 84 }
] as const

/**
 * The profile owner's dream team as mini cards on steps, the first pick highest, each opening that player's profile; hidden from visitors with no
 * picks. A verified owner sees their squad as it is saved now and an empty card for each open slot, which adds a
 * player on the spot; reordering and removing stay in settings.
 */
export function DreamTeamSection({ owner, players }: DreamTeamSectionProps) {
  const dreamTeam = useDreamTeam()
  const editable = dreamTeam.access === "verified" && sameLogin(dreamTeam.viewerLogin, owner.login)
  // The page may be cached from before the owner's last change; their session has the squad as saved.
  const logins = editable ? dreamTeam.team : players.map((player) => player.login)
  const { data: fetched = [] } = usePlayersByLogin(editable ? dreamTeam.team : [])
  // A player just picked draws from the search result before the squad's lookup has answered.
  const [picked, setPicked] = useState<ListPlayer[]>([])

  // The slot that was picked from is gone after a pick, which would drop focus to the page: it moves on to the
  // next empty card, or to the new card once the squad is full.
  const listRef = useRef<HTMLOListElement>(null)
  const focusAfterPick = useRef(false)
  useEffect(() => {
    if (!focusAfterPick.current) return
    focusAfterPick.current = false
    const list = listRef.current
    const next =
      list?.querySelector<HTMLElement>("[data-dream-team-slot]") ??
      list?.querySelector<HTMLElement>("li:last-child a")
    next?.focus()
  })

  if (!editable && players.length === 0) return null

  const known = new Map(
    [...picked, ...players, ...fetched].map((player) => [player.login.toLowerCase(), player])
  )
  const openSlots = editable ? DREAM_TEAM_SIZE - logins.length : 0

  const places = (logins.length + openSlots) % 2 === 0 ? EVEN_PLACES : ODD_PLACES

  const add = (player: ListPlayer) => {
    focusAfterPick.current = true
    setPicked((current) => [...current, player])
    const change = dreamTeam.commit([...dreamTeam.team, player.login.toLowerCase()])
    change.saved.catch((error: unknown) => {
      reportError(error, "Could not save the dream team")
      toast.error(m.dream_team_save_failed())
    })
  }

  return (
    <section aria-labelledby="dream-team-heading" className="flex min-w-0 flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="dream-team-heading" className="text-xl font-semibold text-balance">
            {m.dream_team_title()}
          </h2>
          <p className="text-sm text-balance text-muted-foreground">
            {logins.length === 0
              ? m.dream_team_empty_own()
              : m.dream_team_lead({ name: owner.name })}
          </p>
        </div>
      </div>

      {/* Phones: the row scrolls sideways inside the box and snaps per card. Scrolling clips it top and bottom too,
          so the room a card needs to lift on hover is part of the row. */}
      <div className="surface overflow-hidden">
        <ol
          ref={listRef}
          className="relative flex snap-x snap-mandatory scroll-px-4 items-end gap-1 overflow-x-auto px-4 pt-6 lg:justify-center lg:px-6 lg:pt-8"
        >
          {logins.map((login, index) => {
            const player = known.get(login.toLowerCase())
            return (
              <li key={login} className={cn(SLOT_CLASS, places[index]?.seat)}>
                <div className={CARD_CLASS}>
                  {player ? (
                    <MiniPlayerCard
                      player={player}
                      onOpen={() =>
                        trackEvent({ name: "cta_clicked", placement: "profile_dream_team_card" })
                      }
                    />
                  ) : (
                    <div role="img" aria-label={login} className="grid">
                      <GhostCard />
                      <div className="col-start-1 row-start-1 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
                    </div>
                  )}
                </div>
                <TeamStep height={places[index]?.height} player={player} />
              </li>
            )
          })}
          {Array.from({ length: openSlots }, (_, index) => (
            <li
              key={`open-${logins.length + index}`}
              className={cn(SLOT_CLASS, places[logins.length + index]?.seat)}
            >
              <div className={CARD_CLASS}>
                <OpenSlot exclude={[owner.login, ...logins]} active={index === 0} onPick={add} />
              </div>
              <TeamStep height={places[logins.length + index]?.height} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

type TeamStepProps = {
  height: number | undefined
  /** Whoever stands on it; an open slot's step stays blank. */
  player?: ListPlayer
}

/** What a card stands on, with the player's position and title. */
function TeamStep({ height, player }: TeamStepProps) {
  return (
    <div
      style={{
        height,
        borderColor: player ? SKYLINE_COLORS[player.rarity].edge : undefined
      }}
      className="flex w-full flex-col items-center gap-0.5 border-t-4 bg-muted px-2 pt-2 text-center"
    >
      {player ? (
        <>
          <span lang="en" className="text-sm font-semibold">
            {player.position}
          </span>
          <span className="w-full truncate text-xs text-muted-foreground">
            {titleText(player.title)}
          </span>
        </>
      ) : null}
    </div>
  )
}

// Sizes the empty slots to a real card; drawn invisible, so its avatar is a blank image and fetches nothing.
const GHOST_PLAYER: ListPlayer = {
  ...toFallbackCreatorPlayer(CREATOR_CARD_BY_ID.torvalds),
  avatarUrl: "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
}

const EMPTY_CARD_CLASS =
  "col-start-1 row-start-1 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border px-1 text-center text-xs text-balance font-medium text-muted-foreground"

/** An invisible card, so whatever shares its grid cell is as tall as a real one. */
function GhostCard() {
  return (
    <div aria-hidden className="invisible col-start-1 row-start-1">
      <SkylineCardMini player={GHOST_PLAYER} showFlag />
    </div>
  )
}

type OpenSlotProps = {
  /** Who can't be picked: the owner and the squad already in place. */
  exclude: string[]
  /** Only the first open slot adds; the ones after it are plain places, not five tab stops doing one thing. */
  active: boolean
  onPick: (player: ListPlayer) => void
}

/**
 * An empty card in the squad's row, as tall as a real one whatever its fonts: an invisible card sits under it in
 * the same grid cell. The active one opens a search against the card, and the player picked takes the slot.
 */
function OpenSlot({ exclude, active, onPick }: OpenSlotProps) {
  return (
    <div className="grid">
      <GhostCard />
      {active ? (
        <PlayerCombobox
          id="dream-team-slot-search"
          exclude={exclude.map((login) => login.toLowerCase())}
          value={null}
          onChange={(player) => {
            if (player) onPick(player)
          }}
          placeholder={m.dream_team_add()}
          contentClassName="w-72 max-w-[calc(100vw-2rem)]"
          trigger={
            <button
              type="button"
              data-dream-team-slot
              // As a combobox it takes no name from its text.
              aria-label={m.dream_team_open_slot()}
              className={cn(
                EMPTY_CARD_CLASS,
                "transition-colors outline-none hover:border-[#edc04a] hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-popup-open:border-[#edc04a] data-popup-open:text-foreground"
              )}
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                <Plus aria-hidden className="size-5" />
              </span>
              {m.dream_team_open_slot()}
            </button>
          }
        />
      ) : (
        <div aria-hidden className={cn(EMPTY_CARD_CLASS, "opacity-50")} />
      )}
    </div>
  )
}
