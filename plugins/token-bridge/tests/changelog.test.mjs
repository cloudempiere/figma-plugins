import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseChangelog } from '../scripts/changelog.mjs';

it('reads versions, dates and wrapped lines', () => {
  expect(parseChangelog('# Changelog\n\nIntro.\n\n## 1.2.0 (2026-01-02)\n- New **tab**: does\n  `this`.\n- Two\n\n## 1.1.0\n- Old')).toEqual([
    { version: '1.2.0', date: '2026-01-02', items: ['New tab: does this.', 'Two'] }, { version: '1.1.0', date: '', items: ['Old'] },
  ]);
});
it('has a valid changelog: current version first, newest to oldest, nothing empty', () => {
  const all = parseChangelog(readFileSync('CHANGELOG.md', 'utf8'));
  const n = all.map(r => r.version.split('.').reduce((s, x) => s * 1000 + Number(x), 0));
  expect(all[0].version).toBe(JSON.parse(readFileSync('package.json', 'utf8')).version);
  expect(n).toEqual([...new Set(n)].sort((a, b) => b - a));
  expect(all.every(r => r.items.length && /^\d{4}-\d\d-\d\d$/.test(r.date))).toBe(true);
});
