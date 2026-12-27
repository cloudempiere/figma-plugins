import { beforeEach, describe, expect, it } from 'vitest';
import { FROM_MDB, LUCIDE } from '../src/core/icon-data';
import { iconSvg, lucide, matchIcon, mdbIcon } from '../src/core/icons';
import { fileIcons, findIcons, redrawsFor, stillMdb, swapIcons } from '../src/plugin/icons';

let nodes: Map<string, any>, id = 0, drawn = 0, pagesFull = false, saved: Record<string, string>, page: any;
const add = (type: string, p: any = {}, kids: any[] = []): any => {
  const n: any = {
    id: `n${id++}`, type, name: type, x: 0, y: 0, width: 14, height: 14, removed: false, locked: false, parent: null, children: [],
    absoluteTransform: [[1, 0, 0], [0, 1, 0]],
    appendChild(c: any) { if (c.parent) c.parent.children = c.parent.children.filter((x: any) => x !== c); c.parent = this; this.children.push(c); },
    resize(w: number, h: number) { this.width = w; this.height = h; }, remove() { for (const c of [this, ...this.all()]) { c.removed = true; nodes.delete(c.id); } if (this.parent) this.parent.children = this.parent.children.filter((c: any) => c !== this); },
    all(): any[] { return this.children.flatMap((c: any) => [c, ...c.all()]); }, findAll(f: any) { return this.all().filter(f); },
    findAllWithCriteria({ types }: any) { return this.all().filter((c: any) => types.includes(c.type)); }, loadAsync: async () => {}, ...p,
  };
  kids.forEach(k => n.appendChild(k)); nodes.set(n.id, n); return n;
};
const vector = (fills: any[], p = {}) => add('VECTOR', { name: 'Vector', fills, strokes: [], fillStyleId: '', async setFillStyleIdAsync(s: string) { this.fillStyleId = s; },
  vectorNetwork: { vertices: ['lucide'], segments: [], regions: [{ windingRule: 'NONZERO', loops: [], fills: ['x'] }] }, async setVectorNetworkAsync(v: any) { this.network = v; }, clone() { return vector(this.fills); }, ...p });
const icon = (variant: string, fills: any[] = [], p: any = {}) => {
  const set = add('COMPONENT_SET', { name: 'Icon' });
  const main = add('COMPONENT', { name: `Size=Large, Variant=${variant}` }); set.appendChild(main);
  return add('INSTANCE', {
    main, getMainComponentAsync() { return Promise.resolve(this.main); }, exportAsync: async () => '<svg/>',
    swapComponent(c: any) { this.main = c; this.children = []; this.appendChild(vector([{ type: 'SOLID', color: 'default' }])); this.resize(c.width, c.height); }, ...p,
  }, [vector(fills)]);
};
/** Built like the "Icon" component in Demoshop: one set, a variant per size and icon, one shape in each. */
const iconSet = (names: string[], fills: any[] = [], more: any[] = []) =>
  add('COMPONENT_SET', { name: 'Icon', width: 900, height: 600 }, names.flatMap(v => [['Small', 10], ['Large', 14]].map(([size, px]) =>
    add('COMPONENT', { name: `Size=${size}, Variant=${v}`, width: px, height: px, description: '', exportAsync: async () => '<svg/>' }, [vector(fills, { rotation: 90 }), ...more.map(f => f())]))));
beforeEach(() => {
  nodes = new Map(); drawn = 0; pagesFull = false; saved = {}; page = add('PAGE');
  (globalThis as any).figma = {
    currentPage: page, getNodeByIdAsync: async (i: string) => nodes.get(i) ?? null,
    root: { getSharedPluginData: (_: string, k: string) => saved[k] ?? '', setSharedPluginData: (_: string, k: string, v: string) => { saved[k] = v; } },
    createPage: () => { if (pagesFull) throw new Error('The Starter plan only comes with 3 pages'); return add('PAGE'); },
    createFrame: () => { const f = add('FRAME'); page.appendChild(f); return f; }, createComponent: () => add('COMPONENT'),
    createNodeFromSvg: () => { drawn++; return add('FRAME', {}, [vector([], { outlineStroke: () => vector([], { x: 2, y: 2, width: 20, height: 20 }) })]); },
    flatten: (parts: any[], parent: any) => { const v = vector([], { x: 2, y: 2, width: 20, height: 20 }); parts.forEach(p => p.remove()); parent.children = []; parent.appendChild(v); return v; },
  };
});
const find = async (...roots: any[]) => (await findIcons(roots, () => {}, () => false)).groups;
/** Every main component counts as ticked, unless `mains` says otherwise. */
const everything = { has: () => true } as unknown as ReadonlySet<string>, nothing = new Set<string>();
const plan = (group: any, to: string) => redrawsFor([{ group, to }], fileIcons(page.findAllWithCriteria({ types: ['COMPONENT_SET'] })), () => {});
const go = async (group: any, to: string, mains = everything, stop = false) =>
  swapIcons([{ group, to }], (await plan(group, to)).redraws, fileIcons(page.findAllWithCriteria({ types: ['COMPONENT_SET'] })), mains, async () => stop);
