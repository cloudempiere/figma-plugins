/** Colors: reading and writing hex, comparing, and showing a value to a person. */

import type { Kind, Rgba, Value } from './types';

/** Tells a color from a number or a text. */
export const isColor = (v: Value): v is Rgba => typeof v === 'object';

/** Reads `#rrggbb`. Always fully opaque. */
export function fromHex(hex: string): Rgba {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
}

const byte = (x: number) => Math.round(x * 255);

/** Writes `#rrggbb`. Transparency is left out. */
export function toHex(c: Rgba): string {
  return '#' + [c.r, c.g, c.b].map(x => byte(x).toString(16).padStart(2, '0')).join('');
}

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** The color in OKLab, where equal steps look equally large to the eye. */
export function oklab(c: Rgba): [number, number, number] {
  const r = linear(c.r), g = linear(c.g), b = linear(c.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** From here people start to see a difference side by side. A rule shared with File Audit, see data/contract/rules.json. */
export const NOTICEABLE = 2;

/** Perceived difference, see NOTICEABLE. */
export function colorDistance(a: Rgba, b: Rgba): number {
  const x = oklab(a), y = oklab(b);
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** Radii this large all render as a pill. */
export const PILL = 500;

/** True when nobody would see a difference. Two very large corner radii are the same pill. */
export function sameValue(kind: Kind | undefined, a: Value, b: Value): boolean {
  if (isColor(a) && isColor(b)) return toHex(a) === toHex(b) && Math.abs(a.a - b.a) < 0.005;
  if (typeof a === 'number' && typeof b === 'number')
    return Math.abs(a - b) < 0.01 || (kind === 'radius' && a >= PILL && b >= PILL);
  return a === b;
}

const round = (n: number) => String(Math.round(n * 100) / 100);

/** The value as a person reads it, such as `#FF0000 50%` or `16px`. */
export function showValue(kind: Kind | undefined, v: Value): string {
  if (isColor(v)) return toHex(v).toUpperCase() + (v.a < 0.995 ? ` ${Math.round(v.a * 100)}%` : '');
  if (typeof v === 'number') return kind === 'font-weight' ? String(v) : `${round(v)}px`;
  return v;
}
