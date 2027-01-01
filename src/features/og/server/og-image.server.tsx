import { isNotFound } from "@tanstack/react-router"

import type { ListPlayer } from "@/types/player.types"
import { leagueCodeSchema } from "@/schemas/league.schema"
import { usernameSchema } from "@/schemas/player.schema"

import { OG_SIZE, renderOgPng } from "@/lib/og-image"
import {
  dayStamp,
  isNewerOgVersion,
  ogVersion,
  recapOgVersion,
  weekStamp
} from "@/helpers/card/og-version"
import { createKeyedCache } from "@/helpers/keyed-cache"
import { createRollingLimit } from "@/helpers/rolling-limit"
import { SEASON_YEAR } from "@/helpers/season/season"
import { seasonStorySlides } from "@/helpers/season/season-story"

import { OgDuelImage, OgOpenDuelImage } from "@/features/og/components/OgDuelImage"
import { OgImage } from "@/features/og/components/OgImage"
import { OG_LEAGUE_ROWS, OgLeagueImage } from "@/features/og/components/OgLeagueImage"
import { OgRecapImage } from "@/features/og/components/OgRecapImage"
import { OG_TOP_CARDS, OgTopImage } from "@/features/og/components/OgTopImage"
import { canonicalUrl } from "@/features/og/helpers/canonical-url"
import {
  cachedImage,
  drawnCard,
  drawOnce,
  imageCacheHeader,
  INCOMPLETE_IMAGE_CACHE_CONTROL
} from "@/features/og/server/image-cache.server"
import { getLocale } from "@/paraglide/runtime.js"
import { findLeague } from "@/server/leagues.server"
import { cachedList } from "@/server/list-cache.server"
import { findListPlayers, loadSeasonReport } from "@/server/player-reads.server"
import { getRenamedLogin, getScoredPlayer } from "@/server/player-store.server"
import { findTop } from "@/server/top-pages.server"

/** A 280px avatar is ~30 KB; anything far bigger isn't an avatar and would bloat the render. */
const MAX_AVATAR_BYTES = 1024 * 1024

/** The photo fills the card's 320px width and the badge is drawn at 2x; 460 is as large as GitHub keeps most. */
export const CARD_AVATAR_PX = 460

/** The avatar is fetched small and embedded in the image; a placeholder is drawn if it can't be fetched. */
export async function loadAvatar(avatarUrl: string, size = 280): Promise<string | null> {
  try {
    const url = new URL(avatarUrl)
    url.searchParams.set("s", String(size))
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) return null
    if (Number(response.headers.get("content-length") ?? 0) > MAX_AVATAR_BYTES) return null
    const bytes = await response.arrayBuffer()
    if (bytes.byteLength > MAX_AVATAR_BYTES) return null
    const type = response.headers.get("content-type") ?? "image/png"
    const data = Buffer.from(bytes).toString("base64")
    return `data:${type};base64,${data}`
  } catch (error) {
    console.error("[og] avatar alınamadı", error instanceof Error ? error.message : error)
    return null
  }
}

/**
 * The PNG response. Its address carries a version (`v`), so it can be cached for long; a picture drawn
 * without its avatars only briefly, so the next request draws it again.
 */
function pngResponse({
  png,
  hit,
  complete
}: {
  png: Uint8Array
  hit: boolean
  complete: boolean
}): Response {
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(png.byteLength),
      "Cache-Control": complete
        ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400"
        : INCOMPLETE_IMAGE_CACHE_CONTROL,
      "X-Image-Size": `${OG_SIZE.width}x${OG_SIZE.height}`,
      ...imageCacheHeader(hit)
    }
  })
}

/** Misses are cached briefly too, so probing unknown names doesn't hit the database every time. */
function notFound(): Response {
  return new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300" }
  })
}

/**
 * Sends any other query string to the one URL that is rendered and cached: the card's current version
 * and nothing else. Without this, `?v=random` or `?x=1` would skip the CDN and re-render every time.
 * The redirect itself is cheap (no render) and cached for a while.
 */
export function redirectTo(location: string): Response {
  return new Response(null, {
    status: 308,
    headers: { Location: location, "Cache-Control": "public, max-age=3600, s-maxage=3600" }
  })
}

/** Changes this close to the list's last look may be missing from it: the two clocks can differ. */
const LIST_OVERLAP_MS = 2 * 60_000

/** A player read live for a preview, kept a minute per server. */
const liveCards = createKeyedCache<ListPlayer | null>({ max: 200, ttlMs: 60_000 })

/** A card read live, also by a username its account no longer has; the address is then corrected by a redirect. */
async function readCard(login: string): Promise<ListPlayer | null> {
  const card = await getScoredPlayer(login)
  if (card) return card
  const current = await getRenamedLogin(login)
  return current ? await getScoredPlayer(current) : null
}

/** `url`'s path with its last `count` segments replaced by the stored logins (their real casing). */
function withLogins(url: URL, logins: string[]): string {
  const segments = url.pathname.split("/")
  return [...segments.slice(0, segments.length - logins.length), ...logins].join("/")
}

