/**
 * Prepares the kit's button for the shop: its colors, its font, centered text, and a small and a large one next to it.
 * It looks at the file every time and only does what is still open, so running it twice changes nothing.
 */

import { sameValue } from '../core/color';
import { sizeTokens, summary, type Package, type PackageChange, type PackageSize } from '../core/package';
import type { Value } from '../core/types';
import { retired } from '../core/status';
import { loadFamily, type Skip, type Step } from './apply';
import { guard } from './mains';
import { reasonOf } from './pace';
import { loadFonts, settingsOf, type Local } from './sources';
import type { VariableStore } from './variables';

/** One thing that is not right yet. The same list says what is open and does the work. */
interface Fix { variant: ComponentNode; what: string; from: Value; to: Value; run: () => void | Promise<void> }
interface Var { variable: Variable; value: Value }
type Vars = Map<string, Var>;
/** One line of the list. `set` is null when the component has to be made first; `changes` is then what will differ from the normal one. */
export interface PackageStep { title: string; name: string; set: ComponentSetNode | null; size: PackageSize | null; fixes: Fix[]; changes: PackageChange[] }
/** `stop` says why nothing can be done. */
export interface PackageState { steps: PackageStep[]; vars: Vars; stop: string }

type Pause = () => Promise<boolean>;
const stopped = (stop: string): PackageState => ({ steps: [], vars: new Map(), stop });

const boundTo = (node: SceneNode, field: string): string | undefined => {
  const b = (node.boundVariables as Record<string, VariableAlias | VariableAlias[] | undefined> | undefined)?.[field];
  return (Array.isArray(b) ? b[0] : b)?.id;
};

/** The layers of a variant that may be written to. Inside an icon only those the main component already sets itself, so there is never a new override. */
function layersOf(variant: ComponentNode): { node: SceneNode; own: boolean }[] {
  const out: { node: SceneNode; own: boolean }[] = [{ node: variant, own: true }];
  const walk = (parent: ChildrenMixin, set: ReadonlySet<string> | null) => {
    for (const node of parent.children) {
      const inside = set ?? (node.type === 'INSTANCE' ? new Set(node.overrides.map(o => o.id)) : null);
      out.push({ node, own: !inside || inside.has(node.id) });
      if ('children' in node) walk(node, inside);
    }
  };
  walk(variant, null);
  return out;
}

/** The colors that still come from the library instead of from this file. */
async function colorFixes(variant: ComponentNode, colors: ReadonlySet<string>, vars: Vars, nameOf: (id: string) => Promise<string>): Promise<Fix[]> {
  const out: Fix[] = [];
  for (const { node, own } of layersOf(variant)) for (const field of ['fills', 'strokes'] as const) {
    const paints = field in node ? (node as GeometryMixin)[field] : [];
    if (!Array.isArray(paints)) continue;
    for (const [i, p] of (paints as Paint[]).entries()) {
      const id = p.type === 'SOLID' ? p.boundVariables?.color?.id : undefined;
      if (p.type !== 'SOLID' || !id) continue;
      const name = await nameOf(id);
      if (!colors.has(name)) continue;
      const { variable, value } = vars.get(name)!;
      if (variable.id === id) continue;
      out.push({ variant, what: name, from: { ...p.color, a: p.opacity ?? 1 }, to: value, run() {
        if (!own) throw new Error('This color comes from the icon itself; change it in the icon component');
        const now = [...(node as GeometryMixin)[field] as Paint[]], old = now[i] as SolidPaint;
        now[i] = { ...figma.variables.setBoundVariableForPaint(old, 'color', variable), opacity: old.opacity ?? 1 };
        (node as GeometryMixin)[field] = now;
      } });
    }
  }
  return out;
}

const SIDE: Record<string, string> = { MIN: 'left', MAX: 'right', SPACE_BETWEEN: 'spread' };

