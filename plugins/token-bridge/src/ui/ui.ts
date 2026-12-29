/** The panel. Shows what was found, lets a person decide, and sends only what they chose. It never touches the design itself. */

import { isColor, showValue } from '../core/color';
import { KIND_LABEL } from '../core/export';
import { fits, scopeAllows, typeOf } from '../core/match';
import { LUCIDE } from '../core/icon-data';
import { iconSvg, lucide } from '../core/icons';
import { buttonSpec, buttonSpecs, SEVERITIES, tokenOf, VARIANTS } from '../core/button';
import type { PackageChange } from '../core/package';
import { partNote } from '../core/parts';
import { byName } from '../core/search';
import { HELP, type Help } from './help';
import { NO_SHADOW, SHADOWS, shadowCss, shadowNamed } from '../core/shadows';
import { PALETTES } from '../core/palette';
import { DEFAULT_BASE, standardTokens } from '../core/standard';
import type { Children, Verdict } from '../core/compare';
import type { Kind, Rgba, Target, VarInfo } from '../core/types';
import type { Checked, UiShadow, SkipGroup, ToPlugin, ToUi, UiCandidate, UiCompared, UiIcon, UiLeftover, UiLocal, UiPart, UiRow, UiSource } from '../messages';

type Child = Node | string | null | false | undefined;
type Props = Record<string, unknown>;

/** Builds elements from text nodes only, so layer and variable names can never inject markup. */
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style' || k.startsWith('aria-')) el.setAttribute(k, String(v));
    else (el as any)[k] = v;
  }
  el.append(...kids.filter((x): x is Node | string => !!x || x === ''));
  return el;
}

const $ = (id: string) => document.getElementById(id)!;
const send = (m: ToPlugin) => parent.postMessage({ pluginMessage: m }, '*');

type Tab = 'start' | 'migrate' | 'sources' | 'merge' | 'scan' | 'replace' | 'icons' | 'shadows' | 'parts' | 'build' | 'setup' | 'health' | 'news';
type From = 'scan' | 'replace';
interface Choice { on: boolean; target: Target | null; name?: string }

