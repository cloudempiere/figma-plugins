/** Draws the PrimeNG Button in Figma from the shop theme, or updates the one made earlier. */

import { FONT, buttonSpecs, DESCRIPTION, ICON_POS, STATES, tokenOf, type ButtonSpec } from '../core/button';
import { BUTTON_FIXED as FIXED } from '../core/button-data';
import { fromHex, sameValue } from '../core/color';
import { cssVar } from '../core/standard';
import type { Value } from '../core/types';
import type { Step } from './apply';
import { lucideComponent } from './icons';
import { ICON_NAME } from './sources';
import { plain } from './variables';

const SPACE = 'token_bridge', KEY = 'button', PAGE = 'PrimeNG components', COLLECTION = 'Components';
const SCOPES: Record<string, VariableScope[]> = {
  fill: ['FRAME_FILL'], stroke: ['STROKE_COLOR'], text: ['TEXT_FILL', 'SHAPE_FILL'], space: ['GAP'], size: ['FONT_SIZE'], radius: ['CORNER_RADIUS'],
};

/** The value of a variable, followed through the variables it points at. */
async function valueOf(v: Variable): Promise<Value | undefined> {
  let raw = Object.values(v.valuesByMode)[0];
  for (let i = 0; i < 10 && typeof raw === 'object' && 'type' in raw; i++) {
    const next: Variable | null = await figma.variables.getVariableByIdAsync((raw as VariableAlias).id);
    if (!next) return undefined;
    raw = Object.values(next.valuesByMode)[0];
  }
  return plain(raw);
}

/** Makes the button's variables, or brings them up to date. They carry PrimeNG's token names. */
async function variablesFor(specs: ButtonSpec[]): Promise<Map<string, Variable>> {
  const local = await figma.variables.getLocalVariablesAsync();
  const home = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => c.name === COLLECTION) ?? figma.variables.createVariableCollection(COLLECTION);
  const byName = new Map(local.filter(v => v.variableCollectionId === home.id).map(v => [v.name, v]));
  const shared = new Map(local.filter(v => v.variableCollectionId !== home.id).map(v => [v.name.replace(/\//g, '-'), v]));
  const names = new Set(['button/gap', 'button/border/radius']);
  for (const s of specs) for (const n of [s.background, s.border, s.color, s.ring, s.paddingX, s.paddingY, s.fontSize]) if (n) names.add(n);
  const out = new Map<string, Variable>();
  for (const name of names) {
    const t = tokenOf(name);
    const type = typeof t.value === 'number' ? 'FLOAT' : 'COLOR';
    const value = typeof t.value === 'number' ? t.value : fromHex(t.value!);
    const old = byName.get(name);
    if (old && old.resolvedType !== type) throw new Error(`The variable "${name}" exists with another type`);
    const v = old ?? figma.variables.createVariable(name, home, type);
    // Point at the file's own variable when it means the same and has the same value.
    const to = t.ref ? shared.get(t.ref) : undefined;
    const same = to?.resolvedType === type && sameValue(undefined, (await valueOf(to)) ?? '', value);
    for (const m of home.modes) v.setValueForMode(m.modeId, same ? figma.variables.createVariableAlias(to!) : value);
    v.scopes = SCOPES[t.kind];
    v.setVariableCodeSyntax('WEB', cssVar(name));
    out.set(name, v);
  }
  return out;
}

/** Carries the real color too: when a layer already has this variable, Figma shows the paint's own color. */
function paintOf(name: string, v: Variable): SolidPaint {
  const { r, g, b } = fromHex(tokenOf(name).value as string);
  return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r, g, b } }, 'color', v);
}

