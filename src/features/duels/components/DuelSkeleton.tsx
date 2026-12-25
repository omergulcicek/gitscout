import { PageSkeleton } from "@/components/shared/PageSkeleton"
import { Skeleton } from "@/components/ui/skeleton"

function CardSkeleton() {
  return (
    <div className="flex min-w-0 flex-col items-center gap-4">
      <Skeleton className="aspect-2/3 w-full rounded-2xl lg:h-120 lg:rounded-[28px]" />
      <Skeleton className="h-8 w-40 max-lg:hidden" />
    </div>
  )
}

/** Shown while the duel loads. Matches `DuelView`: the title, two cards with the arena, then the two panels. */
export function DuelSkeleton() {
  return (
    <PageSkeleton className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 overflow-x-clip px-4 pt-6 pb-20 outline-none sm:px-6 lg:gap-8">
      <Skeleton aria-hidden className="mx-auto h-9 w-96 max-w-full max-lg:hidden sm:h-10" />

      <div
        aria-hidden
        className="grid grid-cols-2 items-start gap-x-3 gap-y-5 lg:grid-cols-[20rem_minmax(0,1fr)_20rem] lg:gap-x-6 xl:gap-x-10"
      >
        <CardSkeleton />
        <div className="flex flex-col gap-3 max-lg:order-1 max-lg:col-span-2 max-lg:mx-auto max-lg:w-full max-lg:max-w-md lg:min-h-120 lg:justify-between">
          <Skeleton className="h-18 w-full" />
          <div className="flex flex-col gap-3">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-5 w-full" />
            ))}
          </div>
          <Skeleton className="mx-auto h-8 w-56" />
          <Skeleton className="mx-auto h-8 w-64" />
          <Skeleton className="mx-auto h-8 w-56" />
        </div>
        <CardSkeleton />
      </div>

      <div aria-hidden className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-90 w-full rounded-xl" />
        <Skeleton className="h-90 w-full rounded-xl" />
      </div>
    </PageSkeleton>
  )
}