const LIMIT = 200;
const FILTERS: [string, Kind[]][] = [
  ['All', []], ['Colors', ['text-color', 'fill', 'stroke']], ['Spacing', ['padding', 'gap']], ['Radius', ['radius']],
  ['Fonts', ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing']],
];

let tab: Tab = 'start';
let selected = 0;
let base = DEFAULT_BASE;
let where: 'selection' | 'page' = 'selection';
let hidden = false, libraries = false, deep = true;
let isBusy = false, inspectLater = false;
let result: Extract<ToUi, { type: 'result' }> | null = null;
let inspected: Extract<ToUi, { type: 'inspected' }> | null = null;
let plan: Extract<ToUi, { type: 'plan' }> | null = null;
let primary = 'emerald', surface = 'slate', primaryChosen = false;
let vars: VarInfo[] = [];
let varById = new Map<string, VarInfo>();
const setVars = (list: VarInfo[]) => { vars = list; varById = new Map(list.map(v => [v.id, v])); };
let tokens = { base: 0, list: [] as ReturnType<typeof standardTokens> };
const tokensNow = () => (tokens.base === base ? tokens : (tokens = { base, list: standardTokens(base) })).list;
const filter = { scan: 'All', replace: 'All' };
const limit = { scan: LIMIT, replace: LIMIT };
const choices = { scan: new Map<string, Choice>(), replace: new Map<string, Choice>() };
let iconList: Extract<ToUi, { type: 'icons' }> | null = null;
let partList: Extract<ToUi, { type: 'parts' }> | null = null;
const partChoices = new Map<string, { on: boolean; use: string; shop: string }>();
let wholeFile = false;
let sourceList: Extract<ToUi, { type: 'sources' }> | null = null;
let sourceFilter = 'All';
let localList: UiLocal[] | null = null;
let candidates: UiCandidate[] = [], leftovers: UiLeftover[] = [], large = 0, ideas = 0, archived = 0, broken: string[] = [], unread: string[] = [];
let matchFilter = 'All';
let compared: UiCompared | null = null;
let goes = '', stays = '';
let variantMap: Record<string, string> = {};
const sourceChoices = new Map<string, { on: boolean; to: string }>();
let pack: Extract<ToUi, { type: 'package' }> | null = null;
let checked: Checked | null = null;
let stale = false;
let shadowList: Extract<ToUi, { type: 'shadows' }> | null = null;
let buttonThere = false;
const sevOn = new Set(['primary', 'secondary', 'danger']), varOn = new Set(VARIANTS);
const shadowChoices = new Map<string, { on: boolean; to: string }>();
const iconChoices = new Map<string, { on: boolean; to: string }>();
const groupsOn = new Set<string>();
const fixesOn = new Set<string>();

const css = (c: Rgba) => `rgba(${[c.r, c.g, c.b].map(x => Math.round(x * 255)).join()},${c.a})`;
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
const rowsOf = (from: From) => (from === 'scan' ? result?.rows : inspected?.rows) ?? [];
const visible = (from: From) => {
  const kinds = FILTERS.find(f => f[0] === filter[from])![1];
  return rowsOf(from).filter(r => !kinds.length || kinds.includes(r.kind));
};
const choice = (from: From, r: UiRow): Choice => {
  let c = choices[from].get(r.id);
  if (!c) choices[from].set(r.id, (c = { on: from === 'scan' && r.exact && r.confident, target: r.target }));
  return c;
};
const picks = (from: From) => rowsOf(from).filter(r => { const c = choice(from, r); return c.on && c.target; });

const keyOf = (t: Target | null) => (!t ? '' : t.type === 'existing' ? `v:${t.id}` : `n:${t.token.name}`);

/** Adds the long list of a dropdown when it is used. In every row at once, it makes the window slow. */
function fillLater(box: HTMLSelectElement, fill: () => void) {
  let full = false;
  const once = () => { if (!full) { full = true; fill(); } };
  for (const e of ['pointerdown', 'mousedown', 'focus', 'keydown']) box.addEventListener(e, once);
}

/** The list of variables for one row: suggested ones first. */
function picker(from: From, r: UiRow): HTMLElement {
  const c = choice(from, r);
  const options = new Map<string, Target>();
  const box = h('select', { 'aria-label': `Variable for ${KIND_LABEL[r.kind]} ${showValue(r.kind, r.value)}` }, h('option', { value: '' }, 'Choose variable…'));
  const group = (label: string, list: Target[]) => {
    const fresh = list.filter(t => !options.has(keyOf(t)));
    if (!fresh.length) return;
    box.append(h('optgroup', { label }, ...fresh.map(t => {
      options.set(keyOf(t), t);
      const v = t.type === 'existing' ? varById.get(t.id)?.value : t.token.value;
      const name = t.type === 'existing' ? t.name : t.token.name;
      return h('option', { value: keyOf(t) }, v === undefined ? name : `${name} · ${showValue(r.kind, v)}`);
    })));
  };
  const existing = (v: { id: string; name: string }): Target => ({ type: 'existing', id: v.id, name: v.name });
  if (r.target) group('Suggested', [r.target]);
  if (c.target) group('Chosen', [c.target]);
  group('Same value', r.alternatives.map(existing));
  fillLater(box, () => {
    group('In this file', vars.filter(v => fits(r, v) !== 'no').map(existing));
    group('Create new', tokensNow().filter(t => t.type === typeOf(r.kind) && scopeAllows(t.scopes, r.scope)).map(token => ({ type: 'create', token })));
    box.value = keyOf(c.target);
  });
  box.value = keyOf(c.target);
  box.onchange = () => { c.target = options.get(box.value) ?? null; c.on = !!c.target; c.name = undefined; render(); };

  const wrap = h('div', { className: 'target' }, box);
  if (c.target?.type === 'create' && c.target === r.target && !r.confident && r.exact) {
    wrap.append(h('input', {
      type: 'text', value: c.name ?? c.target.token.name, 'aria-label': 'Name of the new variable',
      onchange: (e: Event) => {
        const v = (e.target as HTMLInputElement).value.trim().replace(/[.{}]/g, '-').replace(/^\/+|\/+$/g, '');
        c.name = v || undefined; c.on = true; render();
      },
    }));
  }
  const same = keyOf(c.target) === keyOf(r.target);
  const note = same ? r.note : c.target ? 'Your choice; may change the look' : '';
  const isNew = c.target?.type === 'create';
  if (note) wrap.append(h('div', { className: `note ${same && r.exact ? 'muted' : 'warn'}` }, isNew && !/^New/.test(note) ? `New variable. ${note}` : note));
  return wrap;
}

/** One row of Scan. */
function rowView(from: From, r: UiRow): HTMLElement {
  const c = choice(from, r);
  const can = !!c.target;
  const where = [plural(r.layers, 'layer'), r.instances ? `${r.instances} in instances` : '', r.locked ? `${r.locked} locked` : ''].filter(Boolean).join(', ');
  return h('div', { className: 'row' },
    h('input', {
      type: 'checkbox', checked: c.on && can, disabled: !can, 'aria-label': `Apply to ${showValue(r.kind, r.value)}`,
      onchange: (e: Event) => { c.on = (e.target as HTMLInputElement).checked; render(); },
    }),
    isColor(r.value) ? (() => { const s = h('span', { className: 'swatch' }); s.style.background = css(r.value as Rgba); return s; })() : h('span'),
    h('div', {}, h('div', { className: 'value' }, showValue(r.kind, r.value)),
      h('div', { className: 'muted' }, `${KIND_LABEL[r.kind]} · ${where}`),
      r.linkedTo && h('div', { className: 'muted' }, `Linked to ${r.linkedTo}`)),
    picker(from, r),
    h('div', { className: 'actions' },
      h('button', { className: 'link', onclick: () => send({ type: 'show', rowId: r.id, from }) }, 'Show in Figma'),
      r.instances > 0 && h('button', { className: 'link', onclick: () => send({ type: 'show-main', rowId: r.id, from }) }, 'Go to main component')));
}

/** The CSS variable for a name a person typed. Tailwind reads fonts from `--font-…`, PrimeNG everything else from `--p-…`. */
const codeFor = (name: string, kind: Kind) => {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return kind === 'font-family' ? `var(--font-${slug(name.split('/').pop()!)})` : `var(--p-${slug(name)})`;
};

/** Filters, rows and the button below them. Only ticked rows are sent. */
function table(from: From, empty: string): HTMLElement[] {
  const rows = visible(from);
  const all = picks(from);
  const apply = () => send({
    type: 'apply', from,
    picks: all.map(r => {
      const c = choice(from, r);
      const t = c.target!;
      const target: Target = t.type === 'create' && c.name
        ? { type: 'create', token: { ...t.token, name: c.name, code: codeFor(c.name, r.kind) } } : t;
      return { rowId: r.id, target };
    }),
  });
  const tickable = rows.slice(0, limit[from]).filter(r => choice(from, r).target);
  const every = tickable.length > 0 && tickable.every(r => choice(from, r).on);
  const list = h('div', { className: 'list' },
    ...(rows.length ? rows.slice(0, limit[from]).map(r => rowView(from, r)) : [h('div', { className: 'empty' }, empty)]),
    rows.length > limit[from] && h('div', { className: 'empty' },
      h('button', { className: 'secondary', onclick: () => { limit[from] += LIMIT; render(); } }, `Show more (${rows.length - limit[from]} left)`)));
  const count = (kinds: Kind[]) => rowsOf(from).filter(r => !kinds.length || kinds.includes(r.kind)).length;
  return [
    h('div', { className: 'filters', style: 'padding:8px 12px' } as Props, ...FILTERS.map(([name, kinds]) =>
      h('button', { 'aria-pressed': filter[from] === name, onclick: () => { filter[from] = name; render(); } }, `${name} ${count(kinds)}`))),
    list,
    h('div', { className: 'footer' },
      h('label', {}, h('input', {
        type: 'checkbox', checked: every, disabled: !tickable.length,
        onchange: () => { for (const r of tickable) choice(from, r).on = !every; render(); },
      }), 'All shown'),
      h('span', { className: 'grow' }),
      h('button', { disabled: !all.length, onclick: apply }, `${from === 'scan' ? 'Apply' : 'Change'} ${all.length} selected`)),
  ];
}

const check = (label: string, on: boolean, set: (v: boolean) => void) =>
  h('label', {}, h('input', { type: 'checkbox', checked: on, onchange: (e: Event) => set((e.target as HTMLInputElement).checked) }), label);

/** The base font size, with the suggestion from the last scan. */
function baseControl(): HTMLElement {
  const set = (n: number) => { if (n >= 8 && n <= 32) { base = n; choices.scan.clear(); send({ type: 'base', base }); render(); } };
  const s = result?.evidence.suggested;
  return h('div', { className: 'line' },
    h('label', {}, 'Base font size', h('input', {
      type: 'number', min: '8', max: '32', step: '1', value: String(base), style: 'width:60px', onchange: (e: Event) => set(Number((e.target as HTMLInputElement).value)),
    } as Props), 'px'),
    !!s && s !== base && h('button', { className: 'secondary', onclick: () => set(s) }, `Use ${s}`),
    result && h('span', { className: 'muted' }, result.evidence.message));
}

const radio = (v: typeof where, label: string) => h('label', {}, h('input', {
  type: 'radio', name: 'where', checked: where === v, onchange: () => { where = v; render(); },
}), label);

/** Scan has two ways to work: find what is not linked, or change what is selected. */
const scanModes = () => h('div', { className: 'line' }, ...([['scan', 'Find values without a variable'], ['replace', 'Selected layers: choose another variable']] as const).map(([t, label]) =>
  h('label', {}, h('input', { type: 'radio', name: `mode-${tab}`, checked: tab === t, onchange: () => { open(t); $(t).querySelector<HTMLInputElement>('input:checked')?.focus(); } }), label)));

/** Scan: values without a variable. */
function scanView(): HTMLElement[] {
  const top = h('div', { className: 'controls' }, scanModes(),
    h('div', { className: 'line' },
      radio('selection', `Selection (${selected})`), radio('page', 'Whole page'), h('span', { className: 'grow' }),
      h('button', {
        disabled: where === 'selection' && !selected,
        onclick: () => { choices.scan.clear(); limit.scan = LIMIT; send({ type: 'scan', where, hidden, libraries }); },
      }, 'Scan')),
    h('div', { className: 'line' },
      check('Hidden layers', hidden, v => { hidden = v; }), check('Load team library variables', libraries, v => { libraries = v; })),
    baseControl());
  if (!result) return [top, h('div', { className: 'empty' }, 'Select layers or choose the whole page, then scan. Scanning changes nothing.')];
  const r = result;
  const save = (format: 'markdown' | 'json' | 'tokens', label: string) => h('button', { className: 'link', onclick: () => send({ type: 'export', format }) }, label);
  top.append(h('div', { className: 'line' },
    h('span', { className: 'muted' }, `Scanned ${r.where}: ${plural(r.layers, 'layer')}`), h('span', { className: 'grow' }),
    'Export:', save('markdown', 'Report'), save('json', 'JSON'), save('tokens', 'Tokens')));
  if (r.notices.length) {
    const by = new Map<string, string[]>();
    for (const n of r.notices) { const ids = by.get(n.message); if (ids) ids.push(n.nodeId); else by.set(n.message, [n.nodeId]); }
    top.append(h('details', {}, h('summary', {}, `To fix by hand: ${r.notices.length}`),
      ...[...by].map(([m, ids]) => h('div', { className: 'line' }, h('span', { className: 'grow' }, `${m} (${ids.length})`),
        h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: ids }) }, 'Show')))));
  }
  return [top, ...table('scan', r.rows.length ? 'Nothing in this group.' : 'Everything here is linked.')];
}

/** Scan: another variable for the selected layers. */
function replaceView(): HTMLElement[] {
  return [
    h('div', { className: 'controls' }, scanModes(),
      h('div', {}, 'Select layers in Figma, then choose the variable each value should use. Linked values can be changed too.'),
      h('div', { className: 'line' }, h('strong', {}, `${plural(selected, 'layer')} selected`),
        check('Include layers inside', deep, v => { deep = v; inspect(); }))),
    ...table('replace', selected ? 'No values to link here.' : 'Select one or more layers.'),
  ];
}

/** An SVG shown as an image cannot run scripts or add markup to the panel. */
const tile = (svg: string, alt: string) => h('span', { className: 'tile' }, svg ? h('img', { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt }) : '?');

/** Selection, page or whole file. */
const places = () => ([['selection', `Selection (${selected})`], ['page', 'Whole page'], ['file', 'Whole file']] as const).map(([v, label]) => h('label', {}, h('input', {
  type: 'radio', name: 'from', checked: (wholeFile ? 'file' : where) === v, onchange: () => { wholeFile = v === 'file'; if (v !== 'file') where = v; render(); },
}), label));

const ORIGIN: Record<UiSource['origin'], string> = {
  library: 'From another file', deleted: 'Its component was deleted', missing: 'Its component cannot be found', detached: 'Detached instance',
};
const CREATE = 'create';

