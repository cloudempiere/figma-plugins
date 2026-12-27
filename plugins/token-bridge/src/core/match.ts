/** Finds the variable that fits a value, and says how sure that is. The heart of the Scan tab. */

import { colorDistance, isColor, NOTICEABLE, oklab, sameValue, showValue } from './color';
import { isCodeName } from './names';
import { paletteTokens, standardTokens } from './standard';
import type { Kind, Rgba, Row, Suggestion, Token, Usage, Value, VarInfo } from './types';

/** Words that tie a variable, or a layer, to one use. */
const HINTS: [string, RegExp][] = [
  ['form', /\bform\b(?! ?\/ ?field)/],
  ['field', /\b(field|input|textarea|inputtext|select|dropdown|datepicker|autocomplete)\b/],
  ['overlay', /\b(overlay|modal|dialog|popover|drawer|tooltip)\b/],
  ['navigation', /\b(navigation|nav|navbar|menu|menubar|sidebar|breadcrumb)\b/],
  ['button', /\b(button|btn)\b/],
  ['tag', /\b(tag|chip|badge)\b/],
  ['table', /\b(table|datatable)\b/],
  ['card', /\bcard\b/],
  ['footer', /\bfooter\b/],
  ['header', /\bheader\b/],
  ['link', /\blink\b/],
  ['heading', /\bheading\b/],
  ['hover', /\bhover(ed)?\b/],
  ['active', /\b(active|pressed)\b/],
  ['focus', /\bfocus(ed)?\b/],
  ['disabled', /\bdisabled\b/],
  ['invalid', /\b(invalid|error|danger)\b/],
  ['success', /\bsuccess\b/],
  ['warning', /\b(warning|warn)\b/],
  ['info', /\binfo\b/],
  ['highlight', /\b(highlight|selected)\b/],
  ['placeholder', /\bplaceholder\b/],
  ['icon', /\bicon\b/],
  ['contrast', /\b(contrast|button|btn)\b/],
  ['small', /\/sm\/padding/],
  ['large', /\/lg\/padding/],
  ['small', /\b(size=sm|size=small|small)\b/],
  ['large', /\b(size=lg|size=large|large)\b/],
];

const words = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[_-]+/g, ' ');

/** Layer and variable names repeat a lot, so each is judged once. The size limit keeps memory flat. */
function remember<T>(cache: Map<string, T>, key: string, make: () => T): T {
  let v = cache.get(key);
  if (v === undefined) {
    if (cache.size >= 20000) cache.clear();
    cache.set(key, (v = make()));
  }
  return v;
}

const hints = new Map<string, string[]>();
/** Words in layer names that say what a layer is, such as `form` or `hover`. They help to choose between roles with the same color. */
export function hintsOf(text: string): string[] {
  return remember(hints, text, () => {
    const w = words(text);
    return [...new Set(HINTS.filter(([, re]) => re.test(w)).map(([h]) => h))];
  });
}

const CATEGORIES: [string, RegExp, Kind[]][] = [
  ['radius', /radius|rounded|corner/, ['radius']],
  ['leading', /leading|line ?height/, ['line-height']],
  ['tracking', /tracking|letter ?spacing/, ['letter-spacing']],
  ['weight', /weight/, ['font-weight']],
  ['font-size', /font ?\/? ?size|text ?\/? ?size|typography|font|\btext\b/, ['font-size']],
  ['spacing', /spac|padding|gap|gutter|margin|inset/, ['padding', 'gap']],
  ['other', /width|height|breakpoint|container|opacity|shadow|blur|icon ?size|stroke|screen/, []],
];

const categories = new Map<string, { name: string; kinds: Kind[] } | null>();
/** What a number variable is for, judged by its name. Null when the name does not say. */
export function categoryOf(v: { name: string; collection: string }): { name: string; kinds: Kind[] } | null {
  return remember(categories, `${v.name}\n${v.collection}`, () => findCategory(v));
}
/** The name of the variable counts first, then that of its collection. */
function findCategory(v: { name: string; collection: string }): { name: string; kinds: Kind[] } | null {
  for (const text of [v.name, v.collection]) {
    const hit = CATEGORIES.find(([, re]) => re.test(words(text)));
    if (hit) return { name: hit[0], kinds: hit[2] };
  }
  return null;
}

