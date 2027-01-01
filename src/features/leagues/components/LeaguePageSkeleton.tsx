import { PageSkeleton } from "@/components/shared/PageSkeleton"
import { Skeleton } from "@/components/ui/skeleton"
import { LeaguePanelSkeleton } from "@/features/leagues/components/LeaguePanelSkeleton"

const ROWS = 3

/** One league while it loads: the crest and name, the month with its podium and a few ranked rows. */
export function LeaguePageSkeleton() {
  return (
    <PageSkeleton className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pt-14 pb-20 outline-none sm:px-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <LeaguePanelSkeleton />
      <div className="surface flex flex-col divide-y overflow-hidden">
        {Array.from({ length: ROWS }, (_, index) => (
          <div key={index} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
            <Skeleton className="h-4 w-5" />
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>
    </PageSkeleton>
  )
}
