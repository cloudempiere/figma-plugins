import { beforeEach, describe, expect, it } from 'vitest';
import type { UiRow } from '../src/messages';
import * as file from './fake-figma';
import { add, component, nodes, page, set, text, use, variable, vector, words } from './fake-figma';
import { startPlugin, type Plugin } from './start-plugin';

let p: Plugin;
const put = (...list: any[]) => { list.forEach(n => page.appendChild(n)); return list; };
const px = (paddingLeft: number, more: any = {}) => ({ layoutMode: 'HORIZONTAL', paddingLeft, paddingRight: 0, paddingTop: 0, paddingBottom: 0, itemSpacing: 0, ...more });
beforeEach(async () => { p = await startPlugin(); });

describe('found in the review of 27 Dec 2026', () => {
  it('replaces the instance that was checked, although "Show in Figma" selected something else since', async () => {
    const a = component('Old', [text('a')]), b = component('New', [text('b')]), first = use(a), inside = use(a), main = component('Page', [first, inside]), loose = use(a);
    put(a, b, main, loose);
    p.select(inside);
    const { request, mains } = await p.get('review', { type: 'merge', from: a.id, to: b.id, map: {}, one: true });
    await p.ask({ type: 'show-nodes', nodeIds: [mains[0].id] });
    p.select(main);
    await p.ask({ ...request, mains: [main.id] } as any);
    expect([first.main.name, inside.main.name, loose.main.name]).toEqual(['Old', 'New', 'Old']);
    // The next request goes by the selection again.
    p.select(loose);
    await p.ask({ type: 'merge', from: a.id, to: b.id, map: {}, one: true });
    expect(loose.main.name).toBe('New');
  });
  it('reads the file once when it replaces one button on a page, and again when its copies change too', async () => {
    const a = component('Old', [text('a')]), b = component('New', [text('b')]), inside = use(a), main = component('Page', [inside]), loose = use(a), all = a.getInstancesAsync;
    let reads = 0;
    a.getInstancesAsync = () => { reads++; return all.call(a); };
    put(a, b, main, loose);
    p.select(loose);
    const m = { type: 'merge', from: a.id, to: b.id, map: {}, one: true } as const;
    expect([(await p.get('compared', m)).compared!.left, reads]).toEqual([1, 1]);
    p.select(inside); reads = 0;
    const { request } = await p.get('review', m);
    expect([(await p.get('compared', { ...request, mains: [main.id] } as any)).compared!.left, reads]).toEqual([0, 3]);
  });
  it('does not read the other instances again after it replaced one button on a page', async () => {
    const [small, large] = ['Size=Small', 'Size=Large'].map(n => component(n, [text('a')])), a = set('Old', [small, large]), b = component('New', [text('b')]), loose = use(small), other = use(large);
    put(a, b, loose, other);
    const page = other.parent, swap = loose.swapComponent;
    let reads = 0;
    Object.defineProperty(other, 'parent', { configurable: true, get: () => { reads++; return page; } });
    loose.swapComponent = (x: any) => { swap.call(loose, x); reads = 0; };
    p.select(loose);
    const { compared } = await p.get('compared', { type: 'merge', from: a.id, to: b.id, map: { [small.id]: b.id, [large.id]: b.id }, one: true });
    expect([compared!.left, compared!.pairs.map(x => x.uses), compared!.tried, reads]).toEqual([1, [0, 1], true, 0]);
  });
  it('links a hidden layer of an instance, although an icon search made Figma skip hidden layers', async () => {
    const main = component('Card', [add('FRAME', { name: 'Hidden', visible: false, ...px(8) })]);
    const copy = use(main);
    copy.children[0].id = `I${copy.id};${main.children[0].id}`; nodes.set(copy.children[0].id, copy.children[0]);
    Object.assign(copy.children[0], px(8, { visible: false }));
    put(copy); const other = add('PAGE', { name: 'Parts' }); other.appendChild(main); (globalThis as any).figma.root.children.push(other);
    const { rows } = await p.get('result', { type: 'scan', where: 'page', hidden: true, libraries: false });
    await p.ask({ type: 'icons', where: 'page' });
    const picks = rows.map(r => ({ rowId: r.id, target: r.target! }));
    const { request } = await p.get('review', { type: 'apply', from: 'scan', picks });
    const done = await p.get('done', { ...request, mains: [main.id] } as any);
    expect([done.skipped, main.children[0].boundVariables.paddingLeft?.type]).toEqual([[], 'VARIABLE_ALIAS']);
  });
});

/** Shown at the bottom of Figma. */
const notes = () => file.notes;
const figma = () => (globalThis as any).figma;
const red = { type: 'SOLID', color: { r: 1, g: 0, b: 0 } }, MD = [[4, 6, -1], [2, 4, -2]].map(([y, radius, spread]) => ({ type: 'DROP_SHADOW', visible: true, offset: { x: 0, y }, radius, spread, color: { r: 0, g: 0, b: 0, a: 0.1 } }));
const card = (more: any = {}, kids: any[] = []) => add('FRAME', { name: 'Card', ...px(8), ...more }, kids);
const page2 = (name: string, ...kids: any[]) => { const x = add('PAGE', { name, selection: [] }, kids); figma().root.children.push(x); return x; };
const scanPage = (more = {}) => p.get('result', { type: 'scan', where: 'page', hidden: false, libraries: false, ...more });
const pickAll = (rows: UiRow[]) => rows.filter(r => r.target).map(r => ({ rowId: r.id, target: r.target! }));
const iconSet = (...names: string[]) => set('Icon', names.map(v => component(`Size=Large, Variant=${v}`, [vector([red])], { width: 16, height: 16 })), { width: 900, height: 900 });

