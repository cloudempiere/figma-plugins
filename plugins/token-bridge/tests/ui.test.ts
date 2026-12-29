// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UiRow } from '../src/messages';
import { startPanel, type Panel } from './start-panel';

let p: Panel;
beforeEach(async () => { p = await startPanel(); p.took(); });
const row = (id: string, more: Partial<UiRow> = {}): UiRow => ({ id, kind: 'padding', value: 8, target: { type: 'existing', id: 'v1', name: 'spacing/2' }, exact: true, confident: true, note: 'Exact match', alternatives: [], layers: 1, instances: 0, locked: 0, scope: 'GAP', ...more });
const result = (rows: UiRow[], more = {}) => p.get({ type: 'result', rows, notices: [], health: [], vars: [], base: 16, evidence: { fit: [], bodySize: null, bodyLayers: 0, suggested: null, message: 'Fine' }, layers: 3, where: 'page "Cart"', ...more } as any);

describe('found in the review of 27 Dec 2026', () => {
  it('"All shown" ticks only the rows that are on screen', () => {
    p.open('scan');
    result(Array.from({ length: 201 }, (_, i) => row(`r${i}`, { confident: false })));
    p.tick('All shown');
    p.find('button', 'Apply 200 selected');
  });
  it('does not read a new selection while the check screen is open', () => {
    p.open('scan');
    p.tick(/Selected layers/);
    p.get({ type: 'idle' });
    p.get({ type: 'busy', text: 'Looking', cancellable: true });
    p.get({ type: 'selection', count: 1 });
    p.get({ type: 'review', request: { type: 'apply', from: 'replace', picks: [] }, plain: 0, mains: [] });
    p.took();
    p.get({ type: 'idle' });
    expect(p.took()).toEqual([]);
  });
  it('gives a renamed font variable the code name of a font', () => {
    p.open('scan');
    const token = { name: 'font/family/sans', type: 'STRING' as const, value: 'Poppins', scopes: ['FONT_FAMILY'], code: 'var(--font-sans)', tier: 'primitive' as const };
    result([row('f', { kind: 'font-family', value: 'Poppins', confident: false, target: { type: 'create', token }, scope: 'FONT_FAMILY' })]);
    p.write('Name of the new variable', 'font/family/brand');
    p.press('Apply 1 selected');
    expect((p.took()[0] as any).picks[0].target.token).toMatchObject({ name: 'font/family/brand', code: 'var(--font-brand)' });
  });
});

const v = (id: string, name: string, more: any = {}) => ({ id, name, type: 'FLOAT', value: 8, scopes: ['ALL_SCOPES'], collection: 'Tokens', remote: false, code: {}, ...more });
const local = (id: string, name: string, more: any = {}) => ({ id, name, page: 'Parts', old: '', mdb: null, ...more });
const kids = (more: any = {}) => ({ missing: [], extra: [], changed: [], equal: [], ...more });
const pair = (from: string, to: string, more: any = {}) => ({ from, to, match: 100, uses: 2, old: '', of: 1, same: 1, reason: 'same', children: kids(), ...more });
const locals = (list: any[], candidates: any[] = [], more: any = {}) => p.get({ type: 'locals', locals: list, candidates, leftovers: [], large: 0, ideas: 0, archived: 0, broken: [], unread: [], ...more } as any);
const selected = (count: number) => p.get({ type: 'selection', count });
const disabled = (name: string | RegExp) => p.find<HTMLButtonElement>('button', name).disabled;
const box = (name: string | RegExp) => p.find<HTMLInputElement>('input[type=checkbox],input[type=radio]', name);