/**
 * The cards a preview draws, by login, from the cached list: a preview never costs a database read for a
 * listed player. The list can be a few minutes older than what the page read, so a requested `v` newer than
 * every card's refresh means a listed card changed since; then the listed cards are read from the database
 * too, like players missing from the list. Otherwise this server would redirect to its older `v`, and the CDN
 * keeps redirects for an hour. A `v` the list has already looked past can't be newer than it, and each
 * player's live read is kept a minute: anyone can put any `v` in an address, and each new one misses the CDN.
 * Reads run one after the other, as the pooler connection dislikes overlapping queries. `null` when a player
 * does not exist.
 */
async function previewCards(logins: string[], url: URL): Promise<ListPlayer[] | null> {
  const listed = await findListPlayers(logins)
  // Read after the list lookup, which has just brought it up to date.
  const { at: listAt } = await cachedList()
  const cards: ListPlayer[] = []
  const fromList: [index: number, login: string][] = []
  for (const [index, login] of logins.entries()) {
    const card = listed.get(login.toLowerCase())
    if (card) fromList.push([index, login])
    const read = card ?? (await readCard(login))
    if (!read) return null
    cards.push(read)
  }
  const newest = Math.max(...cards.map((card) => Date.parse(card.fetchedAt)))
  if (!isNewerOgVersion(url.searchParams.get("v"), Math.max(newest, listAt - LIST_OVERLAP_MS))) {
    return cards
  }

  for (const [index, login] of fromList) {
    const read = await liveCards.get(login.toLowerCase(), "", () => readCard(login))
    if (!read) return null
    cards[index] = read
  }
  return cards
}

/**
 * A player's link preview image. Since the URL carries the card's refresh date (`v`), it can be cached for a long
 * time; when the card refreshes the URL changes and platforms fetch the new image.
 */
export async function playerOgResponse(username: string, url: URL): Promise<Response> {
  const parsed = usernameSchema.safeParse(username)
  if (!parsed.success) return notFound()
  const [player] = (await previewCards([parsed.data], url)) ?? []
  if (!player) return notFound()
  const canonical = canonicalUrl(
    url,
    { v: ogVersion(Date.parse(player.fetchedAt)) },
    withLogins(url, [player.login])
  )
  if (canonical) return redirectTo(canonical)

  const image = await cachedImage(
    { name: "player", locale: getLocale(), data: drawnCard(player) },
    async () => {
      const avatar = await loadAvatar(player.avatarUrl, CARD_AVATAR_PX)
      const png = await renderOgPng(<OgImage player={player} avatar={avatar} />)
      return { png, complete: avatar !== null }
    }
  )
  return pngResponse(image)
}

/**
 * The link preview of a player's recap: the story's summary on its side. Its address carries the card's refresh
 * time like the profile's, and the stored copy is keyed by the card alone, so a stored picture costs no more
 * than the profile preview; the season is read only when the picture is drawn. Its place in the field can
 * therefore be up to a week old.
 */
export async function recapOgResponse(username: string, url: URL): Promise<Response> {
  const parsed = usernameSchema.safeParse(username)
  if (!parsed.success) return notFound()
  const [player] = (await previewCards([parsed.data], url)) ?? []
  if (!player) return notFound()
  const canonical = canonicalUrl(
    url,
    { v: recapOgVersion(player.fetchedAt) },
    withLogins(url, [player.login])
  )
  if (canonical) return redirectTo(canonical)

  const locale = getLocale()
  try {
    const image = await cachedImage(
      { name: "recap", locale, data: [drawnCard(player), SEASON_YEAR] },
      async () => {
        const report = await loadSeasonReport({ username: player.login, locale })
        const finale = seasonStorySlides(report).at(-1)
        const facts = finale?.kind === "finale" ? finale.facts : []
        const avatar = await loadAvatar(report.card.avatarUrl)
        const png = await renderOgPng(
          <OgRecapImage report={report} avatar={avatar} facts={facts} />
        )
        // The key comes from the list's card and the drawing from the report's read; a picture of another
        // refresh than its key names would be kept for a week under the wrong name.
        const sameCard = report.player.fetchedAt === player.fetchedAt
        return { png, complete: avatar !== null && sameCard }
      }
    )
    return pngResponse(image)
  } catch (error) {
    // A player without a season (no calendar yet) has no recap page either.
    if (isNotFound(error)) return notFound()
    throw error
  }
}

/**
 * Preview for a duel with one side picked: the player's card against a question mark. One picture per player,
 * so unlike full duels it is stored like a profile preview.
 */
export async function openDuelOgResponse(leftName: string, url: URL): Promise<Response> {
  const parsed = usernameSchema.safeParse(leftName)
  if (!parsed.success) return notFound()
  const [left] = (await previewCards([parsed.data], url)) ?? []
  if (!left) return notFound()
  const canonical = canonicalUrl(
    url,
    { v: ogVersion(Date.parse(left.fetchedAt)) },
    withLogins(url, [left.login])
  )
  if (canonical) return redirectTo(canonical)

  const image = await cachedImage(
    { name: "open-duel", locale: getLocale(), data: drawnCard(left) },
    async () => {
      const avatar = await loadAvatar(left.avatarUrl, CARD_AVATAR_PX)
      const png = await renderOgPng(<OgOpenDuelImage left={left} leftAvatar={avatar} />)
      return { png, complete: avatar !== null }
    }
  )
  return pngResponse(image)
}

