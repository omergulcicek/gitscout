import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"

import { siteConfig } from "@/config/site.config"

import { trackEvent } from "@/lib/analytics"
import { getLangParam } from "@/helpers/localized-url"

import { FEATURE_CARD_LINK_CLASS, FeatureCard } from "@/components/shared/FeatureCard"
import { GetYourCard } from "@/features/duels/components/GetYourCard"
import * as m from "@/paraglide/messages.js"

type DuelMoreProps = {
  /** How many developers have a card, for the get-your-card box's count line. */
  total: number
}

/**
 * The bento at the foot of a duel: the wide get-your-card box with the season beside it, then a row of
 * small boxes pointing at the site's other features, so a visitor who came for one duel finds the rest.
 */
export function DuelMore({ total }: DuelMoreProps) {
  const lang = getLangParam()

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <GetYourCard source="duel" total={total} className="sm:col-span-2 lg:col-span-3" />
      <FeatureCard art="recap" title={m.nav_season()} text={m.duel_more_recap_lead()}>
        <Link
          to="/{-$lang}/recap"
          params={{ lang }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "duel_recap" })}
          className={FEATURE_CARD_LINK_CLASS}
        >
          {m.recap_landing_submit()}
          <ArrowRight aria-hidden />
        </Link>
      </FeatureCard>
      <FeatureCard
        art="leaderboard"
        title={m.nav_leaderboard()}
        text={m.duel_more_leaderboard_lead()}
      >
        <Link
          to="/{-$lang}/leaderboard"
          params={{ lang }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "duel_leaderboard" })}
          className={FEATURE_CARD_LINK_CLASS}
        >
          {m.duel_more_leaderboard_cta()}
          <ArrowRight aria-hidden />
        </Link>
      </FeatureCard>
      <FeatureCard art="league" title={m.leagues_title()} text={m.prompt_league_lead()}>
        <Link
          to="/{-$lang}/league"
          params={{ lang }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "duel_league" })}
          className={FEATURE_CARD_LINK_CLASS}
        >
          {m.dream_team_league_cta()}
          <ArrowRight aria-hidden />
        </Link>
      </FeatureCard>
      <FeatureCard art="risers" title={m.risers_title()} text={m.duel_more_risers_lead()}>
        <Link
          to="/{-$lang}/risers"
          params={{ lang }}
          onClick={() => trackEvent({ name: "cta_clicked", placement: "duel_risers" })}
          className={FEATURE_CARD_LINK_CLASS}
        >
          {m.duel_more_risers_cta()}
          <ArrowRight aria-hidden />
        </Link>
      </FeatureCard>
      <FeatureCard
        art="support"
        title={m.prompt_support_title()}
        text={m.prompt_support_lead()}
        // Fifth in the two-column layout, it takes the whole last row there instead of half of it.
        className="sm:max-lg:col-span-2"
      >
        <a
          href={siteConfig.links.buyMeACoffee}
          target="_blank"
          rel="noreferrer"
          onClick={() =>
            trackEvent({ name: "outbound_clicked", target: "sponsor", placement: "duel" })
          }
          className={FEATURE_CARD_LINK_CLASS}
        >
          {m.footer_support()}
          <ArrowRight aria-hidden />
          <span className="sr-only"> {m.new_tab()}</span>
        </a>
      </FeatureCard>
    </div>
  )
}
