/** Finds components that may be duplicates, by a checksum of their content. Names never count. */

import type { Snap } from './compare';

/** Checksums of one component or variant, like a Git tree: each layer's code contains the codes of the layers inside it. */
/** `parts` has the build of every layer inside, `blocks` only of those with enough layers to recognise. */
export interface Code { build: string; full: string; layers: number; parts: string[]; blocks: string[] }
/** `codes` has one entry per variant, and is empty for sets that are too large to read. */
export interface Entry { id: string; variants: number; uses: number; /** Marked OLD or in an archive, so it is always the one that goes. */ old?: boolean; codes: Code[] }
/** Why two components are listed: all variants equal, some equal, same build, or only a part in common. */
export type Reason = 'identical' | 'some' | 'build' | 'part';
/** `same` of `of` variants are identical; for `part`, `same` is the percentage of layers that match. */
export interface Candidate { from: string; to: string; reason: Reason; same: number; of: number }

/** With fewer layers, many unrelated components have the same build. */
const ENOUGH = 3;
const COMMON = 60, SHARE = 0.6;

/** A short checksum (FNV-1a, two passes). */
function sum(s: string): string {
  let a = 0x811c9dc5, b = 0x1000193;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 0x01000193); b = Math.imul(b ^ s.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

/** Leaves out what never makes two components different: names, sample content, hidden layers and empty wrappers. */
export function codeOf(s: Snap, top = true): Code {
  const kids = s.kids.map(k => codeOf(k, false));
  const size = [s.across, s.across === 'fixed' ? Math.round(s.width) : 0, s.down, s.down === 'fixed' ? Math.round(s.height) : 0, top || !s.at ? 0 : s.at.map(Math.round),
    Object.entries(s.space).filter(([, v]) => v !== 0).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v])];
  const own = [size, Object.entries(s.look).sort(([a], [b]) => (a < b ? -1 : 1)), s.links, s.clicks, s.part && [s.part.id, Object.entries(s.part.settings).sort(([a], [b]) => (a < b ? -1 : 1))]];
  const build = sum(`${s.type}|${s.part?.family ?? ''}|${s.part ? '' : kids.map(k => k.build)}`), layers = kids.reduce((n, k) => n + 1 + k.layers, 0);
  // A component inside counts as one part; what it is made of is its own business.
  const inside = s.part ? [] : kids;
  return {
    build,
    full: sum(`${s.type}|${JSON.stringify(own)}|${kids.map(k => k.full)}`),
    layers, parts: inside.flatMap(k => [k.build, ...k.parts]),
    blocks: [...(layers >= ENOUGH && !s.part ? [build] : []), ...inside.flatMap(k => k.blocks)],
  };
}

const ORDER: Reason[] = ['identical', 'some', 'build', 'part'];

/** The share of layers two components have in common, 0 to 1. */
function alike(a: Code, b: Code): number {
  const left = new Map<string, number>();
  for (const p of b.parts) left.set(p, (left.get(p) ?? 0) + 1);
  let both = 0;
  for (const p of a.parts) { const n = left.get(p) ?? 0; if (n) { both++; left.set(p, n - 1); } }
  return (2 * both) / (a.parts.length + b.parts.length || 1);
}

/** The variant whose content is closest: the same checksum first, then the same build, then most layers in common. */
export function closest(c: Code, list: Code[]): { index: number; score: number } {
  const scores = list.map(o => (o.full === c.full ? 3 : o.build === c.build ? 2 : alike(c, o)));
  const score = Math.max(...scores);
  return { index: scores.indexOf(score), score };
}

/** At most one suggestion per component: the closest one, with more variants or more copies. Names play no part. */
export function findCandidates(list: Entry[]): Candidate[] {
  const index = new Map<string, Set<number>>();
  // An empty component says nothing.
  const keys = list.map(e => [...new Set(e.codes.flatMap(c => [...(c.layers ? [`full|${c.full}`] : []), ...c.blocks.map(b => `block|${b}`)]))]);
  keys.forEach((ks, i) => ks.forEach(k => { const s = index.get(k); if (s) s.add(i); else index.set(k, new Set([i])); }));
  const better = (a: number, b: number) => Number(!!list[a].old) - Number(!!list[b].old) || list[b].variants - list[a].variants || list[b].uses - list[a].uses || a - b;
  const out: Candidate[] = [];
  list.forEach((e, i) => {
    // A block that is nearly everywhere says little, unless the whole component is the same.
    const near = new Set(keys[i].flatMap(k => { const s = index.get(k)!; return k.startsWith('full|') || s.size <= COMMON ? [...s] : []; }));
    const found = [...near].filter(j => j !== i && !list[j].old && better(j, i) < 0).flatMap(j => {
      const other = list[j].codes, of = e.codes.length;
      const same = e.codes.filter(c => c.layers && other.some(o => o.full === c.full)).length;
      if (same) return [{ j, reason: (same === of ? 'identical' : 'some') as Reason, same, of }];
      if (e.codes.every(c => c.layers >= ENOUGH && other.some(o => o.build === c.build))) return [{ j, reason: 'build' as Reason, same: 0, of }];
      const share = Math.max(...e.codes.map(c => Math.max(...other.map(o => alike(c, o)))));
      return share >= SHARE ? [{ j, reason: 'part' as Reason, same: Math.round(share * 100), of }] : [];
    });
    found.sort((a, b) => ORDER.indexOf(a.reason) - ORDER.indexOf(b.reason) || b.same - a.same || better(a.j, b.j));
    if (found[0]) out.push({ from: e.id, to: list[found[0].j].id, reason: found[0].reason, same: found[0].same, of: found[0].of });
  });
  return out.sort((a, b) => ORDER.indexOf(a.reason) - ORDER.indexOf(b.reason) || (a.reason === 'part' ? b.same - a.same : 0));
}
