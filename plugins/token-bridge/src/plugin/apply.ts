/** Links values to variables. An exact match may never change the look; when it would, it is undone. */

import { isColor, sameValue } from '../core/color';
import type { Usage, Value } from '../core/types';
import { guard, spotOf } from './mains';
import { reasonOf } from './pace';
import { currentValue, isLocked, segmentsOf, valuesOf } from './scan';
import { plain } from './variables';

/** A layer that was not changed, and why. */
export interface Skip { nodeId: string; nodeName: string; reason: string }
/** `mains` are the main components a person ticked. */
export interface ApplyOptions { exact: boolean; mains: ReadonlySet<string> }
/** Called after each layer with the number of values handled. Resolves to true to stop. */
export type Step = (values: number) => Promise<boolean>;
/** What happened. `followed` counts values in instances that changed with their main component. */
export interface Applied { done: number; skipped: Skip[]; touched: SceneNode[]; followed: number; stopped: boolean }

const solid = (v: Value): Value => (isColor(v) ? { ...v, a: 1 } : v);
const loaded = new Map<string, Promise<void>>();

/** Loads a font once. A failed one is tried again next time. */
function loadFont(font: FontName): Promise<void> {
  const key = `${font.family}|${font.style}`;
  let p = loaded.get(key);
  if (!p) {
    p = figma.loadFontAsync(font);
    loaded.set(key, p);
    p.catch(() => loaded.delete(key));
  }
  return p;
}

let fonts: Promise<Font[]> | undefined;
/** Loads every style of a family, because Figma picks the style when a weight or family changes. */
export async function loadFamily(family: string): Promise<void> {
  const list = (await (fonts ??= figma.listAvailableFontsAsync())).filter(f => f.fontName.family === family);
  if (!list.length) throw new Error(`Font "${family}" is not available here`);
  await Promise.all(list.map(f => loadFont(f.fontName)));
}

const LOOK = ['fontName', 'fontSize', 'lineHeight', 'letterSpacing'] as const;
const look = (node: TextNode, u: Usage) => JSON.stringify(node.getStyledTextSegments([...LOOK], u.start, u.end)
  .map(s => [s.start, s.end, s.fontName, s.fontSize, s.lineHeight, s.letterSpacing]));

/** Loads what Figma needs before the text of this layer can change. */
async function loadFonts(node: TextNode, field: string, to: Value, exact: boolean): Promise<void> {
  const used = node.getStyledTextSegments(['fontName']).map(s => s.fontName);
  await Promise.all(used.map(loadFont));
  if (!exact && field === 'fontFamily') await loadFamily(to as string);
  if (!exact && field === 'fontWeight') for (const f of new Set(used.map(x => x.family))) await loadFamily(f);
}

/** Links one piece of text. An exact match that changes the font after all is put back. */
function linkText(node: TextNode, u: Usage, variable: Variable, exact: boolean): void {
  const field = u.field as VariableBindableTextField;
  const before = exact ? node.getStyledTextSegments([...LOOK]) : [];
  const was = exact ? look(node, u) : '';
  node.setRangeBoundVariable(u.start!, u.end!, field, variable);
  if (!exact || look(node, u) === was) return;
  // An "exact" row promised the same look, so put everything back.
  node.setRangeBoundVariable(u.start!, u.end!, field, null);
  for (const s of before) {
    const a = Math.max(s.start, u.start!), b = Math.min(s.end, u.end!);
    if (a >= b) continue;
    node.setRangeFontName(a, b, s.fontName);
    node.setRangeFontSize(a, b, s.fontSize);
    node.setRangeLineHeight(a, b, s.lineHeight);
    node.setRangeLetterSpacing(a, b, s.letterSpacing);
  }
  throw new Error('Linking would have changed the font, so it was undone');
}

/** The same paints, with one of them linked. Figma does not allow changing them in place. */
function linkPaint(paints: readonly Paint[], index: number, variable: Variable): Paint[] {
  return paints.map((p, i) => {
    if (i !== index || p.type !== 'SOLID') return p;
    // Linking must not lose the paint's own opacity.
    return { ...figma.variables.setBoundVariableForPaint(p, 'color', variable), opacity: p.opacity ?? 1 };
  });
}