/** What every size of the button needs: text in the middle, as in PrimeNG, and the font of this file. */
function textFixes(variant: ComponentNode, font: Var): Fix[] {
  const out: Fix[] = [], { variable, value } = font;
  if (variant.primaryAxisAlignItems !== 'CENTER') out.push({ variant, what: 'Position of the text', from: SIDE[variant.primaryAxisAlignItems], to: 'center', run() { variant.primaryAxisAlignItems = 'CENTER'; } });
  // Only the button's own text: an icon can be text in an icon font.
  for (const node of variant.children) {
    if (node.type !== 'TEXT' || boundTo(node, 'fontFamily') === variable.id) continue;
    out.push({ variant, what: 'Font', from: node.getStyledTextSegments(['fontName'])[0].fontName.family, to: value, async run() {
      await loadFonts(node);
      await loadFamily(value as string);
      node.setBoundVariable('fontFamily', variable);
    } });
  }
  return out;
}

/** The sizes that are not those of the wanted variables yet. */
function sizeFixes(variant: ComponentNode, token: string, vars: Vars): Fix[] {
  const names = sizeTokens(token), out: Fix[] = [];
  const need = (node: SceneNode, what: string, fields: string[], name: string, before: () => void | Promise<void> = () => {}) => {
    const { variable, value } = vars.get(name)!;
    if (fields.every(f => boundTo(node, f) === variable.id)) return;
    out.push({ variant, what, from: (node as any)[fields[0]], to: value, async run() {
      await before();
      for (const f of fields) node.setBoundVariable(f as VariableBindableNodeField, variable);
    } });
  };
  const alone = Object.entries(settingsOf(variant)).some(([k, v]) => k.trim().toLowerCase() === 'icon only' && /^true$/i.test(v));
  need(variant, 'Space above and below', ['paddingTop', 'paddingBottom'], names.y);
  if (!alone) need(variant, 'Space at the sides', ['paddingLeft', 'paddingRight'], names.x);
  for (const { node, own } of layersOf(variant)) {
    // Text inside an icon keeps its own size, unless this button already sets it with a variable.
    if (node.type === 'TEXT' && own && (node.parent === variant || boundTo(node, 'fontSize'))) need(node, 'Text size', ['fontSize'], names.font, () => loadFonts(node));
  }
  if (alone) {
    need(variant, 'Only an icon: width', ['width'], names.width, () => { variant.layoutSizingHorizontal = 'FIXED'; });
    need(variant, 'Only an icon: height', ['height'], names.width, () => { variant.layoutSizingVertical = 'FIXED'; });
  }
  return out;
}

const variantsIn = (set: ComponentSetNode) => set.children as ComponentNode[];
const pageOf = (n: BaseNode): PageNode => { let p = n; while (p.type !== 'PAGE') p = p.parent!; return p; };

/** Names of variables, each looked up once. */
function names() {
  const known = new Map<string, string>();
  return async (id: string) => {
    if (!known.has(id)) known.set(id, (await figma.variables.getVariableByIdAsync(id))?.name ?? '');
    return known.get(id)!;
  };
}

/** Everything that is still open in one component. Null when cancelled. */
async function openIn(set: ComponentSetNode, size: PackageSize | null, pack: Package, vars: Vars, pause: Pause): Promise<Fix[] | null> {
  const out: Fix[] = [], colors = new Set(pack.colors), nameOf = names();
  for (const v of variantsIn(set)) {
    out.push(...await colorFixes(v, colors, vars, nameOf), ...textFixes(v, vars.get(pack.font)!), ...(size ? sizeFixes(v, size.token, vars) : []));
    if (await pause()) return null;
  }
  return out;
}

