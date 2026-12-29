import { beforeEach, describe, expect, it } from 'vitest';
import { compare } from '../src/core/compare';
import { levelOf } from '../src/core/level';
import { findCandidates } from '../src/core/candidates';
import { localComponents } from '../src/plugin/sources';
import { labelOf, retired } from '../src/core/status';
import { clash, comparePair, detect, likeUses, mergeUses, usesOf } from '../src/plugin/merge';
import { snap } from '../src/plugin/snap';
import { add, component, freshFile, page, set, text, use } from './fake-figma';

beforeEach(freshFile);
const red = [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }], blue = [{ type: 'SOLID', color: { r: 0, g: 0, b: 1 } }];
const box = (p: any = {}, kids: any[] = []) => add('FRAME', { name: 'Box', fills: red, ...p }, kids);
const row = (kids: any[], p: any = {}) => component('Row', kids, { layoutMode: 'HORIZONTAL', itemSpacing: 8, ...p });
const diff = async (a: any, b: any) => { const r = compare(await snap(a), await snap(b)); return [r.verdict, ...r.diffs.map(d => d.text)]; };
const put = (...list: any[]) => { list.forEach(n => page.appendChild(n)); return list; };
const all = { has: () => true } as unknown as ReadonlySet<string>;
const go = async (a: any, b: any, one = false, mains = all, map = {}) => {
  const c = (await comparePair(a.id, b.id, map, () => async () => false))!;
  return mergeUses(usesOf(c, one), c.to, one, mains, async () => false);
};

describe('comparing', () => {
  it('calls two components identical when only names, sample text or pictures differ', async () => {
    expect(await diff(row([box(), text('Milk')]), row([box({ name: 'Frame 12' }), text('Bread', 'Text 4')]))).toEqual(['same', 'Other sample text: "Milk" → "Bread"']);
    const image = (imageHash: string) => box({ fills: [{ type: 'IMAGE', imageHash }] });
    expect((await diff(row([image('a')]), row([image('b')])))[0]).toBe('same');
  });
  it('allows 1 px, and names the size, spacing and color that differ', async () => {
    expect(await diff(row([box({ width: 80 })]), row([box({ width: 81 })]))).toEqual(['same']);
    expect(await diff(row([box({ width: 80 })]), row([box({ width: 64, fills: blue })], { itemSpacing: 16 }))).toEqual(['look', 'Whole component: gap 8 → 16', 'Box: width 80 → 64', 'Box: other color']);
    expect(await diff(row([box()]), row([box({ layoutSizingHorizontal: 'FILL', width: 300 })]))).toEqual(['look', 'Box: width fixed → fills the space']);
  });
  it('does not count a size that only follows from the content', async () => {
    const hug = { layoutSizingHorizontal: 'HUG', layoutSizingVertical: 'HUG' };
    expect(await diff(row([], { ...hug, width: 90 }), row([], { ...hug, width: 200 }))).toEqual(['same']);
  });
  it('finds a missing layer without blaming the ones after it', async () => {
    expect(await diff(row([box(), text('Milk'), text('SKU 1'), use(component('Qty'))].slice(0, 3)), row([box(), text('Milk')]))).toEqual(['part', 'Text "SKU 1": missing']);
    expect((await diff(row([box()]), row([text('Total')])))[0]).toBe('different');
  });
  it('compares the components inside, not only their looks', async () => {
    const qty = component('Qty'), other = component('Counter');
    expect(await diff(row([use(qty)]), row([use(qty)]))).toEqual(['same']);
    expect((await diff(row([use(qty), box()]), row([use(other), box()]))).join()).toContain('Counter');
    const button = set('Button', [component('Size=Small'), component('Size=Large')]);
    const of = (i: number, value: string) => use(button.children[i], { componentProperties: { Size: { type: 'VARIANT', value } } });
    expect(await diff(row([of(0, 'Small')]), row([of(1, 'Large')]))).toEqual(['look', 'Size=Small: Size Small → Large']);
  });
  it('tells two drawings of the same size apart', async () => {
    const icon = (data: string) => add('VECTOR', { name: 'Icon', fills: red, fillGeometry: [{ data }], strokeGeometry: [] });
    expect(await diff(row([icon('M0')]), row([icon('M1')]))).toEqual(['look', 'Icon: other shape']);
  });
  it('reports a wrapper that adds nothing and hidden layers, and stays identical', async () => {
    const wrap = add('FRAME', { name: 'Frame 1', layoutMode: 'VERTICAL', layoutSizingHorizontal: 'HUG', layoutSizingVertical: 'HUG' }, [box()]);
    expect(await diff(row([wrap]), row([box()]))).toEqual(['same', 'Box: 1 extra wrapper in the one that goes']);
    expect(await diff(row([box(), box({ visible: false })]), row([box()]))).toEqual(['same', 'Whole component: hidden layers 1 → 0']);
  });
  it('treats a hover to the same variant in its own set as equal, and a click to another screen as different', async () => {
    const make = (name: string, to = '') => {
      const s = set(name, [component('S=Default', [text('Each\n2 €')]), component('S=Hover')]);
      s.children[0].reactions = [{ trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: to || s.children[1].id }] }];
      return s.children[0];
    };
    expect(await diff(make('A'), make('B'))).toEqual(['same']);
    expect(await diff(make('A'), make('B', 'screen'))).toEqual(['look', 'Whole component: other click actions']);
    expect(await diff(row([text('Each\n2 €')]), row([text('Each 2 €')]))).toEqual(['same', 'Text "Each\n2 €": only a space or line break differs']);
  });
  it('mentions other variables and click actions', async () => {
    const linked = box({ boundVariables: { fills: [{ id: 'v1' }] } });
    expect(await diff(row([linked]), row([box()]))).toEqual(['look', 'Box: same look, linked to other variables']);
    expect((await diff(row([box({ reactions: [{ trigger: 1, actions: [] }] })]), row([box()])))[1]).toBe('Box: other click actions');
  });
});

