import { expect, it } from 'vitest';
import { findCandidates } from '../src/core/candidates';

// Runs on its own and without coverage, which makes code about twice as slow.
it('stays quick with 1,500 components', () => {
  const list = Array.from({ length: 1500 }, (_, i) => ({
    id: `${i}`, variants: 6, uses: i, codes: Array.from({ length: 6 }, (_, k) => {
      const parts = Array.from({ length: 30 }, (_, p) => `p${(i + p) % 90}`);
      return { build: `b${i}-${k}`, full: `f${i % 700}-${k}`, layers: 30, parts, blocks: [`b${i % 40}`, `c${i % 100}`] };
    }),
  }));
  const start = Date.now();
  expect(findCandidates(list).length).toBeGreaterThan(700);
  expect(Date.now() - start).toBeLessThan(5000);
});
