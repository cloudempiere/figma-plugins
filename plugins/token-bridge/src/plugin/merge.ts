/** Compares two components of the file and replaces the instances of one with the other. */

import { closest, codeOf, findCandidates, type Candidate, type Code, type Entry } from '../core/candidates';
import { compare, type Children, type Comparison, type Snap } from '../core/compare';
import { levelOf, type Level } from '../core/level';
import { pickVariant, settingName } from '../core/sources';
import { partOf } from '../core/parts';
import { retired, statusOf } from '../core/status';
import { forOurs, plainName, translate, variantLike } from '../core/translate';
import type { Skip, Step } from './apply';
import { guard, onPage } from './mains';
import { onMdbPage } from './parts';
import { reasonOf } from './pace';
import { isLocked } from './scan';
import { ownVariants, snap } from './snap';
import { isNested, seen, settingsOf, swapTo, tidy, variantsOf, type Local, type OwnIcon, type Owner } from './sources';

/** Variant that goes → variant that stays. Empty means: leave its copies alone. */
export type VariantMap = Record<string, string>;
/** One variant that goes, the one that stays, and the instances to move. */
export interface Pair { from: ComponentNode; to: ComponentNode | null; uses: InstanceNode[]; result: Comparison | null; show?: Record<string, boolean>;
  /** Set when the list decided: empty when it found the variant, otherwise why not. */
  listed?: string }
/** Two components next to each other. */
export interface Compared { from: Owner; to: Owner; pairs: Pair[]; variants: ComponentNode[]; settings: string[]; warn: string }

/** The component with this id. Throws when it was deleted since the list was made. */
async function componentAt(id: string): Promise<Owner> {
  const n = await figma.getNodeByIdAsync(id);
  if (!n || n.removed || (n.type !== 'COMPONENT' && n.type !== 'COMPONENT_SET') || !onPage(n)) throw new Error('That component no longer exists. List the components again.');
  return n;
}
const settingsIn = (o: Owner) => {
  // Figma throws when a set has two equal variants.
  try { return Object.entries(o.componentPropertyDefinitions ?? {}).filter(([, d]) => d.type !== 'VARIANT').map(([k]) => k.replace(/#[^#]*$/, '')); } catch { return []; }
};

/** In the PrimeNG kit, small and large are components of their own next to the normal one. */
function sizesOf(to: Owner): Record<'' | 'small' | 'large', Owner | null> {
  let page: BaseNode | null = to;
  while (page && page.type !== 'PAGE') page = page.parent;
  const base = to.name.trim().toLowerCase().replace(/-(small|large)$/, '');
  const all = (page as PageNode).findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] }).filter(n => n.parent?.type !== 'COMPONENT_SET');
  const named = (name: string) => (to.name.trim().toLowerCase() === name ? to : all.find(n => n.name.trim().toLowerCase() === name && !retired(n)) ?? null);
  return { '': named(base), small: named(`${base}-small`), large: named(`${base}-large`) };
}

