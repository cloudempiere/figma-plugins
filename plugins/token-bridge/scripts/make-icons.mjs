// Builds src/core/icon-data.ts from the installed Lucide package of the shop repo and the icon mapping.
// Usage: node scripts/make-icons.mjs <path to clde-nx-monorepo>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const repo = resolve(process.argv[2] ?? '../../../clde-nx-monorepo');
const lucide = await import(`${repo}/node_modules/lucide/dist/esm/lucide.mjs`).catch(() => import(`${repo}/node_modules/lucide/dist/esm/lucide.js`));
const registry = readFileSync(`${repo}/libs/shared/ui/lucide-icon/src/lib/lucide-icon/lucide-icon-registry.ts`, 'utf8');
const map = JSON.parse(readFileSync('../../data/icons.json', 'utf8'));
const svg = node => node.map(([t, a]) => `<${t} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
const inShop = new Set([...registry.matchAll(/export const \w+: LucideIconData = \{\s*name: '([^']+)'/g)].map(m => m[1]));
const icons = new Map(map.rows.map(r => [r.name, { name: r.name, code: r.lucide, inCode: inShop.has(r.name), svg: r.svg }]));
for (const [, code, name] of registry.matchAll(/export const (\w+): LucideIconData = \{\s*name: '([^']+)'/g))
  if (!icons.has(name)) icons.set(name, { name, code, inCode: true, svg: svg(lucide[code]) });
const from = Object.fromEntries(map.rows.flatMap(r => r.mdb.map(m => [m.toLowerCase(), r.name])));
const brands = Object.fromEntries(map.brand.map(b => [b.mdb.toLowerCase(), b.code]));
writeFileSync('src/core/icon-data.ts', `// Made by scripts/make-icons.mjs. Icons: Lucide, ISC License, https://lucide.dev/license
export interface LucideIcon { name: string; /** Name of the constant in the shop code. */ code: string; inCode: boolean; svg: string }
export const LUCIDE: LucideIcon[] = [
${[...icons.values()].sort((a, b) => a.name.localeCompare(b.name)).map(i => '  ' + JSON.stringify(i) + ',').join('\n')}
];
/** MDB icon name, lower case, to Lucide name. */
export const FROM_MDB: Record<string, string> = ${JSON.stringify(from, null, 2)};
/** MDB logos the shop code has in its own logo component. */
export const LOGOS: Record<string, string> = ${JSON.stringify(brands)};
`);
console.log(icons.size, 'icons,', Object.keys(from).length, 'matches');
