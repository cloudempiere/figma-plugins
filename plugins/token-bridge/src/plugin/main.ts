/** Start of the plugin. Receives what a person asked in the panel, does it, and reports back, one request at a time. */

import { baseEvidence } from '../core/basesize';
import { sameValue, showValue } from '../core/color';
import { reportJson, reportMarkdown, tokensJson } from '../core/export';
import { checkHealth, type HealthIssue } from '../core/health';
import { matchIcon } from '../core/icons';
import { retired } from '../core/status';
import { buildRows } from '../core/match';
import { buttonSpecs } from '../core/button';
import { BUTTON_PACKAGE, type PackageChange } from '../core/package';
import { partOf } from '../core/parts';
import { filePalettes, standardPlan } from '../core/plan';
import { matchShadow } from '../core/shadows';
import { DEFAULT_BASE, standardTokens } from '../core/standard';
import type { Notice, Row, Token, Usage, VarInfo } from '../core/types';
import type { Change, SkipGroup, ToPlugin, ToUi, UiPlace, UiRow, Where } from '../messages';
import { linkAll, type Skip } from './apply';
import { buildButton, buttonExists, knownSet } from './build';
import { fileIcons, findIcons, ownIcon, redrawsFor, stillMdb, swapIcons, type FileIcons, type IconGroup } from './icons';
import { locate } from './mains';
import { comparePair, detect, mergeUses, usesOf, whyNot, type Compared, type VariantMap, inMain, clash, likeUses, type Use } from './merge';
import { readPackage, runPackage, valuesToChange, type PackageState } from './package';
import { LONG_SLICE_MS, pacer, reasonOf } from './pace';
import { findParts, writeNotes, writtenNote, type PartGroup, onMdbPage } from './parts';
import { findShadows, linkShadows, type ShadowGroup } from './shadows';
import { readNode, scan } from './scan';
import { findSources, isNested, localComponents, nothingFound, ownerOf, replaceSources, suggestLocal, type SourceGroup, variantsOf } from './sources';
import { VariableStore } from './variables';

const store = new VariableStore();
let base = DEFAULT_BASE;
let usages: Usage[] = [];
let notices: Notice[] = [];
let rows: Row[] = [];
let health: HealthIssue[] = [];
let replaceRows: Row[] = [];
let layers = 0;
let scanned = new Set<string>();
let last: { rootIds: string[]; pageId: string; label: string; hidden: boolean } | null = null;
type Place = { rootIds: string[]; label: string; file?: boolean };
let icons: IconGroup[] = [];
/** The file's own icons, read with the list of components. */
let ownIcons: FileIcons = new Map();
let iconPlace: Place | null = null;
let parts: PartGroup[] = [];
let partPlace: Place | null = null;
let shadows: ShadowGroup[] = [];
let shadowPlace: Place | null = null;
let sources: SourceGroup[] = [];
let sourcePlace: Place | null = null;
/** The choices with which one copy was replaced, so the rest may follow. */
let tried = '';
/** What was selected when the check screen opened: looking at a main component there selects something else. */
let aimed: string[] = [];
/** What the last run of Migrate changed, by component name. */
let packed: Record<string, PackageChange[]> = {};
let inspecting: { deep: boolean } | null = null;
let cancelled = false;
let inspectRunning = false;
let queue: Promise<void> = Promise.resolve();

const send = (m: ToUi) => figma.ui.postMessage(m);

const uiRow = (r: Row): UiRow => {
  const count = (f: (u: Usage) => boolean) => new Set(r.usages.filter(f).map(u => u.nodeId)).size;
  const linked = r.usages[0].linked;
  return {
    id: r.id, kind: r.kind, value: r.value, target: r.target, exact: r.exact, confident: r.confident, note: r.note,
    alternatives: r.alternatives, layers: count(() => true), instances: count(u => u.inInstance), locked: count(u => u.locked), scope: r.usages[0].scope,
    linkedTo: linked && (linked === 'style' ? 'a style' : store.get(linked)?.name ?? 'a variable'),
  };
};

/** Works out the rows again and shows them. */
function sendResult() {
  rows = buildRows(usages, store.infos, base);
  health = checkHealth(store.infos, base);
  send({
    type: 'result', rows: rows.map(uiRow), notices, health, vars: store.infos, base, evidence: baseEvidence(usages), layers, where: last?.label ?? '',
  });
}

/** A value that still has to be linked. */
const open = (u: Usage) => !u.linked && u.value !== 0;

/** Reads the layers and shows the result. False when it was cancelled; the earlier result then stays. */
async function runScan(roots: readonly SceneNode[], hidden: boolean): Promise<boolean> {
  figma.skipInvisibleInstanceChildren = !hidden;
  cancelled = false;
  // Linked values are read too, so library variables in use become candidates.
  const found = await scan(roots, { hidden, linked: true, deep: true },
    n => send({ type: 'busy', text: `Scanning… ${n} layers`, cancellable: true }), () => cancelled);
  if (found.cancelled) return false;
  await store.refresh();
  await store.addLinked(found.usages);
  usages = found.usages.filter(open);
  scanned = found.ids;
  notices = found.notices;
  layers = found.layers;
  sendResult();
  return true;
}

/** The layers to start from. For a page, everything on it. */
async function rootsOf(ids: string[]): Promise<SceneNode[]> {
  const nodes = await Promise.all(ids.map(id => figma.getNodeByIdAsync(id)));
  return nodes.flatMap(n => (!n ? [] : n.type === 'PAGE' ? [...n.children] : [n as SceneNode]));
}

const inComponent = (node: SceneNode) => {
  for (let n: any = node; n && n.type !== 'PAGE'; n = n.parent) if (n.type === 'COMPONENT') return true;
  return false;
};