/** Compares every variant of `from` with the one that would take its place. Changes nothing. Null when cancelled. `counting` hears how many variants there are, and gives the step to call after each one. */
export async function comparePair(fromId: string, toId: string, map: VariantMap, counting: (total: number) => Step): Promise<Compared | null> {
  const [from, to] = [await componentAt(fromId), await componentAt(toId)];
  // Old and new parts use other words, so for an MDB part and a PrimeNG part the list decides.
  const has = (o: Owner, name: string) => variantsOf(o).some(v => Object.keys(settingsOf(v)).some(k => plainName(k) === name));
  // A button from the kit may go too; its size is in its name. The Button this plugin builds has "variant" and "size" as settings.
  const kit = /^button(?:-(small|large))?$/i.exec(from.name.trim()), fromKit = !!kit && has(from, 'severity') && !has(from, 'variant'), ours = has(to, 'severity') && has(to, 'variant');
  if (from.id === to.id) {
    if (!ours) throw new Error('Choose two different components.');
    const pairs: Pair[] = [], variants = variantsOf(to), step = counting(variants.length);
    for (const v of variants) {
      const own = await snap(v);
      pairs.push({ from: v, to: v, uses: (await v.getInstancesAsync()).filter(n => !n.removed && onPage(n)), result: compare(own, own) });
      if (await step(1)) return null;
    }
    return { from, to, pairs, variants, settings: [], warn: '' };
  }
  const part = !has(to, 'severity') ? '' : onMdbPage(from) ? partOf(from.name)?.use ?? '' : fromKit && ours ? 'p-button' : '';
  const wishOf = (mine: Record<string, string>) => {
    const w = translate(part, mine);
    if (w && fromKit) w.size = (kit![1]?.toLowerCase() ?? '') as typeof w.size;
    return w && ours ? forOurs(w) : w;
  };
  const sizes = !translate(part, {}) ? null : ours ? { '': to, small: null, large: null } : sizesOf(to);
  const variants = sizes ? [...new Set([to, ...Object.values(sizes)])].flatMap(o => (o ? variantsOf(o) : [])) : variantsOf(to), pairs: Pair[] = [], snaps = new Map<number, Snap>(), codes: Code[] = [], words = variants.map(settingsOf);
  // The names of all variants in a set, read once per set instead of once per variant.
  const siblings = new Map<unknown, ReturnType<typeof ownVariants>>();
  const own = (v: ComponentNode) => { const key = v.parent?.type === 'COMPONENT_SET' ? v.parent.id : v.id; if (!siblings.has(key)) siblings.set(key, ownVariants(v)); return siblings.get(key)!; };
  const snapOf = async (i: number) => { if (!snaps.has(i)) snaps.set(i, await snap(variants[i], null, own(variants[i]))); return snaps.get(i)!; };
  // Only without a list does every variant have to be read: a kit button has hundreds, and the list needs a few of them.
  const old = variantsOf(from), step = counting(old.length + (sizes ? 0 : variants.length));
  if (!sizes) for (const i of variants.keys()) { codes.push(codeOf(await snapOf(i))); if (await step(1)) return null; }
  for (const v of old) {
    const mine = settingsOf(v), { index, lost } = pickVariant(mine, {}, words);
    const mySnap = await snap(v, null, own(v)), code = codeOf(mySnap), near = sizes ? { index: -1, score: 0 } : closest(code, codes);
    const named = Object.keys(mine).length && !lost.length ? index : -1;
    // Content decides. Equal settings only help between variants that are equally close, or when the content is far apart.
    const score = named < 0 || sizes ? -1 : closest(code, [codes[named]]).score;
    const auto = named >= 0 && (score >= near.score || near.score < 2) ? named : near.score >= 0.6 || (variants.length === 1 && from.type === 'COMPONENT') ? near.index : -1;
    const wish = sizes ? wishOf(mine) : null;
    let listed: string | undefined, found = auto;
    if (wish && sizes) {
      const owner = sizes[wish.size], start = owner ? variants.indexOf(variantsOf(owner)[0]) : 0, at = owner ? variantLike(wish.settings, words.slice(start, start + variantsOf(owner).length)) : -1;
      const need = Object.entries(wish.settings).map(([k, x]) => `${k}: ${x}`).join(', ');
      listed = wish.stop || (!owner ? `Needs "${sizes['']?.name ?? to.name}-${wish.size}", which is not in this file yet` : at < 0 ? `Needs "${owner.name}" with ${need || 'normal settings'}, which is not in this file yet` : '');
      found = listed ? -1 : start + at;
    }
    const chosen = map[v.id] === undefined ? found : variants.findIndex(x => x.id === map[v.id]);
    const uses = (await v.getInstancesAsync()).filter(n => !n.removed && onPage(n));
    const target = chosen < 0 ? null : wish && Object.values(wish.show).includes(false) ? await snap(variants[chosen], null, own(variants[chosen]), wish.show) : await snapOf(chosen);
    pairs.push({ from: v, to: variants[chosen] ?? null, uses, result: target && compare(mySnap, target), show: wish?.show, listed: listed === '' && chosen !== found ? undefined : listed });
    if (await step(1)) return null;
  }
  const gone = retired(to), state = gone === 'Archive' ? 'in the archive' : gone || statusOf(to) === 'IDEA' ? `marked ${gone || 'IDEA'}` : '';
  const known = new Set(settingsIn(to).map(settingName));
  return { from, to, pairs, variants, settings: settingsIn(from).filter(k => !known.has(settingName(k))), warn: state && `"${to.name}" is ${state}. Are you sure that it stays?` };
}

