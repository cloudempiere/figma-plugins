import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Usage, VarInfo } from '../src/core/types';
import { linkAll } from '../src/plugin/apply';
import { buildButton, knownSet } from '../src/plugin/build';
import { homeFrame } from '../src/plugin/home';
import { fileIcons, findIcons, lucideComponent, ownIcon, redrawsFor, stillMdb, swapIcons } from '../src/plugin/icons';
import { guard, locate, spotOf } from '../src/plugin/mains';
import { comparePair, detect, mergeUses, usesOf, whyNot } from '../src/plugin/merge';
import { pacer, reasonOf } from '../src/plugin/pace';
import { findParts, writeNotes, writtenNote } from '../src/plugin/parts';
import { currentValue, scan } from '../src/plugin/scan';
import { keepSettings } from '../src/plugin/settings';
import { findShadows, linkShadows } from '../src/plugin/shadows';
import { snap } from '../src/plugin/snap';
import { findSources, localComponents, nothingFound, replaceSources, seen, suggestLocal, swapTo, tidy, variantFor } from '../src/plugin/sources';
import { VariableStore } from '../src/plugin/variables';
import * as file from './fake-figma';
import { add, alias, component, freshFile, nodes, page, set, text, use, variable, vector, words } from './fake-figma';

beforeEach(freshFile);
const figma = () => (globalThis as any).figma;
const put = (...list: any[]) => { list.forEach(n => page.appendChild(n)); return list; };
const all = { has: () => true } as unknown as ReadonlySet<string>, none = new Set<string>();
const red = { type: 'SOLID', color: { r: 1, g: 0, b: 0 } }, blue = { type: 'SOLID', color: { r: 0, g: 0, b: 1 } };
const never = () => false, quiet = () => {}, on = async () => false, stop = async () => true;
const gone = (n: any) => { n.removed = true; return n; };
const mixed = Symbol('figma.mixed');
/** Figma throws on this property, as it does for a component set with errors. */
const broken = (n: any, key: string) => Object.defineProperty(n, key, { get() { throw new Error('in get_' + key); }, configurable: true });
const read = async (...roots: any[]) => scan(roots, { hidden: false, linked: false, deep: true }, quiet, never);
const store = async () => { const s = new VariableStore(); await s.refresh(); return s; };

describe('pauses', () => {
  it('pauses less often when asked, for many changes in one large component', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(0), paused = vi.fn(), rest = pacer(paused, 500);
    now.mockReturnValue(499);
    expect(rest()).toBeUndefined();
    now.mockReturnValue(500);
    await rest();
    expect(paused).toHaveBeenCalledOnce();
    now.mockRestore();
  });

  it('only when a slice of work is used up', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(0), paused = vi.fn(), rest = pacer(paused), silent = pacer();
    expect(rest()).toBeUndefined();
    now.mockReturnValue(50);
    await Promise.all([rest(), silent()]);
    expect([rest(), paused.mock.calls.length]).toEqual([undefined, 1]);
    now.mockRestore();
  });
  it('turns any failure into words', () => { expect([reasonOf(new Error('a')), reasonOf('b')]).toEqual(['a', 'b']); });
});

