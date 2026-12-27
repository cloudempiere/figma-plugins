import { beforeEach, describe, expect, it } from 'vitest';
import { fromHex } from '../src/core/color';
import { buildRows } from '../src/core/match';
import { standardPlan } from '../src/core/plan';
import { standardTokens } from '../src/core/standard';
import type { Token } from '../src/core/types';
import { linkAll } from '../src/plugin/apply';
import { locate } from '../src/plugin/mains';
import { scan } from '../src/plugin/scan';
import { VariableStore } from '../src/plugin/variables';

/** A small stand-in for the parts of Figma the plugin uses. It models our reading of the API, not Figma itself. */
let nodes: Map<string, any>, variables: Map<string, any>, collections: any[], modeOverride: Record<string, any>, id = 0;
const alias = (v: any) => ({ type: 'VARIABLE_ALIAS', id: v.id });
const deref = (v: any): any => { const x = Object.values(v.valuesByMode)[0] as any; return x?.type === 'VARIABLE_ALIAS' ? deref(variables.get(x.id)) : x; };

beforeEach(() => {
  nodes = new Map(); variables = new Map(); collections = []; modeOverride = {};
  (globalThis as any).figma = {
    getNodeByIdAsync: async (i: string) => nodes.get(i) ?? null,
    loadFontAsync: async () => {}, listAvailableFontsAsync: async () => [],
    variables: {
      getLocalVariablesAsync: async () => [...variables.values()], getVariableByIdAsync: async (i: string) => variables.get(i) ?? null,
      getLocalVariableCollectionsAsync: async () => collections,
      getVariableCollectionByIdAsync: async (i: string) => collections.find(c => c.id === i) ?? null,
      createVariableCollection: (name: string) => { const c = { id: `c${id++}`, name, defaultModeId: 'm', modes: [{ modeId: 'm', name: 'Mode 1' }] }; collections.push(c); return c; },
      createVariable: (name: string, c: any, resolvedType: string) => {
        if (/[.{}]/.test(name)) throw new Error('invalid name');
        const v: any = {
          id: `v${id++}`, name, resolvedType, variableCollectionId: c.id, valuesByMode: {}, scopes: ['ALL_SCOPES'], remote: false, codeSyntax: {},
          setValueForMode(m: string, x: any) { this.valuesByMode[m] = x; }, setVariableCodeSyntax(p: string, x: string) { this.codeSyntax[p] = x; },
          remove() { variables.delete(this.id); }, resolveForConsumer(n: any) { return { value: modeOverride[n.id] ?? deref(this) }; },
        };
        variables.set(v.id, v); return v;
      },
      createVariableAlias: alias,
      setBoundVariableForPaint: (p: any, _f: string, v: any) => ({ type: 'SOLID', color: deref(v), boundVariables: { color: alias(v) } }),
    },
  };
});

const node = (type: string, props: any = {}, children?: any[]) => {
  const n: any = {
    id: `n${id++}`, type, name: type, visible: true, locked: false, removed: false, parent: null, boundVariables: {}, ...props,
    setBoundVariable(f: string, v: any) { this.boundVariables = { ...this.boundVariables, [f]: alias(v) }; this[f] = deref(v); },
  };
  if (children) { n.children = children; children.forEach(c => { c.parent = n; }); }
  nodes.set(n.id, n);
  return n;
};
const frame = (props: any = {}, children: any[] = []) => node('FRAME', {
  layoutMode: 'VERTICAL', paddingLeft: 16, paddingRight: 16, paddingTop: 16, paddingBottom: 16, itemSpacing: 0, fills: [], strokes: [], ...props,
}, children);
const text = (segments: any[], props: any = {}) => node('TEXT', {
  hasMissingFont: false, strokes: [], segments,
  getStyledTextSegments(_f: any, a = 0, b = Infinity) {
    return this.segments.filter((s: any) => s.start < b && s.end > a).map((s: any) => ({ ...s, start: Math.max(a, s.start), end: Math.min(b, s.end) }));
  },
  setRangeBoundVariable(a: number, b: number, f: string, v: any) {
    for (const s of this.segments) if (s.start >= a && s.end <= b) { s.boundVariables = { ...s.boundVariables, [f]: v ? alias(v) : undefined }; if (v && f === 'fontSize') s.fontSize = deref(v); }
  },
  setRangeFills(a: number, b: number, p: any) { for (const s of this.segments) if (s.start >= a && s.end <= b) s.fills = p; }, ...props,
});
const seg = (start: number, end: number, o: any = {}) => ({
  start, end, characters: 'x'.repeat(end - start), fontName: { family: 'Inter', style: 'Regular' }, fontSize: 16, fontWeight: 400,
  lineHeight: { unit: 'PIXELS', value: 24 }, letterSpacing: { unit: 'PERCENT', value: 0 }, fills: [], textStyleId: '', fillStyleId: '', boundVariables: {}, ...o,
});
const read = (roots: any[], o = {}) => scan(roots, { hidden: false, linked: false, deep: true, ...o }, () => {}, () => false);
const store = async () => { const s = new VariableStore(); await s.refresh(); return s; };
const make = (s: VariableStore, name: string) => {
  const all = new Map(standardTokens(16).map(t => [t.name, t]));
  return s.ensure(all.get(name)!, all);
};
const opt = { exact: true, mains: new Set<string>() };