/** The "Icon" component that lives in this file. */
const own = (...names: string[]) => { const set = iconSet(names); page.appendChild(set); return set; };

describe('icon list', () => {
  it('has a drawing for every match', () => {
    expect(Object.values(FROM_MDB).filter(n => !lucide(n))).toEqual([]);
    expect(LUCIDE.every(i => /^<svg.*<(path|circle|rect|line|polyline|polygon|ellipse) .*<\/svg>$/.test(iconSvg(i)))).toBe(true);
    expect(new Set(LUCIDE.map(i => i.name)).size).toBe(LUCIDE.length);
  });
  it('knows an MDB icon by its set and variant', () => {
    expect(mdbIcon('Icon', 'Size=Small, Variant=Trash-can')).toBe('Trash-can');
    expect(mdbIcon('Button', 'Size=Small, Variant=Home')).toBeNull();
    expect(matchIcon('Magnifying-glass')).toEqual({ to: 'search', note: '' });
    expect(matchIcon('Home').note).toMatch(/Not in the shop code/);
    expect(matchIcon('Facebook')).toMatchObject({ to: null, note: expect.stringMatching(/Logo/) });
  });
});

describe('swapping icons', () => {
  const red = [{ type: 'SOLID', color: 'red', boundVariables: { color: { id: 'v' } } }];
  it('points a library icon at the Icon component of this file, and makes no new component', async () => {
    const set = own('Home', 'Star'), a = icon('Home', red), b = icon('Home', red), row = add('FRAME', { width: 500 }, [a, b]); page.appendChild(row);
    const before = page.all().filter((n: any) => n.type === 'COMPONENT').length;
    const [g] = await find(row);
    expect(await plan(g, 'house')).toMatchObject({ redraws: [{ id: set.children[1].id }], moves: [{ id: a.id }, { id: b.id }] });
    expect(await go(g, 'house')).toMatchObject({ redrawn: 1, done: 2, followed: 0, skipped: [] });
    expect([a.main, b.main]).toEqual([set.children[1], set.children[1]]);
    expect([a.width, a.children[0].fills, a.main.name, a.main.description]).toEqual([14, red, 'Size=Large, Variant=Home', 'Lucide: house']);
    expect([page.all().filter((n: any) => n.type === 'COMPONENT').length, page.children.length, saved, drawn]).toEqual([before, 2, {}, 1]);
    const later = icon('Home'); page.appendChild(later);
    expect(await go((await find(later))[0], 'house')).toMatchObject({ redrawn: 0, done: 1 });
    expect([later.main, drawn]).toEqual([set.children[1], 1]);
  });
  it('leaves an icon alone when this file has no component for it', async () => {
    own('Star'); const a = icon('Home'), main = a.main, count = nodes.size;
    const r = await go((await find(a))[0], 'house');
    expect([r.done, r.redrawn, r.skipped.map(s => s.reason)]).toEqual([0, 0, ['This file has no "Icon" component for Home']]);
    expect([a.main, nodes.size]).toEqual([main, count]);
  });
  it('takes the nearest size when this file misses one', async () => {
    const set = own('Home'); set.children[1].name = 'Size=Medium, Variant=Home'; const a = icon('Home');
    await go((await find(a))[0], 'house');
    expect(a.main).toBe(set.children[1]);
  });
  it('leaves library icons alone when the Icon component was not ticked', async () => {
    own('Home'); const a = icon('Home'), main = a.main;
    expect((await go((await find(a))[0], 'house', nothing)).skipped.map(s => s.reason)).toEqual(['In a main component you did not tick', 'Its icon component in this file was not changed']);
    expect(a.main).toBe(main);
  });
  it('changes the component of an icon that is already from this file, and nothing around it', async () => {
    const set = own('Home'), a = icon('Home'); a.main = set.children[1]; page.appendChild(add('COMPONENT', { width: 500 }, [a]));
    const [g] = await find(a);
    expect(await plan(g, 'house')).toMatchObject({ redraws: [{ id: set.children[1].id }], moves: [] });
    expect(await go(g, 'house', new Set([set.id]))).toMatchObject({ redrawn: 1, done: 0, followed: 1, skipped: [] });
  });
  it('replaces the earlier Lucide note when another icon is chosen', async () => {
    const set = own('Home'); set.children[1].description = 'My note\n\nLucide: house';
    await go((await find(icon('Home')))[0], 'search');
    expect(set.children[1].description).toBe('My note\n\nLucide: search');
  });
  it('swaps an icon found in an instance in its main component, and only when that was ticked', async () => {
    const set = own('Home'), source = icon('Home'), main = add('COMPONENT', { width: 500 }, [source]); page.appendChild(main);
    const inner = icon('Home', [], { id: `I1:1;${source.id}` }); nodes.set(inner.id, inner);
    const top = add('INSTANCE', { width: 500, getMainComponentAsync: async () => main }, [inner]);
    inner.swapComponent = () => { throw new Error('override'); };
    const [g] = await find(top);
    expect((await go(g, 'house', new Set([set.id]))).skipped.map(s => s.reason)).toEqual(['In a main component you did not tick']);
    expect(source.main).not.toBe(set.children[1]);
    expect(await go(g, 'house', new Set([main.id, set.id]))).toMatchObject({ done: 1, skipped: [] });
    expect(source.main).toBe(set.children[1]);
  });
  it('leaves an icon alone that was chosen on a copy, and says so', async () => {
    own('Home', 'Star'); const source = icon('Star'), main = add('COMPONENT', { width: 500 }, [source]); page.appendChild(main);
    const inner = icon('Home', [], { id: `I1:1;${source.id}` }), before = inner.main; nodes.set(inner.id, inner);
    const top = add('INSTANCE', { width: 500, getMainComponentAsync: async () => main }, [inner]);
    const r = await go((await find(top))[0], 'house');
    expect([r.done, r.followed, r.skipped.map(s => s.reason)]).toEqual([0, 0, [expect.stringMatching(/chosen on the copy/)]]);
    expect(inner.main).toBe(before);
  });
  it('skips locked and changed icons, and can stop', async () => {
    own('Home'); const a = icon('Home'), b = icon('Home'), c = icon('Home');
    const [g] = await find(a, b, c);
    a.locked = true; b.main = add('COMPONENT', { name: 'other' });
    expect((await go(g, 'house')).skipped.map(s => s.reason)).toEqual(['Layer is locked', 'Changed since the search']);
    expect(await go((await find(icon('Home'), icon('Home')))[0], 'house', everything, true)).toMatchObject({ done: 1, stopped: true });
  });
  it('finds the icon component itself and redraws its icons in place', async () => {
    const set = iconSet(['Home', 'Magnifying-glass'], red); page.appendChild(set);
    const groups = await find(set);
    expect(groups.map(g => [g.mdb, g.uses.length, g.uses.every(u => u.main)])).toEqual([['Home', 2, true], ['Magnifying-glass', 2, true]]);
    const [small, large] = set.children, shape = large.children[0], count = nodes.size;
    expect(await go(groups[0], 'house')).toMatchObject({ redrawn: 2, done: 0, skipped: [] });
    expect([large.children[0] === shape, large.children.length, shape.fills, large.width, small.width]).toEqual([true, 1, red, 14, 10]);
    expect(shape.network).toEqual({ vertices: ['lucide'], segments: [], regions: [{ windingRule: 'NONZERO', loops: [] }] });
    expect(shape.relativeTransform[0].slice(0, 2)).toEqual([1, 0]);
    expect([large.name, large.description]).toEqual(['Size=Large, Variant=Home', 'Lucide: house']);
    expect(nodes.size).toBe(count);
    expect((await find(set)).map(g => g.mdb)).toEqual(['Magnifying-glass']);
  });
  it('finds one variant, or the shape inside it', async () => {
    const set = iconSet(['Home']);
    expect((await find(set.children[0]))[0].uses.length).toBe(1);
    expect((await find(set.children[1].children[0]))[0].uses[0].nodeId).toBe(set.children[1].id);
  });
  it('replaces an icon drawn with several shapes', async () => {
    const set = iconSet(['Home'], red, [() => vector([])]); page.appendChild(set);
    await go((await find(set))[0], 'house');
    expect([set.children[0].children.length, set.children[0].children[0].fills]).toEqual([1, red]);
  });
  it('lets copies follow a redrawn component', async () => {
    const set = own('Home'), copy = icon('Home'); copy.main = set.children[1];
    const [g] = await find(set, copy);
    expect(await go(g, 'house')).toMatchObject({ redrawn: 2, done: 0, followed: 1, skipped: [] });
    expect(copy.main).toBe(set.children[1]);
  });
  it('adds pages to one list, and keeps only what is still MDB after a swap', async () => {
    own('Home'); const a = icon('Home'), b = icon('Home'), c = icon('Magnifying-glass'), found = { groups: new Map(), seen: new Set<string>() };
    await findIcons([a], () => {}, () => false, found);
    const { groups } = await findIcons([b, c, a], () => {}, () => false, found);
    expect(groups.map(g => [g.mdb, g.uses.length])).toEqual([['Home', 2], ['Magnifying-glass', 1]]);
    b.locked = true;
    await go(groups[0], 'house');
    expect((await stillMdb(groups, new Set(['Home']), () => {})).map(g => [g.mdb, g.uses.map(u => u.nodeId)])).toEqual([['Home', [b.id]], ['Magnifying-glass', [c.id]]]);
  });
  it('changes nothing when an icon cannot be drawn', async () => {
    (figma as any).createNodeFromSvg = () => add('FRAME'); own('Home'); const a = icon('Home');
    expect((await go((await find(a))[0], 'house')).skipped[0].reason).toMatch(/could not be drawn/);
    expect(a.width).toBe(14);
  });
});
