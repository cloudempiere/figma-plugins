// Compares what the plugin knows with our mapping and the shop code. Reads only.
// Usage: npm run check:shop -- <path to clde-nx-monorepo>
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const repo = resolve(process.argv[2] ?? '../../../clde-nx-monorepo');
const dir = mkdtempSync(join(tmpdir(), 'check-'));
const load = async name => { const out = join(dir, `${name}.mjs`); await build({ entryPoints: [`src/core/${name}.ts`], bundle: true, format: 'esm', outfile: out, logLevel: 'error' }); return import(out); };
const [{ PARTS }, { FROM_MDB, LOGOS, LUCIDE }, { SHADOWS, shadowCss }] = await Promise.all(['part-data', 'icon-data', 'shadows'].map(load));
const json = f => JSON.parse(readFileSync(`../../data/${f}`, 'utf8'));
let bad = 0;
const report = (what, total, wrong) => { if (wrong.length) bad++; console.log(`${wrong.length ? 'CHECK' : 'OK   '} ${what}: ${total - wrong.length} of ${total}${wrong.length ? `\n      ${wrong.join('\n      ')}` : ''}`); };
const files = (pattern, ...paths) => { try { return execFileSync('git', ['-C', repo, 'grep', '-hoP', pattern, '--', ...paths], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(Boolean); } catch { return []; } };

const rows = json('rows.json').flatMap(r => r.a.map(([name]) => ({ name, r })));
report('MDB map is the same as our mapping', rows.length, rows.filter(({ name, r }) => { const p = PARTS[name.trim().toLowerCase()]; return !p || p.use !== r.c || p.rule !== r.b || p.shop !== r.nx; }).map(x => x.name));

const selectors = new Set(files(`(?<=selector: ['"\`])[^'"\`]+`, '*.ts').flatMap(s => s.split(',').map(x => x.trim().replace(/^\[|\]$/g, ''))));
const shop = [...new Set(Object.values(PARTS).flatMap(p => `${p.shop}, ${p.use}`.split(/[,+]/).map(s => s.trim()).filter(s => /^(sl|ec|cms|ops)-/.test(s))))];
report('Shop components in the map exist in the shop code', shop.length, shop.filter(s => !selectors.has(s)));

const prime = execFileSync('bash', ['-c', `grep -rhoE 'selector: "[^"]+"' ${JSON.stringify(repo)}/node_modules/primeng/fesm2022 | sort -u`], { encoding: 'utf8', maxBuffer: 1e8 });
const primeNames = new Set([...prime.matchAll(/[\w-]+/g)].map(m => m[0]));
const used = [...new Set(Object.values(PARTS).flatMap(p => p.use.match(/\bp-[a-z]+|\bp[A-Z]\w+/g) ?? []))];
report('PrimeNG parts in the map exist in the installed PrimeNG', used.length, used.filter(u => !primeNames.has(u)));

const icons = json('icons.json');
const pairs = icons.rows.flatMap(r => r.mdb.map(m => [m, r.name]));
report('Icon matches are the same as our mapping', pairs.length, pairs.filter(([m, to]) => FROM_MDB[m.toLowerCase()] !== to).map(x => x.join(' → ')));
report('Logos are the same as our mapping', icons.brand.length, icons.brand.filter(b => LOGOS[b.mdb.toLowerCase()] !== b.code).map(b => b.mdb));
const registry = new Set([...readFileSync(`${repo}/libs/shared/ui/lucide-icon/src/lib/lucide-icon/lucide-icon-registry.ts`, 'utf8').matchAll(/export const \w+: LucideIconData = \{\s*name: '([^']+)'/g)].map(m => m[1]));
report('"In the shop code" is right for every icon', LUCIDE.length, LUCIDE.filter(i => i.inCode !== registry.has(i.name)).map(i => i.name));

const theme = readFileSync(`${repo}/node_modules/tailwindcss/theme.css`, 'utf8');
report('Shadows are the same as in the shop', SHADOWS.length, SHADOWS.filter(s => {
  const css = new RegExp(`^\\s*--shadow-${s.name}: ([^;]+);`, 'm').exec(theme)?.[1] ?? '';
  const layers = [...css.matchAll(/(-?[\d.]+)(?:px)? (-?[\d.]+)px (-?[\d.]+)px(?: (-?[\d.]+)(?:px)?)? rgb\(0 0 0 \/ ([\d.]+)\)/g)].map(m => ({ inner: false, x: +m[1], y: +m[2], blur: +m[3], spread: +(m[4] ?? 0), r: 0, g: 0, b: 0, a: +m[5] }));
  return !layers.length || shadowCss(layers) !== shadowCss(s.layers);
}).map(s => s.name));

const before = readFileSync('src/core/button-data.ts', 'utf8');
const keep = join(dir, 'button-data.ts');
copyFileSync('src/core/button-data.ts', keep);
let now = '';
try { execFileSync('node', ['scripts/make-button.mjs', repo]); now = readFileSync('src/core/button-data.ts', 'utf8'); } finally { writeFileSync('src/core/button-data.ts', readFileSync(keep)); }
const lines = t => t.split('\n').filter(l => l.startsWith('  "'));
const fresh = new Set(lines(now));
report('Button values are the same as the shop theme', lines(before).length, lines(before).filter(l => !fresh.has(l)));
report('Button is mapped to p-button', 1, PARTS.button?.use === 'p-button' ? [] : [String(PARTS.button?.use)]);
process.exit(bad ? 1 : 0);
