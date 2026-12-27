/** The standard set of variables: Tailwind scales, PrimeNG palettes and semantic roles. */

import { fromHex } from './color';
import { PALETTES } from './palette';
import type { Token, Value, VarType } from './types';

/** The base font size of browsers, Tailwind and the shop. */
export const DEFAULT_BASE = 16;

/** Tailwind 4 allows any quarter step; these are the ones worth having as variables. */
export const SPACING_STEPS = [
  0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72,
  80, 96,
];
/** Tailwind's font sizes, as a multiple of the base size. */
export const FONT_SIZES: Record<string, number> = {
  xs: 0.75, sm: 0.875, base: 1, lg: 1.125, xl: 1.25, '2xl': 1.5, '3xl': 1.875, '4xl': 2.25, '5xl': 3, '6xl': 3.75,
  '7xl': 4.5, '8xl': 6, '9xl': 8,
};
const LEADING = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 24];
const WEIGHTS: Record<string, number> = {
  thin: 100, extralight: 200, light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900,
};
/** PrimeNG defines these in px, so they do not follow the base size. */
const PRIME_RADII: Record<string, number> = { xs: 2, sm: 4, md: 6, lg: 8, xl: 12 };
const TAILWIND_RADII: Record<string, number> = { '2xl': 1, '3xl': 1.5, '4xl': 2 };

const COLOR_SCOPES = ['ALL_FILLS', 'STROKE_COLOR'];
const TEXT = ['TEXT_FILL'];
const SURFACE = ['FRAME_FILL', 'SHAPE_FILL'];
const BORDER = ['STROKE_COLOR'];

/** `form/field/padding/x` → `var(--p-form-field-padding-x)`, the variable PrimeNG emits. */
export const cssVar = (name: string) => `var(--p-${name.replace(/\//g, '-')})`;

const step = (n: number) => String(n).replace('.', '-');
const px = (n: number) => Math.round(n * 10000) / 10000;

const primitive = (name: string, type: VarType, value: Value, scopes: string[], code: string): Token => ({
  name, type, value, scopes, code, tier: 'primitive',
});

/** Spacing, corners, font sizes, line heights and weights for this base size. */
export function scaleTokens(base: number): Token[] {
  const rem = (n: number) => px(n * base);
  return [
    primitive('spacing/px', 'FLOAT', 1, ['GAP'], '1px'),
    ...SPACING_STEPS.map(n =>
      primitive(`spacing/${step(n)}`, 'FLOAT', rem(n / 4), ['GAP'], `calc(var(--spacing) * ${n})`)),
    ...Object.entries(PRIME_RADII).map(([k, v]) =>
      primitive(`border/radius/${k}`, 'FLOAT', v, ['CORNER_RADIUS'], cssVar(`border/radius/${k}`))),
    ...Object.entries(TAILWIND_RADII).map(([k, v]) =>
      primitive(`border/radius/${k}`, 'FLOAT', rem(v), ['CORNER_RADIUS'], `var(--radius-${k})`)),
    primitive('border/radius/full', 'FLOAT', 9999, ['CORNER_RADIUS'], '9999px'),
    ...Object.entries(FONT_SIZES).map(([k, v]) =>
      primitive(`font/size/${k}`, 'FLOAT', rem(v), ['FONT_SIZE'], `var(--text-${k})`)),
    ...LEADING.map(n =>
      primitive(`font/leading/${n}`, 'FLOAT', rem(n / 4), ['LINE_HEIGHT'], `calc(var(--spacing) * ${n})`)),
    ...Object.entries(WEIGHTS).map(([k, v]) =>
      primitive(`font/weight/${k}`, 'FLOAT', v, ['FONT_WEIGHT'], `var(--font-weight-${k})`)),
  ];
}

/** The PrimeNG color palettes, all of them or the named ones. */
export function paletteTokens(names = Object.keys(PALETTES)): Token[] {
  return names.flatMap(p =>
    Object.entries(PALETTES[p]).map(([s, hex]) =>
      primitive(`${p}/${s}`, 'COLOR', fromHex(hex), COLOR_SCOPES, cssVar(`${p}/${s}`))));
}

/** White, which no palette has. */
export const WHITE = primitive('white', 'COLOR', fromHex('#ffffff'), COLOR_SCOPES, 'var(--color-white)');

/** Everything a value can be matched with. */
export const standardTokens = (base: number): Token[] => [
  ...scaleTokens(base),
  ...paletteTokens(),
  WHITE,
  primitive('black', 'COLOR', fromHex('#000000'), COLOR_SCOPES, 'var(--color-black)'),
];

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

