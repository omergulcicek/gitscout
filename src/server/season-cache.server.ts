import type { z } from "zod"

import type { FrozenSeason } from "@/types/season.types"

import { createKeyedCache } from "@/helpers/keyed-cache"

import { usesSampleData } from "@/env.server"
import {
  frozenSeasonSchema,
  getFrozenSeason,
  getSeasonFacts,
  seasonFactsSchema
} from "@/server/season-store.server"
import { readShared, writeShared } from "@/server/shared-cache.server"

const HOUR_MS = 60 * 60_000
const DAY_SECONDS = 24 * 60 * 60
/** A calendar is ~14 KB of JSON, several times that in memory. */
const FACTS_MAX = 150
const FROZEN_MAX = 300
/** Raise when the stored shape changes; the shared cache outlives deployments. */
const FORMAT = 1

type SeasonFacts = Awaited<ReturnType<typeof getSeasonFacts>>

const facts = createKeyedCache<SeasonFacts>({ max: FACTS_MAX, ttlMs: 24 * HOUR_MS })
const frozen = createKeyedCache<FrozenSeason | null>({ max: FROZEN_MAX, ttlMs: HOUR_MS })

/**
 * A second copy shared by every server. Memory holds only a few hundred players, so walking all the recaps again
 * and again would read ~60 MB from the database each round, out of a 5 GB month. A missing row is not kept.
 */
async function throughShared<T>(
  key: string,
  schema: z.ZodType<T>,
  ttlSeconds: number,
  load: () => Promise<T | null>
): Promise<T | null> {
  const shared = await readShared(key, schema)
  if (shared) return shared
  const value = await load()
  if (value) await writeShared(key, value, ttlSeconds)
  return value
}

/** The calendar changes only when the card is refreshed, so the list's `fetchedAt` names the copy. */
export const cachedSeasonFacts = (login: string, fetchedAt: string): Promise<SeasonFacts> =>
  usesSampleData
    ? getSeasonFacts(login)
    : facts.get(
        login.toLowerCase(),
        fetchedAt,
        () =>
          throughShared(
            `season-facts:${FORMAT}:${login.toLowerCase()}:${fetchedAt}`,
            seasonFactsSchema,
            7 * DAY_SECONDS,
            () => getSeasonFacts(login)
          ),
        (value) => value !== null
      )

/** A missing row is asked about again: it appears when the season is frozen. */
export const cachedFrozenSeason = (login: string, year: number): Promise<FrozenSeason | null> =>
  usesSampleData
    ? getFrozenSeason(login, year)
    : frozen.get(
        `${login.toLowerCase()}:${year}`,
        "",
        () =>
          throughShared(
            `season-frozen:${FORMAT}:${login.toLowerCase()}:${year}`,
            frozenSeasonSchema,
            DAY_SECONDS,
            () => getFrozenSeason(login, year)
          ),
        (value) => value !== null
      )
