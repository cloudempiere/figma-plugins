/** Finds components that are not in this file, and swaps them without losing text, settings, icon or size. */

import { pairTexts, pickVariant, sameName, settingName, type Origin, type Settings } from '../core/sources';
import type { Skip, Step } from './apply';
import { homeFrame } from './home';
import { guard, onPage, spotOf } from './mains';
import { pacer, reasonOf } from './pace';
import { isLocked } from './scan';
import { keepSettings } from './settings';

/** A component, or the set it is a variant of. */
export type Owner = ComponentNode | ComponentSetNode;
/** One place where a component from outside is used. */
export interface SourceUse { nodeId: string; nodeName: string; nested: boolean; locked: boolean }
/** One component from outside, with every place it is used. */
export interface SourceGroup {
  key: string; name: string; origin: Origin;
  /** The component outside this file. Null when Figma no longer knows it, and for detached instances. */
  owner: Owner | null;
  /** The variants in use. */
  mains: Map<string, ComponentNode>;
  uses: SourceUse[];
}
/** A component of this file and the name of its page. */
export interface Local { node: Owner; page: string }
/** A search that can go on with the next page. */
export interface Found { groups: Map<string, SourceGroup>; seen: Set<string> }
/** The start of a search. */
export const nothingFound = (): Found => ({ groups: new Map(), seen: new Set() });

const BATCH = 100;
/** Larger sets, such as icons, only get the variants that are used. */
const WHOLE_SET = 100;
/** The set of a variant, or the component itself. */
export const ownerOf = (c: ComponentNode): Owner => (c.parent?.type === 'COMPONENT_SET' ? c.parent : c);

/** True for a layer inside an instance. */
export const isNested = (node: SceneNode) => {
  for (let n: any = node.parent; n && n.type !== 'PAGE'; n = n.parent) if (n.type === 'INSTANCE') return true;
  return false;
};

interface From { key: string; name: string; origin: Origin; owner: Owner | null; main?: ComponentNode }

/** Where a layer comes from, or null when its component is in this file. */
async function sourceOf(node: SceneNode): Promise<From | null> {
  if (node.type === 'FRAME') {
    const d = node.detachedInfo;
    return d ? { key: `detached|${d.type === 'local' ? d.componentId : d.componentKey}`, name: node.name, origin: 'detached', owner: null } : null;
  }
  if (node.type !== 'INSTANCE') return null;
  const main = await node.getMainComponentAsync();
  if (!main) return { key: `missing|${node.name}`, name: node.name, origin: 'missing', owner: null };
  if (!main.remote && onPage(main)) return null;
  const owner = ownerOf(main);
  return { key: main.remote ? owner.key : owner.id, name: owner.name, origin: main.remote ? 'library' : 'deleted', owner, main };
}

/** Pass the same `found` again to add another page. Resolves to true when it was cancelled. */
export async function findSources(roots: readonly SceneNode[], found: Found, progress: (uses: number) => void, cancelled: () => boolean): Promise<boolean> {
  const rest = pacer(() => progress(found.seen.size));
  for (const root of roots) {
    if (root.removed) continue;
    const all: SceneNode[] = [root, ...('findAllWithCriteria' in root ? root.findAllWithCriteria({ types: ['INSTANCE', 'FRAME'] }) : [])];
    for (let i = 0; i < all.length; i += BATCH) {
      const batch = all.slice(i, i + BATCH).filter(n => !n.removed);
      const from = await Promise.all(batch.map(sourceOf));
      for (const [k, node] of batch.entries()) {
        const f = from[k];
        if (!f || node.removed || found.seen.has(node.id)) continue;
        found.seen.add(node.id);
        let g = found.groups.get(f.key);
        if (!g) found.groups.set(f.key, (g = { key: f.key, name: f.name, origin: f.origin, owner: f.owner, mains: new Map(), uses: [] }));
        if (f.main) g.mains.set(f.main.id, f.main);
        g.uses.push({ nodeId: node.id, nodeName: node.name, nested: isNested(node), locked: isLocked(node) });
      }
      await rest();
      if (cancelled()) return true;
    }
  }
  return false;
}

