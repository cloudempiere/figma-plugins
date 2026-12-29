import { fileIcons, ownIcon } from '../src/plugin/icons';
import { beforeEach, describe, expect, it } from 'vitest';
import { forOurs, translate, variantLike } from '../src/core/translate';
import { comparePair, mergeUses, usesOf, whyNot } from '../src/plugin/merge';
import { add, component, freshFile, nodes, page, set, text, use } from './fake-figma';

const old = (p: Record<string, string>) => ({ Variant: 'Primary-base', Shape: 'Rectangular', Size: 'Large', State: 'Default', Icon: 'False', 'Icon-side': 'None', ...p });

describe('the list for buttons', () => {
  it('follows the Nx docs', () => {
    const t = (p: Record<string, string>) => { const w = translate('p-button', old(p))!; return [w.settings, w.size, w.stop]; };
    expect(t({})).toEqual([{ severity: 'Primary' }, 'large', '']);
    expect(t({ Variant: 'Warning-outline', Size: 'Small' })).toEqual([{ severity: 'Warn', outlined: 'True' }, 'small', '']);
    expect(t({ Variant: 'Link', State: 'Hover', Size: 'Default' })).toEqual([{ text: 'True', state: 'Hover' }, '', '']);
    // Its name says solid, but it is light blue with blue text in the shop file.
    expect(t({ Variant: 'Primary solid', Size: 'Small' })).toEqual([{ severity: 'Primary', text: 'True' }, 'small', '']);
    expect(translate('p-button', old({}))!.show).toEqual({ 'show left icon': false, 'show right icon': false });
  });
  it('never guesses a word it does not know', () => {
    expect(translate('p-button', old({ Variant: 'Pink-base' }))!.stop).toBe('"Variant: Pink-base" is not in the list for p-button');
    expect(translate('p-chip', {})).toBeNull();
  });
  it('knows where the icon goes in the button of the kit', () => {
    const t = (side: string) => { const w = translate('p-button', old({ Icon: 'True', 'Icon-side': side }))!; return [w.icon, w.settings, w.show, w.stop]; };
    const primary = { severity: 'Primary' };
    expect(t('Left')).toEqual(['left', primary, { 'show left icon': true, 'show right icon': false }, '']);
    expect(t('Right')).toEqual(['right', primary, { 'show left icon': false, 'show right icon': true }, '']);
    expect(t('None')).toEqual(['only', { ...primary, 'icon only': 'True' }, { 'icon only': true, 'show left icon': false, 'show right icon': false }, '']);
  });
  it('knows light, dark and focused, as chosen by the user', () => {
    const t = (p: Record<string, string>) => translate('p-button', old({ Size: 'Medium', ...p }))!;
    expect([t({ Variant: 'Light-outline' }).settings, t({ Variant: 'Dark-link' }).settings, t({ State: 'Focused' })]).toEqual([
      { severity: 'Secondary', outlined: 'True' }, { severity: 'Contrast', text: 'True' }, expect.objectContaining({ settings: { severity: 'Primary' }, stop: '' })]);
  });
  it('speaks the words of our own Button', () => {
    const t = (p: Record<string, string>) => { const w = forOurs(translate('p-button', p)!); return [Object.values(w.settings).join(' '), w.stop]; };
    expect([t(old({ Variant: 'Danger-outline', Size: 'Small' })), t(old({ Variant: 'Link', Size: 'Medium', State: 'Hover' })), t({ Severity: 'Warn', State: 'Idle', Disabled: 'True', '🔲 Outlined': 'False', Link: 'False' })])
      .toEqual([['danger outlined small normal', ''], ['primary text normal hover', ''], ['warn filled normal disabled', '']]);
    expect(t(old({ Shape: 'Rounded' }))[1]).toContain('rounded');
    expect([t(old({ Icon: 'True', 'Icon-side': 'Right', Size: 'Medium' })), t(old({ Icon: 'True' }))[1]]).toEqual([['primary filled normal normal right', ''], expect.stringContaining('only an icon')]);
  });
  it('takes only a variant where nothing else is switched on', () => {
    const v = [{ Severity: 'Danger', State: 'Idle', '🔲 Outlined': 'True', '⥰ Rounded': 'True' }, { Severity: 'Danger', State: 'Idle', '🔲 Outlined': 'True', '⥰ Rounded': 'False' }];
    expect([variantLike({ severity: 'Danger', outlined: 'True' }, v), variantLike({ severity: 'Danger' }, v)]).toEqual([1, -1]);
  });
});

