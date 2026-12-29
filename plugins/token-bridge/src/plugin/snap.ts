/** Reads a component into plain data, so that two of them can be compared without Figma. */

import type { Snap } from '../core/compare';
import { settingName } from '../core/sources';

const plain = (v: unknown) => (typeof v === 'symbol' ? 'mixed' : v ?? null);
const round = (v: unknown) => (typeof v === 'number' ? Math.round(v * 100) / 100 : plain(v));
const json = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x));
const TEXT = ['fontName', 'fontSize', 'lineHeight', 'letterSpacing', 'textCase', 'textDecoration', 'fills'] as const;

/** Paints as they look. Links to variables are compared apart, and pictures count as content. */
const paints = (v: unknown) => (Array.isArray(v) ? (v as Paint[]).filter(p => p.visible !== false).map(p => {
  const { boundVariables, imageHash, ...rest } = p as any;
  return { ...rest, visible: true, opacity: rest.opacity ?? 1, blendMode: rest.blendMode ?? 'NORMAL' };
}) : plain(v));
const pictures = (v: unknown) => (Array.isArray(v) ? v.filter((p: any) => p.type === 'IMAGE' && p.visible !== false).map((p: any) => p.imageHash).join() : '');
const linksIn = (n: any) => [n.boundVariables ?? {}, ...[n.fills, n.strokes, n.effects].map(l => (Array.isArray(l) ? l.map((p: any) => p.boundVariables ?? {}) : [])), n.fillStyleId, n.strokeStyleId, n.effectStyleId, n.textStyleId].map(x => (typeof x === 'object' ? x : x ? plain(x) : ''));
const SIZING: Record<string, string> = { FIXED: 'fixed', HUG: 'fits its content', FILL: 'fills the space' };

/** The variants of the same set, by name. A hover that leads to one of them is the same in two sets, although the ids differ. */
export const ownVariants = (n: any): ReadonlyMap<string, string> => new Map((n.parent?.type === 'COMPONENT_SET' ? n.parent.children : [n]).map((c: any) => [c.id, `own variant ${c.name}`]));
const clicksOf = (n: any, own: ReadonlyMap<string, string>) => JSON.stringify((n.reactions ?? []).map((r: any) => [r.trigger, r.actions ?? r.action]), (k, v) => (k === 'destinationId' ? own.get(v) ?? v : v));

