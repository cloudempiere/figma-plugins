import { describe, expect, it } from 'vitest';
import { baseEvidence } from '../src/core/basesize';
import { tokenOf } from '../src/core/button';
import { closest, codeOf, findCandidates, type Entry } from '../src/core/candidates';
import { sameValue, showValue } from '../src/core/color';
import { compare, type Snap } from '../src/core/compare';
import { reportJson, reportMarkdown, targetName, tokensJson } from '../src/core/export';
import { checkHealth } from '../src/core/health';
import { drawnAs, matchIcon, mdbIcon } from '../src/core/icons';
import { buildRows, hintsOf } from '../src/core/match';
import { readNote } from '../src/core/parts';
import { filePalettes, standardPlan } from '../src/core/plan';
import { pickVariant } from '../src/core/sources';
import { semanticTokens } from '../src/core/standard';
import { forOurs, translate } from '../src/core/translate';
import type { Kind, Rgba, Row, Usage, Value, VarInfo } from '../src/core/types';

let id = 0;
const rgb = (r: number, g: number, b: number, a = 1): Rgba => ({ r, g, b, a });
const SCOPE: Partial<Record<Kind, string>> = { fill: 'FRAME_FILL', stroke: 'STROKE_COLOR', 'text-color': 'TEXT_FILL', 'font-size': 'FONT_SIZE', 'font-family': 'FONT_FAMILY', 'font-weight': 'FONT_WEIGHT' };
const usage = (kind: Kind, value: Value, more: Partial<Usage> = {}): Usage => ({ nodeId: `n${id++}`, nodeName: 'Box', kind, value, field: kind, scope: SCOPE[kind] ?? 'GAP', hints: [], locked: false, inInstance: false, missingFont: false, ...more });
const info = (name: string, value: Value, more: Partial<VarInfo> = {}): VarInfo => ({
  id: `v${id++}`, name, collection: 'Tokens', type: typeof value === 'number' ? 'FLOAT' : typeof value === 'string' ? 'STRING' : 'COLOR', value, isAlias: false, scopes: ['ALL_SCOPES'], remote: false, modes: 1, ...more,
});
const snap = (type: string, more: Partial<Snap> = {}): Snap => ({ type, name: type, wraps: 0, at: null, width: 10, height: 10, across: 'fixed', down: 'fixed', space: {}, look: {}, links: '', clicks: '', text: null, picture: '', part: null, hidden: 0, kids: [], ...more });
const part = (partId: string, settings: Record<string, string> = {}, family = 'Qty') => ({ id: partId, family, name: family, settings });
const said = (a: Snap, b: Snap) => compare(a, b).diffs.map(d => d.text);

describe('base size', () => {
  it('says so when there is nothing to judge by', () => {
    expect(baseEvidence([])).toMatchObject({ bodySize: null, suggested: null, fit: [{ percent: 0 }, { percent: 0 }], message: 'Too few sizes to suggest a base; 16 is the standard.' });
  });
  it('does not choose when both fit equally badly, and names the most common text size', () => {
    const r = baseEvidence([...Array.from({ length: 10 }, () => usage('padding', 17.3)), usage('font-size', 14.5), usage('font-size', 15.5), usage('font-size', 15.5)]);
    expect([r.suggested, r.bodySize, r.bodyLayers, r.message.endsWith('No clear winner; 16 is the standard.')]).toEqual([null, 15.5, 2, true]);
  });
});

describe('values', () => {
  it('compares texts, and never a color with a number', () => {
    expect([sameValue(undefined, 'Inter', 'Inter'), sameValue(undefined, 'Inter', 'Poppins'), sameValue(undefined, rgb(0, 0, 0), 0)]).toEqual([true, false, false]);
  });
  it('shows transparency, and a weight without px', () => {
    expect([showValue('fill', rgb(1, 0, 0, 0.5)), showValue('font-weight', 600)]).toEqual(['#FF0000 50%', '600']);
  });
  it('refuses a name that is not a button token', () => { expect(() => tokenOf('button/nope')).toThrow('is not a button token'); });
});

