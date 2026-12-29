import { beforeEach, expect, it } from 'vitest';
import { BUTTON_PACKAGE as PACK, sizeTokens, summary } from '../src/core/package';
import { add, alias, component, deref, fontList, page, set, use, variable, words } from './fake-figma';
import { startPlugin, type Plugin } from './start-plugin';

let p: Plugin, own: Record<string, any>, kit: Record<string, any>;
const BLUE = { r: 82 / 255, g: 96 / 255, b: 1, a: 1 }, LIGHT = { r: 0, g: 0.5, b: 1, a: 1 };
const linked = (v: any, more: any = {}) => ({ type: 'SOLID', color: deref(v), boundVariables: { color: alias(v) }, ...more });
const NAMES = ['Icon Only=False, Rounded=False', 'Icon Only=True, Rounded=True'];

/** Clones like Figma does: sizes, links and colors come along. */
const copyOf = (n: any): any => {
  const keep = { width: n.width, height: n.height, x: n.x, y: n.y, fills: n.fills, strokes: n.strokes, boundVariables: { ...n.boundVariables }, paddingTop: n.paddingTop, paddingBottom: n.paddingBottom, paddingLeft: n.paddingLeft, paddingRight: n.paddingRight, layoutSizingHorizontal: n.layoutSizingHorizontal, layoutSizingVertical: n.layoutSizingVertical, primaryAxisAlignItems: n.primaryAxisAlignItems };
  if (n.type === 'COMPONENT') return component(n.name, n.children.map(copyOf), keep);
  if (n.type === 'TEXT') return words(n.characters, {}, { ...keep, name: n.name, fontSize: n.fontSize });
  const i = use(n.main, keep); i.children = []; n.children.map(copyOf).forEach((c: any) => i.appendChild(c));
  i.overrides = n.overrides.length ? i.children.map((c: any) => ({ id: c.id, overriddenFields: ['fills'] })) : [];
  return i;
};
const button = (name: string, more: any = {}) => {
  const icon = component('check', [words('✓')]);
  const variants = NAMES.map((n, i) => {
    const glyph = use(icon), t = glyph.children[0];
    t.fills = [linked(kit['button/primary/background'])]; t.strokes = [];
    glyph.overrides = [{ id: t.id, overriddenFields: ['fills'] }];
    const label = words('Button', {}, { fontSize: 14, fills: [{ type: 'SOLID', color: LIGHT }, { type: 'IMAGE' }] });
    delete label.children;
    return component(n, [glyph, label], { width: i ? 36 : 111, height: 36, paddingTop: 6, paddingBottom: 6, paddingLeft: i ? 0 : 10, paddingRight: i ? 0 : 10, layoutSizingVertical: 'HUG', primaryAxisAlignItems: 'MIN',
      fills: [linked(kit['button/primary/background'])], strokes: [linked(kit['button/primary/border/color'], { opacity: 0.5 }), linked(kit['button/danger'])] });
  });
  const s = set(name, variants, { x: 10, y: 20, width: 580, ...more });
  s.clone = () => { const c = set(s.name, s.children.map(copyOf)); page.appendChild(c); return c; };
  page.appendChild(s);
  return s;
};
const named = (name: string) => page.children.filter((n: any) => n.name === name);
const check = () => p.get('package', { type: 'package' });
/** Prepares, and ticks everything on the check screen. */
const prepare = async () => {
  const all = await p.ask({ type: 'run-package' }), r: any = all.find(m => m.type === 'review');
  return r ? p.ask({ ...r.request, mains: r.mains.map((m: any) => m.id) }) : all;
};
const said = (all: any[]) => all.find(m => m.type === 'done' || m.type === 'error')?.text;

beforeEach(async () => {
  p = await startPlugin();
  own = {}; kit = {};
  own[PACK.font] = variable(PACK.font, 'Poppins');
  fontList.push({ fontName: { family: 'Poppins', style: 'Medium' } });
  for (const n of [...PACK.colors, 'button/danger']) { own[n] = variable(n, BLUE); kit[n] = variable(n, LIGHT, { remote: true }, 'Kit'); }
  const sizes = { 'button/sm': [8, 4, 12, 28], 'button/lg': [12, 8, 16, 42] };
  for (const [t, list] of Object.entries(sizes)) Object.values(sizeTokens(t)).forEach((n, i) => { own[n] = variable(n, list[i]); });
});

