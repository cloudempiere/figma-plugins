/** Finds shadows and links them to shared styles with the values of the shop. */

import { NO_SHADOW, shadowCss, shadowNamed, styleName, type ShadowLayer } from '../core/shadows';
import type { Skip, Step } from './apply';
import { guard, spotOf } from './mains';
import { pacer, reasonOf } from './pace';
import { placeOf } from './scan';

/** One layer with a shadow. */
export interface ShadowUse { nodeId: string; nodeName: string; instance: boolean; locked: boolean }
/** Layers with the same shadow. */
export interface ShadowGroup { css: string; layers: ShadowLayer[]; style: string; uses: ShadowUse[] }

const TYPES = ['FRAME', 'COMPONENT', 'INSTANCE', 'GROUP', 'RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR', 'VECTOR', 'LINE', 'BOOLEAN_OPERATION', 'TEXT'] as const;
const shown = (node: BlendMixin) => (node.effects ?? []).filter(e => e.visible !== false);
const isShadow = (e: Effect): e is DropShadowEffect | InnerShadowEffect => e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW';

const layersOf = (effects: readonly Effect[]): ShadowLayer[] => effects.filter(isShadow).map(e => ({
  inner: e.type === 'INNER_SHADOW', x: e.offset.x, y: e.offset.y, blur: e.radius, spread: e.spread ?? 0, r: e.color.r, g: e.color.g, b: e.color.b, a: e.color.a,
}));

const toEffects = (layers: ShadowLayer[]): Effect[] => layers.map(s => ({
  type: 'DROP_SHADOW', visible: true, blendMode: 'NORMAL', offset: { x: s.x, y: s.y }, radius: s.blur, spread: s.spread, color: { r: s.r, g: s.g, b: s.b, a: s.a },
}));

const isOurs = (name: string, css: string) => {
  const own = /^shadow\/(.+)$/.exec(name);
  const shop = own && shadowNamed(own[1]);
  return !!shop && shadowCss(shop.layers) === css;
};

/** Finds shadows that are not one of the shop's styles yet. */
export async function findShadows(roots: readonly SceneNode[], progress: (found: number) => void, cancelled: () => boolean): Promise<{ groups: ShadowGroup[]; cancelled: boolean }> {
  const groups = new Map<string, ShadowGroup>();
  const styles = new Map<string, string>();
  const seen = new Set<string>();
  const rest = pacer(() => progress(seen.size));
  const done = (stopped: boolean) => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length), cancelled: stopped });
  for (const root of roots) {
    if (root.removed) continue;
    const nodes: SceneNode[] = [root, ...('findAllWithCriteria' in root ? root.findAllWithCriteria({ types: [...TYPES] }) : [])];
    for (const node of nodes) {
      await rest();
      if (cancelled()) return done(true);
      if (node.removed || seen.has(node.id) || !('effects' in node)) continue;
      const layers = layersOf(shown(node));
      if (!layers.length) continue;
      seen.add(node.id);
      const id = node.effectStyleId || '';
      if (id && !styles.has(id)) styles.set(id, (await figma.getStyleByIdAsync(id).catch(() => null))?.name ?? 'a style');
      const css = shadowCss(layers), style = styles.get(id) ?? '';
      if (isOurs(style, css)) continue;
      const key = `${css}|${style}`;
      let g = groups.get(key);
      if (!g) groups.set(key, (g = { css, layers, style, uses: [] }));
      const place = placeOf(node);
      g.uses.push({ nodeId: node.id, nodeName: node.name, instance: place.inInstance, locked: place.locked });
    }
  }
  return done(false);
}

/** The shared style for a shop shadow. Made on first use, then reused. */
async function styleFor(name: string): Promise<string> {
  const shop = shadowNamed(name);
  if (!shop) throw new Error(`"${name}" is not a shop shadow`);
  const old = (await figma.getLocalEffectStylesAsync()).find(s => s.name === styleName(name));
  if (old) {
    if (shadowCss(layersOf(old.effects)) !== shadowCss(shop.layers)) throw new Error(`The style "${old.name}" exists with other values`);
    return old.id;
  }
  const style = figma.createEffectStyle();
  style.name = styleName(name);
  style.effects = toEffects(shop.layers);
  style.description = `Shop code: shadow-${name}`;
  return style.id;
}

/** Plain layers and main components first. A shadow found in an instance is changed in its main component, if that was ticked. */
export async function linkShadows(picks: { group: ShadowGroup; to: string }[], mains: ReadonlySet<string>, step: Step): Promise<{ done: number; followed: number; skipped: Skip[]; stopped: boolean }> {
  const out = { done: 0, followed: 0, skipped: [] as Skip[], stopped: false };
  const ids = new Map<string, string | Error>();
  for (const instance of [false, true]) for (const { group, to } of picks) {
    const uses = group.uses.filter(u => u.instance === instance);
    if (!uses.length) continue;
    if (!ids.has(to)) ids.set(to, to === NO_SHADOW ? '' : await styleFor(to).catch(e => new Error(reasonOf(e))));
    const id = ids.get(to)!;
    for (const u of uses) {
      try {
        if (id instanceof Error) throw id;
        const found = await figma.getNodeByIdAsync(u.nodeId) as SceneNode | null;
        const node = instance && found && !found.removed ? (await spotOf(found, false)).node : found;
        const effects = node && !node.removed && 'effects' in node ? shown(node) : null;
        if (!effects) throw new Error('Layer no longer exists');
        // Its main component may have been changed a moment ago.
        const already = instance && !!id && (node as BlendMixin).effectStyleId === id;
        if (already || shadowCss(layersOf(effects)) !== group.css) {
          if (!instance) throw new Error('Changed since the search');
          out.followed++;
        } else {
          guard(node!, false, mains);
          if (placeOf(node!).locked) throw new Error('Layer is locked');
          // A style replaces every effect, so a blur would be lost.
          if (effects.some(e => !isShadow(e))) throw new Error('Also has a blur or another effect; set it by hand');
          const n = node as SceneNode & BlendMixin;
          await n.setEffectStyleIdAsync(id);
          if (!id) n.effects = [];
          out.done++;
        }
      } catch (e) { out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason: reasonOf(e) }); }
      if (await step(1)) return { ...out, stopped: true };
    }
  }
  return out;
}
