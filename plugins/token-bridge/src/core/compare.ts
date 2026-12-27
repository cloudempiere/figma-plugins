/** Compares two components layer by layer and says in words what differs. */

/** One layer, reduced to what matters when two components are compared. */
export interface Snap {
  type: string; name: string; wraps: number;
  /** Place in a parent without auto layout; null when the layout decides. */
  at: [number, number] | null;
  width: number; height: number; across: string; down: string;
  /** Readable label → value. */
  space: Record<string, string | number>; look: Record<string, string>; links: string; clicks: string;
  text: string | null; picture: string;
  /** For a component inside: its id, the id of its set, and its settings. */
  part: { id: string; family: string; name: string; settings: Record<string, string> } | null;
  hidden: number; kids: Snap[];
}
/** The result in one word, from identical to better keep both. */
export type Verdict = 'same' | 'look' | 'part' | 'different';
/** `build` and `look` count as differences; a `note` does not. */
export interface Diff { kind: 'build' | 'look' | 'note'; text: string }
/** The child elements by result, as a person knows them: texts, pictures and components inside. */
export interface Children { equal: string[]; changed: string[]; missing: string[]; extra: string[] }
/** `match` is a percentage. 100 means no difference at all. */
export interface Comparison { verdict: Verdict; match: number; children: Children; diffs: Diff[] }

const short = (s: string) => (s.length > 30 ? `${s.slice(0, 30)}…` : s);
const label = (s: Snap) => (s.text !== null ? `Text "${short(s.text)}"` : s.name);
/** A component inside counts as one element. */
const count = (s: Snap): number => 1 + (s.part ? 0 : s.kids.reduce((n, k) => n + count(k), 0));
const leaves = (s: Snap): string[] => (s.part || !s.kids.length ? [label(s)] : s.kids.flatMap(leaves));
const spaced = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const near = (a: number, b: number) => Math.abs(a - b) <= 1;
/** How a layer is built, without names, sizes, looks or content. */
const build = (s: Snap): string => `${s.type}${s.part ? `:${s.part.family}` : ''}(${s.part ? '' : s.kids.map(build).join()})`;

/** How well two layers fit each other; 0 means they cannot be the same part. A name only breaks a tie. */
function fit(a: Snap, b: Snap): number {
  if (a.type !== b.type) return 0;
  return 1 + (build(a) === build(b) ? 1 : 0) + (a.name === b.name ? 0.3 : 0) + (a.text !== null && a.text === b.text ? 0.3 : 0);
}

/** Pairs the layers of two lists without changing their order. */
function pair(a: Snap[], b: Snap[]): { pairs: [Snap, Snap][]; gone: Snap[]; extra: Snap[] } {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    const f = fit(a[i], b[j]);
    best[i][j] = Math.max(best[i + 1][j], best[i][j + 1], f ? f + best[i + 1][j + 1] : 0);
  }
  const pairs: [Snap, Snap][] = [], gone: Snap[] = [], extra: Snap[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    const f = fit(a[i], b[j]);
    if (f && best[i][j] === f + best[i + 1][j + 1]) pairs.push([a[i++], b[j++]]);
    else if (best[i][j] === best[i + 1][j]) gone.push(a[i++]);
    else extra.push(b[j++]);
  }
  return { pairs, gone: [...gone, ...a.slice(i)], extra: [...extra, ...b.slice(j)] };
}