/** Brings the scan up to date after a change, reading only the layers that changed when that is enough. */
async function update(touched: Set<SceneNode>) {
  if (!last) return;
  const mine = [...touched].filter(n => !n.removed && scanned.has(n.id));
  const ids = new Set(mine.map(n => n.id));
  usages = usages.filter(u => !ids.has(u.nodeId));
  notices = notices.filter(n => !ids.has(n.nodeId));
  const rest = pacer();
  for (const node of mine) {
    if (node.removed) continue;
    const found: Usage[] = [];
    readNode(node, { hidden: last.hidden, linked: true, deep: false }, found, notices);
    for (const u of found) if (open(u)) usages.push(u);
    await rest();
  }
  await store.refresh();
  sendResult();
  // A change in a main component also changes its instances, so those need a full scan.
  if ([...touched].some(n => !n.removed && inComponent(n))) await runScan(await rootsOf(last.rootIds), last.hidden);
}

/** What the selected layers hold now, linked or not, one row per value. */
async function inspect() {
  if (!inspecting) return;
  cancelled = false;
  inspectRunning = true;
  figma.skipInvisibleInstanceChildren = false;
  const found = await scan(figma.currentPage.selection, { hidden: true, linked: true, deep: inspecting.deep },
    n => send({ type: 'busy', text: `Reading… ${n} layers`, cancellable: true }), () => cancelled).finally(() => { inspectRunning = false; });
  if (found.cancelled) {
    // Never leave rows on screen that belong to an earlier selection.
    replaceRows = [];
    return send({ type: 'inspected', rows: [], vars: store.infos, base, layers: 0 });
  }
  await store.refresh();
  await store.addLinked(found.usages);
  const map = new Map<string, Row>();
  for (const u of found.usages) {
    const id = [u.kind, showValue(u.kind, u.value), u.linked ?? ''].join('|');
    const row = map.get(id);
    if (row) row.usages.push(u);
    else map.set(id, { id, kind: u.kind, value: u.value, usages: [u], target: null, exact: false, confident: false, note: '', alternatives: [] });
  }
  replaceRows = [...map.values()];
  send({ type: 'inspected', rows: replaceRows.map(uiRow), vars: store.infos, base, layers: found.layers });
}

/** Shows the icons found, each with its suggestion. */
function sendIcons(where: string) {
  send({
    type: 'icons', where, icons: icons.map(g => ({
      mdb: g.mdb, preview: g.preview, ...matchIcon(g.mdb), mains: g.uses.filter(u => u.main).length, uses: g.uses.filter(u => !u.main).length,
      nested: g.uses.filter(u => !u.main && u.nested).length, locked: g.uses.filter(u => u.locked).length,
    })),
  });
}

/** Finds the icons, in the whole file one page at a time. */
async function searchIcons(place: Place) {
  iconPlace = place;
  cancelled = false;
  figma.skipInvisibleInstanceChildren = true;
  const found = { groups: new Map<string, IconGroup>(), seen: new Set<string>() };
  // One page at a time: a page has to be loaded before its layers can be read.
  const pages = place.file ? place.rootIds.map(id => [id]) : [place.rootIds];
  icons = [];
  for (const [i, ids] of pages.entries()) {
    const progress = (n: number) => send({ type: 'busy', text: `${place.file ? `Page ${i + 1} of ${pages.length}` : 'Looking for icons'}… ${n} found`, cancellable: true });
    progress(found.seen.size);
    if (place.file) {
      const page = await figma.getNodeByIdAsync(ids[0]);
      if (page?.type !== 'PAGE') continue;
      await page.loadAsync();
    }
    const result = await findIcons(await rootsOf(ids), progress, () => cancelled, found);
    if (result.cancelled || cancelled) {
      // Half a list would look like a complete one.
      icons = [];
      figma.notify('Search cancelled');
      return sendIcons('');
    }
    icons = result.groups;
  }
  sendIcons(place.label);
}

const fileOr = (where: Where | 'file'): Place | null =>
  where === 'file' ? { rootIds: figma.root.children.map(p => p.id), label: 'whole file', file: true } : placeFor(where);

/** Finds components from outside, and the ones in this file that could take their place. */
async function searchSources() {
  if (!sourcePlace) return;
  const place = sourcePlace;
  cancelled = false;
  figma.skipInvisibleInstanceChildren = true;
  const busy = (text: string) => send({ type: 'busy', text, cancellable: true });
  const stop = () => { sources = []; figma.notify('Search cancelled'); send({ type: 'sources', sources: [], locals: [], where: '' }); };
  const locals = await localComponents((n, all) => busy(`Reading the components in this file… page ${n} of ${all}`), () => cancelled);
  if (!locals) return stop();
  const found = nothingFound();
  const pages = place.file ? place.rootIds.map(id => [id]) : [place.rootIds];
  for (const [i, ids] of pages.entries()) {
    const progress = (n: number) => busy(`${place.file ? `Page ${i + 1} of ${pages.length}` : 'Looking for external components'}… ${n} found`);
    progress(found.seen.size);
    if (await findSources(await rootsOf(ids), found, progress, () => cancelled) || cancelled) return stop();
  }
  sources = [...found.groups.values()].sort((a, b) => b.uses.length - a.uses.length);
  send({
    type: 'sources', where: place.label, locals: locals.map(l => ({ id: l.node.id, name: l.node.name, page: l.page, old: retired(l.node), mdb: mdbOf(l.node) })),
    sources: sources.map(g => ({
      key: g.key, name: g.name, origin: g.origin, ...suggestLocal(g, locals), prime: partOf(g.name)?.use ?? '', uses: g.uses.length,
      nested: g.uses.filter(u => u.nested).length, locked: g.uses.filter(u => u.locked).length,
    })),
  });
}

