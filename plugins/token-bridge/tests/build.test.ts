import { beforeEach, expect, it } from 'vitest';
import { buttonSpec, buttonSpecs, SEVERITIES, tokenOf, VARIANTS } from '../src/core/button';
import { buildButton } from '../src/plugin/build';

let nodes: Map<string, any>, vars: any[], cols: any[], saved: Record<string, string>, id = 0, page: any, pages: any[];
const mk = (type: string, p: any = {}): any => {
  const n: any = { id: `b${id++}`, type, name: type, children: [], removed: false, parent: null, x: 0, y: 0, width: 20, height: 20, bound: {}, fills: [], strokes: [],
    absoluteTransform: [[1, 0, 0], [0, 1, 0]],
    appendChild(c: any) { if (c.parent) c.parent.children = c.parent.children.filter((x: any) => x !== c); c.parent = this; this.children.push(c); },
    insertChild(i: number, c: any) { const at = this.children.indexOf(c); this.children.splice(i, 0, c); this.children.splice(at < i ? at : at + 1, 1); },
    remove() { this.removed = true; nodes.delete(this.id); if (this.parent) this.parent.children = this.parent.children.filter((x: any) => x !== this); },
    resize(w: number, h: number) { this.width = w; this.height = h; }, resizeWithoutConstraints(w: number, h: number) { this.width = w; this.height = h; },
    setBoundVariable(f: string, v: any) { this.bound[f] = v.name; }, async loadAsync() {}, findAllWithCriteria() { return this.children.filter((c: any) => c.type === 'VECTOR'); }, ...p };
  nodes.set(n.id, n); return n;
};
beforeEach(() => {
  nodes = new Map(); vars = []; cols = []; page = mk('PAGE'); pages = [page];
  const lucide = mk('COMPONENT', { name: 'icon/check', createInstance: () => { const i = mk('INSTANCE'); i.appendChild(mk('VECTOR')); return i; } });
  page.appendChild(lucide);
  saved = { lucide: JSON.stringify({ ids: { check: lucide.id } }) };
  (globalThis as any).figma = {
    currentPage: page, root: { children: pages, getSharedPluginData: (_: string, k: string) => saved[k] ?? '', setSharedPluginData: (_: string, k: string, v: string) => { saved[k] = v; } },
    getNodeByIdAsync: async (i: string) => nodes.get(i) ?? null, loadFontAsync: async () => {},
    listAvailableFontsAsync: async () => [{ fontName: { family: 'Poppins', style: 'SemiBold' } }],
    createComponent: () => { const c = mk('COMPONENT'); page.appendChild(c); return c; }, createText: () => mk('TEXT'), createRectangle: () => mk('RECTANGLE'), createPage: () => { const p = mk('PAGE'); pages.push(p); p.remove = () => { pages.splice(pages.indexOf(p), 1); }; return p; },
    combineAsVariants: (list: any[], parent: any) => {
      if (list.some(c => c.parent !== parent)) throw new Error('in combineAsVariants: Grouped nodes must be in the same page as the parent');
      const s = mk('COMPONENT_SET', { componentPropertyDefinitions: {}, addComponentProperty(n: string, type: string) { const k = `${n}#1`; this.componentPropertyDefinitions[k] = { type }; return k; } });
      list.forEach(c => s.appendChild(c)); parent.appendChild(s); return s;
    },
    variables: {
      getLocalVariablesAsync: async () => vars, getLocalVariableCollectionsAsync: async () => cols, getVariableByIdAsync: async (i: string) => vars.find(v => v.id === i) ?? null,
      createVariableCollection: (name: string) => { const c = { id: name, name, modes: [{ modeId: 'm' }] }; cols.push(c); return c; },
      createVariable: (name: string, c: any, resolvedType: string) => { const v = { id: `v:${name}`, name, variableCollectionId: c.id, resolvedType, valuesByMode: {} as any, setValueForMode(m: string, x: any) { this.valuesByMode[m] = x; }, setVariableCodeSyntax() {} }; vars.push(v); return v; },
      createVariableAlias: (v: any) => ({ type: 'VARIABLE_ALIAS', id: v.id }), setBoundVariableForPaint: (p: any, _: string, v: any) => ({ ...p, v: v.name }),
    },
  };
});
const go = () => buildButton(['primary', 'danger'], ['filled', 'outlined'], async () => false);