/** Every component that lives in this file. A set counts as one. Null when cancelled. */
export async function localComponents(progress: (page: number, pages: number) => void, cancelled: () => boolean): Promise<Local[] | null> {
  const out: Local[] = [];
  const pages = figma.root.children;
  for (const [i, page] of pages.entries()) {
    progress(i + 1, pages.length);
    await page.loadAsync();
    for (const node of page.findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] }))
      if (node.parent?.type !== 'COMPONENT_SET') out.push({ node, page: page.name });
    if (cancelled()) return null;
  }
  return out;
}

// ---- Choosing the component in this file

/** The settings of a variant, such as { Size: "Large" }. */
export function settingsOf(c: ComponentNode): Settings {
  // Figma throws when a set has two equal variants.
  try { return c.variantProperties ?? {}; } catch { return {}; }
}
/** All variants, the default one first. */
export function variantsOf(owner: Owner): ComponentNode[] {
  if (owner.type === 'COMPONENT') return [owner];
  const all = owner.children.filter((c): c is ComponentNode => c.type === 'COMPONENT');
  let first: ComponentNode | undefined;
  try { first = owner.defaultVariant; } catch { /* same reason as above */ }
  return first ? [first, ...all.filter(c => c.id !== first!.id)] : all;
}
/** The variant that keeps most settings of the old one, and what would be lost. */
export function variantFor(main: ComponentNode | null, owner: Owner): { component: ComponentNode; lost: string[] } {
  const variants = variantsOf(owner);
  if (!main) return { component: variants[0], lost: [] };
  const usual = variantsOf(ownerOf(main))[0];
  const { index, lost } = pickVariant(settingsOf(main), usual ? settingsOf(usual) : {}, variants.map(settingsOf));
  return { component: variants[index], lost };
}
const lostIn = (g: SourceGroup, owner: Owner) => [...new Set([...g.mains.values()].flatMap(m => variantFor(m, owner).lost))];

const SPACE = 'token_bridge', KEY = 'copies', HOME = 'Components from libraries';
type Known = { home?: string; ids: Record<string, string> };
/** Which copies the plugin made earlier. Damaged notes count as none. */
function known(): Known {
  try { return { ids: {}, ...JSON.parse(figma.root.getSharedPluginData(SPACE, KEY) || '{}') }; } catch { return { ids: {} }; }
}

/** One suggestion: the copy made earlier, or a component with the same name that keeps every setting in use. */
export function suggestLocal(g: SourceGroup, locals: Local[]): { to: string; note: string } {
  const copy = known().ids[g.key];
  const made = locals.find(l => l.node.id === copy || g.key === `detached|${l.node.id}` || (l.node.type === 'COMPONENT_SET' && l.node.children.some(c => g.key === `detached|${c.id}`)));
  if (made && !lostIn(g, made.node).length) return { to: made.node.id, note: '' };
  const named = locals.filter(l => sameName(l.node.name, g.name));
  const fit = named.filter(l => !lostIn(g, l.node).length);
  const shared = (l: Local) => {
    const own = new Set([...g.mains.values()].flatMap(m => Object.keys(settingsOf(m)).map(settingName)));
    return Object.keys(settingsOf(variantsOf(l.node)[0])).filter(k => own.has(settingName(k))).length;
  };
  const best = fit.sort((a, b) => shared(b) - shared(a))[0];
  if (best) return { to: best.node.id, note: fit.length > 1 ? `${fit.length} components in this file have this name` : '' };
  return { to: '', note: named.length ? `"${named[0].node.name}" in this file has no ${lostIn(g, named[0].node).slice(0, 3).join(', ')}` : '' };
}

// ---- Creating the component in this file