/** The one counter for long work, such as "Replacing… 12/40". Shows the start at once. Call it with how many were handled since the last call; it resolves to true when the person pressed Cancel. */
function counter(label: string, total: number, unit = '', slice?: number) {
  let handled = 0;
  const show = () => send({ type: 'busy', text: `${label}… ${handled}/${total}${unit}`, cancellable: true });
  const rest = pacer(show, slice);
  cancelled = false;
  show();
  return async (n: number) => { handled += n; await rest(); return cancelled; };
}

const choiceKey = (m: { from: string; to: string }, c: Compared) => JSON.stringify([m.from, m.to, c.pairs.map(p => p.to?.id ?? '')]);

/** Compares two components for the panel. Null when it was cancelled. */
async function runCompare(m: { from: string; to: string; map: VariantMap }): Promise<Compared | null> {
  figma.skipInvisibleInstanceChildren = false;
  const c = await comparePair(m.from, m.to, m.map, total => counter('Comparing', total));
  if (!c) figma.notify('Cancelled; nothing was changed');
  return c;
}

const mdbOf = (n: BaseNode) => (onMdbPage(n) ? partOf(n.name)?.use ?? '' : null);
const leftOf = (c: Compared) => c.pairs.reduce((n, p) => n + p.uses.length, 0);
/** Where instances are, the largest group first. */
function placesOf(uses: readonly InstanceNode[]): UiPlace[] {
  const found = new Map<string, UiPlace>();
  for (const u of uses) {
    let box = u.parent!;
    while (!['INSTANCE', 'COMPONENT', 'PAGE'].includes(box.type) && box.parent!.type !== 'PAGE') box = box.parent!;
    const { name } = box.type === 'COMPONENT' ? ownerOf(box) : box, page = pageOf(u)!.name, copy = box.type === 'INSTANCE', key = JSON.stringify([name, page, copy]);
    const place = found.get(key) ?? { name, page, copy, ids: [] };
    place.ids.push(u.id);
    found.set(key, place);
  }
  return [...found.values()].sort((a, b) => b.ids.length - a.ids.length);
}
/** What the window shows of a comparison. Reads every instance, which is slow right after a change. */
const summaryOf = (m: { from: string; to: string }, c: Compared) => ({
  from: m.from, to: m.to, fromName: c.from.name, toName: c.to.name, settings: c.settings, warn: c.warn, variants: c.variants.map(v => ({ id: v.id, name: v.parent?.type === 'COMPONENT_SET' && v.parent !== c.to ? `${v.parent.name}: ${v.name}` : v.name })),
  pairs: c.pairs.map(p => ({ id: p.from.id, name: p.from.name, to: p.to?.id ?? '', uses: p.uses.length, places: placesOf(p.uses), result: p.result, listed: p.listed })),
  left: leftOf(c), nested: c.pairs.reduce((n, p) => n + p.uses.filter(isNested).length, 0), inMains: c.pairs.reduce((n, p) => n + p.uses.filter(u => !isNested(u) && inMain(u)).length, 0), tried: tried === choiceKey(m, c),
});
const sendCompared = (m: { from: string; to: string }, c: Compared) => send({ type: 'compared', compared: summaryOf(m, c) });

/** The page or selection to search, or null when nothing is selected. */
function placeFor(where: Where): Place | null {
  const page = figma.currentPage;
  if (where === 'page') return { rootIds: [page.id], label: `page "${page.name}"` };
  if (page.selection.length) return { rootIds: page.selection.map(n => n.id), label: `${page.selection.length} selected` };
  send({ type: 'error', text: 'Select one or more layers first.' });
  return null;
}

const keyOf = (g: ShadowGroup) => `${g.css}|${g.style}`;

/** Finds the shadows and shows them. */
async function searchShadows() {
  if (!shadowPlace) return;
  cancelled = false;
  figma.skipInvisibleInstanceChildren = true;
  const found = await findShadows(await rootsOf(shadowPlace.rootIds),
    n => send({ type: 'busy', text: `Looking for shadows… ${n} found`, cancellable: true }), () => cancelled);
  shadows = found.cancelled ? [] : found.groups;
  if (found.cancelled) figma.notify('Search cancelled');
  send({
    type: 'shadows', where: found.cancelled ? '' : shadowPlace.label, shadows: shadows.map(g => ({
      key: keyOf(g), css: g.css, style: g.style, ...matchShadow(g.layers, g.uses.map(u => u.nodeName)), uses: g.uses.length,
      instances: g.uses.filter(u => u.instance).length, locked: g.uses.filter(u => u.locked).length,
    })),
  });
}

/** Looks at everything on the page at once, so the Start screen can say what to do next. */
async function checkPage() {
  const page = figma.currentPage;
  const place: Place = { rootIds: [page.id], label: `page "${page.name}"` };
  const before = last;
  last = { ...place, pageId: page.id, hidden: false };
  if (!(await runScan(page.children, false))) { last = before; return void figma.notify('Check cancelled'); }
  await searchIcons(place);
  if (cancelled) return;
  shadowPlace = place;
  await searchShadows();
  if (cancelled) return;
  const swappable = icons.filter(g => matchIcon(g.mdb).to).length;
  send({
    type: 'checked', page: {
      where: page.name, icons: swappable, iconsOpen: icons.length - swappable, variables: store.infos.length,
      values: rows.length, ready: rows.filter(r => r.exact && r.confident).length, shadows: shadows.length,
    },
  });
}