describe('Scan', () => {
  it('asks for layers when there are none', async () => {
    expect(await p.ask({ type: 'scan', where: 'selection', hidden: false, libraries: false })).toEqual([{ type: 'error', text: 'Select one or more layers first.' }]);
    expect(await p.ask({ type: 'scan', where: 'page', hidden: false, libraries: false })).toEqual([{ type: 'error', text: 'This page is empty.' }]);
  });
  it('lists values, links them, and leaves nothing to do', async () => {
    variable('spacing/two', 8);
    put(card(), card({}, [words('Hello', { fontSize: 15 })]));
    const { rows, where, layers } = await scanPage();
    expect([where, layers, rows.find(r => r.kind === 'padding')]).toMatchObject(['page "Cart"', 3, { target: { name: 'spacing/two' }, exact: true, layers: 2 }]);
    const all = await p.ask({ type: 'apply', from: 'scan', picks: [...pickAll(rows), { rowId: 'gone', target: { type: 'existing', id: 'x', name: 'x' } }] });
    const [done, after] = all as any[];
    expect(done.skipped).toEqual([]);
    expect(done.text).toBe(`Linked ${rows.reduce((n, r) => n + r.layers, 0)} values. Undo in Figma reverts all of it.`);
    expect([after.rows, done.skipped, file.undos]).toEqual([[], [], 2]);
    expect(page.children[0].boundVariables.paddingLeft.id).toBe(page.children[1].boundVariables.paddingLeft.id);
  });
  it('reads library variables when asked, and says how many failed', async () => {
    variable('from library', 1);
    file.library.push(...['spacing/lib', 'flag', 'gone'].map((name, i) => ({ id: `L${i}`, key: `k${i}`, name, remote: true, resolvedType: name === 'flag' ? 'BOOLEAN' : 'FLOAT', broken: name === 'gone', valuesByMode: { m: 8 }, variableCollectionId: 'far', scopes: ['ALL_SCOPES'], codeSyntax: {} })));
    put(card());
    const { vars } = await scanPage({ libraries: true });
    expect([vars.map(v => v.name), notes()]).toEqual([['from library', 'spacing/lib'], ['1 library variables could not be loaded']]);
    // Kept when the variables are read again.
    expect((await scanPage()).vars.length).toBe(2);
    file.library.pop();
    await scanPage({ libraries: true });
    expect(notes().length).toBe(1);
  });
  it('keeps the earlier list when a scan is cancelled', async () => {
    put(card(), card());
    await scanPage();
    p.cancelAt(/^Scanning… 1/);
    expect(await p.ask({ type: 'scan', where: 'page', hidden: true, libraries: false })).toEqual([]);
    expect(notes()).toEqual(['Scan cancelled']);
    expect(await p.get('result', { type: 'base', base: 14 })).toMatchObject({ base: 14, where: 'page "Cart"' });
  });
  it('remembers a base size that was chosen before the first scan', async () => {
    expect(await p.ask({ type: 'base', base: 14 })).toEqual([]);
    put(card());
    p.select(...page.children);
    expect(await p.get('result', { type: 'scan', where: 'selection', hidden: false, libraries: false })).toMatchObject({ base: 14, where: '1 selected' });
  });
  it('shows the layers of a row, and the main component of one in an instance', async () => {
    const main = component('Card', [card()], { name: 'Card' }); page2('Parts', main);
    const [copy] = put(use(main)); copy.children[0].paddingLeft = 8; copy.children[0].layoutMode = 'HORIZONTAL';
    const { rows } = await scanPage(), rowId = rows[0].id;
    await p.ask({ type: 'show', rowId, from: 'scan' });
    expect(page.selection).toEqual([copy.children[0]]);
    await p.ask({ type: 'show-main', rowId, from: 'scan' });
    expect([figma().currentPage.name, figma().currentPage.selection]).toEqual(['Parts', [main]]);
    expect(await p.ask({ type: 'show', rowId: 'nope', from: 'replace' })).toEqual([]);
    main.remote = true;
    await p.ask({ type: 'show-main', rowId, from: 'scan' });
    copy.main = null;
    await p.ask({ type: 'show-main', rowId, from: 'scan' });
    copy.children[0].remove();
    await p.ask({ type: 'show-main', rowId, from: 'scan' });
    await p.ask({ type: 'show', rowId, from: 'scan' });
    expect(notes()).toEqual(['"Card" lives in a library. Fix it in the library file.', 'Main component not found', 'Main component not found', 'Those layers no longer exist. Scan again.']);
  });
  it('says when more layers are on another page', async () => {
    const [a] = put(card()), b = card(); page2('Two', b);
    await p.ask({ type: 'show-nodes', nodeIds: [a.id, b.id] });
    expect([page.selection, notes()]).toEqual([[a], ['Showing 1 on "Cart"; 1 more in this file']]);
  });
  it('links the main component after it was ticked, and the copies follow', async () => {
    const main = component('Card', [], px(8)); page2('Parts', main);
    const [one, two] = put(use(main, px(8)), use(main, px(8)));
    const { rows } = await scanPage();
    const review = await p.get('review', { type: 'apply', from: 'scan', picks: pickAll(rows) });
    expect(review).toMatchObject({ plain: 0, mains: [{ id: main.id, name: 'Card', page: 'Parts', layers: 1, copies: 2, what: ['8px → spacing/2'] }] });
    const done = await p.get('done', { ...review.request, mains: [main.id] } as any);
    expect(done.text).toBe('Linked 1 value. 1 in instances followed their main component. Undo in Figma reverts all of it.');
    expect([!!main.boundVariables.paddingLeft, one.boundVariables, two.boundVariables]).toEqual([true, {}, {}]);
  });
  it('scans again when a layer inside a main component of the page changed', async () => {
    const main = component('Card', [], px(8)); put(main, use(main, px(0)));
    const { rows } = await scanPage(), { request } = await p.get('review', { type: 'apply', from: 'scan', picks: pickAll(rows) });
    const all = await p.ask({ ...request, mains: [main.id] } as any);
    expect(all.map(m => m.type)).toEqual(['done', 'result', 'result']);
    p.cancelAt(/Looking for main/);
    main.paddingLeft = 16; main.boundVariables = {};
    expect(await p.ask({ type: 'apply', from: 'scan', picks: pickAll((await scanPage()).rows) })).toEqual([]);
    expect(notes()).toEqual(['Cancelled; nothing was changed']);
  });
  it('does not count copies when very many components would change', async () => {
    put(...Array.from({ length: 41 }, (_, i) => component(`Card ${i}`, [], px(8))));
    const { mains } = await p.get('review', { type: 'apply', from: 'scan', picks: pickAll((await scanPage()).rows) });
    expect([mains.length, mains[0].copies]).toEqual([41, null]);
  });
  it('stops halfway, and reports what could not be linked', async () => {
    const gone = variable('spacing/gone', 8), [a, b] = put(card(), card({ paddingLeft: 16 }));
    const { rows } = await scanPage();
    p.cancelAt(/^Applying… 1/);
    expect((await p.get('done', { type: 'apply', from: 'scan', picks: pickAll(rows) })).text).toBe('Stopped. Linked 1 value. Undo in Figma reverts all of it.');
    expect([a, b].filter(n => n.boundVariables.paddingLeft).length).toBe(1);
    const left = (await scanPage()).rows;
    file.variables.delete(gone.id);
    const target = { type: 'existing' as const, id: 'unknown', name: 'x' };
    expect((await p.get('done', { type: 'apply', from: 'scan', picks: left.map(r => ({ rowId: r.id, target })) })).skipped).toMatchObject([{ reason: 'Variable no longer exists', count: 1 }]);
  });
  it('allows another look only when a person chose the variable', async () => {
    const [a] = put(card({ paddingLeft: 10 })), v = variable('spacing/own', 12);
    const [r] = (await scanPage()).rows;
    await p.ask({ type: 'apply', from: 'scan', picks: [{ rowId: r.id, target: { type: 'existing', id: v.id, name: v.name } }] });
    expect(a.paddingLeft).toBe(12);
    const [b] = put(card({ paddingLeft: 40, name: 'b' })), row = (await scanPage()).rows[0];
    const token = { ...(row.target as any).token ?? {}, name: 'spacing/mine', type: 'FLOAT', value: 44, scopes: ['GAP'], code: 'x', tier: 'primitive' };
    await p.ask({ type: 'apply', from: 'scan', picks: [{ rowId: row.id, target: { type: 'create', token } }] });
    expect(b.paddingLeft).toBe(44);
  });
});