/** Links one value. Throws with a readable reason when it should not be done. */
function link(node: SceneNode, now: Usage[], u: Usage, variable: Variable, to: Value, exact: boolean): void {
  const value = currentValue(now, u);
  if (value === undefined || !sameValue(u.kind, value, u.value)) throw new Error('Changed since the scan');
  if (exact && !sameValue(u.kind, solid(value), to)) throw new Error('The variable has another value in this layer\'s mode');

  if (u.field === 'fills' && node.type === 'TEXT') {
    for (const s of segmentsOf(node, u.start, u.end))
      node.setRangeFills(Math.max(s.start, u.start!), Math.min(s.end, u.end!), linkPaint(s.fills, u.paintIndex!, variable));
  } else if (u.field === 'fills' || u.field === 'strokes') {
    const n = node as GeometryMixin;
    n[u.field] = linkPaint(n[u.field] as readonly Paint[], u.paintIndex!, variable);
  } else if (node.type === 'TEXT') {
    linkText(node, u, variable, exact);
  } else {
    node.setBoundVariable(u.field as VariableBindableNodeField, variable);
  }
}

/** Links the values of one row in one layer. The layer is checked and read once, not once per value. */
async function linkLayer(node: SceneNode, usages: Usage[], variable: Variable, exact: boolean, skip: (u: Usage, reason: string) => void): Promise<number> {
  if (isLocked(node)) throw new Error('Layer is locked');
  if (node.type === 'TEXT' && node.hasMissingFont) throw new Error('Font is not available here');
  const to = plain(variable.resolveForConsumer(node).value);
  // The values of a row are all of one kind, so for text they share one field.
  if (node.type === 'TEXT' && usages[0].field !== 'fills' && usages[0].field !== 'strokes') {
    await loadFonts(node, usages[0].field, to, exact);
    if (node.removed) throw new Error('Layer no longer exists');
  }
  // Nothing below waits, so the layer cannot change between this read and the link.
  const now = valuesOf(node);
  let done = 0;
  for (const u of usages) {
    try { link(node, now, u, variable, to, exact); done++; } catch (e) { skip(u, reasonOf(e)); }
  }
  return done;
}

const BATCH = 100;

/** The same values in the main component. Empty when it is already linked, for instance by an earlier copy in the list. */
function inMain(source: SceneNode, usages: Usage[], variable: Variable): Usage[] {
  const now = valuesOf(source);
  const hits = new Set<Usage>();
  for (const u of usages) {
    const alike = now.filter(x => x.kind === u.kind && x.field === u.field && x.paintIndex === u.paintIndex);
    const open = alike.filter(x => x.linked === u.linked && sameValue(u.kind, x.value, u.value));
    if (!open.length && !alike.some(x => x.linked === variable.id)) throw new Error('This instance was changed by hand; its main component has another value');
    for (const x of open) if (x.linked !== variable.id) hits.add(x);
  }
  return [...hits];
}

/** Links values in plain layers, and in ticked main components. A value found in an instance is linked in its main component. */
export async function linkAll(usages: Usage[], variable: Variable, opt: ApplyOptions, step: Step = async () => false): Promise<Applied> {
  const out: Applied = { done: 0, skipped: [], touched: [], followed: 0, stopped: false };
  const skip = (u: Usage, reason: string) => { out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason }); };
  const layers = new Map<string, Usage[]>();
  // Plain layers and main components first, so instances have mostly followed by the time they are reached.
  for (const u of [...usages.filter(x => !x.inInstance), ...usages.filter(x => x.inInstance)]) {
    const list = layers.get(u.nodeId);
    if (list) list.push(u); else layers.set(u.nodeId, [u]);
  }
  const all = [...layers];
  for (let i = 0; i < all.length; i += BATCH) {
    const batch = all.slice(i, i + BATCH);
    const nodes = await Promise.all(batch.map(([id]) => figma.getNodeByIdAsync(id))) as (SceneNode | null)[];
    for (const [k, [, list]] of batch.entries()) {
      try {
        let node = nodes[k], todo = list;
        if (!node || node.removed) throw new Error('Layer no longer exists');
        if (list[0].inInstance) {
          node = (await spotOf(node, false)).node;
          guard(node, false, opt.mains);
          todo = inMain(node, list, variable);
          if (!todo.length) out.followed += list.length;
        }
        guard(node, false, opt.mains);
        const done = todo.length ? await linkLayer(node, todo, variable, opt.exact, skip) : 0;
        out.done += done;
        if (done) out.touched.push(node);
      } catch (e) { for (const u of list) skip(u, reasonOf(e)); }
      if (await step(list.length)) return { ...out, stopped: true };
    }
  }
  return out;
}