/** Finds the MDB components and shows them. */
async function searchParts() {
  if (!partPlace) return;
  cancelled = false;
  figma.skipInvisibleInstanceChildren = true;
  const found = await findParts(await rootsOf(partPlace.rootIds),
    n => send({ type: 'busy', text: `Looking for components… ${n} layers`, cancellable: true }), () => cancelled);
  parts = found.cancelled ? [] : found.groups;
  if (found.cancelled) figma.notify('Search cancelled');
  send({
    type: 'parts', where: found.cancelled ? '' : partPlace.label, parts: parts.map(g => ({
      name: g.part.name, rule: g.part.rule, use: g.part.use, shop: g.part.shop, warn: g.part.warn ?? '',
      uses: g.uses.length, mains: g.mains.length, library: g.library, unsure: g.unsure, written: writtenNote(g),
    })),
  });
}

/** Looks at the button of the kit and shows what is open. Null when it was cancelled or cannot be done. */
async function searchPackage(): Promise<PackageState | null> {
  cancelled = false;
  figma.skipInvisibleInstanceChildren = false;
  const busy = (text: string) => send({ type: 'busy', text, cancellable: true });
  const locals = await localComponents((n, all) => busy(`Looking for the button… page ${n} of ${all}`), () => cancelled);
  await store.refresh();
  const rest = pacer(() => busy('Checking the button…'));
  const state = locals && await readPackage(BUTTON_PACKAGE, locals, store, async () => { await rest(); return cancelled; });
  if (!state) { figma.notify('Cancelled'); return null; }
  send({ type: 'package', stop: state.stop, steps: state.steps.map(s => ({ title: s.title, name: s.name, id: s.set?.id ?? '', open: s.changes, done: packed[s.name] ?? [] })) });
  return state.stop ? null : state;
}

const pageOf = (n: BaseNode): PageNode | null => { let p: BaseNode | null = n; while (p && p.type !== 'PAGE') p = p.parent; return p; };

const SHOW_LIMIT = 500;
/** Selects layers in Figma. Only one page can be shown, so it says how many are elsewhere. */
async function show(ids: string[]) {
  const nodes = (await Promise.all([...new Set(ids)].slice(0, SHOW_LIMIT).map(id => figma.getNodeByIdAsync(id)))).filter(n => n) as SceneNode[];
  const page = nodes.length ? pageOf(nodes[0]) : null;
  if (!page) return void figma.notify('Those layers no longer exist. Scan again.');
  if (page !== figma.currentPage) await figma.setCurrentPageAsync(page);
  const here = nodes.filter(n => pageOf(n) === page);
  figma.currentPage.selection = here;
  const more = new Set(ids).size - here.length;
  if (more > 0) figma.notify(`Showing ${here.length} on "${page.name}"; ${more} more in this file`);
  figma.viewport.scrollAndZoomIntoView(here);
}

/** Selects the main component behind a row. */
async function showMain(row: Row) {
  const u = row.usages.find(x => x.inInstance);
  let n = u && ((await figma.getNodeByIdAsync(u.nodeId)) as BaseNode | null);
  while (n && n.type !== 'INSTANCE') n = n.parent;
  const main = n ? await (n as InstanceNode).getMainComponentAsync() : null;
  if (!main) return void figma.notify('Main component not found');
  if (main.remote) return void figma.notify(`"${main.name}" lives in a library. Fix it in the library file.`);
  await show([main.id]);
}

/** Puts equal reasons together, so the panel stays short. */
function groupSkips(skips: Skip[]): SkipGroup[] {
  const by = new Map<string, Set<string>>();
  for (const s of skips) by.set(s.reason, (by.get(s.reason) ?? new Set()).add(s.nodeId));
  return [...by].map(([reason, ids]) => ({ reason, count: ids.size, nodeIds: [...ids].slice(0, SHOW_LIMIT) }));
}

const changed = (resized: string[], restyled: string[]): SkipGroup[] => ([['The size changed', resized], ['Colors, lines, corners or text style changed', restyled]] as const)
  .filter(([, ids]) => ids.length).map(([reason, ids]) => ({ reason, count: ids.length, nodeIds: ids.slice(0, SHOW_LIMIT) }));

/** Runs a change so that one Undo in Figma reverts all of it. */
async function asOneUndo(work: () => Promise<void>) {
  figma.commitUndo();
  try { await work(); } finally { figma.commitUndo(); }
}

const COUNT_LIMIT = 40;
/** Main components only change after a person has ticked them. Resolves to null while the check screen is open, or when cancelled. */
async function approved(request: Change, items: { id: string; what: string }[], swap: boolean): Promise<ReadonlySet<string> | null> {
  if (request.mains) return new Set(request.mains);
  cancelled = false;
  const busy = () => send({ type: 'busy', text: 'Looking for main components…', cancellable: true });
  busy();
  const at = await locate(items, swap, busy, () => cancelled);
  if (!at) { figma.notify('Cancelled; nothing was changed'); return null; }
  if (!at.mains.length) return new Set();
  // Counting copies reads the whole file, so only for a short list.
  const count = at.mains.reduce((n, t) => n + t.parts.size, 0) <= COUNT_LIMIT;
  const mains = [];
  for (const t of at.mains) {
    const copies = count ? (await Promise.all([...t.parts].map(c => c.getInstancesAsync()))).reduce((n, l) => n + l.length, 0) : null;
    mains.push({ id: t.owner.id, name: t.owner.name, page: pageOf(t.owner)!.name, layers: t.layers.size, copies, what: [...t.what] });
  }
  send({ type: 'review', request, plain: at.plain, mains });
  return null;
}