/** A copy of one component. When Figma refuses to copy it, it is rebuilt from an instance. */
function copyOne(main: ComponentNode): ComponentNode {
  let copy: ComponentNode | null = null;
  try {
    copy = main.clone();
    if (copy.type === 'COMPONENT' && !copy.remote) return copy;
  } catch { /* rebuilt below */ }
  copy?.remove();
  const frame = main.createInstance().detachInstance();
  try {
    const made = figma.createComponentFromNode(frame);
    made.name = main.name;
    made.description = main.description;
    return made;
  } catch (e) { if (!frame.removed) frame.remove(); throw e; }
}

/** Copies a set with all its variants, or only the used ones when it is very large. */
function copySet(set: ComponentSetNode, used: ComponentNode[], home: FrameNode): ComponentSetNode {
  if (set.children.length <= WHOLE_SET) {
    let copy: ComponentSetNode | null = null;
    try {
      // Copying the whole set also keeps its text and on/off settings.
      copy = set.clone();
      if (copy.type === 'COMPONENT_SET' && !copy.remote) { home.appendChild(copy); return copy; }
    } catch { /* made from its variants below */ }
    if (copy && !copy.removed) copy.remove();
  }
  const from = set.children.length <= WHOLE_SET ? set.children.filter((c): c is ComponentNode => c.type === 'COMPONENT') : used;
  const parts: ComponentNode[] = [];
  try {
    for (const c of from) {
      const part = copyOne(c);
      parts.push(part);
      // Figma only combines parts that are already on the same page as the set.
      home.appendChild(part);
    }
    const made = figma.combineAsVariants(parts, home);
    made.name = set.name;
    made.description = set.description;
    made.layoutMode = 'HORIZONTAL';
    made.layoutWrap = 'WRAP';
    made.itemSpacing = made.counterAxisSpacing = 24;
    made.paddingLeft = made.paddingRight = made.paddingTop = made.paddingBottom = 24;
    made.resize(Math.max(600, ...parts.map(p => p.width + 48)), made.height);
    made.primaryAxisSizingMode = 'FIXED';
    made.counterAxisSizingMode = 'AUTO';
    return made;
  } catch (e) { for (const p of parts) if (!p.removed) p.remove(); throw e; }
}

/** Brings a component into this file, with its settings. */
async function createLocal(g: SourceGroup): Promise<Owner> {
  const made = await makeLocal(g);
  // Every copied variant next to the one it came from.
  const from = g.owner && variantsOf(g.owner), pairs: [ComponentNode, ComponentNode][] = [];
  if (from) for (const to of variantsOf(made)) {
    const same = made.type === 'COMPONENT' ? from[0] : from.find(v => v.name === to.name);
    if (same) pairs.push([same, to]);
  }
  if (g.owner) await keepSettings(g.owner, made, pairs);
  return made;
}

/** Uses the copy made earlier when there is one, else makes it. */
async function makeLocal(g: SourceGroup): Promise<Owner> {
  const k = known();
  const old = k.ids[g.key] ? await figma.getNodeByIdAsync(k.ids[g.key]) : null;
  if (old && !old.removed && onPage(old)) {
    if (old.type === 'COMPONENT') return old;
    if (old.type === 'COMPONENT_SET') {
      // Made earlier with fewer variants: add only what is missing.
      for (const main of g.mains.values()) if (variantFor(main, old).lost.length) old.appendChild(copyOne(main));
      return old;
    }
  }
  const home = await homeFrame(k.home, HOME, 1200);
  k.home = home.id;
  let made: Owner;
  if (g.owner?.type === 'COMPONENT_SET') made = copySet(g.owner, [...g.mains.values()], home);
  else {
    if (g.owner) made = copyOne(g.owner);
    else {
      // Nothing left to copy from, so the first use becomes the component.
      const use = g.uses.find(u => !u.nested);
      const node = use && await figma.getNodeByIdAsync(use.nodeId);
      if (!node || node.removed || (node.type !== 'INSTANCE' && node.type !== 'FRAME')) throw new Error('No layer to make the component from');
      const copy = node.clone();
      let frame: FrameNode | null = null;
      try {
        frame = copy.type === 'INSTANCE' ? copy.detachInstance() : copy;
        made = figma.createComponentFromNode(frame);
      } catch (e) { for (const n of [copy, frame]) if (n && !n.removed) n.remove(); throw e; }
      made.name = g.name;
    }
    home.appendChild(made);
  }
  k.ids[g.key] = made.id;
  figma.root.setSharedPluginData(SPACE, KEY, JSON.stringify(k));
  return made;
}