describe('the window', () => {
  it('starts on Start, and every tab opens with its help closed', () => {
    for (const t of ['sources', 'merge', 'scan', 'icons', 'shadows', 'parts', 'build', 'setup', 'health']) {
      p.open(t);
      expect([p.shown().id, p.$(`tab-${t}`).getAttribute('aria-selected'), p.shown().querySelector('.answer')]).toEqual([t, 'true', null]);
      p.press('Help for this tab');
      expect(p.text()).toContain('What changes: ');
    }
    p.open('news');
    expect([p.$('tab-news').textContent, p.text()]).toEqual(['Changelog 2.0.0', '2.0.0 2026-12-27, this versionSecond1.0.0 2026-12-01FirstOne more']);
  });
  it('moves between tabs with the arrow keys, around the ends', () => {
    const key = (id: string, k: string) => p.$(id).dispatchEvent(new KeyboardEvent('keydown', { key: k }));
    key('tab-start', 'ArrowLeft'); expect(p.shown().id).toBe('news');
    key('tab-news', 'ArrowRight'); expect(p.shown().id).toBe('start');
    key('tab-start', 'a'); expect(p.shown().id).toBe('start');
    expect(document.activeElement).toBe(p.$('tab-start'));
  });
  it('shows what is going on, and can cancel', () => {
    window.onmessage!({ data: undefined } as any);
    p.get({ type: 'busy', text: 'Working…', cancellable: false });
    expect([p.$('busy').hidden, p.$('busy-text').textContent, p.$('cancel').hidden]).toEqual([false, 'Working…', true]);
    p.$('cancel').click();
    expect(p.took()).toEqual([{ type: 'cancel' }]);
    p.get({ type: 'idle' });
    expect(p.$('busy').hidden).toBe(true);
  });
  it('shows errors, and what was skipped or needs a look', () => {
    p.get({ type: 'error', text: 'Oops' });
    expect(p.$('message').querySelector('.bad')!.textContent).toBe('Oops');
    p.get({ type: 'done', text: 'Done.', skipped: [{ reason: 'Locked', count: 2, nodeIds: ['a', 'b'] }, { reason: 'No name', count: 1, nodeIds: [] }], check: [{ reason: 'Size', count: 1, nodeIds: ['c'] }] });
    expect(p.$('message').textContent).toBe('Done.ClosePlease check:Size (1 layer) ShowSkipped:Locked (2 layers) ShowNo name');
    p.find('button', 'Show', p.$('message')).click();
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['c'] }]);
    p.find('button', 'Close message', p.$('message')).click();
    expect(p.$('message').hidden).toBe(true);
  });
  it('keeps the scroll position, open details and focus when it draws again', () => {
    p.open('scan');
    result([row('a')], { notices: [{ nodeId: 'n', message: 'x' }] });
    const list = p.shown().querySelector('.list')!; list.scrollTop = 40;
    p.shown().querySelector('details')!.open = true;
    box('Hidden layers').focus();
    result([row('a')], { notices: [{ nodeId: 'n', message: 'x' }] });
    expect([p.shown().querySelector('.list')!.scrollTop, p.shown().querySelector('details')!.open, document.activeElement]).toEqual([40, true, box('Hidden layers')]);
  });
  it('saves an export as a file', async () => {
    vi.useFakeTimers();
    const made = vi.fn(() => 'blob:x'), freed = vi.fn(), clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    Object.assign(URL, { createObjectURL: made, revokeObjectURL: freed });
    p.get({ type: 'file', name: 'a.md', content: 'x' });
    vi.runAllTimers();
    expect([made.mock.calls.length, clicked.mock.calls.length, freed.mock.calls]).toEqual([1, 1, [['blob:x']]]);
    vi.useRealTimers(); clicked.mockRestore();
  });
});

describe('the check screen', () => {
  const main = (id: string, more: any = {}) => ({ id, name: `Main ${id}`, page: 'Parts', layers: 1, copies: 2, what: ['8px → a'], ...more });
  const ask = (plain: number, ...mains: any[]) => p.get({ type: 'review', request: { type: 'apply', from: 'scan', picks: [] }, plain, mains });
  const press = (name: string | RegExp) => p.press(name, p.$('review')), tick = (name: string | RegExp) => p.tick(name, p.$('review'));
  it('ticks nothing in advance, and sends only what a person ticked', () => {
    ask(0, main('a'), main('b', { copies: null, layers: 3, what: ['1', '2', '3', '4', '5'] }), main('c', { copies: 1 }));
    const words = p.$('review').textContent!;
    for (const w of ['3 main components would change', '1 layer to change, 2 instances follow', '3 layers to change1, 2, 3, 4 and 1 more', '1 instance follows']) expect(words).toContain(w);
    expect(p.find<HTMLButtonElement>('button', 'Tick what may change', p.$('review')).disabled).toBe(true);
    expect((document.querySelector('main') as HTMLElement).inert).toBe(true);
    tick('Main a'); tick('Main b'); tick('Main b');
    press('Show in Figma');
    press('Change 1 main component');
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['a'] }, { type: 'apply', from: 'scan', picks: [], mains: ['a'] }]);
    expect([p.$('review').hidden, (document.querySelector('main') as HTMLElement).inert]).toEqual([true, false]);
  });
  it('can change only the plain layers, or nothing', () => {
    ask(2, main('a'));
    p.find('button', 'Change 2 plain layers', p.$('review'));
    tick('Main a');
    p.find('button', 'Change 2 plain layers and 1 main component', p.$('review'));
    press('Cancel');
    ask(1, main('a'));
    p.$('review').dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(p.$('review').hidden).toBe(false);
    p.$('review').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect([p.$('review').hidden, p.took()]).toEqual([true, []]);
  });
  it('reads the selection again after Cancel, when that list is open', () => {
    p.open('scan'); p.tick(/Selected layers/); p.get({ type: 'idle' }); p.took();
    ask(0, main('a')); press('Cancel');
    expect(p.took()).toEqual([{ type: 'inspect', deep: true }]);
  });
});

describe('Start', () => {
  const page = { where: 'Cart', icons: 2, iconsOpen: 1, variables: 0, values: 5, ready: 3, shadows: 1 };
  it('leads from step to step', () => {
    p.press('Check this page');
    expect(p.took()).toEqual([{ type: 'check' }]);
    p.get({ type: 'checked', page });
    for (const w of ['Next: swap icons', '2 MDB icons to swap. 1 more without a match', 'This file has none yet', '5 values without a variable, 3 with a sure match', '1 shadow the shop']) expect(p.text()).toContain(w);
    p.press('Fix shadows');
    expect(p.shown().id).toBe('shadows');
    p.open('start');
    p.get({ type: 'done', text: 'ok', skipped: [] });
    expect(p.text()).toContain('Something changed. Check the page again.');
    p.press('Check again');
    p.get({ type: 'checked', page: { ...page, icons: 0, iconsOpen: 0, variables: 3, values: 0, shadows: 0 } });
    for (const w of ['This page is done.', 'No MDB icons to swap', '3 variables to use', 'All linked', 'All shop shadows']) expect(p.text()).toContain(w);
  });
});