describe('match in % and child elements', () => {
  const result = async (a: any, b: any) => { const { match, children } = compare(await snap(a), await snap(b)); return { match, ...children }; };
  it('is 100 only when nothing differs', async () => {
    expect(await result(row([box(), text('Milk')]), row([box(), text('Bread')]))).toEqual({ match: 100, equal: ['Box', 'Text "Milk"'], changed: [], missing: [], extra: [] });
  });
  it('says so when only the component itself or a frame inside differs', async () => {
    expect((await result(row([box({}, [text('Milk')])]), row([box({ fills: blue }, [text('Milk')])], { itemSpacing: 20 }))).changed).toEqual(['Whole component', 'Box']);
  });
  it('names an element that moved, not the layers inside it', async () => {
    const image = () => box({ name: 'Image' }, [add('RECTANGLE', { name: 'background', fills: blue }), add('ELLIPSE', { name: 'dot' })]);
    expect((await result(row([image(), text('Title')]), row([text('Title'), image()]))).changed).toEqual(['Image (moved)']);
  });
  it('names the children that are equal, changed, missing and new', async () => {
    const qty = component('Qty', [text('1')]);
    // Row, Milk and Qty are equal, Box counts for half, SKU and the circle for nothing: 3.5 of 6.
    expect(await result(row([box(), text('Milk'), use(qty), text('SKU')]), row([box({ fills: blue }), text('Milk'), use(qty), add('ELLIPSE', { name: 'Dot' })])))
      .toEqual({ match: 58, equal: ['Text "Milk"', 'Qty'], changed: ['Box'], missing: ['Text "SKU"'], extra: ['Dot'] });
  });
});

describe('one variant for many', () => {
  it('leaves variants that are not alike alone until a person chooses', async () => {
    const icon = () => add('VECTOR', { name: 'v' });
    const old = set('Button', [component('Kind=Primary', [text('Buy')]), component('Kind=Danger', [icon(), icon(), icon(), icon()])]), kit = set('button', [component('Severity=Primary', [text('Buy')])]);
    page.appendChild(old); page.appendChild(kit);
    const to = async (map: any) => (await comparePair(old.id, kit.id, map, () => async () => false))!.pairs.map(p => p.to?.name ?? '');
    expect(await to({})).toEqual(['Severity=Primary', '']);
    expect(await to({ [old.children[0].id]: '', [old.children[1].id]: kit.children[0].id })).toEqual(['', 'Severity=Primary']);
  });
});

