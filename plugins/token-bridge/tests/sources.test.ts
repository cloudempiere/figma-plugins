import { beforeEach, describe, expect, it } from 'vitest';
import { pairTexts, pickVariant } from '../src/core/sources';
import { findSources, localComponents, nothingFound, replaceSources, suggestLocal } from '../src/plugin/sources';

import { add, away, component, freshFile, nodes, page, refuseClones, set, text, use } from './fake-figma';

beforeEach(freshFile);
const find = async () => { const f = nothingFound(); await findSources(page.children, f, () => {}, () => false); return [...f.groups.values()]; };
const locals = async () => (await localComponents(() => {}, () => false))!;
const everything = { has: () => true } as unknown as ReadonlySet<string>;
const run = (group: any, to: any, mains = everything) => replaceSources([{ group, to: to?.id ?? null }], mains, async () => false);
const label = (n: any) => n.children[0].characters;

describe('finding external components', () => {
  it('tells a library, a deleted, a lost and a disconnected component apart, and leaves local ones out', async () => {
    const local = component('Card'); page.appendChild(local);
    for (const n of [use(local), use(component('Badge', [], away)), use(component('Old')), use(null), add('FRAME', { name: 'Card', detachedInfo: { type: 'local', componentId: local.id } }), add('FRAME')]) page.appendChild(n);
    expect((await find()).map(g => [g.name, g.origin])).toEqual([['Badge', 'library'], ['Old', 'deleted'], ['Lost', 'missing'], ['Card', 'detached']]);
  });
  it('counts uses inside other components apart', async () => {
    const icon = component('Icon', [], away), row = component('Row', [use(icon)]);
    page.appendChild(row); page.appendChild(use(row));
    expect((await find())[0].uses.map(u => u.nested)).toEqual([false, true]);
  });
});

describe('suggesting', () => {
  it('suggests the same name when every setting in use exists there', async () => {
    const outside = set('Button', [component('Size=Small'), component('Size=Large')], away);
    outside.children.forEach((c: any) => { c.remote = true; });
    page.appendChild(use(outside.children[1]));
    const small = set('Button', [component('Size=Small')]); page.appendChild(small);
    const [g] = await find();
    expect(suggestLocal(g, await locals())).toEqual({ to: '', note: '"Button" in this file has no size "Large"' });
    small.appendChild(component('size=large'));
    expect(suggestLocal(g, await locals()).to).toBe(small.id);
  });
  it('picks the variant and names what would be lost', () => {
    expect(pickVariant({ Size: 'Large', State: 'Default' }, {}, [{ size: 'Small' }, { size: 'large' }])).toEqual({ index: 1, lost: [] });
    expect(pickVariant({ Color: 'Red' }, { Color: 'Blue' }, [{}]).lost).toEqual(['color "Red"']);
    expect(pickVariant({ Color: 'Blue' }, { Color: 'Blue' }, [{}]).lost).toEqual([]);
  });
  it('pairs texts by name, then by order', () => {
    expect(pairTexts([{ name: 'A', text: '1' }, { name: 'B', text: '2' }], [{ name: 'X' }, { name: 'a' }]).pairs).toEqual([['1', { name: 'a' }], ['2', { name: 'X' }]]);
    expect(pairTexts([{ name: 'A', text: '1' }, { name: 'B', text: '2' }], [{ name: 'A' }]).lost).toEqual(['2']);
  });
});

