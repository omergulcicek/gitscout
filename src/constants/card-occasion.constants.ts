import type { ComponentType, SVGProps } from "react"

import {
  Blocks,
  Cake,
  Flower2,
  Gamepad2,
  Ghost,
  PartyPopper,
  ShieldHalf,
  Star,
  Terminal
} from "lucide-react"

import type { CardOccasion } from "@/types/card-preview.types"
import { CREATOR_CARD_BY_ID } from "@/constants/creator-cards.constants"
import type { CreatorId } from "@/constants/creator-cards.constants"
import { TEAM_NAMES, TEAM_SLOGANS } from "@/constants/team.constants"
import type { Team } from "@/constants/team.constants"

import { creatorHonorWish } from "@/helpers/card/creator-card"

import { CREATOR_CHIP_ICONS } from "@/components/shared/icons/CreatorIcon"
import { CrescentStarIcon } from "@/components/shared/icons/CrescentStarIcon"
import * as m from "@/paraglide/messages.js"

/**
 * Icon and texts of each special card: the card label (`chip`), the greeting line in the card name (`wish`)
 * and the card name (`card`). Messages are kept as functions and written in the current language when read.
 */
/** On a team card the label is the club name and the card name is "<Club> card". */
const teamCard = (team: Team) => ({
  icon: ShieldHalf,
  chip: () => TEAM_NAMES[team],
  wish: () => TEAM_SLOGANS[team],
  card: () => m.team_card({ team: TEAM_NAMES[team] })
})

const creatorCard = (id: CreatorId) => {
  const spec = CREATOR_CARD_BY_ID[id]
  return {
    icon: CREATOR_CHIP_ICONS[id],
    chip: () => spec.chip,
    wish: () => creatorHonorWish(id),
    card: () => m.hall_of_fame_card({ name: spec.name, work: spec.work })
  }
}

type OccasionMeta = {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  chip: () => string
  wish: () => string
  card: () => string
}

export const CARD_OCCASIONS = {
  birthday: {
    icon: Cake,
    chip: m.birthday_chip,
    wish: m.birthday_heading,
    card: m.birthday_card
  },
  "womens-day": {
    icon: Flower2,
    chip: m.womens_day_chip,
    wish: m.womens_day_wish,
    card: m.special_womens_title
  },
  "programmers-day": {
    icon: Terminal,
    chip: m.programmers_day_chip,
    wish: m.programmers_day_wish,
    card: m.programmers_day_card
  },
  "republic-day": {
    icon: CrescentStarIcon,
    chip: m.republic_day_chip,
    wish: m.republic_day_wish,
    card: m.republic_day_card
  },
  halloween: {
    icon: Ghost,
    chip: m.halloween_chip,
    wish: m.halloween_wish,
    card: m.halloween_card
  },
  "new-year": {
    icon: PartyPopper,
    chip: m.new_year_chip,
    wish: m.new_year_wish,
    card: m.new_year_card
  },
  "github-star": {
    icon: Star,
    chip: m.github_star_chip,
    wish: m.github_star_wish,
    card: m.github_star_card
  },
  pixel: {
    icon: Gamepad2,
    chip: m.pixel_chip,
    wish: m.pixel_wish,
    card: m.pixel_card
  },
  lego: {
    icon: Blocks,
    chip: m.lego_chip,
    wish: m.lego_wish,
    card: m.lego_card
  },
  galatasaray: teamCard("galatasaray"),
  fenerbahce: teamCard("fenerbahce"),
  besiktas: teamCard("besiktas"),
  trabzonspor: teamCard("trabzonspor"),
  arsenal: teamCard("arsenal"),
  chelsea: teamCard("chelsea"),
  liverpool: teamCard("liverpool"),
  "manchester-city": teamCard("manchester-city"),
  "manchester-united": teamCard("manchester-united"),
  tottenham: teamCard("tottenham"),
  "real-madrid": teamCard("real-madrid"),
  barcelona: teamCard("barcelona"),
  "atletico-madrid": teamCard("atletico-madrid"),
  "bayern-munchen": teamCard("bayern-munchen"),
  "borussia-dortmund": teamCard("borussia-dortmund"),
  inter: teamCard("inter"),
  juventus: teamCard("juventus"),
  milan: teamCard("milan"),
  napoli: teamCard("napoli"),
  "paris-saint-germain": teamCard("paris-saint-germain"),
  bursaspor: teamCard("bursaspor"),
  goztepe: teamCard("goztepe"),
  "athletic-club": teamCard("athletic-club"),
  sevilla: teamCard("sevilla"),
  valencia: teamCard("valencia"),
  "bayer-leverkusen": teamCard("bayer-leverkusen"),
  roma: teamCard("roma"),
  lazio: teamCard("lazio"),
  marseille: teamCard("marseille"),
  lyon: teamCard("lyon"),
  josevalim: creatorCard("josevalim"),
  torvalds: creatorCard("torvalds"),
  yyx990803: creatorCard("yyx990803"),
  "rich-harris": creatorCard("rich-harris"),
  gvanrossum: creatorCard("gvanrossum"),
  robpike: creatorCard("robpike"),
  tannerlinsley: creatorCard("tannerlinsley"),
  shadcn: creatorCard("shadcn"),
  taylorotwell: creatorCard("taylorotwell"),
  tiangolo: creatorCard("tiangolo"),
  bagder: creatorCard("bagder"),
  nzakas: creatorCard("nzakas"),
  adamwathan: creatorCard("adamwathan"),
  mitchellh: creatorCard("mitchellh"),
  mjackson: creatorCard("mjackson"),
  fchollet: creatorCard("fchollet"),
  antirez: creatorCard("antirez"),
  ryanflorence: creatorCard("ryanflorence"),
  evanw: creatorCard("evanw"),
  ahejlsberg: creatorCard("ahejlsberg"),
  ry: creatorCard("ry"),
  "jarred-sumner": creatorCard("jarred-sumner"),
  rauchg: creatorCard("rauchg"),
  brendaneich: creatorCard("brendaneich"),
  dhh: creatorCard("dhh"),
  tj: creatorCard("tj"),
  gaearon: creatorCard("gaearon"),
  matz: creatorCard("matz"),
  graydon: creatorCard("graydon"),
  lattner: creatorCard("lattner"),
  rlerdorf: creatorCard("rlerdorf"),
  jordwalke: creatorCard("jordwalke"),
  jeresig: creatorCard("jeresig"),
  andrewrk: creatorCard("andrewrk"),
  shykes: creatorCard("shykes"),
  vjeux: creatorCard("vjeux"),
  sokra: creatorCard("sokra"),
  antfu: creatorCard("antfu"),
  ggerganov: creatorCard("ggerganov"),
  bcherny: creatorCard("bcherny")
} as const satisfies Record<CardOccasion, OccasionMeta>