// ---- Replacing, without losing content

type Box = InstanceNode | FrameNode;
/** The texts that show. Hidden ones cannot be lost. */
function textsOf(node: Box): TextNode[] {
  const shown = (t: SceneNode) => { for (let n: any = t; n && n.id !== node.id; n = n.parent) if (n.visible === false) return false; return true; };
  return node.findAllWithCriteria({ types: ['TEXT'] }).filter(shown);
}
const readTexts = (node: Box) => textsOf(node).map(t => ({ name: t.name, text: t.characters }));

/** Figma refuses to change a text before its fonts are loaded. */
export async function loadFonts(t: TextNode) {
  if (t.hasMissingFont) throw new Error('Its font is not installed');
  await Promise.all(t.getStyledTextSegments(['fontName']).map(s => figma.loadFontAsync(s.fontName)));
}
const short = (s: string) => (s.length > 30 ? `${s.slice(0, 30)}…` : s);

/** Puts the old texts back and stops when one has no place, or when a new text would appear. */
async function restoreTexts(node: Box, before: { name: string; text: string }[]) {
  const { pairs, lost, extra } = pairTexts(before, textsOf(node));
  if (lost.length) throw new Error(`Text would be lost: "${short(lost[0])}"`);
  if (extra.length) throw new Error(`A text would appear: "${short(extra[0].characters)}"`);
  for (const [text, t] of pairs) if (t.characters !== text) { await loadFonts(t); t.characters = text; }
}

/** Figma refuses to read the settings of a copy when its component set has errors, such as two equal variants. */
function propsOf(n: InstanceNode): ComponentProperties {
  try { return n.componentProperties; } catch { throw new Error('Its component set has errors in Figma; repair the set first'); }
}

/** The setting of our Button that says which icon; "icon" itself switches it on. */
export const ICON_NAME = 'icon name';
/** What switches an icon on, and the setting that says which icon: first our Button, then the button of the kit. */
const SLOTS = [['icon', ICON_NAME], ['show left icon', 'left icon'], ['show right icon', 'right icon'], ['icon only', 'icon']] as const;
const slotIn = (show: Record<string, boolean>) => SLOTS.find(([on]) => show[on]);
type Sizing = 'FIXED' | 'HUG' | 'FILL';
interface Before { icon?: ComponentNode; texts: { name: string; text: string }[]; props: ComponentProperties; width: number; height: number; across: Sizing; down: Sizing }
const readBefore = (n: Box): Before => ({
  texts: readTexts(n), props: n.type === 'INSTANCE' ? propsOf(n) : {}, width: n.width, height: n.height, across: n.layoutSizingHorizontal, down: n.layoutSizingVertical,
});

/** Finds the same icon in this file for one that comes from a library. */
export type OwnIcon = (icon: ComponentNode) => ComponentNode | null;
const DRAWN = ['VECTOR', 'BOOLEAN_OPERATION', 'ELLIPSE', 'RECTANGLE', 'POLYGON', 'STAR', 'LINE'] as const;
/** The one icon that shows in this layer: a copy without text. Null when its icon was hidden by hand, so that nothing but text shows. */
async function iconIn(node: InstanceNode, own: OwnIcon): Promise<ComponentNode | null> {
  const shown = (n: any) => { for (let p = n; p && p.id !== node.id; p = p.parent) if (p.visible === false) return false; return true; };
  const icons = node.findAllWithCriteria({ types: ['INSTANCE'] }).filter(n => !n.findAllWithCriteria({ types: ['TEXT'] }).length), all = icons.filter(shown);
  if (icons.length && !all.length && !node.findAllWithCriteria({ types: [...DRAWN] }).some(shown)) return null;
  const top = all.filter(n => !all.some(o => { for (let p: BaseNode | null = n.parent; p && p.id !== node.id; p = p.parent) if (p.id === o.id) return true; return false; }));
  if (top.length !== 1) throw new Error(top.length ? 'Has more than one icon' : 'Its icon was not found');
  const main = await top[0].getMainComponentAsync();
  const mine = main?.remote ? own(main) : main;
  if (!mine) throw new Error('Its icon is from another file, and the "Icon" of this file does not have it');
  return mine;
}

