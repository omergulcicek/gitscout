/** Blocks along each side of a crest's drawing. */
export const CREST_SIDE = 7

/**
 * The drawings a friend league's crest is picked from, by its ranking key. Drawn by hand, since a random pattern can
 * land on a symbol nobody chose: keep religious and political signs out, and shapes close to them (crosses,
 * crescents, six-pointed stars, swords, anchors, lightning runes). Adding or removing one changes the crest of existing leagues.
 */
export const LEAGUE_CRESTS = [
  // Rocket
  ["...#...", "..###..", "..#.#..", "..###..", ".#####.", "#######", "#..#..#"],
  // Computer
  ["#######", "#.....#", "#.#.#.#", "#.....#", "#######", "..###..", ".#####."],
  // Heart
  [".##.##.", "#######", "#######", "#######", ".#####.", "..###..", "...#..."],
  // Mug
  [".......", "#####..", "#######", "#####.#", "#######", "#####..", ".###..."],
  // Gamepad
  [".......", ".#####.", "#######", "#.###.#", "#######", "##...##", "......."],
  // Crown
  [".......", "#..#..#", "#..#..#", "##.#.##", "#######", "#######", "......."],
  // Flame
  ["...#...", "...##..", ".#.###.", "######.", "##.####", "##..###", ".#####."],
  // Gem
  [".......", ".#####.", "##.#.##", "#######", ".#####.", "..###..", "...#..."],
  // Paw
  ["..#.#..", "#.#.#.#", "#.....#", "..###..", ".#####.", ".#####.", ".##.##."],
  // Terminal prompt
  [".......", "##.....", ".##....", "..##...", ".##....", "##..###", "......."],
  // Ghost
  ["..###..", ".#####.", "##.#.##", "##.#.##", "#######", "#######", "#.#.#.#"],
  // Cat
  ["#.....#", "##...##", "#######", "#.###.#", "#######", "###.###", ".#####."]
] as const satisfies readonly (readonly string[])[]