describe('Scan', () => {
  beforeEach(() => { p.open('scan'); });
  it('scans the selection or the page with the chosen options', () => {
    expect(disabled('Scan')).toBe(true);
    selected(2);
    p.press('Scan');
    p.tick('Whole page'); p.tick('Hidden layers'); p.tick('Load team library variables');
    p.press('Scan');
    expect(p.took()).toEqual([{ type: 'scan', where: 'selection', hidden: false, libraries: false }, { type: 'scan', where: 'page', hidden: true, libraries: true }]);
    p.tick('Selection (2)');
    expect(box('Selection (2)').checked).toBe(true);
  });
  it('changes the base size within limits, or takes the suggested one', () => {
    result([], { evidence: { suggested: 14, message: 'Most text is 14' } });
    expect(p.text()).toContain('Everything here is linked.');
    p.write(/^Base font size/, '4'); p.write(/^Base font size/, '40');
    expect(p.took()).toEqual([]);
    p.press('Use 14');
    expect([p.took(), p.shown().querySelector<HTMLInputElement>('input[type=number]')!.value]).toEqual([[{ type: 'base', base: 14 }], '14']);
  });
  it('shows, filters, exports and lists what a person has to fix', () => {
    result([row('a', { layers: 3, instances: 2, locked: 1, linkedTo: 'spacing/1' }), row('c', { kind: 'fill', scope: 'ALL_FILLS', value: { r: 1, g: 0, b: 0, a: 1 }, target: null, note: '' })],
      { notices: [{ nodeId: 'n1', message: 'Gradient' }, { nodeId: 'n2', message: 'Gradient' }, { nodeId: 'n3', message: 'Font' }] });
    for (const w of ['3 layers, 2 in instances, 1 locked', 'Linked to spacing/1', 'To fix by hand: 3', 'Gradient (2)', 'Scanned page "Cart": 3 layers']) expect(p.text()).toContain(w);
    p.press('Show'); p.press('Show in Figma'); p.press('Go to main component');
    for (const x of ['Report', 'JSON', 'Tokens']) p.press(x);
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['n1', 'n2'] }, { type: 'show', rowId: 'a', from: 'scan' }, { type: 'show-main', rowId: 'a', from: 'scan' }, ...['markdown', 'json', 'tokens'].map(format => ({ type: 'export', format }))]);
    p.press('Fonts 0');
    expect(p.text()).toContain('Nothing in this group.');
    p.press('Colors 1');
    expect((p.shown().querySelector('.swatch') as HTMLElement).style.background).toBe('rgb(255, 0, 0)');
  });
  it('ticks only sure matches, and applies what a person chose', () => {
    result([row('a'), row('b', { exact: false, target: { type: 'existing', id: 'v2', name: 'spacing/3' }, note: '+1px', alternatives: [{ id: 'v1', name: 'spacing/2' }] }), row('c', { target: null, note: '' })], { vars: [v('v1', 'spacing/2'), v('v3', 'gap/big', { value: 40 }), v('v4', 'name', { type: 'STRING', value: 'x' })] });
    expect([...p.shown().querySelectorAll<HTMLInputElement>('.row > input')].map(i => [i.checked, i.disabled])).toEqual([[true, false], [false, false], [false, true]]);
    p.tick('Apply to 8px');
    expect(disabled('Apply 0 selected')).toBe(true);
    const picker = p.find<HTMLSelectElement>('select', 'Variable for Padding 8px');
    picker.dispatchEvent(new Event('focus')); picker.dispatchEvent(new Event('focus'));
    p.shown().querySelectorAll('select')[1].dispatchEvent(new Event('focus'));
    expect([...picker.querySelectorAll('optgroup')].map(g => g.label)).toEqual(['Suggested', 'In this file', 'Create new']);
    p.change(picker, 'v:v3');
    expect(p.text()).toContain('Your choice; may change the look');
    p.press('Apply 1 selected');
    expect(p.took()).toEqual([{ type: 'apply', from: 'scan', picks: [{ rowId: 'a', target: { type: 'existing', id: 'v3', name: 'gap/big' } }] }]);
    p.change(p.find<HTMLSelectElement>('select', 'Variable for Padding 8px'), '');
    expect(disabled('Apply 0 selected')).toBe(true);
    p.tick('All shown'); p.press('Apply 1 selected');
    p.tick('All shown'); expect(disabled('Apply 0 selected')).toBe(true);
  });
  it('names a new variable as typed, without signs Figma refuses', () => {
    const token = { name: 'spacing/own', type: 'FLOAT' as const, value: 9, scopes: ['GAP'], code: 'c', tier: 'primitive' as const };
    result([row('a', { value: 9, confident: false, note: 'Not in the scale', target: { type: 'create', token } }), row('b', { value: 10, note: 'New spacing', target: { type: 'create', token: { ...token, name: 'spacing/x' } } })]);
    expect(p.text()).toContain('New variable. Not in the scale');
    p.write('Name of the new variable', ' /my.gap/ ');
    p.write('Name of the new variable', ' /my.gap/ ');
    p.press('Apply 2 selected');
    expect((p.took()[0] as any).picks.map((x: any) => [x.target.token.name, x.target.token.code])).toEqual([['my-gap', 'var(--p-my-gap)'], ['spacing/x', 'c']]);
    p.write('Name of the new variable', ' ');
    expect(p.find<HTMLInputElement>('input', 'Name of the new variable').value).toBe('spacing/own');
  });
  it('shows long lists in parts', () => {
    result(Array.from({ length: 201 }, (_, i) => row(`r${i}`)));
    p.press('Show more (1 left)');
    expect(p.shown().querySelectorAll('.row').length).toBe(201);
  });
});

