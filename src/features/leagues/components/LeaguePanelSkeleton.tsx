import { cn } from "cn"

import { Skeleton } from "@/components/ui/skeleton"

/** The podium: second, first and third place. */
const STEPS = ["h-32", "h-46", "h-24"] as const

/** The month beside its podium while a league page loads. */
export function LeaguePanelSkeleton() {
  return (
    <div className="surface grid overflow-hidden lg:grid-cols-[17rem_1fr]">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:border-e">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-full lg:h-34" />
        <Skeleton className="mt-auto h-9 w-36" />
      </div>
      <div className="mx-auto grid w-full max-w-2xl grid-cols-3 items-end gap-1 px-3 pt-24 sm:px-6">
        {STEPS.map((height) => (
          <Skeleton key={height} className={cn("rounded-none", height)} />
        ))}
      </div>
    </div>
  )
}