/** Figma does not allow every size on every layer, so what it refuses stays as the component has it. */
function restoreSize(node: Box, b: Before) {
  const attempt = (f: () => void) => { try { f(); } catch { /* see above */ } };
  const w = b.across === 'FIXED' ? b.width : node.width, h = b.down === 'FIXED' ? b.height : node.height;
  if (w !== node.width || h !== node.height) attempt(() => node.resize(w, h));
  if (b.across === 'FILL' && node.layoutSizingHorizontal !== 'FILL') attempt(() => { node.layoutSizingHorizontal = 'FILL'; });
  if (b.down === 'FILL' && node.layoutSizingVertical !== 'FILL') attempt(() => { node.layoutSizingVertical = 'FILL'; });
}

/** The settings a component starts with, such as { 'Show icon#1:2': true }. */
function usualProps(main: ComponentNode | null): Record<string, unknown> {
  // Figma throws when a set has two equal variants.
  try { return Object.fromEntries(Object.entries(ownerOf(main!).componentPropertyDefinitions).map(([k, d]) => [k, d.defaultValue])); } catch { return {}; }
}

/** An icon set often has the same drawing in several sizes: the one closest to the text. */
function iconFor(icon: ComponentNode, px: number): ComponentNode {
  if (icon.parent?.type !== 'COMPONENT_SET') return icon;
  const rest = (c: ComponentNode) => c.name.split(',').map(x => x.trim()).filter(x => !/^size\s*=/i.test(x)).sort().join();
  return (icon.parent.children as ComponentNode[]).filter(c => c.type === 'COMPONENT' && rest(c) === rest(icon))
    .reduce((best, c) => (Math.abs(c.width - px) < Math.abs(best.width - px) ? c : best), icon);
}

const PADDING = ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing'] as const;
/** Our Button keeps its own spacing: Figma carries over what was changed by hand on the old one. */
async function ownSpacing(node: InstanceNode, to: ComponentNode) {
  for (const f of PADDING) if (node[f] !== to[f]) {
    const v = to.boundVariables?.[f];
    const own = v && await figma.variables.getVariableByIdAsync(v.id);
    if (own) node.setBoundVariable(f, own); else node[f] = to[f];
  }
}

/**
 * In PrimeNG an icon takes the color and size of the text. A swapped icon brings its own, and Figma has no setting for that,
 * so this is the one place where a layer inside an instance is changed. Approved by the user, 27 Dec 2026.
 */
function iconLikeText(node: InstanceNode) {
  const icon = node.children.find(n => n.name === 'icon'), label = node.children.find(n => n.name === 'label');
  if (icon?.type !== 'INSTANCE' || label?.type !== 'TEXT' || typeof label.fills === 'symbol') return;
  const px = label.fontSize;
  if (typeof px === 'number' && Math.abs(icon.width - px) > 0.5) try { icon.resize(px, px); } catch { /* Figma may refuse this inside an instance; the closest size is in place already. */ }
  for (const s of icon.findAllWithCriteria({ types: [...DRAWN] })) {
    const drawn = (v: unknown) => Array.isArray(v) && v.some(p => p.visible !== false);
    if (drawn(s.fills)) s.fills = label.fills;
    if (drawn(s.strokes)) s.strokes = label.fills;
  }
}