describe('reading a layer', () => {
  const fields = (r: { usages: Usage[] }) => r.usages.map(u => [u.field, u.value]);
  it('reads every kind of auto layout, and corners', async () => {
    const auto = { paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0, itemSpacing: 8, fills: 'mixed' };
    const flow = (p: any) => add('FRAME', { ...auto, ...p });
    expect(fields(await read(flow({ layoutMode: 'GRID', gridRowGap: 4, gridColumnGap: 6 })))).toEqual([['gridRowGap', 4], ['gridColumnGap', 6]]);
    expect(fields(await read(flow({ layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP', counterAxisSpacing: 12 })))).toEqual([['itemSpacing', 8], ['counterAxisSpacing', 12]]);
    expect(fields(await read(flow({ layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP', counterAxisSpacing: 12, counterAxisAlignContent: 'SPACE_BETWEEN', primaryAxisAlignItems: 'SPACE_BETWEEN' })))).toEqual([]);
    expect(fields(await read(flow({ layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP', counterAxisSpacing: null })))).toEqual([['itemSpacing', 8]]);
    expect(fields(await read(add('RECTANGLE', { topLeftRadius: 4, topRightRadius: 4, bottomLeftRadius: 0, bottomRightRadius: 4 }), add('STAR', { cornerRadius: 3 })))).toEqual([['topLeftRadius', 4], ['topRightRadius', 4], ['bottomRightRadius', 4], ['cornerRadius', 3]]);
  });
  it('skips what cannot be linked, and says why', async () => {
    const stops = (linked: boolean) => ({ type: 'GRADIENT_LINEAR', gradientStops: [{ boundVariables: linked ? { color: { id: 'v' } } : {} }] });
    const slice = add('SLICE'); delete slice.fills;
    const r = await read(slice, set('Button', []), add('RECTANGLE', { fills: [{ ...red, visible: false }, stops(true), { type: 'IMAGE' }, blue] }), add('RECTANGLE', { name: 'Hero', fills: [stops(false)] }), add('RECTANGLE', { fills: [red], fillStyleId: 's' }),
      words('Hi', { letterSpacing: { unit: 'PERCENT', value: 2 }, lineHeight: { unit: 'PERCENT', value: 150 }, boundVariables: undefined }, { hasMissingFont: true }));
    expect(r.usages.filter(u => !u.field.startsWith('font')).map(u => [u.field, u.value, u.paintIndex, u.scope])).toEqual([['fills', { r: 0, g: 0, b: 1, a: 1 }, 3, 'SHAPE_FILL']]);
    expect(r.notices.map(n => n.message)).toEqual(['Gradient with unlinked colors: link its stops by hand', 'Uses a font that is not available here, so its text cannot be changed', expect.stringMatching(/^Line height is 150%/), expect.stringMatching(/^Letter spacing is 2%/)]);
  });
  it('marks a value that comes from a style', async () => {
    const { usages } = await scan([add('RECTANGLE', { fills: [red], fillStyleId: 's' })], { hidden: false, linked: true, deep: true }, quiet, never);
    expect(usages[0].linked).toBe('style');
  });
  it('finds no current value when the layer has none, or two', () => {
    const u = { field: 'fontSize', start: 0, end: 4, value: 16 } as Usage;
    expect([currentValue([], u), currentValue([{ ...u, end: 2 }, { ...u, start: 2, value: 20 }], u)]).toEqual([undefined, undefined]);
  });
});

describe('linking values', () => {
  const opt = (exact: boolean, mains = all) => ({ exact, mains });
  const link = async (node: any, field: string, v: any, exact = true) => linkAll((await read(node)).usages.filter(u => u.field === field), v, opt(exact));
  it('keeps the color, transparency and other paints of a text', async () => {
    const t = words('Hi', { fills: [{ type: 'IMAGE' }, red, { ...red, opacity: 0.5 }] }); put(t);
    expect(await linkAll((await read(t)).usages.filter(u => u.paintIndex === 1), variable('red', red.color), opt(true))).toMatchObject({ done: 1, skipped: [] });
    expect(t.styled.fills.map((f: any) => [f.type, !!f.boundVariables, f.opacity])).toEqual([['IMAGE', false, undefined], ['SOLID', true, 1], ['SOLID', false, 0.5]]);
  });
  it('loads every style of a new font first, and refuses a font that is not there', async () => {
    const loads: any[] = []; figma().loadFontAsync = async (f: any) => { loads.push(f.family); };
    const t = words('Hi'), u = words('Hi'); put(t, u);
    expect((await link(t, 'fontFamily', variable('a', 'Poppins'), false)).done).toBe(1);
    expect(loads).toContain('Poppins');
    expect((await link(u, 'fontWeight', variable('w', 700), false)).done).toBe(1);
    expect((await link(u, 'fontFamily', variable('b', 'Comic Sans'), false)).skipped[0].reason).toBe('Font "Comic Sans" is not available here');
  });
  it('tries a font again after it failed to load once', async () => {
    let fail = true; figma().loadFontAsync = async () => { if (fail) throw new Error('No network'); };
    const t = words('Hi', { fontName: { family: 'Lato', style: 'Bold' } }), v = variable('size', 16); put(t);
    expect((await link(t, 'fontSize', v)).skipped[0].reason).toBe('No network');
    fail = false;
    expect((await link(t, 'fontSize', v)).done).toBe(1);
  });
  it('puts the text back when an exact link would change its look', async () => {
    const t = words('Hello'), v = variable('size', 16); put(t);
    const { usages } = await read(t), style = { ...t.styled }, before = [{ ...style, start: 0, end: 2 }, { ...style, start: 2, end: 5 }];
    const bind = t.setRangeBoundVariable;
    t.setRangeBoundVariable = function (a: number, b: number, f: string, x: any) { bind.call(this, a, b, f, x); if (x) t.styled.fontName = { family: 'Inter', style: 'Bold' }; };
    t.getStyledTextSegments = () => before.map(s => ({ ...t.styled, start: s.start, end: s.end, characters: 'xx' }));
    const r = await linkAll(usages.filter(u => u.field === 'fontSize').map(u => ({ ...u, end: 2 })), v, opt(true));
    expect([r.done, r.skipped[0].reason, t.styled.fontName.style]).toEqual([0, 'Linking would have changed the font, so it was undone', 'Regular']);
  });
  it('says why a layer cannot be linked', async () => {
    const v = variable('a', 16), missing = words('Hi', {}, { hasMissingFont: true }), t = words('Hi', { fontName: { family: 'Slow', style: 'Regular' } }), d = add('FRAME', { layoutMode: 'HORIZONTAL', paddingLeft: 16, paddingRight: 0, paddingTop: 0, paddingBottom: 0, itemSpacing: 0 }); put(missing, t, d);
    expect((await link(missing, 'fontSize', v)).skipped[0].reason).toBe('Font is not available here');
    figma().loadFontAsync = async () => { t.removed = true; };
    expect((await link(t, 'fontSize', v)).skipped[0].reason).toBe('Layer no longer exists');
    const { usages } = await read(d); d.remove();
    expect((await linkAll(usages, v, opt(true))).skipped[0].reason).toBe('Layer no longer exists');
  });
  it('leaves a value in the main component alone when it is linked to this variable already', async () => {
    const v = variable('a', 16), pad = { layoutMode: 'HORIZONTAL', paddingLeft: 16, paddingRight: 0, paddingTop: 0, paddingBottom: 0, itemSpacing: 0, boundVariables: { paddingLeft: alias(v) } };
    const main = component('Card', [], { ...pad }), copy = use(main, { ...pad }); put(main, copy);
    const { usages } = await scan([copy], { hidden: false, linked: true, deep: false }, quiet, never);
    expect(await linkAll(usages.filter(u => u.field === 'paddingLeft'), v, opt(true))).toMatchObject({ done: 0, followed: 1, skipped: [] });
  });
});

describe('variables', () => {
  it('leaves out what it cannot work out: empty, lost and endless ones', async () => {
    const lost = variable('lost', 1); lost.valuesByMode = { m: { type: 'VARIABLE_ALIAS', id: 'x' } };
    const empty = variable('empty', 1); empty.valuesByMode = {};
    const loop = variable('loop', 1); loop.valuesByMode = { m: alias(loop) };
    variable('ok', 1);
    expect((await store()).infos.map(v => v.name)).toEqual(['ok']);
  });
  it('ignores a link to a variable that is gone', async () => {
    const s = await store();
    await s.addLinked([{ linked: 'gone' }, { linked: 'style' }, {}] as Usage[]);
    expect(s.infos).toEqual([]);
    await s.addLinked([{ linked: variable('from library', 8, { remote: true }).id }] as Usage[]);
    expect(s.infos.map(v => v.name)).toEqual(['from library']);
  });
  const token = (name: string, more = {}) => ({ name, type: 'FLOAT' as const, value: 8, scopes: ['GAP'], code: 'c', tier: 'semantic' as const, ...more });
  it('points a role at a variable of the file, or says that it is missing', async () => {
    const own = variable('own', 8), s = await store();
    expect((await s.ensure(token('role', { alias: 'own' }), new Map())).valuesByMode).toEqual({ m: alias(own) });
    await expect(s.ensure(token('other', { alias: 'nope' }), new Map())).rejects.toThrow('"nope" is missing');
  });
  it('leaves no half-made variable behind', async () => {
    const make = figma().variables.createVariable;
    figma().variables.createVariable = (...a: any[]) => { const v = make(...a); v.setVariableCodeSyntax = () => { throw new Error('no'); }; return v; };
    await expect((await store()).ensure(token('x'), new Map())).rejects.toThrow('no');
    expect(file.variables.size).toBe(0);
  });
  it('says when the variable to improve is gone', async () => {
    const a = variable('a', 1), s = await store();
    await expect(s.fix({ type: 'rename', id: 'gone', to: 'x' })).rejects.toThrow('no longer exists');
    await expect(s.fix({ type: 'alias', id: a.id, targetId: 'gone', targetName: 'x' })).rejects.toThrow('no longer exists');
  });
});

describe('main components', () => {
  it('says why the place to change cannot be found', async () => {
    const why = (n: any) => spotOf(n, false).catch(e => e.message), main = component('Card', [text('a')]); put(main);
    expect(await why(put(use(null))[0])).toBe('Its component is missing; use External first');
    expect(await why(put(use(component('Far', [], { remote: true })))[0])).toMatch(/^Its component is in another file/);
    expect(await why(put(use(main))[0].children[0])).toBe('Not found in its main component; change it by hand');
    // Two layers that name each other as their source.
    const around = put(use(main))[0], a = text('a', 'a', { id: 'x;two' }), b = text('b', 'b', { id: 'x;one' });
    around.appendChild(main); main.appendChild(a); main.appendChild(b); nodes.set('one', a); nodes.set('two', b);
    page.appendChild(around);
    a.id = 'x;two'; b.id = 'x;one';
    expect(await why(a)).toBe('Not found in its main component; change it by hand');
  });
  it('never lets a write into an instance through', () => {
    const copy = use(component('Card', [text('a')]));
    expect(() => guard(copy.children[0], false, all)).toThrow('Inside an instance');
  });
  it('leaves what cannot be found out of the check screen', async () => {
    const lost = use(null), main = component('Card'); put(lost, main);
    expect(await locate([lost, main, { id: 'gone' }].map(n => ({ id: n.id, what: 'x' })), false, quiet, never)).toMatchObject({ plain: 0, mains: [{ owner: main }] });
  });
});

describe('the frame for own components', () => {
  it('is reused, also when it is not on a page any more', async () => {
    const f = add('FRAME'), g = add('FRAME'); put(f);
    expect([(await homeFrame(f.id, 'x', 9)).id, (await homeFrame(g.id, 'x', 9)).id]).toEqual([f.id, g.id]);
  });
  it('goes next to the design when the plan allows no more pages', async () => {
    figma().createPage = () => { throw new Error('3 pages'); };
    put(add('FRAME', { x: 100, width: 50 }));
    const f = await homeFrame('gone', 'Icons', 440);
    expect([f.parent, f.x, f.width]).toEqual([page, 350, 440]);
  });
});

describe('Build Button', () => {
  const go = (step = on) => buildButton(['primary'], ['filled'], step);
  it('refuses nothing, and a font or variable that does not fit', async () => {
    await expect(buildButton([], ['filled'], on)).rejects.toThrow('Choose at least one');
    file.fontList.length = 0;
    await expect(go()).rejects.toThrow('The font Poppins SemiBold is not available here');
    file.fontList.push({ fontName: { family: 'Poppins', style: 'SemiBold' } });
    variable('button/gap', 'text', {}, 'Components');
    await expect(go()).rejects.toThrow('exists with another type');
  });
  it('builds on this page when the plan allows no more, to the right of everything', async () => {
    const icon = await lucideComponent('check');
    icon.children.forEach((c: any) => c.remove());
    figma().createPage = () => { throw new Error('3 pages'); };
    put(add('FRAME', { x: 0, width: 1000 }));
    expect((await go())!.set).toMatchObject({ parent: page, x: 1200 });
  });
  it('reads the drawing and the border of an outlined and a text button', async () => {
    const { set: s } = (await buildButton(['primary'], ['outlined', 'text'], on))!;
    const [outlined, plain] = [s.children.find((c: any) => c.name.includes('outlined')), s.children.find((c: any) => c.name.includes('variant=text'))] as any[];
    expect([!!outlined.strokes[0].boundVariables, plain.strokes[0].opacity]).toEqual([true, 0]);
  });
  it('does not point at a variable that leads nowhere', async () => {
    const lost = variable('p/primary/500', { r: 0, g: 0, b: 0 }); lost.name = 'primary-500'; lost.valuesByMode = { m: { type: 'VARIABLE_ALIAS', id: 'x' } };
    const direct = variable('primary-color', { r: 0, g: 0, b: 0 }); direct.valuesByMode = { m: { type: 'VARIABLE_ALIAS', id: 'x' } };
    await go();
    expect([...file.variables.values()].filter(v => v.name.startsWith('button/')).some(v => [lost.id, direct.id].includes((Object.values(v.valuesByMode)[0] as any)?.id))).toBe(false);
  });
  it('cleans up after a failure, but keeps a set that was made', async () => {
    const combine = figma().combineAsVariants;
    figma().combineAsVariants = () => { throw new Error('no'); };
    await expect(go()).rejects.toThrow('no');
    expect(figma().root.children.flatMap((x: any) => x.children).filter((c: any) => c.name.startsWith('severity='))).toEqual([]);
    figma().combineAsVariants = (...a: any[]) => { const s = combine(...a); s.addComponentProperty = () => { throw new Error('later'); }; return s; };
    await expect(go()).rejects.toThrow('later');
    expect((await knownSet())?.children.length).toBe(30);
  });
  it('forgets a set that is not on a page', async () => {
    const { set: s } = (await go())!;
    (s as any).parent = null;
    expect(await knownSet()).toBeNull();
  });
});

describe('icons', () => {
  const icon = (variant: string, p: any = {}, kids = [vector([red])]) => component(`Size=Large, Variant=${variant}`, kids, { width: 16, height: 16, ...p });
  const find = async (...r: any[]) => (await findIcons(r, quiet, never)).groups;
  const swap = async (group: any, to: string, icons: any[], step: any = on) => { const f = fileIcons(icons), plan = await redrawsFor([{ group, to }], f, quiet); return swapIcons([{ group, to }], plan.redraws, f, all, step); };
  it('skips a layer that is gone, and shows no preview when Figma cannot make one', async () => {
    const own = set('Icon', [icon('Home')]), a = use(own.children[0], { exportAsync: async () => { throw new Error('no'); } }), slice = add('SLICE'); delete slice.findAllWithCriteria;
    put(own, a, slice);
    expect(await find(gone(add('FRAME')), slice, a)).toMatchObject([{ mdb: 'Home', preview: '', uses: [{ nodeId: a.id }] }]);
  });
  it('drops icons that were deleted since', async () => {
    const own = set('Icon', [icon('Home')]); const [, a, b] = put(own, use(own.children[0]), use(own.children[0])), groups = await find(a, b);
    a.remove();
    expect((await stillMdb(groups, new Set(['Home']), quiet))[0].uses.length).toBe(1);
  });
  it('ignores a damaged note in the file', async () => {
    figma().root.setSharedPluginData('token_bridge', 'lucide', '{oops');
    expect((await lucideComponent('check')).name).toBe('icon/check');
  });
  it('draws filled parts too, and leaves nothing behind when a drawing fails', async () => {
    const svg = (p: any) => () => add('FRAME', {}, [vector([red], { outlineStroke: () => null, ...p })]);
    figma().createNodeFromSvg = svg({});
    expect((await lucideComponent('check')).children.length).toBe(1);
    const before = nodes.size;
    figma().flatten = () => vector([], { x: 9, y: 9, width: 40 });
    await expect(lucideComponent('house')).rejects.toThrow('"house" could not be drawn correctly');
    figma().createNodeFromSvg = () => add('FRAME');
    await expect(lucideComponent('house')).rejects.toThrow('"house" could not be drawn');
    await expect(lucideComponent('nope')).rejects.toThrow('is not in the icon list');
    expect([...nodes.values()].filter(n => n.type === 'COMPONENT').length).toBe(1);
    expect(nodes.size - before).toBeLessThan(3);
  });
  it('removes the drawing when there is no place for it', async () => {
    figma().createFrame = () => { throw new Error('read-only'); };
    await expect(lucideComponent('check')).rejects.toThrow('read-only');
    expect([...nodes.values()].filter(n => n.type === 'COMPONENT')).toEqual([]);
  });
  it('knows an own icon only by its MDB name', () => {
    const own = set('Icon', [icon('Home'), component('Size=Large')]), f = fileIcons([own]); put(own);
    expect([[...f.keys()], ownIcon(f)(component('Logo')), ownIcon(f)(own.children[0])]).toEqual([['home'], null, own.children[0]]);
  });
  it('keeps the color style and the size of a swapped icon', async () => {
    const own = set('Icon', [icon('Home', { width: 20, height: 20 })]), lib = set('Icon', [icon('Home', { remote: true })]);
    const [, a, bare] = put(own, use(lib.children[0]), use(lib.children[0]));
    a.children[0].fillStyleId = 'brand'; bare.children = [];
    const [g] = await find(a, bare);
    expect(await swap(g, 'house', [own])).toMatchObject({ redrawn: 1, done: 2, skipped: [] });
    expect([a.main, a.width, a.children[0].fillStyleId]).toEqual([own.children[0], 16, 'brand']);
  });
  it('redraws an empty icon in black, and one with a style in that style', async () => {
    const own = set('Icon', [icon('Home', {}, []), icon('Trash', {}, [vector(mixed as any, { fillStyleId: 'brand' })])]); put(own);
    const [home, trash] = await find(own);
    await swap(home, 'house', [own]); await swap(trash, 'trash', [own]);
    expect(own.children.map((c: any) => [c.children[0].fills[0].color, c.children[0].fillStyleId])).toEqual([[{ r: 0, g: 0, b: 0 }, ''], [{ r: 0, g: 0, b: 0 }, 'brand']]);
  });
  it('says why an icon was not swapped', async () => {
    const own = set('Icon', ['A', 'B', 'C', 'D'].map(v => icon(v))); const [, use1] = put(own, use(own.children[3]));
    const groups = await find(own, use1), f = fileIcons([own]), picks = groups.map(group => ({ group, to: 'house' })), { redraws } = await redrawsFor(picks, f, quiet);
    own.children[1].name = 'Size=Large, Variant=Z'; own.children[2].locked = true; own.children[0].remove(); use1.remove();
    const r = await swapIcons(picks, redraws, f, all, on);
    expect(Object.fromEntries(r.skipped.map(s => [s.reason, 1]))).toEqual({ 'Component no longer exists': 1, 'Changed since the search': 1, 'Layer is locked': 1, 'Layer no longer exists': 1 });
  });
  it('counts an icon in a deleted instance as followed, and plans nothing for it', async () => {
    const own = set('Icon', [icon('Home')]), card = component('Card', [use(own.children[0])]), copy = use(card); put(own, card, copy);
    const [g] = await find(copy); copy.remove();
    expect((await redrawsFor([{ group: g, to: 'house' }], fileIcons([own]), quiet)).redraws).toEqual([]);
    expect(await swapIcons([{ group: g, to: 'house' }], [], fileIcons([own]), all, on)).toMatchObject({ followed: 1, skipped: [] });
  });
});

describe('MDB map', () => {
  it('skips what is gone or unknown, and one without an answer', async () => {
    const slice = add('SLICE'); delete slice.findAllWithCriteria;
    const button = component('Button'), late = component('Badge'), odd = use(component('Whatsit')); put(button, late, odd);
    const copy = use(button); copy.getMainComponentAsync = async () => { copy.removed = true; return button; }; put(copy);
    const { groups } = await findParts([gone(add('FRAME')), slice, page], quiet, never);
    expect(groups.map(g => [g.part.name, g.uses.length])).toEqual([['badge', 0], ['button', 0]].map(([n, u]) => [expect.stringMatching(new RegExp(`^${n}$`, 'i')), u]));
    expect((await writeNotes([{ group: groups[0], use: ' ', shop: '' }], on)).skipped[0].reason).toBe('No match given');
    groups[0].mains.push(component('Badge', [], { description: 'Token Bridge: x' }) as any);
    expect(writtenNote(groups[0])).toBe('');
  });
});

describe('shadows', () => {
  const drop = (p: any = {}) => ({ type: 'DROP_SHADOW', visible: true, offset: { x: 0, y: 1 }, radius: 9, color: { r: 0, g: 0, b: 0, a: 0.2 }, ...p });
  it('skips what is gone, and names a style it cannot read', async () => {
    figma().getStyleByIdAsync = async () => { throw new Error('no'); };
    const slice = add('SLICE'); delete slice.effects; delete slice.findAllWithCriteria;
    const a = add('FRAME', { effects: [drop()], effectStyleId: 's' }), b = add('FRAME', { effects: undefined }); put(a, b);
    const { groups: [g] } = await findShadows([gone(add('FRAME')), slice, a, a, b], quiet, never);
    expect([g.style, g.uses.length, g.layers[0].spread]).toEqual(['a style', 1, 0]);
    expect((await linkShadows([{ group: g, to: 'huge' }], all, on)).skipped[0].reason).toBe('"huge" is not a shop shadow');
    a.effects = [];
    expect((await linkShadows([{ group: g, to: 'md' }], all, on)).skipped[0].reason).toBe('Changed since the search');
  });
});

describe('settings of a rebuilt component', () => {
  it('connects the same layers again, and leaves out what Figma refuses', async () => {
    const icon = component('Icon'), text1 = text('a', 'Label', { componentPropertyReferences: { characters: 'Label#1' } });
    const from = component('Chip', [text1, use(icon, { componentPropertyReferences: { mainComponent: 'Icon#2' } }), add('FRAME', { name: 'A' }), add('FRAME', { name: 'Box' }, [text('x')])], {
      componentPropertyDefinitions: { 'Label#1': { type: 'TEXT', defaultValue: 'a' }, 'Icon#2': { type: 'INSTANCE_SWAP', defaultValue: 'far' }, 'Other#3': { type: 'INSTANCE_SWAP', defaultValue: 'far' }, 'Bad#4': { type: 'BOOLEAN', defaultValue: true } } });
    const to = component('Chip', [text('a'), use(icon), add('FRAME', { name: 'B' }), add('FRAME', { name: 'Box' }, [])]), made: any[] = [];
    broken(to, 'componentPropertyDefinitions');
    (to as any).addComponentProperty = (n: string, type: string, v: unknown) => { if (n === 'Bad') throw new Error('no'); made.push([n, type, v]); return `${n}#9`; };
    await keepSettings(from, to, [[from, to]]);
    expect(made).toEqual([['Label', 'TEXT', 'a'], ['Icon', 'INSTANCE_SWAP', icon.id], ['Other', 'INSTANCE_SWAP', 'far']]);
    expect([to.children[0].componentPropertyReferences, to.children[1].componentPropertyReferences]).toEqual([{ characters: 'Label#9' }, { mainComponent: 'Icon#9' }]);
  });
  it('has nothing to do without settings', async () => { const a = component('A'); await expect(keepSettings(a, a, [])).resolves.toBeUndefined(); });
  it('keeps the default when the layer inside is missing or empty', async () => {
    const make = () => component('A', [use(null, { name: 'i', componentPropertyReferences: { mainComponent: 'I#1' } })], { componentPropertyDefinitions: { 'I#1': { type: 'INSTANCE_SWAP', defaultValue: 'far' } } }), a = make(), b = make(), got: any[] = [];
    b.componentPropertyDefinitions = {}; b.addComponentProperty = (...x: any[]) => { got.push(x[2]); return 'I#2'; };
    await keepSettings(a, b, [[a, b]]);
    expect(got).toEqual(['far']);
  });
});

describe('a picture of a layer in words', () => {
  it('reads values Figma gives as mixed, and fields a layer does not have', async () => {
    const bare = { type: 'SLICE', name: 's', width: 1, height: 1 };
    expect(await snap(bare)).toMatchObject({ across: 'fixed', look: {}, kids: [], picture: '' });
    const s = await snap(add('FRAME', { fills: mixed, strokes: mixed, strokeWeight: mixed, cornerRadius: 4, fillStyleId: mixed, boundVariables: undefined, effects: [{ type: 'LAYER_BLUR', visible: false }, { type: 'LAYER_BLUR', radius: 2, boundVariables: {} }] }));
    expect([s.look.color, s.look.corners, s.look['shadow or blur'], s.links.includes('mixed')]).toEqual(['"mixed"', '[4,4,4,4]', '[{"type":"LAYER_BLUR","radius":2}]', true]);
    expect((await snap(add('FRAME', { strokes: [red], strokeWeight: 1, strokeAlign: 'INSIDE', dashPattern: [2] }))).look.lines).toContain('"INSIDE",[2]');
    expect((await snap(add('VECTOR', { strokes: [red], strokeGeometry: [{ data: 'M' }] }))).look).toMatchObject({ shape: '[null,[{"data":"M"}]]' });
  });
  it('reads grids, wrapping and limits', async () => {
    const grid = await snap(add('FRAME', { layoutMode: 'GRID', gridColumnCount: 2, gridRowCount: 3, minWidth: 40, primaryAxisAlignItems: 'SPACE_BETWEEN', itemSpacing: 9 }));
    expect(grid.space).toMatchObject({ grid: '2 × 3', 'smallest width': 40, gap: 0 });
    expect((await snap(add('FRAME', { layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP', itemSpacing: 9, counterAxisSpacing: 4 }))).space).toMatchObject({ wrapping: 'on', 'row gap': 4 });
    expect((await snap(add('FRAME', { layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP', itemSpacing: 9 }))).space['row gap']).toBe(9);
  });
  it('knows which sizes follow from the content, and measures in a group from the group', async () => {
    const at = (textAutoResize: string) => snap(text('a', 'a', { textAutoResize })).then(s => [s.across, s.down]);
    expect([await at('WIDTH_AND_HEIGHT'), await at('HEIGHT'), await at('NONE')]).toEqual([['fits its content', 'fits its content'], ['fixed', 'fits its content'], ['fixed', 'fixed']]);
    expect((await snap(add('GROUP', { x: 10, y: 10 }, [add('RECTANGLE', { x: 15, y: 12 })]))).kids[0].at).toEqual([5, 2]);
    expect((await snap(add('RECTANGLE', { layoutSizingHorizontal: undefined }))).across).toBe('fixed');
  });
  it('reads clicks, lost components and settings', async () => {
    expect((await snap(add('FRAME', { reactions: [{ trigger: 'a', action: 'go' }] }))).clicks).toBe('[["a","go"]]');
    expect((await snap(add('FRAME', { reactions: undefined }))).clicks).toBe('[]');
    expect((await snap(use(null, { componentProperties: undefined }))).part).toEqual({ id: 'missing', family: 'missing', name: 'Lost', settings: {} });
    expect((await snap(use(component('A'), { componentProperties: { 'Label#1': { type: 'TEXT', value: 'x' }, 'On#2': { type: 'BOOLEAN', value: true } } }))).part!.settings).toEqual({ On: 'true' });
    expect((await snap(broken(use(component('A')), 'componentProperties'))).part!.settings).toEqual({});
    expect((await snap(add('BOOLEAN_OPERATION', {}, [vector()]))).kids).toEqual([]);
  });
});

describe('Duplicates', () => {
  const kit = (name: string) => set(name, [component('Severity=Primary, Outlined=False, Text=False')]);
  it('stops at every point where a person can press Cancel', async () => {
    const until = async (work: (step: () => Promise<boolean>) => Promise<unknown>) => {
      for (let k = 1; ; k++) { let n = 0; const r = await work(async () => ++n === k); if (n < k) return k; expect(r).toBeNull(); }
    };
    const a = component('A', [text('a')]), b = component('B', [text('a')]), ours = set('Button', [component('severity=primary, variant=filled, size=normal, state=normal, iconPos=left')]); put(a, b, ours, use(a));
    expect(await until(s => comparePair(a.id, b.id, {}, () => s))).toBe(3);
    expect(await until(s => comparePair(ours.id, ours.id, {}, () => s))).toBe(2);
    const locals = (await localComponents(quiet, never))!;
    expect(await until(s => detect(locals, quiet, s))).toBeGreaterThan(5);
  });
  it('refuses a component that is gone or not on a page', async () => {
    const a = put(component('A'))[0], orphan = component('B');
    for (const id of ['gone', page.id, orphan.id]) await expect(comparePair(id, a.id, {}, () => on)).rejects.toThrow('no longer exists');
  });
  it('compares a set with errors, and warns when the one that stays is only an idea', async () => {
    const a = component('A'), b = component('🟡 WIP', []), idea = component('⚪ IDEA · B'); put(a, b, idea); broken(a, 'componentPropertyDefinitions');
    expect(await comparePair(a.id, idea.id, {}, () => on)).toMatchObject({ settings: [], warn: '"⚪ IDEA · B" is marked IDEA. Are you sure that it stays?' });
  });
  it('says what the kit still needs', async () => {
    const mdb = add('PAGE', { name: 'MDB' }), old = set('Button', [component('Variant=Primary, Size=Small'), component('Variant=Dark'), component('State=Idle')]), stay = kit('button'); mdb.appendChild(old); put(stay);
    const c = (await comparePair(old.id, stay.id, {}, () => on))!;
    expect(c.pairs.map(x => x.listed)).toEqual(['Needs "button-small", which is not in this file yet', 'Needs "button" with severity: Contrast, which is not in this file yet', '']);
    // Only the large one is in the file: the normal one is missing too.
    const large = kit('button-large'); page.children = []; put(large);
    expect((await comparePair(old.id, large.id, {}, () => on))!.pairs[0].listed).toBe('Needs "button-large-small", which is not in this file yet');
    const odd = set('button', [component('Severity=Primary, Outlined=True')]); page.children = []; put(odd);
    expect((await comparePair(old.id, odd.id, {}, () => on))!.pairs[2].listed).toBe('Needs "button" with normal settings, which is not in this file yet');
  });
  it('leaves an MDB part without a PrimeNG part to its content', async () => {
    const mdb = add('PAGE', { name: 'MDB' }), old = component('Whatsit', [text('a')]), stay = set('X', [component('Severity=Primary', [text('a')])]); mdb.appendChild(old); put(stay);
    expect((await comparePair(old.id, stay.id, {}, () => on))!.pairs[0]).toMatchObject({ to: stay.children[0], listed: undefined });
  });
  it('leaves very large sets out, and puts the most used pair first', async () => {
    const big = set('Icons', Array.from({ length: 101 }, (_, i) => component(`N=${i}`)));
    const pair = (t: string) => [component(`${t}1`, [text(t), add(t)]), component(`${t}2`, [text(t), add(t)])], [a, a2] = pair('STAR'), [b, b2] = pair('LINE');
    const old1 = component('OLD | x', [add('POLYGON')]), old2 = component('OLD | y', [add('ELLIPSE')]);
    put(big, a, a2, b, b2, old1, old2, use(a), use(a), use(a2), use(b), use(b), use(b), use(b2), use(b2), use(old1), use(old2), use(old2));
    const d = (await detect((await localComponents(quiet, never))!, quiet, on))!;
    expect([d.large, d.list.map(c => [c.from, c.uses]), d.leftovers.map(l => l.uses)]).toEqual([1, [[b2.id, 2], [a2.id, 1]], [2, 1]]);
  });
  it('explains why a selected copy is left alone', async () => {
    const a = component('A', [text('a'), text('b'), text('c')]), b = set('B', [component('S=1'), component('S=2')]), [, , one] = put(a, b, use(a)), c = (await comparePair(a.id, b.id, {}, () => on))!;
    expect([whyNot(c, [one.id]), whyNot(c, []), whyNot(c, ['other'])]).toEqual(['No variant is chosen for it', '', '']);
    const same = (await comparePair(a.id, a.id, {}, () => on).catch(e => e.message));
    expect(same).toBe('Choose two different components.');
  });
  it('takes one from a main component only when there is no other', async () => {
    const a = component('A', [text('a')]), b = component('B', [text('a')]), inner = use(a); put(a, b, component('Card', [inner]));
    const c = (await comparePair(a.id, b.id, {}, () => on))!;
    expect(usesOf(c, true).map(u => u.node)).toEqual([inner]);
  });
  it('finds the copy around a selected text, also in an instance', async () => {
    const a = component('A', [text('a')]), b = component('B', [text('a')]), [, , one] = put(a, b, use(a)), c = (await comparePair(a.id, b.id, {}, () => on))!;
    expect(usesOf(c, true, [`I${one.id};t`]).map(u => u.node)).toEqual([one]);
    c.pairs[0].uses[0] = Object.assign(one, { id: 'I1:2;3:4' });
    expect(usesOf(c, true, ['I1:2;3:4;t']).map(u => u.node)).toEqual([one]);
  });
  it('skips a copy that was changed or deleted since', async () => {
    const a = component('A', [text('a')]), b = component('B', [text('a')]), [, , one, two] = put(a, b, use(a), use(a)), c = (await comparePair(a.id, b.id, {}, () => on))!, uses = usesOf(c, false);
    one.main = b; two.remove();
    expect((await mergeUses(uses, b, false, all, on)).skipped).toMatchObject([{ nodeName: 'A', reason: 'Changed since the comparison' }, { nodeName: '', reason: 'Changed since the comparison' }]);
  });
});

describe('External', () => {
  const far = (name: string, kids: any[] = [], p: any = {}) => component(name, kids, { remote: true, ...p });
  const find = async (...r: any[]) => { const f = nothingFound(); await findSources(r, f, quiet, never); return [...f.groups.values()]; };
  const go = (group: any, to: string | null = null, step: any = on) => replaceSources([{ group, to }], all, step);
  const local = (node: any) => ({ node, page: 'Cart' });
  it('skips what is gone, and knows a detached copy of a library component', async () => {
    const slice = add('SLICE'); delete slice.findAllWithCriteria;
    const d = add('FRAME', { name: 'Chip', detachedInfo: { type: 'library', componentKey: 'far' } }); put(d);
    expect((await find(gone(add('FRAME')), slice, d)).map(g => [g.key, g.origin])).toEqual([['detached|far', 'detached']]);
  });
  it('suggests the one with most settings in common, and says there are more', async () => {
    const lib = set('Chip', [component('Size=Small, Tone=Red')], { remote: true }); lib.children[0].remote = true;
    const [g] = await find(put(use(lib.children[0]))[0]);
    const one = set('Chip', [component('Size=Small, Tone=Red')]), plain = component('Chip');
    expect(suggestLocal(g, [plain, one].map(local))).toEqual({ to: one.id, note: '2 components in this file have this name' });
    broken(lib.children[0], 'variantProperties');
    expect(suggestLocal(g, [local(plain)])).toEqual({ to: plain.id, note: '' });
    figma().root.setSharedPluginData('token_bridge', 'copies', '{oops');
    expect(suggestLocal(g, [local(plain)]).to).toBe(plain.id);
  });
  it('picks a variant although the set of the old one cannot be read', () => {
    const lib = set('Chip', [component('Size=Small')]), main = lib.children[0]; lib.children = [];
    expect(variantFor(main, component('Chip')).lost).toEqual(['size "Small"']);
  });
  it('makes a readable copy of a set in several ways', async () => {
    const lib = set('Chip', [component('S=1'), component('S=2')], { remote: true }); lib.children.forEach((c: any) => { c.remote = true; });
    // Figma gives back a copy that still belongs to the library.
    const clone = lib.clone; lib.clone = function () { const s = clone.call(this); s.remote = true; return s; };
    lib.children.forEach((c: any) => { const k = c.clone; c.clone = function () { const x = k.call(this); x.remote = true; return x; }; });
    const [a] = put(use(lib.children[1])), [g] = await find(a);
    expect(await go(g)).toMatchObject({ done: 1, skipped: [] });
    expect([a.main.parent.name, a.main.parent.children.length, a.main.remote]).toEqual(['Chip', 2, false]);
    // Next time the same copy is used, and only a missing variant is added.
    lib.appendChild(far('S=3')); const [b] = put(use(lib.children[2])), [h] = await find(b);
    await go(h);
    expect([b.main.parent, b.main.name, a.main.parent.children.length]).toEqual([a.main.parent, 'S=3', 3]);
  });
  it('keeps a variant in the copy that the library has removed since', async () => {
    const lib = set('Chip', [far('S=1'), far('S=2')], { remote: true }), [a] = put(use(lib.children[0])); await go((await find(a))[0]);
    lib.children[1].remove();
    const [b] = put(use(lib.children[0]));
    expect(await go((await find(b))[0])).toMatchObject({ done: 1, skipped: [] });
    expect(b.main.parent.children.map((c: any) => c.name)).toEqual(['S=1', 'S=2']);
  });
  it('reports a copy that got another size', async () => {
    const own = component('Chip', [], { width: 60 }), [, a] = put(own, use(far('Chip')));
    a.resize = () => {}; a.swapComponent = function (c: any) { this.main = c; this.width = c.width; };
    expect((await go((await find(a))[0], own.id)).resized).toEqual([a.id]);
  });
  it('takes only the used variants of a very large set', async () => {
    const lib = set('Icon', Array.from({ length: 101 }, (_, i) => far(`N=${i}`)), { remote: true }), [a] = put(use(lib.children[7])), [g] = await find(a);
    await go(g);
    expect(a.main.parent.children.map((c: any) => c.name)).toEqual(['N=7']);
  });
  it('copies a single component, and uses that copy again', async () => {
    const lib = far('Chip'), [a] = put(use(lib)); await go((await find(a))[0]);
    const [b] = put(use(lib)), [g] = await find(b);
    await go(g, a.main.id);
    expect(b.main).toBe(a.main);
    // The copy was turned into something else by hand: a new one is made.
    const id = a.main.id; nodes.set(id, Object.assign(add('FRAME'), { parent: page }));
    const [c] = put(use(lib)); await go((await find(c))[0]);
    expect(c.main.id).not.toBe(id);
  });
  it('removes half-made parts when Figma refuses', async () => {
    file.refuseClones(true);
    const count = () => [...nodes.values()].filter(n => n.type === 'COMPONENT' && !n.remote).length;
    const lib = set('Chip', [far('S=1'), far('S=2')], { remote: true }), [a, chip] = put(use(lib.children[0]), use(far('Tag')));
    const make = figma().createComponentFromNode;
    figma().combineAsVariants = (l: any[]) => { l[0].remove(); throw new Error('no'); };
    expect((await go((await find(a))[0])).skipped[0].reason).toBe('no');
    figma().createComponentFromNode = () => { throw new Error('never'); };
    expect((await go((await find(chip))[0])).skipped[0].reason).toBe('never');
    figma().createComponentFromNode = (f: any) => { f.remove(); throw new Error('late'); };
    expect((await go((await find(chip))[0])).skipped[0].reason).toBe('late');
    figma().createComponentFromNode = make;
    expect(count()).toBe(0);
  });
  it('makes a component from the first use when the original is gone', async () => {
    const [lost, frame] = put(use(null, { name: 'Chip' }), add('FRAME', { name: 'Tag', detachedInfo: { type: 'library', componentKey: 'far' }, clone() { const f = add('FRAME', { name: 'Tag' }); page.appendChild(f); return f; }, layoutSizingHorizontal: 'HUG' }));
    const [a, b] = await find(lost, frame);
    figma().createComponentFromNode = ((real: any) => (f: any) => { if (figma().no) throw new Error('no'); return real(f); })(figma().createComponentFromNode);
    figma().no = true;
    expect((await go(a)).skipped[0].reason).toBe('no');
    figma().no = false;
    expect(await go(a)).toMatchObject({ done: 1 });
    const made = await go(b);
    expect([lost.main.name, made.created.length]).toEqual(['Chip', 1]);
    const [other] = await find(put(use(null, { name: 'Gone' }))[0]);
    nodes.get(other.uses[0].nodeId).type = 'TEXT';
    expect((await go(other)).skipped[0].reason).toBe('No layer to make the component from');
    other.uses[0].nested = true;
    expect((await replaceSources([{ group: other, to: null }], all, on)).skipped[0].reason).toBe('No layer to make the component from');
  });
  it('says why one is not replaced, and can stop', async () => {
    const own = component('Chip'), main = far('Chip'), [, a, card] = put(own, use(main), component('Card', [use(main)])), [g] = await find(a);
    expect((await go(g, 'gone')).skipped[0].reason).toBe('The chosen component no longer exists');
    expect(await go(g, own.id, stop)).toMatchObject({ stopped: true, done: 0 });
    expect((await go({ ...g, mains: new Map() }, own.id, on)).done).toBe(1);
    expect((await go(g, own.id)).skipped[0].reason).toBe('Changed since the search');
    a.remove();
    expect((await go(g, own.id)).skipped[0].reason).toBe('Changed since the search');
    expect((await go({ ...g, uses: [{ ...g.uses[0], nested: true }] }, own.id)).followed).toBe(1);
    const other = set('Chip', [component('Size=Large')]), lib = set('Chip', [far('Size=Small')], { remote: true }), [b] = put(use(lib.children[0])); put(other);
    expect((await go((await find(b))[0], other.id)).skipped[0].reason).toBe('"Chip" has no size "Small"');
    expect(card.children[0].main).toBe(main);
  });
});

describe('swapping without losing anything', () => {
  const swap = (node: any, to: any, show = {}, own?: any) => swapTo(node, node.main, to, show, own);
  const label = (fontSize: any = 14, p: any = {}) => text('Buy', 'label', { fontSize, fills: [red], ...p });
  const why = (x: Promise<unknown>) => x.then(() => '', e => e.message);
  it('stops at a text it cannot keep, and shortens it in the message', async () => {
    const a = component('A', [text('A very long text that has no place at all')]), b = component('B'), c = component('C', [text('z', 'Label', { hasMissingFont: true })]);
    expect(await why(swap(use(a), b))).toBe('Text would be lost: "A very long text that has no p…"');
    const d = component('D', [text('q')]); const [one] = put(use(d)); c.children[0].hasMissingFont = true;
    one.swapComponent = function (x: any) { this.main = x; this.children[0].hasMissingFont = true; this.children[0].characters = 'z'; };
    one.clone = function () { return this.copy ??= Object.assign(use(d), { swapComponent: one.swapComponent }); };
    expect(await why(swap(one, c))).toBe('Its font is not installed');
  });
  it('does not count a hidden text', async () => {
    const a = component('A', [text('x', 'Hint', { visible: false }), text('a')]), b = component('B', [text('b')]), [one] = put(use(a));
    await swap(one, b);
    expect(one.children.map((c: any) => c.characters)).toEqual(['a']);
  });
  it('goes back to the old component when the real swap fails after the trial', async () => {
    const a = component('A', [text('a')]), b = component('B', [text('b')]), one = use(a), lost = use(null, {}); lost.appendChild(text('a')); put(one, lost);
    for (const n of [one, lost]) { const real = n.swapComponent; n.swapComponent = function (c: any) { real.call(this, c); if (c === b) throw new Error('late'); }; }
    expect([await why(swap(one, b)), one.main]).toEqual(['late', a]);
    expect(await why(swap(lost, b))).toBe('late');
  });
  it('keeps a size that fits or fills, and leaves what Figma refuses', async () => {
    const a = component('A'), b = component('B', [], { width: 60, height: 20 });
    const [hug, fill] = put(use(a, { layoutSizingHorizontal: 'HUG', layoutSizingVertical: 'HUG' }), use(a, { layoutSizingHorizontal: 'FILL', layoutSizingVertical: 'FILL' }));
    for (const n of [hug, fill]) { const real = n.swapComponent; n.swapComponent = function (c: any) { real.call(this, c); this.layoutSizingHorizontal = this.layoutSizingVertical = 'FIXED'; }; }
    await swap(hug, b); await swap(fill, b);
    expect([[hug.width, hug.height], [fill.layoutSizingHorizontal, fill.layoutSizingVertical]]).toEqual([[60, 20], ['FILL', 'FILL']]);
  });
  it('carries settings over by name', async () => {
    const on = (value: any, type = 'BOOLEAN') => ({ type, value }), a = component('A', [], { componentPropertyDefinitions: {} }), b = component('B'), [one] = put(use(a, { componentProperties: { 'On#1': on(false), Size: on('L', 'VARIANT') } }));
    const set: any[] = [], clone = one.clone;
    const like = (n: any) => { const real = n.swapComponent; n.swapComponent = function (c: any) { real.call(this, c); this.componentProperties = { 'on#7': on(true) }; }; n.setProperties = (x: any) => { set.push(x); }; return n; };
    like(one); one.clone = function () { const c = like(clone.call(this)); c.componentProperties = this.componentProperties; return c; };
    await swap(one, b);
    expect(set).toEqual([{ 'on#7': false }, { 'on#7': false }]);
  });
  it('takes along exactly one icon', async () => {
    const icon = component('Home', [vector([red])], { width: 16, height: 16 }), b = component('B', [label()]);
    const two = component('A', [use(icon), use(icon)]), none = component('A', [use(icon, { visible: false })]), nested = component('A', [use(component('Wrap', [add('FRAME', {}, [use(icon)])]))]);
    none.children[0].visible = false; put(b);
    const hidden = put(use(none))[0]; hidden.children[0].visible = false;
    expect(await why(swap(put(use(two))[0], b, { icon: true }))).toBe('Has more than one icon');
    expect(await why(swap(hidden, b, { icon: true }))).toBe('Its icon was not found');
    expect(await why(swap(put(use(nested))[0], b, { icon: true }))).toBe('Its icon would be lost: the new button has no setting for it');
    const lib = component('A', [use(component('Home', [], { remote: true }))]);
    expect(await why(swap(put(use(lib))[0], b, { icon: true }))).toMatch(/^Its icon is from another file/);
  });
  it('gives the icon of our button the color and size of the text', async () => {
    const icons = set('Icon', [10, 14].map(w => component(`Size=${w}, Variant=Home`, [vector([blue], { strokes: [blue] }), vector([], {})], { width: w, height: w }))), pad = variable('pad', 6);
    const to = component('Ours', [use(icons.children[0], { name: 'icon' }), label()], { paddingLeft: 6, paddingRight: 2, boundVariables: { paddingLeft: alias(pad), paddingRight: { id: 'gone' } } });
    const make = (l: any, i: any = use(icons.children[0], { name: 'icon' })) => { const n = use(to, { componentProperties: { 'icon name#1': { type: 'INSTANCE_SWAP', value: '' } }, setProperties(x: any) { this.set = x; }, paddingLeft: 1, paddingRight: 1 }); n.children = []; [i, l].forEach(c => c && n.appendChild(c)); return n; };
    const one = make(label());
    await tidy(one, to);
    expect([one.set, one.children[0].width, one.children[0].children.map((v: any) => [v.fills, v.strokes])]).toEqual([{ 'icon name#1': icons.children[1].id }, 14, [[[red], [red]], [[], []]]]);
    expect([one.paddingLeft, one.boundVariables.paddingLeft, one.paddingRight]).toEqual([6, alias(pad), 2]);
    // Mixed text sizes and colors say nothing about the icon; a component of its own has one size only.
    const many = make(label(mixed)), colors = make(label(14, { fills: mixed })), single = make(label(16), use(component('Own', [], { width: 16 }), { name: 'icon' })), bare = make(null);
    for (const n of [many, colors, single, bare]) await tidy(n, to);
    expect([many.set, many.children[0].width, colors.children[0].width, single.set, bare.set]).toEqual([undefined, 10, 10, undefined, undefined]);
  });
});

describe('connecting a detached instance again', () => {
  const chip = (kids: any[] = [], p: any = {}) => { const c = component('Chip', kids, p); put(c); return c; };
  const loose = (from: any, kids: any[] = [], p: any = {}) => add('FRAME', { name: 'Chip', detachedInfo: { type: 'local', componentId: from.id }, ...p }, kids);
  const go = async (frame: any, to: any) => { const f = nothingFound(); await findSources([frame], f, quiet, never); return replaceSources([{ group: [...f.groups.values()][0], to: to.id }], all, on); };
  it('keeps its place and layout', async () => {
    const c = chip([text('a')]), clicks: any[] = [], make = c.createInstance;
    c.createInstance = function () { const i = make.call(this); i.setReactionsAsync = async (r: any) => { clicks.push(...r); }; return i; };
    const f = loose(c, [text('b')], { layoutPositioning: 'AUTO', layoutAlign: 'STRETCH', layoutGrow: 1, reactions: ['open'] }), row = add('FRAME', { layoutMode: 'HORIZONTAL' }, [add('FRAME'), f, add('FRAME')]); put(row);
    expect(await go(f, c)).toMatchObject({ done: 1, skipped: [] });
    expect([row.children[1].main, row.children[1].layoutAlign, row.children[1].layoutGrow, row.children[1].children[0].characters, clicks, f.removed]).toEqual([c, 'STRETCH', 1, 'b', ['open'], true]);
  });
  it('refuses one that looks different in any way', async () => {
    const other = component('Other'), icon = component('Icon'), c = chip([add('FRAME', { name: 'Box', fontSize: mixed }), use(icon)]);
    const kids = (p: any = {}, i = icon) => [add('FRAME', { name: 'Box', fontSize: mixed, ...p }), use(i, { name: 'Icon' })];
    for (const bad of [kids({ name: 'Bux' }), kids({ reactions: ['x'] }), kids({ opacity: 0.5 }), kids({}, other), kids().slice(0, 1)]) {
      const [f] = put(loose(c, bad));
      expect((await go(f, c)).skipped[0].reason).toBe('Looks different from "Chip"; connect it by hand');
    }
    expect(await go(put(loose(c, kids()))[0], c)).toMatchObject({ done: 1 });
  });
  it('refuses one with a layer inside that was turned, moved or resized', async () => {
    const box = (p: any = {}) => add('RECTANGLE', { name: 'Box', rotation: 0, x: 5, y: 5, width: 20, height: 20, ...p }), c = chip([box()]);
    for (const p of [{ rotation: 45 }, { x: 9 }, { width: 30 }]) {
      const [f] = put(loose(c, [box(p)]));
      expect((await go(f, c)).skipped[0]?.reason).toBe('Looks different from "Chip"; connect it by hand');
    }
    // In a copy with another size the layers inside have moved along, and they do so again.
    expect(await go(put(loose(c, [box({ x: 9 })], { width: 300 }))[0], c)).toMatchObject({ done: 1 });
    // Auto layout places the layers itself, so another text may move them.
    const row = chip([box()], { layoutMode: 'HORIZONTAL' });
    expect(await go(put(loose(row, [box({ x: 9 })], { layoutMode: 'HORIZONTAL' }))[0], row)).toMatchObject({ done: 1 });
  });
  it('reads a layer that cannot have others inside, as Figma gives it', async () => {
    const line = () => { const l = add('LINE', { name: 'Line' }); return l; }, c = chip([line()]), [f] = put(loose(c, [line()]));
    for (const l of [c.children[0], f.children[0]]) l.children = undefined;
    expect(await go(f, c)).toMatchObject({ done: 1, skipped: [] });
  });
  it('leaves the frame alone when something fails halfway', async () => {
    const c = chip([]), [f] = put(loose(c));
    c.createInstance = () => { const i = use(c); page.appendChild(i); Object.defineProperty(i, 'visible', { set() { throw new Error('no'); }, get: () => true }); return i; };
    const before = page.children.length;
    expect((await go(f, c)).skipped[0].reason).toBe('no');
    expect([f.removed, page.children.length]).toEqual([false, before]);
  });
  it('refuses a frame without a place', async () => {
    const c = chip([]), f = loose(c);
    expect((await go(f, c)).skipped[0].reason).toBe('Layer no longer exists');
  });
});

it('describes a look with mixed values, lines, effects and hidden layers', () => {
  const n = add('FRAME', { fills: mixed, strokes: [red], strokeWeight: mixed, effects: [{ visible: false }, {}] }, [add('RECTANGLE', { visible: false, fills: [red] }), add('RECTANGLE', { fills: [red] })]);
  expect(seen(n)).toBe('[["mixed",[["SOLID",1,[255,0,0]]],"mixed",1],null,1,[[["SOLID",1,[255,0,0]]],[],0,0],null]');
  const bare = { ...n, fills: undefined, strokes: undefined, effects: undefined, children: undefined };
  expect(seen(bare as any)).toBe('[[[],[],0,0],null,1]');
});
void ({} as VarInfo); void none;
