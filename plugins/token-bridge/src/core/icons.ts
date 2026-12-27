/** Which Lucide icon replaces which MDB icon. */

import { FROM_MDB, LOGOS, LUCIDE, type LucideIcon } from './icon-data';

const byName = new Map(LUCIDE.map(i => [i.name, i]));
/** The Lucide icon with this name, if the plugin has it. */
export const lucide = (name: string): LucideIcon | undefined => byName.get(name);

/** Name of the MDB icon a component stands for, or null when it is not one. */
export function mdbIcon(set: string | null, component: string): string | null {
  return set && /\bicons?\b/i.test(set) ? /(?:^|, *)Variant=([^,]+)/i.exec(component)?.[1].trim() ?? null : null;
}

const DRAWN = /^Lucide: (.+)$/m;
/** True for a component this plugin has drawn or redrawn. The description also travels with a published library. */
export const isDrawn = (description: string | undefined) => DRAWN.test(description ?? '');
/** The Lucide icon it shows now. */
export const drawnAs = (description: string | undefined): string | null => DRAWN.exec(description ?? '')?.[1].trim() ?? null;

/** The Lucide icon for an MDB icon. `to` is null when a person has to choose. */
export function matchIcon(mdb: string): { to: string | null; note: string } {
  const key = mdb.toLowerCase();
  const to = FROM_MDB[key];
  if (to) return { to, note: byName.get(to)!.inCode ? '' : 'Not in the shop code yet' };
  if (LOGOS[key]) return { to: null, note: 'Logo: Lucide has none; the shop code has its own logo icon' };
  return { to: null, note: 'No Lucide match; choose one or leave it' };
}

/** The icon as SVG text. */
export const iconSvg = (i: LucideIcon) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${i.svg.replace(/currentColor/g, '#000000')}</svg>`;
