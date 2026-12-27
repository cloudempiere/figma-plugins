/** Reads the values of layers: colors, spacing, corners and fonts. Changes nothing. */

import { isColor } from '../core/color';
import { hintsOf } from '../core/match';
import type { Kind, Notice, Usage, Value } from '../core/types';
import { pacer } from './pace';

/** What to read: hidden layers, values that are linked already, and the layers inside. */
export interface ScanOptions { hidden: boolean; linked: boolean; deep: boolean }
/** Everything read, and the ids of the layers seen. */
export interface ScanResult { usages: Usage[]; notices: Notice[]; layers: number; ids: Set<string>; cancelled: boolean }

const PADDING = ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'] as const;
const CORNERS = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as const;
/** What is read of a text. It can have several styles, so it is read in pieces. */
export const SEGMENT_FIELDS = [
  'fontName', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'fills', 'textStyleId', 'fillStyleId', 'boundVariables',
] as const;
const FRAME_LIKE = ['FRAME', 'COMPONENT', 'INSTANCE', 'SECTION', 'COMPONENT_SET'];

/** The pieces of a text with one style each. */
export const segmentsOf = (node: TextNode, start?: number, end?: number) =>
  start === undefined ? node.getStyledTextSegments([...SEGMENT_FIELDS]) : node.getStyledTextSegments([...SEGMENT_FIELDS], start, end);

/** False for a paint nobody can see: switched off, or fully see-through. Those are not loose colors. */
export const seenPaint = (p: { visible?: boolean; opacity?: number }) => p.visible !== false && p.opacity !== 0;
/** A paint's color, with its opacity as transparency. */
export const paintValue = (p: SolidPaint): Value => ({ r: p.color.r, g: p.color.g, b: p.color.b, a: p.opacity ?? 1 });

/** True when the layer or anything around it is locked. */
export function isLocked(node: BaseNode | null): boolean {
  for (let n: any = node; n && n.type !== 'PAGE'; n = n.parent) if (n.locked) return true;
  return false;
}

/** What a layer takes from its parents. Handed down during a scan, so no layer has to climb the tree. */
export interface Place { locked: boolean; inInstance: boolean; names: string[] }
const TOP: Place = { locked: false, inInstance: false, names: [] };

const within = (node: SceneNode, parent: Place): Place => ({
  locked: parent.locked || node.locked,
  inInstance: parent.inInstance || node.type === 'INSTANCE',
  // The layer's own name and its two nearest parents: enough to tell a field from a card.
  names: [node.name, ...parent.names.slice(0, 2)],
});

/** The same, worked out by climbing. Only for a layer that was not reached from its parent. */
export function placeOf(node: SceneNode): Place {
  const path: SceneNode[] = [];
  for (let n: any = node; n && n.type !== 'PAGE' && n.type !== 'DOCUMENT'; n = n.parent) path.push(n);
  return path.reduceRight((place, n) => within(n, place), TOP);
}

