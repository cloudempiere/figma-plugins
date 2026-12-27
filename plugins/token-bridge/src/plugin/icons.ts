/** Finds MDB icons and gives the "Icon" component of the file its Lucide drawing. Never makes a new icon component for a swap. */

import { drawnAs, iconSvg, isDrawn, lucide, mdbIcon } from '../core/icons';
import type { Skip, Step } from './apply';
import { homeFrame } from './home';
import { guard, onPage, spotOf } from './mains';
import { pacer, reasonOf } from './pace';
import { isLocked } from './scan';
import { type Owner, variantsOf } from './sources';

/** `main` is the icon's own component; anything else is a copy of it. */
export interface IconUse { nodeId: string; nodeName: string; main: boolean; nested: boolean; locked: boolean }
/** All places of one MDB icon. */
export interface IconGroup { mdb: string; uses: IconUse[]; preview: string }
/** The icons found, most used first. */
export interface IconScan { groups: IconGroup[]; cancelled: boolean }

const BATCH = 100;
/** Larger instances are not icons, and asking every instance for its main component is slow. */
const MAX = 96;

type IconNode = InstanceNode | ComponentNode;

const nameOf = (main: ComponentNode) => mdbIcon(main.parent?.type === 'COMPONENT_SET' ? main.parent.name : null, main.name);

/** The MDB icon a layer shows, or null when it is none or was redrawn already. */
async function iconOf(node: IconNode): Promise<string | null> {
  const main = node.type === 'COMPONENT' ? node : await node.getMainComponentAsync();
  return !main || isDrawn(main.description) ? null : nameOf(main);
}

/** A click on an icon often selects the shape inside it, so start from the icon around it. */
function iconAround(node: SceneNode): IconNode[] {
  for (let n: any = node; n && n.type !== 'PAGE'; n = n.parent)
    if ((n.type === 'INSTANCE' || n.type === 'COMPONENT') && n.width <= MAX && n.height <= MAX) return [n];
  return [];
}

const isNested = (node: SceneNode) => {
  for (let n: any = node.parent; n && n.type !== 'PAGE'; n = n.parent) if (n.type === 'INSTANCE') return true;
  return false;
};

/** Pass the same `found` again to add another page to an earlier search. */
export async function findIcons(
  roots: readonly SceneNode[], progress: (icons: number) => void, cancelled: () => boolean,
  found = { groups: new Map<string, IconGroup>(), seen: new Set<string>() },
): Promise<IconScan> {
  const { groups, seen } = found;
  let count = seen.size;
  const rest = pacer(() => progress(count));
  const done = (stopped: boolean): IconScan => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length), cancelled: stopped });
  for (const root of roots) {
    if (root.removed) continue;
    const inside: IconNode[] = 'findAllWithCriteria' in root ? root.findAllWithCriteria({ types: ['INSTANCE', 'COMPONENT'] }) : [];
    const list = (root.type === 'INSTANCE' || root.type === 'COMPONENT' ? [root, ...inside] : inside.length ? inside : iconAround(root)).filter(n => n.width <= MAX && n.height <= MAX);
    for (let i = 0; i < list.length; i += BATCH) {
      const batch = list.slice(i, i + BATCH).filter(n => !n.removed);
      const names = await Promise.all(batch.map(iconOf));
      for (const [k, node] of batch.entries()) {
        const mdb = names[k];
        if (!mdb || node.removed || seen.has(node.id)) continue;
        seen.add(node.id);
        count++;
        let g = groups.get(mdb);
        if (!g) {
          groups.set(mdb, (g = { mdb, uses: [], preview: '' }));
          g.preview = await node.exportAsync({ format: 'SVG_STRING' }).catch(() => '');
        }
        g.uses.push({ nodeId: node.id, nodeName: node.name, main: node.type === 'COMPONENT', nested: isNested(node), locked: isLocked(node) });
      }
      await rest();
      if (cancelled()) return done(true);
    }
  }
  return done(false);
}