describe('an MDB button and a kit button with many variants', () => {
  it('tells how many variants are compared, and counts both sides when both have to be read', async () => {
    const a = set('A', [component('S=1'), component('S=2')]), b = set('B', [component('S=1'), component('S=2'), component('S=3')]), seen: string[] = [];
    page.appendChild(a); page.appendChild(b);
    await comparePair(a.id, b.id, {}, total => { let done = 0; return async n => { done += n; seen.push(`${done} of ${total}`); return false; }; });
    expect(seen).toEqual(['1 of 5', '2 of 5', '3 of 5', '4 of 5', '5 of 5']);
  });
  it('reads only the new variants that the list needs', async () => {
    const read: string[] = [], kit = set('button', ['Primary', 'Danger', 'Info'].map(x => component(`Severity=${x}`, [text('Buy')])));
    for (const v of kit.children) { const t = v.children[0], styles = t.getStyledTextSegments; t.getStyledTextSegments = (...x: any[]) => { read.push(v.name); return styles.apply(t, x); }; }
    const old = set('Button', [component('Variant=Danger', [text('Buy')])]);
    page.name = 'MDB'; put(old, kit);
    const c = (await comparePair(old.id, kit.id, {}, () => async () => false))!;
    expect([c.pairs[0].to!.name, c.pairs[0].listed, read]).toEqual(['Severity=Danger', '', ['Severity=Danger']]);
  });
});

describe('levels', () => {
  it('reads atom, molecule and organism from the components inside, and ignores icons', async () => {
    const icon = component('Icon', [add('VECTOR', { name: 'v', width: 16, height: 16 })], { width: 20, height: 20 });
    const button = component('Button', [Object.assign(use(icon), { width: 20, height: 20 }), text('Buy')], { width: 90, height: 40 }), field = component('Field', [text('Qty'), use(button)], { width: 200, height: 60 }), card = component('Card', [use(field)], { width: 300, height: 400 });
    const level = async (c: any) => levelOf([await snap(c)]);
    expect([await level(button), await level(field), await level(card)]).toEqual(['atom', 'molecule', 'organism']);
  });
});

describe('many pairs at once', () => {
  it('leaves alone the variants that are really different', async () => {
    const a = set('A', [component('S=1', [text('Milk'), box()]), component('S=2', [box({ name: 'Other' }), box(), box()])]);
    const b = set('B', [component('S=1', [text('Milk'), box()]), component('S=2', [text('Total')])]);
    put(a, b, use(a.children[0]), use(a.children[1]));
    const c = (await comparePair(a.id, b.id, { [a.children[1].id]: b.children[1].id }, () => async () => false))!;
    const { uses, kept } = likeUses(c);
    expect([uses.map(u => u.from.name), kept]).toEqual([['S=1'], 1]);
  });
  it('refuses a component that goes in one pair and stays in another', () => {
    expect(clash([{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }])).toBe('b');
    expect(clash([{ from: 'a', to: 'c' }, { from: 'b', to: 'c' }])).toBe('');
  });
});

