import type { SVGProps } from "react"

import { GITSCOUT_MARK_PATH } from "@/constants/gitscout-mark.constants"

/**
 * The site logo, the black mascot on a gold tile, drawn inline so the mascot can move inside a `site-logo` link (see
 * tailwind.css). At rest it is `public/logo.svg`; change both together. The tile is eight blocks a side, so it is
 * sharpest at multiples of 8px. Decorative: the link names the site.
 */
export function GitscoutLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 8 8" aria-hidden {...props}>
      <rect width="8" height="8" rx="1.75" fill="#edc04a" />
      <g className="site-logo-mascot" fill="#0a0a0a">
        <path fillRule="evenodd" d={GITSCOUT_MARK_PATH} transform="translate(1 1)" />
        {/* Lids over the eyes, which are holes in the mascot; they show only while it blinks. */}
        <path className="site-logo-lids" d="M2 4h1v1H2zM5 4h1v1H5z" />
      </g>
    </svg>
  )
}