it('puts equal changes together', () => {
  expect(summary([{ what: 'A', from: 1, to: 2 }, { what: 'A', from: 1, to: 2 }, { what: 'A', from: 3, to: 2 }])).toEqual([{ what: 'A', from: 1, to: 2, count: 2 }, { what: 'A', from: 3, to: 2, count: 1 }]);
});
it('shows what is open and changes nothing', async () => {
  const b = button('button primeng'), before = JSON.stringify(b.children.map((c: any) => [c.fills, c.width]));
  const { steps } = await check();
  expect(steps.map(s => [s.title, s.id])).toEqual([['Colors and text', b.id], ['Small', ''], ['Large', '']]);
  expect(steps[0].open).toEqual([{ what: 'button/primary/background', from: LIGHT, to: BLUE, count: 4 }, { what: 'button/primary/border/color', from: { ...LIGHT, a: 0.5 }, to: BLUE, count: 2 }, { what: 'Position of the text', from: 'left', to: 'center', count: 2 }, { what: 'Font', from: 'Inter', to: 'Poppins', count: 2 }]);
  expect(steps[2].open).toContainEqual({ what: 'Only an icon: height', from: 36, to: 42, count: 1 });
  expect([JSON.stringify(b.children.map((c: any) => [c.fills, c.width])), page.children.length]).toEqual([before, 1]);
});
it('makes small and large, corrects the colors, and a second run changes nothing', async () => {
  const b = button('button primeng');
  expect(said(await prepare())).toMatch(/^Made "button primeng-small" and "button primeng-large"\. Changed \d+ values/);
  const [s] = named('button primeng-small'), [l] = named('button primeng-large');
  const look = (x: any) => x.children.map((c: any) => [c.paddingTop, c.paddingBottom, c.paddingLeft, c.paddingRight, c.children[1].fontSize, c.width, c.height]);
  expect(look(s)).toEqual([[4, 4, 8, 8, 12, 111, 36], [4, 4, 0, 0, 12, 28, 28]]);
  expect(look(l)).toEqual([[8, 8, 12, 12, 16, 111, 36], [8, 8, 0, 0, 16, 42, 42]]);
  expect(look(b)[0]).toEqual([6, 6, 10, 10, 14, 111, 36]);
  expect([s.children[0].layoutSizingVertical, s.children[1].layoutSizingVertical, s.x, l.x, s.y]).toEqual(['HUG', 'FIXED', 630, 770, 20]);
  for (const x of [b, s, l]) {
    const c = x.children[0];
    expect([c.fills[0].boundVariables.color.id, c.children[0].children[0].fills[0].boundVariables.color.id, c.strokes[0].opacity, c.strokes[1].boundVariables.color.id])
      .toEqual([own['button/primary/background'].id, own['button/primary/background'].id, 0.5, kit['button/danger'].id]);
  }
  for (const x of [b, s, l]) for (const c of x.children) expect([c.primaryAxisAlignItems, c.children[1].boundVariables.fontFamily.id, c.children[0].children[0].boundVariables.fontFamily]).toEqual(['CENTER', own[PACK.font].id, undefined]);
  const { steps } = await check();
  expect(steps.map(x => [!!x.id, x.open.length, x.done.length > 0])).toEqual([[true, 0, true], [true, 0, true], [true, 0, true]]);
  const count = page.children.length;
  expect([said(await prepare()), page.children.length]).toEqual(['Everything is right already. Nothing was changed.', count]);
});
it('counts up to exactly what it changes', async () => {
  button('button primeng');
  const seen: string[] = [];
  p.hear(m => { if (m.type === 'busy' && /Preparing/.test(m.text)) seen.push(m.text); });
  const changed = said(await prepare()).match(/Changed (\d+)/)![1];
  expect([seen[0], seen[seen.length - 1]]).toEqual([`Preparing the button… 0/${changed}`, `Preparing the button… ${changed}/${changed}`]);
});
it('finishes a component that is half done instead of making another', async () => {
  button('button primeng'); const s = button('button primeng-small');
  await prepare();
  expect([named('button primeng-small'), s.children[1].width]).toEqual([[s], 28]);
});
it('leaves a component alone that was not ticked, and still makes the missing ones', async () => {
  const b = button('button primeng');
  const all = await p.ask({ type: 'run-package', mains: [] });
  expect((all.find(m => m.type === 'done') as any).skipped).toEqual([{ reason: 'In a main component you did not tick', count: 1, nodeIds: [b.id] }]);
  expect([b.children[0].fills[0].boundVariables.color.id, named('button primeng-large').length]).toEqual([kit['button/primary/background'].id, 1]);
});
it('never makes a new override inside an icon, and says so', async () => {
  const b = button('button primeng');
  for (const c of b.children) c.children[0].overrides = [];
  const all = await prepare(), glyph = b.children[0].children[0].children[0];
  expect((all.find(m => m.type === 'done') as any).skipped[0].reason).toMatch(/comes from the icon itself/);
  expect(glyph.fills[0].boundVariables.color.id).toBe(kit['button/primary/background'].id);
});
it('sets the text size in an icon only when the button sets it already', async () => {
  const b = button('button primeng'), glyph = b.children[0].children[0].children[0];
  glyph.boundVariables = { fontSize: [alias(own['button/lg/font/size'])] };
  await prepare();
  const [s] = named('button primeng-small');
  expect([s.children[0], s.children[1]].map(c => c.children[0].children[0].boundVariables.fontSize?.id)).toEqual([own['button/sm/font/size'].id, undefined]);
});
it('reports a font that is not installed', async () => {
  button('button primeng'); const s = button('button primeng-small');
  s.children[0].children[1].hasMissingFont = true;
  expect(((await prepare()).find(m => m.type === 'done') as any).skipped).toEqual([{ reason: 'Its font is not installed', count: 1, nodeIds: [s.children[0].id] }]);
});
it('changes one value when only one is open', async () => {
  const b = button('button primeng');
  await prepare();
  b.children[0].fills = [linked(kit['button/primary/background'])];
  expect(said(await prepare())).toMatch(/^Changed 1 value\./);
});

