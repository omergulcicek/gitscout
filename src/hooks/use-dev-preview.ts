import { useHydrated, useLocation } from "@tanstack/react-router"

/**
 * Whether the address asks for a local-only preview (`#preview-stats`), for states that need data nobody has yet.
 * A hash, because unknown query keys are dropped from kept pages. Always false in a production build.
 */
export function useDevPreview(name: "own-month" | "stats" | "title"): boolean {
  const hash = useLocation({ select: (location) => location.hash })
  // The hash never reaches the server, so the first render has to match a page without it.
  const hydrated = useHydrated()
  return import.meta.env.DEV && hydrated && hash === `preview-${name}`
}
