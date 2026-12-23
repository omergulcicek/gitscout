import { PixelSky } from "@/components/shared/PixelSky"

/**
 * The home hero's sky, without its skyline, behind the top of an inner page: the lists (leaderboard, top lists,
 * risers, duel, league), the pages about the site (about, rating, thanks, privacy) and the sign-in panel. The card
 * collections go without it: their cards start right under the heading. Render it before
 * `<main>`: it hangs from the top of the page, so a page column that clips sideways can't cut it.
 */
export function PageBackdrop() {
  return (
    <div aria-hidden className="home-hero-bg page-backdrop">
      <PixelSky hanging />
    </div>
  )
}
