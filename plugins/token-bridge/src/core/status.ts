/** How far something is, from a label in front of its name, such as "⚫ OLD · Cart 1". Same reading as in File Audit. */
export type Status = 'IDEA' | 'WIP' | 'REVIEW' | 'READY' | 'LIVE' | 'OLD';
const CIRCLES: Record<string, Status> = { '⚪': 'IDEA', '🟡': 'WIP', '🟣': 'REVIEW', '🟢': 'READY', '🔵': 'LIVE', '⚫': 'OLD' };
/** When the circle and the word differ, the first in this list counts. */
const ORDER: Status[] = ['OLD', 'IDEA', 'WIP', 'REVIEW', 'READY', 'LIVE'];
const LABEL = /^\s*(?:(⚪|🟡|🟣|🟢|🔵|⚫)\uFE0F?\s*(?:(IDEA|WIP|REVIEW|READY|LIVE|OLD)\b)?|(IDEA|WIP|REVIEW|READY|LIVE|OLD)(?=\s*[·:|–-]))/u;

/** The label at the start of a name, or null when there is none. */
export function labelOf(name: string): Status | null {
  const m = LABEL.exec(name);
  if (!m) return null;
  const found = [CIRCLES[m[1]], (m[2] ?? m[3]) as Status].filter(Boolean);
  return ORDER.find(s => found.includes(s))!;
}
/** The nearest label counts: its own, or that of the section or frame around it. */
export function statusOf(node: { name: string; type: string; parent: unknown }): Status | null {
  for (let n: any = node; n && n.type !== 'PAGE' && n.type !== 'DOCUMENT'; n = n.parent) { const s = labelOf(n.name); if (s) return s; }
  return null;
}

/** Why a component should no longer be used: its label says OLD, or it is kept in a frame, section or page called "Archive". */
export function retired(node: { name: string; type: string; parent: unknown }): '' | 'OLD' | 'Archive' {
  if (statusOf(node) === 'OLD') return 'OLD';
  for (let n: any = node.parent; n && n.type !== 'DOCUMENT'; n = n.parent) if (/(^|[^\p{L}])archived?($|[^\p{L}])/iu.test(n.name)) return 'Archive';
  return '';
}
