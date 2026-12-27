import { describe, expect, it } from 'vitest';
import { baseEvidence } from '../src/core/basesize';
import { fromHex } from '../src/core/color';
import { tokensJson } from '../src/core/export';
import { checkHealth } from '../src/core/health';
import { codeName } from '../src/core/names';
import { buildRows, hintsOf, suggest } from '../src/core/match';
import { semanticTokens, standardTokens } from '../src/core/standard';
import type { Kind, Usage, Value, VarInfo } from '../src/core/types';

const SCOPE: Record<Kind, string> = {
  'text-color': 'TEXT_FILL', fill: 'FRAME_FILL', stroke: 'STROKE_COLOR', padding: 'GAP', gap: 'GAP', radius: 'CORNER_RADIUS',
  'font-family': 'FONT_FAMILY', 'font-size': 'FONT_SIZE', 'font-weight': 'FONT_WEIGHT', 'line-height': 'LINE_HEIGHT', 'letter-spacing': 'LETTER_SPACING',
};
let n = 0;
const use = (kind: Kind, value: Value, layer = 'Card'): Usage => ({
  nodeId: `n${n++}`, nodeName: layer, kind, value, field: kind, scope: SCOPE[kind], hints: hintsOf(layer),
  locked: false, inInstance: false, missingFont: false,
});
const variable = (name: string, value: Value, o: Partial<VarInfo> = {}): VarInfo => ({
  id: name, name, collection: 'Tokens', value, isAlias: false, scopes: ['ALL_SCOPES'], remote: false, modes: 1,
  type: typeof value === 'number' ? 'FLOAT' : typeof value === 'string' ? 'STRING' : 'COLOR', ...o,
});
const std = standardTokens(16);
const nameOf = (s: ReturnType<typeof suggest>) => s.target && (s.target.type === 'existing' ? s.target.name : s.target.token.name);
const token = (list: { name: string; value: Value }[], name: string) => list.find(t => t.name === name)!.value;

describe('standard', () => {
  it('scales spacing with the base', () => {
    expect(token(standardTokens(16), 'spacing/4')).toBe(16);
    expect(token(standardTokens(14), 'spacing/4')).toBe(14);
  });
  it('uses the PrimeNG preset made for each base', () => {
    expect(token(semanticTokens(16, 'emerald', 'slate'), 'form/field/padding/x')).toBe(10);
    expect(token(semanticTokens(14, 'emerald', 'slate'), 'form/field/padding/x')).toBe(10.5);
  });
  it('uses names Figma accepts, once each', () => {
    const names = [...std, ...semanticTokens(16, 'emerald', 'slate')].map(t => t.name);
    expect(names.filter(x => /[.{}]/.test(x))).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });
  it('resolves every alias to something created before it', () => {
    const seen = new Set(std.map(t => t.name));
    for (const t of semanticTokens(16, 'emerald', 'slate')) {
      if (t.alias) expect(seen.has(t.alias), `${t.name} → ${t.alias}`).toBe(true);
      seen.add(t.name);
    }
  });
});

describe('suggest', () => {
  it('prefers an existing variable, then a new standard one', () => {
    expect(nameOf(suggest(use('padding', 16), [variable('space/m', 16)], std))).toBe('space/m');
    const s = suggest(use('padding', 16), [], std);
    expect([nameOf(s), s.exact, s.confident]).toEqual(['spacing/4', true, true]);
  });
  it('prefers a role over a scale over a raw value', () => {
    const c = fromHex('#334155');
    const vars = [variable('slate/700', c), variable('surface/700', c, { isAlias: true }), variable('text/color', c, { isAlias: true, scopes: ['TEXT_FILL'] })];
    expect(nameOf(suggest(use('text-color', c), vars, std))).toBe('text/color');
    expect(nameOf(suggest(use('fill', c), vars, std))).toBe('surface/700');
  });
  it('shows the difference for the nearest value and does not pre-tick it', () => {
    const s = suggest(use('padding', 15), [], std);
    expect(s.exact || s.confident).toBe(false);
    expect(s.note).toMatch(/px, changes the look/);
  });
  it('asks when two variables match equally well', () => {
    const s = suggest(use('padding', 16), [variable('space/a', 16), variable('space/b', 16)], std);
    expect(s.target).toBeNull();
    expect(s.alternatives).toHaveLength(2);
  });
  it('takes the name that code can use when the rest is equal', () => {
    const c = fromHex('#5260ff');
    expect(nameOf(suggest(use('fill', c), [variable('Primary/500', c), variable('primary/500', c)], std))).toBe('primary/500');
  });
  it('never offers a font size or radius for padding', () => {
    const vars = [variable('font/size/base', 16), variable('radius/xl', 16), variable('container/width', 16)];
    expect(nameOf(suggest(use('padding', 16), vars, std))).toBe('spacing/4');
  });
  it('is unsure about a variable whose name says nothing', () => {
    expect(suggest(use('padding', 16), [variable('m', 16)], std).confident).toBe(false);
  });
  it('keeps form padding for form fields', () => {
    const vars = [variable('spacing/2-5', 10, { scopes: ['GAP'] }), variable('form/field/padding/x', 10, { isAlias: true, scopes: ['GAP'] })];
    expect(nameOf(suggest(use('padding', 10, 'Card'), vars, std))).toBe('spacing/2-5');
    expect(nameOf(suggest(use('padding', 10, 'InputText'), vars, std))).toBe('form/field/padding/x');
  });
  it('treats large radii as a pill', () => {
    expect(nameOf(suggest(use('radius', 999), [], std))).toBe('border/radius/full');
  });
  it('does not match a see-through variable to a solid color', () => {
    const v = variable('mask', { r: 0, g: 0, b: 0, a: 0.4 });
    expect(nameOf(suggest(use('fill', { r: 0, g: 0, b: 0, a: 0.4 }), [v], std))).toBe('black');
  });
});