/**
 * Duel pictures one server draws in an hour. There are millions of pairs and each new one takes about a second
 * of paid CPU, so a script walking them could use up the month's budget and pause the site; the firewall lets
 * in anyone who calls itself a preview bot. Far above what people share in an hour.
 */
const DUEL_DRAWS_PER_HOUR = 60
const duelDraws = createRollingLimit({ max: DUEL_DRAWS_PER_HOUR, windowMs: 60 * 60_000 })

/** The duel page's own ready-made picture, kept briefly so the pair gets its real one later. */
function readyDuelImage(): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: getLocale() === "tr" ? "/og-pages/vs-tr.jpg" : "/og-pages/vs.jpg",
      "Cache-Control": INCOMPLETE_IMAGE_CACHE_CONTROL
    }
  })
}

/**
 * The duel page's link preview image; returns 404 if one of the players is missing, and the ready-made duel
 * picture once this server has drawn its share for the hour.
 */
export async function duelOgResponse(
  leftName: string,
  rightName: string,
  url: URL
): Promise<Response> {
  const leftLogin = usernameSchema.safeParse(leftName)
  const rightLogin = usernameSchema.safeParse(rightName)
  if (!leftLogin.success || !rightLogin.success) return notFound()
  const [left, right] = (await previewCards([leftLogin.data, rightLogin.data], url)) ?? []
  if (!left || !right) return notFound()
  // Same version as the duel page's og:image: the newer of the two cards.
  const canonical = canonicalUrl(
    url,
    { v: ogVersion(Date.parse(left.fetchedAt), Date.parse(right.fetchedAt)) },
    withLogins(url, [left.login, right.login])
  )
  if (canonical) return redirectTo(canonical)

  // Not stored like the others: there are over a million pairs, and a crawler walking them would fill the
  // paid shared cache. The CDN alone keeps these.
  const image = await drawOnce(`duel:${url.pathname}${url.search}`, async () => {
    if (!duelDraws.take()) return null
    const [leftAvatar, rightAvatar] = await Promise.all([
      loadAvatar(left.avatarUrl, CARD_AVATAR_PX),
      loadAvatar(right.avatarUrl, CARD_AVATAR_PX)
    ])
    const png = await renderOgPng(
      <OgDuelImage left={left} right={right} leftAvatar={leftAvatar} rightAvatar={rightAvatar} />
    )
    return { png, complete: leftAvatar !== null && rightAvatar !== null }
  })
  return image ? pngResponse({ ...image, hit: false }) : readyDuelImage()
}

/**
 * A country's or language's link preview, drawn once a week: the address carries the week (`v`), so the
 * cards can be up to a week old.
 */
export async function topOgResponse(slug: string, url: URL): Promise<Response> {
  const top = await findTop(slug)
  if (!top) return notFound()
  const week = weekStamp()
  const segments = url.pathname.split("/")
  const path = [...segments.slice(0, -1), top.slug].join("/")
  const canonical = canonicalUrl(url, { v: ogVersion(week) }, path)
  if (canonical) return redirectTo(canonical)

  const shown = top.players.slice(0, OG_TOP_CARDS)
  const image = await cachedImage(
    { name: "top", locale: getLocale(), data: [top.slug, week] },
    async () => {
      const avatars = await Promise.all(
        shown.map((player) => loadAvatar(player.avatarUrl, CARD_AVATAR_PX))
      )
      const png = await renderOgPng(<OgTopImage top={top} avatars={avatars} />)
      return { png, complete: avatars.every((avatar) => avatar !== null) }
    }
  )
  return pngResponse(image)
}

/**
 * A friend league's link preview, drawn once a day: the address carries the day (`v`), so the points can be
 * up to a day old. Shared links are invites, so the image shows only what the league page shows anyone.
 */
export async function leagueOgResponse(code: string, url: URL): Promise<Response> {
  if (!leagueCodeSchema.safeParse(code).success) return notFound()
  // The redirect needs nothing from the database, so a link with the wrong version costs no league read.
  const day = dayStamp()
  const canonical = canonicalUrl(url, { v: ogVersion(day) })
  if (canonical) return redirectTo(canonical)
  const league = await findLeague(code)
  if (!league) return notFound()

  const image = await cachedImage(
    {
      name: "league",
      locale: getLocale(),
      data: [
        league.code,
        league.name,
        league.full,
        day,
        league.members.map(({ login, points, player }) => [login, points, player.avatarUrl])
      ]
    },
    async () => {
      const avatars = await Promise.all(
        league.members
          .slice(0, OG_LEAGUE_ROWS)
          .map((member) => loadAvatar(member.player.avatarUrl, CARD_AVATAR_PX))
      )
      const png = await renderOgPng(<OgLeagueImage league={league} avatars={avatars} />)
      return { png, complete: avatars.every((avatar) => avatar !== null) }
    }
  )
  return pngResponse(image)
}
