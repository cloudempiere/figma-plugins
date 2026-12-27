/** Suggests the base font size (16 or 14) from the sizes a design uses. */

import { FONT_SIZES, SPACING_STEPS } from './standard';
import type { Usage } from './types';

/** What speaks for each base size. `suggested` is null when neither wins clearly. */
export interface BaseEvidence {
  fit: { base: number; percent: number }[];
  bodySize: number | null;
  bodyLayers: number;
  suggested: number | null;
  message: string;
}

/**
 * Compares how many sizes land on the Tailwind scale at 16 and at 14. Body text size alone does not
 * decide it: PrimeNG 22 uses 14px body text on a 16px base.
 */
export function baseEvidence(usages: Usage[]): BaseEvidence {
  const sizes = usages.filter(u => typeof u.value === 'number' && ['padding', 'gap', 'font-size'].includes(u.kind));
  const fonts = Object.values(FONT_SIZES), spaces = SPACING_STEPS.map(s => s / 4);
  const known = new Map<string, boolean>();
  const fits = (base: number, u: Usage) => {
    const key = `${base}|${u.kind === 'font-size'}|${u.value}`;
    let ok = known.get(key);
    if (ok === undefined) known.set(key, (ok = (u.kind === 'font-size' ? fonts : spaces).some(s => Math.abs(s * base - (u.value as number)) < 0.01)));
    return ok;
  };
  const fit = [16, 14].map(base => ({
    base,
    percent: sizes.length ? Math.round((100 * sizes.filter(u => fits(base, u)).length) / sizes.length) : 0,
  }));

  const layers = new Map<number, Set<string>>();
  for (const u of usages)
    if (u.kind === 'font-size' && (u.value as number) >= 12 && (u.value as number) <= 18)
      layers.set(u.value as number, (layers.get(u.value as number) ?? new Set()).add(u.nodeId));
  const body = [...layers].sort((a, b) => b[1].size - a[1].size)[0];

  const enough = sizes.length >= 10;
  const gap = fit[0].percent - fit[1].percent;
  const suggested = enough && Math.abs(gap) >= 10 ? (gap > 0 ? 16 : 14) : null;
  const parts: string[] = [];
  if (sizes.length) parts.push(`At base 16, ${fit[0].percent}% of sizes fit the Tailwind scale; at 14, ${fit[1].percent}%.`);
  if (body) parts.push(`Most common body text: ${body[0]}px (${body[1].size} layers).`);
  parts.push(
    suggested ? `Suggested base: ${suggested}.`
      : !enough ? 'Too few sizes to suggest a base; 16 is the standard.'
        : 'No clear winner; 16 is the standard.');
  return { fit, bodySize: body?.[0] ?? null, bodyLayers: body?.[1].size ?? 0, suggested, message: parts.join(' ') };
}
