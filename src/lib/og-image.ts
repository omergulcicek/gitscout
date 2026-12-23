import type { ReactNode } from "react"

import latin400 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff?inline"
import latin600 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff?inline"
import latin700 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff?inline"
import latin800 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff?inline"
import latinExt400 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-400-normal.woff?inline"
import latinExt600 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-600-normal.woff?inline"
import latinExt700 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-700-normal.woff?inline"
import latinExt800 from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-ext-800-normal.woff?inline"
import card400 from "@fontsource/oxanium/files/oxanium-latin-400-normal.woff?inline"
import card600 from "@fontsource/oxanium/files/oxanium-latin-600-normal.woff?inline"
import card700 from "@fontsource/oxanium/files/oxanium-latin-700-normal.woff?inline"
import card800 from "@fontsource/oxanium/files/oxanium-latin-800-normal.woff?inline"
import cardExt400 from "@fontsource/oxanium/files/oxanium-latin-ext-400-normal.woff?inline"
import cardExt600 from "@fontsource/oxanium/files/oxanium-latin-ext-600-normal.woff?inline"
import cardExt700 from "@fontsource/oxanium/files/oxanium-latin-ext-700-normal.woff?inline"
import cardExt800 from "@fontsource/oxanium/files/oxanium-latin-ext-800-normal.woff?inline"
import { Resvg } from "@resvg/resvg-js"
import satori from "satori"

/** Standard size of social media previews. */
export const OG_SIZE = { width: 1200, height: 630 }

/** Font files embedded in the build (data URL); woff is used because satori cannot read woff2. */
const decode = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64")

/**
 * The Latin and Latin Extended subsets are given separate family names; satori uses only the first of
 * fonts with the same name, so letters like "ş" and "İ" are only found in the second family this way.
 */
export const OG_FONT_FAMILY = "JetBrains Mono, JetBrains Mono Ext"

const FONTS = [
  { name: "JetBrains Mono", data: latin400, weight: 400 },
  // 600 for the address on the cards, so it matches the site card's semibold.
  { name: "JetBrains Mono", data: latin600, weight: 600 },
  { name: "JetBrains Mono", data: latin700, weight: 700 },
  { name: "JetBrains Mono", data: latin800, weight: 800 },
  { name: "JetBrains Mono Ext", data: latinExt400, weight: 400 },
  { name: "JetBrains Mono Ext", data: latinExt600, weight: 600 },
  { name: "JetBrains Mono Ext", data: latinExt700, weight: 700 },
  { name: "JetBrains Mono Ext", data: latinExt800, weight: 800 },
  { name: "Oxanium", data: card400, weight: 400 },
  { name: "Oxanium", data: card600, weight: 600 },
  { name: "Oxanium", data: card700, weight: 700 },
  { name: "Oxanium", data: card800, weight: 800 },
  { name: "Oxanium Ext", data: cardExt400, weight: 400 },
  { name: "Oxanium Ext", data: cardExt600, weight: 600 },
  { name: "Oxanium Ext", data: cardExt700, weight: 700 },
  { name: "Oxanium Ext", data: cardExt800, weight: 800 }
] as const

let fonts: { name: string; data: Buffer; weight: 400 | 600 | 700 | 800; style: "normal" }[] | null =
  null

type RenderOptions = { width: number; height: number; scale?: number }

/**
 * Converts JSX to SVG, then to PNG. Server only. `scale` enlarges the output:
 * README cards are drawn at double size and shrunk with the HTML `width` so they look sharp on retina screens.
 */
export async function renderOgPng(
  node: ReactNode,
  { width, height, scale = 1 }: RenderOptions = OG_SIZE
): Promise<Uint8Array> {
  fonts ??= FONTS.map((font) => ({
    name: font.name,
    data: decode(font.data),
    weight: font.weight,
    style: "normal"
  }))
  const svg = await satori(node, { width, height, fonts })
  return new Resvg(svg, { fitTo: { mode: "width", value: width * scale } }).render().asPng()
}