describe('Scan, selected layers', () => {
  it('lists linked values too, and reads the selection again after a change', async () => {
    const v = variable('spacing/two', 8), other = variable('spacing/three', 12), style = words('Hi', { textStyleId: 's' });
    const [a, b] = put(card({}, [style]), card());
    a.setBoundVariable('paddingLeft', v);
    p.select(a, b);
    const { rows, layers } = await p.get('inspected', { type: 'inspect', deep: true });
    expect([layers, rows.find(r => r.value === 8 && r.linkedTo)?.linkedTo, rows.find(r => r.kind === 'font-size')?.linkedTo]).toEqual([3, 'spacing/two', 'a style']);
    const row = rows.find(r => r.linkedTo === 'spacing/two')!;
    const all = await p.ask({ type: 'apply', from: 'replace', picks: [{ rowId: row.id, target: { type: 'existing', id: other.id, name: other.name } }] });
    expect([a.paddingLeft, all.map(m => m.type)]).toEqual([12, ['done', 'inspected']]);
    await p.ask({ type: 'show', rowId: rows[0].id, from: 'replace' });
    await p.ask({ type: 'stop-inspect' });
    expect(await p.ask({ type: 'apply', from: 'replace', picks: [] })).toMatchObject([{ type: 'done', text: 'Linked 0 values. Undo in Figma reverts all of it.' }]);
  });
  it('shows a link to a variable that no longer exists', async () => {
    const [a] = put(card({ boundVariables: { paddingLeft: { id: 'lost' } } }));
    p.select(a);
    expect((await p.get('inspected', { type: 'inspect', deep: false })).rows[0].linkedTo).toBe('a variable');
  });
  it('drops the rows when the selection changes while reading', async () => {
    const list = put(card(), card());
    p.select(...list);
    p.hear(m => { if (m.type === 'busy' && /^Reading… 1/.test(m.text)) { p.hear(() => {}); p.select(list[0]); } });
    expect(await p.get('inspected', { type: 'inspect', deep: true })).toMatchObject({ rows: [], layers: 0 });
  });
  it('tells the panel how much is selected', async () => {
    put(card());
    p.select(...page.children);
    expect(await p.ask({ type: 'ready' })).toEqual([{ type: 'selection', count: 1 }]);
  });
});