const stop = async () => { const { stop, steps } = await check(); expect(steps).toEqual([]); return stop; };
it('says why it cannot start', async () => {
  expect(await stop()).toMatch(/"button primeng" is not in this file/);
  const flat = component('button primeng'); page.appendChild(flat);
  expect(await stop()).toMatch(/has no variants/);
  flat.remove();
  const b = button('button primeng'), twin = button('button primeng');
  expect(await stop()).toMatch(/There are 2 components called "button primeng"/);
  expect(await p.ask({ type: 'run-package' })).toHaveLength(1);
  twin.remove();
  const other = add('PAGE', { name: 'Other' }); (figma.root.children as any).push(other);
  const s = button('button primeng-small'); other.appendChild(s);
  expect(await stop()).toMatch(/is on page "Other"\. Move it to page "Cart"/);
  s.remove();
  const again = variable('button/link/color', LIGHT);
  expect(await stop()).toMatch(/two variables called "button\/link\/color"/);
  again.remove(); own['button/link/color'].remove();
  expect(await stop()).toMatch(/no variable called "button\/link\/color"\. /);
  for (const n of PACK.colors) own[n].remove();
  expect(await stop()).toMatch(/and 12 more/);
  expect(b.removed).toBe(false);
});
it('ignores an archived twin, and links whose variable is gone', async () => {
  const b = button('button primeng');
  page.appendChild(add('FRAME', { name: 'Archive' }, [button('button primeng')]));
  b.children[0].fills = [linked(kit['button/danger'], { boundVariables: { color: { type: 'VARIABLE_ALIAS', id: 'gone' } } })];
  b.children[0].strokes = Symbol('mixed');
  expect((await check()).stop).toBe('');
});
it('can be cancelled at every point, and a next run finishes', async () => {
  button('button primeng');
  for (const at of [/page 1/, /Checking the button/]) { p.cancelAt(at); expect(await p.ask({ type: 'package' })).toEqual([]); }
  const r: any = await p.get('review', { type: 'run-package' }), mains = r.mains.map((m: any) => m.id);
  p.cancelAt(/Preparing the button… 2\/\d/);
  expect(said(await p.ask({ type: 'run-package', mains }))).toMatch(/^Stopped; run it again/);
  // Now while the copy is read: it exists already, so the next run must finish that one.
  // Reading does not count up, so the same number comes again.
  let same = 0;
  p.hear(m => { if (m.type === 'busy' && /Preparing the button… 8\/\d/.test(m.text) && ++same === 2) p.tell({ type: 'cancel' }); });
  await p.ask({ type: 'run-package', mains });
  expect(named('button primeng-small')).toHaveLength(1);
  await prepare();
  expect([named('button primeng-small').length, (await check()).steps.every(s => s.id && !s.open.length)]).toEqual([1, true]);
});
