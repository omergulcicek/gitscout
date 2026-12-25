import { Download, ImageDown } from "lucide-react"

import { trackEvent } from "@/lib/analytics"
import { reportAndToast } from "@/lib/report-error"
import { isImageSaved } from "@/helpers/card/save-image"
import type { SaveImageResult } from "@/helpers/card/save-image"

import { Button } from "@/components/ui/button"
import type { ButtonProps } from "@/components/ui/button"
import * as m from "@/paraglide/messages.js"

/** The card picture's state, shared by every download button on the page. */
export type CardDownload = {
  onDownload: () => Promise<SaveImageResult | "skipped">
  isDownloading: boolean
  /** The card's picture is made and waits for a tap that opens the phone's share sheet. */
  isSaveReady: boolean
}

type CardDownloadButtonProps = CardDownload &
  Pick<ButtonProps, "variant" | "className"> & { login: string }

export function CardDownloadButton({
  login,
  onDownload,
  isDownloading,
  isSaveReady,
  variant = "gitscout-outline",
  className
}: CardDownloadButtonProps) {
  const handleDownload = () => {
    onDownload()
      .then((result) => {
        if (isImageSaved(result)) trackEvent({ name: "card_downloaded", login })
      })
      .catch((error: unknown) =>
        reportAndToast(error, m.download_failed(), "Could not download the card image")
      )
  }

  return (
    <Button
      variant={variant}
      size="sm"
      className={className}
      onClick={handleDownload}
      disabled={isDownloading}
    >
      {isSaveReady ? <ImageDown aria-hidden /> : <Download aria-hidden />}
      {isDownloading ? m.download_preparing() : isSaveReady ? m.save_image_ready() : m.download()}
    </Button>
  )
}
