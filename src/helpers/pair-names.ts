type Named = { name: string; login: string }

const isWord = (word: string) => /^\p{L}/u.test(word)

const same = (a: string, b: string) => a.toLocaleLowerCase("tr") === b.toLocaleLowerCase("tr")

/** The first name, or the login for a name without a word in it. */
function firstName({ name, login }: Named): string {
  return name.split(/\s+/).find(isWord) ?? login
}

function withInitial(person: Named): string {
  const [first, ...rest] = person.name.split(/\s+/).filter(isWord)
  const last = rest.at(-1)
  // By code point, so a letter outside the basic plane isn't cut in half.
  return first && last ? `${first} ${[...last][0]?.toLocaleUpperCase("tr")}.` : firstName(person)
}

/**
 * Short names that tell two people apart side by side: first names ("Ömer", "Nedim"), with the surname's initial
 * when those are the same ("Ömer G.", "Ömer K."), and usernames when even that is.
 */
export function pairNames(a: Named, b: Named): [string, string] {
  for (const short of [firstName, withInitial]) {
    const names: [string, string] = [short(a), short(b)]
    if (!same(...names)) return names
  }
  return [`@${a.login}`, `@${b.login}`]
}
