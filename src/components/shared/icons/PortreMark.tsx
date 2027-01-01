import { useId } from "react"
import type { SVGProps } from "react"

/** The logo of Portre, the author's avatar project; taken from its `logo.svg`. */
export function PortreMark(props: SVGProps<SVGSVGElement>) {
  const frame = useId()

  return (
    <svg {...props} viewBox="60 56 280 280" fill="none">
      <clipPath id={frame}>
        <rect x="60" y="56" width="280" height="280" rx="70" />
      </clipPath>
      <g clipPath={`url(#${frame})`}>
        <rect x="0" y="0" width="400" height="400" fill="#3f94e4" />
        <path
          d="M58 420C70 360 88 330 96 250C98 130 140 74 200 74C260 74 302 130 304 250C312 330 330 360 342 420Z"
          fill="#fdfbf7"
        />
        <path
          d="M262 112C292 150 298 200 300 250C308 330 326 360 338 420H300C286 340 292 220 262 112Z"
          fill="#b9bfcc"
          opacity="0.45"
        />
        <path
          d="M118 300C116 336 106 360 98 384M150 318C150 344 146 362 142 384M256 322C258 346 262 362 266 384"
          fill="none"
          stroke="#b9bfcc"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M58 420C70 360 88 330 96 250C98 130 140 74 200 74C260 74 302 130 304 250C312 330 330 360 342 420Z"
          fill="none"
          stroke="#211a27"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <g fill="#ee907b" opacity="0.4">
          <ellipse cx="142" cy="236" rx="15" ry="9" />
          <ellipse cx="258" cy="236" rx="15" ry="9" />
        </g>
        <path d="M180 245C188 257 212 257 220 245C212 257 188 257 180 245Z" fill="#8c2f3b" />
        <path
          d="M192 263Q200 267 208 263"
          fill="none"
          stroke="#b9bfcc"
          strokeOpacity="0.7"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M180 245C188 257 212 257 220 245C212 257 188 257 180 245Z"
          fill="none"
          stroke="#211a27"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(166 197)">
          <path d="M-17 0C-17 -27 17 -27 17 0C17 27 -17 27 -17 0Z" fill="#fff" />
          <circle r="14" fill="#80502f" />
          <circle r="8.5" fill="#211a27" />
          <circle cx="4" cy="-5" r="4" fill="#fff" />
          <path
            d="M-17 0C-17 -27 17 -27 17 0C17 27 -17 27 -17 0Z"
            fill="none"
            stroke="#211a27"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="5"
          />
        </g>
        <g transform="translate(234 197)">
          <path d="M-17 0C-17 -27 17 -27 17 0C17 27 -17 27 -17 0Z" fill="#fff" />
          <circle r="14" fill="#80502f" />
          <circle r="8.5" fill="#211a27" />
          <circle cx="4" cy="-5" r="4" fill="#fff" />
          <path
            d="M-17 0C-17 -27 17 -27 17 0C17 27 -17 27 -17 0Z"
            fill="none"
            stroke="#211a27"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="5"
          />
        </g>
        <path
          d="M148 164Q165 154 182 161M218 161Q235 154 252 164"
          fill="none"
          stroke="#211a27"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <linearGradient
          id="l-P0-0-hem"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1="354"
          y2="370"
        >
          <stop stopColor="#211a27" stopOpacity="0" />
          <stop offset="1" stopColor="#211a27" stopOpacity="0.2" />
        </linearGradient>
        <path
          d="M380 294A80 80 0 0 1 300 374H100A80 80 0 0 1 20 294"
          fill="none"
          stroke="url(#l-P0-0-hem)"
          strokeWidth="4"
        />
      </g>
    </svg>
  )
}