/** Looks at the file and lists what is open. Changes nothing. Null when cancelled. */
export async function readPackage(pack: Package, locals: Local[], store: VariableStore, pause: Pause): Promise<PackageState | null> {
  const named = (name: string) => locals.filter(l => l.node.name.trim().toLowerCase() === name && !retired(l.node));
  const all = [pack.base, ...pack.sizes.map(s => s.name)].map(name => ({ name, hits: named(name) }));
  const twice = all.find(a => a.hits.length > 1);
  if (twice) return stopped(`There are ${twice.hits.length} components called "${twice.name}". Keep one, and rename or archive the other.`);
  const [base, ...sizes] = all.map(a => a.hits[0]?.node ?? null);
  if (!base) return stopped(`"${pack.base}" is not in this file. Bring it in from the PrimeNG kit first.`);
  const flat = [base, ...sizes].find(n => n && n.type !== 'COMPONENT_SET');
  if (flat) return stopped(`"${flat.name}" has no variants, so it is not the button of the kit.`);
  const away = sizes.find(n => n && pageOf(n) !== pageOf(base));
  if (away) return stopped(`"${away.name}" is on page "${pageOf(away).name}". Move it to page "${pageOf(base).name}", next to "${pack.base}".`);

  const vars: Vars = new Map(), missing: string[] = [];
  for (const name of [pack.font, ...pack.colors, ...pack.sizes.flatMap(s => Object.values(sizeTokens(s.token)))]) {
    const own = store.infos.filter(v => !v.remote && v.name === name);
    if (own.some(v => !sameValue(undefined, v.value, own[0].value))) return stopped(`This file has two variables called "${name}" with different values. Keep one.`);
    if (own.length) vars.set(name, { variable: store.get(own[0].id)!, value: own[0].value }); else missing.push(name);
  }
  if (missing.length) return stopped(`This file has no variable called ${missing.slice(0, 3).map(n => `"${n}"`).join(', ')}${missing.length > 3 ? ` and ${missing.length - 3} more` : ''}. Bring in the variables of the PrimeNG kit first.`);

  const steps: PackageStep[] = [];
  for (const [i, size] of [null, ...pack.sizes].entries()) {
    const set = [base, ...sizes][i] as ComponentSetNode | null;
    const open = await openIn(set ?? base as ComponentSetNode, size, pack, vars, pause);
    if (!open) return null;
    // Without a component of its own these are only a preview; the ones of the copy are read after it is made.
    steps.push({ title: size?.title ?? 'Colors and text', name: size?.name ?? pack.base, set, size, fixes: set ? open : [], changes: summary(open) });
  }
  return { steps, vars, stop: '' };
}

/** What was done per component, by name. */
export interface PackageResult { made: string[]; changes: Record<string, PackageChange[]>; done: number; skipped: Skip[]; stopped: boolean }

/** How many values a run will change. A component that is still to be made is copied from the normal one, so what is corrected there comes along. */
export function valuesToChange(state: PackageState, mains: ReadonlySet<string>): number {
  const count = (list: PackageChange[]) => list.reduce((n, c) => n + c.count, 0);
  const [base] = state.steps, open = (s: PackageStep) => (mains.has(s.set!.id) ? s.fixes.length : 0);
  return state.steps.reduce((n, s) => n + (s.set ? open(s) : count(s.changes) - open(base)), 0);
}

/** Does what is open. A component that was there already changes only when a person ticked it. */
export async function runPackage(pack: Package, state: PackageState, mains: ReadonlySet<string>, handled: Step): Promise<PackageResult> {
  const r: PackageResult = { made: [], changes: {}, done: 0, skipped: [], stopped: false }, ok = new Set(mains);
  const base = state.steps[0].set!;
  for (const step of state.steps) {
    let set = step.set, fixes: Fix[] | null = step.fixes;
    if (!set) {
      set = base.clone();
      set.name = step.name;
      ok.add(set.id);
      const page = pageOf(base), right = Math.max(...page.children.filter(n => n.id !== set!.id).map(n => n.x + n.width));
      page.appendChild(set);
      set.x = right + 40;
      set.y = base.y;
      r.made.push(step.name);
      fixes = await openIn(set, step.size, pack, state.vars, () => handled(0));
    } else if (fixes.length && !ok.has(set.id)) {
      r.skipped.push({ nodeId: set.id, nodeName: set.name, reason: 'In a main component you did not tick' });
      continue;
    }
    if (!fixes) { r.stopped = true; break; }
    const did: Fix[] = [];
    for (const f of fixes) {
      try {
        guard(f.variant, false, ok);
        await f.run();
        did.push(f);
      } catch (e) { r.skipped.push({ nodeId: f.variant.id, nodeName: f.variant.name, reason: reasonOf(e) }); }
      if (await handled(1)) { r.stopped = true; break; }
    }
    r.done += did.length;
    r.changes[step.name] = summary(did);
    if (r.stopped) break;
  }
  return r;
}