describe('scan', () => {
  it('ignores linked values, styles, hidden layers and zeros', async () => {
    const f = frame({ boundVariables: { paddingLeft: { id: 'v' } }, fillStyleId: 'S', fills: [{ type: 'SOLID', color: fromHex('#ff0000') }] }, [frame({ visible: false })]);
    const r = await read([f]);
    expect(r.usages.map(u => u.field).sort()).toEqual(['paddingBottom', 'paddingRight', 'paddingTop']);
    expect(r.layers).toBe(1);
  });
  it('reads mixed text by part and reports percent line height', async () => {
    const r = await read([text([seg(0, 5), seg(5, 9, { fontSize: 20, lineHeight: { unit: 'PERCENT', value: 150 } }), seg(9, 12, { textStyleId: 'T' })])]);
    expect(r.usages.filter(u => u.kind === 'font-size').map(u => u.value)).toEqual([16, 20]);
    expect(r.notices[0].message).toMatch(/150%/);
  });
  it('knows what is locked or inside an instance', async () => {
    const r = await read([node('INSTANCE', { fills: [], strokes: [], locked: true }, [frame()])]);
    expect(r.usages.every(u => u.locked && u.inInstance)).toBe(true);
  });
  it('can be cancelled', async () => {
    const r = await scan([frame({}, [...Array(600)].map(() => frame()))], { hidden: false, linked: false, deep: true }, () => {}, () => true);
    expect(r.cancelled).toBe(true);
  });
});

describe('apply', () => {
  it('links padding and leaves nothing to report', async () => {
    const f = frame(); const s = await store();
    const [row] = buildRows((await read([f])).usages, s.infos, 16);
    expect(row.target).toMatchObject({ token: { name: 'spacing/4' } });
    expect(await linkAll(row.usages, await make(s, 'spacing/4'), opt)).toMatchObject({ done: 4, skipped: [], stopped: false });
    expect((await read([f])).usages).toEqual([]);
  });
  it('links fonts per part of the text', async () => {
    const t = text([seg(0, 5), seg(5, 9, { fontSize: 20 })]); const s = await store();
    const us = (await read([t])).usages.filter(u => u.kind === 'font-size' && u.value === 20);
    expect((await linkAll(us, await make(s, 'font/size/xl'), opt)).done).toBe(1);
    expect(t.segments.map((x: any) => !!x.boundVariables.fontSize)).toEqual([false, true]);
  });
  it('keeps the opacity of a see-through paint', async () => {
    const f = frame({ layoutMode: 'NONE', fills: [{ type: 'SOLID', color: fromHex('#000000'), opacity: 0.4 }] }); const s = await store();
    expect((await linkAll((await read([f])).usages, await make(s, 'black'), opt)).done).toBe(1);
    expect(f.fills[0]).toMatchObject({ opacity: 0.4, boundVariables: { color: {} } });
  });
  it.each([
    ['changed since the scan', (f: any) => { f.paddingLeft = f.paddingRight = f.paddingTop = f.paddingBottom = 20; }, /Changed/],
    ['locked', (f: any) => { f.locked = true; }, /locked/],
    ['deleted', (f: any) => { nodes.delete(f.id); }, /no longer/],
    ['in a mode with another value', (f: any) => { modeOverride[f.id] = 12; }, /mode/],
  ])('skips a layer %s', async (_n, change, reason) => {
    const f = frame(); const s = await store(); const us = (await read([f])).usages; const v = await make(s, 'spacing/4');
    change(f);
    const r = await linkAll(us, v, opt);
    expect(r.done).toBe(0);
    expect(r.skipped[0].reason).toMatch(reason);
  });
  /** A component on a page and an instance of it, with ids like Figma makes them. */
  const pair = (inMain: any = {}, inCopy: any = {}) => {
    const source = frame(inMain), main = node('COMPONENT', { fills: [], strokes: [] }, [source]); node('PAGE', {}, [main]);
    const copy = frame({ id: `I9:9;${source.id}`, ...inCopy });
    const inst = node('INSTANCE', { fills: [], strokes: [], getMainComponentAsync: async () => main }, [copy]);
    return { source, main, copy, inst };
  };
  it('never overrides an instance: it links the main component, and only when that was ticked', async () => {
    const { source, main, copy, inst } = pair(); const s = await store();
    const us = (await read([inst])).usages, v = await make(s, 'spacing/4');
    expect(await linkAll(us, v, opt)).toMatchObject({ done: 0, skipped: [{ reason: 'In a main component you did not tick' }, {}, {}, {}] });
    expect(await linkAll(us, v, { ...opt, mains: new Set([main.id]) })).toMatchObject({ done: 4, skipped: [] });
    expect([Object.keys(source.boundVariables).length, Object.keys(copy.boundVariables).length]).toEqual([4, 0]);
    expect(await linkAll(us, v, { ...opt, mains: new Set([main.id]) })).toMatchObject({ done: 0, followed: 4, skipped: [] });
  });
  it('leaves an instance alone that was changed by hand, or whose component is in another file', async () => {
    const a = pair({ paddingLeft: 20, paddingRight: 20, paddingTop: 20, paddingBottom: 20 }), b = pair(); b.main.remote = true; b.main.parent = null;
    const s = await store(), v = await make(s, 'spacing/4'), mains = new Set([a.main.id, b.main.id]);
    for (const [x, reason] of [[a, /changed by hand/], [b, /another file/]] as const) {
      const r = await linkAll((await read([x.inst])).usages, v, { ...opt, mains });
      expect([r.done, r.skipped.every(k => reason.test(k.reason))]).toEqual([0, true]);
    }
  });
  it('says which main components a change would touch', async () => {
    const { main, inst } = pair(), plain = frame();
    const r = await locate([inst.children[0].id, plain.id].map(i => ({ id: i, what: 'x' })), false, () => {}, () => false);
    expect([r!.plain, r!.mains.map(m => [m.owner.id, m.layers.size])]).toEqual([1, [[main.id, 1]]]);
  });
});