/** External. */
function sourcesView(): HTMLElement[] {
  const choiceOf = (s: UiSource) => {
    let c = sourceChoices.get(s.key);
    if (!c) sourceChoices.set(s.key, (c = { on: false, to: s.to || CREATE }));
    return c;
  };
  const from = wholeFile ? 'file' : where;
  const top = h('div', { className: 'controls' }, h('div', { className: 'line' }, ...places(), h('span', { className: 'grow' }),
    h('button', { disabled: from === 'selection' && !selected, onclick: () => { sourceChoices.clear(); send({ type: 'sources', where: from }); } }, 'Find external components')));
  if (!sourceList?.where) return [top, h('div', { className: 'empty' }, 'Nothing changes until you approve it.')];
  const { sources, locals } = sourceList;
  const list = sources.filter(s => sourceFilter === 'All' || (sourceFilter === 'External') === (s.origin === 'library'));
  const on = sources.filter(s => choiceOf(s).on);
  const nameOf = new Map(locals.map(l => [l.id, l]));
  // Say what the button does when all ticked rows need the same.
  const loose = on.length > 0 && on.every(s => s.origin === 'detached'), making = on.filter(s => choiceOf(s).to === CREATE).length;
  const verb = loose && !making ? 'Attach' : loose && making === on.length ? 'Convert' : 'Replace';
  top.append(h('div', { className: 'muted' }, `Searched ${sourceList.where}: ${plural(sources.length, 'component')} not in this file, ${plural(sources.reduce((n, s) => n + s.uses, 0), 'use')}`));
  const groups: [string, number][] = [['All', sources.length], ['External', sources.filter(s => s.origin === 'library').length], ['Without main component', sources.filter(s => s.origin !== 'library').length]];
  const picker = (s: UiSource) => {
    const c = choiceOf(s);
    const option = (id: string) => { const l = nameOf.get(id); return l ? [h('option', { value: id }, `${l.name} · ${l.page}`)] : []; };
    const box = h('select', { 'aria-label': `Component for ${s.name}` }, h('option', { value: CREATE }, s.origin === 'detached' ? 'Convert to a component' : 'Create it in this file'), ...[...new Set([s.to, c.to])].filter(x => x && x !== CREATE).flatMap(option));
    fillLater(box, () => {
      for (const page of new Set(locals.map(l => l.page))) box.append(h('optgroup', { label: page }, ...locals.filter(l => l.page === page).map(l => h('option', { value: l.id }, l.name))));
      box.value = c.to;
    });
    box.value = c.to;
    box.onchange = () => { c.to = box.value; c.on = true; render(); };
    return box;
  };
  return [
    top,
    h('div', { className: 'filters', style: 'padding:8px 12px' } as Props, ...groups.map(([name, n]) => h('button', { 'aria-pressed': sourceFilter === name, onclick: () => { sourceFilter = name; render(); } }, `${name} ${n}`))),
    h('div', { className: 'list' }, ...(list.length ? list.map(s => {
      const c = choiceOf(s);
      const note = c.to === CREATE ? s.note || (s.origin === 'detached' ? 'The first one becomes the component' : '') : c.to === s.to ? s.note : 'Your choice; may change the look';
      return h('div', { className: 'part-row' },
        h('input', { type: 'checkbox', checked: c.on, 'aria-label': `Replace ${s.name}`, onchange: (e: Event) => { c.on = (e.target as HTMLInputElement).checked; render(); } }),
        h('div', {}, h('strong', {}, s.name),
          h('div', { className: 'muted' }, [ORIGIN[s.origin], plural(s.uses, 'use'), s.nested ? `${s.nested} inside other components` : '', s.locked ? `${s.locked} locked` : ''].filter(Boolean).join(', ')),
          h('div', { className: 'muted' }, h('span', { className: 'tag' }, s.prime ? `In code: ${s.prime}` : 'No PrimeNG match')),
          h('button', { className: 'link', style: 'margin-left:-4px', onclick: () => send({ type: 'show-source', key: s.key }) } as Props, 'Show in Figma')),
        h('span', { className: 'muted' }, '→'),
        h('div', { className: 'target' }, picker(s), note && h('div', { className: 'note warn' }, note)));
    }) : [h('div', { className: 'empty' }, sources.length ? 'Nothing in this group.' : 'Every component here lives in this file.')])),
    h('div', { className: 'footer' },
      check('All shown', list.length > 0 && list.every(s => choiceOf(s).on), v => { for (const s of list) choiceOf(s).on = v; render(); }),
      h('span', { className: 'grow' }),
      h('button', { disabled: !on.length, onclick: () => send({ type: 'replace-sources', picks: on.map(s => { const { to } = choiceOf(s); return { key: s.key, to: to === CREATE ? null : to }; }) }) },
        `${verb} ${on.length} selected`)),
  ];
}

const VERDICT: Record<Verdict, [string, string]> = {
  same: ['Identical', 'Only sample content or hidden layers may differ.'],
  look: ['Same build, small differences', 'Maybe a variant. Look before you replace it.'],
  part: ['Partly the same', 'Some layers differ. Compare them side by side.'],
  different: ['Different', 'Better keep both.'],
};
const MOST = 6;
const LEFT = 'Archived but still used';
const mdbOf = (id: string) => localList?.find(l => l.id === id)?.mdb ?? null;
const MATCH: [string, (c: UiCandidate) => boolean][] = [['All', () => true], ['100%', c => c.match === 100], ['80–99%', c => c.match >= 80 && c.match < 100], ['50–79%', c => c.match < 80], [LEFT, c => !!c.old], ['Your own', c => mdbOf(c.from) === null], ['MDB parts', c => mdbOf(c.from) !== null]];
const CHILDREN: [keyof Children, string][] = [['missing', 'Missing'], ['extra', 'New'], ['changed', 'Changed'], ['equal', 'Equal']];
/** The child elements in a few words, differences first. */
const childLines = (c: Children, most: number) => CHILDREN.filter(([k]) => c[k].length).map(([k, name]) => h('div', { className: k === 'equal' ? 'muted' : '' },
  h('span', { className: 'muted' }, `${name} ${c[k].length}: `), c[k].slice(0, most).join(', ') + (c[k].length > most ? ` and ${c[k].length - most} more` : '')));
const badge = (n: number) => h('span', { className: `match${n === 100 ? ' full' : ''}` }, `${n}%`);

// One element for good, so typing keeps the cursor in place.
const nameBox = h('input', { type: 'text', placeholder: 'Search by name', 'aria-label': 'Search components by name', oninput: () => render() });
const FOUND = 50;
/** The components of this file with the typed name, whether they have a duplicate or not. */
function foundByName(found: UiLocal[]): HTMLElement[] {
  const pick = (l: UiLocal, label: string, chosen: boolean, set: () => void) => h('button', { className: chosen ? '' : 'secondary', 'aria-pressed': chosen, 'aria-label': `${label}: ${l.name}`, onclick: () => { set(); variantMap = {}; render(); } }, label);
  return [
    h('div', { className: 'found-title muted' }, found.length ? `${plural(found.length, 'component')} with this name${found.length > FOUND ? `, first ${FOUND} shown` : ''}` : 'No component in this file has this name. It may be in another file: see External.'),
    ...found.slice(0, FOUND).map(l => h('div', { className: 'found' },
      h('div', {}, h('strong', {}, l.name), l.old && h('span', { className: 'tag', style: 'margin-left:6px' } as Props, l.old), h('div', { className: 'muted' }, `${l.page}. ${l.mdb ? `PrimeNG: ${l.mdb}. ` : l.mdb === null && l.level ? `Your own ${l.level}. ` : ''}`, h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: [l.id] }) }, 'Show in Figma'))),
      pick(l, 'This one goes', goes === l.id, () => { goes = l.id; }), pick(l, 'This one stays', stays === l.id, () => { stays = l.id; }))),
  ];
}

// Pairs to replace together. Only a full match is ticked in advance; without instances there is nothing to do.
const pairChoices = new Map<string, boolean>();
const isPicked = (c: UiCandidate) => c.uses > 0 && (pairChoices.get(c.from) ?? (c.match === 100 && mdbOf(c.from) === null));
const compareNow = () => send({ type: 'compare', from: goes, to: stays, map: variantMap });