describe('checksums', () => {
  it('do not depend on the order in which looks and settings were read', () => {
    const one = snap('FRAME', { look: { a: '1', b: '2', c: '3' }, part: part('p', { x: '1', y: '2', z: '3' }) }), two = snap('FRAME', { look: { b: '2', c: '3', a: '1' }, part: part('p', { y: '2', z: '3', x: '1' }) });
    expect(codeOf(one).full).toBe(codeOf(two).full);
  });
  it('do not depend on the size of a layer that fits its content', () => {
    const hug = (width: number) => codeOf(snap('FRAME', { across: 'fits its content', down: 'fits its content', width, height: width })).full;
    expect(hug(10)).toBe(hug(300));
  });
  it('find nothing in common between two layers without content', () => {
    expect(closest(codeOf(snap('FRAME')), [codeOf(snap('TEXT'))])).toEqual({ index: 0, score: 0 });
  });
  it('ignore a build that nearly every component has', () => {
    const entry = (n: number): Entry => ({ id: `e${n}`, variants: 1, uses: 0, codes: [codeOf(snap('FRAME', { width: n * 10, kids: [snap('TEXT'), snap('RECTANGLE'), snap('TEXT')] }))] });
    expect(findCandidates(Array.from({ length: 3 }, (_, i) => entry(i))).length).toBe(2);
    expect(findCandidates(Array.from({ length: 61 }, (_, i) => entry(i)))).toEqual([]);
  });
  it('are no reason to suggest two components that only share a small block', () => {
    const entry = (id: string, own: string): Entry => ({ id, variants: 1, uses: 0, codes: [{ build: id, full: id, layers: 10, blocks: ['shared'], parts: ['shared', ...Array.from({ length: 9 }, (_, i) => own + i)] }] });
    expect(findCandidates([entry('a', 'x'), entry('b', 'y')])).toEqual([]);
    expect(findCandidates([entry('a', 'x'), entry('b', 'x')])).toMatchObject([{ reason: 'part', same: 100 }]);
  });
});

describe('comparing', () => {
  it('names every kind of difference in size, place and content', () => {
    const root = (...kids: Snap[]) => snap('FRAME', { name: 'Row', kids });
    expect(said(root(snap('RECTANGLE', { height: 10, at: [0, 0] })), root(snap('RECTANGLE', { height: 30, at: [9, 0] })))).toEqual(['RECTANGLE: height 10 → 30', 'RECTANGLE: moved']);
    expect(said(root(snap('RECTANGLE')), root(snap('RECTANGLE', { down: 'fits its content' })))).toEqual(['RECTANGLE: height fixed → fits its content']);
    expect(said(snap('FRAME', { space: { gap: 8 } }), snap('FRAME', { space: { wrapping: 'on' } }))).toEqual(['Whole component: gap 8 → 0', 'Whole component: wrapping 0 → on']);
    expect(said(snap('FRAME', { look: { color: 'red' } }), snap('FRAME', { look: { corners: '4' } }))).toEqual(['Whole component: other color, corners']);
    expect(said(snap('FRAME'), snap('FRAME', { wraps: 1 }))).toEqual(['Whole component: 1 extra wrapper in the one that stays']);
  });
  it('shortens long texts, and can compare a text with none', () => {
    const long = 'A sentence that is much longer than thirty letters';
    expect(said(snap('TEXT', { text: long }), snap('TEXT', { text: 'b' }))).toEqual(['Other sample text: "A sentence that is much longer…" → "b"']);
    expect(said(snap('TEXT', { text: 'a' }), snap('TEXT'))).toEqual(['Other sample text: "a" → ""']);
    expect(said(snap('TEXT'), snap('TEXT', { text: 'a' }))).toEqual(['Other sample text: "" → "a"']);
  });
  it('says once that another variant is used', () => {
    expect(said(snap('INSTANCE', { part: part('a') }), snap('INSTANCE', { part: part('b') }))).toEqual(['Whole component: another variant']);
  });
  it('lists the texts inside a frame that is missing', () => {
    const c = compare(snap('FRAME', { kids: [snap('FRAME', { kids: [snap('TEXT', { text: 'Milk' }), snap('TEXT', { text: 'Bread' })] })] }), snap('FRAME'));
    expect(c.children.missing).toEqual(['Text "Milk"', 'Text "Bread"']);
  });
  it('reports a change inside a component, but counts that component as one element', () => {
    const qty = (...kids: Snap[]) => snap('FRAME', { kids: [snap('INSTANCE', { name: 'Qty', part: part('q'), kids })] });
    const box = (...kids: Snap[]) => snap('FRAME', { name: 'Box', kids }), a = snap('TEXT', { name: 'A', text: 'a' }), v = snap('VECTOR', { name: 'V' });
    const gone = compare(qty(a, v), qty(v)), extra = compare(qty(v), qty(a, v)), moved = compare(qty(box(a, v), snap('LINE')), qty(snap('LINE'), box(a, v)));
    expect([gone.children, extra.children].map(c => [c.missing, c.extra, c.changed])).toEqual([[[], [], ['Qty']], [[], [], ['Qty']]]);
    expect([gone.diffs[0].text, extra.diffs[0].text]).toEqual(['Text "a": missing', 'Text "a": new']);
    expect(moved.diffs.map(d => d.text)).toEqual(['Box: in another place']);
    expect(moved.children.changed).toEqual(['Qty']);
    const swapped = compare(qty(v, box(a, v)), qty(box(a, v), v));
    expect(swapped.children.changed).toEqual(['Qty']);
  });
});