/** Reads one layer and everything visible in it. Changes nothing. Layers that a setting in `show` switches off count as hidden. */
export async function snap(n: any, parent: any = null, own: ReadonlyMap<string, string> = ownVariants(n), show: Record<string, boolean> = {}): Promise<Snap> {
  const isText = n.type === 'TEXT', isGroup = n.type === 'GROUP';
  const auto = !!n.layoutMode && n.layoutMode !== 'NONE';
  const free = !!parent && (!parent.layoutMode || parent.layoutMode === 'NONE' || n.layoutPositioning === 'ABSOLUTE');
  const sizing = (axis: 'Horizontal' | 'Vertical') => {
    if (isGroup || (isText && (n.textAutoResize === 'WIDTH_AND_HEIGHT' || (n.textAutoResize === 'HEIGHT' && axis === 'Vertical')))) return SIZING.HUG;
    return SIZING[n[`layoutSizing${axis}`]] ?? SIZING.FIXED;
  };
  const strokes = paints(n.strokes ?? []);
  const lined = !Array.isArray(strokes) || strokes.length > 0;
  const effects = (n.effects ?? []).filter((e: Effect) => e.visible !== false).map(({ boundVariables, ...e }: any) => e);
  const look: Record<string, string> = {};
  const set = (k: string, v: unknown, none: unknown) => { const s = json(v); if (s !== json(none)) look[k] = s; };
  if (isText) {
    // The styles in use, not where they start and end: that depends on the sample text.
    const parts = n.getStyledTextSegments([...TEXT]).map((s: any) => ({ ...Object.fromEntries(TEXT.map(k => [k, plain(s[k])])), fills: paints(s.fills ?? n.fills) }));
    look['text style or color'] = [...new Set(parts.map(json))].sort().join();
    set('text alignment', [n.textAlignHorizontal ?? 'LEFT', n.textAlignVertical ?? 'TOP', n.textTruncation ?? 'DISABLED', n.maxLines ?? null], ['LEFT', 'TOP', 'DISABLED', null]);
  } else set('color', paints(n.fills ?? []), []);
  if (lined) set('lines', [strokes, round(n.strokeWeight), n.strokeAlign ?? null, n.dashPattern ?? [], ...['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'].map(k => round(n[k]))], null);
  const radii = ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'].map(k => round(n[k] ?? (typeof n.cornerRadius === 'number' ? n.cornerRadius : 0)));
  set('corners', radii, [0, 0, 0, 0]);
  set('shadow or blur', effects, []);
  set('transparency', [round(n.opacity ?? 1), n.blendMode ?? 'PASS_THROUGH'], [1, 'PASS_THROUGH']);
  set('cropping', [!!n.clipsContent, !!n.isMask], [false, false]);
  set('rotation', round(n.rotation ?? 0), 0);
  // Two icons can have the same size and color, so the drawing itself counts too.
  // Rectangles and frames are left out: there it only repeats the size.
  if (n.type === 'ELLIPSE') set('shape', n.arcData, undefined);
  if (['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON'].includes(n.type)) set('shape', [n.fillGeometry, lined ? n.strokeGeometry : []], [[], []]);

  const space: Snap['space'] = {};
  if (auto) {
    space.direction = String(n.layoutMode).toLowerCase();
    space.wrapping = n.layoutWrap === 'WRAP' ? 'on' : 'off';
    space.alignment = [n.primaryAxisAlignItems, n.counterAxisAlignItems].filter(Boolean).join(' / ').toLowerCase().replace(/_/g, ' ');
    for (const [k, v] of [['gap', n.itemSpacing], ['row gap', n.layoutWrap === 'WRAP' ? n.counterAxisSpacing ?? n.itemSpacing : 0], ['left padding', n.paddingLeft], ['right padding', n.paddingRight], ['top padding', n.paddingTop], ['bottom padding', n.paddingBottom]] as const)
      // "Space between" ignores the gap.
      space[k] = k === 'gap' && n.primaryAxisAlignItems === 'SPACE_BETWEEN' ? 0 : v ?? 0;
    if (n.layoutMode === 'GRID') space.grid = `${n.gridColumnCount} × ${n.gridRowCount}`;
  }
  for (const [k, v] of [['smallest width', n.minWidth], ['largest width', n.maxWidth], ['smallest height', n.minHeight], ['largest height', n.maxHeight]] as const) if (v) space[k] = v;

  let part: Snap['part'] = null;
  if (n.type === 'INSTANCE') {
    const main = await n.getMainComponentAsync();
    const owner = main?.parent?.type === 'COMPONENT_SET' ? main.parent : main;
    const settings: Record<string, string> = {};
    let props: ComponentProperties = {};
    // Figma throws when the set has errors; which component it is can still be compared.
    try { props = n.componentProperties ?? {}; } catch { /* see above */ }
    for (const [k, p] of Object.entries(props)) if (p.type !== 'TEXT') settings[k.replace(/#[^#]*$/, '')] = String(p.value);
    part = { id: main?.id ?? 'missing', family: owner?.id ?? 'missing', name: owner?.name ?? n.name, settings };
  }
  const children: any[] = n.type === 'BOOLEAN_OPERATION' ? [] : n.children ?? [];
  const shown = children.filter(c => c.visible !== false && show[settingName(c.componentPropertyReferences?.visible ?? '')] !== false);
  const kids: Snap[] = [];
  for (const c of shown) kids.push(await snap(c, n, own, show));
  const me: Snap = {
    type: isGroup || n.type === 'COMPONENT' ? 'FRAME' : n.type, name: n.name, wraps: 0,
    // In a group, Figma measures from the frame around the group.
    at: free ? (parent.type === 'GROUP' ? [n.x - parent.x, n.y - parent.y] : [n.x, n.y]) : null,
    width: n.width, height: n.height, across: sizing('Horizontal'), down: sizing('Vertical'), space, look, links: json(linksIn(n)), clicks: clicksOf(n, own),
    text: isText ? n.characters : null, picture: pictures(n.fills), part, hidden: children.length - shown.length, kids,
  };
  // A frame around one layer that adds nothing visible is reported, not treated as a different build.
  const adds = Object.keys(look).length || me.hidden || n.reactions?.length || Object.entries(space).some(([k, v]) => (typeof v === 'number' && k !== 'gap' && k !== 'row gap' ? v !== 0 : /width|height/.test(k)));
  if (parent && n.type === 'FRAME' && auto && kids.length === 1 && me.across === SIZING.HUG && me.down === SIZING.HUG && !adds) return { ...kids[0], at: me.at, wraps: kids[0].wraps + 1 };
  return me;
}