/** Duplicates: the pairs found, and the search by name. */
function candidateList(): HTMLElement[] {
  const typed = nameBox.value.trim(), found = typed ? byName(localList!, typed) : [], hit = new Set(found.map(l => l.id));
  const pairs = typed ? candidates.filter(c => hit.has(c.from) || hit.has(c.to)) : candidates, rest = typed ? leftovers.filter(l => hit.has(l.id)) : leftovers;
  const nameOf = new Map(localList!.map(l => [l.id, l]));
  const trouble = (ids: string[], title: string, help: string) => ids.length > 0 && h('details', { className: 'trouble' }, h('summary', { className: 'warn' }, title), h('div', { className: 'muted' }, help),
    h('ul', {}, ...ids.map(id => h('li', {}, `${nameOf.get(id)?.name ?? ''} · ${nameOf.get(id)?.page ?? ''} `, h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: [id] }) }, 'Show in Figma')))));
  const instances = (n: number) => `${n} ${n === 1 ? 'instance' : 'instances'}`;
  // They have no pair, so they only appear in their own group.
  const alone = matchFilter !== LEFT ? [] : rest.map(l => h('div', { className: 'twin' }, h('span'), h('span', { className: 'match' }, '–'),
    h('div', {}, h('div', {}, h('strong', {}, nameOf.get(l.id)!.name), h('span', { className: 'tag', style: 'margin-left:6px' } as Props, l.old)),
      h('div', { className: 'muted' }, `${instances(l.uses)}. Nothing similar found outside the archive. `, h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: [l.id] }) }, 'Show in Figma'))),
    h('button', { className: 'secondary', 'aria-label': `Choose what replaces ${nameOf.get(l.id)!.name}`, onclick: () => { goes = l.id; stays = ''; variantMap = {}; render(); nameBox.value = ''; nameBox.focus(); } }, 'Choose what stays')));
  const picked = candidates.filter(isPicked), both = picked.find(c => picked.some(x => x.from === c.to));
  const shown = pairs.filter(c => MATCH.find(m => m[0] === matchFilter)![1](c));
  return [
    ...[trouble(broken, `${plural(broken.length, 'component set')} with errors in Figma`, 'Usually two variants have the same settings. Figma shows the error when you select the set. Instances of these sets are not replaced until it is repaired.'),
      trouble(unread, `${plural(unread.length, 'component')} could not be read`, 'They are left out of this list.')].filter((x): x is HTMLDetailsElement => !!x),
    h('div', { className: 'filters', style: 'padding:8px 12px' } as Props, ...MATCH.map(([name, test]) => h('button', { 'aria-pressed': matchFilter === name, onclick: () => { matchFilter = name; render(); } }, `${name.endsWith('%') ? `${name} match:` : name} ${pairs.filter(c => test(c)).length + (name === LEFT ? rest.length : 0)}`))),
    h('div', { className: 'list' }, ...(typed ? [...foundByName(found), h('div', { className: 'found-title muted' }, 'Possible duplicates with this name')] : []), ...alone, ...(shown.length ? shown.map(c => {
      const [from, to] = [nameOf.get(c.from)!, nameOf.get(c.to)!];
      return h('div', { className: 'twin' }, c.uses > 0 ? h('input', { type: 'checkbox', checked: isPicked(c), 'aria-label': `Replace ${from.name} with ${to.name}`, onchange: (e: Event) => { pairChoices.set(c.from, (e.target as HTMLInputElement).checked); render(); } }) : h('span'), badge(c.match),
        h('div', {}, h('div', {}, h('strong', {}, from.name), c.old && h('span', { className: 'tag', style: 'margin-left:6px' } as Props, c.old), h('span', { className: 'muted' }, ' → '), h('strong', {}, to.name)),
          h('div', { className: 'muted' }, h('span', { className: 'tag' }, from.mdb === null ? `Your own${from.level ? ` ${from.level}` : ''}` : 'MDB part'), from.mdb === null ? '' : from.mdb ? ` PrimeNG has this: ${from.mdb}. Better switch to that than merge two MDB parts.` : ' No PrimeNG match known.'),
          h('div', { className: 'muted' }, `${c.uses ? instances(c.uses) : 'Not used in this file'}${c.of > 1 ? `. ${c.reason === 'part' ? 0 : c.same} of ${c.of} variants identical` : ''}`),
          ...childLines(c.children, 3)),
        h('button', { className: 'secondary', 'aria-label': `Compare ${from.name} with ${to.name}`, onclick: () => { goes = c.from; stays = c.to; variantMap = {}; send({ type: 'compare', from: goes, to: stays, map: {} }); } }, 'Compare'));
    }) : alone.length ? [] : [h('div', { className: 'empty' }, candidates.length ? 'Nothing in this group.' : 'No possible duplicates found. You can still choose two components above.')])),
    goes && stays ? h('div', { className: 'footer' }, h('span', { className: 'grow' }, 'Both chosen. Compare them first; the Replace buttons come next.'), h('button', { onclick: compareNow }, 'Compare')) : picked.length ? h('div', { className: 'footer' },
      h('span', { className: `grow ${both ? 'warn' : 'muted'}` }, both ? `"${nameOf.get(both.to)?.name}" stays in one pair and goes in another. Untick one.` : 'Compare a pair first if you are not sure. Main components are checked before they change.'),
      h('button', { disabled: !!both, onclick: () => send({ type: 'merge-all', picks: picked.map(c => ({ from: c.from, to: c.to })) }) }, `Replace all chosen (${picked.length})`)) : h('div', { className: 'footer muted' }, `Found by content, not by name. A person decides. ${large ? `${plural(large, 'large set')} with more than 100 variants not checked. ` : ''}${ideas ? `${ideas} marked IDEA left out. ` : ''}${archived ? `${archived} archived and unused left out.` : ''}`),
  ];
}

/** Duplicates: two components side by side, first one instance and then the rest. */
function mergeView(): HTMLElement[] {
  const locals = localList ?? [];
  const reset = () => { compared = null; variantMap = {}; };
  const picker = (label: string, value: string, other: string, set: (id: string) => void) => {
    const box = h('select', { 'aria-label': label }, h('option', { value: '' }, 'Choose component…'),
      ...[...new Set(locals.map(l => l.page))].map(page => h('optgroup', { label: page }, ...locals.filter(l => l.page === page && (l.id !== other || l.id === value)).map(l => h('option', { value: l.id }, l.name)))));
    box.value = value;
    box.onchange = () => { set(box.value); reset(); render(); };
    return h('label', { style: 'display:grid;gap:4px;flex:1;min-width:0' } as Props, label, box);
  };
  const list = (secondary: boolean) => h('button', { className: secondary ? 'secondary' : '', onclick: () => { goes = stays = ''; reset(); send({ type: 'locals' }); } }, secondary ? 'Check the file again' : 'Find duplicates');
  if (!localList) return [h('div', { className: 'start' }, h('p', {}, 'Searching changes nothing. It reads the whole file, so it can take a while.'), list(false))];
  const top = h('div', { className: 'controls' },
    h('div', { className: 'line', style: 'flex-wrap:nowrap;align-items:end' } as Props, picker('This one goes', goes, stays, v => { goes = v; }), h('button', { className: 'secondary', title: 'Swap: the other one stays', 'aria-label': 'Swap which one stays', disabled: !goes && !stays, onclick: () => { [goes, stays] = [stays, goes]; const again = !!compared; reset(); if (again) send({ type: 'compare', from: goes, to: stays, map: {} }); else render(); } }, '⇄'), picker('This one stays', stays, goes, v => { stays = v; })),
    h('div', { className: 'line' }, compared && h('button', { className: 'secondary', onclick: () => { goes = stays = ''; reset(); render(); } }, 'Back to the list'), !compared && nameBox, list(true), h('span', { className: 'grow' }), h('button', { className: compared ? 'secondary' : '', disabled: !goes || !stays, onclick: compareNow }, 'Compare')));
  if (!compared) return [top, ...candidateList()];
  const c = compared;
  const same = c.pairs.filter(p => p.result?.verdict === 'same').length;
  top.append(h('div', {}, h('strong', {}, `${same} of ${plural(c.pairs.length, 'variant')} identical. `), `${c.left} ${c.left === 1 ? 'instance' : 'instances'} of "${c.fromName}" in this file. ${c.inMains ? `${c.inMains} in main components: you check those before they change. ` : ''}${c.nested ? `${c.nested} in other instances: they follow their main component, unless someone changed it there by hand. "Where they are" shows them. ` : ''}`,
    h('span', { className: 'muted' }, 'Not counted: detached instances, instances whose main component was deleted, and other files.')));
  const byList = c.pairs.filter(p => p.listed === ''), reasons = new Map<string, number>();
  for (const p of c.pairs) if (p.listed && !p.to && p.uses) reasons.set(p.listed, (reasons.get(p.listed) ?? 0) + p.uses);
  if (byList.length || reasons.size) top.append(h('div', {}, `The list from your Nx docs matched ${byList.reduce((n, p) => n + p.uses, 0)} of ${plural(c.left, 'instance')}. `, reasons.size > 0 && h('details', {}, h('summary', { className: 'warn' }, `${[...reasons.values()].reduce((a, b) => a + b, 0)} are left alone`), h('ul', { className: 'diffs' }, ...[...reasons].sort((a, b) => b[1] - a[1]).map(([why, n]) => h('li', {}, `${n}: ${why}`))))));
  if (c.warn) top.append(h('div', { className: 'warn' }, c.warn));
  if (c.settings.length) top.append(h('div', { className: 'warn' }, `"${c.toName}" has no setting ${c.settings.map(x => `"${x}"`).join(', ')}. Instances that use it are skipped.`));
  const variantOptions = (which: (v: UiCompared['variants'][number]) => boolean) => c.variants.filter(which).map(v => h('option', { value: v.id }, v.name));
  const row = (p: UiCompared['pairs'][number]) => {
    const box = h('select', { 'aria-label': `Variant that replaces ${p.name}` }, h('option', { value: '' }, 'Leave these instances alone'), ...variantOptions(v => v.id === p.to));
    fillLater(box, () => { box.append(...variantOptions(v => v.id !== p.to)); });
    box.value = p.to;
    box.onchange = () => { variantMap = { ...Object.fromEntries(c.pairs.map(x => [x.id, x.to])), [p.id]: box.value }; send({ type: 'compare', from: c.from, to: c.to, map: variantMap }); };
    const diffs = p.result?.diffs ?? [];
    const line = (d: (typeof diffs)[number]) => h('li', { className: d.kind === 'note' ? 'muted' : '' }, d.text);
    return h('div', { className: 'group' },
      h('div', { className: 'pair' }, h('strong', {}, p.name), h('span', { className: 'muted' }, '→'), box),
      h('div', {}, p.result && badge(p.result.match), p.result ? h('span', { className: 'tag' }, VERDICT[p.result.verdict][0]) : h('span', { className: 'warn' }, p.listed ? `${p.listed}. Left alone, unless you choose a variant.` : 'No variant is close enough. Choose one, or leave these instances alone.'),
        h('span', { className: 'muted' }, ` ${p.listed === '' ? 'Chosen by the list from your Nx docs. The look changes. ' : p.result ? `${VERDICT[p.result.verdict][1]} ` : ''}${p.uses} ${p.uses === 1 ? 'instance' : 'instances'}.`),
        h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: [p.id, p.to].filter(Boolean) }) }, 'Show in Figma')),
      p.places.length > 0 && h('details', {}, h('summary', {}, 'Where they are'), h('ul', { className: 'diffs' }, ...p.places.map(x => h('li', {}, `${x.ids.length} in ${x.copy ? 'copies of ' : ''}"${x.name}" · ${x.page} `,
        h('button', { className: 'link', 'aria-label': `Show the ${x.ids.length} in ${x.copy ? 'copies of ' : ''}${x.name}`, onclick: () => send({ type: 'show-nodes', nodeIds: x.ids }) }, 'Show'))))),
      p.result && p.result.match < 100 && h('div', { style: 'margin:4px 0' } as Props, ...childLines(p.result.children, 6)),
      diffs.length > 0 && h('ul', { className: 'diffs' }, ...diffs.slice(0, MOST).map(line)),
      diffs.length > MOST && h('details', {}, h('summary', {}, `${diffs.length - MOST} more`), h('ul', { className: 'diffs' }, ...diffs.slice(MOST).map(line))));
  };
  const merge = (one: boolean) => send({ type: 'merge', from: c.from, to: c.to, map: Object.fromEntries(c.pairs.map(p => [p.id, p.to])), one });
  const any = c.pairs.some(p => p.to && p.uses);
  // Our Button on both sides: nothing is replaced, only the selected button gets our icon look and spacing.
  if (c.from === c.to) return [top, h('div', { className: 'footer' }, h('span', { className: 'grow muted' }, 'Select one button in Figma. Its icon and spacing are corrected; its text stays.'), h('button', { disabled: !any, onclick: () => merge(true) }, 'Correct selected'))];
  return [top, h('div', { className: 'list' }, ...[...c.pairs].sort((a, b) => b.uses - a.uses).map(row)),
    h('div', { className: 'footer' }, h('span', { className: 'grow muted' }, !any ? (c.pairs.some(p => p.uses) ? 'To replace, first choose a variant above in a row that has instances.' : 'No instances to replace.') : c.tried ? 'Does the replaced one look right? Then do the rest.' : 'Replace one first and look at it. To choose which one, select it in Figma.'),
      h('button', { className: c.tried ? 'secondary' : '', disabled: !any, onclick: () => merge(true) }, 'Replace one'),
      h('button', { className: c.tried ? '' : 'secondary', disabled: !any || !c.tried, onclick: () => merge(false) }, 'Replace the rest'))];
}