/** Swaps and puts everything back that belongs to the design. Throws when something has no place. */
async function exchange(node: InstanceNode, to: ComponentNode, b: Before, usual: Record<string, unknown>, show: Record<string, boolean>) {
  node.swapComponent(to);
  const now = Object.entries(propsOf(node));
  const change: Record<string, string | boolean> = {};
  for (const [name, old] of Object.entries(b.props)) {
    if (old.type === 'VARIANT') continue;
    const mine = now.find(([n, p]) => p.type === old.type && settingName(n) === settingName(name));
    // Texts are checked on their own below.
    // A layer that is off stays off when the new part does not show it either.
    const off = old.value === false && show[settingName(name)] === false;
    if (!mine && !off && old.type !== 'TEXT' && name in usual && usual[name] !== old.value) throw new Error(`The setting "${settingName(name)}" would be lost`);
    if (mine && mine[1].value !== old.value) change[mine[0]] = old.value;
  }
  for (const [name, p] of now) if (p.type === 'BOOLEAN' && !(name in change) && settingName(name) in show && p.value !== show[settingName(name)]) change[name] = show[settingName(name)];
  const slot = slotIn(show);
  if (b.icon && slot) {
    const own = (type: string, name: string) => now.find(([n, p]) => p.type === type && settingName(n) === name)?.[0];
    const on = own('BOOLEAN', slot[0]), which = own('INSTANCE_SWAP', slot[1]);
    // "Icon only" is a variant, so there is nothing to switch on.
    if ((!on && slot[0] !== 'icon only') || !which) throw new Error('Its icon would be lost: the new button has no setting for it');
    // As large as the text, or as the sample icon when there is no text.
    const [label] = to.findAllWithCriteria({ types: ['TEXT'] }), [sample] = to.findAllWithCriteria({ types: ['INSTANCE'] });
    const px = label && typeof label.fontSize === 'number' ? label.fontSize : (sample ?? b.icon).width;
    Object.assign(change, { ...(on ? { [on]: true } : {}), [which]: iconFor(b.icon, px).id });
  }
  if (Object.keys(change).length) {
    for (const t of textsOf(node)) await loadFonts(t);
    node.setProperties(change);
  }
  // Only the list for our own Button says something about "icon".
  if ('icon' in show) await ownSpacing(node, to);
  if (b.icon && 'icon' in show) iconLikeText(node);
  await restoreTexts(node, b.texts);
  restoreSize(node, b);
}

/** A button that is ours already: icon and spacing as our Button has them. Nothing is swapped and no text is touched. */
export async function tidy(node: InstanceNode, to: ComponentNode) {
  const icon = node.children.find(n => n.name === 'icon'), label = node.children.find(n => n.name === 'label');
  if (icon?.type === 'INSTANCE' && icon.visible && label?.type === 'TEXT') {
    const main = await icon.getMainComponentAsync(), which = Object.keys(propsOf(node)).find(n => settingName(n) === ICON_NAME);
    const best = main && !main.remote && typeof label.fontSize === 'number' ? iconFor(main, label.fontSize) : main;
    if (which && best && best.id !== main!.id) { await loadFonts(label); node.setProperties({ [which]: best.id }); }
    iconLikeText(node);
  }
  await ownSpacing(node, to);
}

/** Swaps to the variant that fits best, and refuses when a setting would be lost. */
async function swapOne(node: InstanceNode, owner: Owner) {
  const main = await node.getMainComponentAsync();
  const { component, lost } = variantFor(main, owner);
  if (lost.length) throw new Error(`"${owner.name}" has no ${lost.join(', ')}`);
  await swapTo(node, main, component);
}

/** All that decides whether a swap loses something: two buttons with the same answer need one trial. */
const kindOf = (node: InstanceNode, main: ComponentNode | null, to: ComponentNode, show: Record<string, boolean>, b: Before) => JSON.stringify([
  main?.id, to.id, show, b.icon?.id, b.texts, textsOf(node).map(t => t.hasMissingFont), Object.entries(b.props).map(([n, p]) => [n, p.type, p.value]),
]);