/** What changes when `a` is replaced by `b`. Layer names and sample content never make two components different. */
export function compare(a: Snap, b: Snap): Comparison {
  const diffs: Diff[] = [];
  const children: Children = { equal: [], changed: [], missing: [], extra: [] };
  let equal = 0, changed = 0, alone = 0;
  const real = () => diffs.filter(d => d.kind !== 'note').length;
  const add = (kind: Diff['kind'], text: string) => { diffs.push({ kind, text }); };
  /** An element that differs still counts for half: it is there, but not the same. */
  const note = (x: Snap, y: Snap, same: boolean, top: boolean) => {
    if (same) equal++; else changed++;
    // A frame is only worth naming when it differs itself.
    if (!same) children.changed.push(top ? 'Whole component' : label(x));
    else if (x.part || (!x.kids.length && !y.kids.length)) children.equal.push(label(x));
  };
  const visit = (x: Snap, y: Snap, top: boolean, inside: boolean) => {
    const start = real();
    look(x, y, top);
    if (!inside && !x.part) note(x, y, real() === start, top);
    if (!x.part || x.part.id === y.part?.id) layers(x, y, inside || !!x.part);
    if (!inside && x.part) note(x, y, real() === start, top);
  };
  const look = (x: Snap, y: Snap, top: boolean) => {
    const who = top ? 'Whole component' : label(x);
    if (x.across !== y.across) add('look', `${who}: width ${x.across} → ${y.across}`);
    else if (x.across === 'fixed' && !near(x.width, y.width)) add('look', `${who}: width ${Math.round(x.width)} → ${Math.round(y.width)}`);
    if (x.down !== y.down) add('look', `${who}: height ${x.down} → ${y.down}`);
    else if (x.down === 'fixed' && !near(x.height, y.height)) add('look', `${who}: height ${Math.round(x.height)} → ${Math.round(y.height)}`);
    if (!top && x.at && y.at && !(near(x.at[0], y.at[0]) && near(x.at[1], y.at[1]))) add('look', `${who}: moved`);
    for (const k of new Set([...Object.keys(x.space), ...Object.keys(y.space)])) {
      const [p, q] = [x.space[k] ?? 0, y.space[k] ?? 0];
      if (typeof p === 'number' && typeof q === 'number' ? !near(p, q) : p !== q) add('look', `${who}: ${k} ${p} → ${q}`);
    }
    const looks = [...new Set([...Object.keys(x.look), ...Object.keys(y.look)])].filter(k => (x.look[k] ?? '') !== (y.look[k] ?? ''));
    if (looks.length) add('look', `${who}: other ${looks.join(', ')}`);
    else if (x.links !== y.links) add('look', `${who}: same look, linked to other variables`);
    if (x.clicks !== y.clicks) add('look', `${who}: other click actions`);
    if (x.text !== y.text && spaced(x.text) === spaced(y.text)) add('note', `${who}: only a space or line break differs`);
    else if (x.text !== y.text) add('note', `Other sample text: "${short(x.text ?? '')}" → "${short(y.text ?? '')}"`);
    if (x.picture !== y.picture) add('note', `${who}: other picture`);
    if (x.wraps !== y.wraps) add('note', `${who}: ${Math.abs(x.wraps - y.wraps)} extra wrapper in the one that ${x.wraps > y.wraps ? 'goes' : 'stays'}`);
    if (x.hidden !== y.hidden) add('note', `${who}: hidden layers ${x.hidden} → ${y.hidden}`);
    if (x.part && y.part) {
      if (x.part.family !== y.part.family) { add('build', `${who}: uses "${y.part.name}" instead of "${x.part.name}"`); return; }
      const other = Object.keys(x.part.settings).filter(k => k in y.part!.settings && x.part!.settings[k] !== y.part!.settings[k]);
      for (const k of other) add('look', `${who}: ${k} ${short(x.part.settings[k])} → ${short(y.part.settings[k])}`);
      // Another variant has other layers, and saying so once is enough.
      if (x.part.id !== y.part.id && !other.length) add('look', `${who}: another variant`);
    }
  };
  const layers = (x: Snap, y: Snap, inside: boolean) => {
    const { pairs, gone, extra } = pair(x.kids, y.kids);
    for (const g of gone) {
      const at = extra.findIndex(e => fit(g, e) > 2);
      if (at >= 0) { extra.splice(at, 1); if (!inside) { changed += count(g); children.changed.push(`${label(g)} (moved)`); } add('build', `${label(g)}: in another place`); continue; }
      if (!inside) { alone += count(g); children.missing.push(...leaves(g)); }
      add('build', `${label(g)}: missing`);
    }
    for (const e of extra) { if (!inside) { alone += count(e); children.extra.push(...leaves(e)); } add('build', `${label(e)}: new`); }
    for (const [p, q] of pairs) visit(p, q, false, inside);
  };
  visit(a, b, true, false);
  // Rounded down, so 100% is only shown when nothing differs.
  const match = Math.floor((100 * (equal + changed / 2)) / (equal + changed + alone));
  const verdict = diffs.some(d => d.kind === 'build') ? (match >= 50 ? 'part' : 'different') : diffs.some(d => d.kind === 'look') ? 'look' : 'same';
  const order = ['build', 'look', 'note'];
  return { verdict, match, children, diffs: diffs.sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind)) };
}