/** The icons that are still MDB icons after a swap. Much faster than searching a whole file again. */
export async function stillMdb(groups: IconGroup[], changed: Set<string>, rest: () => void | Promise<void>): Promise<IconGroup[]> {
  const out: IconGroup[] = [];
  for (const g of groups) {
    if (!changed.has(g.mdb)) { out.push(g); continue; }
    const uses: IconUse[] = [];
    for (let i = 0; i < g.uses.length; i += BATCH) {
      const batch = g.uses.slice(i, i + BATCH);
      const names = await Promise.all(batch.map(async u => {
        const n = await figma.getNodeByIdAsync(u.nodeId);
        return n && !n.removed && (n.type === 'INSTANCE' || n.type === 'COMPONENT') ? iconOf(n) : null;
      }));
      batch.forEach((u, k) => { if (names[k] === g.mdb) uses.push(u); });
      await rest();
    }
    if (uses.length) out.push({ ...g, uses });
  }
  return out;
}

// ---- The Lucide components in this file

const SPACE = 'token_bridge', KEY = 'lucide', HOME = 'Icons (Lucide)';
type Known = { home?: string; ids: Record<string, string> };

/** What the plugin remembers in the file. Damaged notes count as none. */
function known(): Known {
  try { return { ids: {}, ...JSON.parse(figma.root.getSharedPluginData(SPACE, KEY) || '{}') }; } catch { return { ids: {} }; }
}

const alive = async (id: string | undefined) => {
  const n = id ? await figma.getNodeByIdAsync(id) : null;
  return n && !n.removed ? n : null;
};

/** The frame for icons that Build needs. */
async function home(k: Known): Promise<FrameNode> {
  const frame = await homeFrame(k.home, HOME, 440);
  k.home = frame.id;
  return frame;
}

const BLACK: Paint = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } };
const visible = (p: unknown) => Array.isArray(p) && p.some((x: Paint) => x.visible !== false);

/**
 * Draws an icon as one filled shape called "Vector", like the MDB icons are. Lines would keep their thickness
 * when an icon is resized, and a color set on the old icon would fill the shape instead of coloring its lines.
 */
function draw(name: string): ComponentNode {
  const icon = lucide(name);
  if (!icon) throw new Error(`"${name}" is not in the icon list`);
  const source = figma.createNodeFromSvg(iconSvg(icon));
  const comp = figma.createComponent();
  try {
    comp.resize(24, 24);
    comp.fills = [];
    const parts: SceneNode[] = [];
    for (const n of source.findAll(x => 'outlineStroke' in x) as VectorNode[]) {
      const put = (part: VectorNode) => {
        // Same place inside the icon, wherever Figma has put the new shape.
        const [a, b] = [part.absoluteTransform, source.absoluteTransform];
        const x = a[0][2] - b[0][2], y = a[1][2] - b[1][2];
        comp.appendChild(part);
        part.x = x; part.y = y;
        parts.push(part);
      };
      const line = n.outlineStroke();
      const filled = visible(n.fills);
      if (line) put(line);
      if (filled) { n.strokes = []; put(n); }
    }
    if (!parts.length) throw new Error(`"${name}" could not be drawn`);
    const shape = figma.flatten(parts, comp);
    if (shape.x < -0.5 || shape.y < -0.5 || shape.x + shape.width > 24.5 || shape.y + shape.height > 24.5) throw new Error(`"${name}" could not be drawn correctly`);
    shape.name = 'Vector';
    shape.fills = [BLACK];
    shape.strokes = [];
    shape.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    comp.name = `icon/${name}`;
    comp.description = `Lucide: ${name}\nCode: <ec-ui-lucide-icon [icon]="${icon.code}" />${icon.inCode ? '' : '\nNot in the shop code yet'}`;
    comp.resize(16, 16);
    return comp;
  } catch (e) { comp.remove(); throw e; } finally { source.remove(); }
}

/** Only for Build Button. Swapping uses the icon components the file already has. */
export async function lucideComponent(name: string): Promise<ComponentNode> {
  const k = known();
  const old = await alive(k.ids[name]);
  if (old?.type === 'COMPONENT') return old;
  const comp = draw(name);
  try { (await home(k)).appendChild(comp); } catch (e) { comp.remove(); throw e; }
  k.ids[name] = comp.id;
  figma.root.setSharedPluginData(SPACE, KEY, JSON.stringify(k));
  return comp;
}

// ---- The "Icon" component this file already has

