import type { ListPlayer } from "@/types/player.types"

import { drawableName, fitCardName } from "@/helpers/card/card-name"
import { rarityLabel, statLabel } from "@/helpers/player-text"

import { OgSceneCard } from "@/features/og/components/OgSceneCard"
import { OgStatTable, OgStatValue } from "@/features/og/components/OgStatTable"
import { OgTemplate } from "@/features/og/components/OgTemplate"
import { OG_GOLD, OG_RULE } from "@/features/og/constants/og.constants"
import * as m from "@/paraglide/messages.js"

const BAR_WIDTH = 230

type OgImageProps = { player: ListPlayer; avatar: string | null }

/**
 * A player's link preview: the card and its six stats written out, since the card's own numbers are too small to
 * read in a feed. Frequently changing data such as rank is left out on purpose, so a stale image in a shared
 * post is not wrong.
 */
export function OgImage({ player, avatar }: OgImageProps) {
  const name = fitCardName(drawableName(player.name, player.login), "full")
  const rating = String(player.ovr)

  return (
    <OgTemplate
      title={`${name} ${rating}`}
      accent={rating}
      lead={`@${player.login} · ${m.og_meta({ rarity: rarityLabel(player.rarity), position: player.position })}`}
      gap={64}
    >
      <OgSceneCard player={player} avatar={avatar} />
      <OgStatTable width={520}>
        {(key) => (
          <>
            <div style={{ display: "flex", width: 190 }}>{statLabel(key)}</div>
            <div
              style={{
                display: "flex",
                width: BAR_WIDTH,
                height: 8,
                borderRadius: 4,
                backgroundColor: OG_RULE
              }}
            >
              <div
                style={{
                  display: "flex",
                  width: (BAR_WIDTH * Math.min(player.stats[key].value, 100)) / 100,
                  borderRadius: 4,
                  backgroundColor: OG_GOLD
                }}
              />
            </div>
            <OgStatValue value={player.stats[key].value} lit />
          </>
        )}
      </OgStatTable>
    </OgTemplate>
  )
}
