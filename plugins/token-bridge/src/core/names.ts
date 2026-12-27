/** Names of variables, as PrimeNG and CSS write them. */

/** Turns "Primary Color/Blue-500" into a path PrimeNG and CSS can use. */
export function codeName(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
    .split('/').map(p => p.trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).join('/')
    .replace(/([a-z])-(\d{2,3})$/, '$1/$2');
}

/** True when a name can be used in code as it is. A rule shared with File Audit, see data/contract/rules.json. */
export const isCodeName = (name: string) => codeName(name) === name;
