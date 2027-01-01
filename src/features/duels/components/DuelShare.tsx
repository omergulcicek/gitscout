import type { ReactNode } from "react"

import { Link2 } from "lucide-react"
import { toast } from "sonner"

import type { ListPlayer } from "@/types/player.types"

import { trackEvent } from "@/lib/analytics"
import { reportAndToast } from "@/lib/report-error"
import type { Duel } from "@/helpers/duel"
import { shareOnLinkedIn } from "@/helpers/linkedin-share-url"
import { localizedUrl } from "@/helpers/localized-url"
import { whatsappShareUrl, xIntentUrl } from "@/helpers/share-urls"

import { Button, buttonVariants } from "@/components/ui/button"
import { Linkedin } from "@/components/ui/svgs/linkedin"
import { Whatsapp } from "@/components/ui/svgs/whatsapp"
import { X } from "@/components/ui/svgs/x"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { duelShareText } from "@/features/duels/helpers/duel-share-text"
import * as m from "@/paraglide/messages.js"
import { getLocale } from "@/paraglide/runtime.js"

type DuelShareProps = {
  left: ListPlayer
  right: ListPlayer
  duel: Duel
}

/** Every way to share the result, one tap each: X as the main button, the others as icons beside it. */
export function DuelShare({ left, right, duel }: DuelShareProps) {
  const track = (via: "link" | "x" | "linkedin" | "whatsapp") =>
    trackEvent({ name: "duel_shared", left: left.login, right: right.login, via })

  const text = (platform: "x" | "linkedin" | "whatsapp") =>
    duelShareText(left, right, duel, platform, getLocale())

  const shareOnX = () => {
    track("x")
    // The text already tags @gitscoutio and ends with the duel link, so no via or url parameter.
    window.open(xIntentUrl({ text: text("x") }), "_blank", "noopener,noreferrer")
  }

  // The duel link inside the text becomes LinkedIn's OG image preview.
  const shareOnLinkedin = () => {
    void shareOnLinkedIn(text("linkedin")).then((result) => {
      if (result === "opened") track("linkedin")
    })
  }

  // The duel link at the end of the text becomes the chat's OG image preview.
  const shareOnWhatsapp = () => {
    track("whatsapp")
    window.open(whatsappShareUrl(text("whatsapp")), "_blank", "noopener,noreferrer")
  }

  const copyLink = () => {
    track("link")
    navigator.clipboard
      .writeText(localizedUrl(`/vs/${left.login}/${right.login}`, getLocale()))
      .then(() => toast.success(m.duel_link_copied()))
      .catch((error: unknown) =>
        reportAndToast(error, m.duel_link_failed(), "Could not copy the duel link")
      )
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button type="button" variant="gitscout" size="sm" onClick={shareOnX}>
        <X aria-hidden className="size-3.5" />
        {m.share_on_x()}
      </Button>
      <ShareIcon label={m.share_on_linkedin()} onClick={shareOnLinkedin}>
        <Linkedin aria-hidden />
      </ShareIcon>
      <ShareIcon label={m.share_on_whatsapp()} onClick={shareOnWhatsapp}>
        <Whatsapp aria-hidden />
      </ShareIcon>
      <ShareIcon label={m.duel_copy_link()} onClick={copyLink}>
        <Link2 aria-hidden />
      </ShareIcon>
    </div>
  )
}

const ICON_CLASS = buttonVariants({
  variant: "gitscout-outline",
  size: "sm",
  className: "w-8 px-0 has-[>svg]:px-0"
})

type ShareIconProps = { label: string; onClick: () => void; children: ReactNode }

function ShareIcon({ label, onClick, children }: ShareIconProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button type="button" onClick={onClick} aria-label={label} className={ICON_CLASS} />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
