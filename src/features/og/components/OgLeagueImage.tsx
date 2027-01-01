import type { ReactNode } from "react"

import type { League, LeagueMember } from "@/types/league.types"
import { SKYLINE_COLORS } from "@/constants/skyline-card.constants"

import { drawableName } from "@/helpers/card/card-name"

import { OgSceneCard } from "@/features/og/components/OgSceneCard"
import { OgTemplate } from "@/features/og/components/OgTemplate"
import { OG_DIM, OG_GOLD, OG_MUTED, OG_PANEL, OG_RULE } from "@/features/og/constants/og.constants"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

/** Members in the table; the lead says how many there are in all. */
export const OG_LEAGUE_ROWS = 5

const TABLE_WIDTH = 640
const BAR_WIDTH = 170

type OgLeagueImageProps = {
  league: League
  /** Avatars of the first `OG_LEAGUE_ROWS` members in order. */
  avatars: (string | null)[]
}

/**
 * Link preview for a friend league: the first member's card and the top five with this month's points. A seat
 * that is still free shows as a dashed row while the table has room.
 */
export function OgLeagueImage({ league, avatars }: OgLeagueImageProps) {
  const rows = league.members.slice(0, OG_LEAGUE_ROWS)
  const [first] = rows
  const max = Math.max(0, ...rows.map((member) => member.points ?? 0))
  // Same rule as the page: nobody leads alone, or before anyone has scored.
  const hasLeader = league.members.length > 1 && max > 0
  const name = leagueName(league.name)
  const month = new Intl.DateTimeFormat(getLocale(), {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${league.month}T00:00:00Z`))

  return (
    <OgTemplate
      title={name}
      accent={name}
      lead={`${m.league_title()} · ${month} · ${m.league_members({ count: league.members.length })}`}
      gap={56}
    >
      {first ? <OgSceneCard player={first.player} avatar={avatars[0] ?? null} /> : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {rows.map((member, index) => (
          <MemberRow
            key={member.login}
            member={member}
            avatar={avatars[index] ?? null}
            max={max}
            leads={hasLeader && member.rank === 1}
          />
        ))}
        {!league.full && rows.length < OG_LEAGUE_ROWS ? (
          <Row border={`2px dashed #3a3f47`}>
            <div style={{ display: "flex", color: OG_DIM }}>{m.league_empty_seat()}</div>
          </Row>
        ) : null}
      </div>
    </OgTemplate>
  )
}

/** The name as the font can draw it; a name of only emoji falls back to "Friend league". */
function leagueName(name: string): string {
  const drawable = drawableName(name, "")
  return drawable === "@" ? m.league_title() : drawable
}

type RowProps = { border: string; background?: string; children: ReactNode }

function Row({ border, background, children }: RowProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        boxSizing: "border-box",
        gap: 16,
        width: TABLE_WIDTH,
        height: 52,
        padding: "0 18px",
        borderRadius: 12,
        border,
        backgroundColor: background,
        fontSize: 22,
        fontWeight: 700
      }}
    >
      {children}
    </div>
  )
}

type MemberRowProps = {
  member: LeagueMember
  avatar: string | null
  max: number
  leads: boolean
}

/** One of the top five: rank, face, name, a bar of the points, the points and the card's rating. */
function MemberRow({ member, avatar, max, leads }: MemberRowProps) {
  const share = max > 0 ? (member.points ?? 0) / max : 0
  const colors = SKYLINE_COLORS[member.player.rarity]
  return (
    <Row
      border={`1px solid ${leads ? "rgba(255,215,102,0.33)" : OG_RULE}`}
      background={leads ? "#221e14" : OG_PANEL}
    >
      <div style={{ display: "flex", width: 18, color: leads ? OG_GOLD : OG_MUTED }}>
        {String(member.rank)}
      </div>
      {avatar ? (
        <img src={avatar} width={34} height={34} style={{ borderRadius: 17 }} />
      ) : (
        <div
          style={{
            display: "flex",
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: "#2a2e35"
          }}
        />
      )}
      <div
        style={{
          display: "block",
          width: 190,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis"
        }}
      >
        {drawableName(member.player.name, member.login)}
      </div>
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
            width: BAR_WIDTH * share,
            borderRadius: 4,
            backgroundColor: leads ? OG_GOLD : OG_DIM
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          width: 62,
          fontSize: 24,
          color: leads ? OG_GOLD : "#fff"
        }}
      >
        {member.points === null ? "—" : String(member.points)}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
          width: 42,
          height: 30,
          borderRadius: 5,
          border: `2px solid ${colors.accent === colors.ink ? colors.ground : colors.accent}`,
          backgroundColor: colors.ground,
          color: colors.accent,
          fontSize: 20,
          lineHeight: 1
        }}
      >
        {String(member.player.ovr)}
      </div>
    </Row>
  )
}