const FILLS = ['TEXT_FILL', 'FRAME_FILL', 'SHAPE_FILL'];
/** The type of variable that this kind of value needs. */
export const typeOf = (kind: Kind) =>
  kind === 'fill' || kind === 'stroke' || kind === 'text-color' ? 'COLOR' : kind === 'font-family' ? 'STRING' : 'FLOAT';

/** True when Figma offers a variable with these scopes for this property. */
export function scopeAllows(scopes: string[], scope: string): boolean {
  return scopes.includes('ALL_SCOPES') || scopes.includes(scope) || (FILLS.includes(scope) && scopes.includes('ALL_FILLS'));
}

/** Whether a variable is meant for a value. `unsure` when its name does not say. */
type Fit = 'yes' | 'unsure' | 'no';

/** Checks type, scope and purpose, but not the value. */
export function fits(u: Pick<Usage, 'kind' | 'scope'>, v: VarInfo): Fit {
  if (v.type !== typeOf(u.kind) || !scopeAllows(v.scopes, u.scope)) return 'no';
  if (!v.scopes.includes('ALL_SCOPES') || v.type === 'COLOR') return 'yes';
  if (v.type === 'STRING') return /font|family|typeface/.test(words(v.name + ' ' + v.collection)) ? 'yes' : 'no';
  const cat = categoryOf(v);
  return cat === null ? 'unsure' : cat.kinds.includes(u.kind) ? 'yes' : 'no';
}

/** 3 = role such as text/color, 2 = semantic scale such as surface/700, 1 = raw value. */
const level = (v: VarInfo) => (!v.isAlias ? 1 : /\/?\d+$/.test(v.name) ? 2 : 3);

const difference = (kind: Kind, from: Value, to: Value) => {
  if (typeof from === 'number' && typeof to === 'number') {
    const d = Math.round((to - from) * 100) / 100;
    return `${d > 0 ? '+' : '−'}${Math.abs(d)}${kind === 'font-weight' ? '' : 'px'}, changes the look`;
  }
  return `${showValue(kind, from)} → ${showValue(kind, to)}, changes the look`;
};

/** How far two values are apart. Colors with another transparency never match. */
function distance(a: Value, b: Value): number {
  if (isColor(a) && isColor(b)) return Math.abs(a.a - b.a) > 0.005 ? Infinity : colorDistance(a, b);
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b);
  return Infinity;
}

const closeEnough = (v: Value) => (typeof v === 'number' ? Math.max(2, Math.abs(v) * 0.15) : NOTICEABLE);

