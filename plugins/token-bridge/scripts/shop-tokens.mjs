// Reads one app's PrimeNG theme and returns every resolved token, light and dark. Read-only on the shop repo.
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
export async function shopTokens(path = '../../../clde-nx-monorepo', name = 'DemoShopPreset', components = ['button', 'inputtext', 'card', 'message', 'tag', 'select', 'dialog', 'floatlabel', 'skeleton', 'toast']) {
  const repo = resolve(path);
  const out = join(mkdtempSync(join(tmpdir(), 'preset-')), 'preset.mjs');
  await build({ entryPoints: [`${repo}/libs/shared/ui/theme/src/primeng-preset.ts`], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
  const preset = (await import(out))[name];
  if (!preset) throw new Error(`No theme called ${name}`);
  const { Theme } = await import(`${repo}/node_modules/@primeuix/styled/dist/index.mjs`);
  Theme.setTheme({ preset, options: { prefix: 'p', darkModeSelector: '.app-dark', cssLayer: false } });
  const c = Theme.getCommon('button', {});
  const css = [c.primitive, c.semantic, c.global, ...components.map(n => Theme.getComponent(n, {}))].map(x => x?.css ?? '').join('\n');
  const light = new Map(), dark = new Map();
  for (const [, sel, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    for (const [, k, v] of body.matchAll(/--p-([\w-]+)\s*:\s*([^;]+)/g)) (/app-dark/.test(sel) ? dark : light).set(k, v.trim());
  const half = (v, i) => {
    if (!v.startsWith('light-dark(')) return v;
    let d = 0;
    for (let n = 11; n < v.length; n++) { if (v[n] === '(') d++; else if (v[n] === ')') d--; else if (v[n] === ',' && !d) return (i ? v.slice(n + 1, -1) : v.slice(11, n)).trim(); }
    return v;
  };
  const get = (k, isDark, depth = 0) => {
    const raw = (isDark && dark.get(k)) || light.get(k);
    if (raw === undefined || depth > 12) throw new Error(`--p-${k} is missing`);
    return half(raw, isDark).replace(/var\(--p-([\w-]+)\)/g, (_, n) => get(n, isDark, depth + 1));
  };
  const ref = k => /^var\(--p-([\w-]+)\)$/.exec(half(light.get(k) ?? '', false))?.[1];
  return { names: [...light.keys()], light: k => get(k, false), dark: k => get(k, true), ref };
}
