/** Turns the settings of an MDB component into those of its PrimeNG version, following the mapping of the shop. */

import type { Settings } from './sources';

/** What one old word means in PrimeNG. `set` is a setting of the new part, `show` switches a layer on or off, `stop` leaves it to a person. */
interface Meaning { set?: Settings; size?: 'small' | 'large'; show?: Record<string, boolean>; icon?: true; side?: 'left' | 'right'; stop?: string }
type List = Record<string, Record<string, Meaning>>;

const same: Meaning = {};
const color = (severity: string): Meaning => ({ set: { severity } });
const ONLY = 'Shows only an icon, which is not in the list yet';

/**
 * Old setting → old word → meaning, for each PrimeNG part. Parts without a list are matched by content.
 * Colors, outline, link and sizes: Nx ADR-226 "Migration Patterns Reference" and the finished migration plan ADR-225.
 * Shape, state and icon exist only in Figma, so they are ours. Nx has no rule for light and dark either: chosen by the user, 26 Dec 2026.
 */
const LISTS: Record<string, List> = {
  'p-button': {
    variant: {
      base: same, primary: color('Primary'), secondary: color('Secondary'), success: color('Success'), danger: color('Danger'), warning: color('Warn'), info: color('Info'),
      light: color('Secondary'), dark: color('Contrast'),
      outline: { set: { outlined: 'True' } }, link: { set: { text: 'True' } },
      // "Primary solid" is light blue with blue text in the shop file, despite its name. Text chosen by the user, 28 Dec 2026.
      solid: { set: { text: 'True' } },
    },
    size: { default: same, medium: same, normal: same, large: { size: 'large' }, small: { size: 'small' } },
    shape: { default: same, rectangular: same, rounded: { set: { rounded: 'True' } } },
    // The kit has no focused button; the browser shows the focus.
    state: { default: same, idle: same, focused: same, focus: same, hover: { set: { state: 'Hover' } }, active: { set: { state: 'Active' } }, pressed: { set: { state: 'Active' } }, disabled: { set: { disabled: 'True' } } },
    icon: { false: { show: { 'show left icon': false, 'show right icon': false } }, true: { icon: true } },
    'icon side': { none: same, left: { side: 'left' }, right: { side: 'right' } },
    // The settings of the kit's own button, for one that was already replaced by it.
    severity: { primary: color('Primary'), secondary: color('Secondary'), success: color('Success'), info: color('Info'), warn: color('Warn'), warning: color('Warn'), help: color('Help'), danger: color('Danger'), contrast: color('Contrast') },
    disabled: { false: same, true: { set: { disabled: 'True' } } }, outlined: { false: same, true: { set: { outlined: 'True' } } }, rounded: { false: same, true: { set: { rounded: 'True' } } },
    text: { false: same, true: { set: { text: 'True' } } }, link: { false: same, true: { set: { text: 'True' } } },
    raised: { false: same, true: { stop: 'Is raised, which is not in the list' } }, 'icon only': { false: same, true: { stop: ONLY } },
  },
};

/** "🔲 Outlined", "Icon-side" and "icon side" are easier to compare without signs. */
export const plainName = (s: string) => s.replace(/#[^#]*$/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
const START = /^(false|idle|default|none|normal|primary|left)$/i;

/** `icon` says where the icon goes that has to come along, if there is one: next to the text, or alone. */
export interface Wish { settings: Settings; size: '' | 'small' | 'large'; show: Record<string, boolean>; icon: '' | 'left' | 'right' | 'only'; stop: string }

/** Null when there is no list for this part. A word that is not in the list is never guessed. */
export function translate(part: string, old: Settings): Wish | null {
  const list = Object.prototype.hasOwnProperty.call(LISTS, part) ? LISTS[part] : null;
  if (!list) return null;
  const wish: Wish = { settings: {}, size: '', show: {}, icon: '', stop: '' };
  let icon = false, side: Wish['icon'] = '';
  for (const [name, value] of Object.entries(old)) for (const word of plainName(value).split(' ')) {
    const m = list[plainName(name)]?.[word];
    if (!m) { wish.stop ||= `"${name}: ${value}" is not in the list for ${part}`; continue; }
    Object.assign(wish.settings, m.set);
    Object.assign(wish.show, m.show);
    wish.size = m.size ?? wish.size;
    icon ||= !!m.icon;
    side = m.side ?? side;
    wish.stop ||= m.stop ?? '';
  }
  if (icon) {
    // The kit shows a sample icon on both sides until they are switched off.
    wish.icon = side || 'only';
    wish.show = { ...(side ? {} : { 'icon only': true }), 'show left icon': side === 'left', 'show right icon': side === 'right' };
    if (!side) wish.settings['icon only'] = 'True';
  }
  return wish;
}

/** The same wish in the words of the Button that this plugin builds: PrimeNG's own names, with the size as a setting. */
export function forOurs(w: Wish): Wish {
  const { severity, outlined, text, rounded, disabled, state } = w.settings;
  const stop = w.stop || (w.icon === 'only' ? ONLY : rounded ? 'Is rounded, which the Button of this file does not have yet' : outlined && text ? 'Is outlined and text at once' : '');
  return { settings: { severity: (severity ?? 'primary').toLowerCase(), variant: outlined ? 'outlined' : text ? 'text' : 'filled', size: w.size || 'normal', state: disabled ? 'disabled' : (state ?? 'normal').toLowerCase(), ...(w.icon ? { iconpos: w.icon } : {}) },
    size: '', show: { icon: !!w.icon, 'show left icon': false, 'show right icon': false }, icon: w.icon, stop };
}

/** The variant with exactly these settings and nothing else switched on, or -1. */
export function variantLike(want: Settings, variants: Settings[]): number {
  return variants.findIndex(v => {
    const have = new Map(Object.entries(v).map(([k, x]) => [plainName(k), x.trim()]));
    return Object.entries(want).every(([k, x]) => have.get(k)?.toLowerCase() === x.toLowerCase()) && [...have].every(([k, x]) => k in want || START.test(x));
  });
}
