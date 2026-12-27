/** Keeps the settings of a component when it has to be rebuilt in this file. */

import { settingName } from '../core/sources';
import type { Owner } from './sources';

type Definitions = ComponentPropertyDefinitions;
type Reference = 'visible' | 'characters' | 'mainComponent';

const definitionsOf = (o: Owner): Definitions => { try { return o.componentPropertyDefinitions ?? {}; } catch { return {}; } };
const find = (d: Definitions, name: string, type: string) => Object.keys(d).find(k => d[k].type === type && settingName(k) === settingName(name));

/** Layers that can carry a setting, next to the same layer in the copy. What is inside an instance belongs to that instance. */
function* sameLayers(from: SceneNode, to: SceneNode): Generator<[SceneNode, SceneNode]> {
  if (from.type === 'INSTANCE' || !('children' in from) || !('children' in to) || from.children.length !== to.children.length) return;
  for (let i = 0; i < from.children.length; i++) {
    const a = from.children[i], b = to.children[i];
    if (a.type !== b.type || a.name !== b.name) continue;
    yield [a, b];
    yield* sameLayers(a, b);
  }
}

/** Figma leaves out text, on/off and swap settings when a component is rebuilt. This adds the missing ones and connects their layers again. */
export async function keepSettings(from: Owner, to: Owner, variants: [ComponentNode, ComponentNode][]): Promise<void> {
  const wanted = Object.entries(definitionsOf(from)).filter(([, d]) => d.type !== 'VARIANT');
  if (!wanted.length) return;
  const pairs = variants.flatMap(([a, b]) => [...sameLayers(a, b)]);
  const names = new Map<string, string>();
  for (const [name, d] of wanted) {
    let value = d.defaultValue;
    if (d.type === 'INSTANCE_SWAP') {
      // The usual part may not be reachable from this file, so take the one that is really inside.
      const spot = pairs.find(([a]) => a.componentPropertyReferences?.mainComponent === name)?.[1];
      const main = spot?.type === 'INSTANCE' ? await spot.getMainComponentAsync() : null;
      if (main) value = main.id;
    }
    // What Figma refuses stays missing; the swap then reports it as lost.
    try { names.set(name, find(definitionsOf(to), name, d.type) ?? to.addComponentProperty(name.replace(/#[^#]*$/, ''), d.type, value)); } catch { /* see above */ }
  }
  for (const [a, b] of pairs) {
    const add: Partial<Record<Reference, string>> = {};
    for (const [field, name] of Object.entries(a.componentPropertyReferences ?? {}) as [Reference, string][]) {
      const mine = names.get(name);
      if (mine && !b.componentPropertyReferences?.[field]) add[field] = mine;
    }
    if (!Object.keys(add).length) continue;
    try {
      if (b.type === 'TEXT' && !b.hasMissingFont) await Promise.all(b.getStyledTextSegments(['fontName']).map(s => figma.loadFontAsync(s.fontName)));
      b.componentPropertyReferences = { ...b.componentPropertyReferences, ...add };
    } catch { /* same reason as above */ }
  }
}
