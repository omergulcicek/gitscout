import type { CompanyLeague } from "@/types/league.types"

import { sameLogin } from "@/helpers/same-login"

/**
 * Where a signed-in person stands in a company's league: racing as a verified member, only listed because their
 * GitHub profile names the company, or outside it. For the UI only; the server decides who gets the race.
 */
export function companyPlace(
  league: Pick<CompanyLeague, "members">,
  viewer: { login: string; eligible: boolean }
): "racing" | "listed" | "outside" {
  if (!league.members.some((member) => sameLogin(member.login, viewer.login))) return "outside"
  return viewer.eligible ? "racing" : "listed"
}
