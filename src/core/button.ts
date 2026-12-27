import { BUTTON, type ButtonToken } from './button-data';

/** The words PrimeNG uses. `filled` and `normal` are PrimeNG's defaults: in code they are left out. */
export const SEVERITIES = ['primary', 'secondary', 'success', 'info', 'warn', 'help', 'danger', 'contrast'];
export const VARIANTS = ['filled', 'outlined', 'text'];
export const SIZES = ['small', 'normal', 'large'];
export const STATES = ['normal', 'hover', 'active', 'focus', 'disabled'];
/** PrimeNG also has top and bottom; the shop does not use them. */
export const ICON_POS = ['left', 'right'];
/** Read from the shop page: body font Poppins, line height 1.5. */
export const FONT = { family: 'Poppins', styles: ['SemiBold', 'Semi Bold'], lineHeight: 150 };

export interface ButtonSpec {
  name: string; severity: string; variant: string; size: string; state: string; iconPos: string;
  /** Token names; undefined means transparent. */
  background?: string; border?: string; color: string; ring: string; paddingX: string; paddingY: string; fontSize: string;
}

const has = (t: string) => (BUTTON[t]?.value ?? null) !== null;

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

export const buttonSpecs = (severities: string[], variants: string[]): ButtonSpec[] => {
  const known = (all: string[], some: string[]) => all.filter(x => some.includes(x));
  return known(SEVERITIES, severities).flatMap(s => known(VARIANTS, variants).flatMap(v => SIZES.flatMap(z => STATES.flatMap(st => ICON_POS.map(p => buttonSpec(s, v, z, st, p))))));
};

export const tokenOf = (name: string): ButtonToken => {
  const t = BUTTON[name];
  if (!t) throw new Error(`"${name}" is not a button token`);
  return t;
};

export const DESCRIPTION = [
  'PrimeNG Button (p-button), drawn from the shop theme DemoShopPreset by Token Bridge. Not the official PrimeNG kit.',
  'Code: <p-button label="Save" severity="danger" variant="outlined" size="small" />',
  'Icon: <p-button label="Save" icon="..." iconPos="right" />. "icon" switches it on, "icon name" says which one.',
  'Leave out in code: severity=primary, variant=filled, size=normal, iconPos=left. The state property is for design only, except disabled.',
].join('\n');