const planFor = (primary: string, surface: string) => standardPlan(store.infos, base, primary, surface);

/** Does one request. Every change first goes through the check screen when it touches a main component. */
async function handle(m: ToPlugin): Promise<void> {
  switch (m.type) {
    case 'ready':
      return send({ type: 'selection', count: figma.currentPage.selection.length });

    case 'scan': {
      const page = figma.currentPage;
      const roots = m.where === 'page' ? page.children : page.selection;
      if (!roots.length) return send({ type: 'error', text: m.where === 'page' ? 'This page is empty.' : 'Select one or more layers first.' });
      send({ type: 'busy', text: 'Scanning…', cancellable: true });
      if (m.libraries) {
        const r = await store.addLibraries((a, b) => send({ type: 'busy', text: `Loading library variables… ${a}/${b}`, cancellable: false }));
        if (r.failed) figma.notify(`${r.failed} library variables could not be loaded`);
      }
      const before = last;
      last = {
        rootIds: m.where === 'page' ? [page.id] : roots.map(r => r.id), pageId: page.id, hidden: m.hidden,
        label: m.where === 'page' ? `page "${page.name}"` : `${roots.length} selected`,
      };
      if (!(await runScan(roots, m.hidden))) { last = before; figma.notify('Scan cancelled'); }
      return;
    }

    case 'base':
      base = m.base;
      if (last) sendResult();
      return;

    case 'show':
    case 'show-main': {
      const row = (m.from === 'scan' ? rows : replaceRows).find(r => r.id === m.rowId);
      if (!row) return;
      return m.type === 'show' ? show(row.usages.map(u => u.nodeId)) : showMain(row);
    }

    case 'show-nodes':
      return show(m.nodeIds);

    case 'apply': {
      // An icon search leaves this on, and Figma then hides layers that the scan did find.
      figma.skipInvisibleInstanceChildren = false;
      const list = new Map((m.from === 'scan' ? rows : replaceRows).map(r => [r.id, r]));
      const mains = await approved(m, m.picks.flatMap(p => {
        const row = list.get(p.rowId);
        const to = p.target.type === 'existing' ? p.target.name : p.target.token.name;
        return row ? [...new Set(row.usages.map(u => u.nodeId))].map(id => ({ id, what: `${showValue(row.kind, row.value)} → ${to}` })) : [];
      }), false);
      if (!mains) return;
      const total = m.picks.reduce((n, p) => n + (list.get(p.rowId)?.usages.length ?? 0), 0);
      const touched = new Set<SceneNode>();
      let followed = 0, stopped = false;
      const step = counter('Applying', total, ' values');
      const standard = new Map(standardTokens(base).map(t => [t.name, t]));
      const skips: Skip[] = [];
      let done = 0;
      await asOneUndo(async () => {
        for (const pick of m.picks) {
          if (stopped) break;
          const row = list.get(pick.rowId);
          if (!row) continue;
          try {
            const t = pick.target;
            const variable = t.type === 'existing' ? store.get(t.id) : await store.ensure(t.token, standard);
            if (!variable) throw new Error('Variable no longer exists');
            // Only the plugin's own untouched "exact" suggestion promises the same look.
            const own = row.target;
            const same = row.exact && !!own && (t.type === 'existing'
              ? own.type === 'existing' && own.id === t.id
              : own.type === 'create' && sameValue(row.kind, own.token.value, t.token.value));
            const r = await linkAll(row.usages, variable, { exact: same, mains }, step);
            done += r.done;
            stopped = r.stopped;
            followed += r.followed;
            for (const s of r.skipped) skips.push(s);
            for (const n of r.touched) touched.add(n);
          } catch (e) {
            const reason = reasonOf(e);
            for (const u of row.usages) skips.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason });
            stopped = await step(row.usages.length);
          }
        }
      });
      send({ type: 'done', text: `${stopped ? 'Stopped. ' : ''}Linked ${done} ${done === 1 ? 'value' : 'values'}. ${followed ? `${followed} in instances followed their main component. ` : ''}Undo in Figma reverts all of it.`, skipped: groupSkips(skips) });
      await update(touched);
      if (m.from === 'replace') await inspect();
      return;
    }

    case 'inspect':
      inspecting = { deep: m.deep };
      return inspect();

    case 'stop-inspect':
      inspecting = null;
      return;

    case 'icons': {
      const place = fileOr(m.where);
      if (!place) return;
      send({ type: 'busy', text: 'Looking for icons…', cancellable: true });
      return searchIcons(place);
    }

    case 'show-icon':
      return show(icons.find(g => g.mdb === m.mdb)?.uses.map(u => u.nodeId) ?? []);

    case 'swap-icons': {
      const picks = m.picks.flatMap(p => { const group = icons.find(g => g.mdb === p.mdb); return group ? [{ group, to: p.to }] : []; });
      cancelled = false;
      const reading = (text: string) => send({ type: 'busy', text, cancellable: true });
      const locals = await localComponents((n, all) => reading(`Looking for the icon components in this file… page ${n} of ${all}`), () => cancelled);
      const file = fileIcons((locals ?? []).map(l => l.node).filter(n => !retired(n)));
      const plan = locals && await redrawsFor(picks, file, pacer(() => reading('Looking for the icon components in this file…')));
      if (!plan || cancelled) return void figma.notify('Cancelled; nothing was changed');
      const { redraws, moves } = plan;
      const mains = await approved(m, [...redraws, ...moves].map(x => ({ id: x.id, what: `${x.mdb} → ${x.to}` })), true);
      if (!mains) return;
      const total = redraws.length + picks.reduce((n, p) => n + p.group.uses.filter(u => !u.main).length, 0);
      const step = counter('Swapping icons', total);
      await asOneUndo(async () => {
        const r = await swapIcons(picks, redraws, file, mains, step);
        const text = `${r.stopped ? 'Stopped. ' : ''}${r.redrawn ? `Redrew ${r.redrawn} icon ${r.redrawn === 1 ? 'component' : 'components'}; instances follow. ` : ''}${r.done || !r.redrawn ? `Swapped ${r.done} ${r.done === 1 ? 'icon' : 'icons'}. ` : ''}${r.followed ? `${r.followed} followed their component. ` : ''}Undo in Figma reverts all of it.`;
        send({ type: 'done', text, skipped: groupSkips(r.skipped) });
      });
      send({ type: 'busy', text: 'Checking the result…', cancellable: false });
      icons = await stillMdb(icons, new Set(picks.map(p => p.group.mdb)), pacer());
      return sendIcons(iconPlace?.label ?? '');
    }

    case 'sources': {
      const place = fileOr(m.where);
      if (!place) return;
      sourcePlace = place;
      send({ type: 'busy', text: 'Looking for external components…', cancellable: true });
      return searchSources();
    }

    case 'show-source':
      return show(sources.find(g => g.key === m.key)?.uses.map(u => u.nodeId) ?? []);

    case 'replace-sources': {
      const picks = m.picks.flatMap(p => { const group = sources.find(g => g.key === p.key); return group ? [{ group, to: p.to }] : []; });
      const names = new Map(await Promise.all(picks.flatMap(p => (p.to === null ? [] : [p.to])).map(async id => { const n = await figma.getNodeByIdAsync(id); return [id, n && n.parent ? `${n.name} from this file` : undefined] as const; })));
      const mains = await approved(m, picks.flatMap(p => p.group.uses.map(u => ({ id: u.nodeId, what: `${p.group.name} → ${p.to === null ? 'a new component in this file' : names.get(p.to) ?? 'component in this file'}` }))), true);
      if (!mains) return;
      const total = picks.reduce((n, p) => n + p.group.uses.length, 0);
      const step = counter('Replacing', total, '', LONG_SLICE_MS);
      await asOneUndo(async () => {
        const r = await replaceSources(picks, mains, step);
        const made = r.created.length;
        const text = `${r.stopped ? 'Stopped. ' : ''}${made ? `${made} ${made === 1 ? 'component is' : 'components are'} now in this file. ` : ''}Replaced ${r.done} ${r.done === 1 ? 'use' : 'uses'}. ${r.followed ? `${r.followed} followed their component. ` : ''}Undo in Figma reverts all of it.`;
        send({ type: 'done', text, skipped: groupSkips(r.skipped), check: changed(r.resized, r.restyled) });
      });
      return searchSources();
    }

    case 'locals': {
      cancelled = false;
      figma.skipInvisibleInstanceChildren = true;
      const list = await localComponents((n, all) => send({ type: 'busy', text: `Reading the components in this file… page ${n} of ${all}`, cancellable: true }), () => cancelled);
      if (!list) return void figma.notify('Cancelled');
      let at = 0;
      const progress = () => send({ type: 'busy', text: `Looking for duplicates… component ${at} of ${list.length}`, cancellable: true });
      const rest = pacer(progress);
      progress();
      ownIcons = fileIcons(list.map(l => l.node).filter(n => !retired(n)));
      const found = await detect(list, n => { at = n; }, async () => { await rest(); return cancelled; });
      if (!found) return void figma.notify('Cancelled');
      send({ type: 'locals', locals: list.map(l => ({ id: l.node.id, name: l.node.name, page: l.page, old: retired(l.node), mdb: mdbOf(l.node), level: found.levels.get(l.node.id) })), candidates: found.list, leftovers: found.leftovers, large: found.large, ideas: found.ideas, archived: found.archived, broken: found.broken, unread: found.unread });
      return send({ type: 'compared', compared: null });
    }

    case 'compare': {
      const c = await runCompare(m);
      return c ? sendCompared(m, c) : undefined;
    }

    case 'merge': {
      const c = await runCompare(m);
      if (!c) return;
      const key = choiceKey(m, c);
      if (!m.one && tried !== key) return send({ type: 'error', text: 'Replace one instance first and look at it.' });
      const selected = aimed = m.mains ? aimed : figma.currentPage.selection.map(n => n.id), no = m.one && whyNot(c, selected);
      if (no) return send({ type: 'error', text: `The selected one was not replaced, and nothing was changed. ${no}.` });
      const uses = usesOf(c, m.one, selected);
      const fix = c.from.id === c.to.id;
      if (!uses.length) return send({ type: 'error', text: fix ? 'First select one of our buttons in Figma.' : 'There is no instance to replace. Locked ones, and ones inside other components, are left alone.' });
      const mains = await approved(m, uses.map(u => ({ id: u.node.id, what: fix ? 'Icon and spacing of one button' : `${c.from.name} → ${c.to.name}` })), true);
      if (!mains) return;
      // Read before the change: right after it, Figma answers each question about its layers slowly.
      const before = m.one ? summaryOf(m, c) : null;
      const step = counter(fix ? 'Correcting' : 'Replacing', m.one ? 1 : uses.length, '', LONG_SLICE_MS);
      let r: Awaited<ReturnType<typeof mergeUses>> | undefined;
      // Figma counts selecting as a step of its own, so it belongs to the same undo step as the change.
      await asOneUndo(async () => {
        r = await mergeUses(uses, c.to, m.one, mains, step, ownIcon(ownIcons));
        if ((fix || m.one) && r.done.length) await show(r.done);
      });
      const { done, stopped, skipped, resized, restyled } = r!;
      if (fix) {
        return send({ type: 'done', text: `Corrected ${done.length} ${done.length === 1 ? 'button' : 'buttons'}.${done.length ? ' Undo in Figma reverts this step.' : ''}`, skipped: groupSkips(skipped), check: changed(resized, restyled) });
      }
      if (m.one && done.length) tried = key;
      // One button that lies on a page changes nothing else, so the list is corrected by hand. In a main component its copies change too.
      const alone = done.length > 0 && uses.find(u => u.node.id === done[0] && !inMain(u.node));
      const after = before && alone ? { ...before, tried: true, left: before.left - 1, pairs: before.pairs.map(p => (p.id === alone.from.id ? { ...p, uses: p.uses - 1, places: p.places.map(x => ({ ...x, ids: x.ids.filter(id => id !== done[0]) })).filter(x => x.ids.length) } : p)) } : await runCompare(m).then(x => x && summaryOf(m, x));
      const left = after ? after.left : null;
      const text = [stopped && 'Stopped.', `Replaced ${done.length} ${done.length === 1 ? 'instance' : 'instances'} of "${c.from.name}".`,
        m.one && done.length ? 'It is selected in Figma: look at it before you replace the rest.' : '',
        left === 0 ? `No instances are left in this file. Before you archive "${c.from.name}", check that no other file uses it.` : left !== null && `${left} left.`,
        done.length > 0 && 'Undo in Figma reverts this step.'].filter(Boolean).join(' ');
      send({ type: 'done', text, skipped: groupSkips(skipped), check: changed(resized, restyled) });
      return after ? send({ type: 'compared', compared: after }) : undefined;
    }

    case 'merge-all': {
      if (clash(m.picks)) return send({ type: 'error', text: 'One component goes in one pair and stays in another. Untick one of the two.' });
      const jobs: { c: Compared; uses: Use[] }[] = [];
      let kept = 0;
      for (const p of m.picks) {
        const c = await runCompare({ ...p, map: {} });
        if (!c) return;
        const l = likeUses(c);
        kept += l.kept;
        jobs.push({ c, uses: l.uses });
      }
      const total = jobs.reduce((n, j) => n + j.uses.length, 0);
      if (!total) return send({ type: 'error', text: 'There is no instance to replace in these pairs. Variants that are really different are left alone.' });
      const mains = await approved(m, jobs.flatMap(({ c, uses }) => uses.map(u => ({ id: u.node.id, what: `${c.from.name} → ${c.to.name}` }))), true);
      if (!mains) return;
      let stopped = false;
      const done: string[] = [], skipped: Skip[] = [], resized: string[] = [], restyled: string[] = [];
      const step = counter('Replacing', total, '', LONG_SLICE_MS);
      await asOneUndo(async () => {
        for (const { c, uses } of jobs) {
          const r = await mergeUses(uses, c.to, false, mains, step, ownIcon(ownIcons));
          done.push(...r.done); skipped.push(...r.skipped); resized.push(...r.resized); restyled.push(...r.restyled);
          if ((stopped = r.stopped)) break;
        }
      });
      const left: Record<string, number> = {};
      for (const { c } of jobs) {
        left[c.from.id] = 0;
        for (const v of variantsOf(c.from)) left[c.from.id] += (await v.getInstancesAsync()).length;
      }
      send({ type: 'left', left });
      return send({ type: 'done', skipped: groupSkips(skipped), check: changed(resized, restyled), text: [stopped && 'Stopped.',
        `Replaced ${done.length} ${done.length === 1 ? 'instance' : 'instances'} in ${jobs.length} ${jobs.length === 1 ? 'pair' : 'pairs'}.`,
        kept > 0 && `${kept} left alone, because their variant is really different.`, done.length > 0 && 'Undo in Figma reverts this step.'].filter(Boolean).join(' ') });
    }

    case 'check':
      send({ type: 'busy', text: 'Checking the page…', cancellable: true });
      return checkPage();

    case 'shadows': {
      const place = placeFor(m.where);
      if (!place) return;
      shadowPlace = place;
      send({ type: 'busy', text: 'Looking for shadows…', cancellable: true });
      return searchShadows();
    }

    case 'show-shadow':
      return show(shadows.find(g => keyOf(g) === m.key)?.uses.map(u => u.nodeId) ?? []);

    case 'link-shadows': {
      const picks = m.picks.flatMap(p => { const group = shadows.find(g => keyOf(g) === p.key); return group ? [{ group, to: p.to }] : []; });
      const mains = await approved(m, picks.flatMap(p => p.group.uses.map(u => ({ id: u.nodeId, what: `Shadow → ${p.to}` }))), false);
      if (!mains) return;
      const total = picks.reduce((n, p) => n + p.group.uses.length, 0);
      const step = counter('Changing shadows', total);
      await asOneUndo(async () => {
        const r = await linkShadows(picks, mains, step);
        send({ type: 'done', text: `${r.stopped ? 'Stopped. ' : ''}Changed the shadow of ${r.done} ${r.done === 1 ? 'layer' : 'layers'}. ${r.followed ? `${r.followed} followed their component. ` : ''}Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
      });
      return searchShadows();
    }

    case 'build-info':
      return send({ type: 'build-info', exists: await buttonExists() });

    case 'build-button': {
      const set = await knownSet();
      const mains = await approved(m, (set?.children ?? []).map(c => ({ id: c.id, what: 'Reset to the values of the shop theme' })), true);
      if (!mains) return;
      if (set && !mains.has(set.id)) return void figma.notify('Nothing was changed');
      const step = counter('Building Button', buttonSpecs(m.severities, m.variants).length);
      await asOneUndo(async () => {
        const r = await buildButton(m.severities, m.variants, step);
        if (!r) return void figma.notify('Cancelled; nothing was built');
        send({ type: 'done', text: `${r.stopped ? 'Stopped. ' : ''}Button: ${r.made} variants made, ${r.updated} updated. Undo in Figma reverts it.`, skipped: [] });
        await show([r.set.id]);
      });
      await store.refresh();
      return send({ type: 'build-info', exists: await buttonExists() });
    }

    case 'parts': {
      const place = placeFor(m.where);
      if (!place) return;
      partPlace = place;
      send({ type: 'busy', text: 'Looking for components…', cancellable: true });
      return searchParts();
    }

    case 'show-part': {
      const g = parts.find(p => p.part.name === m.name);
      return show(g ? (g.uses.length ? g.uses : g.mains.map(n => n.id)) : []);
    }

    case 'write-notes': {
      const picks = m.picks.flatMap(p => { const group = parts.find(g => g.part.name === p.name); return group ? [{ group, use: p.use, shop: p.shop }] : []; });
      const total = picks.reduce((n, p) => n + p.group.mains.length, 0);
      const step = counter('Writing descriptions', total);
      await asOneUndo(async () => {
        const r = await writeNotes(picks, step);
        send({ type: 'done', text: `${r.stopped ? 'Stopped. ' : ''}Wrote ${r.done} ${r.done === 1 ? 'description' : 'descriptions'}. Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
      });
      return searchParts();
    }

    case 'package':
      await searchPackage();
      return;

    case 'run-package': {
      // Reads the file again: someone may have changed it, or pressed the button twice.
      const state = await searchPackage();
      if (!state) return;
      if (state.steps.every(s => s.set && !s.fixes.length)) return send({ type: 'done', text: 'Everything is right already. Nothing was changed.', skipped: [] });
      const mains = await approved(m, state.steps.flatMap(s => s.fixes.map(f => ({ id: f.variant.id, what: `${f.what}: ${showValue(undefined, f.from)} → ${showValue(undefined, f.to)}` }))), false);
      if (!mains) return;
      const step = counter('Preparing the button', valuesToChange(state, mains), '', LONG_SLICE_MS);
      await asOneUndo(async () => {
        const r = await runPackage(BUTTON_PACKAGE, state, mains, step);
        packed = r.changes;
        send({ type: 'done', text: `${r.stopped ? 'Stopped; run it again to finish. ' : ''}${r.made.length ? `Made ${r.made.map(n => `"${n}"`).join(' and ')}. ` : ''}Changed ${r.done} ${r.done === 1 ? 'value' : 'values'}. Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
      });
      await searchPackage();
      return;
    }

    case 'plan':
      await store.refresh();
      return send({ type: 'plan', items: planFor(m.primary, m.surface), palettes: Object.keys(filePalettes(store.infos)) });

    case 'create': {
      const items = planFor(m.primary, m.surface);
      const all = new Map<string, Token>(items.map(i => [i.token.name, i.token]));
      const failed: string[] = [];
      let made = 0;
      await asOneUndo(async () => {
        for (const name of m.names) {
          const token = all.get(name);
          if (!token) continue;
          try { await store.ensure(token, all); made++; } catch (e) { failed.push(reasonOf(e)); }
          if (made % 25 === 0) send({ type: 'busy', text: `Creating variables… ${made}/${m.names.length}`, cancellable: false });
        }
      });
      send({ type: 'done', text: `Created ${made} variables.`, skipped: failed.map(reason => ({ reason, count: 1, nodeIds: [] })) });
      await store.refresh();
      send({ type: 'plan', items: planFor(m.primary, m.surface), palettes: Object.keys(filePalettes(store.infos)) });
      return last ? sendResult() : undefined;
    }

    case 'fix': {
      const failed: string[] = [];
      let made = 0;
      await asOneUndo(async () => {
        for (const key of m.keys) {
          const issue = health.find(h => h.key === key);
          if (!issue?.fix) continue;
          try { await store.fix(issue.fix); made++; } catch (e) { failed.push(`${issue.variable}: ${reasonOf(e)}`); }
        }
      });
      send({ type: 'done', text: `Improved ${made} variables.`, skipped: failed.map(reason => ({ reason, count: 1, nodeIds: [] })) });
      await store.refresh();
      return sendResult();
    }

    case 'export': {
      if (m.format === 'tokens') {
        await store.refresh();
        const local: VarInfo[] = store.infos.filter(v => !v.remote);
        return send({ type: 'file', name: 'design-tokens.json', content: tokensJson(local, store.aliases) });
      }
      const args = [rows, health, notices, base] as const;
      return send(m.format === 'json'
        ? { type: 'file', name: 'token-report.json', content: reportJson(...args) }
        : { type: 'file', name: 'token-report.md', content: reportMarkdown(...args) });
    }
  }
}

/** Filled in by build.mjs from package.json. */
declare const VERSION: string;
figma.showUI(__html__, { width: 898, height: 680, themeColors: true, title: `Token Bridge ${typeof VERSION === 'string' ? VERSION : 'dev'}` });

figma.ui.onmessage = (m: ToPlugin) => {
  if (m.type === 'cancel') { cancelled = true; return; }
  // One at a time, in order: a dropped message would leave the panel waiting.
  queue = queue.then(() => handle(m))
    .catch(e => send({ type: 'error', text: reasonOf(e) }))
    .then(() => send({ type: 'idle' }));
};

figma.on('selectionchange', () => {
  // The panel asks again for the new selection, so do not finish reading the old one.
  if (inspectRunning) cancelled = true;
  send({ type: 'selection', count: figma.currentPage.selection.length });
});
