/** The PrimeNG Button as data: which variants exist, what they are called and which token each part uses. No Figma here. */

import { BUTTON, type ButtonToken } from './button-data';

/** The words PrimeNG uses. `filled` and `normal` are PrimeNG's defaults: in code they are left out. */
export const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'help', 'danger', 'contrast'];
/** PrimeNG's `variant`: how much of the button is colored. */
export const VARIANTS = ['filled', 'outlined', 'text'];
/** PrimeNG's `size`. */
export const SIZES = ['small', 'normal', 'large'];
/** What a button looks like during use. Only `disabled` is a setting in code; the others are for the design. */
export const STATES = ['normal', 'hover', 'active', 'focus', 'disabled'];
/** PrimeNG also has top and bottom; the shop does not use them. */
export const ICON_POS = ['left', 'right'];
/** Read from the shop page: body font Poppins, line height 1.5. */
export const FONT = { family: 'Poppins', styles: ['SemiBold', 'Semi Bold'], lineHeight: 150 };

/** One variant of the Button: its Figma name, its settings and the tokens it is drawn with. */
export interface ButtonSpec {
  name: string; severity: string; variant: string; size: string; state: string; iconPos: string;
  /** Token names; undefined means transparent. */
  background?: string; border?: string; color: string; ring: string; paddingX: string; paddingY: string; fontSize: string;
}

const has = (t: string) => (BUTTON[t]?.value ?? null) !== null;

/** The variant for these settings. Colors that PrimeNG leaves transparent are left out. */
export function buttonSpec(severity: string, variant: string, size: string, state: string, iconPos = 'left'): ButtonSpec {
  const st = state === 'hover' || state === 'active' ? `${state}/` : '';
  const z = size === 'small' ? 'sm/' : size === 'large' ? 'lg/' : '';
  const filled = variant === 'filled';
  const own = filled ? `button/${severity}` : `button/${variant}/${severity}`;
  const background = `${own}/${st}background`;
  const border = filled ? `${own}/${st}border/color` : `${own}/border/color`;
  return {
    name: `severity=${severity}, variant=${variant}, size=${size}, state=${state}, iconPos=${iconPos}`, severity, variant, size, state, iconPos,
    ...(has(background) ? { background } : {}), ...(has(border) ? { border } : {}),
    color: filled ? `${own}/${st}color` : `${own}/color`, ring: `button/${severity}/focus/ring/color`,
    paddingX: `button/${z}padding/x`, paddingY: `button/${z}padding/y`, fontSize: `button/${z}font/size`,
  };
}

/** Every variant for the chosen severities and looks, in a fixed order. Unknown words are ignored. */
export const buttonSpecs = (severities: string[], variants: string[]): ButtonSpec[] => {
  const known = (all: string[], some: string[]) => all.filter(x => some.includes(x));
  return known(SEVERITIES, severities).flatMap(s => known(VARIANTS, variants).flatMap(v => SIZES.flatMap(z => STATES.flatMap(st => ICON_POS.map(p => buttonSpec(s, v, z, st, p))))));
};

/** The value behind a token name. Throws for a name the theme does not have. */
export const tokenOf = (name: string): ButtonToken => {
  const t = BUTTON[name];
  if (!t) throw new Error(`"${name}" is not a button token`);
  return t;
};

/** Shown in Figma with the Button, so a person or an AI tool can write the right code from it. */
export const DESCRIPTION = [
  'PrimeNG Button (p-button), drawn from the shop theme DemoShopPreset by Token Bridge. Not the official PrimeNG kit.',
  'Code: <p-button label="Save" severity="danger" variant="outlined" size="small" />',
  'Icon: <p-button label="Save" icon="..." iconPos="right" />. "icon" switches it on, "icon name" says which one.',
  'Leave out in code: severity=primary, variant=filled, size=normal, iconPos=left. The state property is for design only, except disabled.',
].join('\n');
