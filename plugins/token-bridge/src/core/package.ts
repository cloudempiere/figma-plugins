/** The steps that prepare the kit's button for the shop, as data: which colors, which font, which sizes, in which order. */

import { showValue } from './color';
import type { Value } from './types';

/** One size next to the normal one. `token` is the start of its variable names. */
export interface PackageSize { title: string; name: string; token: string }
export interface Package { base: string; font: string; colors: string[]; sizes: PackageSize[] }

/** The values are not here: they come from the variables of the Figma file, which is the master. */
export const BUTTON_PACKAGE: Package = {
  base: 'button primeng',
  // The font of the shop. The kit's button follows the font of the kit.
  font: 'font/family/sans',
  // The kit library and the file have variables with these names. The button must use those of the file.
  colors: [
    'button/primary/background', 'button/primary/border/color',
    'button/primary/hover/background', 'button/primary/hover/border/color',
    'button/primary/active/background', 'button/primary/active/border/color',
    'button/outlined/primary/color', 'button/outlined/primary/border/color',
    'button/outlined/primary/hover/background', 'button/outlined/primary/active/background',
    'button/text/primary/color', 'button/text/primary/hover/background', 'button/text/primary/active/background',
    'button/link/color', 'button/link/hover/color',
  ],
  sizes: [
    { title: 'Small', name: 'button primeng-small', token: 'button/sm' },
    { title: 'Large', name: 'button primeng-large', token: 'button/lg' },
  ],
};

/** The variables of one size. */
export const sizeTokens = (token: string) => ({ x: `${token}/padding/x`, y: `${token}/padding/y`, font: `${token}/font/size`, width: `${token}/icon/only/width` });

/** One kind of change, and in how many places. */
export interface PackageChange { what: string; from: Value; to: Value; count: number }

/** Puts equal changes together, in the order in which they are made. */
export function summary(list: { what: string; from: Value; to: Value }[]): PackageChange[] {
  const by = new Map<string, PackageChange>();
  for (const { what, from, to } of list) {
    const key = [what, showValue(undefined, from), showValue(undefined, to)].join('|'), had = by.get(key);
    if (had) had.count++; else by.set(key, { what, from, to, count: 1 });
  }
  return [...by.values()];
}
