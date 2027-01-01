import type { ReactNode } from "react"

import { PixelSkyline } from "@/components/shared/PixelSkyline"
import * as m from "@/paraglide/messages.js"

/** `children`: an optional next step under the message, such as the card form. */
export function EmptyLeaderboard({ children }: { children?: ReactNode }) {
  return (
    <div className="surface flex flex-col items-center gap-2 overflow-hidden pt-10 text-center">
      <p className="px-6 font-medium text-balance">{m.empty_title()}</p>
      <p className="px-6 text-sm text-balance text-muted-foreground">{m.empty_description()}</p>
      {children ? <div className="w-full px-6">{children}</div> : null}
      {/* An empty list keeps its ground, with the mascot waiting on it. */}
      <PixelSkyline className="mt-4 text-foreground/25 [--skyline-ground:var(--muted)]" />
    </div>
  )
}