describe('Icons', () => {
  it('asks for a selection, and forgets half a search', async () => {
    expect(await p.ask({ type: 'icons', where: 'selection' })).toMatchObject([{ type: 'error' }]);
    const icons = iconSet('Home', 'Trash'); put(...icons.children.map((c: any) => use(c)));
    p.cancelAt(/icons… [12] found/);
    expect(await p.get('icons', { type: 'icons', where: 'page' })).toEqual({ type: 'icons', where: '', icons: [] });
    expect(notes()).toEqual(['Search cancelled']);
  });
  it('searches the whole file, draws the new icon once, and every copy follows', async () => {
    const icons = iconSet('Trash'); page2('Parts', icons); const [a] = put(use(icons.children[0]));
    const { icons: found, where } = await p.get('icons', { type: 'icons', where: 'file' });
    expect([where, found]).toMatchObject(['whole file', [{ mdb: 'Trash', mains: 1, uses: 1 }]]);
    await p.ask({ type: 'show-icon', mdb: 'Trash' });
    expect(page.selection).toEqual([a]);
    expect(await p.ask({ type: 'show-icon', mdb: 'nope' })).toEqual([]);
    const picks = [{ mdb: 'Trash', to: 'trash' }, { mdb: 'nope', to: 'x' }];
    const { request, mains } = await p.get('review', { type: 'swap-icons', picks });
    expect(mains[0].what).toEqual(['Trash → trash']);
    const all = await p.ask({ ...request, mains: [mains[0].id] } as any);
    expect(all).toMatchObject([{ text: 'Redrew 1 icon component; instances follow. 1 followed their component. Undo in Figma reverts all of it.', skipped: [] }, { type: 'icons', icons: [] }]);
    expect(icons.children[0].description).toContain('Lucide: trash');
  });
  it('points icons of a library at the icons of this file', async () => {
    const lib = iconSet('Trash', 'Home'), own = iconSet('Trash', 'Home');
    lib.children.forEach((c: any) => { c.remote = true; });
    page2('Parts', own); const list = put(...lib.children.map((c: any) => use(c)));
    await p.ask({ type: 'icons', where: 'page' });
    const picks = [{ mdb: 'Trash', to: 'trash' }, { mdb: 'Home', to: 'house' }], { request } = await p.get('review', { type: 'swap-icons', picks });
    expect((await p.get('done', { ...request, mains: [own.id] } as any)).text).toBe('Redrew 2 icon components; instances follow. Swapped 2 icons. Undo in Figma reverts all of it.');
    expect(list.map(n => n.main)).toEqual(own.children);
  });
  it('stops when asked, before or during the swap', async () => {
    const own = iconSet('Trash', 'Home'); put(own, use(own.children[0]));
    await p.ask({ type: 'icons', where: 'page' });
    const picks = [{ mdb: 'Trash', to: 'trash' }, { mdb: 'Home', to: 'house' }];
    p.cancelAt(/page 1 of 1/);
    expect(await p.ask({ type: 'swap-icons', picks })).toEqual([]);
    p.cancelAt(/^Looking for the icon components in this file…$/);
    expect(await p.ask({ type: 'swap-icons', picks })).toEqual([]);
    expect(notes()).toEqual(['Cancelled; nothing was changed', 'Cancelled; nothing was changed']);
    p.cancelAt(/^Swapping icons… 1/);
    expect((await p.get('done', { type: 'swap-icons', picks, mains: [own.id] })).text).toMatch(/^Stopped\. Redrew 1 icon component;/);
    // One that comes from a library.
    const lib = iconSet('Home'); lib.children[0].remote = true; put(use(lib.children[0]));
    await p.ask({ type: 'icons', where: 'page' });
    expect((await p.get('done', { type: 'swap-icons', picks: [picks[1]], mains: [own.id] })).text).toContain('Swapped 1 icon.');
  });
  it('reads only real pages of the file', async () => {
    figma().root.children.push(add('FRAME'));
    put(use(iconSet('Home').children[0]));
    expect((await p.get('icons', { type: 'icons', where: 'file' })).icons.length).toBe(1);
  });
});

describe('External', () => {
  const far = (name: string, kids: any[] = []) => component(name, kids, { remote: true });
  it('asks for a selection, and forgets half a search', async () => {
    expect(await p.ask({ type: 'sources', where: 'selection' })).toMatchObject([{ type: 'error' }]);
    put(use(far('Chip')), use(far('Tag')));
    for (const at of [/page 1 of 1/, /external components… 1/]) { p.cancelAt(at); expect(await p.get('sources', { type: 'sources', where: 'page' })).toMatchObject({ sources: [], where: '' }); }
    expect(notes()).toEqual(['Search cancelled', 'Search cancelled']);
  });
  it('lists them, shows them, and replaces them with one of this file or a new copy', async () => {
    const chip = far('Chip', [text('a')]), tag = far('Tag', [text('b')]), own = component('Chip', [text('x')]);
    page2('Parts', own); const list = put(use(chip), use(chip), use(tag));
    const { sources, locals } = await p.get('sources', { type: 'sources', where: 'file' });
    expect([sources.map(s => [s.name, s.origin, s.uses, s.to]), locals.map(l => l.name)]).toEqual([[['Chip', 'library', 2, own.id], ['Tag', 'library', 1, '']], ['Chip']]);
    await p.ask({ type: 'show-source', key: sources[0].key });
    expect(page.selection).toEqual(list.slice(0, 2));
    expect(await p.ask({ type: 'show-source', key: 'nope' })).toEqual([]);
    const done = await p.get('done', { type: 'replace-sources', picks: [{ key: sources[0].key, to: own.id }, { key: sources[1].key, to: null }, { key: 'nope', to: null }] });
    expect(done.text).toBe('1 component is now in this file. Replaced 3 uses. Undo in Figma reverts all of it.');
    expect([list[0].main, list[2].main.name, list[2].main.remote, list[2].children[0].characters]).toEqual([own, 'Tag', false, 'b']);
  });
  it('asks first for one inside a main component, and names what replaces it', async () => {
    const chip = far('Chip'), own = component('Chip'), main = component('Card', [use(chip)]);
    put(own, main, use(main));
    main.parent.children[2].children[0].id = `I${main.parent.children[2].id};${main.children[0].id}`;
    nodes.set(main.parent.children[2].children[0].id, main.parent.children[2].children[0]);
    const { sources: [s] } = await p.get('sources', { type: 'sources', where: 'page' });
    for (const [to, words] of [[own.id, 'Chip → Chip from this file'], [null, 'Chip → a new component in this file'], ['gone', 'Chip → component in this file']] as const)
      expect((await p.get('review', { type: 'replace-sources', picks: [{ key: s.key, to }] })).mains).toMatchObject([{ name: 'Card', what: [words] }]);
    const done = await p.get('done', { type: 'replace-sources', picks: [{ key: s.key, to: own.id }], mains: [main.id] });
    expect([main.children[0].main, done.text]).toEqual([own, 'Replaced 1 use. 1 followed their component. Undo in Figma reverts all of it.']);
  });
  it('makes two, reports a new size, and stops when asked', async () => {
    const a = far('Chip'), b = far('Tag'), list = put(use(a, { width: 300 }), use(b));
    const { sources } = await p.get('sources', { type: 'sources', where: 'page' }), picks = sources.map(s => ({ key: s.key, to: null }));
    list[0].resize = () => {}; // Figma refuses this size
    p.cancelAt(/^Replacing… 1/);
    const done = await p.get('done', { type: 'replace-sources', picks });
    expect(done.text).toBe('Stopped. 2 components are now in this file. Replaced 1 use. Undo in Figma reverts all of it.');
  });
});

