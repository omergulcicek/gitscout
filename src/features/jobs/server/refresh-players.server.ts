import { timingSafeEqual } from "node:crypto"

import type { PlayerFacts } from "@/types/player.types"
import { REFRESH } from "@/constants/scoring.constants"

import { serverEnv } from "@/env.server"
import { fetchPlayerFacts } from "@/server/fetch-player-facts.server"
import { fetchLoginById, fetchRateLimit, GithubError } from "@/server/get-github-data.server"
import {
  getStalePlayers,
  postponePlayer,
  renameRefreshedPlayer,
  replacePlayerFacts
} from "@/server/player-write-store.server"
import type { StalePlayer } from "@/server/player-write-store.server"

/** Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`; the comparison is constant-time. */
export function isAuthorizedCron(header: string | null): boolean {
  const secret = serverEnv.CRON_SECRET
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return expected.length === received.length && timingSafeEqual(expected, received)
}

type RefreshResult = {
  refreshed: string[]
  /** Cards moved to their account's new username; the new name is in `refreshed` too. */
  renamed: { from: string; to: string }[]
  postponed: string[]
  failed: string[]
  /** Those not attempted in this run because time ran out or the GitHub quota ended; they're next in line in the following run. */
  skipped: string[]
  /** True when the run stopped to keep the visitors' share of the GitHub limit. */
  reserved: boolean
}

/** Whether both GitHub limits still hold more than the visitors' reserve. */
async function hasRoomForRefresh(): Promise<boolean> {
  const left = await fetchRateLimit()
  return left.core > REFRESH.reserve.core && left.graphql > REFRESH.reserve.graphql
}

const DAY_MS = 24 * 60 * 60_000

/** Midnight UTC `days` days before the day of `time`. */
const utcDayStart = (time: number, days: number) =>
  Math.floor(time / DAY_MS) * DAY_MS - days * DAY_MS

/** A quota or token error repeats on the next card too; the run stops there. */
const isFatal = (error: unknown) =>
  error instanceof GithubError && (error.kind === "rate-limit" || error.kind === "missing-token")

/** The account's data under `login`, or null when nobody has that username. */
async function factsOf(login: string): Promise<PlayerFacts | null> {
  try {
    return await fetchPlayerFacts(login)
  } catch (error) {
    if (error instanceof GithubError && error.kind === "not-found") return null
    throw error
  }
}

const stored = (facts: PlayerFacts) => ({
  login: facts.login,
  fetchedAt: new Date().toISOString(),
  facts
})

/**
 * Refreshes one card and returns the username it is stored under afterwards, or null when its account can't be
 * read. The card belongs to the GitHub account, not the name: when the name is gone or someone else has taken it,
 * the account is looked up by its id and the card moves to the new name, so it never gets another person's data.
 */
async function refreshCard({ login, githubId }: StalePlayer): Promise<string | null> {
  const facts = await factsOf(login)
  if (facts && (githubId === null || facts.githubId === githubId)) {
    await replacePlayerFacts(login, stored(facts))
    return login
  }
  const current = githubId === null ? null : await fetchLoginById(githubId)
  if (!current || current.toLowerCase() === login) return null
  const moved = await factsOf(current)
  if (!moved || moved.githubId !== githubId) return null
  // The old name keeps leading to the card only while nobody else has it.
  const outcome = await renameRefreshedPlayer(stored(moved), { keepOld: facts === null })
  if (outcome === "renamed") return current.toLowerCase()
  console.error("[refresh] could not move the card", login, current, outcome)
  return null
}

/**
 * Stale cards (verified owners' after `verifiedMaxAgeDays` UTC days, the rest after `maxAgeDays`), Türkiye first and then the oldest, fetched again from GitHub `concurrency` at a time; stops when
 * the time budget is spent. One card's error doesn't stop the others; a quota or token error, or reaching the
 * visitors' reserve, ends the run.
 */
export async function refreshStalePlayers(
  clock: () => number = Date.now,
  timeBudgetMs: number = REFRESH.timeBudgetMs,
  concurrency: number = REFRESH.concurrency,
  /** Cards fetched before this are stale; `maxAgeDays` ago by default, later before the monthly snapshot. */
  staleBefore: Date = new Date(clock() - REFRESH.maxAgeDays * DAY_MS)
): Promise<RefreshResult> {
  const result: RefreshResult = {
    refreshed: [],
    renamed: [],
    postponed: [],
    failed: [],
    skipped: [],
    reserved: false
  }
  const startedAt = clock()
  // On the 1st `staleBefore` is later than the verified cutoff; verified cards follow it then too.
  const verifiedBefore = new Date(
    Math.max(staleBefore.getTime(), utcDayStart(clock(), REFRESH.verifiedMaxAgeDays - 1))
  )
  const players = await getStalePlayers(REFRESH.maxPerRun, staleBefore, verifiedBefore)
  let next = 0
  let stopped = false

  // A function, not inline checks: other workers change these while this one awaits.
  const done = () => stopped || next >= players.length

  const stop = () => {
    stopped = true
    result.skipped.push(...players.slice(next).map(({ login }) => login))
    next = players.length
  }

  const refreshOne = async (player: StalePlayer) => {
    const { login } = player
    try {
      const current = await refreshCard(player)
      if (current === null) {
        await postponePlayer(login)
        result.postponed.push(login)
        return
      }
      if (current !== login) result.renamed.push({ from: login, to: current })
      result.refreshed.push(current)
    } catch (error) {
      console.error("[refresh] yenilenemedi", login, error instanceof Error ? error.message : error)
      result.failed.push(login)
      if (isFatal(error) && !stopped) stop()
    }
  }

  const worker = async () => {
    while (!done()) {
      if (clock() - startedAt >= timeBudgetMs) return stop()
      // Checked before every card: visitors share the same token and may be spending it meanwhile.
      try {
        if (!(await hasRoomForRefresh())) {
          result.reserved = true
          return stop()
        }
      } catch (error) {
        console.error("[refresh] kota okunamadı", error instanceof Error ? error.message : error)
        return stop()
      }
      // A worker that waited on the quota check may find the queue already stopped or emptied.
      if (done()) return
      const player = players[next++]
      if (player) await refreshOne(player)
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker))
  return result
}