/** The best variable for one value, else a standard one to create, else the closest ones to choose from. */
export function suggest(u: Usage, vars: VarInfo[], tokens: Token[]): Suggestion {
  // A paint keeps its own opacity when it is linked, so compare the solid color.
  const value: Value = isColor(u.value) ? { ...u.value, a: 1 } : u.value;
  const usable = vars.map(v => ({ v, fit: fits(u, v), need: hintsOf(v.name) })).filter(x => x.fit !== 'no');
  const equal = usable.filter(x => sameValue(u.kind, x.v.value, value));
  const alternatives = equal.map(x => ({ id: x.v.id, name: x.v.name }));
  const none = (note: string): Suggestion => ({ target: null, exact: false, confident: false, note, alternatives });

  const inContext = equal.filter(x => x.need.every(h => u.hints.includes(h)));
  if (inContext.length) {
    const score = (x: (typeof inContext)[number]) => (x.fit === 'yes' ? 1000 : 0) + level(x.v) * 100 + x.need.length;
    const best = Math.max(...inContext.map(score));
    const top = inContext.filter(x => score(x) === best);
    // Two that fit equally well: the one with a name for code. When that does not decide it, a person does.
    const pick = top.length === 1 ? top : top.filter(x => isCodeName(x.v.name));
    if (pick.length !== 1) return none(`${top.length} variables match equally well; choose one`);
    const { v, fit } = pick[0];
    return {
      target: { type: 'existing', id: v.id, name: v.name }, exact: true, confident: fit === 'yes',
      note: fit === 'yes' ? 'Exact match' : 'Exact value, but the name does not say what it is for', alternatives,
    };
  }

  const standard = tokens.filter(t => t.type === typeOf(u.kind) && scopeAllows(t.scopes, u.scope));
  const same = standard.find(t => sameValue(u.kind, t.value, value));
  if (same) return { target: { type: 'create', token: same }, exact: true, confident: true, note: 'New variable, same value', alternatives };

  const near = [
    ...usable.filter(x => x.fit === 'yes' && x.need.every(h => u.hints.includes(h))).map(x => ({
      d: distance(x.v.value, value), to: x.v.value, target: { type: 'existing', id: x.v.id, name: x.v.name } as const,
    })),
    ...standard.map(t => ({ d: distance(t.value, value), to: t.value, target: { type: 'create', token: t } as const })),
  ].filter(x => x.d <= closeEnough(value)).sort((a, b) => a.d - b.d)[0];
  if (near) return { target: near.target, exact: false, confident: false, note: difference(u.kind, value, near.to), alternatives };

  return none('No good match; choose a variable');
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Name for a brand color: the family and step of the palette color it is closest to. */
function closestPalette(c: Rgba): { family: string; step: string } {
  let best = { d: Infinity, name: '' };
  for (const t of paletteTokens()) {
    const d = colorDistance(c, t.value as Rgba);
    if (d < best.d) best = { d, name: t.name };
  }
  const [family, step] = best.name.split('/');
  return { family, step };
}

const chroma = (c: Rgba) => { const [, a, b] = oklab(c); return Math.hypot(a, b); };

/** Offers a new variable for a value outside every scale: brand colors and font families. */
function inventNames(rows: Row[], vars: VarInfo[]): void {
  const taken = new Set(vars.map(v => v.name.toLowerCase()));
  const made = new Map<string, Token>();
  const free = (name: string) => { let n = name, i = 2; while (taken.has(n)) n = `${name}-${i++}`; taken.add(n); return n; };
  let brand: string | null = [...taken].some(n => n.startsWith('brand/')) ? '' : null;
  let sans = [...taken].some(n => n.includes('font') && n.endsWith('sans'));

  for (const row of [...rows].sort((a, b) => b.usages.length - a.usages.length)) {
    if (row.target || row.alternatives.length) continue;
    const key = isColor(row.value) ? showValue(row.kind, { ...row.value, a: 1 }) : String(row.value);
    let token = made.get(key);
    if (!token && isColor(row.value)) {
      const color = { ...row.value, a: 1 };
      const { family, step } = closestPalette(color);
      if (brand === null && chroma(color) > 0.05) brand = family;
      const name = free(`${family === brand ? 'brand' : `${chroma(color) > 0.05 ? 'brand' : 'custom'}-${family}`}/${step}`);
      token = { name, type: 'COLOR', value: color, scopes: ['ALL_FILLS', 'STROKE_COLOR'], code: `var(--p-${slug(name)})`, tier: 'primitive' };
    } else if (!token && row.kind === 'font-family') {
      const family = row.value as string;
      const role = /mono|code/i.test(family) ? 'mono' : sans ? slug(family) : 'sans';
      if (role === 'sans') sans = true;
      const name = free(`font/family/${role}`);
      token = { name, type: 'STRING', value: family, scopes: ['FONT_FAMILY'], code: `var(--font-${role})`, tier: 'primitive' };
    }
    if (!token) continue;
    made.set(key, token);
    row.target = { type: 'create', token };
    row.exact = true;
    row.note = 'New variable, same value; check the name';
  }
}

/** Puts equal values with the same suggestion in one row, most used first. */
export function buildRows(usages: Usage[], vars: VarInfo[], base: number): Row[] {
  const tokens = standardTokens(base);
  const rows = new Map<string, Row>();
  const seen = new Map<string, Suggestion>();
  for (const u of usages) {
    const value = showValue(u.kind, u.value);
    const key = [u.kind, value, u.scope, u.hints.join()].join('|');
    let s = seen.get(key);
    if (!s) seen.set(key, (s = suggest(u, vars, tokens)));
    const to = s.target ? (s.target.type === 'existing' ? s.target.id : s.target.token.name) : `?${s.alternatives.map(a => a.id)}`;
    const id = [u.kind, value, to].join('|');
    const row = rows.get(id);
    if (row) row.usages.push(u);
    else rows.set(id, { ...s, id, kind: u.kind, value: u.value, usages: [u] });
  }
  const list = [...rows.values()];
  inventNames(list, vars);
  return list.sort((a, b) => b.usages.length - a.usages.length);
}
