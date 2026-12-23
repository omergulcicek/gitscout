import type { ListPlayer } from "@/types/player.types"

import { drawableName, fitCardName } from "@/helpers/card/card-name"
import { computeDuel } from "@/helpers/duel"
import { statLabel } from "@/helpers/player-text"
import { tiebreakRatings } from "@/helpers/scoring/tiebreak-ratings"

import { OgMysteryCard, OgSceneCard } from "@/features/og/components/OgSceneCard"
import { OgStatTable, OgStatValue } from "@/features/og/components/OgStatTable"
import { OgTemplate } from "@/features/og/components/OgTemplate"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

const TABLE_WIDTH = 328
const GAP = 48

type OgDuelImageProps = {
  left: ListPlayer
  right: ListPlayer
  leftAvatar: string | null
  rightAvatar: string | null
}

/** Link preview for a duel: the winner as the title and, between the cards, the six rounds with each winner lit. */
export function OgDuelImage({ left, right, leftAvatar, rightAvatar }: OgDuelImageProps) {
  const { rounds, score, winner, decidedBy } = computeDuel(left, right)
  const winnerName = winner ? titleName(winner === "left" ? left : right) : undefined
  // A level score is decided by the decimal overall rating; without this note "3 – 3" reads like a draw.
  const lead =
    decidedBy === "ovr"
      ? m.duel_overtime_note(tiebreakRatings(left.ovrExact, right.ovrExact, getLocale()))
      : `${titleName(left)} ${score.left} – ${score.right} ${titleName(right)}`

  return (
    <OgTemplate
      title={winnerName ? m.duel_winner({ name: winnerName }) : m.duel_draw()}
      accent={winnerName}
      lead={lead}
      gap={GAP}
    >
      <OgSceneCard player={left} avatar={leftAvatar} />
      <OgStatTable width={TABLE_WIDTH}>
        {(key) => {
          const round = rounds.find((item) => item.key === key)
          return round ? (
            <>
              <OgStatValue value={round.left} lit={round.winner === "left"} />
              {statLabel(key)}
              <OgStatValue value={round.right} lit={round.winner === "right"} />
            </>
          ) : null
        }}
      </OgStatTable>
      <OgSceneCard player={right} avatar={rightAvatar} />
    </OgTemplate>
  )
}

type OgOpenDuelImageProps = {
  left: ListPlayer
  leftAvatar: string | null
}

/**
 * Preview for a duel with only one side picked (`/vs?left=…`): the player's card faces a mystery card, so the
 * link reads as an open challenge instead of a finished result.
 */
export function OgOpenDuelImage({ left, leftAvatar }: OgOpenDuelImageProps) {
  const name = titleName(left)
  return (
    <OgTemplate title={m.duel_open_question({ name })} accent={name} lead={m.duel_lead()} gap={GAP}>
      <OgSceneCard player={left} avatar={leftAvatar} />
      <OgStatTable width={TABLE_WIDTH}>
        {(key) => (
          <>
            <OgStatValue value={left.stats[key].value} lit />
            {statLabel(key)}
            <OgStatValue value="?" lit={false} />
          </>
        )}
      </OgStatTable>
      <OgMysteryCard />
    </OgTemplate>
  )
}

const titleName = (player: ListPlayer) =>
  fitCardName(drawableName(player.name, player.login), "full")