describe('Duplicates', () => {
  const pair = () => { const a = component('Old', [text('a')]), b = component('New', [text('b')]); put(a, b); return [a, b]; };
  const merge = (a: any, b: any, one: boolean) => ({ type: 'merge' as const, from: a.id, to: b.id, map: {}, one });
  it('can be cancelled while reading, while looking and while comparing', async () => {
    const [a, b] = pair();
    p.cancelAt(/page 1 of 1/); expect(await p.ask({ type: 'locals' })).toEqual([]);
    p.cancelAt(/^Looking for duplicates/); expect(await p.ask({ type: 'locals' })).toEqual([]);
    p.cancelAt(/^Comparing/); expect(await p.ask({ type: 'compare', from: a.id, to: b.id, map: {} })).toEqual([]);
    p.cancelAt(/^Comparing/); expect(await p.ask(merge(a, b, true))).toEqual([]);
    p.cancelAt(/^Comparing/); expect(await p.ask({ type: 'merge-all', picks: [{ from: a.id, to: b.id }] })).toEqual([]);
    expect(notes()).toEqual(['Cancelled', 'Cancelled', ...Array(3).fill('Cancelled; nothing was changed')]);
  });
  it('says where the instances are, the largest group first', async () => {
    const [a, b] = pair(), card = component('Size=S', [use(a), use(a)]);
    const at = async () => (await p.get('compared', { type: 'compare', from: a.id, to: b.id, map: {} })).compared!.pairs[0].places.map(x => [x.name, x.page, x.copy, x.ids.length]);
    const loose = use(a), copy = use(null, { name: 'Card' });
    copy.appendChild(use(a)); copy.appendChild(use(a)); copy.appendChild(use(a));
    put(set('Card', [card]), copy, loose, add('FRAME', { name: 'Shop' }, [add('FRAME', { name: 'Row' }, [use(a)])]));
    a.getInstancesAsync = async () => page.findAllWithCriteria({ types: ['INSTANCE'] }).filter((n: any) => n.main === a);
    expect(await at()).toEqual([['Card', page.name, true, 3], ['Card', page.name, false, 2], [page.name, page.name, false, 1], ['Shop', page.name, false, 1]]);
  });
  it('finds them, compares variants of a set, and says when nothing is there to replace', async () => {
    const a = set('Chip', [component('State=On', [text('a')]), component('State=Off', [text('a')])]), b = component('Tag', [text('a')]);
    put(a, b);
    expect(await p.get('locals', { type: 'locals' })).toMatchObject({ locals: [{ name: 'Chip', mdb: null }, { name: 'Tag' }] });
    const { compared } = await p.get('compared', { type: 'compare', from: b.id, to: a.id, map: { [b.id]: a.children[1].id } });
    expect(compared).toMatchObject({ fromName: 'Tag', toName: 'Chip', left: 0, pairs: [{ to: a.children[1].id, uses: 0 }], variants: [{ name: 'State=On' }, { name: 'State=Off' }] });
    expect(await p.ask({ type: 'merge', from: b.id, to: a.id, map: {}, one: true })).toEqual([{ type: 'error', text: expect.stringMatching(/^There is no instance to replace/) }]);
  });
  it('says why the selected one is not replaced', async () => {
    const [a, b] = pair(), holder = component('Card', [use(a)]), outer = use(holder); put(holder, outer);
    p.select(outer.children[0]);
    expect(await p.ask(merge(a, b, true))).toEqual([{ type: 'error', text: 'The selected one was not replaced, and nothing was changed. It is inside an instance and follows its main component. Select it there.' }]);
  });
  it('counts what is left when it is stopped, and what could not be replaced', async () => {
    const [a, b] = pair(), list = put(use(a), use(a), use(a, { locked: true }), use(a));
    await p.ask(merge(a, b, true));
    p.cancelAt(/^Replacing… 1/);
    const [done, now] = await p.ask(merge(a, b, false)) as any[];
    expect([done.text, now.compared.left]).toEqual(['Stopped. Replaced 1 instance of "Old". 2 left. Undo in Figma reverts this step.', 2]);
    const last = await p.get('done', merge(a, b, false));
    expect([last.skipped, list[2].main]).toMatchObject([[{ reason: 'Layer is locked', count: 1 }], a]);
    // Cancelled while counting: the change itself is done.
    list[2].locked = false;
    let seen = 0;
    p.hear(m => { if (m.type === 'busy' && m.text.startsWith('Comparing…') && ++seen > 4) p.tell({ type: 'cancel' }); if (m.type === 'busy' && /^Replacing/.test(m.text)) seen = 9; });
    expect((await p.ask(merge(a, b, false))).map(m => (m as any).text)).toEqual(['Replaced 1 instance of "Old". Undo in Figma reverts this step.']);
  });
  it('replaces several pairs at once, asks for main components, and leaves different ones alone', async () => {
    const [a, b] = pair(), c = component('C', [text('c'), vector([red])]), d = component('D', [text('d'), vector([red])]), other = component('X', [add('FRAME'), add('FRAME'), add('FRAME')]);
    const card = component('Card', [use(c)]); put(c, d, other, card, use(a), use(a), use(c));
    const picks = [{ from: a.id, to: b.id }, { from: c.id, to: d.id }];
    expect(await p.ask({ type: 'merge-all', picks: [picks[0], { from: b.id, to: a.id }] })).toMatchObject([{ type: 'error', text: expect.stringMatching(/^One component goes/) }]);
    expect(await p.ask({ type: 'merge-all', picks: [{ from: other.id, to: b.id }] })).toMatchObject([{ type: 'error', text: expect.stringMatching(/really different/) }]);
    expect((await p.get('review', { type: 'merge-all', picks })).mains).toMatchObject([{ name: 'Card', what: ['C → D'] }]);
    const all = await p.ask({ type: 'merge-all', picks, mains: [card.id] }) as any[];
    expect(all.map(m => m.type)).toEqual(['left', 'done']);
    expect([all[0].left, all[1].text]).toEqual([{ [a.id]: 0, [c.id]: 0 }, 'Replaced 4 instances in 2 pairs. Undo in Figma reverts this step.']);
  });
  it('stops several pairs, and says how many were left alone', async () => {
    const [a, b] = pair(), wide = component('Wide', [add('FRAME'), add('FRAME'), add('FRAME')]); put(wide, use(a), use(a), use(wide));
    p.cancelAt(/^Replacing… 1/);
    const done = await p.get('done', { type: 'merge-all', picks: [{ from: wide.id, to: b.id }, { from: a.id, to: b.id }] });
    expect(done.text).toBe('Stopped. Replaced 1 instance in 2 pairs. 1 left alone, because their variant is really different. Undo in Figma reverts this step.');
  });
  it('selects the replaced one before the undo step closes, so one undo reverts both', async () => {
    const [a, b] = pair(), [one] = put(use(a), use(a)), seen: string[][] = [];
    const figma = (globalThis as any).figma, commit = figma.commitUndo;
    figma.commitUndo = () => { commit(); seen.push(page.selection.map((n: any) => n.id)); };
    await p.ask(merge(a, b, true));
    expect([one.main, seen]).toEqual([b, [[], [one.id]]]);
  });
  it('corrects one of our own buttons, only when it is selected', async () => {
    const spacing = px(4, { paddingRight: 4, paddingTop: 2, paddingBottom: 2, itemSpacing: 4 });
    const ours = set('Button', [component('severity=primary, variant=filled, size=normal, state=normal, iconPos=left', [text('Button', 'label')], spacing)]);
    const [, b] = put(ours, use(ours.children[0], { ...spacing, paddingLeft: 30 }), use(ours.children[0], { ...spacing, locked: true }));
    expect(await p.ask(merge(ours, ours, true))).toEqual([{ type: 'error', text: 'First select one of our buttons in Figma.' }]);
    p.select(b);
    expect((await p.get('done', merge(ours, ours, true))).text).toBe('Corrected 1 button. Undo in Figma reverts this step.');
    expect([b.paddingLeft, page.selection]).toEqual([4, [b]]);
    p.select(page.children[2]);
    expect(await p.get('done', merge(ours, ours, true))).toMatchObject({ text: 'Corrected 0 buttons.', skipped: [{ reason: 'Layer is locked' }] });
  });
});