/** Reading every icon of a large set takes long, so those are left out. */
const LARGE = 100;
/** `match` is the average of all variants; the children are those of the first variant that is not fully equal. */
export interface Detected { levels: Map<string, Level>; list: (Candidate & { uses: number; match: number; children: Children; old: ReturnType<typeof retired> })[]; /** Retired and still used, but without a suggestion. */ leftovers: { id: string; uses: number; old: ReturnType<typeof retired> }[]; large: number; /** Pairs left out because the one that goes is retired and has no instances. */ archived: number; ideas: number; broken: string[]; unread: string[] }
/** Looks for components of this file that may be duplicates. Changes nothing. Null when cancelled. */
export async function detect(locals: Local[], progress: (n: number) => void, step: () => Promise<boolean>): Promise<Detected | null> {
  const entries: Entry[] = [], snaps = new Map<string, Snap[]>();
  const broken: string[] = [], unread: string[] = [], levels = new Map<string, Level>();
  let large = 0, ideas = 0;
  for (const [i, { node }] of locals.entries()) {
    progress(i + 1);
    const status = statusOf(node);
    const variants = variantsOf(node), codes: Entry['codes'] = [], kept: Snap[] = [];
    try { void node.componentPropertyDefinitions; } catch { broken.push(node.id); }
    if (status === 'IDEA') ideas++;
    else if (variants.length > LARGE) large++;
    // One component that cannot be read must not stop the search.
    else try {
      for (const v of variants) { const s = await snap(v); kept.push(s); codes.push(codeOf(s)); if (await step()) return null; }
    } catch { unread.push(node.id); kept.length = codes.length = 0; }
    if (kept.length) levels.set(node.id, levelOf(kept));
    snaps.set(node.id, kept);
    entries.push({ id: node.id, variants: variants.length, uses: 0, old: !!retired(node), codes });
  }
  // Counting copies is slow in a large file, so only for components that may be duplicates.
  const maybe = new Set(findCandidates(entries).flatMap(c => [c.from, c.to]));
  for (const [i, e] of entries.entries()) if (maybe.has(e.id) || e.old) {
    for (const v of variantsOf(locals[i].node)) { e.uses += (await v.getInstancesAsync()).length; if (await step()) return null; }
  }
  const by = new Map(entries.map(e => [e.id, e])), nodes = new Map(locals.map(l => [l.node.id, l.node]));
  let archived = 0;
  const list: Detected['list'] = [];
  for (const c of findCandidates(entries)) {
    const from = by.get(c.from)!, to = by.get(c.to)!;
    const results = from.codes.map((code, i) => compare(snaps.get(c.from)![i], snaps.get(c.to)![closest(code, to.codes).index]));
    const match = Math.floor(results.reduce((n, x) => n + x.match, 0) / results.length);
    if (match >= 50 && from.old && !from.uses) archived++;
    else if (match >= 50) list.push({ ...c, uses: from.uses, old: retired(nodes.get(c.from)!), match, children: (results.find(x => x.match < 100) ?? results[0]).children });
    if (await step()) return null;
  }
  const listed = new Set(list.map(c => c.from));
  const leftovers = entries.filter(e => e.old && e.uses && !listed.has(e.id)).map(e => ({ id: e.id, uses: e.uses, old: retired(nodes.get(e.id)!) })).sort((a, b) => b.uses - a.uses);
  return { levels, leftovers, list: list.sort((a, b) => Number(b.uses > 0) - Number(a.uses > 0) || b.match - a.match || b.uses - a.uses), large, ideas, archived, broken, unread };
}

