import { PORTRE_ID_PATTERN } from "@/helpers/portre-id"

/** Whether portre.io has this portrait. The package is loaded here, so only someone who types an ID fetches it. */
export async function portreExists(id: string): Promise<boolean> {
  if (!PORTRE_ID_PATTERN.test(id)) return false
  const { isPortreCode } = await import("portre/svg")
  return isPortreCode(id)
}
