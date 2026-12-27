/** Settings of one variant, such as { Size: 'Large' }. */
export type Settings = Record<string, string>;
/** Why a component is not in this file. `detached` means the link was cut by hand. */
export type Origin = 'library' | 'deleted' | 'missing' | 'detached';

/** "Label#12:3" and "label" are the same setting in two components. */
export const settingName = (name: string) => name.replace(/#[^#]*$/, '').trim().toLowerCase();
/** Compares names without looking at capitals and extra spaces. */
export const sameName = (a: string, b: string) => clean(a) === clean(b);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** Values that mean "nothing special", so nothing is lost when the other component does not have the setting. */
const PLAIN = /^(default|false|none|normal|enabled|off|no)$/i;
const tidy = (s: Settings) => new Map(Object.entries(s).map(([k, v]) => [settingName(k), v]));

/** The variant that keeps most settings, and the settings no variant can keep. Put the default variant first. */
export function pickVariant(from: Settings, usual: Settings, variants: Settings[]): { index: number; lost: string[] } {
  const want = [...tidy(from)], normal = tidy(usual), have = variants.map(tidy);
  const equal = (v: Map<string, string>, k: string, x: string) => v.has(k) && clean(v.get(k)!) === clean(x);
  const score = have.map(v => want.filter(([k, x]) => equal(v, k, x)).length);
  const index = Math.max(0, score.indexOf(Math.max(...score)));
  const best = have[index] ?? new Map<string, string>();
  const lost = want.filter(([k, x]) => !equal(best, k, x) && (best.has(k) || (!PLAIN.test(x.trim()) && normal.get(k) !== x)));
  return { index, lost: lost.map(([k, x]) => `${k} "${x}"`) };
}

/** Pairs texts by layer name, then by order when the rest is equally long. */
export function pairTexts<T extends { name: string }>(before: { name: string; text: string }[], after: T[]): { pairs: [string, T][]; lost: string[]; extra: T[] } {
  const rest = [...after], open: { name: string; text: string }[] = [], pairs: [string, T][] = [];
  for (const b of before) {
    const i = rest.findIndex(a => sameName(a.name, b.name));
    if (i < 0) open.push(b);
    else pairs.push([b.text, rest.splice(i, 1)[0]]);
  }
  if (open.length !== rest.length) return { pairs, lost: open.map(o => o.text), extra: rest };
  open.forEach((o, i) => pairs.push([o.text, rest[i]]));
  return { pairs, lost: [], extra: [] };
}