/** Icons. */
function iconsView(): HTMLElement[] {
  const choiceOf = (i: UiIcon) => {
    let c = iconChoices.get(i.mdb);
    // Never ticked in advance: a new icon always looks different, so a person decides.
    if (!c) iconChoices.set(i.mdb, (c = { on: false, to: i.to ?? '' }));
    return c;
  };
  const from = wholeFile ? 'file' : where;
  const top = h('div', { className: 'controls' }, h('div', { className: 'line' },
    ...places(), h('span', { className: 'grow' }),
    h('button', { disabled: from === 'selection' && !selected, onclick: () => { iconChoices.clear(); send({ type: 'icons', where: from }); } }, 'Find MDB icons')));
  if (!iconList?.where) return [top, h('div', { className: 'empty' }, 'Nothing changes until you approve it.')];
  const can = (i: UiIcon) => !!choiceOf(i).to;
  const list = iconList.icons;
  const on = list.filter(i => choiceOf(i).on && can(i));
  const able = list.filter(can);
  top.append(h('div', { className: 'muted' }, `Searched ${iconList.where}: ${plural(list.length, 'MDB icon')}, ${plural(list.reduce((n, i) => n + i.mains, 0), 'component')}, ${plural(list.reduce((n, i) => n + i.uses, 0), 'use')}`));
  return [
    top,
    h('div', { className: 'list' }, ...(list.length ? list.map(i => {
      const c = choiceOf(i);
      const to = lucide(c.to);
      const box = h('select', { 'aria-label': `Lucide icon for ${i.mdb}` }, h('option', { value: '' }, 'Choose icon…'), ...LUCIDE.map(l => h('option', { value: l.name }, l.name)));
      box.value = c.to;
      box.onchange = () => { c.to = box.value; c.on = !!box.value; render(); };
      const note = c.to === (i.to ?? '') ? i.note : to && !to.inCode ? 'Not in the shop code yet' : '';
      return h('div', { className: 'icon-row' },
        h('input', { type: 'checkbox', checked: c.on && can(i), disabled: !can(i), 'aria-label': `Swap ${i.mdb}`, onchange: (e: Event) => { c.on = (e.target as HTMLInputElement).checked; render(); } }),
        tile(i.preview, `MDB ${i.mdb}`), h('span', { className: 'muted' }, '→'), to ? tile(iconSvg(to), `Lucide ${to.name}`) : h('span', { className: 'tile' }, '?'),
        h('div', {}, h('strong', {}, i.mdb),
          h('div', { className: 'muted' }, [i.mains ? plural(i.mains, 'component') : '', i.uses || !i.mains ? plural(i.uses, 'use') : '', i.nested ? `${i.nested} in instances` : '', i.locked ? `${i.locked} locked` : ''].filter(Boolean).join(', ')),
          h('button', { className: 'link', style: 'margin-left:-4px', onclick: () => send({ type: 'show-icon', mdb: i.mdb }) } as Props, 'Show in Figma')),
        h('div', {}, box, note && h('div', { className: 'note warn' }, note)));
    }) : [h('div', { className: 'empty' }, 'No MDB icons here.')])),
    h('div', { className: 'footer' },
      check('All', able.length > 0 && on.length === able.length, v => { for (const i of able) choiceOf(i).on = v; render(); }),
      h('span', { className: 'grow' }),
      h('button', { disabled: !on.length, onclick: () => send({ type: 'swap-icons', picks: on.map(i => ({ mdb: i.mdb, to: choiceOf(i).to })) }) },
        `Swap ${on.length} selected`)),
  ];
}

/** Start: what the page still needs, with the next step marked. */
function startView(): HTMLElement[] {
  const checkNow = () => { iconChoices.clear(); shadowChoices.clear(); choices.scan.clear(); send({ type: 'check' }); };
  if (!checked) return [h('div', { className: 'start' }, h('p', {}, 'See what this page still needs to match the shop.'), h('button', { onclick: checkNow }, 'Check this page'))];
  const c = checked;
  const steps: { name: string; left: number; text: string; go: string; to: Tab }[] = [
    { name: 'Icons', left: c.icons, text: c.icons ? `${plural(c.icons, 'MDB icon')} to swap` : 'No MDB icons to swap', go: 'Swap icons', to: 'icons' },
    { name: 'Variables', left: c.variables ? 0 : 1, text: c.variables ? `${plural(c.variables, 'variable')} to use` : 'This file has none yet', go: 'Create variables', to: 'setup' },
    { name: 'Colors, spacing, fonts', left: c.values, text: c.values ? `${plural(c.values, 'value')} without a variable, ${c.ready} with a sure match` : 'All linked', go: 'Link values', to: 'scan' },
    { name: 'Shadows', left: c.shadows, text: c.shadows ? `${plural(c.shadows, 'shadow')} the shop does not use as a style` : 'All shop shadows', go: 'Fix shadows', to: 'shadows' },
  ];
  const next = stale ? undefined : steps.find(s => s.left);
  const extra = c.iconsOpen ? `. ${c.iconsOpen} more without a match` : '';
  return [
    h('div', { className: 'controls' }, h('div', { className: 'line' },
      h('strong', {}, stale ? 'Something changed. Check the page again.' : next ? `Next: ${next.go.toLowerCase()}` : 'This page is done.'), h('span', { className: 'grow' }),
      h('button', { className: stale ? '' : 'secondary', onclick: checkNow }, 'Check again')),
    h('div', { className: 'muted' }, `Page "${c.where}"`)),
    h('div', { className: 'list' }, ...steps.map((s, i) => h('div', { className: `step${s === next ? ' next' : ''}` },
      h('span', { className: 'num' }, s.left ? String(i + 1) : '✓'),
      h('div', {}, h('strong', {}, s.name), h('div', { className: 'muted' }, s.text + (s.to === 'icons' ? extra : ''))),
      s.left > 0 && h('button', { className: s === next ? '' : 'secondary', onclick: () => open(s.to) }, s.go)))),
  ];
}

