/**
 * The rule for every change: a layer inside an instance is never written to, because that would be an override.
 * The same layer in the main component is used instead, and only when a person has ticked that component.
 */
import { pacer } from './pace';

/** What a person ticks on the check screen. */
export type Main = ComponentNode | ComponentSetNode;
/** A layer that may be written to, and the main component it is part of, if any. A set counts as one. */
export interface Spot { node: SceneNode; owner: Main | null }

/** False for a component that was deleted: Figma still knows it, but it is on no page. */
export function onPage(node: BaseNode): boolean {
  let p: BaseNode | null = node;
  while (p && p.type !== 'PAGE') p = p.parent;
  return !!p;
}

/** With `swap` the instance itself is replaced, so only an instance around it counts. */
function instanceAt(node: SceneNode, swap: boolean): InstanceNode | null {
  for (let n: any = swap ? node.parent : node; n && n.type !== 'PAGE'; n = n.parent) if (n.type === 'INSTANCE') return n;
  return null;
}

/** The main component a layer is part of, or null. */
function mainAround(node: SceneNode): Main | null {
  for (let n: any = node; n && n.type !== 'PAGE'; n = n.parent)
    if (n.type === 'COMPONENT') return n.parent?.type === 'COMPONENT_SET' ? n.parent : n;
  return null;
}

/** The place to change instead of a layer in an instance: the same layer in its main component. Throws a readable reason. */
export async function spotOf(start: SceneNode, swap: boolean): Promise<Spot> {
  let node = start;
  for (let depth = 0; depth < 20; depth++) {
    const inst = instanceAt(node, swap);
    if (!inst) return { node, owner: mainAround(node) };
    const main = await inst.getMainComponentAsync();
    if (!main || !onPage(main)) throw new Error(main?.remote ? 'Its component is in another file; bring it in with External first' : 'Its component is missing; use External first');
    if (inst.id === node.id) { node = main; continue; }
    // Figma names a layer in an instance after the layer it copies: "I<instance>;<layer in the main component>".
    const source = await figma.getNodeByIdAsync(node.id.slice(node.id.lastIndexOf(';') + 1)) as SceneNode | null;
    let p: BaseNode | null = source;
    while (p && p.id !== main.id) p = p.parent;
    if (!source || source.removed || !p || source.id === node.id) throw new Error('Not found in its main component; change it by hand');
    node = source;
  }
  throw new Error('Not found in its main component; change it by hand');
}

/** Called right before every write, whatever the panel asked for. */
export function guard(node: SceneNode, swap: boolean, approved: ReadonlySet<string>): void {
  if (instanceAt(node, swap)) throw new Error('Inside an instance; the plugin does not make overrides');
  const owner = mainAround(node);
  if (owner && !approved.has(owner.id)) throw new Error('In a main component you did not tick');
}

/** One main component a change would touch, with the layers in it. */
export interface Touched { owner: Main; layers: Set<string>; what: Set<string>; parts: Set<ComponentNode> }
/** What a change would touch: plain layers, and layers in main components. Null when cancelled. */
export async function locate(items: { id: string; what: string }[], swap: boolean, progress: () => void, cancelled: () => boolean): Promise<{ plain: number; mains: Touched[] } | null> {
  const plain = new Set<string>(), mains = new Map<string, Touched>();
  const rest = pacer(progress);
  const BATCH = 100;
  for (let i = 0; i < items.length; i += BATCH) {
    const batch = items.slice(i, i + BATCH);
    const spots = await Promise.all(batch.map(async x => {
      const n = await figma.getNodeByIdAsync(x.id) as SceneNode | null;
      // Whatever cannot be changed is reported with its reason by the change itself.
      return n && !n.removed ? spotOf(n, swap).catch(() => null) : null;
    }));
    for (const [k, s] of spots.entries()) {
      if (!s) continue;
      if (!s.owner) { plain.add(s.node.id); continue; }
      let t = mains.get(s.owner.id);
      if (!t) mains.set(s.owner.id, (t = { owner: s.owner, layers: new Set(), what: new Set(), parts: new Set() }));
      t.layers.add(s.node.id);
      t.what.add(batch[k].what);
      for (let n: any = s.node; n && n.type !== 'PAGE'; n = n.parent) if (n.type === 'COMPONENT') { t.parts.add(n); break; }
    }
    await rest();
    if (cancelled()) return null;
  }
  return { plain: plain.size, mains: [...mains.values()].sort((a, b) => b.layers.size - a.layers.size) };
}