describe('finding candidates', () => {
  const found = async () => {
    const locals = (await localComponents(() => {}, () => false))!, name = new Map(locals.map(l => [l.node.id, l.node.name]));
    return (await detect(locals, () => {}, async () => false))!.list.map(c => [name.get(c.from), name.get(c.to), c.match, c.uses]);
  };
  const full = (name: string, fill = red, label = 'x') => component(name, [box({ fills: fill }), text(label), text(label)]);
  it('gives the match in %, used ones first, then the highest, whatever the names are', async () => {
    const tile = full('Tile', red, 'Milk'), card = full('Card', red, 'Bread');
    put(tile, card, use(card), use(card), use(tile), full('Badge', blue), component('cart 1', [text('a')]), component('cart 3', [box()]),
      component('Other', [box({}, [box(), text('x'), text('x')]), text('y')]), component('Last', [box({}, [box(), text('x'), text('x')]), add('ELLIPSE')]));
    expect(await found()).toEqual([['Tile', 'Card', 100, 1], ['Badge', 'Card', 87, 0], ['Last', 'Other', 71, 0]]);
  });
  it('suggests the set with more variants, and counts the variants that are the same', async () => {
    const a = set('Old row', [full('S=1'), full('S=2', blue)]), b = set('Row', [full('S=1'), full('S=2', [...red, ...blue]), full('S=3', [...blue, ...red])]);
    put(b, a);
    expect(await found()).toEqual([['Old row', 'Row', 93, 0]]);
  });
  it('does not call unrelated small or empty components duplicates', async () => {
    put(component('A'), component('B'), component('Icon', [add('VECTOR', { fillGeometry: [1] })]), component('Arrow', [add('VECTOR', { fillGeometry: [2] })]));
    expect(await found()).toEqual([]);
  });
  it('lets a component marked OLD go, also when it is used most, and leaves out IDEA', async () => {
    const old = full('⚫ OLD · Card'), fresh = full('Tile'), section = add('SECTION', { name: '⚪ Try-outs' }, [full('Sketch')]);
    put(old, fresh, use(old), use(old), section);
    expect(await found()).toEqual([['⚫ OLD · Card', 'Tile', 100, 2]]);
    expect((await comparePair(fresh.id, old.id, {}, () => async () => false))!.warn).toContain('is marked OLD');
    put(full('OLD: Box', blue), full('OLD: Crate', blue)); fresh.remove();
    expect(await found()).toEqual([]);
  });
  it('leaves out an archived one that is unused, and shows one that is still used', async () => {
    const used = full('UOM 1'), idle = full('UOM 2'), live = full('Selector'); put(add('SECTION', { name: '📦 Archive' }, [used, idle]), live, use(used), use(used));
    const r = (await detect((await localComponents(() => {}, () => false))!, () => {}, async () => false))!;
    expect([r.list.map(c => [c.from, c.to, c.old, c.uses]), r.archived]).toEqual([[[used.id, live.id, 'Archive', 2]], 1]);
    expect((await comparePair(live.id, used.id, {}, () => async () => false))!.warn).toContain('is in the archive');
    expect(retired(full('Archive button'))).toBe('');
  });
  it('still lists an archived one in use when its only match is archived too', async () => {
    const one = full('UOM 1'), two = full('UOM 2'); put(add('SECTION', { name: 'Archive' }, [one, two]), use(one), use(one));
    const r = (await detect((await localComponents(() => {}, () => false))!, () => {}, async () => false))!;
    expect([r.list, r.leftovers]).toEqual([[], [{ id: one.id, uses: 2, old: 'Archive' }]]);
  });
  it('puts a used one before an unused one with a higher match', async () => {
    const less = full('Badge', blue), card = full('Card'); put(card, full('Tile'), less, use(less), use(card), use(card));
    expect((await found()).map(c => [c[2], c[3]])).toEqual([[87, 1], [100, 0]]);
  });
  it('reads a label only at the start of a name', () => {
    expect(['🟡 Cart', 'WIP · Cart', '🟢 WIP Cart', 'OLD price', 'Gold'].map(labelOf)).toEqual(['WIP', 'WIP', 'WIP', null, null]);
  });
  it('goes on when a component set has errors, names it, and does not replace its copies', async () => {
    const fail = () => { throw new Error('in get_componentProperties: Component set for node has existing errors'); };
    const bad = set('Broken', [component('S=1', [text('a')]), component('S=1', [text('b')])]);
    Object.defineProperty(bad, 'componentPropertyDefinitions', { get: fail });
    const part = () => Object.defineProperty(use(bad.children[0]), 'componentProperties', { get: fail });
    const [a, b] = put(row([part(), text('x'), box()]), row([part(), text('y'), box()]), bad);
    const odd = component('Odd', [add('VECTOR')]); Object.defineProperty(odd.children[0], 'fills', { get: fail }); put(odd);
    const locals = (await localComponents(() => {}, () => false))!, r = (await detect(locals, () => {}, async () => false))!;
    expect([r.list.map(c => [c.from, c.to, c.match]), r.broken, r.unread]).toEqual([[[b.id, a.id, 100]], [bad.id], [odd.id]]);
    const [copy] = put(part()), main = copy.main;
    expect((await go(bad, a, false, all, { [bad.children[0].id]: a.id })).skipped.map(s => s.reason)).toContain('Its component set has errors in Figma; repair the set first');
    expect(copy.main).toBe(main);
  });
});