/** One kind of change: what, the old value and the new one, with their colors. */
function changeView(c: PackageChange): HTMLElement {
  const value = (v: PackageChange['to']) => [isColor(v) && h('i', { className: 'dot', style: `background:${css(v)}` } as Props), typeof v === 'number' ? String(Math.round(v * 100) / 100) : showValue(undefined, v)];
  return h('li', {}, h('span', {}, c.what), h('span', { className: 'from-to' }, ...value(c.from), ' → ', ...value(c.to), h('span', { className: 'muted' }, ` ${c.count}×`)));
}

/** Migrate. */
function migrateView(): HTMLElement[] {
  const look = () => send({ type: 'package' });
  const p = pack;
  if (!p) return [h('div', { className: 'start' }, h('p', {}, 'See what the PrimeNG button still needs. Checking changes nothing.'), h('button', { onclick: look }, 'Check the button'))];
  const top = (text: string, bad = false) => h('div', { className: 'controls' }, h('div', { className: 'line' }, h('strong', { className: bad ? 'bad' : '' }, text), h('span', { className: 'grow' }), h('button', { className: 'secondary', onclick: look }, 'Check again')));
  if (p.stop) return [top(p.stop, true)];
  const left = (s: typeof p.steps[number]) => !s.id || s.open.length > 0;
  const next = p.steps.find(left), ready = !next;
  const list = (title: string, changes: PackageChange[]) => changes.length > 0 && h('details', {}, h('summary', {}, title), h('ul', {}, ...changes.map(changeView)));
  return [
    top(next ? `Next: ${next.title.toLowerCase()}` : 'The button is ready.'),
    h('div', { className: 'list' }, ...p.steps.map((s, i) => h('div', { className: `step${s === next ? ' next' : ''}` },
      h('span', { className: 'num' }, left(s) ? String(i + 1) : '✓'),
      h('div', {}, h('strong', {}, s.title), h('div', { className: 'muted' }, `"${s.name}": ${!s.id ? 'will be made' : s.open.length ? 'not finished' : 'done'}`),
        list(s.id ? 'What will change' : 'What will differ from the normal one', s.open), list('Changed in the last run', s.done)),
      s.id && h('button', { className: 'secondary', onclick: () => send({ type: 'show-nodes', nodeIds: [s.id] }) }, 'Show in Figma'))),
    h('div', { className: `step${ready ? ' next' : ''}` }, h('span', { className: 'num' }, String(p.steps.length + 1)),
      h('div', {}, h('strong', {}, 'Replace the old buttons'), h('div', { className: 'muted' }, 'One first, then the rest. You check every main component.')),
      h('button', { className: ready ? '' : 'secondary', disabled: !ready, onclick: () => open('merge') }, 'Open Duplicates'))),
    h('div', { className: 'footer' }, h('span', { className: 'grow muted' }, ready ? 'Nothing to do here.' : 'Only what is open changes.'),
      h('button', { disabled: ready, onclick: () => send({ type: 'run-package' }) }, 'Prepare button')),
  ];
}

const shade = (css: string) => h('span', { className: 'shade' }, h('i', { style: `box-shadow:${css || 'none'}` } as Props));

/** Shadows. */
function shadowsView(): HTMLElement[] {
  const choiceOf = (s: UiShadow) => {
    let c = shadowChoices.get(s.key);
    if (!c) shadowChoices.set(s.key, (c = { on: false, to: s.to ?? '' }));
    return c;
  };
  const top = h('div', { className: 'controls' }, h('div', { className: 'line' },
    radio('selection', `Selection (${selected})`), radio('page', 'Whole page'), h('span', { className: 'grow' }),
    h('button', { disabled: where === 'selection' && !selected, onclick: () => { shadowChoices.clear(); send({ type: 'shadows', where }); } }, 'Find shadows')));
  if (!shadowList?.where) return [top, h('div', { className: 'empty' }, 'Nothing changes until you approve it.')];
  const list = shadowList.shadows;
  const can = (s: UiShadow) => !!choiceOf(s).to;
  const able = list.filter(can), on = able.filter(s => choiceOf(s).on);
  top.append(h('div', { className: 'muted' }, `Searched ${shadowList.where}: ${plural(list.length, 'shadow')} to check`));
  return [
    top,
    h('div', { className: 'list' }, ...(list.length ? list.map(s => {
      const c = choiceOf(s);
      const box = h('select', { 'aria-label': `Shop shadow for ${s.css}` }, h('option', { value: '' }, 'Choose shadow…'),
        ...SHADOWS.map(x => h('option', { value: x.name }, `shadow-${x.name}`)), h('option', { value: NO_SHADOW }, 'No shadow'));
      box.value = c.to;
      box.onchange = () => { c.to = box.value; c.on = !!box.value; render(); };
      const own = c.to === (s.to ?? '');
      const to = shadowNamed(c.to);
      const note = own ? s.note : 'Your choice; changes the look';
      return h('div', { className: 'icon-row' },
        h('input', { type: 'checkbox', checked: c.on && can(s), disabled: !can(s), 'aria-label': `Change ${s.css}`, onchange: (e: Event) => { c.on = (e.target as HTMLInputElement).checked; render(); } }),
        shade(s.css), h('span', { className: 'muted' }, '→'), shade(to ? shadowCss(to.layers) : ''),
        h('div', {}, h('strong', {}, s.style || 'No style'),
          h('div', { className: 'muted' }, [plural(s.uses, 'layer'), s.instances ? `${s.instances} in instances` : '', s.locked ? `${s.locked} locked` : ''].filter(Boolean).join(', ')),
          h('button', { className: 'link', style: 'margin-left:-4px', onclick: () => send({ type: 'show-shadow', key: s.key }) } as Props, 'Show in Figma')),
        h('div', {}, box, note && h('div', { className: `note ${own && s.exact ? 'muted' : 'warn'}` }, note)));
    }) : [h('div', { className: 'empty' }, 'All shadows here are shop shadows.')])),
    h('div', { className: 'footer' },
      check('All', able.length > 0 && on.length === able.length, v => { for (const s of able) choiceOf(s).on = v; render(); }),
      h('span', { className: 'grow' }),
      h('button', { disabled: !on.length, onclick: () => send({ type: 'link-shadows', picks: on.map(s => ({ key: s.key, to: choiceOf(s).to })) }) }, `Change ${on.length} selected`)),
  ];
}

/** MDB map. */
function partsView(): HTMLElement[] {
  const noteOf = (p: UiPart, use: string, shop: string) => partNote({ name: p.name, rule: p.rule, use: p.use, shop: p.shop }, use, shop);
  const choiceOf = (p: UiPart) => {
    let c = partChoices.get(p.name);
    // Start from what was approved earlier, so writing again does not undo a person's own answer.
    const line = (label: string) => new RegExp(`^${label}: (.*)$`, 'm').exec(p.written)?.[1] ?? '';
    if (!c) partChoices.set(p.name, (c = p.written ? { on: false, use: line('Use'), shop: line('Shop code') } : { on: false, use: p.use, shop: p.shop }));
    return c;
  };
  const top = h('div', { className: 'controls' }, h('div', { className: 'line' },
    radio('selection', `Selection (${selected})`), radio('page', 'Whole page'), h('span', { className: 'grow' }),
    h('button', { disabled: where === 'selection' && !selected, onclick: () => { partChoices.clear(); send({ type: 'parts', where }); } }, 'Find MDB components')));
  if (!partList?.where) return [top, h('div', { className: 'empty' }, 'Searching changes nothing.')];
  const list = partList.parts;
  const written = (p: UiPart) => { const c = choiceOf(p); return !!p.written && p.written === noteOf(p, c.use, c.shop); };
  const can = (p: UiPart) => p.mains > 0 && !!choiceOf(p).use.trim() && !written(p);
  const able = list.filter(can), on = able.filter(p => choiceOf(p).on);
  top.append(h('div', { className: 'muted' }, `Searched ${partList.where}: ${plural(list.length, 'MDB component')}, ${list.filter(written).length} with a description`));
  return [
    top,
    h('div', { className: 'list' }, ...(list.length ? list.map(p => {
      const c = choiceOf(p);
      const field = (label: string, key: 'use' | 'shop') => [h('span', { className: 'muted' }, label), h('input', {
        type: 'text', value: c[key], placeholder: key === 'shop' ? 'None found' : '', 'aria-label': `${label} for ${p.name}`,
        onchange: (e: Event) => { c[key] = (e.target as HTMLInputElement).value.replace(/\s+/g, ' ').trim(); render(); },
      })];
      const warn = p.warn || (p.unsure ? 'Not on an MDB page. It may be your own component with the same name' : '');
      return h('div', { className: 'part-row' },
        h('input', { type: 'checkbox', checked: c.on && can(p), disabled: !can(p), 'aria-label': `Write description for ${p.name}`, onchange: (e: Event) => { c.on = (e.target as HTMLInputElement).checked; render(); } }),
        h('div', {}, h('strong', {}, p.name),
          h('div', { className: 'muted' }, h('span', { className: 'tag' }, p.rule ? 'Nx rule' : 'Suggestion'), p.uses ? ` ${plural(p.uses, 'use')} here` : ''),
          h('button', { className: 'link', style: 'margin-left:-4px', onclick: () => send({ type: 'show-part', name: p.name }) } as Props, 'Show in Figma')),
        h('span', { className: 'muted' }, '→'),
        h('div', {}, h('div', { className: 'fields' }, ...field('Use', 'use'), ...field('Shop', 'shop')),
          written(p) ? h('div', { className: 'note muted' }, 'Description written') : !p.mains ? h('div', { className: 'note muted' }, 'Kept in a library file; write it there') : null,
          warn && h('div', { className: 'note warn' }, warn)));
    }) : [h('div', { className: 'empty' }, 'No MDB components here.')])),
    h('div', { className: 'footer' },
      check('All', able.length > 0 && on.length === able.length, v => { for (const p of able) choiceOf(p).on = v; render(); }),
      h('span', { className: 'grow' }),
      h('button', { disabled: !on.length, onclick: () => send({ type: 'write-notes', picks: on.map(p => ({ name: p.name, use: choiceOf(p).use, shop: choiceOf(p).shop })) }) },
        `Write ${plural(on.length, 'description')}`)),
  ];
}