/** True for a layer inside a main component. */
export const inMain = (n: SceneNode) => { for (let p: any = n.parent; p && p.type !== 'PAGE'; p = p.parent) if (p.type === 'COMPONENT') return true; return false; };
/** One instance to replace. */
export interface Use { node: InstanceNode; from: ComponentNode; to: ComponentNode; show?: Record<string, boolean> }
/** The copies a person points at: the copy itself, a layer inside it, or else the ones inside a selected frame. */
function pointedAt<T>(all: T[], nodeOf: (x: T) => InstanceNode, selected: readonly string[]): T[] {
  // A layer inside an instance, such as its text, is named "I<instance>;<layer>".
  const mine = all.filter(x => { const { id } = nodeOf(x); return selected.some(s => s === id || s.startsWith(`${id.startsWith('I') ? '' : 'I'}${id};`)); });
  return mine.length ? mine : all.filter(x => { for (let p: BaseNode | null = nodeOf(x); p; p = p.parent) if (selected.includes(p.id)) return true; return false; });
}
/** Why the selected copy cannot be replaced, or ''. Without this another copy would be replaced instead. */
export function whyNot(c: Compared, selected: readonly string[]): string {
  const every = c.pairs.flatMap(p => p.uses.map(node => ({ node, p }))), ready = every.filter(x => x.p.to && !isNested(x.node));
  if (pointedAt(ready, x => x.node, selected).length) return '';
  const [hit] = pointedAt(every, x => x.node, selected);
  if (!hit) return '';
  return hit.p.to ? 'It is inside an instance and follows its main component. Select it there' : hit.p.listed || 'No variant is chosen for it';
}
/** The copies to replace. Copies inside an instance follow their main component. With `one`: the selected copy, otherwise one in a normal design, if there is any. */
export function usesOf(c: Compared, one: boolean, selected: readonly string[] = []): Use[] {
  const all = c.pairs.flatMap(p => (p.to ? p.uses.filter(n => !isNested(n)).map(node => ({ node, from: p.from, to: p.to!, show: p.show })) : []));
  if (!one) return all;
  const pointed = pointedAt(all, u => u.node, selected);
  if (pointed.length) return pointed;
  // Correcting our own Button is only for what a person points at.
  if (c.from.id === c.to.id) return [];
  const open = all.filter(u => !isLocked(u.node)), free = open.filter(u => !inMain(u.node));
  return free.length ? free : open.slice(0, 1);
}

/** A component that goes in one pair and stays in another would leave the result to chance. */
export function clash(picks: { from: string; to: string }[]): string {
  const gone = new Set(picks.map(p => p.from));
  return picks.find(p => gone.has(p.to))?.to ?? '';
}
/** For many pairs at once: variants that are really different are left alone, and counted in `kept`. */
export function likeUses(c: Compared): { uses: Use[]; kept: number } {
  const like = c.pairs.filter(p => p.result && p.result.verdict !== 'different');
  return { uses: usesOf({ ...c, pairs: like }, false), kept: c.pairs.filter(p => !like.includes(p)).reduce((n, p) => n + p.uses.filter(u => !isNested(u)).length, 0) };
}

/** What happened. `resized` and `restyled` are the ones a person should look at. */
export interface Merged { done: string[]; resized: string[]; restyled: string[]; skipped: Skip[]; stopped: boolean }
/** With `one` it stops after the first copy that could be replaced. */
export async function mergeUses(uses: Use[], to: Owner, one: boolean, mains: ReadonlySet<string>, step: Step, own?: OwnIcon): Promise<Merged> {
  const out: Merged = { done: [], resized: [], restyled: [], skipped: [], stopped: false }, tried = new Set<string>();
  for (const { node, from, to: variant, show } of uses) {
    try {
      if (node.removed || (await node.getMainComponentAsync())?.id !== from.id) throw new Error('Changed since the comparison');
      if (isLocked(node)) throw new Error('Layer is locked');
      for (let p: any = node.parent; p; p = p.parent) if (p.id === to.id) throw new Error(`Is part of "${to.name}" itself`);
      guard(node, true, mains);
      const { width, height } = node, look = seen(node);
      if (from.id === variant.id) await tidy(node, variant); else await swapTo(node, from, variant, show, own, tried);
      if (Math.abs(node.width - width) > 1 || Math.abs(node.height - height) > 1) out.resized.push(node.id);
      if (seen(node) !== look) out.restyled.push(node.id);
      out.done.push(node.id);
    } catch (e) { out.skipped.push({ nodeId: node.id, nodeName: node.removed ? '' : node.name, reason: reasonOf(e) }); }
    if (await step(1)) return { ...out, stopped: true };
    if (one && out.done.length) break;
  }
  return out;
}