/**
 * PrimeNG light-mode roles. `primary` and `surface` name palettes; the caller supplies a palette the
 * file already has through `palettes`, otherwise the Aura one is used.
 */
export function semanticTokens(
  base: number, primary: string, surface: string, palettes: Record<string, Record<string, string>> = PALETTES,
): Token[] {
  const all = { ...PALETTES, ...palettes };
  const out: Token[] = [];
  const known = new Map<string, Token>();
  for (const p of [surface, primary, 'red'])
    for (const [s, hex] of Object.entries(all[p] ?? {}))
      known.set(`${p}/${s}`, primitive(`${p}/${s}`, 'COLOR', fromHex(hex), COLOR_SCOPES, cssVar(`${p}/${s}`)));
  for (const t of scaleTokens(base)) known.set(t.name, t);

  const add = (name: string, alias: string, scopes: string[]) => {
    const target = known.get(alias);
    if (!target) return;
    const t: Token = { name, type: target.type, value: target.value, alias, scopes, code: cssVar(name), tier: 'semantic' };
    known.set(name, t);
    out.push(t);
  };
  /** Points at the spacing step of the same size when there is one. */
  const size = (name: string, rem: number) => {
    const alias = `spacing/${step(rem * 4)}`;
    if (known.has(alias)) return add(name, alias, ['GAP']);
    out.push({ name, type: 'FLOAT', value: px(rem * base), scopes: ['GAP'], code: cssVar(name), tier: 'semantic' });
  };

  known.set(WHITE.name, WHITE);
  add('surface/0', 'white', COLOR_SCOPES);
  for (const s of STEPS) add(`surface/${s}`, `${surface}/${s}`, COLOR_SCOPES);
  for (const s of STEPS) add(`primary/${s}`, `${primary}/${s}`, COLOR_SCOPES);

  add('primary/color', 'primary/500', COLOR_SCOPES);
  add('primary/contrast/color', 'surface/0', TEXT);
  add('primary/hover/color', 'primary/600', COLOR_SCOPES);
  add('primary/active/color', 'primary/700', COLOR_SCOPES);
  add('text/color', 'surface/700', TEXT);
  add('text/hover/color', 'surface/800', TEXT);
  add('text/muted/color', 'surface/500', TEXT);
  add('content/background', 'surface/0', SURFACE);
  add('content/hover/background', 'surface/100', SURFACE);
  add('content/border/color', 'surface/200', BORDER);
  add('content/border/radius', 'border/radius/md', ['CORNER_RADIUS']);
  add('highlight/background', 'primary/50', SURFACE);
  add('highlight/color', 'primary/700', TEXT);

  add('form/field/background', 'surface/0', SURFACE);
  add('form/field/disabled/background', 'surface/200', SURFACE);
  add('form/field/border/color', 'surface/300', BORDER);
  add('form/field/hover/border/color', 'surface/400', BORDER);
  add('form/field/focus/border/color', 'primary/color', BORDER);
  add('form/field/invalid/border/color', 'red/400', BORDER);
  add('form/field/color', 'surface/700', TEXT);
  add('form/field/disabled/color', 'surface/500', TEXT);
  add('form/field/placeholder/color', 'surface/500', TEXT);
  add('form/field/icon/color', 'surface/400', ['SHAPE_FILL', 'STROKE_COLOR']);
  add('form/field/border/radius', 'border/radius/md', ['CORNER_RADIUS']);
  add('overlay/modal/background', 'surface/0', SURFACE);
  add('overlay/modal/border/color', 'surface/200', BORDER);
  add('overlay/modal/border/radius', 'border/radius/xl', ['CORNER_RADIUS']);

  // PrimeNG 22: Aura is sized for a 16px root, Aura-compat for a 14px one.
  const compat = base <= 14;
  size('form/field/padding/x', compat ? 0.75 : 0.625);
  size('form/field/padding/y', compat ? 0.5 : 0.375);
  size('form/field/sm/padding/x', compat ? 0.625 : 0.5);
  size('form/field/sm/padding/y', compat ? 0.375 : 0.25);
  size('form/field/lg/padding/x', compat ? 0.875 : 0.75);
  size('form/field/lg/padding/y', compat ? 0.625 : 0.5);
  size('overlay/popover/padding', compat ? 0.75 : 0.625);
  size('overlay/modal/padding', compat ? 1.25 : 1.125);
  return out;
}
