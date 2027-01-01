import type { Top } from "@/types/player.types"

import { topName, topTitle } from "@/helpers/leaderboard/top-text"

import { OgFlag } from "@/features/og/components/OgFlag"
import { OgSceneCard } from "@/features/og/components/OgSceneCard"
import { OgTemplate } from "@/features/og/components/OgTemplate"
import * as m from "@/paraglide/messages.js"

/** How many cards the preview draws. */
export const OG_TOP_CARDS = 4

type OgTopImageProps = {
  top: Top
  /** Avatars of `top.players` in order, up to `OG_TOP_CARDS`. */
  avatars: (string | null)[]
}

/** Link preview for a country's or language's page, open or locked: its name and the cards leading it. */
export function OgTopImage({ top, avatars }: OgTopImageProps) {
  return (
    <OgTemplate
      icon={top.kind === "country" ? <OgFlag country={top.country} height={44} /> : undefined}
      title={topTitle(top)}
      accent={topName(top)}
      lead={m.og_top_lead()}
      gap={44}
    >
      {top.players.slice(0, OG_TOP_CARDS).map((player, index) => (
        <OgSceneCard key={player.login} player={player} avatar={avatars[index] ?? null} />
      ))}
    </OgTemplate>
  )
}