describe('Scan, selected layers', () => {
  beforeEach(() => { p.open('scan'); p.tick(/Selected layers/); });
  it('reads the selection at once, and again when it changes', () => {
    expect(p.took()).toEqual([{ type: 'inspect', deep: true }]);
    expect(p.text()).toContain('Select one or more layers.');
    selected(1); // Still reading: wait until it is done.
    expect(p.took()).toEqual([]);
    p.get({ type: 'idle' });
    expect(p.took()).toEqual([{ type: 'inspect', deep: true }]);
    expect(p.text()).toContain('No values to link here.');
    p.get({ type: 'idle' });
    p.tick('Include layers inside');
    expect(p.took()).toEqual([{ type: 'inspect', deep: false }]);
  });
  it('ticks nothing in advance, and stops reading when another tab opens', () => {
    p.get({ type: 'inspected', rows: [row('a', { linkedTo: 'x' })], vars: [], base: 16, layers: 1 });
    p.tick('Apply to 8px'); p.took();
    p.press('Change 1 selected');
    p.tick(/Find values/);
    expect([p.took().map(m => m.type), p.shown().id]).toEqual([['apply', 'stop-inspect'], 'scan']);
  });
  it('does not read while another tab is open', () => {
    p.open('icons'); p.took();
    selected(3); p.get({ type: 'idle' });
    expect(p.took()).toEqual([]);
  });
});

describe('External', () => {
  const source = (key: string, more: any = {}) => ({ key, name: key, origin: 'library', to: '', note: '', prime: '', uses: 1, nested: 0, locked: 0, ...more });
  const sources = (...list: any[]) => p.get({ type: 'sources', sources: list, where: 'page "Cart"', locals: [local('l1', 'Chip'), local('l2', 'Tag', { page: 'Two' })] } as any);
  beforeEach(() => { p.open('sources'); });
  it('searches where a person says', () => {
    expect(p.text()).toContain('Nothing changes until you approve it.');
    p.tick('Whole file'); p.press('Find external components');
    p.tick('Whole page'); p.press('Find external components');
    expect(p.took()).toEqual([{ type: 'sources', where: 'file' }, { type: 'sources', where: 'page' }]);
    sources();
    expect(p.text()).toContain('Every component here lives in this file.');
  });
  it('replaces with the suggested one, a chosen one, or a new one', () => {
    sources(source('Chip', { to: 'l1', note: 'Two have this name', prime: 'p-chip', uses: 2, nested: 1, locked: 1 }), source('Tag'), source('Loose', { origin: 'detached' }), source('Lost', { origin: 'deleted', to: 'gone' }));
    for (const w of ['From another file, 2 uses, 1 inside other components, 1 locked', 'In code: p-chip', 'No PrimeNG match', 'Two have this name', 'The first one becomes the component', 'Its component was deleted']) expect(p.text()).toContain(w);
    p.tick('Replace Chip');
    p.find('select', 'Component for Tag').dispatchEvent(new Event('focus'));
    p.choose('Component for Tag', 'l2');
    expect(p.text()).toContain('Your choice; may change the look');
    p.press('Show in Figma');
    p.press('Replace 2 selected');
    expect(p.took()).toEqual([{ type: 'show-source', key: 'Chip' }, { type: 'replace-sources', picks: [{ key: 'Chip', to: 'l1' }, { key: 'Tag', to: 'l2' }] }]);
    p.press('Without main component 2');
    expect(p.shown().querySelectorAll('.part-row').length).toBe(2);
    p.press('External 2'); p.tick('All shown');
    expect(disabled('Replace 0 selected')).toBe(true);
    p.tick('All shown'); p.find('button', 'Replace 2 selected');
  });
  it('says attach or convert for detached ones', () => {
    sources(source('A', { origin: 'detached' }), source('B', { origin: 'detached', to: 'l1' }));
    p.tick('Replace A'); p.press('Convert 1 selected');
    expect(p.took()).toEqual([{ type: 'replace-sources', picks: [{ key: 'A', to: null }] }]);
    p.tick('Replace A'); p.tick('Replace B');
    p.find('button', 'Attach 1 selected');
    p.press('External 0');
    expect(p.text()).toContain('Nothing in this group.');
  });
});