describe('replacing', () => {
  const outsideUse = (label = 'Pay now') => { const u = use(component('Button', [text('Button')], away), { width: 240 }); u.children[0].characters = label; page.appendChild(u); return u; };
  it('keeps text and size, and leaves no trial copy behind', async () => {
    const u = outsideUse(), local = component('Button', [text('Text', 'Title')]); page.appendChild(local);
    const count = page.children.length;
    expect(await run((await find())[0], local)).toMatchObject({ done: 1, resized: [], skipped: [] });
    expect([u.main, label(u), u.width, page.children.length]).toEqual([local, 'Pay now', 240, count]);
    expect(await find()).toEqual([]);
  });
  it('does not touch a layer whose text has no place, or that would get a new text', async () => {
    const u = outsideUse(), main = u.main, empty = component('Button'), two = component('Button', [text('a'), text('b', 'Hint')]);
    page.appendChild(empty); page.appendChild(two);
    u.swapComponent = new Proxy(u.swapComponent, { apply() { throw new Error('touched the design'); } });
    expect((await run((await find())[0], empty)).skipped[0].reason).toBe('Text would be lost: "Pay now"');
    expect((await run((await find())[0], two)).skipped[0].reason).toBe('A text would appear: "b"');
    expect([u.main, label(u)]).toEqual([main, 'Pay now']);
  });
  it('says when the look changed, and not when only a link to a variable did', async () => {
    const paint = (r: number, linked = false) => [{ type: 'SOLID', color: { r, g: 0, b: 0 }, ...(linked && { boundVariables: { color: { id: 'v' } } }) }];
    for (const [mine, count] of [[paint(0.2, true), 0], [paint(0.3), 1]] as const) {
      const u = use(component('Button', [text('Pay', 'Label', { fills: paint(0.2) })], away)); page.appendChild(u);
      const local = component('Button', [text('x', 'Label', { fills: mine })]); page.appendChild(local);
      const r = await run((await find())[0], local);
      expect([r.done, r.restyled.length]).toEqual([1, count]);
    }
  });
  it('skips locked layers', async () => {
    outsideUse().locked = true;
    const local = component('Button', [text('x')]); page.appendChild(local);
    expect((await run((await find())[0], local)).skipped[0].reason).toBe('Layer is locked');
  });
  it('replaces a part found in an instance in the main component, and only when that was ticked', async () => {
    const local = component('Button', [text('x')]), part = use(component('Button', [text('Buy')], away)), row = component('Row', [part]);
    page.appendChild(local); page.appendChild(row);
    const copy = use(row), inner = copy.children[0]; page.appendChild(copy);
    nodes.delete(inner.id); inner.id = `I${copy.id};${part.id}`; nodes.set(inner.id, inner);
    inner.swapComponent = () => { throw new Error('override'); };
    const [g] = await find(), old = part.main;
    const none = await run(g, local, new Set());
    expect([none.done, none.skipped.length, part.main]).toEqual([0, 2, old]);
    expect(await run(g, local, new Set([row.id]))).toMatchObject({ done: 1, followed: 1, skipped: [] });
    expect([part.main, label(part)]).toEqual([local, 'Buy']);
  });
  it.each([[false], [true]])('creates the missing component once, all variants included (Figma refuses copies: %s)', async refuse => {
    refuseClones(refuse);
    const outside = set('Button', [component('Size=Small', [text('s')], away), component('Size=Large', [text('l')], away)], away);
    const a = use(outside.children[1]), b = use(outside.children[0]);
    page.appendChild(a); page.appendChild(b); a.children[0].characters = 'Buy';
    const [g] = await find();
    const r = await run(g, null);
    expect(r).toMatchObject({ done: 2, skipped: [] });
    const made = nodes.get(r.created[0]);
    expect([made.name, made.type, made.children.map((c: any) => c.name), made.parent.name]).toEqual(['Button', 'COMPONENT_SET', ['Size=Small', 'Size=Large'], 'Components from libraries']);
    expect([a.main, b.main, label(a)]).toEqual([made.children[1], made.children[0], 'Buy']);
    page.appendChild(use(outside.children[0]));
    const [again] = await find();
    expect(suggestLocal(again, await locals()).to).toBe(made.id);
    expect((await run(again, null)).created).toEqual([made.id]);
  });
  it('keeps the settings of a component Figma refuses to copy, and adds them to one made earlier', async () => {
    refuseClones(true);
    const icon = () => add('VECTOR', { name: 'icon' });
    const outside = set('Button', [component('Size=Small', [icon(), text('s')], away), component('Size=Large', [icon(), text('l')], away)], { ...away, componentPropertyDefinitions: {
      Size: { type: 'VARIANT', defaultValue: 'Small' }, 'Show Icon#1:1': { type: 'BOOLEAN', defaultValue: true }, 'Text#1:2': { type: 'TEXT', defaultValue: 'Button' } } });
    for (const v of outside.children) { v.children[0].componentPropertyReferences = { visible: 'Show Icon#1:1' }; v.children[1].componentPropertyReferences = { characters: 'Text#1:2' }; }
    page.appendChild(use(outside.children[0]));
    const made = nodes.get((await run((await find())[0], null)).created[0]);
    const names = () => Object.keys(made.componentPropertyDefinitions).map(k => k.replace(/#.*/, ''));
    const links = () => made.children.map((v: any) => v.children.map((n: any) => Object.keys(n.componentPropertyReferences ?? {})));
    const all = [['visible'], ['characters']];
    expect([names(), links()]).toEqual([['Show Icon', 'Text'], [all, all]]);
    // As versions before 0.20.1 made it.
    made.componentPropertyDefinitions = {};
    for (const v of made.children) for (const n of v.children) n.componentPropertyReferences = null;
    page.appendChild(use(outside.children[0]));
    await run((await find())[0], made);
    expect([names(), links()]).toEqual([['Show Icon', 'Text'], [all, all]]);
    page.appendChild(use(outside.children[0]));
    await run((await find())[0], made);
    expect(names()).toEqual(['Show Icon', 'Text']);
  });
  it('makes a component from the first use when nothing else is left', async () => {
    const u = use(null); u.appendChild(text('Hello')); page.appendChild(u);
    const r = await run((await find())[0], null);
    expect([r.done, u.main.id, label(u)]).toEqual([1, r.created[0], 'Hello']);
  });
  it('connects a disconnected copy again only when it still looks the same', async () => {
    const card = component('Card', [text('Title')]); page.appendChild(card);
    const info = { type: 'local', componentId: card.id };
    const same = add('FRAME', { name: 'Card', detachedInfo: info, x: 7, relativeTransform: 'here' }, [text('My title')]);
    const other = add('FRAME', { name: 'Card', detachedInfo: info }, [text('My title', 'Label', { fills: ['red'] })]);
    page.appendChild(same); page.appendChild(other);
    const [g] = await find(), place = page.children.indexOf(same);
    expect(suggestLocal(g, await locals()).to).toBe(card.id);
    const r = await run(g, card);
    expect([r.done, r.skipped.map(s => s.reason)]).toEqual([1, ['Looks different from "Card"; connect it by hand']]);
    const now = page.children[place];
    expect([now.type, now.main, label(now), now.relativeTransform, same.removed, other.removed]).toEqual(['INSTANCE', card, 'My title', 'here', true, false]);
  });
});