describe('Start', () => {
  it('counts what the page still needs', async () => {
    const icons = iconSet('Trash', 'Facebook'); page2('Parts', icons);
    put(card(), ...icons.children.map((c: any) => use(c)), add('FRAME', { effects: MD }));
    expect((await p.get('checked', { type: 'check' })).page).toEqual({ where: 'Cart', icons: 1, iconsOpen: 1, variables: 0, values: 2, ready: 1, shadows: 1 });
  });
  it('can be cancelled at each step', async () => {
    const icons = iconSet('Trash'); page2('Parts', icons); put(card(), use(icons.children[0]), add('FRAME', { effects: MD }));
    for (const at of [/^Scanning/, /^Looking for icons/, /^Looking for shadows/]) { p.cancelAt(at); expect((await p.ask({ type: 'check' })).some(m => m.type === 'checked')).toBe(false); }
    expect(notes()).toEqual(['Check cancelled', 'Search cancelled', 'Search cancelled']);
  });
});

describe('Shadows', () => {
  it('asks for a selection, lists, shows and links them', async () => {
    expect(await p.ask({ type: 'shadows', where: 'selection' })).toMatchObject([{ type: 'error' }]);
    const [a, b] = put(add('FRAME', { effects: MD }), add('FRAME', { effects: MD, locked: true }));
    p.select(a, b);
    const { shadows: [s], where } = await p.get('shadows', { type: 'shadows', where: 'selection' });
    expect([where, s]).toMatchObject(['2 selected', { to: 'md', exact: true, uses: 2, locked: 1, instances: 0 }]);
    page.selection = [];
    await p.ask({ type: 'show-shadow', key: s.key });
    expect(page.selection).toEqual([a, b]);
    expect(await p.ask({ type: 'show-shadow', key: 'nope' })).toEqual([]);
    const done = await p.get('done', { type: 'link-shadows', picks: [{ key: s.key, to: 'md' }, { key: 'nope', to: 'md' }] });
    expect([done.text, done.skipped[0].reason, file.styles[0].name]).toEqual(['Changed the shadow of 1 layer. Undo in Figma reverts all of it.', 'Layer is locked', 'shadow/md']);
  });
  it('asks first for a main component, counts copies that followed, and can stop', async () => {
    const main = component('Card', [], { effects: MD }), [, one, two] = put(main, use(main, { effects: MD }), use(main, { effects: MD }));
    const { shadows: [s] } = await p.get('shadows', { type: 'shadows', where: 'page' }), picks = [{ key: s.key, to: 'md' }];
    expect((await p.get('review', { type: 'link-shadows', picks })).mains).toMatchObject([{ name: 'Card', what: ['Shadow → md'] }]);
    p.cancelAt(/^Changing shadows… 2/);
    expect((await p.get('done', { type: 'link-shadows', picks, mains: [main.id] })).text).toBe('Stopped. Changed the shadow of 1 layer. 1 followed their component. Undo in Figma reverts all of it.');
    expect([one.effectStyleId, two.effectStyleId]).toEqual(['', '']);
    put(add('FRAME', { effects: [{ ...MD[0], radius: 7 }] }), add('FRAME', { effects: [{ ...MD[0], radius: 7 }] }));
    const again = (await p.get('shadows', { type: 'shadows', where: 'page' })).shadows.find(x => x.uses === 2 && !x.exact)!;
    expect((await p.get('done', { type: 'link-shadows', picks: [{ key: again.key, to: 'none' }] })).text).toMatch(/^Changed the shadow of 2 layers/);
  });
});

