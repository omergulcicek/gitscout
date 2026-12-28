import { cn } from "cn"

/** The champion's crown in square blocks, three points over a band. */
export function PixelCrown({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      width={18}
      height={12}
      viewBox="0 0 9 6"
      shapeRendering="crispEdges"
      className={cn("text-github-star", className)}
    >
      <path fill="currentColor" d="M0 1h1v1h1v1h1V2h1V0h1v2h1v1h1V2h1V1h1v5H0z" />
    </svg>
  )
}
