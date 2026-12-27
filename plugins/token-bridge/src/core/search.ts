/** Search by name in the Duplicates tab. */

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** The items whose name has every typed word, in any order. Capitals and accents do not matter. Names that start with the text come first. */
export function byName<T extends { name: string }>(list: T[], typed: string): T[] {
  const text = plain(typed).trim(), words = text.split(/\s+/);
  const starts = (x: T) => Number(plain(x.name).startsWith(text));
  return list.filter(x => words.every(w => plain(x.name).includes(w))).sort((a, b) => starts(b) - starts(a) || a.name.localeCompare(b.name));
}
