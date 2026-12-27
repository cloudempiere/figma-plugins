import { build, context } from 'esbuild';
import { parseChangelog } from './scripts/changelog.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const changelog = async () => parseChangelog(await readFile('CHANGELOG.md', 'utf8'));
const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const releases = await changelog();
if (releases[0]?.version !== version) throw new Error(`CHANGELOG.md starts with ${releases[0]?.version}, but the plugin is ${version}`);
await mkdir('dist', { recursive: true });

const inlineUi = {
  name: 'inline-ui',
  setup(b) {
    b.onEnd(async r => {
      if (r.errors.length) return;
      const [html, css] = await Promise.all([readFile('src/ui/index.html', 'utf8'), readFile('src/ui/ui.css', 'utf8')]);
      const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
      await writeFile('dist/ui.html', html.replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
    });
  },
};
const main = { entryPoints: ['src/plugin/main.ts'], bundle: true, outfile: 'dist/main.js', target: 'es2017', format: 'iife', define: { VERSION: JSON.stringify(version) } };
const ui = { entryPoints: ['src/ui/ui.ts'], bundle: true, write: false, target: 'es2020', format: 'iife', minify: true, define: { RELEASES: JSON.stringify(releases) }, plugins: [inlineUi] };

if (process.argv.includes('--watch')) for (const o of [main, ui]) await (await context(o)).watch();
else await Promise.all([build(main), build(ui)]);