/** Build. */
function buildView(): HTMLElement[] {
  const pick = (set: Set<string>, all: string[]) => all.map(x => check(x, set.has(x), v => { if (v) set.add(x); else set.delete(x); render(); }));
  const count = buttonSpecs([...sevOn], [...varOn]).length;
  const color = (t?: string) => (t ? String(tokenOf(t).value) : 'transparent');
  const sample = (sev: string, v: string) => {
    const s = buttonSpec(sev, v, 'normal', 'normal');
    return h('i', { style: `background:${color(s.background)};border-color:${color(s.border)};color:${color(s.color)}` } as Props, sev);
  };
  return [
    h('div', { className: 'list' }, h('div', { className: 'build' },
      h('div', {}, h('strong', {}, 'Button'), h('div', { className: 'muted' }, 'Same names and values as PrimeNG in the shop: severity, variant, size, label, icon, iconPos.')),
      h('div', { className: 'line' }, h('strong', {}, 'severity'), ...pick(sevOn, SEVERITIES)),
      h('div', { className: 'line' }, h('strong', {}, 'variant'), ...pick(varOn, VARIANTS)),
      count > 0 && h('div', { className: 'samples' }, ...VARIANTS.filter(v => varOn.has(v)).map(v => h('div', { className: 'line' }, ...SEVERITIES.filter(x => sevOn.has(x)).map(x => sample(x, v))))))),
    h('div', { className: 'footer' }, h('span', { className: 'muted' }, buttonThere ? 'Button is in this file. Updating also resets its variables to the shop values.' : 'Three sizes, five states and two icon sides of each.'), h('span', { className: 'grow' }),
      h('button', { disabled: !count, onclick: () => send({ type: 'build-button', severities: [...sevOn], variants: [...varOn] }) }, `${buttonThere ? 'Update' : 'Build'} Button (${count})`)),
  ];
}

/** Standard set. */
function setupView(): HTMLElement[] {
  const palettes = [...(plan?.palettes ?? []), ...Object.keys(PALETTES).filter(p => !plan?.palettes.includes(p))];
  const pick = (label: string, value: string, set: (v: string) => void) => {
    const s = h('select', { onchange: (e: Event) => { set((e.target as HTMLSelectElement).value); askPlan(); } },
      ...palettes.map(p => h('option', { value: p }, plan?.palettes.includes(p) ? `${p} (this file)` : p)));
    s.value = value;
    return h('label', {}, label, s);
  };
  const groups = [...new Set(plan?.items.map(i => i.group) ?? [])];
  const missing = (g: string) => plan!.items.filter(i => i.group === g && i.status === 'missing');
  const names = groups.filter(g => groupsOn.has(g)).flatMap(g => missing(g).map(i => i.token.name));
  return [
    h('div', { className: 'controls' },
      h('div', {}, 'Fill the gaps with PrimeNG and Tailwind variables. Ones your file already covers are reused. Scan again afterwards to match layers to the semantic roles.'),
      h('div', { className: 'line' }, pick('Primary', primary, v => { primary = v; primaryChosen = true; }), pick('Surface', surface, v => { surface = v; }),
        h('span', { className: 'muted' }, `Base ${base}px, light mode`))),
    h('div', { className: 'list' }, ...groups.map(g => {
      const items = plan!.items.filter(i => i.group === g);
      const m = missing(g), bad = items.filter(i => i.status === 'conflict');
      return h('div', { className: 'group' },
        h('label', {}, h('input', {
          type: 'checkbox', checked: groupsOn.has(g) && !!m.length, disabled: !m.length,
          onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) groupsOn.add(g); else groupsOn.delete(g); render(); },
        }), h('strong', {}, g), h('span', { className: 'muted' }, m.length ? `${m.length} missing of ${items.length}` : 'complete')),
        bad.length > 0 && h('div', { className: 'warn', style: 'margin-left:24px' } as Props, `${bad.length} exist with another value and are left alone`),
        h('details', {}, h('summary', {}, 'Details'), h('ul', {}, ...items.map(i => h('li', {},
          h('span', {}, i.token.name + (i.token.alias ? ` → ${i.token.alias}` : ` · ${showValue(undefined, i.token.value)}`)),
          h('span', { className: i.status === 'conflict' ? 'warn' : 'muted' },
            i.status === 'missing' ? 'missing' : i.status === 'conflict' ? 'other value' : i.by === i.token.name ? 'in file' : `covered by ${i.by}`))))));
    })),
    h('div', { className: 'footer' }, h('span', { className: 'grow muted' }, 'Roles also create the palette colors they point at.'),
      h('button', { disabled: !names.length, onclick: () => send({ type: 'create', names, primary, surface }) }, `Create ${names.length} variables`)),
  ];
}

/** Variables. */
function healthView(): HTMLElement[] {
  const issues = result?.health ?? [];
  const fixable = issues.filter(i => i.fix);
  const on = fixable.filter(i => fixesOn.has(i.key));
  return [
    h('div', { className: 'controls' }, h('div', {}, 'Variables in this file that do not map cleanly to code. Renaming keeps every existing link. If this file is a published library, tell its users before you publish.')),
    h('div', { className: 'list' }, ...(issues.length ? issues.map(i => h('div', { className: 'group' },
      h('label', {}, h('input', {
        type: 'checkbox', checked: fixesOn.has(i.key), disabled: !i.fix, 'aria-label': `${i.advice}: ${i.variable}`,
        onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) fixesOn.add(i.key); else fixesOn.delete(i.key); render(); },
      }), h('strong', {}, i.variable)),
      h('div', { className: 'muted', style: 'margin-left:22px' } as Props, `${i.problem}. ${i.advice}.`)))
      : [h('div', { className: 'empty' }, result ? 'No problems found in the variables.' : 'Run a scan first.')])),
    h('div', { className: 'footer' },
      check('All', fixable.length > 0 && on.length === fixable.length, v => { fixesOn.clear(); if (v) fixable.forEach(i => fixesOn.add(i.key)); render(); }),
      h('span', { className: 'grow' }),
      h('button', { disabled: !on.length, onclick: () => send({ type: 'fix', keys: on.map(i => i.key) }) }, `Apply ${on.length} fixes`)),
  ];
}

/** CHANGELOG.md, put in by build.mjs. */
declare const RELEASES: { version: string; date: string; items: string[] }[];
$('tab-news').textContent = `Changelog ${RELEASES[0].version}`;

const newsView = (): HTMLElement[] => [h('div', { className: 'list' }, ...RELEASES.map((r, i) => h('div', { className: 'release' },
  h('strong', {}, r.version), h('span', { className: 'muted' }, ` ${r.date}${i ? '' : ', this version'}`),
  h('ul', {}, ...r.items.map(t => h('li', {}, t))))))];

// Every tab but the changelog has help; leaving one out does not compile.
const helpFor: Record<Exclude<Tab, 'news'>, Help> = HELP;
let helpOpen = false;
/** The line on top of a tab, and its help when it is open. */
function helpView(t: Exclude<Tab, 'news'>): HTMLElement {
  const { what, steps, changes } = helpFor[t];
  return h('div', { className: 'help' },
    h('div', { className: 'line' }, h('span', { className: 'grow' }, what),
      h('button', { className: 'ask', title: 'Help', 'aria-label': 'Help for this tab', 'aria-expanded': helpOpen, onclick: () => { helpOpen = !helpOpen; render(); } }, '?')),
    helpOpen && h('div', { className: 'answer' }, h('ol', {}, ...steps.map(s => h('li', {}, s))), h('div', {}, h('strong', {}, 'What changes: '), changes)));
}