describe('Duplicates', () => {
  beforeEach(() => { p.open('merge'); });
  const search = (t: string) => { const i = p.find<HTMLInputElement>('input', 'Search components by name'); i.value = t; i.dispatchEvent(new Event('input')); };
  it('reads the file, and says when there are none', () => {
    p.press('Find duplicates');
    locals([local('a', 'A')], [], { large: 1, ideas: 2, archived: 3 });
    for (const w of ['No possible duplicates found.', '1 large set with more', '2 marked IDEA left out', '3 archived and unused']) expect(p.text()).toContain(w);
    p.press('Check the file again');
    expect(p.took()).toEqual([{ type: 'locals' }, { type: 'locals' }]);
  });
  it('ticks only full matches of own components, and replaces them together', () => {
    locals([local('a', 'A', { level: 'atom' }), local('b', 'B'), local('c', 'C', { mdb: 'p-tag' }), local('d', 'D', { mdb: '' }), local('e', 'E')],
      [pair('a', 'b'), pair('c', 'b', { old: 'OLD', of: 3, same: 2, uses: 1 }), pair('d', 'b', { match: 60, reason: 'part', of: 2, children: kids({ missing: ['1', '2', '3', '4'], equal: ['x'] }) }), pair('e', 'b', { uses: 0, match: 85 })]);
    for (const w of ['Your own atom', 'PrimeNG has this: p-tag', 'No PrimeNG match known.', '2 of 3 variants identical', '0 of 2 variants identical', 'Not used in this file', 'Missing 4: 1, 2, 3 and 1 more', 'Equal 1: x']) expect(p.text()).toContain(w);
    p.press('Replace all chosen (1)');
    p.tick('Replace C with B'); p.press('Replace all chosen (2)');
    expect(p.took().map((m: any) => m.picks)).toEqual([[{ from: 'a', to: 'b' }], [{ from: 'a', to: 'b' }, { from: 'c', to: 'b' }]]);
    p.press(/^50–79%/); expect(p.shown().querySelectorAll('.twin').length).toBe(1);
    p.press(/^80–99%/); expect(p.shown().querySelectorAll('.twin').length).toBe(1);
    p.press(/^Your own/); expect(p.shown().querySelectorAll('.twin').length).toBe(2);
    p.press(/^All/);
    p.get({ type: 'left', left: { a: 0 } });
    expect(p.shown().querySelectorAll('.twin input').length).toBe(2);
  });
  it('refuses a component that both stays and goes', () => {
    locals([local('a', 'A'), local('b', 'B'), local('c', 'C')], [pair('a', 'b'), pair('b', 'c')]);
    expect([p.text().includes('"B" stays in one pair and goes in another. Untick one.'), disabled('Replace all chosen (2)')]).toEqual([true, true]);
  });
  it('lists archived ones without a match, broken sets, and ones it could not read', () => {
    locals([local('a', 'A'), local('b', 'B')], [], { leftovers: [{ id: 'a', uses: 1, old: 'OLD' }], broken: ['b', 'gone'], unread: ['b'] });
    for (const w of ['2 component sets with errors', '1 component could not be read']) expect(p.text()).toContain(w);
    p.press('Show in Figma');
    p.press('Archived but still used 1');
    expect(p.text()).toContain('1 instance. Nothing similar found');
    p.press('Show in Figma', p.shown().querySelector('.twin')!);
    p.press('Choose what replaces A');
    expect([p.find<HTMLSelectElement>('select', /^This one goes/).value, document.activeElement!.getAttribute('aria-label')]).toEqual(['a', 'Search components by name']);
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['b'] }, { type: 'show-nodes', nodeIds: ['a'] }]);
  });
  it('finds components by name, to choose the two by hand', () => {
    locals([local('a', 'Chip', { level: 'atom', old: 'OLD' }), local('b', 'Chip two', { mdb: 'p-chip' }), local('c', 'Tag'), ...Array.from({ length: 51 }, (_, i) => local(`x${i}`, `Many ${i}`))], [pair('a', 'c'), pair('c', 'x0')], { leftovers: [{ id: 'b', uses: 1, old: 'OLD' }] });
    search('chip');
    for (const w of ['2 components with this name', 'Your own atom.', 'PrimeNG: p-chip.', 'Possible duplicates with this name']) expect(p.text()).toContain(w);
    p.press('Show in Figma', p.shown().querySelector('.found')!);
    p.press('This one goes: Chip'); p.press('This one stays: Chip two');
    expect(p.text()).toContain('Both chosen. Compare them first');
    p.press('Compare', p.shown().querySelector('.footer')!);
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['a'] }, { type: 'compare', from: 'a', to: 'b', map: {} }]);
    search('many'); expect(p.text()).toContain('51 components with this name, first 50 shown');
    search('zzz'); expect(p.text()).toContain('No component in this file has this name.');
  });
  it('chooses two from the lists, and turns them around', () => {
    locals([local('a', 'A'), local('b', 'B')], [pair('a', 'b')]);
    p.choose(/^This one goes/, 'a'); p.choose(/^This one stays/, 'b');
    p.press('Swap which one stays');
    expect(p.took()).toEqual([]);
    p.press('Compare');
    p.press('Compare A with B');
    expect(p.took()).toEqual([{ type: 'compare', from: 'b', to: 'a', map: {} }, { type: 'compare', from: 'a', to: 'b', map: {} }]);
  });

  const cmp = (more: any = {}) => p.get({ type: 'compared', compared: { from: 'a', to: 'b', fromName: 'A', toName: 'B', variants: [{ id: 'b1', name: 'One' }], settings: [], warn: '', left: 3, nested: 0, inMains: 0, tried: false, ...more, pairs: (more.pairs ?? []).map((x: any) => ({ places: [], ...x })) } } as any);
  const same = { match: 100, verdict: 'same', diffs: [], children: kids() };
  it('puts all variants in a dropdown only when it is opened', () => {
    locals([local('a', 'A'), local('b', 'B')], [pair('a', 'b')]);
    p.press('Compare A with B');
    cmp({ pairs: [{ id: 'a1', name: 'S=1', to: 'b1', uses: 1, result: same, listed: '' }], variants: ['b1', 'b2', 'b3'].map(id => ({ id, name: id })) });
    const box = p.shown().querySelector<HTMLSelectElement>('[aria-label="Variant that replaces S=1"]')!, seen = () => [box.value, [...box.options].map(o => o.value)];
    expect(seen()).toEqual(['b1', ['', 'b1']]);
    box.dispatchEvent(new (box.ownerDocument.defaultView as any).Event('focus'));
    expect(seen()).toEqual(['b1', ['', 'b1', 'b2', 'b3']]);
  });
  it('shows where the instances are', () => {
    locals([local('a', 'A'), local('b', 'B')], [pair('a', 'b')]);
    p.press('Compare A with B'); p.took();
    cmp({ pairs: [{ id: 'a1', name: 'S=1', to: 'b1', uses: 3, result: same, places: [{ name: 'Filters', page: 'Catalog', copy: true, ids: ['x', 'y'] }, { name: 'Cart', page: 'Shop', copy: false, ids: ['z'] }] }] });
    for (const w of ['2 in copies of "Filters" · Catalog', '1 in "Cart" · Shop']) expect(p.text()).toContain(w);
    p.shown().querySelector<HTMLButtonElement>('[aria-label="Show the 2 in copies of Filters"]')!.click();
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['x', 'y'] }]);
  });
  it('compares, replaces one, then the rest', () => {
    locals([local('a', 'A'), local('b', 'B')], [pair('a', 'b', { uses: 9 })]);
    p.press('Compare A with B'); p.took();
    const diffs = Array.from({ length: 7 }, (_, i) => ({ kind: i ? 'look' : 'note', text: `diff ${i}` }));
    const pairs = [{ id: 'a1', name: 'S=1', to: 'b1', uses: 2, result: same, listed: '' }, { id: 'a2', name: 'S=2', to: 'b1', uses: 0, result: { ...same, match: 70, verdict: 'part', diffs, children: kids({ changed: ['x'] }) } }, { id: 'a3', name: 'S=3', to: '', uses: 1, result: null, listed: 'Needs "x"' }, { id: 'a4', name: 'S=4', to: '', uses: 1, result: null, listed: 'Needs "x"' }, { id: 'a5', name: 'S=5', to: '', uses: 1, result: null, listed: 'Other' }, { id: 'a6', name: 'S=6', to: '', uses: 0, result: null }];
    cmp({ pairs, nested: 1, inMains: 2, warn: 'Marked IDEA', settings: ['Icon'] });
    for (const w of ['1 of 6 variants identical.', '3 instances of "A"', '2 in main components', '1 in other instances: they follow their main component, unless someone changed it there by hand. "Where they are" shows them', 'Not counted: detached instances, instances whose main component was deleted, and other files', 'Marked IDEA', '"B" has no setting "Icon"', '3 are left alone', '2: Needs "x"', 'No variant is close enough', '1 more']) expect(p.text()).toContain(w);
    expect(disabled('Replace the rest')).toBe(true);
    p.press(/^Show both|^Show in Figma/, p.shown().querySelector('.list')!);
    expect(p.took()).toEqual([{ type: 'show-nodes', nodeIds: ['a1', 'b1'] }]);
    p.press('Replace one');
    cmp({ pairs, tried: true, left: 1 });
    p.press('Replace the rest');
    const map = { a1: 'b1', a2: 'b1', a3: '', a4: '', a5: '', a6: '' };
    p.choose('Variant that replaces S=3', 'b1');
    p.press('Swap which one stays');
    expect(p.took()).toEqual([{ type: 'merge', from: 'a', to: 'b', map, one: true }, { type: 'merge', from: 'a', to: 'b', map, one: false }, { type: 'compare', from: 'a', to: 'b', map: { ...map, a3: 'b1' } }, { type: 'compare', from: 'b', to: 'a', map: {} }]);
    // The list takes over how many are left.
    cmp(); p.press('Back to the list');
    expect(p.text()).toContain('3 instances');
  });
  it('says what is missing before anything can be replaced', () => {
    locals([local('a', 'A'), local('b', 'B')]);
    cmp({ pairs: [{ id: 'a1', name: 'S', to: '', uses: 1, result: null }] });
    expect([p.text().includes('first choose a variant above'), disabled('Replace one')]).toEqual([true, true]);
    cmp({ left: 1 });
    expect([p.text().includes('No instances to replace.'), p.text().includes('1 instance of "A"')]).toEqual([true, true]);
    p.get({ type: 'compared', compared: null });
    expect(p.text()).toContain('No possible duplicates');
  });
  it('corrects one of our own buttons', () => {
    locals([local('a', 'Button')]);
    cmp({ to: 'a', pairs: [{ id: 'a1', name: 'S', to: 'a1', uses: 1, result: same, listed: '' }] });
    p.press('Correct selected');
    expect(p.took()).toEqual([{ type: 'merge', from: 'a', to: 'a', map: { a1: 'a1' }, one: true }]);
  });
});