describe('Build', () => {
  const build = { type: 'build-button' as const, severities: ['primary'], variants: ['filled'] };
  it('builds the button, and asks before it is reset', async () => {
    expect(await p.ask({ type: 'build-info' })).toEqual([{ type: 'build-info', exists: false }]);
    const all = await p.ask(build) as any[];
    expect([all[0].text, all.pop()]).toEqual(['Button: 30 variants made, 0 updated. Undo in Figma reverts it.', { type: 'build-info', exists: true }]);
    const button = figma().currentPage.selection[0];
    expect([figma().currentPage.name, button.name, button.children.length]).toEqual(['PrimeNG components', 'Button', 30]);
    const { request, mains } = await p.get('review', build);
    expect(mains).toMatchObject([{ name: 'Button', layers: 30, what: ['Reset to the values of the shop theme'] }]);
    expect(await p.ask({ ...request, mains: [] } as any)).toEqual([]);
    p.cancelAt(/^Building Button… 2\/\d/);
    expect((await p.get('done', { ...request, mains: [button.id] } as any)).text).toBe('Stopped. Button: 0 variants made, 2 updated. Undo in Figma reverts it.');
    expect(notes()).toEqual(['Nothing was changed']);
  });
  it('leaves nothing behind when it is cancelled', async () => {
    p.cancelAt(/^Building Button… 2\/\d/);
    expect(await p.ask(build)).toEqual([{ type: 'build-info', exists: false }]);
    expect([notes(), page.children.length]).toEqual([['Cancelled; nothing was built'], 0]);
  });
});

describe('MDB map', () => {
  it('lists the parts, shows them, and writes the descriptions', async () => {
    expect(await p.ask({ type: 'parts', where: 'selection' })).toMatchObject([{ type: 'error' }]);
    const button = component('Button'), badge = component('Badge'); page2('MDB kit', button, badge); const [a] = put(use(button), card());
    const mdb = figma().root.children[1];
    figma().currentPage = mdb;
    const { parts } = await p.get('parts', { type: 'parts', where: 'page' });
    expect(parts.map(x => [x.name.toLowerCase(), x.mains, x.unsure, x.written])).toEqual([['badge', 1, false, ''], ['button', 1, false, '']]);
    await p.ask({ type: 'show-part', name: parts[1].name });
    expect(mdb.selection).toEqual([button]);
    const picks = [...parts.map(x => ({ name: x.name, use: x.use, shop: x.shop })), { name: 'nope', use: '', shop: '' }];
    p.cancelAt(/^Writing descriptions… 1/);
    expect((await p.get('done', { type: 'write-notes', picks })).text).toBe('Stopped. Wrote 1 description. Undo in Figma reverts all of it.');
    const all = await p.ask({ type: 'write-notes', picks }) as any[];
    expect([all[0].text, all[1].parts.every((x: any) => x.written)]).toEqual(['Wrote 2 descriptions. Undo in Figma reverts all of it.', true]);
    figma().currentPage = page;
    const [used] = (await p.get('parts', { type: 'parts', where: 'page' })).parts;
    await p.ask({ type: 'show-part', name: used.name });
    expect(page.selection).toEqual([a]);
    expect(await p.ask({ type: 'show-part', name: 'nope' })).toEqual([]);
  });
  it('forgets half a search', async () => {
    put(use(component('Button')));
    p.cancelAt(/components… [1-9]/);
    expect(await p.get('parts', { type: 'parts', where: 'page' })).toEqual({ type: 'parts', where: '', parts: [] });
  });
});

describe('Standard set and variables', () => {
  it('creates what is missing, once', async () => {
    const { items, palettes } = await p.get('plan', { type: 'plan', primary: 'emerald', surface: 'slate' });
    expect([items.every(i => i.status === 'missing'), palettes]).toEqual([true, []]);
    const names = [...items.slice(0, 26).map(i => i.token.name), 'nope'];
    const all = await p.ask({ type: 'create', names, primary: 'emerald', surface: 'slate' }) as any[];
    expect([all[0].text, all[1].items.filter((i: any) => i.status === 'covered').length, all.length]).toEqual(['Created 26 variables.', 26, 2]);
    expect(p.sent.some(m => m.type === 'busy' && m.text === 'Creating variables… 25/27')).toBe(true);
  });
  it('reports a name Figma refuses, and refreshes the scan', async () => {
    put(card());
    await scanPage();
    const make = figma().variables.createVariable;
    figma().variables.createVariable = () => { throw 'in createVariable: no more variables on this plan'; };
    const all = await p.ask({ type: 'create', names: ['spacing/2'], primary: 'emerald', surface: 'slate' }) as any[];
    figma().variables.createVariable = make;
    expect([all[0].text, all[0].skipped, all.map(m => m.type)]).toEqual(['Created 0 variables.', [{ reason: 'in createVariable: no more variables on this plan', count: 1, nodeIds: [] }], ['done', 'plan', 'result']]);
  });
  it('improves names, scopes and links between variables', async () => {
    const raw = variable('Orange', { r: 1, g: 0.5, b: 0 }), role = variable('text/accent', { r: 1, g: 0.5, b: 0 }, { scopes: ['TEXT_FILL'] });
    put(card());
    const { health } = await scanPage(), keys = health.map(h => h.key);
    expect(health.map(h => h.fix?.type).sort()).toEqual(['alias', 'rename', 'scopes']);
    const all = await p.ask({ type: 'fix', keys: [...keys, 'nope'] }) as any[];
    expect([all[0].text, raw.name, raw.scopes, role.valuesByMode.m]).toEqual(['Improved 3 variables.', 'orange', ['ALL_FILLS', 'STROKE_COLOR'], { type: 'VARIABLE_ALIAS', id: raw.id }]);
    Object.defineProperty(raw, 'name', { get: () => 'Orange', set() { throw new Error('read-only'); } });
    const again = (await scanPage()).health.filter(h => h.fix?.type === 'rename').map(h => h.key);
    expect((await p.get('done', { type: 'fix', keys: again })).skipped[0].reason).toBe('Orange: read-only');
  });
  it('exports a report, data and tokens', async () => {
    const a = variable('spacing/2', 8), b = variable('gap', 8); b.setValueForMode('m', file.alias(a));
    put(card());
    await scanPage();
    expect((await p.get('file', { type: 'export', format: 'markdown' })).content).toContain('| Padding | 8px |');
    expect(JSON.parse((await p.get('file', { type: 'export', format: 'json' })).content).unlinked.length).toBe(1);
    expect(await p.get('file', { type: 'export', format: 'tokens' })).toMatchObject({ name: 'design-tokens.json', content: expect.stringContaining('{spacing.2}') });
  });
  it('turns an unexpected failure into a message, and goes on', async () => {
    figma().variables.getLocalVariablesAsync = async () => { throw new Error('No connection'); };
    expect(await p.ask({ type: 'plan', primary: 'emerald', surface: 'slate' })).toEqual([{ type: 'error', text: 'No connection' }]);
    expect(await p.ask({ type: 'ready' })).toEqual([{ type: 'selection', count: 0 }]);
  });
});

