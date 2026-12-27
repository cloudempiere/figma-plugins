/** Which variables of the standard set the file still needs. */

import { isColor, sameValue, toHex } from './color';
import { categoryOf } from './match';
import { paletteTokens, scaleTokens, semanticTokens, WHITE } from './standard';
import { PALETTES } from './palette';
import type { Token, VarInfo } from './types';

/** One standard variable and whether the file has it. `by` is the variable that does its job. */
export interface PlanItem { group: string; token: Token; status: 'missing' | 'covered' | 'conflict'; by?: string }

/** Palettes already in the file, such as brand/50 … brand/950. */
export function filePalettes(vars: VarInfo[]): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const v of vars) {
    const m = /^(.+)\/(50|[1-9]00|950)$/.exec(v.name);
    if (m && isColor(v.value) && !v.isAlias && !v.remote) (out[m[1]] ??= {})[m[2]] = toHex(v.value);
  }
  for (const k of Object.keys(out)) if (Object.keys(out[k]).length < 5 || !out[k]['500']) delete out[k];
  return out;
}

/** An existing raw variable that already does this token's job under another name. */
export function coveredBy(token: Token, vars: VarInfo[]): VarInfo | undefined {
  if (token.tier === 'semantic') return undefined;
  const want = token.type === 'FLOAT' ? categoryOf({ name: token.name, collection: '' })?.name : undefined;
  return vars.find(v => v.type === token.type && !v.isAlias && !v.remote && sameValue(undefined, v.value, token.value)
    && (token.type !== 'FLOAT' || categoryOf(v)?.name === want));
}

const GROUPS: [string, RegExp][] = [
  ['Spacing', /^spacing\//], ['Corner radius', /^border\/radius\//], ['Font sizes', /^font\/size\//],
  ['Line heights', /^font\/leading\//], ['Font weights', /^font\/weight\//],
];

/** The whole standard set for these palettes, compared with the file. */
export function standardPlan(vars: VarInfo[], base: number, primary: string, surface: string): PlanItem[] {
  const mine = filePalettes(vars);
  const palettes = [...new Set([surface, primary, 'red'])].filter(p => PALETTES[p] && !mine[p]);
  const local = new Map(vars.filter(v => !v.remote).map(v => [v.name, v]));
  const item = (group: string, token: Token): PlanItem => {
    const same = local.get(token.name);
    if (same) return { group, token, status: same.type === token.type && sameValue(undefined, same.value, token.value) ? 'covered' : 'conflict', by: same.name };
    const other = coveredBy(token, vars);
    return other ? { group, token, status: 'covered', by: other.name } : { group, token, status: 'missing' };
  };
  return [
    ...scaleTokens(base).map(t => item(GROUPS.find(([, re]) => re.test(t.name))![0], t)),
    ...[WHITE, ...paletteTokens(palettes)].map(t => item('Color palettes', t)),
    ...semanticTokens(base, primary, surface, mine).map(t => item('Semantic roles', t)),
  ];
}
