const PIECES = 26
const SIZES = [6, 10, 8]

/** Evenly around the card's edge with a fixed scatter, so the server and the browser draw the same burst. */
const BURST = Array.from({ length: PIECES }, (_, index) => {
  const angle = (index / PIECES) * Math.PI * 2
  const reach = 46 + ((index * 37) % 5) * 14
  const [x, y] = [Math.cos(angle), Math.sin(angle)]
  return {
    "--i": index % 5,
    "--x": Math.round(50 + x * 46),
    "--y": Math.round(50 + y * 47),
    "--dx": `${Math.round(x * reach)}px`,
    "--dy": `${Math.round(y * reach)}px`,
    "--size": `${SIZES[index % SIZES.length]}px`
  }
})

/** Gold pixels thrown out from behind the winning card, once; not drawn under reduced motion. */
export function DuelBurst() {
  return (
    <span aria-hidden className="duel-burst">
      {BURST.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </span>
  )
}
