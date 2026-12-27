// Builds src/core/button-data.ts from the shop's PrimeNG theme. Usage: node scripts/make-button.mjs <path to clde-nx-monorepo>
import { build } from 'esbuild';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const repo = resolve(process.argv[2] ?? '../../../clde-nx-monorepo');
const out = join(mkdtempSync(join(tmpdir(), 'preset-')), 'preset.mjs');
await build({ entryPoints: [`${repo}/libs/shared/ui/theme/src/primeng-preset.ts`], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { DemoShopPreset } = await import(out);
const { Theme } = await import(`${repo}/node_modules/@primeuix/styled/dist/index.mjs`);
Theme.setTheme({ preset: DemoShopPreset, options: { prefix: 'p', darkModeSelector: '.dark', cssLayer: false } });
const common = Theme.getCommon('button', {});
const css = [common.primitive, common.semantic, common.global, Theme.getComponent('button', {})].map(x => x?.css ?? '').join('\n');
const vars = new Map();
for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (/\.dark/.test(selector)) continue;
  for (const [, k, v] of body.matchAll(/--p-([\w-]+)\s*:\s*([^;]+)/g)) vars.set(k, v.trim());
}
/** The light half of light-dark(a, b). */
const light = v => {
  if (!v.startsWith('light-dark(')) return v;
  let depth = 0;
  for (let i = 11; i < v.length; i++) { if (v[i] === '(') depth++; else if (v[i] === ')') depth--; else if (v[i] === ',' && !depth) return v.slice(11, i).trim(); }
  return v;
};
const refOf = v => /^var\(--p-([\w-]+)\)$/.exec(light(v))?.[1];
const resolveVar = (k, depth = 0) => {
  if (!vars.has(k) || depth > 12) throw new Error(`--p-${k} is missing`);
  const ref = refOf(vars.get(k));
  return ref ? resolveVar(ref, depth + 1) : light(vars.get(k));
};
const value = v => {
  if (v === 'transparent') return null;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return (v.length === 4 ? '#' + [...v.slice(1)].map(c => c + c).join('') : v).toLowerCase();
  const n = /^(-?[\d.]+)(rem|px)?$/.exec(v);
  if (n) return Number(n[1]) * (n[2] === 'rem' ? 16 : 1);
  throw new Error(`Cannot use the value ${v}`);
};
const tokens = {};
const add = (name, kind) => {
  const key = name.replaceAll('/', '-');
  const ref = refOf(vars.get(key) ?? '');
  tokens[name] = { kind, value: value(resolveVar(key)), ...(ref ? { ref } : {}) };
};
export const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'help', 'danger', 'contrast'];
for (const s of SEVERITIES) {
  for (const st of ['', 'hover/', 'active/']) { add(`button/${s}/${st}background`, 'fill'); add(`button/${s}/${st}border/color`, 'stroke'); add(`button/${s}/${st}color`, 'text'); }
  add(`button/${s}/focus/ring/color`, 'stroke');
  for (const v of ['outlined', 'text']) for (const st of ['hover', 'active']) add(`button/${v}/${s}/${st}/background`, 'fill');
  add(`button/outlined/${s}/border/color`, 'stroke');
  for (const v of ['outlined', 'text']) add(`button/${v}/${s}/color`, 'text');
}
for (const z of ['', 'sm/', 'lg/']) { add(`button/${z}padding/x`, 'space'); add(`button/${z}padding/y`, 'space'); add(`button/${z}font/size`, 'size'); }
add('button/gap', 'space'); add('button/border/radius', 'radius');
const plain = k => value(resolveVar(k));
writeFileSync('src/core/button-data.ts', `// Made by scripts/make-button.mjs from DemoShopPreset, light mode.
export interface ButtonToken { kind: 'fill' | 'stroke' | 'text' | 'space' | 'size' | 'radius'; /** Hex color, px, or null for transparent. */ value: string | number | null; /** PrimeNG token it points at, with dashes. */ ref?: string }
export const BUTTON: Record<string, ButtonToken> = {
${Object.entries(tokens).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
};
export const BUTTON_FIXED = ${JSON.stringify({ weight: plain('button-label-font-weight'), disabledOpacity: plain('disabled-opacity'), ringWidth: plain('button-focus-ring-width'), ringOffset: plain('button-focus-ring-offset') })};
`);
console.log(Object.keys(tokens).length, 'tokens');
