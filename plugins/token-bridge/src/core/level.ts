import type { Snap } from './compare';

export type Level = 'atom' | 'molecule' | 'organism';
const ICON = 32;
const plain = (s: Snap): boolean => s.type !== 'TEXT' && !s.part && s.kids.every(plain);
/** An icon does not make a button a molecule. */
const isIcon = (s: Snap) => Math.max(s.width, s.height) <= ICON && s.kids.every(plain);
const depth = (s: Snap): number => Math.max(0, ...s.kids.map(k => (k.part && !isIcon(k) ? 1 : 0) + depth(k)));

/** Atomic design, read from the content: no component inside, components inside, or components that contain components. */
export const levelOf = (variants: Snap[]): Level => (['atom', 'molecule', 'organism'] as const)[Math.min(2, Math.max(0, ...variants.map(depth)))];