/** Draws the open tab again. Keeps scroll position, open details and focus, so nothing jumps. */
function render() {
  const view = { start: startView, migrate: migrateView, sources: sourcesView, merge: mergeView, shadows: shadowsView, scan: scanView, replace: replaceView, icons: iconsView, parts: partsView, build: buildView, setup: setupView, health: healthView, news: newsView }[tab];
  const box = $(tab);
  const top = box.querySelector('.list')?.scrollTop ?? 0;
  const open = [...box.querySelectorAll('details')].map(d => d.open);
  const focus = [...box.querySelectorAll('button,input,select')].indexOf(document.activeElement!);
  box.replaceChildren(...(tab === 'news' ? [] : [helpView(tab)]), ...view());
  box.querySelectorAll('details').forEach((d, i) => { d.open = open[i] ?? false; });
  const list = box.querySelector('.list');
  if (list) list.scrollTop = top;
  if (focus >= 0) (box.querySelectorAll('button,input,select')[focus] as HTMLElement | undefined)?.focus({ preventScroll: true });
}

/** Asks for the values of the selected layers, or remembers to ask once the plugin is free. */
function inspect() {
  if (isBusy) { inspectLater = true; return; }
  isBusy = true;
  choices.replace.clear();
  send({ type: 'inspect', deep });
}
/** Asks which standard variables are missing. */
function askPlan() { send({ type: 'plan', primary, surface }); }

/** Switches to a tab. */
function open(next: Tab) {
  if (tab === 'replace' && next !== 'replace') send({ type: 'stop-inspect' });
  if (next !== tab) helpOpen = false;
  tab = next;
  for (const t of ['start', 'migrate', 'sources', 'merge', 'scan', 'replace', 'icons', 'shadows', 'parts', 'build', 'setup', 'health', 'news'] as Tab[]) {
    $(t).hidden = t !== next;
    if (t === 'replace') continue;
    const on = t === (next === 'replace' ? 'scan' : next);
    $(`tab-${t}`).setAttribute('aria-selected', String(on));
    $(`tab-${t}`).tabIndex = on ? 0 : -1;
  }
  if (next === 'replace') inspect();
  if (next === 'setup') askPlan();
  if (next === 'build') send({ type: 'build-info' });
  render();
}

/** Shown before any main component changes. Nothing is ticked in advance: a person checks each one. */
function review(m: Extract<ToUi, { type: 'review' }>) {
  const on = new Set<string>();
  const box = $('review');
  const behind = (off: boolean) => { for (const e of document.querySelectorAll('nav, main')) (e as HTMLElement).inert = off; };
  const close = () => { box.hidden = true; box.replaceChildren(); behind(false); };
  const cancel = () => { close(); if (tab === 'replace') inspect(); };
  box.onkeydown = e => { if (e.key === 'Escape') cancel(); };
  behind(true);
  const button = h('button', { onclick: () => { close(); send({ ...m.request, mains: [...on] }); } });
  const label = () => {
    button.textContent = [m.plain ? plural(m.plain, 'plain layer') : '', on.size ? plural(on.size, 'main component') : ''].filter(Boolean).join(' and ').replace(/^/, 'Change ');
    button.disabled = !m.plain && !on.size;
    if (button.disabled) button.textContent = 'Tick what may change';
  };
  label();
  box.replaceChildren(h('div', { className: 'controls' }, h('strong', { id: 'review-title' }, `Check first: ${plural(m.mains.length, 'main component')} would change`),
    h('div', {}, 'Every instance follows its main component. Look at each one, then tick the ones that may change. The others stay as they are.')),
  h('div', { className: 'list' }, ...m.mains.map(x => h('div', { className: 'group' },
    h('label', {}, h('input', { type: 'checkbox', onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) on.add(x.id); else on.delete(x.id); label(); } }), h('strong', {}, x.name)),
    h('div', { className: 'muted', style: 'margin-left:22px' } as Props, `${x.page}. ${plural(x.layers, 'layer')} to change${x.copies === null ? '' : `, ${x.copies} ${x.copies === 1 ? 'instance follows' : 'instances follow'}`}`),
    h('div', { style: 'margin-left:22px' } as Props, x.what.slice(0, 4).join(', ') + (x.what.length > 4 ? ` and ${x.what.length - 4} more` : '')),
    h('button', { className: 'link', style: 'margin-left:18px', onclick: () => send({ type: 'show-nodes', nodeIds: [x.id] }) } as Props, 'Show in Figma')))),
  h('div', { className: 'footer' }, h('span', { className: 'grow muted' }, 'Instances are never overridden, except an icon in our Button.'), h('button', { className: 'secondary', onclick: cancel }, 'Cancel'), button));
  box.hidden = false;
  box.querySelector('input')?.focus();
}

/** The line on top: what happened, what to look at, and what was skipped. */
function message(text: string, skipped: SkipGroup[] = [], bad = false, look: SkipGroup[] = []) {
  const box = $('message');
  box.hidden = false;
  box.replaceChildren(
    h('div', { className: 'top' }, h('span', { className: bad ? 'bad' : '' }, text),
      h('button', { className: 'link', 'aria-label': 'Close message', onclick: () => { box.hidden = true; } }, 'Close')),
    ...([['Please check:', look], ['Skipped:', skipped]] as const).flatMap(([title, list]) => (list.length ? [h('div', { className: 'warn' }, title), h('ul', {}, ...list.map(s => h('li', {}, `${s.reason}${s.nodeIds.length ? ` (${plural(s.count, 'layer')}) ` : ''}`,
      s.nodeIds.length > 0 && h('button', { className: 'link', onclick: () => send({ type: 'show-nodes', nodeIds: s.nodeIds }) }, 'Show'))))] : [])));
}

window.onmessage = (e: MessageEvent) => {
  const m = e.data?.pluginMessage as ToUi | undefined;
  if (!m) return;
  switch (m.type) {
    case 'selection':
      selected = m.count;
      // Looking at a main component must not replace the list the person is about to approve.
      if (tab === 'replace' && $('review').hidden) inspect();
      break;
    case 'busy':
      isBusy = true;
      $('busy').hidden = false; $('busy-text').textContent = m.text; $('cancel').hidden = !m.cancellable;
      return;
    case 'idle':
      isBusy = false;
      $('busy').hidden = true;
      if (inspectLater) { inspectLater = false; if (tab === 'replace' && $('review').hidden) inspect(); }
      return;
    case 'review': review(m); return;
    case 'error': message(m.text, [], true); break;
    case 'done': message(m.text, m.skipped, false, m.check); sourceChoices.clear(); fixesOn.clear(); choices.scan.clear(); choices.replace.clear(); iconChoices.clear(); partChoices.clear(); shadowChoices.clear(); stale = true; break;
    case 'build-info': buttonThere = m.exists; break;
    case 'package': pack = m; break;
    case 'checked': checked = m.page; stale = false; where = 'page'; wholeFile = false; break;
    case 'shadows': shadowList = m; break;
    case 'parts': partList = m; break;
    case 'icons': iconList = m; break;
    case 'sources': sourceList = m; break;
    case 'locals': pairChoices.clear(); localList = m.locals; candidates = m.candidates; leftovers = m.leftovers; large = m.large; ideas = m.ideas; archived = m.archived; broken = m.broken; unread = m.unread; break;
    case 'left': for (const c of candidates) c.uses = m.left[c.from] ?? c.uses; pairChoices.clear(); break;
    case 'compared': {
      compared = m.compared;
      const row = compared && candidates.find(c => c.from === compared!.from);
      if (row) row.uses = compared!.left;
      break;
    }
    case 'result': result = m; setVars(m.vars); base = m.base; break;
    case 'inspected': inspected = m; setVars(m.vars); break;
    case 'plan': {
      plan = m;
      // Prefer the brand palette this file already has over PrimeNG's default green.
      const own = m.palettes.find(p => /brand|primary/i.test(p));
      if (own && !primaryChosen) { primary = own; primaryChosen = true; askPlan(); }
      break;
    }
    case 'file': {
      const url = URL.createObjectURL(new Blob([m.content], { type: 'text/plain' }));
      h('a', { href: url, download: m.name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
  }
  render();
};

$('cancel').onclick = () => send({ type: 'cancel' });
const tabs: Tab[] = ['start', 'migrate', 'sources', 'merge', 'scan', 'icons', 'shadows', 'parts', 'build', 'setup', 'health', 'news'];
for (const t of tabs) {
  $(`tab-${t}`).onclick = () => open(t);
  $(`tab-${t}`).onkeydown = e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const next = tabs[(tabs.indexOf(t) + d + tabs.length) % tabs.length];
    open(next); $(`tab-${next}`).focus();
  };
}
open('start');
send({ type: 'ready' });