describe('export', () => {
  const made: Row = { id: 'a', kind: 'padding', value: 8, usages: [usage('padding', 8, { nodeId: 'x' }), usage('padding', 8, { nodeId: 'x' })], target: { type: 'create', token: semanticTokens(16, 'emerald', 'slate')[0] }, exact: true, confident: true, note: 'a | b', alternatives: [] };
  const old: Row = { ...made, target: { type: 'existing', id: 'v', name: 'space' } }, none: Row = { ...made, target: null };
  const health = [{ key: 'k', variable: 'Red', problem: 'P', advice: 'A', fix: { type: 'rename' as const, id: 'v', to: 'red' } }], notices = [{ nodeId: 'n', nodeName: 'Hero', message: 'Gradient' }];
  it('names the suggestion', () => { expect([made, old, none].map(targetName)).toEqual(['surface/0', 'space', '']); });
  it('writes a report for people', () => {
    const md = reportMarkdown([old, none], health, notices, 16);
    for (const line of ['Base font size: 16px', '| Padding | 8px | 1 | space | a \\| b |', '| Padding | 8px | 1 | – | a \\| b |', '| Red | P | A |', '| Hero | Gradient |']) expect(md).toContain(line);
    expect(reportMarkdown([], [], [], 16).match(/None\./g)?.length).toBe(3);
  });
  it('writes a report for programs, without the internal fix', () => {
    const r = JSON.parse(reportJson([old, none], health, notices, 16));
    expect(r.unlinked.map((u: any) => [u.suggestion, u.layers, u.nodeIds])).toEqual([['space', 1, ['x']], [null, 1, ['x']]]);
    expect([r.variables, r.notLinkable]).toEqual([[{ variable: 'Red', problem: 'P', advice: 'A' }], notices]);
  });
  it('writes design tokens with the right types', () => {
    const t = JSON.parse(tokensJson([info('font/family/sans', 'Inter'), info('font/weight/bold', 700), info('opacity', 0.5), info('ratio', 2), info('spacing/2', 8)], new Map()));
    expect([t.font.family.sans, t.font.weight.bold, t.opacity, t.ratio, t.spacing['2']]).toEqual([
      { $type: 'fontFamily', $value: 'Inter' }, { $type: 'fontWeight', $value: 700 }, { $type: 'number', $value: 0.5 }, { $type: 'number', $value: 2 }, { $type: 'dimension', $value: { value: 8, unit: 'px' } }]);
  });
});

describe('variables that need work', () => {
  it('limits a color to fills and strokes', () => {
    expect(checkHealth([info('red', rgb(1, 0, 0))], 16)).toMatchObject([{ advice: 'Limit to fills and strokes', fix: { scopes: ['ALL_FILLS', 'STROKE_COLOR'] } }]);
  });
  it('leaves a role with several modes to a person, and numbers without a purpose alone', () => {
    const red = info('brand', rgb(1, 0, 0), { scopes: [] }), role = info('text/danger', rgb(1, 0, 0), { scopes: [], modes: 2 });
    const [issue] = checkHealth([red, role, info('number-a', 3), info('number-b', 3)], 16);
    expect([issue.advice, issue.fix]).toEqual(['Point it at brand by hand (several modes)', undefined]);
    expect(checkHealth([info('number-a', 3), info('semantic/number', 3)], 16).map(i => i.problem)).toEqual(['Semantic variable holds a raw value']);
  });
});

describe('icons and parts', () => {
  it('knows what is not an icon, a logo, and an unknown icon', () => {
    expect([mdbIcon('Icon', 'Size=Small'), mdbIcon(null, 'Variant=Home'), drawnAs(undefined)]).toEqual([null, null, null]);
    expect([matchIcon('Facebook').note, matchIcon('No-such-icon').note]).toEqual([expect.stringMatching(/^Logo/), 'No Lucide match; choose one or leave it']);
  });
  it('finds no note in a description a person wrote', () => { expect(readNote('Our own text')).toBe(''); });
});