/** Gives a variant its look. Used for new ones and for an update, so both always end up the same. */
function style(comp: ComponentNode, s: ButtonSpec, vars: Map<string, Variable>, font: FontName, icon: ComponentNode): void {
  const v = (name: string) => vars.get(name)!;
  const paint = (name: string) => paintOf(name, v(name));
  comp.layoutMode = 'HORIZONTAL';
  comp.primaryAxisSizingMode = comp.counterAxisSizingMode = 'AUTO';
  comp.primaryAxisAlignItems = comp.counterAxisAlignItems = 'CENTER';
  // The browser adds the border to the size, so Figma has to as well.
  comp.strokesIncludedInLayout = true;
  comp.strokeWeight = 1;
  comp.strokeAlign = 'INSIDE';
  comp.clipsContent = false;
  comp.fills = s.background ? [paint(s.background)] : [];
  // Without a visible border the browser still keeps 1 px for it.
  comp.strokes = s.border ? [paint(s.border)] : [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0 }];
  for (const f of ['paddingLeft', 'paddingRight'] as const) comp.setBoundVariable(f, v(s.paddingX));
  for (const f of ['paddingTop', 'paddingBottom'] as const) comp.setBoundVariable(f, v(s.paddingY));
  comp.setBoundVariable('itemSpacing', v('button/gap'));
  for (const f of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as const) comp.setBoundVariable(f, v('button/border/radius'));
  comp.opacity = s.state === 'disabled' ? FIXED.disabledOpacity : 1;

  let mark = comp.children.find(n => n.name === 'icon') as InstanceNode | undefined;
  if (!mark) { mark = icon.createInstance(); mark.name = 'icon'; comp.appendChild(mark); mark.visible = false; }
  const px = tokenOf(s.fontSize).value as number;
  mark.resize(px, px);
  const shape = mark.findAllWithCriteria({ types: ['VECTOR'] })[0];
  if (shape) shape.fills = [paint(s.color)];

  let label = comp.children.find(n => n.name === 'label') as TextNode | undefined;
  if (!label) { label = figma.createText(); label.name = 'label'; label.fontName = font; label.characters = 'Button'; comp.appendChild(label); }
  label.fontName = font;
  label.textAutoResize = 'WIDTH_AND_HEIGHT';
  label.lineHeight = { unit: 'PERCENT', value: FONT.lineHeight };
  label.setBoundVariable('fontSize', v(s.fontSize));
  label.fills = [paint(s.color)];

  if (s.iconPos === 'right' && comp.children.indexOf(mark) < comp.children.indexOf(label)) comp.appendChild(mark);

  if (s.state === 'focus') {
    const out = FIXED.ringOffset + FIXED.ringWidth;
    let ring = comp.children.find(n => n.name === 'focus ring') as RectangleNode | undefined;
    if (!ring) { ring = figma.createRectangle(); ring.name = 'focus ring'; comp.appendChild(ring); }
    ring.layoutPositioning = 'ABSOLUTE';
    ring.fills = [];
    ring.strokes = [paint(s.ring)];
    ring.strokeWeight = FIXED.ringWidth;
    ring.strokeAlign = 'INSIDE';
    ring.cornerRadius = (tokenOf('button/border/radius').value as number) + out;
    ring.x = ring.y = -out;
    ring.resize(comp.width + out * 2, comp.height + out * 2);
    ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  }
}

/** The shop's button font. Its style is written in two ways, depending on where the font was installed. */
async function loadFont(): Promise<FontName> {
  const all = (await figma.listAvailableFontsAsync()).map(f => f.fontName).filter(f => f.family === FONT.family);
  const font = all.find(f => FONT.styles.includes(f.style));
  if (!font) throw new Error(`The font ${FONT.family} SemiBold is not available here`);
  await figma.loadFontAsync(font);
  return font;
}

/** The Button this plugin made earlier, or null when it is gone. */
export async function knownSet(): Promise<ComponentSetNode | null> {
  const id = figma.root.getSharedPluginData(SPACE, KEY);
  const n = id ? await figma.getNodeByIdAsync(id) : null;
  if (n?.type !== 'COMPONENT_SET' || n.removed) return null;
  let p: BaseNode | null = n;
  while (p && p.type !== 'PAGE') p = p.parent;
  if (!p) return null;
  await (p as PageNode).loadAsync();
  return n;
}

/** Decides whether the panel says Build or Update. */
export const buttonExists = async () => !!(await knownSet());

/** The page for the kit: the one from last time, a new one, or this one when the plan allows no more pages. */
async function kitPage(): Promise<{ page: PageNode; isNew: boolean }> {
  const old = figma.root.children.find(p => p.name === PAGE);
  if (old) { await old.loadAsync(); return { page: old, isNew: false }; }
  try {
    const page = figma.createPage();
    page.name = PAGE;
    return { page, isNew: true };
  } catch { return { page: figma.currentPage, isNew: false }; }
}