it('gives white its own name and keeps form padding off the form itself', () => {
  expect(nameOf(suggest(use('fill', fromHex('#ffffff')), [], std))).toBe('white');
  expect(hintsOf('Login form')).toEqual(['form']);
  expect(hintsOf('form/field/padding/x')).toEqual(['field']);
});

describe('buildRows', () => {
  it('groups equal values', () => {
    const rows = buildRows([use('padding', 16), use('padding', 16), use('gap', 16)], [], 16);
    expect(rows.map(r => r.usages.length)).toEqual([2, 1]);
  });
  it('offers a brand name for an unknown color, unticked, and one name per color', () => {
    const c = fromHex('#f99563');
    const rows = buildRows([use('fill', c), use('text-color', c)], [], 16);
    const names = rows.map(r => r.target?.type === 'create' && r.target.token.name);
    expect(names[0]).toMatch(/^brand\/\d+$/);
    expect(names[1]).toBe(names[0]);
    expect(rows.every(r => r.exact && !r.confident)).toBe(true);
  });
  it('names the font family in use', () => {
    const [row] = buildRows([use('font-family', 'Poppins')], [], 16);
    expect(row.target).toMatchObject({ type: 'create', token: { name: 'font/family/sans', value: 'Poppins' } });
  });
  it('changes names, not sizes, with the base', () => {
    expect(buildRows([use('padding', 14)], [], 14)[0].target).toMatchObject({ token: { name: 'spacing/4', value: 14 } });
    expect(buildRows([use('padding', 14)], [], 16)[0].target).toMatchObject({ token: { name: 'spacing/3-5', value: 14 } });
  });
});

describe('baseEvidence', () => {
  it('suggests 16 when sizes fit 16, even with 14px body text', () => {
    const e = baseEvidence([...Array(12)].flatMap(() => [use('padding', 16), use('gap', 6), use('font-size', 14)]));
    expect([e.suggested, e.bodySize]).toEqual([16, 14]);
  });
  it('suggests 14 when sizes fit 14', () => {
    expect(baseEvidence([...Array(12)].flatMap(() => [use('padding', 10.5), use('gap', 7)])).suggested).toBe(14);
  });
  it('does not guess from too little', () => expect(baseEvidence([use('padding', 16)]).suggested).toBeNull());
});

describe('health', () => {
  it('tidies names', () => {
    expect(codeName('Primary Color/Blue-500')).toBe('primary-color/blue/500');
    expect(codeName('brand/500')).toBe('brand/500');
  });
  it('finds names, duplicates, open scopes and raw semantic values', () => {
    const c = fromHex('#123456');
    const issues = checkHealth([
      variable('Spacing/Medium', 16), variable('spacing/m2', 16), variable('blue/500', c, { scopes: ['ALL_FILLS'] }),
      variable('text/color', c, { scopes: ['TEXT_FILL'] }),
    ], 16);
    expect(issues.find(i => i.key === 'name|Spacing/Medium')?.fix).toMatchObject({ to: 'spacing/4' });
    expect(issues.find(i => i.key === 'name|spacing/m2')?.fix).toBeUndefined();
    expect(issues.find(i => i.key === 'scope|Spacing/Medium')?.fix).toMatchObject({ scopes: ['GAP'] });
    expect(issues.find(i => i.key === 'alias|text/color')?.fix).toMatchObject({ targetId: 'blue/500' });
    expect(issues.some(i => i.key.startsWith('dup|'))).toBe(true);
  });
  it('has nothing to say about the standard itself', () => {
    const make = (t: (typeof std)[number]) => variable(t.name, t.value, { scopes: t.scopes, isAlias: !!t.alias, collection: t.tier });
    const issues = checkHealth([...std, ...semanticTokens(16, 'emerald', 'slate')].map(make), 16);
    // Aura itself repeats a few near-whites across its gray palettes.
    expect(issues.filter(i => !i.key.startsWith('dup|'))).toEqual([]);
  });
  it('leaves library variables alone', () => expect(checkHealth([variable('Bad Name', 3, { remote: true })], 16)).toEqual([]));
});

it('exports standard token JSON', () => {
  const json = JSON.parse(tokensJson(
    [variable('spacing/4', 16), variable('primary', fromHex('#ff0000')), variable('primary/color', fromHex('#ff0000'))],
    new Map([['primary/color', 'primary']])));
  expect(json.spacing['4']).toEqual({ $type: 'dimension', $value: { value: 16, unit: 'px' } });
  expect(json.primary.$root.$value.hex).toBe('#ff0000');
  expect(json.primary.color.$value).toBe('{primary.$root}');
});