describe('replacing', () => {
  const two = () => put(component('cart 1', [text('a')]), component('cart 3', [text('b')]));
  it('replaces one copy, then the rest, and keeps the old component', async () => {
    const [a, b] = two(), uses = put(use(a), use(a), use(a));
    uses[0].children[0].characters = 'Milk';
    const first = await go(a, b, true);
    expect([first.done, uses.map(u => u.main.name)]).toEqual([[uses[0].id], ['cart 3', 'cart 1', 'cart 1']]);
    expect(uses[0].children[0].characters).toBe('Milk');
    expect((await go(a, b)).done.length).toBe(2);
    const c = (await comparePair(a.id, b.id, {}, () => async () => false))!;
    expect([c.pairs[0].uses.length, a.removed]).toEqual([0, false]);
  });
  it('pairs variants by content, asks when none is close, and uses the one a person chose', async () => {
    const a = set('cart 1', [component('Property 1=Phone', [box(), text('a')]), component('Property 1=Odd', [add('ELLIPSE')])]);
    const b = set('cart 3', [component('Size=Large', [box({ width: 300 }), text('b'), text('d')]), component('Size=Small', [box(), text('c')])]);
    put(a, b); const [u, odd] = put(use(a.children[0]), use(a.children[1]));
    const c = (await comparePair(a.id, b.id, {}, () => async () => false))!;
    expect(c.pairs.map(p => [p.to?.name, p.result?.match])).toEqual([['Size=Small', 100], [undefined, undefined]]);
    expect((await go(a, b)).done).toEqual([u.id]);
    expect([u.main, odd.main]).toEqual([b.children[1], a.children[1]]);
    expect((await go(a, b, false, all, { [a.children[1].id]: b.children[0].id })).skipped[0].reason).toContain('A text would appear');
  });
  it('starts with a copy in a normal design, and never changes a main component that was not ticked', async () => {
    const [a, b] = two(), inner = use(a), [main, u] = put(component('Page', [inner]), use(a));
    expect((await go(a, b, true, new Set())).done).toEqual([u.id]);
    expect((await go(a, b, false, new Set())).skipped[0].reason).toBe('In a main component you did not tick');
    expect(inner.main).toBe(a);
    expect((await go(a, b, false, new Set([main.id]))).done).toEqual([inner.id]);
  });
  it('leaves copies inside an instance alone: they follow', async () => {
    const [a, b] = two(), main = component('Page', [use(a)]), [, copy] = put(main, use(main));
    copy.children[0].swapComponent = () => { throw new Error('override'); };
    expect(await go(a, b)).toMatchObject({ done: [main.children[0].id], skipped: [] });
  });
  it('skips locked copies, lost settings, and copies that are part of the one that stays', async () => {
    const [a, b] = two();
    const [locked, set1] = put(use(a, { locked: true }), use(a, { componentProperties: { 'Show icon#1:2': { type: 'BOOLEAN', value: false } } }));
    a.componentPropertyDefinitions = { 'Show icon#1:2': { type: 'BOOLEAN', defaultValue: true } };
    b.appendChild(use(a));
    const c = (await comparePair(a.id, b.id, {}, () => async () => false))!;
    expect(c.settings).toEqual(['Show icon']);
    expect((await go(a, b)).skipped.map(s => s.reason).sort()).toEqual(['Is part of "cart 3" itself', 'Layer is locked', 'The setting "show icon" would be lost']);
    expect([locked.main, set1.main]).toEqual([a, a]);
  });
  it('refuses to compare a component with itself', async () => {
    const [a] = two();
    await expect(go(a, a)).rejects.toThrow('two different');
  });
});

