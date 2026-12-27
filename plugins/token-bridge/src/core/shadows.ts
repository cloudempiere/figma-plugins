/** One shadow layer, in px and 0–1 colors. */
export interface ShadowLayer { inner: boolean; x: number; y: number; blur: number; spread: number; r: number; g: number; b: number; a: number }

const L = (y: number, blur: number, spread: number, a: number): ShadowLayer => ({ inner: false, x: 0, y, blur, spread, r: 0, g: 0, b: 0, a });
/** The Tailwind shadows the shop code uses. PrimeNG's own parts use the same values. */
export const SHADOWS: { name: string; layers: ShadowLayer[] }[] = [
  { name: 'xs', layers: [L(1, 2, 0, 0.05)] },
  { name: 'sm', layers: [L(1, 3, 0, 0.1), L(1, 2, -1, 0.1)] },
  { name: 'md', layers: [L(4, 6, -1, 0.1), L(2, 4, -2, 0.1)] },
  { name: 'lg', layers: [L(10, 15, -3, 0.1), L(4, 6, -4, 0.1)] },
  { name: 'xl', layers: [L(20, 25, -5, 0.1), L(8, 10, -6, 0.1)] },
  { name: '2xl', layers: [L(25, 50, -12, 0.25)] },
];
/** The choice to remove a shadow. */
export const NO_SHADOW = 'none';
/** The shop shadow with this name. */
export const shadowNamed = (name: string) => SHADOWS.find(s => s.name === name);
/** The name of its style in Figma. */
export const styleName = (name: string) => `shadow/${name}`;

const n = (v: number) => Math.round(v * 100) / 100 || 0;
/** As CSS. Built from numbers only, and in a fixed order, so equal shadows give equal text. */
export const shadowCss = (layers: ShadowLayer[]): string => layers
  .map(s => `${s.inner ? 'inset ' : ''}${n(s.x)}px ${n(s.y)}px ${n(s.blur)}px ${n(s.spread)}px rgba(${[s.r, s.g, s.b].map(c => Math.round(c * 255)).join()},${n(s.a)})`)
  .sort().join(', ');

const strength = (layers: ShadowLayer[]) => layers.reduce((m, s) => ({
  blur: Math.max(m.blur, s.blur), y: Math.max(m.y, Math.abs(s.y)), a: 1 - (1 - m.a) * (1 - s.a),
}), { blur: 0, y: 0, a: 0 });

/** The shop shadow for this one. `names` are the layers that use it: cards in the shop have none. */
export function matchShadow(layers: ShadowLayer[], names: string[] = []): { to: string | null; exact: boolean; note: string } {
  const css = shadowCss(layers);
  const same = SHADOWS.find(s => shadowCss(s.layers) === css);
  if (same) return { to: same.name, exact: true, note: 'Same look' };
  if (layers.some(s => s.inner)) return { to: null, exact: false, note: 'Inner shadow; the shop has none' };
  if (layers.some(s => Math.max(s.r, s.g, s.b) - Math.min(s.r, s.g, s.b) > 0.25)) return { to: null, exact: false, note: 'Colored shadow; choose one or leave it' };
  if (names.length && names.filter(x => /\bcards?\b/i.test(x)).length * 2 > names.length) return { to: NO_SHADOW, exact: false, note: 'Cards in the shop have no shadow' };
  const own = strength(layers);
  const far = (s: ShadowLayer[]) => {
    const o = strength(s);
    return Math.abs(Math.log((own.blur + 1) / (o.blur + 1))) + Math.abs(Math.log((own.y + 1) / (o.y + 1))) / 2 + Math.abs(own.a - o.a);
  };
  return { to: [...SHADOWS].sort((a, b) => far(a.layers) - far(b.layers))[0].name, exact: false, note: 'Closest one; changes the look a little' };
}
