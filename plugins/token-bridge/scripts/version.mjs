// Stops when the plugin changed but its version did not. With --save, remembers what this version contains.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const FILE = '.version.json';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const files = [...readdirSync('src', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`).sort(), 'manifest.json', 'build.mjs'];
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(f));
const content = hash.digest('hex');
if (process.argv.includes('--save')) writeFileSync(FILE, JSON.stringify({ version, content }) + '\n');
else {
  const last = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null;
  const stop = text => { console.error(text); process.exit(1); };
  if (last && last.version === version && last.content !== content) stop(`The plugin changed but is still ${version}. Run: npm version patch --no-git-tag-version`);
  if (!readFileSync('CHANGELOG.md', 'utf8').includes(`## ${version} `)) stop(`CHANGELOG.md has no entry for ${version}`);
}