describe('replacing with the list', () => {
  beforeEach(freshFile);
  const name = (p: Record<string, string>) => Object.entries(old(p)).map(([k, v]) => `${k}=${v}`).join(', ');
  const kitPart = (n: string, more: any[] = []) => set(n, [component('Severity=Primary, State=Idle, 🔲 Outlined=False', [add('VECTOR', { name: 'check' }), text('Button')]), ...more]);
  const words = (n: any) => n.findAllWithCriteria({ types: ['TEXT'] }).map((t: any) => t.characters);
  const setup = (...kit: any[]) => {
    page.name = 'MDB Components';
    const mdb = set('Button', [component(name({}), [text('Button')]), component(name({ Variant: 'Danger-outline' }), [text('Button')]), component(name({ Variant: 'Primary-base', Size: 'Default' }), [text('Button')])]);
    [mdb, ...kit].forEach(n => page.appendChild(n));
    return mdb;
  };
  const listed = async (a: any, b: any) => (await comparePair(a.id, b.id, {}, () => async () => false))!.pairs.map(p => [(p.to?.parent as any)?.name ?? '', p.listed]);

  it('uses the large part for large buttons, and says what is missing', async () => {
    const kit = kitPart('button'), large = kitPart('button-large');
    expect(await listed(setup(kit, large), kit)).toEqual([['button-large', ''], ['', 'Needs "button-large" with severity: Danger, outlined: True, which is not in this file yet'], ['button', '']]);
    large.remove();
    expect((await listed(page.children[0], kit))[0]).toEqual(['', 'Needs "button-large", which is not in this file yet']);
  });
  it('never changes a text, also when the old style showed capitals', async () => {
    const kit = kitPart('button'), mdb = setup(kit), a = use(mdb.children[2]);
    Object.assign(a.children[0], { characters: 'use filter', textCase: 'UPPER' });
    page.appendChild(a);
    const c = (await comparePair(mdb.id, kit.id, {}, () => async () => false))!;
    const r = await mergeUses(usesOf(c, false), kit, false, { has: () => true } as any, async () => false);
    expect([r.done, words(a), r.skipped]).toEqual([[a.id], ['use filter'], []]);
  });
  const ourName = (p: Record<string, string>) => Object.entries({ severity: 'primary', variant: 'filled', size: 'normal', state: 'normal', ...p }).map(([k, v]) => `${k}=${v}`).join(', ');
  const ourButton = () => set('Button', ([{}, { size: 'large' }, { size: 'small' }, { severity: 'danger', variant: 'outlined', size: 'large' }] as Record<string, string>[]).map(p => component(ourName(p), [text('Button')])));
  it('finds the right variant of our own Button for MDB buttons', async () => {
    const mine = ourButton(), mdb = setup(mine);
    const c = (await comparePair(mdb.id, mine.id, {}, () => async () => false))!;
    expect(c.pairs.map(p => [p.to?.name, p.listed])).toEqual([[ourName({ size: 'large' }), ''], [ourName({ severity: 'danger', variant: 'outlined', size: 'large' }), ''], [ourName({}), '']]);
  });
  it('also replaces a button from the kit, keeps its text and drops its sample icons', async () => {
    const kit = kitPart('button'), small = kitPart('button-small'), mine = ourButton(), u = use(kit.children[0]);
    [kit, small, mine, u].forEach(n => page.appendChild(n));
    u.findAllWithCriteria({ types: ['TEXT'] })[0].characters = 'save';
    const c = (await comparePair(kit.id, mine.id, {}, () => async () => false))!;
    expect([c.pairs[0].to?.name, c.pairs[0].listed, (await comparePair(small.id, mine.id, {}, () => async () => false))!.pairs[0].to?.name]).toEqual([ourName({}), '', ourName({ size: 'small' })]);
    // Its icons were switched off by hand; our Button has no such settings and shows no icon.
    kit.componentPropertyDefinitions = { ...kit.componentPropertyDefinitions, 'Show Left Icon#1:1': { type: 'BOOLEAN', defaultValue: true } };
    const swap = u.swapComponent;
    u.componentProperties = { 'Show Left Icon#1:1': { type: 'BOOLEAN', value: false } };
    const clone = u.clone;
    u.clone = function () { const t = clone.call(this); t.componentProperties = this.componentProperties; return t; };
    u.swapComponent = function (x: any) { swap.call(this, x); this.componentProperties = {}; };
    const r = await mergeUses(usesOf(c, true), mine, true, { has: () => true } as any, async () => false);
    expect([r.done, r.skipped, words(u)]).toEqual([[u.id], [], ['save']]);
  });
  it('takes the icon along, or skips the button and says why', async () => {
    const info = component('Info-circle', [add('VECTOR')]), old = (side: string) => component(`Variant=Primary-outline, Shape=Rectangular, Size=Medium, State=Default, Icon=True, Icon-side=${side}`, [use(info), text('Button')]);
    const mdbPage = add('PAGE', { name: 'MDB Components' }), mdb = set('Button', [old('Left'), old('Right')]); mdbPage.appendChild(mdb);
    const plain = ourName({ variant: 'outlined' }), check = component('icon/check', [add('VECTOR')]);
    const mine = set('Button', ['left', 'right'].map(p => component(`${plain}, iconPos=${p}`, [use(check, { visible: false }), text('Button')]))); page.appendChild(mine);
    const run = async (props: any, map = {}) => {
      const u = use(mdb.children[1]), given: any[] = [], swap = u.swapComponent, clone = u.clone;
      u.swapComponent = function (x: any) { swap.call(this, x); this.componentProperties = props; };
      u.clone = function () { const x = clone.call(this); x.swapComponent = u.swapComponent; return x; };
      u.setProperties = (p: any) => given.push(p);
      page.appendChild(u);
      const c = (await comparePair(mdb.id, mine.id, map, () => async () => false))!;
      const r = await mergeUses(usesOf(c, true, [u.id]), mine, true, { has: () => true } as any, async () => false);
      u.remove();
      return [c.pairs.map(p => p.to?.name.split('=').pop()), r.done.length, r.skipped[0]?.reason, given];
    };
    const has = { 'icon#1:1': { type: 'BOOLEAN', value: false }, 'icon name#1:2': { type: 'INSTANCE_SWAP', value: check.id } };
    expect(await run(has)).toEqual([['left', 'right'], 1, undefined, [{ 'icon#1:1': true, 'icon name#1:2': info.id }]]);
    // Our Button as it was before, with a variant chosen by hand.
    expect(await run({ 'icon#1:1': { type: 'BOOLEAN', value: false } }, { [mdb.children[1].id]: mine.children[0].id })).toEqual([['left', 'left'], 0, expect.stringContaining('icon would be lost'), []]);
  });
  describe('with the icons of the button from the kit', () => {
    const drawn = (size: string, width: number) => component(`Size=${size}, Variant=Info`, [add('VECTOR')], { width, height: width });
    /** Settings as in "button primeng"; `without` leaves some out. */
    const run = async (side: string, { without = [] as string[], sample = true, change = (_: any) => {} } = {}) => {
      const icons = set('Icon', [drawn('Small', 10), drawn('Medium', 14), drawn('Large', 24)]), check = component('check', [add('VECTOR')], { width: 14, height: 14 });
      const texts = side === 'None' ? [] : [text('Button')];
      const mdbPage = add('PAGE', { name: 'MDB → Primeng Components' });
      const mdb = set('Button', [component(`Variant=Primary-base, Shape=Rectangular, Size=Medium, State=Default, Icon=True, Icon-side=${side}`, [use(icons.children[2]), ...texts])]); mdbPage.appendChild(mdb);
      const kit = set('button primeng', ['False', 'True'].map(only => component(`Severity=Primary, State=Idle, Disabled=False, Icon Only=${only}, ⬆️ Raised=False`,
        only === 'True' ? [sample ? use(check) : add('VECTOR')] : [use(check), text('Button', 'Text', { fontSize: 14 }), use(check)])));
      [icons, kit].forEach(n => page.appendChild(n));
      const all: any = { 'Show Left Icon#1:1': ['BOOLEAN', true], 'Left Icon#1:2': ['INSTANCE_SWAP', check.id], 'Show Right Icon#1:3': ['BOOLEAN', true], 'Right Icon#1:4': ['INSTANCE_SWAP', check.id], 'Icon#1:5': ['INSTANCE_SWAP', check.id] };
      const props = Object.fromEntries(Object.entries<any>(all).filter(([k]) => !without.includes(k.split('#')[0])).map(([k, [type, value]]) => [k, { type, value }]));
      const u = use(mdb.children[0]), swap = u.swapComponent, clone = u.clone, given: any[] = [];
      if (texts.length) u.children[1].characters = 'Save';
      change(u);
      u.swapComponent = function (x: any) { swap.call(this, x); this.componentProperties = props; };
      u.setProperties = function (p: any) { if (this === u) given.push(p); };
      u.clone = function () { const x = clone.call(this); return Object.assign(x, { swapComponent: u.swapComponent, setProperties: u.setProperties }); };
      page.appendChild(u);
      const c = (await comparePair(mdb.id, kit.id, {}, () => async () => false))!;
      const r = await mergeUses(usesOf(c, true, [u.id]), kit, true, { has: () => true } as any, async () => false);
      return { to: kit.children.indexOf(c.pairs[0].to as any), done: r.done.length, why: r.skipped[0]?.reason, given: given[0], words: words(u), medium: icons.children[1].id, large: icons.children[2].id, back: u.main === mdb.children[0] };
    };
    it('puts it on the same side, in the size of the text, and switches the other one off', async () => {
      const left = await run('Left'), right = await run('Right');
      expect(left).toMatchObject({ to: 0, done: 1, given: { 'Left Icon#1:2': left.medium, 'Show Right Icon#1:3': false }, words: ['Save'] });
      expect(left.given).not.toHaveProperty('Right Icon#1:4');
      expect(right).toMatchObject({ to: 0, done: 1, given: { 'Right Icon#1:4': right.medium, 'Show Left Icon#1:1': false }, words: ['Save'] });
    });
    it('takes the variant with only an icon when there is no text', async () => {
      const only = await run('None');
      expect(only).toMatchObject({ to: 1, done: 1, given: { 'Icon#1:5': only.medium } });
      // Without a sample to compare with, the icon keeps its own size.
      const bare = await run('None', { sample: false });
      expect(bare).toMatchObject({ to: 1, done: 1, given: { 'Icon#1:5': bare.large } });
    });
    it('shows no icon when the old one was hidden by hand', async () => {
      const off = { to: 0, done: 1, given: { 'Show Left Icon#1:1': false, 'Show Right Icon#1:3': false }, words: ['Save'] };
      const right = await run('Right', { change: u => { u.children[0].visible = false; } });
      expect(right).toMatchObject(off);
      expect(right.given).not.toHaveProperty('Right Icon#1:4');
      expect(await run('Left', { change: u => { u.children[0].visible = false; } })).toMatchObject(off);
    });
    it('still skips the button when something else is drawn there, or when nothing would be left', async () => {
      const no = { done: 0, why: 'Its icon was not found', given: undefined, back: true };
      expect(await run('Right', { change: u => { u.children[0].visible = false; u.appendChild(add('VECTOR')); } })).toMatchObject(no);
      expect(await run('Right', { change: u => { u.children[0].remove(); } })).toMatchObject(no);
      expect(await run('None', { change: u => { u.children[0].visible = false; } })).toMatchObject(no);
    });
    it('skips the button and changes nothing when the setting is missing', async () => {
      const lost = { done: 0, why: expect.stringContaining('icon would be lost'), given: undefined, back: true };
      expect(await run('Left', { without: ['Left Icon'] })).toMatchObject(lost);
      expect(await run('Right', { without: ['Show Right Icon'] })).toMatchObject(lost);
      expect(await run('None', { without: ['Icon'] })).toMatchObject(lost);
    });
  });
  it('gives the icon the color and size of the text, and keeps our own spacing', async () => {
    const orange = [{ type: 'SOLID', color: { r: 1, g: 0.5, b: 0 } }], grey = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.3 } }];
    const draw = (size: string, width: number) => component(`Size=${size}, Variant=Info`, [add('VECTOR', { fills: grey })], { width, height: width });
    const icons = set('Icon', [draw('Small', 10), draw('Medium', 14), draw('Large', 24)]);
    const mdbPage = add('PAGE', { name: 'MDB Components' });
    const mdb = set('Button', [component('Variant=Primary-outline, Shape=Rectangular, Size=Medium, State=Default, Icon=True, Icon-side=Left', [use(icons.children[0]), text('Button')])]); mdbPage.appendChild(mdb);
    const check = component('icon/check', [add('VECTOR', { fills: orange })]);
    const mine = set('Button', [component(`${ourName({ variant: 'outlined' })}, iconPos=left`, [use(check, { name: 'icon', visible: false }), text('Button', 'label', { fills: orange, fontSize: 16 })], { paddingLeft: 20 })]); page.appendChild(mine);
    const u = use(mdb.children[0], { paddingLeft: 24 }), swap = u.swapComponent; page.appendChild(u);
    u.swapComponent = function (x: any) { swap.call(this, x); this.children[0].name = 'icon'; this.children[1].fontSize = 16; this.componentProperties = { 'icon#1:1': { type: 'BOOLEAN', value: false }, 'icon name#1:2': { type: 'INSTANCE_SWAP', value: check.id } }; };
    u.setProperties = function (p: any) { const i = this.children[0]; i.visible = true; i.swapComponent(nodes.get(p['icon name#1:2'])); };
    u.clone = function () { const x = use(this.main, { paddingLeft: 24 }); page.appendChild(x); return Object.assign(x, { swapComponent: u.swapComponent, setProperties: u.setProperties }); };
    const c = (await comparePair(mdb.id, mine.id, {}, () => async () => false))!;
    const r = await mergeUses(usesOf(c, true), mine, true, { has: () => true } as any, async () => false);
    const icon = u.children[0];
    expect([r.done, r.skipped, icon.main.name, icon.width, icon.children[0].fills, u.paddingLeft]).toEqual([[u.id], [], 'Size=Medium, Variant=Info', 16, orange, 20]);
    expect(icons.children[1].children[0].fills).toEqual(grey);
  });
  it('uses the icon of this file when the old one comes from a library', async () => {
    const name = 'Size=Small, Variant=Angle-right-solid', lib = set('Icon', [component(name, [add('VECTOR')])]), far = lib.children[0]; far.remote = true;
    const icons = set('Icon', [component(name, [add('VECTOR')])]); page.appendChild(icons);
    const mdbPage = add('PAGE', { name: 'MDB Components' });
    const mdb = set('Button', [component('Variant=Primary-link, Shape=Rectangular, Size=Medium, State=Default, Icon=True, Icon-side=Right', [text('Button'), use(far)])]); mdbPage.appendChild(mdb);
    const mine = set('Button', [component(`${ourName({ variant: 'text' })}, iconPos=right`, [text('Button'), use(icons.children[0], { visible: false })])]); page.appendChild(mine);
    const run = async (own?: any) => {
      const u = use(mdb.children[0]), given: any[] = [], swap = u.swapComponent, clone = u.clone;
      u.swapComponent = function (x: any) { swap.call(this, x); this.componentProperties = { 'icon#1:1': { type: 'BOOLEAN', value: false }, 'icon name#1:2': { type: 'INSTANCE_SWAP', value: '' } }; };
      u.clone = function () { const x = clone.call(this); x.swapComponent = u.swapComponent; return x; };
      u.setProperties = (p: any) => given.push(p);
      page.appendChild(u);
      const c = (await comparePair(mdb.id, mine.id, {}, () => async () => false))!;
      const r = await mergeUses(usesOf(c, true, [u.id]), mine, true, { has: () => true } as any, async () => false, own);
      u.remove();
      return [r.done.length, r.skipped[0]?.reason, given];
    };
    expect(await run(ownIcon(fileIcons([icons])))).toEqual([1, undefined, [{ 'icon#1:1': true, 'icon name#1:2': icons.children[0].id }]]);
    expect(await run(ownIcon(new Map()))).toEqual([0, expect.stringContaining('does not have it'), []]);
  });
  it('corrects only the selected button when our Button is on both sides', async () => {
    const orange = [{ type: 'SOLID', color: { r: 1, g: 0.5, b: 0 } }], grey = [{ type: 'SOLID', color: { r: 0.3, g: 0.3, b: 0.3 } }];
    const draw = (size: string, width: number) => component(`Size=${size}, Variant=Info`, [add('VECTOR', { fills: grey })], { width, height: width });
    const icons = set('Icon', [draw('Small', 10), draw('Medium', 14), draw('Large', 24)]);
    page.appendChild(icons);
    const mine = set('Button', [component(`${ourName({ variant: 'outlined' })}, iconPos=left`, [use(icons.children[0], { name: 'icon' }), text('Button', 'label', { fills: orange, fontSize: 16 })], { paddingLeft: 20 })]); page.appendChild(mine);
    const make = () => {
      const u = use(mine.children[0], { paddingLeft: 24 }); page.appendChild(u);
      u.children[0].name = 'icon'; Object.assign(u.children[1], { characters: 'Continue shopping', fontSize: 16 });
      u.componentProperties = { 'icon#1:1': { type: 'BOOLEAN', value: true }, 'icon name#1:2': { type: 'INSTANCE_SWAP', value: icons.children[0].id } };
      u.setProperties = function (p: any) { this.children[0].swapComponent(nodes.get(p['icon name#1:2'])); };
      return u;
    };
    const [a, b] = [make(), make()];
    const c = (await comparePair(mine.id, mine.id, {}, () => async () => false))!;
    expect(usesOf(c, true)).toEqual([]);
    const r = await mergeUses(usesOf(c, true, [a.id]), mine, true, { has: () => true } as any, async () => false);
    const look = (u: any) => [u.children[0].main.name, u.children[0].children[0].fills, u.paddingLeft, u.children[1].characters];
    expect([r.done, r.skipped]).toEqual([[a.id], []]);
    expect(look(a)).toEqual(['Size=Medium, Variant=Info', orange, 20, 'Continue shopping']);
    expect(look(b)).toEqual(['Size=Small, Variant=Info', grey, 24, 'Continue shopping']);
    await expect(comparePair(icons.id, icons.id, {}, () => async () => false)).rejects.toThrow('two different');
  });
  it('replaces the selected one first', async () => {
    const kit = kitPart('button'), mine = ourButton(), all = [0, 1, 2].map(() => use(kit.children[0]));
    const modal = add('FRAME', {}, [add('FRAME', {}, [all[2]])]);
    [kit, mine, all[0], all[1], modal].forEach(n => page.appendChild(n));
    const c = (await comparePair(kit.id, mine.id, {}, () => async () => false))!, ids = (s?: string[]) => usesOf(c, true, s).map(u => u.node.id);
    expect([ids([all[1].id]), ids([`I${all[2].id};9:9`]), ids([modal.id]), ids([mine.id]).length]).toEqual([[all[1].id], [all[2].id], [all[2].id], 3]);
  });
  it('says why the selected one cannot be replaced, and never takes another', async () => {
    const kit = kitPart('button'), mdb = setup(kit), missing = use(mdb.children[1]), good = use(mdb.children[2]), inner = use(mdb.children[2]), other = add('RECTANGLE');
    const card = component('Card', [inner], {}), copy = use(card);
    [missing, good, card, copy, other].forEach(n => page.appendChild(n));
    mdb.children[2].getInstancesAsync = async () => [good, inner, copy.children[0]];
    const c = (await comparePair(mdb.id, kit.id, {}, () => async () => false))!, why = (n: any) => whyNot(c, [n.id]);
    expect([why(missing), why({ id: `I${missing.id};9:9` }), why(copy.children[0])]).toEqual([expect.stringContaining('not in this file yet'), expect.stringContaining('not in this file yet'), expect.stringContaining('follows its main component')]);
    expect([why(good), why(page), why(other), whyNot(c, [])]).toEqual(['', '', '', '']);
  });
  it('does not call an icon new when it stays off', async () => {
    const kit = kitPart('button'), mdb = setup(kit);
    const extra = async () => (await comparePair(mdb.id, kit.id, {}, () => async () => false))!.pairs[2].result!.children.extra;
    expect(await extra()).toEqual(['check']);
    kit.children[0].children[0].componentPropertyReferences = { visible: 'Show Left Icon#1:1' };
    expect(await extra()).toEqual([]);
  });
  it('keeps the icons off', async () => {
    const kit = kitPart('button'), mdb = setup(kit), u = use(mdb.children[2]), given: any[] = [];
    const swap = u.swapComponent, props = { 'Show Left Icon#1:1': { type: 'BOOLEAN', value: true }, 'Show Right Icon#1:2': { type: 'BOOLEAN', value: false } };
    u.children[0].characters = 'Use filter';
    u.swapComponent = function (c: any) { swap.call(this, c); this.componentProperties = props; };
    u.setProperties = (p: any) => given.push(p);
    page.appendChild(u);
    const c = (await comparePair(mdb.id, kit.id, {}, () => async () => false))!;
    const r = await mergeUses(usesOf(c, true), kit, true, { has: () => true } as any, async () => false);
    expect([r.done, r.skipped, given]).toEqual([[u.id], [], [{ 'Show Left Icon#1:1': false }]]);
  });
});