describe('seldom, but real', () => {
  it('shows its version in the title', async () => {
    (globalThis as any).VERSION = '1.2.3';
    await startPlugin();
    delete (globalThis as any).VERSION;
    expect(figma().title).toBe('Token Bridge 1.2.3');
    await startPlugin();
    expect(figma().title).toBe('Token Bridge dev');
  });
  it('changes nothing when a change is asked for before any search', async () => {
    for (const m of [{ type: 'replace-sources' }, { type: 'link-shadows' }, { type: 'write-notes' }] as const) expect((await p.ask({ ...m, picks: [] } as any)).map(x => x.type)).toEqual(['done']);
    expect(await p.get('icons', { type: 'swap-icons', picks: [] })).toEqual({ type: 'icons', where: '', icons: [] });
    expect(await p.get('result', { type: 'fix', keys: [] })).toMatchObject({ where: '', rows: [] });
    expect((await p.ask({ type: 'apply', from: 'scan', picks: [] })).map(x => x.type)).toEqual(['done']);
  });
  it('searches again although the searched layer was deleted', async () => {
    const [a] = put(add('FRAME', { name: 'x' }, [component('Button')]));
    p.select(a);
    await p.ask({ type: 'parts', where: 'selection' });
    a.remove();
    expect(await p.get('parts', { type: 'write-notes', picks: [] })).toMatchObject({ parts: [] });
  });
  it('keeps the values and notes that a change did not touch', async () => {
    const [a, b] = put(card({ paddingTop: 16 }), card({ fills: [{ type: 'GRADIENT_LINEAR', gradientStops: [{}] }] }), add('FRAME', { fills: [{ type: 'GRADIENT_LINEAR', gradientStops: [{}] }] }));
    const { rows, notices } = await scanPage(), row = rows.find(r => r.value === 8)!;
    p.hear(m => { if (m.type === 'done') setTimeout(() => b.remove()); });
    const after = await p.get('result', { type: 'apply', from: 'scan', picks: [{ rowId: row.id, target: row.target! }] });
    expect([notices.length, after.notices.length, after.rows.map(r => r.value), a.paddingTop]).toEqual([2, 1, [16], 16]);
  });
  it('reports a locked layer', async () => {
    put(card({ locked: true }));
    expect((await p.get('done', { type: 'apply', from: 'scan', picks: pickAll((await scanPage()).rows) })).skipped).toMatchObject([{ reason: 'Layer is locked' }]);
  });
  it('names the PrimeNG part of an MDB component', async () => {
    const button = component('Button'), odd = component('Whatsit'); page2('MDB kit', button, odd); put(use(component('Badge', [], { remote: true })));
    expect((await p.get('sources', { type: 'sources', where: 'page' })).sources[0].prime).toMatch(/^p-/);
    expect((await p.get('locals', { type: 'locals' })).locals.map(l => l.mdb)).toEqual([expect.stringMatching(/^p-button/), '']);
  });
  it('names the set of a variant from another size, and leaves a variant without a match open', async () => {
    const kit = (name: string) => set(name, [component('Severity=Primary, Outlined=False, Text=False')]);
    const old = set('Button', [component('Variant=Primary, Size=Small', [text('a')]), component('Variant=Whatever, Size=Small', [text('a')])]);
    page2('MDB', old); put(kit('button'), kit('button-small'), use(old.children[0]));
    const { compared } = await p.get('compared', { type: 'compare', from: old.id, to: page.children[0].id, map: {} });
    expect([compared!.variants.map(v => v.name), compared!.pairs.map(x => x.to === '')]).toEqual([['Severity=Primary, Outlined=False, Text=False', 'button-small: Severity=Primary, Outlined=False, Text=False'], [false, true]]);
  });
  it('says so when one pair changed, and which copies got another size or look', async () => {
    const a = component('Old', [text('a')]), b = component('New', [text('b', 'Label', { fills: [red] })], { width: 140 }), other = component('Third', [text('c')]); put(a, b, other, use(a, { width: 140 }), use(other, { width: 90, resize() {} }));
    const done = await p.get('done', { type: 'merge-all', picks: [{ from: a.id, to: b.id }] });
    expect([done.text, done.check!.map(c => c.reason)]).toEqual(['Replaced 1 instance in 1 pair. Undo in Figma reverts this step.', ['Colors, lines, corners or text style changed']]);
    const refuse = page.children[4]; refuse.resize = () => {};
    refuse.swapComponent = function (c: any) { this.main = c; this.width = 140; };
    expect((await p.get('done', { type: 'merge', from: other.id, to: b.id, map: {}, one: true })).check!.map(c => c.reason)).toContain('The size changed');
  });
});
