import { beforeEach, expect, it } from 'vitest';
import { matchShadow, SHADOWS, shadowCss, type ShadowLayer } from '../src/core/shadows';
import { findShadows, linkShadows } from '../src/plugin/shadows';

let nodes: Map<string, any>, styles: any[], id = 0;
const drop = (y: number, radius: number, spread: number, a: number, p = {}) => ({ type: 'DROP_SHADOW', visible: true, offset: { x: 0, y }, radius, spread, color: { r: 0, g: 0, b: 0, a }, ...p });
const MD = [drop(4, 6, -1, 0.1), drop(2, 4, -2, 0.1)];
const node = (type: string, effects: any[], kids: any[] = [], p: any = {}): any => {
  const n: any = { id: `s${id++}`, type, name: type, effects, effectStyleId: '', removed: false, locked: false, children: kids, parent: null,
    all(): any[] { return kids.flatMap(k => [k, ...k.all()]); }, findAllWithCriteria({ types }: any) { return this.all().filter((x: any) => types.includes(x.type)); },
    async setEffectStyleIdAsync(s: string) { this.effectStyleId = s; const st = styles.find(x => x.id === s); if (st) this.effects = st.effects; }, ...p };
  kids.forEach(k => { k.parent = n; }); nodes.set(n.id, n); return n;
};
const find = async (...r: any[]) => (await findShadows(r, () => {}, () => false)).groups;
const everything = { has: () => true } as unknown as ReadonlySet<string>, nothing = new Set<string>();
const go = (group: any, to: string, mains = everything, stop = false) => linkShadows([{ group, to }], mains, async () => stop);
beforeEach(() => {
  nodes = new Map(); styles = [];
  (globalThis as any).figma = {
    getNodeByIdAsync: async (i: string) => nodes.get(i) ?? null, getStyleByIdAsync: async (i: string) => styles.find(s => s.id === i) ?? null,
    getLocalEffectStylesAsync: async () => styles, createEffectStyle: () => { const s = { id: `st${styles.length}`, name: '', effects: [] }; styles.push(s); return s; },
  };
});

it('recognises the shop shadows, and only suggests when unsure', () => {
  for (const s of SHADOWS) expect(matchShadow([...s.layers].reverse())).toMatchObject({ to: s.name, exact: true });
  const one = (p: Partial<ShadowLayer>): ShadowLayer[] => [{ inner: false, x: 0, y: 4, blur: 7, spread: 0, r: 0, g: 0, b: 0, a: 0.15, ...p }];
  expect(matchShadow(one({}))).toMatchObject({ to: 'md', exact: false });
  expect(matchShadow(one({ y: 1, blur: 2, a: 0.06 })).to).toBe('xs');
  expect(matchShadow(one({ r: 0.2, g: 0.4, b: 1 })).to).toBeNull();
  expect(matchShadow(one({ inner: true })).to).toBeNull();
  expect(matchShadow(one({}), ['Product card', 'Card', 'Header']).to).toBe('none');
  expect(shadowCss(one({ a: NaN }))).not.toMatch(/[;<>"]/);
});
it('makes one style, links to it, and does not list it again', async () => {
  const a = node('FRAME', MD), b = node('RECTANGLE', MD), top = node('FRAME', [], [a, b, node('FRAME', [drop(1, 1, 0, 1, { visible: false })])]);
  const groups = await find(top);
  expect(groups.map(g => g.uses.length)).toEqual([2]);
  expect(await go(groups[0], 'md')).toMatchObject({ done: 2, skipped: [] });
  expect([styles.length, styles[0].name, a.effectStyleId === b.effectStyleId]).toEqual([1, 'shadow/md', true]);
  expect(await find(top)).toEqual([]);
});
it('shows shadows from another style, and can remove a shadow', async () => {
  styles.push({ id: 'mdb', name: 'MDB/shadow-3', effects: [] });
  const a = node('FRAME', [drop(2, 15, -3, 0.07)], [], { effectStyleId: 'mdb' });
  const [g] = await find(a);
  expect(g.style).toBe('MDB/shadow-3');
  await go(g, 'none');
  expect([a.effects, a.effectStyleId]).toEqual([[], '']);
});
it('leaves instances, locked layers, blurs and foreign styles alone', async () => {
  const source = node('FRAME', MD), main = node('COMPONENT', [], [source]); node('PAGE', [], [main]);
  const inside = node('FRAME', MD, [], { id: `I1:1;${source.id}` }), inst = node('INSTANCE', [], [inside], { getMainComponentAsync: async () => main });
  const [g] = await find(inst);
  expect((await go(g, 'md', nothing)).skipped[0].reason).toMatch(/did not tick/);
  expect((await go(g, 'md', new Set([main.id]))).done).toBe(1);
  expect([!!source.effectStyleId, !!inside.effectStyleId]).toEqual([true, false]);
  const locked = node('FRAME', MD, [], { locked: true }), blur = node('FRAME', [...MD, { type: 'BACKGROUND_BLUR', visible: true, radius: 4 }]);
  const [h] = await find(locked, blur);
  expect((await go(h, 'md')).skipped.map(s => s.reason)).toEqual(['Layer is locked', expect.stringMatching(/blur/)]);
  expect(blur.effects.length).toBe(3);
  styles = [{ id: 'x', name: 'shadow/lg', effects: [drop(1, 1, 0, 1)] }];
  expect((await go((await find(node('FRAME', MD)))[0], 'lg')).skipped[0].reason).toMatch(/other values/);
});
it('counts instances that followed, and can stop', async () => {
  const main = node('COMPONENT', MD), copy = node('INSTANCE', MD, [], { getMainComponentAsync: async () => main }); node('PAGE', [], [main]);
  const [g] = await find(main, copy);
  expect(await go(g, 'md')).toMatchObject({ done: 1, followed: 1 });
  expect(await go((await find(node('FRAME', MD), node('FRAME', MD)))[0], 'md', everything, true)).toMatchObject({ done: 1, stopped: true });
});
it('gives a readable reason for a layer of an instance that was deleted since the search', async () => {
  const main = node('COMPONENT', MD), copy = node('INSTANCE', MD, [], { getMainComponentAsync: async () => main }); node('PAGE', [], [main]);
  const [g] = await find(copy);
  nodes.delete(copy.id);
  expect(await go(g, 'md')).toMatchObject({ done: 0, followed: 0, skipped: [{ reason: 'Layer no longer exists' }] });
});
