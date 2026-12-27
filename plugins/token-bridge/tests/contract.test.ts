import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { colorDistance, fromHex, NOTICEABLE } from '../src/core/color';
import { isCodeName } from '../src/core/names';
import { retired } from '../src/core/status';
import { seenPaint } from '../src/plugin/scan';

/** The examples both plugins agreed on. */
const rules: {
  old: { name: string; page: string; section?: string; old: boolean }[];
  sameColor: { a: string; b: string; close: boolean }[];
  codeName: { name: string; ok: boolean }[];
  seenPaint: { paint: { visible?: boolean; opacity?: number }; seen: boolean }[];
} = JSON.parse(readFileSync('../../data/contract/rules.json', 'utf8'));

it.each(rules.old)('old component: $name on $page', ({ name, page, section, old }) => {
  const home = { name: page, type: 'PAGE', parent: null };
  expect(!!retired({ name, type: 'COMPONENT', parent: section ? { name: section, type: 'SECTION', parent: home } : home })).toBe(old);
});
it.each(rules.sameColor)('almost the same color: $a and $b', ({ a, b, close }) => {
  expect(colorDistance(fromHex(a), fromHex(b)) <= NOTICEABLE).toBe(close);
});
it.each(rules.codeName)('name for code: $name', ({ name, ok }) => { expect(isCodeName(name)).toBe(ok); });
it.each(rules.seenPaint)('visible color: $paint', ({ paint, seen }) => { expect(seenPaint(paint)).toBe(seen); });
