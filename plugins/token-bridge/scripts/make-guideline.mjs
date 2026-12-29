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
const components = list('C'), rules = list('G');
const NEXT = { ok: 'Fits', change: '**Change the shop**', decide: '**Decide**', check: 'Check Figma first' };
const md = `# Shop design guideline

<!-- Made by scripts/make-guideline.mjs from docs/public/guideline-live.html. Change that page, not this file. -->
The [guideline](./) as text: first each component with its real names, then the rules for every component.

- Token names are shared by all shops. Each app's theme sets its own values, in \`libs/shared/ui/theme/src/primeng-preset.ts\` of the Nx repo. Never copy a value into a template.
- Only what is agreed may block a change. The shop does not follow it everywhere yet, so it counts for new and changed views. All else gives a comment at most.
- **Figma is the master.** Where the designer's answer and Figma differ, the value in Figma counts.
- "Check Figma first" means nobody has read that value in Figma yet. Do not change the shop before that. **Decide** means an open question.
- The values in Figma and in the shop are those of Demoshop, read on 27 December 2026. The lines from the designer's later answers were updated on 29 December 2026.
- A review finding names the component and the detail, for example "Product card, main price: semibold".

| App | Theme | text-base | Dark mode |
|---|---|---|---|
${APPS.map(a => `| ${a.name} | \`${a.preset}\` | ${a.root} px | ${a.dark ? 'yes' : 'no'} |`).join('\n')}

## Components
${components.map(([name, figma, , nx, file, lines]) => `
### ${name}

- Figma: ${figma || 'not matched yet'}
- Code: \`${nx}\`
- File: \`${file}\`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
${lines.map(([d, a, f, s, st, todo]) => `| ${[d, f, a, s, NEXT[st] + (todo ? `: ${todo}` : '')].map(cellOf).join(' | ')} |`).join('\n')}
`).join('')}
## Rules for every component

| About | Rule | In code | Status |
|---|---|---|---|
${rules.map(([a, b, c, d]) => `| ${a} | ${cellOf(b)} | ${cellOf(c)} | ${d === 'open' ? '**open**' : d} |`).join('\n')}
`;
writeFileSync('../../docs/guideline/rules.md', md);
console.log(`${components.length} components, ${rules.length} rules`);