describe('Icons', () => {
  const icon = (mdb: string, more: any = {}) => ({ mdb, preview: '<svg/>', to: 'house', note: '', mains: 1, uses: 2, nested: 0, locked: 0, ...more });
  beforeEach(() => { p.open('icons'); });
  it('searches, and ticks nothing in advance', () => {
    expect(disabled('Find MDB icons')).toBe(true);
    selected(1); p.press('Find MDB icons');
    p.tick('Whole file'); p.press('Find MDB icons');
    expect(p.took()).toEqual([{ type: 'icons', where: 'selection' }, { type: 'icons', where: 'file' }]);
    p.get({ type: 'icons', icons: [], where: 'x' });
    expect(p.text()).toContain('No MDB icons here.');
    p.get({ type: 'icons', where: 'x', icons: [icon('Home', { nested: 1, locked: 1 }), icon('Logo', { to: null, preview: '', mains: 0, uses: 0, note: 'Brand' })] });
    p.get({ type: 'icons', where: 'x', icons: [icon('Spare', { uses: 0 })] });
    expect(p.text()).not.toContain('0 uses Show');
    p.get({ type: 'icons', where: 'x', icons: [icon('Home', { nested: 1, locked: 1 }), icon('Logo', { to: null, preview: '', mains: 0, uses: 0, note: 'Brand' })] });
    for (const w of ['2 MDB icons, 1 component, 2 uses', '1 component, 2 uses, 1 in instances, 1 locked', '0 uses', 'Brand']) expect(p.text()).toContain(w);
    expect(p.shown().querySelector('img')!.alt).toBe('MDB Home');
    p.press('Show in Figma');
    p.tick('Swap Home'); p.press('Swap 1 selected');
    expect(p.took()).toEqual([{ type: 'show-icon', mdb: 'Home' }, { type: 'swap-icons', picks: [{ mdb: 'Home', to: 'house' }] }]);
    p.choose('Lucide icon for Logo', 'trash'); p.tick('All');
    expect(disabled('Swap 0 selected')).toBe(true);
    p.tick('All'); p.find('button', 'Swap 2 selected');
  });
  it('warns when the chosen icon is not in the shop code', async () => {
    const { LUCIDE } = await import('../src/core/icon-data');
    p.get({ type: 'icons', where: 'x', icons: [icon('Home')] });
    p.choose('Lucide icon for Home', LUCIDE.find(l => !l.inCode)!.name);
    expect(p.text()).toContain('Not in the shop code yet');
    p.choose('Lucide icon for Home', LUCIDE.find(l => l.inCode && l.name !== 'house')!.name);
    expect(p.text()).not.toContain('Not in the shop code yet');
  });
});