/** Adds the values of one layer to the lists, and says what cannot be linked. */
export function readNode(node: SceneNode, opt: ScanOptions, usages: Usage[], notices: Notice[], place: Place = placeOf(node)): void {
  // A component set's dashed frame is Figma's own decoration.
  if (node.type === 'COMPONENT_SET') return;
  const n = node as any;
  const base = {
    nodeId: node.id, nodeName: place.names[0] ?? '', hints: hintsOf(place.names.join(' | ')),
    locked: place.locked, inInstance: place.inInstance, missingFont: node.type === 'TEXT' && node.hasMissingFont,
  };
  const reasons = new Set<string>();
  const add = (kind: Kind, scope: string, field: string, value: Value, linked: string | undefined, extra: Partial<Usage> = {}) => {
    if (linked && !opt.linked) return;
    if (value === 0 && !opt.linked) return;
    usages.push({ ...base, kind, scope, field, value, ...(linked ? { linked } : {}), ...extra });
  };
  const paints = (list: unknown, styleId: unknown, kind: Kind, scope: string, field: string, extra: Partial<Usage> = {}) => {
    if (!Array.isArray(list)) return;
    if (styleId && !opt.linked) return;
    (list as Paint[]).forEach((p, paintIndex) => {
      if (!seenPaint(p)) return;
      if (p.type === 'SOLID') add(kind, scope, field, paintValue(p), styleId ? 'style' : p.boundVariables?.color?.id, { paintIndex, ...extra });
      else if (p.type.startsWith('GRADIENT') && !(p as GradientPaint).gradientStops.every(s => s.boundVariables?.color))
        reasons.add('Gradient with unlinked colors: link its stops by hand');
    });
  };
  // Each read of a Figma property builds a new object, so read this one once.
  const links = n.boundVariables;
  const bound = (field: string): string | undefined => links?.[field]?.id;

  if (node.type === 'TEXT') {
    if (node.hasMissingFont) reasons.add('Uses a font that is not available here, so its text cannot be changed');
    for (const s of segmentsOf(node)) {
      const range = { start: s.start, end: s.end, weight: s.characters.length };
      const b = (s.boundVariables ?? {}) as Record<string, VariableAlias | undefined>;
      const link = (f: string) => (s.textStyleId ? 'style' : b[f]?.id);
      add('font-family', 'FONT_FAMILY', 'fontFamily', s.fontName.family, link('fontFamily'), range);
      add('font-size', 'FONT_SIZE', 'fontSize', s.fontSize, link('fontSize'), range);
      add('font-weight', 'FONT_WEIGHT', 'fontWeight', s.fontWeight, link('fontWeight') ?? link('fontStyle'), range);
      for (const [kind, scope, field, v] of [
        ['line-height', 'LINE_HEIGHT', 'lineHeight', s.lineHeight],
        ['letter-spacing', 'LETTER_SPACING', 'letterSpacing', s.letterSpacing],
      ] as const) {
        if (v.unit === 'PIXELS') add(kind, scope, field, v.value, link(field), range);
        else if (v.unit === 'PERCENT' && v.value !== 0 && !link(field))
          reasons.add(`${kind === 'line-height' ? 'Line height' : 'Letter spacing'} is ${Math.round(v.value * 100) / 100}%; variables hold pixels, so set it in a text style or in px`);
      }
      paints(s.fills, s.fillStyleId, 'text-color', 'TEXT_FILL', 'fills', range);
    }
  } else if ('fills' in n) {
    paints(n.fills, n.fillStyleId, 'fill', FRAME_LIKE.includes(node.type) ? 'FRAME_FILL' : 'SHAPE_FILL', 'fills');
  }
  if ('strokes' in n) paints(n.strokes, n.strokeStyleId, 'stroke', 'STROKE_COLOR', 'strokes');

  if (n.layoutMode && n.layoutMode !== 'NONE') {
    for (const f of PADDING) add('padding', 'GAP', f, n[f], bound(f));
    if (n.layoutMode === 'GRID') {
      for (const f of ['gridRowGap', 'gridColumnGap']) add('gap', 'GAP', f, n[f], bound(f));
    } else {
      // "Auto" spacing is worked out by Figma, so there is no value to link.
      if (n.primaryAxisAlignItems !== 'SPACE_BETWEEN') add('gap', 'GAP', 'itemSpacing', n.itemSpacing, bound('itemSpacing'));
      if (n.layoutWrap === 'WRAP' && typeof n.counterAxisSpacing === 'number' && n.counterAxisAlignContent !== 'SPACE_BETWEEN')
        add('gap', 'GAP', 'counterAxisSpacing', n.counterAxisSpacing, bound('counterAxisSpacing'));
    }
  }
  if ('topLeftRadius' in n) for (const f of CORNERS) add('radius', 'CORNER_RADIUS', f, n[f], bound(f));
  else if (typeof n.cornerRadius === 'number') add('radius', 'CORNER_RADIUS', 'cornerRadius', n.cornerRadius, bound('cornerRadius'));

  for (const message of reasons) notices.push({ nodeId: base.nodeId, nodeName: base.nodeName, message });
}

/** Reads layers and everything in them, in short slices. */
export async function scan(
  roots: readonly SceneNode[], opt: ScanOptions, progress: (layers: number) => void, cancelled: () => boolean,
): Promise<ScanResult> {
  const out: ScanResult = { usages: [], notices: [], layers: 0, ids: new Set(), cancelled: false };
  const above = (n: SceneNode): Place => (n.parent && n.parent.type !== 'PAGE' && n.parent.type !== 'DOCUMENT' ? placeOf(n.parent as SceneNode) : TOP);
  const stack = roots.map(node => ({ node, parent: above(node) })).reverse();
  const rest = pacer(() => progress(out.layers));
  while (stack.length) {
    if (cancelled()) return { ...out, cancelled: true };
    const { node, parent } = stack.pop()!;
    // The panel stays usable during a pause, so a layer can be deleted before its turn.
    if (node.removed || out.ids.has(node.id) || (!opt.hidden && !node.visible)) continue;
    out.ids.add(node.id);
    const place = within(node, parent);
    readNode(node, opt, out.usages, out.notices, place);
    out.layers++;
    // The shapes inside a boolean group are not painted; only the group is.
    if (opt.deep && 'children' in node && node.type !== 'BOOLEAN_OPERATION') {
      // Read once: Figma builds the whole list again on every access.
      const children = node.children;
      for (let i = children.length - 1; i >= 0; i--) stack.push({ node: children[i], parent: place });
    }
    await rest();
  }
  return out;
}

/** Everything a layer holds now, to compare usages from an earlier scan with. */
export function valuesOf(node: SceneNode): Usage[] {
  const now: Usage[] = [];
  readNode(node, { hidden: true, linked: true, deep: false }, now, [], TOP);
  return now;
}

/** The value a usage points at right now, or undefined when the layer no longer has it. */
export function currentValue(now: Usage[], u: Usage): Value | undefined {
  const hits = now.filter(x => x.field === u.field && x.paintIndex === u.paintIndex
    && (u.start === undefined || (x.start! < u.end! && x.end! > u.start)));
  if (!hits.length) return undefined;
  const key = (v: Value) => (isColor(v) ? JSON.stringify(v) : v);
  return hits.every(h => key(h.value) === key(hits[0].value)) ? hits[0].value : undefined;
}