it('has a token for every part of every variant', () => {
  const all = buttonSpecs(SEVERITIES, VARIANTS);
  expect(all.length).toBe(8 * 3 * 3 * 5 * 2);
  for (const s of all) for (const t of [s.background, s.border, s.color, s.ring, s.paddingX, s.paddingY, s.fontSize]) if (t) expect(tokenOf(t).value).not.toBeNull();
  expect(buttonSpec('primary', 'outlined', 'normal', 'normal').background).toBeUndefined();
  expect(buttonSpecs(['nope'], VARIANTS)).toEqual([]);
});
it('builds a set with PrimeNG names, linked to variables', async () => {
  const r = (await go())!;
  expect([r.made, r.set.name, r.set.children.length]).toEqual([120, 'Button', 120]);
  const c = r.set.children.find(n => n.name === 'severity=danger, variant=outlined, size=small, state=hover, iconPos=left') as any;
  expect([c.bound.paddingLeft, c.fills[0].v, c.strokes[0].v]).toEqual(['button/sm/padding/x', 'button/outlined/danger/hover/background', 'button/outlined/danger/border/color']);
  expect(c.children.map((n: any) => [n.name, n.componentPropertyReferences])).toEqual([['icon', { visible: 'icon#1', mainComponent: 'icon name#1' }], ['label', { characters: 'label#1' }]]);
  const right = r.set.children.find(n => n.name === 'severity=danger, variant=outlined, size=small, state=hover, iconPos=right') as any;
  expect(right.children.map((n: any) => n.name)).toEqual(['label', 'icon']);
  expect((r.set.fills as any)[0].color).toEqual({ r: 1, g: 1, b: 1 });
  expect(r.set.description).toMatch(/p-button.*Not the official PrimeNG kit/s);
});
it('gives every paint its real color, not a black placeholder', async () => {
  const check = (r: any) => {
    for (const c of r.set.children) for (const n of [c, ...c.children]) for (const p of [...n.fills, ...n.strokes]) if (p.v) {
      const hex = '#' + [p.color.r, p.color.g, p.color.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
      expect(hex).toBe(tokenOf(p.v).value);
    }
  };
  check(await go());
  check(await go());
});
it('updates the same set, and puts a changed value back', async () => {
  const a = (await go())!, n = vars.length;
  vars.find(v => v.name === 'button/primary/background').valuesByMode.m = 'x';
  const b = (await go())!;
  expect([b.set === a.set, b.made, b.updated, b.set.children.length, vars.length]).toEqual([true, 0, 120, 120, n]);
  expect(vars.find(v => v.name === 'button/primary/background').valuesByMode.m.r).toBeCloseTo(245 / 255);
});
it('adds iconPos to a Button from before, and keeps its variants', async () => {
  const a = (await go())!, set = a.set as any;
  for (const c of [...set.children]) if (c.name.endsWith('iconPos=right')) c.remove(); else c.name = c.name.replace(', iconPos=left', '');
  const ids = set.children.map((c: any) => c.id);
  const b = (await go())!;
  expect([b.set === set, b.updated, b.made, set.children.slice(0, 60).map((c: any) => c.id)]).toEqual([true, 60, 60, ids]);
  expect(new Set(set.children.map((c: any) => c.name)).size).toBe(120);
});
it('points at the variables the file has, only when the value is the same', async () => {
  const own = (name: string, value: any) => vars.push({ id: name, name, variableCollectionId: 'Semantic', resolvedType: 'COLOR', valuesByMode: { x: value } });
  own('brand/500', { r: 245 / 255, g: 130 / 255, b: 32 / 255 });
  own('primary/color', { type: 'VARIABLE_ALIAS', id: 'brand/500' });
  own('primary/hover/color', { r: 0, g: 0, b: 1 });
  await go();
  const of = (n: string) => vars.find(v => v.name === n).valuesByMode.m;
  expect(of('button/primary/background')).toEqual({ type: 'VARIABLE_ALIAS', id: 'primary/color' });
  expect(of('button/primary/hover/background').r).toBeCloseTo(234 / 255);
});
it('leaves nothing behind when cancelled or when the font is missing', async () => {
  const before = page.children.length;
  expect(await buildButton(['primary'], ['filled'], async () => true)).toBeNull();
  expect(page.children.length).toBe(before);
  (figma as any).listAvailableFontsAsync = async () => [];
  await expect(go()).rejects.toThrow(/Poppins/);
});
it('uses the page of an earlier try, and removes its own new page when building fails', async () => {
  const f = figma as any, real = f.combineAsVariants;
  f.combineAsVariants = () => { throw new Error('no'); };
  await expect(go()).rejects.toThrow('no');
  expect([pages.length, page.children.length]).toEqual([1, 1]);
  f.combineAsVariants = real;
  const left = f.createPage(); left.name = 'PrimeNG components';
  const r = (await go())!;
  expect([r.set.parent === left, pages.length, page.children.length]).toEqual([true, 2, 1]);
});