describe('Shadows', () => {
  const shadow = (key: string, more: any = {}) => ({ key, css: `0 1px ${key}px red`, style: '', to: 'md', exact: true, note: 'Exact', uses: 1, instances: 0, locked: 0, ...more });
  it('searches, chooses and changes', () => {
    p.open('shadows');
    expect(disabled('Find shadows')).toBe(true);
    p.tick('Whole page'); p.press('Find shadows');
    p.get({ type: 'shadows', shadows: [], where: 'x' });
    expect(p.text()).toContain('All shadows here are shop shadows.');
    p.get({ type: 'shadows', where: 'x', shadows: [shadow('1', { uses: 2, instances: 1, locked: 1, style: 'Card' }), shadow('2', { to: null, exact: false, note: 'Nothing like it' })] });
    for (const w of ['Card', 'No style', '2 layers, 1 in instances, 1 locked', 'Nothing like it']) expect(p.text()).toContain(w);
    p.press('Show in Figma');
    p.tick('Change 0 1px 1px red');
    p.choose('Shop shadow for 0 1px 2px red', 'none');
    expect(p.text()).toContain('Your choice; changes the look');
    p.press('Change 2 selected');
    expect(p.took()).toEqual([{ type: 'shadows', where: 'page' }, { type: 'show-shadow', key: '1' }, { type: 'link-shadows', picks: [{ key: '1', to: 'md' }, { key: '2', to: 'none' }] }]);
    p.tick('All'); expect(disabled('Change 0 selected')).toBe(true);
  });
});

