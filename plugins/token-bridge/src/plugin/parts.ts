/** Finds MDB components and writes into their description what replaces them. */

import { partNote, partOf, readNote, withNote } from '../core/parts';
import type { Part } from '../core/part-data';
import type { Skip, Step } from './apply';
import { pacer, reasonOf } from './pace';

type Main = ComponentNode | ComponentSetNode;
/** One MDB component and where it is used. */
export interface PartGroup {
  part: Part;
  /** Main components in this file; only these can get a description. */
  mains: Main[];
  /** Used here, but kept in a library file. */
  library: boolean;
  /** At least one main component is not on an MDB page, so it may only share the name. */
  unsure: boolean;
  uses: string[];
}

const BATCH = 100;
const ownerOf = (c: ComponentNode): Main => (c.parent?.type === 'COMPONENT_SET' ? c.parent : c);

/** True when the page is named after MDB. */
export function onMdbPage(node: BaseNode): boolean {
  let p: BaseNode | null = node;
  while (p && p.type !== 'PAGE') p = p.parent;
  return !!p && /\bmdb\b/i.test(p.name);
}

/** Finds MDB components, both the main components and their uses. */
export async function findParts(roots: readonly SceneNode[], progress: (layers: number) => void, cancelled: () => boolean): Promise<{ groups: PartGroup[]; cancelled: boolean }> {
  const groups = new Map<string, PartGroup>();
  const seenMain = new Set<string>(), seenUse = new Set<string>();
  let read = 0;
  const rest = pacer(() => progress(read));
  const add = (main: Main): PartGroup | null => {
    const part = partOf(main.name);
    if (!part) return null;
    let g = groups.get(part.name);
    if (!g) groups.set(part.name, (g = { part, mains: [], library: false, unsure: false, uses: [] }));
    if (!seenMain.has(main.id)) {
      seenMain.add(main.id);
      if (main.remote) g.library = true;
      else { g.mains.push(main); if (!onMdbPage(main)) g.unsure = true; }
    }
    return g;
  };
  const done = (stopped: boolean) => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length || a.part.name.localeCompare(b.part.name)), cancelled: stopped });
  for (const root of roots) {
    if (root.removed) continue;
    const all: SceneNode[] = [root, ...('findAllWithCriteria' in root ? root.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT', 'INSTANCE'] }) : [])];
    for (let i = 0; i < all.length; i += BATCH) {
      const batch = all.slice(i, i + BATCH).filter(n => !n.removed);
      const mains = await Promise.all(batch.map(n => (n.type === 'INSTANCE' ? n.getMainComponentAsync() : null)));
      for (const [k, n] of batch.entries()) {
        read++;
        if (n.removed) continue;
        if (n.type === 'COMPONENT_SET') add(n);
        else if (n.type === 'COMPONENT') add(ownerOf(n));
        else if (mains[k] && !seenUse.has(n.id)) { seenUse.add(n.id); add(ownerOf(mains[k]!))?.uses.push(n.id); }
      }
      await rest();
      if (cancelled()) return done(true);
    }
  }
  return done(false);
}

/** What the plugin wrote earlier, when all main components carry the same note. */
export function writtenNote(g: PartGroup): string {
  const notes = new Set(g.mains.filter(m => !m.removed).map(m => readNote(m.description)));
  return notes.size === 1 ? [...notes][0] : '';
}

/** One component with the answers a person approved. */
export interface PartPick { group: PartGroup; use: string; shop: string }

/** Writes the approved answers. What a person wrote in a description stays. */
export async function writeNotes(picks: PartPick[], step: Step): Promise<{ done: number; skipped: Skip[]; stopped: boolean }> {
  const out = { done: 0, skipped: [] as Skip[], stopped: false };
  for (const { group, use, shop } of picks) {
    for (const main of group.mains) {
      try {
        if (main.removed) throw new Error('Component no longer exists');
        if (!use.trim()) throw new Error('No match given');
        main.description = withNote(main.description, partNote(group.part, use, shop));
        out.done++;
      } catch (e) { out.skipped.push({ nodeId: main.id, nodeName: group.part.name, reason: reasonOf(e) }); }
      if (await step(1)) return { ...out, stopped: true };
    }
  }
  return out;
}
