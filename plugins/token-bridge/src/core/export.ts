/** The files a person can save: a report to read, the same as data, and the variables as design tokens. */

import { isColor, showValue, toHex } from './color';
import { categoryOf } from './match';
import type { HealthIssue } from './health';
import type { Kind, Notice, Row, VarInfo } from './types';

/** The name of each kind of value, as shown to a person. */
export const KIND_LABEL: Record<Kind, string> = {
  'text-color': 'Text color', fill: 'Fill', stroke: 'Stroke', padding: 'Padding', gap: 'Gap', radius: 'Radius',
  'font-family': 'Font family', 'font-size': 'Font size', 'font-weight': 'Font weight', 'line-height': 'Line height',
  'letter-spacing': 'Letter spacing',
};

/** Name of the variable a row points at, or empty. */
export const targetName = (r: Row) =>
  !r.target ? '' : r.target.type === 'existing' ? r.target.name : r.target.token.name;

/** How many layers a row is about. One layer can hold the same value several times. */
export const layerCount = (r: Row) => new Set(r.usages.map(u => u.nodeId)).size;

/** The report as data, with the layer ids. */
export function reportJson(rows: Row[], health: HealthIssue[], notices: Notice[], base: number): string {
  return JSON.stringify({
    base,
    unlinked: rows.map(r => ({
      property: KIND_LABEL[r.kind], value: showValue(r.kind, r.value), layers: layerCount(r), suggestion: targetName(r) || null,
      exact: r.exact, note: r.note, nodeIds: [...new Set(r.usages.map(u => u.nodeId))],
    })),
    variables: health.map(({ variable, problem, advice }) => ({ variable, problem, advice })),
    notLinkable: notices,
  }, null, 2);
}

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ');

/** The report as text, for an issue or a message. */
export function reportMarkdown(rows: Row[], health: HealthIssue[], notices: Notice[], base: number): string {
  const table = (head: string[], body: string[][]) =>
    [head, head.map(() => '---'), ...body].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n');
  return [
    '# Token report', `Base font size: ${base}px`, '## Values not linked to a variable',
    rows.length ? table(['Property', 'Value', 'Layers', 'Suggestion', 'Note'],
      rows.map(r => [KIND_LABEL[r.kind], showValue(r.kind, r.value), String(layerCount(r)), targetName(r) || '–', r.note])) : 'None.',
    '## Variables to improve',
    health.length ? table(['Variable', 'Problem', 'Advice'], health.map(h => [h.variable, h.problem, h.advice])) : 'None.',
    '## Cannot be linked automatically',
    notices.length ? table(['Layer', 'Reason'], notices.map(n => [n.nodeName, n.message])) : 'None.',
  ].join('\n\n') + '\n';
}

/** Design Tokens Community Group format (2025.10). `aliases` maps a variable id to the name it points at. */
export function tokensJson(vars: VarInfo[], aliases: Map<string, string>): string {
  const root: Record<string, any> = {};
  const names = new Set(vars.map(v => v.name));
  const isGroup = (name: string) => [...names].some(n => n.startsWith(name + '/'));
  const path = (name: string) => [...name.split('/'), ...(isGroup(name) ? ['$root'] : [])];
  for (const v of vars) {
    const cat = v.type === 'FLOAT' ? categoryOf(v)?.name : undefined;
    const px = v.type === 'FLOAT' && cat !== 'weight' && (cat !== undefined && !/opacity/i.test(v.name));
    const to = aliases.get(v.id);
    const $type = v.type === 'COLOR' ? 'color' : v.type === 'STRING' ? 'fontFamily' : cat === 'weight' ? 'fontWeight' : px ? 'dimension' : 'number';
    const $value = to && names.has(to) ? `{${path(to).join('.')}}`
      : isColor(v.value) ? { colorSpace: 'srgb', components: [v.value.r, v.value.g, v.value.b].map(n => Math.round(n * 1e4) / 1e4), alpha: v.value.a, hex: toHex(v.value) }
        : px ? { value: v.value, unit: 'px' } : v.value;
    const parts = path(v.name);
    let at = root;
    for (const p of parts.slice(0, -1)) at = at[p] ??= {};
    at[parts[parts.length - 1]] = { $type, $value };
  }
  return JSON.stringify(root, null, 2);
}
