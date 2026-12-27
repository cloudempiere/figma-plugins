/** Checks the variables of the file: names, scopes, links between variables, and doubles. */

import { sameValue, showValue } from './color';
import { categoryOf } from './match';
import { standardTokens } from './standard';
import type { VarInfo } from './types';

/** What the plugin can do about a problem by itself. */
export type Fix =
  | { type: 'rename'; id: string; to: string }
  | { type: 'alias'; id: string; targetId: string; targetName: string }
  | { type: 'scopes'; id: string; scopes: string[] };

/** One problem with a variable. Without `fix`, a person has to solve it. */
export interface HealthIssue { key: string; variable: string; problem: string; advice: string; fix?: Fix }

/** Turns "Primary Color/Blue-500" into a path PrimeNG and CSS can use. */
export function codeName(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
    .split('/').map(p => p.trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).join('/')
    .replace(/([a-z])-(\d{2,3})$/, '$1/$2');
}

const SCOPES: Record<string, string[]> = {
  radius: ['CORNER_RADIUS'], leading: ['LINE_HEIGHT'], tracking: ['LETTER_SPACING'], weight: ['FONT_WEIGHT'],
  'font-size': ['FONT_SIZE'], spacing: ['GAP'],
};
const PREFIX: Record<string, string> = {
  radius: 'border/radius/', leading: 'font/leading/', weight: 'font/weight/', 'font-size': 'font/size/', spacing: 'spacing/',
};
const ROLE = /(^|\/)(text|content|form|overlay|highlight|navigation|surface|primary|secondary|semantic)(\/|$)/;

/** Lists the problems of the variables in this file. Library variables are left out: they can only change in their own file. */
export function checkHealth(vars: VarInfo[], base: number): HealthIssue[] {
  const issues: HealthIssue[] = [];
  const local = vars.filter(v => !v.remote);
  const names = new Set(local.map(v => `${v.collection}|${v.name}`));
  const tokens = standardTokens(base);
  const group = (v: VarInfo) => (v.type === 'FLOAT' ? categoryOf(v)?.name ?? 'unknown' : v.type);
  const isSemantic = (v: VarInfo) => /semantic|alias|role/i.test(v.collection) || ROLE.test(codeName(v.name));

  for (const v of local) {
    // Name: numbers with a clear purpose go to the standard step; everything else is only tidied.
    const cat = v.type === 'FLOAT' ? categoryOf(v)?.name : undefined;
    const role = v.isAlias || isSemantic(v);
    const std = cat && PREFIX[cat] && !role
      ? tokens.find(t => t.name.startsWith(PREFIX[cat]) && sameValue(cat === 'radius' ? 'radius' : undefined, t.value, v.value)) : undefined;
    const to = std?.name ?? codeName(v.name);
    if (to && to !== v.name) {
      const clash = names.has(`${v.collection}|${to}`);
      if (!clash) names.add(`${v.collection}|${to}`);
      issues.push({
        key: `name|${v.id}`, variable: v.name, problem: 'Name does not map to code',
        advice: clash ? `"${to}" already exists; merge the two by hand` : `Rename to ${to}`,
        fix: clash ? undefined : { type: 'rename', id: v.id, to },
      });
    }

    if (v.scopes.includes('ALL_SCOPES') && (v.type === 'COLOR' || (cat && SCOPES[cat]))) {
      const scopes = v.type === 'COLOR' ? ['ALL_FILLS', 'STROKE_COLOR'] : SCOPES[cat!];
      issues.push({
        key: `scope|${v.id}`, variable: v.name, problem: 'Offered for every property',
        advice: v.type === 'COLOR' ? 'Limit to fills and strokes' : `Limit to ${cat}`, fix: { type: 'scopes', id: v.id, scopes },
      });
    }

    if (!v.isAlias && isSemantic(v)) {
      const raw = local.filter(o => o.id !== v.id && o.type === v.type && !o.isAlias && !isSemantic(o)
        && group(o) === group(v) && sameValue(undefined, o.value, v.value));
      if (raw.length)
        issues.push({
          key: `alias|${v.id}`, variable: v.name, problem: 'Semantic variable holds a raw value',
          advice: v.modes > 1 ? `Point it at ${raw[0].name} by hand (several modes)` : `Point it at ${raw[0].name}`,
          fix: v.modes > 1 ? undefined : { type: 'alias', id: v.id, targetId: raw[0].id, targetName: raw[0].name },
        });
    }
  }

  const raw = local.filter(v => !v.isAlias && !isSemantic(v) && group(v) !== 'unknown');
  const done = new Set<string>();
  for (const v of raw) {
    if (done.has(v.id)) continue;
    const twins = raw.filter(o => group(o) === group(v) && sameValue(undefined, o.value, v.value));
    twins.forEach(t => done.add(t.id));
    if (twins.length > 1)
      issues.push({
        key: `dup|${v.id}`, variable: twins.map(t => t.name).join(', '), problem: `Same value: ${showValue(undefined, v.value)}`,
        advice: 'Keep one and move layers to it in the Scan tab, under "Selected layers"',
      });
  }
  return issues;
}
