import { useRef } from "react"

import { Link } from "@tanstack/react-router"
import { createPortal } from "react-dom"

import type { ListPlayer } from "@/types/player.types"

import { getLangParam } from "@/helpers/localized-url"
import { monthName } from "@/helpers/month-name"

import { MiniPlayerCard } from "@/components/shared/player/MiniPlayerCard"
import { RevealConfetti } from "@/components/shared/player/RevealConfetti"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { PixelCrown } from "@/features/leagues/components/PixelCrown"
import { useLeagueWin } from "@/features/leagues/hooks/use-league-win"
import * as m from "@/paraglide/messages.js"

type LeagueWinMomentProps = {
  /** The signed-in person's own card. */
  player: ListPlayer
  /** Only for the person themselves. */
  enabled: boolean
  /** On their profile the badge is right behind the dialog, so no link to it. */
  onProfile?: boolean
}

/** The winner's moment after a friend league month closes: their card under a crown, once. */
export function LeagueWinMoment({ player, enabled, onProfile = false }: LeagueWinMomentProps) {
  const { win, dismiss } = useLeagueWin(player.login, enabled)
  const closeRef = useRef<HTMLButtonElement>(null)
  if (!win) return null

  return (
    <>
      <Dialog open onOpenChange={(open) => (open ? undefined : dismiss())}>
        {/* Focus starts on the way out, not on the card, whose ring would read as part of the picture. */}
        <DialogContent
          showCloseButton={false}
          initialFocus={closeRef}
          className="max-w-sm gap-5 p-6"
        >
          <div className="flex flex-col items-center gap-2">
            <PixelCrown className="h-8 w-12" />
            <div className="w-32">
              <MiniPlayerCard player={player} showFlag={false} isFirst />
            </div>
          </div>
          <DialogHeader className="items-center text-center sm:text-center">
            <DialogTitle className="text-lg text-balance">
              {m.league_win_title({ month: monthName(win.month) })}
            </DialogTitle>
            <DialogDescription className="text-center text-balance">
              {m.league_win_body({ points: win.points })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-center">
            {onProfile ? null : (
              <Link
                to="/{-$lang}/u/$username"
                params={{ lang: getLangParam(), username: player.login }}
                className={buttonVariants({ variant: "gitscout", size: "sm" })}
              >
                {m.league_win_profile()}
              </Link>
            )}
            <DialogClose
              ref={closeRef}
              render={<Button size="sm" variant={onProfile ? "gitscout" : "ghost"} />}
            >
              {m.level_up_close()}
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Over the dialog's dimmed backdrop, which would otherwise grey it out. */}
      {createPortal(<RevealConfetti className="z-60" />, document.body)}
    </>
  )
}