describe('large files', () => {
  it('asks a layer for its children once, however many it has', async () => {
    const kids = [...Array(500)].map(() => frame());
    const f = frame({}, kids);
    let reads = 0;
    Object.defineProperty(f, 'children', { get: () => { reads++; return [...kids]; } });
    expect((await read([f])).layers).toBe(501);
    expect(reads).toBe(1);
  });
  it('gives a selected inner layer the same place as a scan from the top', async () => {
    const inner = frame(), card = frame({ name: 'Card', locked: true }, [inner]);
    node('INSTANCE', { name: 'Form', fills: [], strokes: [] }, [card]);
    const [a] = (await read([inner])).usages, b = (await read([inner.parent.parent])).usages.find(u => u.nodeId === inner.id)!;
    expect(a).toEqual(b);
    expect(a).toMatchObject({ locked: true, inInstance: true });
  });
  it('fetches each layer once per row', async () => {
    const f = frame({}, [...Array(250)].map(() => frame())); const s = await store();
    const us = (await read([f])).usages, v = await make(s, 'spacing/4');
    let fetched = 0; const real = figma.getNodeByIdAsync;
    (figma as any).getNodeByIdAsync = (i: string) => { fetched++; return real(i); };
    const r = await linkAll(us, v, opt);
    expect([r.done, fetched, r.touched.length]).toEqual([1004, 251, 251]);
  });
  it('stops between layers and says what was done', async () => {
    const f = frame({}, [frame(), frame()]); const s = await store();
    const r = await linkAll((await read([f])).usages, await make(s, 'spacing/4'), opt, async () => true);
    expect(r).toMatchObject({ done: 4, stopped: true });
    expect((await read([f])).usages.length).toBe(8);
  });
});

describe('standard set', () => {
  const create = async (s: VariableStore) => {
    const items = standardPlan(s.infos, 16, 'emerald', 'slate');
    const all = new Map<string, Token>(items.map(i => [i.token.name, i.token]));
    for (const i of items) if (i.status === 'missing') await s.ensure(i.token, all);
  };
  it('creates everything once, with one mode and code names', async () => {
    const s = await store();
    await create(s);
    const n = variables.size;
    expect(standardPlan(s.infos, 16, 'emerald', 'slate').every(i => i.status === 'covered')).toBe(true);
    await create(s);
    expect(variables.size).toBe(n);
    expect(collections.map(c => [c.name, c.modes.length])).toEqual([['Primitives', 1], ['Semantic', 1]]);
    expect([...variables.values()].find(v => v.name === 'primary/color').codeSyntax.WEB).toBe('var(--p-primary-color)');
  });
  it('reuses a good variable under another name', async () => {
    const c = figma.variables.createVariableCollection('Mine');
    figma.variables.createVariable('Space/M', c, 'FLOAT').setValueForMode('m', 10);
    const s = await store();
    await create(s);
    const byName = (n: string) => [...variables.values()].find(v => v.name === n);
    expect(byName('spacing/2-5')).toBeUndefined();
    expect(byName('form/field/padding/x').valuesByMode.m.id).toBe(byName('Space/M').id);
  });
  it('never overwrites a variable that has another value', async () => {
    const c = figma.variables.createVariableCollection('Mine');
    figma.variables.createVariable('spacing/4', c, 'FLOAT').setValueForMode('m', 18);
    await expect(make(await store(), 'spacing/4')).rejects.toThrow(/another value/);
  });
});