/** Puts the variants in a grid. */
function place(set: ComponentSetNode): void {
  // One row per severity, variant and size; one column per state, first with the icon on the left, then on the right.
  const rows = new Map<string, ComponentNode[]>();
  for (const c of set.children as ComponentNode[]) {
    const row = c.name.replace(/, state=.*/, '');
    rows.set(row, [...(rows.get(row) ?? []), c]);
  }
  const columns = ICON_POS.flatMap(p => STATES.map(s => `state=${s}, iconPos=${p}`));
  const wide = Math.max(...set.children.map(c => c.width)) + 32;
  let y = 32;
  for (const list of rows.values()) {
    for (const c of list) { c.x = 32 + columns.findIndex(s => c.name.endsWith(s)) * wide; c.y = y; }
    y += Math.max(...list.map(c => c.height)) + 24;
  }
  set.resizeWithoutConstraints(32 + columns.length * wide, y + 8);
}

/** Adds the settings PrimeNG has (label, icon) and connects them to the layers. */
function connect(set: ComponentSetNode, usual: ComponentNode): void {
  const has = (name: string) => Object.keys(set.componentPropertyDefinitions).find(k => k.replace(/#.*$/, '') === name);
  const label = has('label') ?? set.addComponentProperty('label', 'TEXT', 'Button');
  const icon = has('icon') ?? set.addComponentProperty('icon', 'BOOLEAN', false);
  const which = has(ICON_NAME) ?? set.addComponentProperty(ICON_NAME, 'INSTANCE_SWAP', usual.id);
  for (const c of set.children as ComponentNode[]) for (const n of c.children) {
    if (n.name === 'label') n.componentPropertyReferences = { characters: label };
    if (n.name === 'icon') n.componentPropertyReferences = { visible: icon, mainComponent: which };
  }
}

/** What was made. After Cancel, `stopped` is true and what was updated stays. */
export interface Built { set: ComponentSetNode; made: number; updated: number; stopped: boolean }

/** Makes or updates the variants. Null when a first build was cancelled: then nothing is left behind. */
export async function buildButton(severities: string[], variants: string[], step: Step): Promise<Built | null> {
  const specs = buttonSpecs(severities, variants);
  if (!specs.length) throw new Error('Choose at least one severity and one variant');
  const font = await loadFont();
  const icon = await lucideComponent('check');
  const old = await knownSet();
  const vars = await variablesFor(specs);
  const fresh: ComponentNode[] = [];
  // Built before iconPos existed: the same variants get the new word, so everything that uses them stays connected.
  for (const c of old?.children ?? []) if (!/, iconPos=/.test(c.name)) c.name += ', iconPos=left';
  let updated = 0, stopped = false;
  let made: PageNode | undefined;
  try {
    for (const s of specs) {
      const c = old?.children.find(n => n.name === s.name) as ComponentNode | undefined;
      if (c) { style(c, s, vars, font, icon); updated++; } else {
        const comp = figma.createComponent();
        fresh.push(comp);
        comp.name = s.name;
        style(comp, s, vars, font, icon);
      }
      if (await step(1)) { stopped = true; break; }
    }
    // Half a button set is of no use to anyone.
    if (stopped && !old) { for (const c of fresh) c.remove(); return null; }
    let set = old;
    if (set) for (const c of fresh) set.appendChild(c);
    else {
      const { page, isNew } = await kitPage();
      if (isNew) made = page;
      const right = Math.max(0, ...page.children.filter(n => !fresh.includes(n as ComponentNode)).map(n => n.x + n.width));
      // Figma combines only what is on the target page already.
      for (const c of fresh) page.appendChild(c);
      set = figma.combineAsVariants(fresh, page);
      set.name = 'Button';
      set.x = right + 200;
      set.y = 0;
      figma.root.setSharedPluginData(SPACE, KEY, set.id);
    }
    // Light mode only: a new page is dark in Figma's dark theme, which hides outlined and text buttons.
    set.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    set.description = DESCRIPTION;
    set.documentationLinks = [{ uri: 'https://primeng.org/button' }];
    connect(set, icon);
    place(set);
    return { set, made: fresh.length, updated, stopped };
  } catch (e) {
    for (const c of fresh) if (!c.removed && c.parent?.type !== 'COMPONENT_SET') c.remove();
    if (made && !made.children.length) made.remove();
    throw e;
  }
}
