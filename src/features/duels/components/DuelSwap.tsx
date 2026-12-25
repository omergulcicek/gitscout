import { ArrowLeftRight } from "lucide-react"

import type { PlayerDetail } from "@/types/player.types"

import type { DuelSide } from "@/helpers/duel"

import { PlayerCombobox } from "@/components/shared/PlayerCombobox"
import { SocialLinks } from "@/components/shared/SocialLinks"
import { buttonVariants } from "@/components/ui/button"
import * as m from "@/paraglide/messages.js"

type DuelSwapProps = {
  id: string
  side: DuelSide
  player: PlayerDetail
  /** Logins the search leaves out: both sides of this duel. */
  exclude: readonly string[]
  onPick: (login: string) => void
  onCreate: (username: string) => void
  /** A card is being made for either side. */
  isBusy: boolean
  /** The card being made is for this side. */
  isCreating: boolean
}

/** Under a card: the button that opens the search for someone else on this side, and the player's own links. */
export function DuelSwap({
  id,
  side,
  player,
  exclude,
  onPick,
  onCreate,
  isBusy,
  isCreating
}: DuelSwapProps) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5">
      <div className="flex flex-wrap items-center justify-center gap-1">
        <PlayerCombobox
          id={id}
          exclude={exclude}
          value={null}
          onChange={(next) => {
            if (next) onPick(next.login)
          }}
          placeholder={m.duel_change_placeholder()}
          onCreate={onCreate}
          isCreating={isBusy}
          align={side === "right" ? "end" : "start"}
          contentClassName="w-72 max-w-[calc(100vw-2rem)]"
          trigger={
            <button
              type="button"
              // As a combobox it takes no name from its text.
              aria-label={m.duel_change_named({ name: player.name })}
              className={buttonVariants({ variant: "gitscout-outline", size: "sm" })}
            >
              <ArrowLeftRight aria-hidden />
              {m.duel_change()}
            </button>
          }
        />
        <SocialLinks login={player.login} links={player.socialLinks} />
      </div>
      <p aria-live="polite" className="text-xs text-balance text-muted-foreground empty:hidden">
        {isCreating ? m.add_preparing() : null}
      </p>
    </div>
  )
}