/** With `listed` the translation list chose the new part: it says which layers to show. Texts stay exactly as typed. */
export async function swapTo(node: InstanceNode, main: ComponentNode | null, to: ComponentNode, show: Record<string, boolean> = {}, own: OwnIcon = () => null, tried = new Set<string>()): Promise<void> {
  const before = readBefore(node), usual = usualProps(main);
  const slot = slotIn(show);
  if (slot) {
    const icon = await iconIn(node, own);
    if (icon) before.icon = icon;
    // Without a text too it would be an empty button.
    else if (slot[0] === 'icon only' || !before.texts.length) throw new Error('Its icon was not found');
    else show = { ...show, [slot[0]]: false };
  }
  // First on a copy: when something would be lost, the design itself was never touched.
  // In a long run the same kind of button is tried once: `tried` remembers which went well.
  const kind = kindOf(node, main, to, show, before);
  if (!tried.has(kind)) {
    const trial = node.clone();
    try { await exchange(trial, to, before, usual, show); } finally { trial.remove(); }
    tried.add(kind);
  }
  try { await exchange(node, to, before, usual, show); } catch (e) { if (main) node.swapComponent(main); throw e; }
}

const LOOK = ['visible', 'opacity', 'fills', 'strokes', 'strokeWeight', 'effects', 'cornerRadius', 'fontSize', 'fontName', 'layoutMode', 'itemSpacing', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'];
const lookOf = (n: any) => JSON.stringify(LOOK.map(k => (typeof n[k] === 'symbol' ? 'mixed' : n[k])));

/** The size of a text depends on its words, which may differ. */
const samePlace = (a: any, b: any) => (a.type === 'TEXT' ? ['x', 'y'] : ['x', 'y', 'width', 'height']).every(k => Math.abs(a[k] - b[k]) < 0.5);

/** Same layers with the same look, so connecting again changes nothing but what the component changes later. */
async function sameBuild(a: any, b: any, top = true): Promise<boolean> {
  if (!top && (a.type !== b.type || (a.type !== 'TEXT' && a.name !== b.name) || a.reactions?.length)) return false;
  if (lookOf(top ? { ...pick(a), visible: true, opacity: 1 } : a) !== lookOf(top ? { ...pick(b), visible: true, opacity: 1 } : b)) return false;
  if (a.type === 'INSTANCE' && (await a.getMainComponentAsync())?.id !== (await b.getMainComponentAsync())?.id) return false;
  const [x, y] = [a.children ?? [], b.children ?? []];
  if (x.length !== y.length) return false;
  // Only here does a person place the layers: auto layout does it by itself, and another size moves them along.
  const placed = a.layoutMode === 'NONE' && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
  for (let i = 0; i < x.length; i++) {
    if (Math.abs((x[i].rotation ?? 0) - (y[i].rotation ?? 0)) > 0.1 || (placed && !samePlace(x[i], y[i]))) return false;
    if (!(await sameBuild(x[i], y[i], false))) return false;
  }
  return true;
}
const pick = (n: any) => Object.fromEntries(LOOK.map(k => [k, n[k]]));

/** Puts an instance in the place of a detached one, but only when both look the same. */
async function reconnect(frame: FrameNode, owner: Owner) {
  let to: ComponentNode | null = null;
  for (const c of variantsOf(owner)) if (await sameBuild(frame, c)) { to = c; break; }
  if (!to) throw new Error(`Looks different from "${owner.name}"; connect it by hand`);
  const parent = frame.parent as (BaseNode & ChildrenMixin) | null;
  if (!parent) throw new Error('Layer no longer exists');
  const before = readBefore(frame);
  const node = to.createInstance();
  try {
    parent.insertChild(parent.children.indexOf(frame), node);
    node.name = frame.name;
    if ('layoutMode' in parent && parent.layoutMode !== 'NONE') {
      node.layoutPositioning = frame.layoutPositioning;
      node.layoutAlign = frame.layoutAlign;
      node.layoutGrow = frame.layoutGrow;
    }
    await restoreTexts(node, before.texts);
    restoreSize(node, before);
    node.constraints = frame.constraints;
    node.relativeTransform = frame.relativeTransform;
    node.visible = frame.visible;
    node.opacity = frame.opacity;
    if (frame.reactions.length) await node.setReactionsAsync([...frame.reactions]);
  } catch (e) { node.remove(); throw e; }
  frame.remove();
  return node;
}

/** What a person sees: colors, lines, corners and text styles. Links to variables do not count, only the result. */
export function seen(root: Box): string {
  const paints = (v: unknown) => (Array.isArray(v) ? (v as Paint[]).filter(p => p.visible !== false).map(p => [p.type, p.opacity ?? 1, p.type === 'SOLID' ? [p.color.r, p.color.g, p.color.b].map(c => Math.round(c * 255)) : 0]) : 'mixed');
  const known = (v: unknown) => (typeof v === 'symbol' ? 'mixed' : v ?? null);
  const out: unknown[] = [];
  const visit = (n: any) => {
    const strokes = paints(n.strokes ?? []);
    const look = [paints(n.fills ?? []), strokes, strokes.length ? known(n.strokeWeight) : 0, (n.effects ?? []).filter((e: Effect) => e.visible !== false).length];
    // Wrappers without any look of their own may differ between two components.
    if (n === root) out.push(look, known(n.cornerRadius), n.opacity ?? 1);
    else if (n.type === 'TEXT') out.push(look, known(n.fontSize), known(n.fontName));
    else if (look.some(x => (Array.isArray(x) ? x.length : x))) out.push(look, known(n.cornerRadius));
    for (const c of n.children ?? []) if (c.visible !== false) visit(c);
  };
  visit(root);
  return JSON.stringify(out);
}

/** What a person chose for one component. */
export interface SourcePick { group: SourceGroup; to: string | null }
/** What happened. `resized` and `restyled` are the ones a person should look at. */
export interface Replaced { done: number; created: string[]; followed: number; resized: string[]; restyled: string[]; skipped: Skip[]; stopped: boolean }

/** `to` is a component in this file, or null to create it. One found inside an instance is replaced in the main component, if that was ticked. */
export async function replaceSources(picks: SourcePick[], mains: ReadonlySet<string>, step: Step): Promise<Replaced> {
  const out: Replaced = { done: 0, created: [], followed: 0, resized: [], restyled: [], skipped: [], stopped: false };
  const owners = new Map<string, Owner | Error>();
  for (const { group, to } of picks) {
    try {
      // The copy this plugin made earlier may still miss something, so it goes the same way as a new one.
      const node = to === null || to === known().ids[group.key] ? await createLocal(group) : await figma.getNodeByIdAsync(to);
      if (!node || node.removed || (node.type !== 'COMPONENT' && node.type !== 'COMPONENT_SET')) throw new Error('The chosen component no longer exists');
      owners.set(group.key, node);
      if (to === null) out.created.push(node.id);
    } catch (e) { owners.set(group.key, new Error(reasonOf(e))); }
    if (await step(0)) return { ...out, stopped: true };
  }
  for (const nested of [false, true]) for (const { group } of picks) {
    const owner = owners.get(group.key)!;
    for (const u of group.uses.filter(x => x.nested === nested)) {
      try {
        if (owner instanceof Error) throw owner;
        let node = await figma.getNodeByIdAsync(u.nodeId) as SceneNode | null;
        if (nested && node && !node.removed) node = (await spotOf(node, true)).node;
        const now = node && !node.removed ? await sourceOf(node) : null;
        if (now?.key !== group.key) {
          if (!nested) throw new Error('Changed since the search');
          out.followed++;
        } else if (isLocked(node)) throw new Error('Layer is locked');
        else {
          guard(node!, true, mains);
          const { width, height } = node as Box, look = seen(node as Box);
          let result = node as Box;
          if (node!.type === 'FRAME') {
            result = await reconnect(node as FrameNode, owner);
          } else await swapOne(node as InstanceNode, owner);
          if (Math.abs(result.width - width) > 1 || Math.abs(result.height - height) > 1) out.resized.push(result.id);
          if (seen(result) !== look) out.restyled.push(result.id);
          out.done++;
        }
      } catch (e) { out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason: reasonOf(e) }); }
      if (await step(1)) return { ...out, stopped: true };
    }
  }
  return out;
}
