// Builds src/core/part-data.ts from the reviewed mapping. Usage: node scripts/make-parts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync('docs/figma/data/rows.json', 'utf8'));
// The Nx repo and the shared guide give different answers for these.
const conflicts = { dropdown: 'Two rules: p-menu for menus, p-select for form fields', 'collapse basic': 'Two rules: p-panel in Nx, p-accordion in the shared guide' };
const parts = {};
for (const r of rows) for (const [name] of r.a) {
  const key = name.trim().toLowerCase();
  parts[key] = { name, rule: r.b, use: r.c, shop: r.nx, ...(conflicts[key] ? { warn: conflicts[key] } : {}) };
}
writeFileSync('src/core/part-data.ts', `// Made by scripts/make-parts.mjs from docs/figma/data/rows.json.
export interface Part {
  name: string;
  /** MDB name in the Nx mapping rules. Empty when the match is only a suggestion. */
  rule: string;
  use: string;
  /** Component found in the shop code, if any. */
  shop: string;
  warn?: string;
}
/** MDB component name in Figma, lower case, to its match. */
export const PARTS: Record<string, Part> = ${JSON.stringify(parts, null, 1)};
`);
console.log(Object.keys(parts).length, 'names,', Object.values(parts).filter(p => p.rule).length, 'with a rule,', Object.values(parts).filter(p => p.warn).length, 'with a conflict');
