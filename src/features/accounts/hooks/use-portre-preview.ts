import { useEffect, useState } from "react"

import { portreExists } from "@/lib/portre"
import { reportError } from "@/lib/report-error"
import { readPortreId } from "@/helpers/portre-id"

/**
 * The portrait to show while an ID is being typed: the last one that exists, so half an ID never blanks the card.
 * Clearing the field brings the photo back at once.
 */
export function usePortrePreview(text: string): string | undefined {
  const id = readPortreId(text)
  const [known, setKnown] = useState(id)

  useEffect(() => {
    if (id === "") return
    let isCurrent = true
    portreExists(id)
      .then((exists) => {
        if (isCurrent && exists) setKnown(id)
      })
      .catch((error: unknown) => reportError(error, "Could not check the portrait"))
    return () => {
      isCurrent = false
    }
  }, [id])

  return id === "" || known === "" ? undefined : known
}