/** The variants of the file's own "Icon" component, by MDB icon name. */
export type FileIcons = Map<string, ComponentNode[]>;
/** Collects them from the components of the file. */
export function fileIcons(owners: Owner[]): FileIcons {
  const out: FileIcons = new Map();
  for (const o of owners) {
    if (o.type !== 'COMPONENT_SET' || !mdbIcon(o.name, 'Variant=x')) continue;
    for (const c of variantsOf(o)) {
      const mdb = nameOf(c)?.toLowerCase();
      if (mdb) out.set(mdb, [...(out.get(mdb) ?? []), c]);
    }
  }
  return out;
}

/** The component in this file that an icon should use: its own when that is here, else the same variant, else the nearest size. */
function homeOf(main: ComponentNode, mdb: string, file: FileIcons): ComponentNode | null {
  if (onPage(main)) return main;
  const list = file.get(mdb.toLowerCase()) ?? [];
  return list.find(c => c.name === main.name)
    ?? [...list].sort((a, b) => Math.abs(a.width - main.width) - Math.abs(b.width - main.width))[0] ?? null;
}

/** The same icon in the file's own "Icon" component, for one that comes from a library. */
export const ownIcon = (file: FileIcons) => (icon: ComponentNode): ComponentNode | null => {
  const mdb = nameOf(icon);
  return mdb ? homeOf(icon, mdb, file) : null;
};

/** One icon component that gets a new drawing. */
export interface Redraw { id: string; name: string; mdb: string; to: string }
/** What will change, so the check screen can show it first: icon components that get a new drawing, and icons that will point at them. */
export async function redrawsFor(picks: { group: IconGroup; to: string }[], file: FileIcons, rest: () => void | Promise<void>): Promise<{ redraws: Redraw[]; moves: { id: string; mdb: string; to: string }[] }> {
  const out = new Map<string, Redraw>(), moves: { id: string; mdb: string; to: string }[] = [];
  for (const { group, to } of picks) {
    for (const u of group.uses) if (u.main) out.set(u.nodeId, { id: u.nodeId, name: u.nodeName, mdb: group.mdb, to });
    const uses = group.uses.filter(u => !u.main);
    for (let i = 0; i < uses.length; i += BATCH) {
      const batch = uses.slice(i, i + BATCH);
      const mains = await Promise.all(batch.map(async u => {
        const n = await figma.getNodeByIdAsync(u.nodeId);
        return n?.type === 'INSTANCE' && !n.removed ? n.getMainComponentAsync() : null;
      }));
      for (const [k, main] of mains.entries()) {
        const home = main && nameOf(main) === group.mdb ? homeOf(main, group.mdb, file) : null;
        if (home && drawnAs(home.description) !== to) out.set(home.id, { id: home.id, name: home.name, mdb: group.mdb, to });
        if (home && home.id !== main!.id) moves.push({ id: batch[k].nodeId, mdb: group.mdb, to });
      }
      await rest();
    }
  }
  return { redraws: [...out.values()], moves };
}

// ---- Swapping

const shapeOf = (node: IconNode) =>
  node.findAllWithCriteria({ types: ['VECTOR', 'BOOLEAN_OPERATION'] })[0] as VectorNode | undefined;

/** Points a copy at the component in this file, and keeps its size and color. */
async function swap(node: InstanceNode, comp: ComponentNode): Promise<void> {
  // The size stays as designed; another size would be an override and could move things around it.
  const size = Math.max(node.width, node.height);
  const old = shapeOf(node);
  const fills = old && Array.isArray(old.fills) ? old.fills as readonly Paint[] : null;
  const style = old && typeof old.fillStyleId === 'string' ? old.fillStyleId : '';
  node.swapComponent(comp);
  if (node.width !== size || node.height !== size) node.resize(size, size);
  const now = shapeOf(node);
  if (!now || !fills) return;
  now.fills = fills;
  if (style) await now.setFillStyleIdAsync(style);
}

/**
 * Puts a new drawing into the icon's own component. The component, its name and size stay, so every copy follows.
 * When the icon is one shape, that shape is kept too: colors set on copies hang on it.
 */
