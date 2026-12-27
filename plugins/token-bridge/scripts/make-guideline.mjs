// Puts the current PrimeNG tokens of each shop app into the guideline page. Usage: node scripts/make-guideline.mjs <path to clde-nx-monorepo>
import { readFileSync, writeFileSync } from 'node:fs';
import { shopTokens } from './shop-tokens.mjs';
const repo = process.argv[2] ?? '../../../clde-nx-monorepo';
const page = '../../docs/public/guideline-live.html';
const APPS = [
  { id: 'demoshop', name: 'Demoshop', preset: 'DemoShopPreset', root: 16, dark: true, font: 'Poppins' },
  { id: 'aquaseedshop', name: 'AquaSeed', preset: 'AquaSeedPreset', root: 14, dark: false, font: 'Poppins' },
  { id: 'tripsyshop', name: 'TripsyShop', preset: 'TripsyShopPreset', root: 16, dark: true, font: 'Futura LT Pro' },
];
// tailwind-base.css points this step at a lighter one in dark mode.
const DARK = { 'primary-700': 'primary-300' };
const html = readFileSync(page, 'utf8');
// Every token the page names, as --p-x in CSS or p-x in a data list.
const used = [...new Set([...html.matchAll(/(?:var\(--p-|'p-)([a-z][a-z0-9-]*[a-z0-9])(?=[)'])/g)].map(m => m[1]))].sort();
const data = [];
for (const a of APPS) {
  const t = await shopTokens(repo, a.preset);
  const read = f => Object.fromEntries(used.map(k => [k, f(k)]));
  data.push({ ...a, light: read(t.light), ...(a.dark ? { night: read(k => t.dark(DARK[k] ?? k)) } : {}) });
}
const re = /(<script type="application\/json" id="tokens">)[\s\S]*?(<\/script>)/;
if (!re.test(html)) throw new Error('No place for the tokens in the page');
writeFileSync(page, html.replace(re, (_, a, b) => `${a}${JSON.stringify(data)}${b}`));
console.log(`${used.length} tokens for ${data.length} apps`);

// The same rules as a text file, for Claude and for reviews in the code. Do not edit that file by hand.
const list = name => new Function(`return ${new RegExp(`const ${name}=(\\[[\\s\\S]*?\\]);\\n`).exec(html)[1]}`)();
const cellOf = s => s.replace(/\|/g, '\\|');
const status = { open: '**open**' };
const md = `# Shop design guideline

<!-- Made by scripts/make-guideline.mjs from docs/public/guideline-live.html. Change that page, not this file. -->
The rules of the [guideline](./) as a list.

- Rules and token names are shared by all shops. Each app's theme sets its own values.
- Values: \`libs/shared/ui/theme/src/primeng-preset.ts\` in the Nx repo. Never copy a value into a template.
- Only \`agreed\` rules may block a change. The shop does not follow them everywhere yet, so they count for new and changed views. All others give a comment at most. \`in theme\` means the code already works this way.
- A review finding names the rule, for example "breaks COLOR-2".

| App | Theme | text-base | Dark mode |
|---|---|---|---|
${APPS.map(a => `| ${a.name} | \`${a.preset}\` | ${a.root} px | ${a.dark ? 'yes' : 'no'} |`).join('\n')}

| ID | Rule | In code | Status |
|---|---|---|---|
${[...list('D').map(([a, b, c]) => [a, b, c, 'agreed']), ...list('R')].map(([a, b, c, d]) => `| ${a} | ${cellOf(b)} | ${cellOf(c)} | ${status[d] ?? d} |`).join('\n')}

## Agreed, but not everywhere in the shop yet

| ID | In the shop on 26 December 2026 |
|---|---|
${list('D').map(([id, , , today]) => `| ${id} | ${cellOf(today)} |`).join('\n')}
`;
writeFileSync('../../docs/guideline/rules.md', md);
console.log(`${list('D').length} agreed rules, ${list('R').length} others`);