describe('the whole flow, from panel to plugin', () => {
  it('refuses the rest until one was replaced, asks before a main component changes, and counts what is left', async () => {
    const a = component('cart 1', [text('a')]), b = component('cart 3', [text('b')]), inner = use(a), main = component('Page', [inner]), uses = [use(a), use(a)];
    put(a, b, main, ...uses);
    const sent: any[] = [], f = (globalThis as any).figma;
    Object.assign(f, {
      showUI() {}, on() {}, notify() {}, commitUndo() {}, viewport: { scrollAndZoomIntoView() {} }, ui: { postMessage: (m: any) => sent.push(m) },
      variables: { getLocalVariablesAsync: async () => [], getLocalVariableCollectionsAsync: async () => [] },
    });
    page.selection = [];
    (globalThis as any).__html__ = '';
    await import('../src/plugin/main');
    const ask = async (m: any) => { sent.length = 0; f.ui.onmessage(m); while (!sent.some(x => x.type === 'idle')) await new Promise(r => setTimeout(r, 1)); return sent.filter(x => x.type !== 'busy' && x.type !== 'idle'); };
    const base = { type: 'merge', from: a.id, to: b.id, map: {} };
    expect((await ask({ type: 'locals' }))[0].locals.map((l: any) => l.name)).toEqual(['cart 1', 'cart 3', 'Page']);
    expect(await ask({ ...base, one: false })).toEqual([{ type: 'error', text: 'Replace one instance first and look at it.' }]);
    const [done, now] = await ask({ ...base, one: true });
    expect([done.text.includes('2 left'), now.compared.tried, now.compared.left, page.selection]).toEqual([true, true, 2, [uses[0]]]);
    const [review] = await ask({ ...base, one: false });
    expect([review.type, review.plain, review.mains.map((x: any) => x.name), uses[1].main]).toEqual(['review', 1, ['Page'], a]);
    const last = await ask({ ...review.request, mains: [main.id] });
    expect(last[0].text).toContain('No instances are left in this file.');
    expect([inner.main, uses[1].main, a.removed]).toEqual([b, b, false]);
  });
});

describe('trying on a copy first', () => {
  /** Buttons that count how often they were copied for a trial. */
  const buttons = (labels: string[], from: any) => {
    const tries: string[] = [];
    const list = labels.map(l => {
      const u = use(from), clone = u.clone;
      u.children[0].characters = l;
      u.clone = function () { tries.push(l); return clone.call(this); };
      return u;
    });
    return { list: put(...list), tries };
  };
  it('tries each kind of button once, and another text again', async () => {
    const [a, b] = put(component('Old', [text('Save')]), component('New', [text('Text')], { fills: blue }));
    const { list, tries } = buttons(['Save', 'Save', 'Pay', 'Save', 'Pay'], a);
    expect(await go(a, b)).toMatchObject({ done: list.map(u => u.id), skipped: [] });
    expect(tries).toEqual(['Save', 'Pay']);
    expect(list.map(u => [u.main === b, u.children[0].characters])).toEqual(['Save', 'Save', 'Pay', 'Save', 'Pay'].map(l => [true, l]));
  });
  it('tries again when a setting or the font differs', async () => {
    const [a, b] = put(component('Old', [text('Save')]), component('New', [text('Text')]));
    const { list, tries } = buttons(['Save', 'Save', 'Save'], a);
    list[1].componentProperties = { 'Wide#1:1': { type: 'BOOLEAN', value: true } };
    list[2].children[0].hasMissingFont = true;
    await go(a, b);
    expect(tries).toEqual(['Save', 'Save', 'Save']);
  });
  it('never trusts a kind that failed', async () => {
    const [a, b] = put(component('Old', [text('Save')]), component('New'));
    const { list, tries } = buttons(['Save', 'Save'], a);
    expect((await go(a, b)).skipped.map(s => s.reason)).toEqual(Array(2).fill('Text would be lost: "Save"'));
    expect([tries.length, list.every(u => u.main === a)]).toEqual([2, true]);
  });
});