describe('suggestions', () => {
  const note = (u: Usage, vars: VarInfo[] = []) => { const [r] = buildRows([u], vars, 16); return r; };
  it('says how much a number or a color changes', () => {
    expect([note(usage('padding', 15.5)).note, note(usage('padding', 17)).note]).toEqual(['+0.5px, changes the look', '−1px, changes the look']);
    expect(note(usage('font-weight', 590)).note).toBe('+10, changes the look');
    expect(note(usage('fill', rgb(0.99, 0.99, 0.995))).note).toMatch(/^#\w+ → #\w+, changes the look$/);
  });
  it('takes a near variable of this file only when it is meant for that place', () => {
    const near = info('spacing/own', 1001), button = info('button/gap', 1001);
    expect(note(usage('padding', 1000), [near]).target).toMatchObject({ name: 'spacing/own' });
    expect(note(usage('padding', 1000), [button]).target).toBeNull();
    expect(note(usage('padding', 1000), [info('number', 1001)]).target).toBeNull();
  });
  it('matches a font variable by its purpose', () => {
    expect(note(usage('font-family', 'Inter'), [info('font/body', 'Inter')]).target).toMatchObject({ name: 'font/body' });
    expect(note(usage('font-family', 'Inter'), [info('label', 'Inter')]).target?.type).toBe('create');
    expect(note(usage('font-family', 'Inter'), [info('font/body', 'Poppins')]).target?.type).toBe('create');
  });
  it('does not mistake a transparent color for a solid one nearby', () => {
    expect(note(usage('fill', rgb(0.9, 0.1, 0.1)), [info('red', rgb(0.9, 0.1, 0.11, 0.5), { scopes: ['ALL_FILLS'] })]).target?.type).not.toBe('existing');
  });
  it('invents names for brand colors and fonts, without taking one twice', () => {
    const names = (us: Usage[], vars: VarInfo[] = []) => buildRows(us, vars, 16).map(r => (r.target?.type === 'create' ? r.target.token.name : null));
    const orange = rgb(0.95, 0.42, 0.05), orange2 = rgb(0.8, 0.42, 0.12), blue = rgb(0.1, 0.3, 0.55), grey = rgb(0.43, 0.41, 0.43);
    const all = names([orange, orange, orange, orange2, orange2, blue, grey].map(c => usage('fill', c)));
    expect(all[0]).toMatch(/^brand\/\d+$/);
    expect(all[1]).toMatch(/^brand-amber\//);
    expect([all[2], all[3]]).toEqual([expect.stringMatching(/^brand-(blue|sky|cyan|indigo)\//), expect.stringMatching(/^custom-/)]);
    expect(new Set(all).size).toBe(4);
    expect(names([usage('fill', orange)], [info('brand/500', blue)])[0]).toMatch(/^brand-orange\//);
    expect(names([usage('fill', grey)])[0]).toMatch(/^custom-/);
    expect(names([usage('font-family', 'Poppins'), usage('font-family', 'Poppins'), usage('font-family', 'Open Sans'), usage('font-family', 'Fira Code')])).toEqual(['font/family/sans', 'font/family/open-sans', 'font/family/mono']);
    expect(names([usage('font-family', 'Lato')], [info('font/sans', 'Poppins')])).toEqual(['font/family/lato']);
  });
  it('gives one brand name twice only with a number behind it', () => {
    const rows = buildRows([rgb(0.95, 0.42, 0.05), rgb(0.95, 0.42, 0.07)].map(c => usage('fill', c)), [], 16);
    expect(rows.map(r => (r.target as any).token.name)).toEqual([expect.stringMatching(/^brand\/\d+$/), expect.stringMatching(/^brand\/\d+-2$/)]);
  });
  it('leaves a number outside every scale to a person', () => { expect(note(usage('padding', 1000))).toMatchObject({ target: null, note: 'No good match; choose a variable' }); });
  it('keeps two equally good variables as a choice', () => {
    expect(note(usage('padding', 8), [info('spacing/a', 8), info('spacing/b', 8)])).toMatchObject({ target: null, alternatives: [{ name: 'spacing/a' }, { name: 'spacing/b' }] });
  });
  it('keeps judging names right after very many of them', () => {
    for (let i = 0; i < 20001; i++) hintsOf(`layer ${i}`);
    expect(hintsOf('Card')).toEqual(['card']);
  });
});

describe('the standard set', () => {
  it('only uses a palette that is complete enough', () => {
    expect(filePalettes([info('brand/500', rgb(1, 0, 0)), info('brand/600', rgb(0.9, 0, 0))])).toEqual({});
  });
  it('shows a variable with the same name and another value as a conflict', () => {
    expect(standardPlan([info('spacing/2', 9)], 16, 'emerald', 'slate').find(i => i.token.name === 'spacing/2')).toMatchObject({ status: 'conflict', by: 'spacing/2' });
  });
  it('leaves roles out when their palette does not exist', () => {
    const names = semanticTokens(16, 'nope', 'slate').map(t => t.name);
    expect([names.includes('surface/500'), names.includes('primary/500')]).toEqual([true, false]);
  });
});

describe('choosing a variant', () => {
  it('loses every setting when there is no variant at all', () => { expect(pickVariant({ Size: 'Large' }, {}, [])).toEqual({ index: 0, lost: ['size "Large"'] }); });
  it('stops at a button that is outlined and text at once', () => {
    expect(forOurs(translate('p-button', { Outlined: 'True', Text: 'True' })!).stop).toBe('Is outlined and text at once');
  });
});