async function redraw(main: ComponentNode, drawing: ComponentNode, name: string): Promise<void> {
  const size = Math.min(main.width, main.height);
  drawing.resize(size, size);
  const next = drawing.children[0] as VectorNode;
  const x = (main.width - size) / 2 + next.x, y = (main.height - size) / 2 + next.y;
  const old = shapeOf(main);
  const fills = old && Array.isArray(old.fills) ? old.fills as readonly Paint[] : [BLACK];
  const style = old && typeof old.fillStyleId === 'string' ? old.fillStyleId : '';
  let shape: VectorNode;
  if (old?.type === 'VECTOR' && main.children.length === 1 && main.children[0].id === old.id) {
    shape = old;
    const { vertices, segments, regions } = next.vectorNetwork;
    await shape.setVectorNetworkAsync({ vertices, segments, regions: regions?.map(r => ({ windingRule: r.windingRule, loops: r.loops })) });
    shape.strokes = [];
  } else {
    shape = next.clone();
    const before = [...main.children];
    main.appendChild(shape);
    for (const n of before) n.remove();
  }
  shape.fills = fills;
  if (style) await shape.setFillStyleIdAsync(style);
  shape.resize(next.width, next.height);
  // Also takes away a rotation: some MDB arrows are one drawing, turned.
  shape.relativeTransform = [[1, 0, x], [0, 1, y]];
  const own = main.description?.replace(/^Lucide: .+$/m, '').trim();
  main.description = `${own ? `${own}\n\n` : ''}Lucide: ${name}`;
}

/** What happened. `followed` counts copies inside instances. */
export interface Swapped { redrawn: number; done: number; followed: number; skipped: Skip[]; stopped: boolean }

/**
 * First the file's own icon components get the new drawing, so their copies follow. Then icons from a library are
 * pointed at those components. No new icon component is made. An icon found in an instance is swapped in the main component.
 */
export async function swapIcons(picks: { group: IconGroup; to: string }[], redraws: Redraw[], file: FileIcons, mains: ReadonlySet<string>, step: Step): Promise<Swapped> {
  const out: Swapped = { redrawn: 0, done: 0, followed: 0, skipped: [], stopped: false };
  const skip = (nodeId: string, nodeName: string, e: unknown) => { out.skipped.push({ nodeId, nodeName, reason: reasonOf(e) }); };
  const drawings = new Map<string, ComponentNode>();
  try {
    for (const { id, name, mdb, to } of redraws) {
      try {
        const main = await figma.getNodeByIdAsync(id);
        if (!main || main.removed || main.type !== 'COMPONENT') throw new Error('Component no longer exists');
        guard(main, true, mains);
        if (isLocked(main)) throw new Error('Layer is locked');
        if (nameOf(main)?.toLowerCase() !== mdb.toLowerCase()) throw new Error('Changed since the search');
        if (!drawings.has(to)) drawings.set(to, draw(to));
        await redraw(main, drawings.get(to)!, to);
        out.redrawn++;
      } catch (e) { skip(id, name, e); }
      if (await step(1)) return { ...out, stopped: true };
    }
  } finally { for (const d of drawings.values()) d.remove(); }

  for (const nested of [false, true]) {
    for (const { group, to } of picks) {
      const uses = group.uses.filter(u => !u.main && u.nested === nested);
      for (let i = 0; i < uses.length; i += BATCH) {
        const batch = uses.slice(i, i + BATCH);
        const nodes = await Promise.all(batch.map(u => figma.getNodeByIdAsync(u.nodeId)));
        for (const [k, u] of batch.entries()) {
          let node = nodes[k];
          try {
            if (nested && node && !node.removed) node = (await spotOf(node as SceneNode, true)).node;
            if (!node || node.removed || node.type !== 'INSTANCE') {
              if (!nested) throw new Error('Layer no longer exists');
              out.followed++;
            } else {
              const main = await node.getMainComponentAsync();
              if (!main || nameOf(main) !== group.mdb) throw new Error(nested ? 'Its main component has another icon here: this one was chosen on the copy. Change it by hand' : 'Changed since the search');
              const home = homeOf(main, group.mdb, file);
              if (!home) throw new Error(`This file has no "Icon" component for ${group.mdb}`);
              if (drawnAs(home.description) !== to) throw new Error('Its icon component in this file was not changed');
              if (home.id === main.id) out.followed++;
              else {
                if (isLocked(node)) throw new Error('Layer is locked');
                guard(node, true, mains);
                await swap(node, home);
                out.done++;
              }
            }
          } catch (e) { skip(u.nodeId, u.nodeName, e); }
          if (await step(1)) return { ...out, stopped: true };
        }
      }
    }
  }
  return out;
}