describe('MDB map', () => {
  const part = (name: string, more: any = {}) => ({ name, rule: '', use: 'p-tag', shop: '', warn: '', uses: 0, mains: 1, library: false, unsure: false, written: '', ...more });
  it('writes the answers a person gave, and keeps earlier ones', async () => {
    const { partNote } = await import('../src/core/parts');
    p.open('parts');
    p.tick('Whole page'); p.press('Find MDB components');
    p.get({ type: 'parts', parts: [], where: 'x' });
    expect(p.text()).toContain('No MDB components here.');
    const badge = part('Badge', { rule: 'r', uses: 2 });
    p.get({ type: 'parts', where: 'x', parts: [badge, part('Chip', { written: partNote({ name: 'Chip', rule: '', use: 'p-tag', shop: '' }, 'p-chip', 'ec-chip') }), part('Far', { mains: 0, unsure: true }), part('Odd', { warn: 'Careful', written: 'something else' })] });
    for (const w of ['4 MDB components, 1 with a description', 'Nx rule', '2 uses here', 'Description written', 'Kept in a library file', 'Not on an MDB page', 'Careful']) expect(p.text()).toContain(w);
    expect(p.find<HTMLInputElement>('input', 'Use for Chip').value).toBe('p-chip');
    p.press('Show in Figma');
    p.tick('Write description for Badge');
    p.write('Shop for Badge', '  ec-ui   badge ');
    p.press('Write 1 description');
    expect(p.took()).toEqual([{ type: 'parts', where: 'page' }, { type: 'show-part', name: 'Badge' }, { type: 'write-notes', picks: [{ name: 'Badge', use: 'p-tag', shop: 'ec-ui badge' }] }]);
    p.tick('All'); expect(disabled('Write 0 descriptions')).toBe(true);
  });
});

describe('Build, Standard set and Variables', () => {
  it('builds the chosen buttons', () => {
    p.open('build');
    expect(p.took()).toEqual([{ type: 'build-info' }]);
    p.tick('danger'); p.tick('secondary');
    for (const x of ['outlined', 'text', 'link']) try { p.tick(x); } catch { /* not every PrimeNG look is offered */ }
    p.press(/^Build Button/);
    expect(p.took()).toMatchObject([{ type: 'build-button', severities: ['primary'] }]);
    p.get({ type: 'build-info', exists: true });
    p.find('button', /^Update Button/);
    p.tick('primary');
    expect([disabled('Update Button (0)'), p.shown().querySelector('.samples')]).toEqual([true, null]);
    p.tick('info'); expect(p.shown().querySelectorAll('.samples i').length).toBeGreaterThan(0);
  });
  it('prefers the brand palette of the file, and creates what is missing', () => {
    p.open('setup');
    const token = (name: string, more = {}) => ({ name, type: 'FLOAT', value: 8, scopes: [], code: '', tier: 'primitive', ...more });
    const items = [{ group: 'Spacing', status: 'missing', token: token('spacing/2') }, { group: 'Spacing', status: 'conflict', token: token('spacing/3') }, { group: 'Radius', status: 'covered', by: 'r', token: token('radius/md', { alias: 'radius/6' }) }, { group: 'Radius', status: 'covered', by: 'radius/lg', token: token('radius/lg') }];
    p.get({ type: 'plan', items, palettes: ['grey'] } as any);
    p.get({ type: 'plan', items, palettes: ['brand'] } as any);
    p.get({ type: 'plan', items, palettes: ['brand'] } as any);
    expect(p.took()).toEqual([{ type: 'plan', primary: 'emerald', surface: 'slate' }, { type: 'plan', primary: 'brand', surface: 'slate' }]);
    for (const w of ['1 missing of 2', 'complete', '1 exist with another value', 'radius/md → radius/6', 'covered by r', 'in file', 'brand (this file)']) expect(p.text()).toContain(w);
    p.tick(/^Spacing/); p.press('Create 1 variables');
    p.tick(/^Spacing/); expect(disabled('Create 0 variables')).toBe(true);
    p.choose(/^Primary/, 'sky'); p.choose(/^Surface/, 'zinc');
    expect(p.took()).toEqual([{ type: 'create', names: ['spacing/2'], primary: 'brand', surface: 'slate' }, { type: 'plan', primary: 'sky', surface: 'slate' }, { type: 'plan', primary: 'sky', surface: 'zinc' }]);
  });
  it('improves the variables a person ticked', () => {
    p.open('health');
    expect(p.text()).toContain('Run a scan first.');
    result([]);
    expect(p.text()).toContain('No problems found in the variables.');
    result([], { health: [{ key: 'a', variable: 'Orange', problem: 'P', advice: 'Rename', fix: { type: 'rename', id: 'v', to: 'orange' } }, { key: 'b', variable: 'x', problem: 'Q', advice: 'Look' }] });
    p.tick('Rename: Orange'); p.press('Apply 1 fixes');
    p.tick('Rename: Orange'); p.tick('All'); p.press('Apply 1 fixes'); p.tick('All');
    expect([p.took(), disabled('Apply 0 fixes')]).toEqual([[{ type: 'fix', keys: ['a'] }, { type: 'fix', keys: ['a'] }], true]);
  });
});
