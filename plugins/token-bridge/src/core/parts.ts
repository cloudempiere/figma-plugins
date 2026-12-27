/** Which PrimeNG part and shop component replace an MDB component, and the note about it in a description. */

import { PARTS, type Part } from './part-data';

/** The entry for an MDB component, by its name. */
export const partOf = (name: string): Part | undefined => {
  const key = name.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(PARTS, key) ? PARTS[key] : undefined;
};

const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 200);

/** The text for a component description. Has no empty line, so it can be found and replaced later. */
export function partNote(part: Part, use: string, shop: string): string {
  const own = clean(use) !== part.use || clean(shop) !== part.shop;
  return [
    'Token Bridge: MDB part, to be replaced',
    `Use: ${clean(use)}`,
    ...(clean(shop) ? [`Shop code: ${clean(shop)}`] : []),
    `Source: ${own ? 'chosen by hand' : part.rule ? `Nx rule for ${part.rule}` : 'suggestion, approved by hand'}`,
  ].join('\n');
}

const NOTE = /^Token Bridge: [^\n]*(?:\n[^\n]*\S[^\n]*)*/m;
/** The note this plugin wrote into a description, or empty. */
export const readNote = (description: string) => NOTE.exec(description)?.[0] ?? '';

/** Puts the note into a description. Everything a person wrote stays. */
export function withNote(description: string, note: string): string {
  if (NOTE.test(description)) return description.replace(NOTE, () => note);
  return description.trim() ? `${description.trimEnd()}\n\n${note}` : note;
}
