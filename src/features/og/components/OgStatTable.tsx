import type { ReactNode } from "react"

import type { StatKey } from "@/types/player.types"
import { STAT_ORDER } from "@/constants/scoring.constants"

import { OG_DIM, OG_GOLD, OG_RULE } from "@/features/og/constants/og.constants"

const ROW_HEIGHT = 46

type OgStatTableProps = { width: number; children: (key: StatKey) => ReactNode }

/** Six ruled lines, one for each stat in the card's order. */
export function OgStatTable({ width, children }: OgStatTableProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width }}>
      {STAT_ORDER.map((key, index) => (
        <div
          key={key}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: ROW_HEIGHT,
            borderTop: index === 0 ? "none" : `1px solid ${OG_RULE}`,
            fontSize: 23,
            fontWeight: 600,
            color: "#d5d8dd"
          }}
        >
          {children(key)}
        </div>
      ))}
    </div>
  )
}

/** A stat's value; `lit` ones are gold. */
export function OgStatValue({ value, lit }: { value: number | string; lit: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: 56,
        fontSize: 31,
        fontWeight: 700,
        color: lit ? OG_GOLD : OG_DIM
      }}
    >
      {String(value)}
    </div>
  )
}
