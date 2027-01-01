import { notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { z } from "zod"

import type { PlayerDetail } from "@/types/player.types"
import { THANKS_LOGINS } from "@/constants/thanks.constants"
import { usernameSchema } from "@/schemas/player.schema"

import { pageCachePolicy } from "@/helpers/cacheable-page"
import { toListPlayer, withLiveEntry } from "@/helpers/list-player"
import { playerCountry } from "@/helpers/player-country"
import { listLanguages } from "@/helpers/player-language"
import { profileRise } from "@/helpers/profile-rise"
import { benchmarkPool, computeBenchmarks } from "@/helpers/scoring/benchmarks"
import { computeRanking } from "@/helpers/scoring/score-player"
import { tierPeers } from "@/helpers/scoring/tier-peers"
import { seasonMentors } from "@/helpers/season/season-mentors"
import { similarMatches, similarMatchesFrom } from "@/helpers/similar-matches"
import { similarCreators } from "@/helpers/similar-players"

import { cacheServerFnAnswer } from "@/server/cdn-cache.server"
import { getLeagueTitleMonths } from "@/server/league-store.server"
import {
  cachedLanguageMixes,
  cachedList,
  cachedPlayers,
  cachedRises,
  cachedSnapshotRatings
} from "@/server/list-cache.server"
import { loadSeasonReport } from "@/server/player-reads.server"
import { cachedProfileByAnyLogin } from "@/server/profile-cache.server"

/** How many of the recap's people to learn from a profile shows: one row of cards. */
const PROFILE_MENTORS = 2

/** Side data: a failed read is reported and the profile opens without the badge. */
async function leagueTitlesOf(login: string): Promise<string[]> {
  try {
    return await getLeagueTitleMonths(login)
  } catch (error) {
    console.error("[league] could not read a player's titles", error)
    return []
  }
}

export const getPlayer = createServerFn({ method: "GET" })
  // An invalid username counts as "not found" (404), not a validation error (500).
  .validator(z.object({ username: z.string() }))
  .handler(async ({ data }): Promise<PlayerDetail> => {
    const username = usernameSchema.safeParse(data.username)
    if (!username.success) throw notFound()
    const list = await cachedList()
    const profile = await cachedProfileByAnyLogin(username.data, list)
    if (!profile) throw notFound()
    const { player, dreamTeam, seasons } = profile
    // Read after the list and profile: queries share one connection.
    const { rises } = await cachedRises()
    const { ratings } = await cachedSnapshotRatings()
    const mixes = await cachedLanguageMixes()
    const { players: all, entry } = withLiveEntry(list.players, player)
    const byLogin = new Map(all.map((listed) => [listed.login.toLowerCase(), listed]))
    const card = entry ?? toListPlayer(player)
    const mentors = seasonMentors(card, all, mixes)
    const mentorsTr = playerCountry(card) === "TR" ? seasonMentors(card, all, mixes, "TR") : mentors
    const leagueTitles = await leagueTitlesOf(player.login)
    const pool = benchmarkPool(player, all)
    // Kept and purged with the profile page itself: a refresh or an owner's edit takes both out by tag.
    const policy = pageCachePolicy(`/u/${player.login}`)
    if (policy) cacheServerFnAnswer(policy)
    return {
      ...player,
      // The list entry carries the languages; a card not listed yet takes them from its own summary.
      ranking: computeRanking({ ...listLanguages(player), ...card }, all),
      benchmarks: computeBenchmarks(player, pool.players),
      benchmarkPool: { position: pool.position, total: pool.players.length },
      tierPeers: tierPeers(player, all),
      dreamTeam: dreamTeam.flatMap((login) => byLogin.get(login.toLowerCase()) ?? []),
      similar: similarMatches(card, all, mixes),
      similarTr: similarMatchesFrom(card, all, mixes, "TR"),
      similarCreators: similarCreators(player, all),
      mentors: { ...mentors, list: mentors.list.slice(0, PROFILE_MENTORS) },
      mentorsTr: { ...mentorsTr, list: mentorsTr.list.slice(0, PROFILE_MENTORS) },
      seasons,
      weeklyRise: profileRise(player, rises, ratings),
      leagueTitles
    }
  })

export const getSeason = createServerFn({ method: "GET" })
  .validator(
    z.object({
      username: z.string(),
      year: z.number().int().optional(),
      // The page's language picks the rival's pool, so each language is its own report.
      locale: z.enum(["en", "tr"]).default("en")
    })
  )
  .handler(({ data }) => loadSeasonReport(data))

/** Social proof on the login page: how many accounts signed in, and a few of their avatars. */
export type VerifiedProof = { count: number; avatars: { login: string; avatarUrl: string }[] }

/** Read from the cached list, so it costs no extra database traffic. */
export const getVerifiedProof = createServerFn({ method: "GET" }).handler(
  async (): Promise<VerifiedProof> => {
    const verified = (await cachedPlayers()).filter((player) => player.verified)
    return {
      count: verified.length,
      avatars: verified.slice(0, 5).map(({ login, avatarUrl }) => ({ login, avatarUrl }))
    }
  }
)

/** Lowercase logins of the people on the thanks page whose accounts are verified, from the cached list. */
export const getThanksVerified = createServerFn({ method: "GET" }).handler(
  async (): Promise<string[]> => {
    const thanked = new Set(THANKS_LOGINS.map((login) => login.toLowerCase()))
    return (await cachedPlayers())
      .filter((player) => player.verified && thanked.has(player.login.toLowerCase()))
      .map((player) => player.login.toLowerCase())
  }
)
