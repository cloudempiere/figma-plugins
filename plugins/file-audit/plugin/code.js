// Read-only: this script never creates, edits or deletes anything in the file.
const VERSION = 23; // raise by 1 on every change and add a line to CHANGELOG.md
const MAX = 25; // examples kept per finding
const F = {};
function hit(key, node, page, note) {
  const f = F[key] || (F[key] = { count: 0, byPage: {}, examples: [] });
  f.count++;
  if (page) f.byPage[page] = (f.byPage[page] || 0) + 1;
  if (f.examples.length < MAX) f.examples.push({ page: page || '', name: node.name, id: node.id || '', note: note || '' });
}
const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase()
  + (c.a !== undefined && c.a < 1 ? '/' + Math.round(c.a * 100) + '%' : '');
const add = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, uses]) => ({ value, uses }));
const DEFAULT_NAME = /^(Frame|Group|Rectangle|Ellipse|Vector|Line|Polygon|Star|Union|Subtract|Component|Section) \d+$/;
const COPY_NAME = /(\bcopy\b|\bfinal\b|\bold\b|\bbackup\b|\bv\d+\b)/i;

// ---------- Progress and Stop ----------
// Layers are counted first, so the bar shows a real share. The window gets a turn every 80 ms.
const STOPPED = 'stopped';
let counted = 0, total = 0, lastTurn = 0, stop = false, doing = 'Checking layers';
async function turn(message) {
  if (message) figma.ui.postMessage({ progress: message });
  await new Promise(r => setTimeout(r, 0));
  lastTurn = Date.now();
  if (stop) throw new Error(STOPPED);
}
async function tick() { counted++; if (Date.now() - lastTurn > 80) await turn({ label: doing, done: counted, total }); }
async function loadPages(label) {
  const pages = figma.root.children;
  for (let i = 0; i < pages.length; i++) { await turn({ label, done: i, total: pages.length }); await pages[i].loadAsync(); }
  await figma.loadAllPagesAsync();
}
async function countLayers(roots, skipHidden, label) {
  counted = 0; total = 0; doing = label || 'Checking layers';
  await turn({ label: 'Counting layers' });
  async function add1(n) {
    total++;
    if (Date.now() - lastTurn > 80) await turn({ label: 'Counting layers' });
    if (n.type === 'INSTANCE' || (skipHidden && n.visible === false)) return;
    if ('children' in n) for (const c of n.children) await add1(c);
  }
  for (const r of roots) for (const c of r.children) await add1(c);
}

// ---------- Full report (JSON), for comparing scans ----------
async function run() {
  figma.skipInvisibleInstanceChildren = true;
  await loadPages('Loading pages');
  await countLayers(figma.root.children, false);
  const rawColors = {}, fontSizes = {}, fonts = {}, spacing = {}, varCache = new Map(), varUses = {}, textStyleUses = {}, comps = [], frames = [];
  const usage = new Map();
  let nodes = 0, instances = 0, libraryInstances = 0;

  // Variables
  const vars = await figma.variables.getLocalVariablesAsync();
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const colById = new Map(cols.map(c => [c.id, c]));
  const byValue = new Map(), solid = [];
  for (const v of vars) {
    const c = colById.get(v.variableCollectionId);
    const vals = c ? c.modes.map(m => v.valuesByMode[m.modeId]) : [];
    const label = (c ? c.name : '?') + ' / ' + v.name;
    const literal = vals.length && vals.every(x => x !== undefined && !(x && x.type === 'VARIABLE_ALIAS'));
    if (literal && v.resolvedType === 'COLOR') {
      add(byValue, vals.map(hex).join(' | '), label);
      solid.push({ label, c: vals[0], h: hex(vals[0]) });
    }
    if (v.scopes && v.scopes.includes('ALL_SCOPES')) hit('variable_open_scope', { name: label, id: v.id });
  }
  for (const [value, names] of byValue) if (names.length > 1) hit('variable_duplicate_value', { name: names.join('  =  ') }, '', value);
  for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
    const a = solid[i], b = solid[j];
    if (a.h === b.h || (a.c.a === undefined ? 1 : a.c.a) !== (b.c.a === undefined ? 1 : b.c.a)) continue;
    const d = Math.max(Math.abs(a.c.r - b.c.r), Math.abs(a.c.g - b.c.g), Math.abs(a.c.b - b.c.b)) * 255;
    if (d <= 4) hit('variable_near_duplicate', { name: a.label + '  ~  ' + b.label }, '', a.h + ' vs ' + b.h);
  }

  // Styles
  const paintStyles = await figma.getLocalPaintStylesAsync();
  const textStyles = await figma.getLocalTextStylesAsync();
  const varHex = new Map(solid.map(s => [s.h, s.label]));
  const styleByHex = new Map();
  for (const s of paintStyles) {
    const p = s.paints.length === 1 ? s.paints[0] : null;
    if (!p || p.type !== 'SOLID' || (p.boundVariables && p.boundVariables.color)) continue;
    const h = hex({ r: p.color.r, g: p.color.g, b: p.color.b, a: p.opacity });
    add(styleByHex, h, s.name);
    if (varHex.has(h)) hit('style_and_variable_same_color', { name: s.name + '  =  ' + varHex.get(h), id: s.id }, '', h);
  }
  for (const [h, names] of styleByHex) if (names.length > 1) hit('style_duplicate_value', { name: names.join('  =  ') }, '', h);

  async function checkVar(id, node, page) {
    inc(varUses, id);
    if (!varCache.has(id)) {
      let v = null;
      try { v = await figma.variables.getVariableByIdAsync(id); } catch (e) {}
      varCache.set(id, !!v);
    }
    if (!varCache.get(id)) hit('ghost_variable_reference', node, page, id);
  }

  async function visit(n, page, depth) {
    nodes++;
    await tick();
    if (n.visible === false) hit('hidden_layer', n, page);
    if (DEFAULT_NAME.test(n.name)) hit('default_layer_name', n, page);

    for (const [prop, styleProp] of [['fills', 'fillStyleId'], ['strokes', 'strokeStyleId']]) {
      if (!Array.isArray(n[prop]) || n[styleProp]) continue;
      for (const p of n[prop]) if (p.type === 'SOLID' && seen(p) && !(p.boundVariables && p.boundVariables.color)) {
        const h = hex(p.color); inc(rawColors, h); hit('hardcoded_color', n, page, prop + ' ' + h);
      }
    }
    const bv = n.boundVariables || {};
    const ids = new Set();
    for (const k of Object.keys(bv)) for (const a of (Array.isArray(bv[k]) ? bv[k] : [bv[k]])) if (a && a.id) ids.add(a.id);
    for (const id of ids) await checkVar(id, n, page);

    if (n.type === 'TEXT') {
      if (!n.textStyleId && !bv.fontSize) hit('text_without_style', n, page);
      if (n.textStyleId === figma.mixed) hit('text_mixed_styles', n, page);
      if (typeof n.textStyleId === 'string' && n.textStyleId) inc(textStyleUses, n.textStyleId);
      if (n.fontSize !== figma.mixed) inc(fontSizes, n.fontSize);
      if (n.fontName !== figma.mixed) inc(fonts, n.fontName.family + ' ' + n.fontName.style);
      if (n.hasMissingFont) hit('missing_font', n, page);
    }
    if (n.type === 'GROUP') hit('group_instead_of_frame', n, page);
    if (n.type === 'FRAME') {
      if (n.detachedInfo) hit('detached_instance', n, page, n.detachedInfo.type);
      if (depth > 0) frames.push({ name: n.name, id: n.id, page });
      if (depth > 0 && n.layoutMode === 'NONE' && n.children.length > 1) hit('no_auto_layout', n, page);
    }
    if ('layoutMode' in n && (n.layoutMode === 'HORIZONTAL' || n.layoutMode === 'VERTICAL') && n.type !== 'INSTANCE') {
      const keys = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];
      if (n.primaryAxisAlignItems !== 'SPACE_BETWEEN') keys.push('itemSpacing');
      const odd = [];
      for (const k of keys) if (n[k] && !bv[k]) { inc(spacing, n[k]); if (n[k] % 2 !== 0) odd.push(k + '=' + n[k]); }
      if (odd.length) hit('off_grid_spacing', n, page, odd.join(', '));
    }
    if (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && !(n.parent && n.parent.type === 'COMPONENT_SET'))) {
      comps.push({ name: n.name, id: n.id, page });
      if (n.type === 'COMPONENT_SET' && n.children.length > 30) hit('variant_explosion', n, page, n.children.length + ' variants');
    }
    if (n.type === 'INSTANCE') {
      instances++;
      let m = null;
      try { m = await n.getMainComponentAsync(); } catch (e) {}
      if (!m) hit('instance_without_main', n, page);
      else {
        if (m.remote) libraryInstances++;
        const owner = m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent : m;
        let home = 'external library';
        if (!m.remote) { let a = owner; while (a && a.type !== 'PAGE') a = a.parent; home = a ? a.name : 'deleted component'; }
        const key = m.remote ? 'lib:' + owner.name : owner.id;
        const u = usage.get(key) || { name: owner.name, id: owner.id, home, uses: 0, usesOnOtherPages: 0, pages: {} };
        u.uses++; if (page !== home) u.usesOnOtherPages++; inc(u.pages, page); usage.set(key, u);
        if (n.overrides && n.overrides.length > 15) hit('heavy_overrides', n, page, n.overrides.length + ' overridden layers');
      }
      return; // contents belong to the main component
    }
    if ('children' in n) for (const c of n.children) await visit(c, page, depth + 1);
  }

  const pages = [];
  for (const p of figma.root.children) {
    const before = nodes;
    if (COPY_NAME.test(p.name)) hit('page_copy_or_old', p, p.name);
    for (const c of p.children) await visit(c, p.name, 0);
    pages.push({ name: p.name, layers: nodes - before });
  }

  const byName = new Map();
  for (const c of comps) add(byName, c.name.trim().toLowerCase(), c);
  for (const [, l] of byName) if (l.length > 1) hit('component_duplicate_name', l[0], l[0].page, l.length + 'x on: ' + [...new Set(l.map(x => x.page))].join(', '));
  for (const f of frames) if (byName.has(f.name.trim().toLowerCase())) hit('frame_named_like_component', f, f.page);

  const nameById = new Map(vars.map(v => [v.id, v.name]));
  const show = x => x && x.type === 'VARIABLE_ALIAS' ? { alias: nameById.get(x.id) || x.id }
    : x && typeof x === 'object' && 'r' in x ? hex(x) : x;
  const valuesOf = v => { const c = colById.get(v.variableCollectionId), o = {};
    if (c) for (const m of c.modes) o[m.name] = show(v.valuesByMode[m.modeId]); return o; };

  return {
    pluginVersion: VERSION, file: figma.root.name, scannedAt: new Date().toISOString(),
    totals: { pages: pages.length, layers: nodes, instances, libraryInstances, components: comps.length,
      variables: vars.length, collections: cols.length, paintStyles: paintStyles.length, textStyles: textStyles.length },
    findings: F, pages,
    usage: { hardcodedColors: top(rawColors, 40), fontSizes: top(fontSizes, 40), fonts: top(fonts, 20), unboundSpacing: top(spacing, 40) },
    components: comps.map(c => ({ name: c.name, page: c.page, id: c.id, uses: usage.has(c.id) ? usage.get(c.id).uses : 0, usesOnOtherPages: usage.has(c.id) ? usage.get(c.id).usesOnOtherPages : 0 })),
    instanceSources: [...usage.values()].sort((a, b) => b.uses - a.uses),
    variables: vars.map(v => ({ name: v.name, type: v.resolvedType, collection: (colById.get(v.variableCollectionId) || {}).name,
      values: valuesOf(v), uses: varUses[v.id] || 0 })),
    textStyles: textStyles.map(t => ({ name: t.name, font: t.fontName.family + ' ' + t.fontName.style, size: t.fontSize,
      lineHeight: t.lineHeight, letterSpacing: t.letterSpacing, uses: textStyleUses[t.id] || 0 }))
  };
}


// ---------- To-do list ----------
// Ignored items and earlier counts are kept in figma.clientStorage: on this computer, never in the file.
const ARTWORK = /logo|illustration|flag|payment icon/i;
const SHAPES = new Set(['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'ELLIPSE', 'LINE', 'RECTANGLE']);
const PAINTED = new Set(['FRAME', 'COMPONENT', 'TEXT', 'RECTANGLE', 'ELLIPSE', 'LINE', 'SECTION']);
const lum = c => { const f = v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (top, o, under) => ({ r: top.r * o + under.r * (1 - o), g: top.g * o + under.g * (1 - o), b: top.b * o + under.b * (1 - o) });
const listed = (a, n) => a.slice(0, n).join(', ') + (a.length > n ? ' and ' + (a.length - n) + ' more' : '');
const pageOf = n => { while (n && n.type !== 'PAGE') n = n.parent; return n || null; };
const setOf = m => m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent : m;
const paintHex = p => hex({ r: p.color.r, g: p.color.g, b: p.color.b, a: p.opacity });

async function fileIndex() {
  const vars = await figma.variables.getLocalVariablesAsync();
  const cols = new Map((await figma.variables.getLocalVariableCollectionsAsync()).map(c => [c.id, c]));
  const byId = new Map(vars.map(v => [v.id, v]));
  const value = (v, d) => {
    const c = cols.get(v.variableCollectionId); if (!c || d > 9) return null;
    const x = v.valuesByMode[c.defaultModeId || c.modes[0].modeId];
    return x && x.type === 'VARIABLE_ALIAS' ? (byId.has(x.id) ? value(byId.get(x.id), d + 1) : null) : x;
  };
  const colors = [], spaces = [];
  for (const v of vars) {
    const x = value(v, 0);
    if (v.resolvedType === 'COLOR' && x) colors.push({ id: v.id, name: v.name, scopes: v.scopes || [], c: x, h: hex(x) });
    if (v.resolvedType === 'FLOAT' && typeof x === 'number' && /spac|gap/i.test(v.name)) spaces.push({ name: v.name, x });
  }
  const styles = (await figma.getLocalTextStylesAsync()).filter(t => !/archive|annotation/i.test(t.name));
  const allStyles = new Map((await figma.getLocalTextStylesAsync()).map(t => [t.id, t]));
  return { vars, cols, colors, spaces, styles, allStyles };
}

async function allComponents(label) {
  await loadPages(label);
  const out = [];
  for (const p of figma.root.children) for (const n of p.findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] }))
    if (setOf(n) === n) out.push({ name: n.name, id: n.id, page: p.name, pageId: p.id, variants: n.type === 'COMPONENT_SET' ? n.children.length : 1, old: retired(n) });
  return out;
}

// The colour behind a text, or null when it can't be known (picture, gradient, transparency).
function behind(text) {
  const t = text.absoluteBoundingBox; if (!t) return null;
  const solid = n => {
    if (!('fills' in n) || !Array.isArray(n.fills)) return undefined;
    const on = n.fills.filter(seen);
    if (!on.length) return undefined;
    const p = on[on.length - 1];
    return p.type === 'SOLID' && (p.opacity === undefined || p.opacity === 1) && (n.opacity === undefined || n.opacity === 1) ? p.color : null;
  };
  for (let n = text; n.parent && n.parent.type !== 'DOCUMENT'; n = n.parent) {
    const up = n.parent;
    if (n.opacity !== undefined && n.opacity < 1) return null;
    for (let i = up.children.indexOf(n) - 1; i >= 0; i--) {
      const s = up.children[i], b = s.absoluteBoundingBox;
      if (s.visible === false || s.type === 'TEXT' || !b || b.x >= t.x + t.width || b.x + b.width <= t.x || b.y >= t.y + t.height || b.y + b.height <= t.y) continue;
      const c = solid(s), covers = b.x <= t.x && b.y <= t.y && b.x + b.width >= t.x + t.width && b.y + b.height >= t.y + t.height;
      if (c && covers && !(s.children && s.children.length)) return c;
      if (c !== undefined || (s.children && s.children.length)) return null;
    }
    if (up.type === 'PAGE') return null;
    const c = solid(up);
    if (c !== undefined) return c;
  }
  return null;
}

const store = { get: async k => { try { return await figma.clientStorage.getAsync(k); } catch (e) { return undefined; } }, set: async (k, v) => { try { await figma.clientStorage.setAsync(k, v); } catch (e) {} } };
const keyFor = k => 'audit:' + figma.root.name + ':' + k;

// ---------- What the file uses most ----------
// One walk through the whole file. The result is kept on this computer and refreshed by the library check or after 7 days.
async function scanUsage(skip, label) {
  const comps = await allComponents('Loading pages'), off = new Set(skip), vars = {}, styles = {}, uses = {};
  await countLayers(figma.root.children, false, label);
  async function walk(n, own) {
    await tick();
    if (own) for (const [prop, role] of [['fills', n.type === 'TEXT' ? 'text' : SHAPES.has(n.type) && n.type !== 'RECTANGLE' ? 'icon' : 'surface'], ['strokes', 'stroke']])
      if (Array.isArray(n[prop])) for (const p of n[prop]) { const a = p.boundVariables && p.boundVariables.color; if (a) { const u = vars[a.id] || (vars[a.id] = {}); u[role] = (u[role] || 0) + 1; } }
    if (own && typeof n.textStyleId === 'string' && n.textStyleId) styles[n.textStyleId] = (styles[n.textStyleId] || 0) + 1;
    if (n.type === 'INSTANCE') { const m = await n.getMainComponentAsync().catch(() => null); if (m && !m.remote) { const id = setOf(m).id; uses[id] = (uses[id] || 0) + 1; } return; }
    if ('children' in n) for (const c of n.children) await walk(c, own);
  }
  for (const p of figma.root.children) for (const c of p.children) await walk(c, !off.has(p.id));
  const usage = { at: Date.now(), form: 2, skip, vars, styles, comps: comps.map(c => Object.assign({ uses: uses[c.id] || 0 }, c)) };
  await store.set(keyFor('usage'), usage);
  return usage;
}
async function getUsage() {
  const saved = await store.get(keyFor('usage'));
  if (saved && saved.form === 2 && Date.now() - saved.at < 7 * 864e5) return saved;
  return scanUsage((await store.get(keyFor('skip'))) || [], 'First check only: learning what this file uses');
}

const ROLE = {
  text: { word: 'text', fits: /text|label|heading/i, scopes: ['TEXT_FILL', 'ALL_FILLS'] },
  surface: { word: 'backgrounds', fits: /surface|\bbg\b|background/i, scopes: ['FRAME_FILL', 'SHAPE_FILL', 'ALL_FILLS'] },
  stroke: { word: 'borders', fits: /border|stroke|outline|divider/i, scopes: ['STROKE_COLOR'] }
};
const STATE = /disabled|hover|focus|pressed|active|checked|selected/i;
// Variables only: a name like this is never suggested. For components see retired().
const RETIRED = /archive|to delete|deprecated|\bold\b/i;
// The most used variable for this kind of layer. None when no variable is used, or named, for it.
function bestVariable(list, role, usage, layerName) {
  const r = ROLE[role], n = c => (usage.vars[c.id] || {})[role] || 0;
  const ok = list.filter(c => (!c.scopes.length || c.scopes.includes('ALL_SCOPES') || c.scopes.some(x => r.scopes.includes(x)))
    && !RETIRED.test(c.name) && (!STATE.test(c.name) || STATE.test(layerName || '')) && (n(c) || r.fits.test(c.name)));
  const best = ok.sort((a, b) => n(b) - n(a) || r.fits.test(b.name) - r.fits.test(a.name) || byCodeName(a, b))[0];
  return best ? { name: best.name, c: best.c, h: best.h, uses: n(best) } : null;
}
const usedText = (b, role) => b.uses ? 'It is already used ' + b.uses + (b.uses === 1 ? ' time' : ' times') + ' for ' + ROLE[role].word + '.' : 'Its name fits, but nobody uses it for ' + ROLE[role].word + ' yet.';

// The closest text colour that is readable on this background.
function readable(ix, usage, fg, bg, need) {
  const dist = c => Math.abs(c.c.r - fg.r) + Math.abs(c.c.g - fg.g) + Math.abs(c.c.b - fg.b), textUses = c => (usage.vars[c.id] || {}).text || 0;
  const pass = ix.colors.filter(c => (c.c.a === undefined || c.c.a === 1) && !STATE.test(c.name) && !RETIRED.test(c.name) && contrast(c.c, bg) >= need);
  const used = pass.filter(textUses);
  return (used.length ? used : pass.filter(c => ROLE.text.fits.test(c.name))).sort((a, b) => dist(a) - dist(b) || textUses(b) - textUses(a) || byCodeName(a, b))[0] || null;
}
const needs = n => n.fontSize >= 24 || (n.fontName !== figma.mixed && /bold|black|heavy/i.test(n.fontName.style) && n.fontSize >= 18.66) ? 3 : 4.5;
const paintRole = (n, prop) => prop === 'strokes' ? 'stroke' : n.type === 'TEXT' ? 'text' : 'surface';
const fontOf = n => n.fontName.family + ' ' + n.fontName.style, sizeOf = n => Math.round(n.fontSize * 100) / 100;
const sizeGap = (t, size) => { const d = Math.abs(t.fontSize - size); return d < 0.05 ? 0 : d; };
const SPECIAL = /^components?\//i; // styles made for one kind of component stay allowed next to the rule

// ---------- Rules ----------
// What the team decided. Kept on this computer; a rules file shares them. Never written to the Figma file.
const getRules = async () => (await store.get(keyFor('rules'))) || {};
const ruled = (rules, key, list) => { const r = rules[key]; return r ? list.find(x => x.id === r.id) || list.find(x => x.name === r.name) || null : null; };
function cleanRules(input) {
  const out = {};
  if (input && typeof input === 'object') for (const [k, v] of Object.entries(input))
    if (/^(color:#[0-9A-F]{6}[^:]*:(text|surface|stroke)|text:.{1,120}:[\d.]+|check:[a-z-]{1,40})$/i.test(k) && v && typeof v.id === 'string' && typeof v.name === 'string') out[k] = { id: v.id.slice(0, 200), name: v.name.slice(0, 200) };
  return out;
}

// ---------- Decisions for one page ----------
// ---------- Status ----------
// A label in front of a name says how far something is, such as "🟡 WIP · Cart". The plugin only reads it.
// The nearest label counts: the layer's own, or else that of the section or frame around it.
const CIRCLES = { '⚪': 'IDEA', '🟡': 'WIP', '🟣': 'REVIEW', '🟢': 'READY', '🔵': 'LIVE', '⚫': 'OLD' };
const ORDER = ['OLD', 'IDEA', 'WIP', 'REVIEW', 'READY', 'LIVE'];
const LABEL = /^\s*(?:(⚪|🟡|🟣|🟢|🔵|⚫)\uFE0F?\s*(?:(IDEA|WIP|REVIEW|READY|LIVE|OLD)\b)?|(IDEA|WIP|REVIEW|READY|LIVE|OLD)(?=\s*[·:|–-]))\s*[·:|–-]?\s*/u;
const LEFT_OUT = new Set(['IDEA', 'OLD']), UNITS = new Set(['FRAME', 'COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'GROUP']);
function label(name) {
  const m = LABEL.exec(name);
  if (!m) return { status: null, name };
  const a = CIRCLES[m[1]], b = m[2] || m[3], clash = !!(a && b && a !== b); // when they differ, the less finished one counts
  return { status: clash ? ORDER[Math.min(ORDER.indexOf(a), ORDER.indexOf(b))] : b || a, name: name.slice(m[0].length) || name, clash };
}
function statusOf(n) { for (let x = n; x && x.type !== 'PAGE'; x = x.parent) { const l = label(x.name); if (l.status) return l.status; } return null; }
// ---------- Rules shared with Token Bridge ----------
// Explained in docs/plugins/contract.md. The test compares them with data/contract/rules.json. A change needs the owner's yes.
// Old: labelled OLD, or kept in a page, section or frame called Archive.
function retired(n) {
  if (statusOf(n) === 'OLD') return true;
  for (let x = n.parent; x && x.type !== 'DOCUMENT'; x = x.parent) if (/(^|[^\p{L}])archived?($|[^\p{L}])/iu.test(x.name)) return true;
  return false;
}
const SAYS_OLD = /to delete|deprecated|\bold\b/i; // only a hint to add the label
const seen = p => p.visible !== false && p.opacity !== 0;
// The difference a person sees between two colours (OKLab). Transparency is not part of it: compare that separately.
const linear = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
function oklab(c) {
  const r = linear(c.r), g = linear(c.g), b = linear(c.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const colorDistance = (a, b) => { const x = oklab(a), y = oklab(b); return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const NOTICEABLE = 2;
const codeName = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  .split('/').map(p => p.trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).join('/').replace(/([a-z])-(\d{2,3})$/, '$1/$2');
const isCodeName = name => codeName(name) === name;
const byCodeName = (a, b) => isCodeName(b.name) - isCodeName(a.name); // decides only when the rest is equal

function statuses(page) {
  const units = [], flows = [], leave = new Set();
  function walk(n, status) {
    if (n.visible === false) return [];
    const l = label(n.name), now = l.status || status;
    if (n.type === 'SECTION') {
      const mine = n.children.flatMap(c => walk(c, now));
      if (LEFT_OUT.has(now) && mine.every(u => LEFT_OUT.has(u.status))) leave.add(n.id);
      if (mine.length > 1 && n.parent.type === 'PAGE') {
        // Ideas and old versions are not part of the flow, unless there is nothing else.
        const real = mine.filter(u => !LEFT_OUT.has(u.status)), count = real.length ? real : mine, known = count.filter(u => u.status);
        const ready = count.filter(u => u.status === 'READY' || u.status === 'LIVE').length;
        flows.push({ id: n.id, name: l.name, says: l.status, ready, total: count.length, undecided: count.length - known.length,
          status: known.length ? known.map(u => u.status).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))[0] : null, behind: known.filter(u => u.status !== 'READY' && u.status !== 'LIVE').map(u => u.name + ' (' + u.status + ')') });
      }
      return mine;
    }
    if (!UNITS.has(n.type)) return [];
    const u = { id: n.id, name: l.name, status: now, clash: l.clash || undefined };
    if (LEFT_OUT.has(now)) leave.add(n.id);
    units.push(u);
    return [u];
  }
  for (const c of page.children) walk(c, null);
  return { units, flows, leave };
}

async function pageDecisions(pageId) {
  const page = await figma.getNodeByIdAsync(pageId);
  if (!page || page.type !== 'PAGE') throw new Error('This page no longer exists.');
  figma.skipInvisibleInstanceChildren = true;
  const usage = await getUsage();
  await turn({ label: 'Loading the page' });
  await page.loadAsync();
  await countLayers([page], true, 'Collecting colours and texts');
  const ix = await fileIndex(), rules = await getRules(), groups = new Map();
  const byColor = new Map(ix.colors.map(c => [c.id, c]));
  const into = (key, make, n, by) => { if (!groups.has(key)) groups.set(key, Object.assign({ key, ids: [], hand: 0, by: {} }, make())); const g = groups.get(key); g.ids.push(n.id); if (by) g.by[by] = (g.by[by] || 0) + 1; else g.hand++; return g; };
  const { leave } = statuses(page);
  async function look(n, art) {
    await tick();
    if (leave.has(n.id)) return;
    art = art || ARTWORK.test(n.name);
    if (n.visible === false || n.type === 'INSTANCE') return;
    if (!art && PAINTED.has(n.type)) for (const [prop, st] of [['fills', 'fillStyleId'], ['strokes', 'strokeStyleId']]) {
      if (!Array.isArray(n[prop]) || n[st]) continue;
      for (const p of n[prop]) {
        if (p.type !== 'SOLID' || !seen(p)) continue;
        const a = p.boundVariables && p.boundVariables.color, own = a && byColor.get(a.id);
        if (a && (!own || STATE.test(own.name))) continue;
        const h = paintHex(p), role = paintRole(n, prop);
        const g = into('color:' + h + ':' + role, () => ({ kind: 'color', role, h, color: p.color, alpha: p.opacity === undefined ? 1 : p.opacity }), n, a && a.id);
        if (role === 'text' && !g.bg && n.fontSize !== figma.mixed && !/disabled/i.test(n.name)) { const bg = behind(n); if (bg) { const fg = mix(p.color, g.alpha, bg), need = needs(n); g.bg = hex(bg); if (contrast(fg, bg) < need) g.low = { fg, bg, need, ratio: contrast(fg, bg) }; } }
      }
    }
    if (!art && n.type === 'TEXT' && n.fontSize !== figma.mixed && n.fontName !== figma.mixed && typeof n.textStyleId === 'string' && !(n.boundVariables && n.boundVariables.fontSize)) {
      const st = n.textStyleId && ix.allStyles.get(n.textStyleId);
      if (!n.textStyleId || (st && !SPECIAL.test(st.name))) into('text:' + fontOf(n) + ':' + sizeOf(n), () => ({ kind: 'text', family: n.fontName.family, style: n.fontName.style, font: fontOf(n), size: sizeOf(n) }), n, n.textStyleId);
    }
    if ('children' in n) for (const c of n.children) await look(c, art);
  }
  for (const c of page.children) await look(c, false);

  const items = [], clear = { color: 0, text: 0 };
  for (const g of groups.values()) {
    let list, why, all, sure = true; // sure: good enough to accept without looking at each one
    const here = c => g.by[c.id] || 0;
    if (g.kind === 'color') {
      const r = ROLE[g.role], n = c => (usage.vars[c.id] || {})[g.role] || 0, a = c => c.c.a === undefined ? 1 : c.c.a;
      const far = c => colorDistance(c.c, g.color), close = c => Math.abs(a(c) - g.alpha) < 0.01 && far(c) <= NOTICEABLE;
      const fits = c => (!c.scopes.length || c.scopes.includes('ALL_SCOPES') || c.scopes.some(x => r.scopes.includes(x))) && !RETIRED.test(c.name) && !STATE.test(c.name) && (n(c) || r.fits.test(c.name));
      all = ix.colors.filter(c => !RETIRED.test(c.name));
      list = all.filter(c => here(c) || (c.h === g.h && fits(c))).sort((x, y) => n(y) - n(x) || here(y) - here(x) || byCodeName(x, y));
      why = 'Used most for ' + r.word + ' in this file.';
      const exact = list.length;
      if (!exact) {
        const near = all.filter(c => Math.abs(a(c) - g.alpha) < 0.01 && fits(c)).sort((x, y) => far(x) - far(y) || n(y) - n(x) || byCodeName(x, y));
        if (near.length && close(near[0]) && !g.low && !rules[g.key]) { clear.color++; continue; }
        sure = near.length > 0 && close(near[0]); list = near.slice(0, 4); why = 'The closest colour you already have for ' + r.word + '.';
      }
      if (g.low) { const b = readable(ix, usage, g.low.fg, g.low.bg, g.low.need); if (b) { sure = true; list = [b, ...list.filter(c => c.id !== b.id)]; why = 'The closest colour that is readable on ' + hex(g.low.bg) + '.'; } }
      else if (exact === 1 && !rules[g.key]) { clear.color++; continue; }
      list = list.map(c => ({ id: c.id, name: c.name, h: c.h, uses: n(c), here: here(c), close: close(c), low: !!g.low && contrast(mix(c.c, a(c), g.low.bg), g.low.bg) < g.low.need }));
      all = all.map(c => ({ id: c.id, name: c.name, h: c.h }));
    } else {
      const n = t => usage.styles[t.id] || 0;
      const same = ix.styles.filter(t => !SPECIAL.test(t.name) && t.fontName.family === g.family && t.fontName.style === g.style);
      list = same.filter(t => !sizeGap(t, g.size)).sort((x, y) => n(y) - n(x));
      why = 'Used most in this file.';
      const old = Object.keys(g.by).some(id => (ix.allStyles.get(id) || {}).name && !ix.styles.some(t => t.id === id));
      if (list.length === 1 && !old && !rules[g.key]) { clear.text++; continue; }
      if (!list.length) { list = ix.styles.filter(t => !SPECIAL.test(t.name) && t.fontName.family === g.family).sort((x, y) => sizeGap(x, g.size) + (x.fontName.style === g.style ? 0 : 1.5) - sizeGap(y, g.size) - (y.fontName.style === g.style ? 0 : 1.5) || n(y) - n(x)).slice(0, 4); why = 'The closest style you already have.'; sure = list.length > 0 && list[0].fontName.style === g.style && sizeGap(list[0], g.size) <= 1; }
      const show = t => ({ id: t.id, name: t.name, uses: n(t), here: here(t), look: t.fontName.family + ' ' + t.fontName.style + ', ' + Math.round(t.fontSize * 100) / 100 + ' px' });
      list = list.map(show); all = ix.styles.map(show);
    }
    const rule = ruled(rules, g.key, all);
    items.push({ key: g.key, kind: g.kind, role: g.role, word: g.role && ROLE[g.role].word, h: g.h, font: g.font, size: g.size, ids: g.ids, hand: g.hand, kinds: Object.keys(g.by).length,
      low: g.low ? { on: hex(g.low.bg), ratio: (Math.floor(g.low.ratio * 100) / 100).toFixed(2), need: g.low.need } : null, options: list.slice(0, 6), why, sure, rule: rule && { id: rule.id, name: rule.name, h: rule.h } });
  }
  items.sort((a, b) => b.ids.length - a.ids.length);
  return { page: page.id, title: page.name, clear, items,
    colors: ix.colors.filter(c => !RETIRED.test(c.name)).map(c => ({ id: c.id, name: c.name, h: c.h })).sort((a, b) => a.name.localeCompare(b.name)),
    styles: ix.styles.map(t => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name)) };
}

async function checkPage(pageId) {
  const page = await figma.getNodeByIdAsync(pageId);
  if (!page || page.type !== 'PAGE') throw new Error('This page no longer exists.');
  figma.skipInvisibleInstanceChildren = true;
  const usage = await getUsage();
  await turn({ label: 'Loading the page' });
  await page.loadAsync();
  await countLayers([page], true);
  const ix = await fileIndex(), found = new Map(), known = new Map();
  const put = (key, make, node, note, q, todo) => {
    if (!found.has(key)) found.set(key, Object.assign({ key, items: [] }, make()));
    found.get(key).items.push({ id: node.id, name: node.name, note: note || '', q, todo });
  };
  const exact = new Map(); for (const c of ix.colors) add(exact, c.h, c);
  const rules = await getRules(), byColor = new Map(ix.colors.map(c => [c.id, c]));
  const colorRule = (h, role) => { const c = ruled(rules, 'color:' + h + ':' + role, ix.colors); return c ? { id: c.id, name: c.name, c: c.c, h: c.h, uses: (usage.vars[c.id] || {})[role] || 0, rule: true } : null; };
  const live = usage.comps.filter(c => !c.old && !(usage.skip || []).includes(c.pageId));

  // Exact change for the AI fix list. Only made where the team has a rule.
  const usesOf = new Map(usage.comps.map(c => [c.id, c.uses]));
  const inComponent = n => { for (let x = n; x; x = x.parent) if (x.type === 'COMPONENT' || x.type === 'COMPONENT_SET') { const c = setOf(x); return { id: c.id, name: c.name, instances: usesOf.get(c.id) || 0 }; } return null; };
  const colorTodo = (n, prop, paint, from, now, rule) => ({ kind: 'color', prop, paint, from, uses: now || null, to: { id: rule.id, name: rule.name, value: rule.h }, shared: inComponent(n) });
  const textTodo = (n, now, rule) => ({ kind: 'text', from: fontOf(n) + ', ' + sizeOf(n) + ' px', uses: now || null, to: { id: rule.id, name: rule.name, value: fontOf(rule) + ', ' + sizeOf(rule) + ' px' }, shared: inComponent(n) });

  // What is marked READY must not use a component that is not finished.
  const status = statuses(page), readyUnits = new Map(status.units.filter(u => u.status === 'READY').map(u => [u.id, u])), told = new Set();
  let unit = null;
  for (const f of status.flows) if (f.says === 'READY' && f.behind.length) put('status:flow', () => ({ level: 3, impact: 'The developer may start too early', title: 'Marked READY, but not everything in it is', why: 'A flow is finished when all its screens are.', action: 'Change the label of the section, or finish the screens named beside it.' }), await figma.getNodeByIdAsync(f.id), listed(f.behind, 3));

  async function look(n, art, top) {
    await tick();
    if (status.leave.has(n.id)) return;
    if (readyUnits.has(n.id)) unit = readyUnits.get(n.id);
    art = art || ARTWORK.test(n.name);
    const refs = n.componentPropertyReferences || {};
    if (n.visible === false) {
      if (!refs.visible) put('hidden', () => ({ level: 1, impact: 'Slows the team down', title: 'Hidden layers', why: 'They make the file heavier and confuse whoever builds the page. Layers switched on and off by a component property are not listed.', action: 'Delete the ones nobody needs.' }), n);
      return;
    }
    const bv = n.boundVariables || {};
    for (const k of Object.keys(bv)) for (const a of (Array.isArray(bv[k]) ? bv[k] : [bv[k]])) if (a && a.id) {
      if (!known.has(a.id)) { let v = null; try { v = await figma.variables.getVariableByIdAsync(a.id); } catch (e) {} known.set(a.id, !!v); }
      if (!known.get(a.id)) put('ghost', () => ({ level: 3, impact: 'Theme changes won’t reach it', title: 'Links to a variable that no longer exists', why: 'These layers can no longer follow your theme.', action: 'Choose a current variable for the property named beside each layer.' }), n, k);
    }

    if (!art && PAINTED.has(n.type)) for (const [prop, st] of [['fills', 'fillStyleId'], ['strokes', 'strokeStyleId']]) {
      if (!Array.isArray(n[prop]) || n[st]) continue;
      for (const [paint, p] of n[prop].entries()) {
        if (p.type !== 'SOLID' || !seen(p)) continue;
        const h = paintHex(p), role = paintRole(n, prop), word = ROLE[role].word, rule = colorRule(h, role), bound = p.boundVariables && p.boundVariables.color;
        if (bound) {
          const now = byColor.get(bound.id);
          if (rule && now && now.id !== rule.id && !STATE.test(now.name)) put('color:rule:' + h + ':' + role + ':' + rule.id, () => ({ level: 2, impact: 'Pages look different from each other', grows: true, swatch: h.split('/')[0], title: h + ' ' + word + ' don’t follow your rule', why: 'They use another variable than the one your team chose.', action: 'Select all, then use ' + rule.name + '.', to: rule.name, reason: 'This is your rule.', fix: 'Use ' + rule.name + ' for ' + h + ' ' + word }), n, 'uses ' + now.name, undefined, colorTodo(n, prop, paint, h, now.name, rule));
          continue;
        }
        const best = rule ? rule : exact.has(h) ? bestVariable(exact.get(h), role, usage, n.name) : null;
        if (best) { put('color:' + h + ':' + role + ':' + best.name, () => ({ level: 2, impact: 'Colour changes won’t reach it', grows: true, swatch: h.split('/')[0], title: h + ' set by hand on ' + word, why: 'If this colour changes in your variables, these layers keep the old one.', action: 'Select all, then use ' + best.name + '. ' + (best.rule ? 'This is your rule.' : usedText(best, role)), to: best.name, reason: best.rule ? 'This is your rule.' : usedText(best, role), fix: 'Use ' + best.name + ' for ' + h + ' ' + word }), n, '', undefined, rule ? colorTodo(n, prop, paint, h, null, rule) : undefined); continue; }
        const o = p.opacity === undefined ? 1 : p.opacity, far = c => colorDistance(c.c, p.color);
        let near = exact.has(h) ? null : bestVariable(ix.colors.filter(c => Math.abs((c.c.a === undefined ? 1 : c.c.a) - o) < 0.01 && far(c) <= NOTICEABLE), role, usage, n.name);
        if (near) near = colorRule(near.h, role) || near;
        if (near) put('color:near', () => ({ level: 2, impact: 'Customers see an uneven look', title: 'Colours that are almost one of your variables', why: 'The difference is too small to be on purpose.', action: 'Use the variable named beside each layer.' }), n, h + ' → ' + near.name + ' (' + near.h + ')');
        else put('color:none', () => ({ level: 2, ask: true, impact: 'Customers see an uneven look', title: 'Colours without a fitting variable', why: 'No variable has this colour for this kind of layer, so there is nothing to apply yet.', action: 'Don’t pick one yourself. Send the list, then apply the answer.' }), n, h + ' on ' + word, 'Which variable should we use for ' + h + ' ' + word + '?');
      }
    }

    if (n.type === 'TEXT') {
      if (n.hasMissingFont) put('font', () => ({ level: 3, impact: 'Nobody can edit the text correctly', title: 'Missing font', why: 'The text can look different for each person and can’t be edited.', action: 'Install the font, or change the text to one your team has.' }), n);
      if (!art && typeof n.textStyleId === 'string' && n.textStyleId && n.fontSize !== figma.mixed && n.fontName !== figma.mixed && ix.allStyles.has(n.textStyleId)) {
        const now = ix.allStyles.get(n.textStyleId), rule = ruled(rules, 'text:' + fontOf(n) + ':' + sizeOf(n), ix.styles);
        if (rule && rule.id !== now.id && !SPECIAL.test(now.name)) put('text:rule:' + rule.id + fontOf(n) + sizeOf(n), () => ({ level: 2, impact: 'Pages look different from each other', grows: true, title: fontOf(n) + ', ' + sizeOf(n) + ' px doesn’t follow your rule', why: 'It uses another text style than the one your team chose.', action: 'Select all, then apply ' + rule.name + '. Check that the text still fits.', to: rule.name, reason: 'This is your rule.', fix: 'Apply ' + rule.name + ' to ' + fontOf(n) + ', ' + sizeOf(n) + ' px' }), n, 'uses ' + now.name, undefined, textTodo(n, now.name, rule));
      }
      if (!art && (n.fontSize === figma.mixed ? false : n.fontSize < 12)) put('text:small', () => ({ level: 1, impact: 'Customers struggle to read it', title: 'Text smaller than 12 px', why: 'Small text is hard to read, above all on a phone. 12 px is the smallest size in the shop guideline.', action: 'Use a text style of 12 px or more. Check that the text still fits.' }), n, sizeOf(n) + ' px');
      if (!art && !n.textStyleId && !bv.fontSize) {
        if (n.fontSize === figma.mixed || n.fontName === figma.mixed) put('text:mixed', () => ({ level: 2, impact: 'Text style changes won’t reach it', title: 'Text with several looks and no style', why: 'Sizes and spacing drift from page to page.', action: 'Apply a text style to each part, or split the text into layers.' }), n);
        else {
          const f = n.fontName.family + ' ' + n.fontName.style, size = Math.round(n.fontSize * 100) / 100;
          const chosen = ruled(rules, 'text:' + f + ':' + size, ix.styles), fit = chosen || ix.styles.filter(t => t.fontName.family === n.fontName.family && t.fontName.style === n.fontName.style && Math.abs(t.fontSize - n.fontSize) <= 1)
            .sort((a, b) => (Math.abs(a.fontSize - n.fontSize) < 0.05 ? 0 : Math.abs(a.fontSize - n.fontSize)) - (Math.abs(b.fontSize - n.fontSize) < 0.05 ? 0 : Math.abs(b.fontSize - n.fontSize)) || (usage.styles[b.id] || 0) - (usage.styles[a.id] || 0))[0];
          if (fit) put('text:' + f + size, () => ({ level: 2, impact: 'Text style changes won’t reach it', grows: true, title: f + ', ' + size + ' px without a text style', why: 'A change to your text styles won’t reach this text.', action: 'Select all, then apply ' + fit.name + (chosen ? ', your rule' : Math.abs(fit.fontSize - n.fontSize) < 0.05 ? '' : ' (' + Math.round(fit.fontSize * 100) / 100 + ' px, the closest size)') + '. Check that the text still fits.', to: fit.name, reason: chosen ? 'This is your rule.' : 'It is the closest style you have.', fix: 'Apply ' + fit.name + ' to ' + f + ', ' + size + ' px' }), n, '', undefined, chosen ? textTodo(n, null, chosen) : undefined);
          else put('text:none', () => ({ level: 2, ask: true, impact: 'Text style changes won’t reach it', title: 'Text without a fitting text style', why: 'No text style has this font at about this size.', action: 'Send the list, then apply the answer.' }), n, f + ', ' + size + ' px', 'Which text style should we use for ' + f + ', ' + size + ' px?');
        }
      }
      if (!art && !/disabled/i.test(n.name) && Array.isArray(n.fills) && n.fontSize !== figma.mixed && n.characters.trim()) {
        const p = n.fills.filter(seen), bg = p.length === 1 && p[0].type === 'SOLID' ? behind(n) : null;
        if (bg) {
          const fg = mix(p[0].color, p[0].opacity === undefined ? 1 : p[0].opacity, bg), r = contrast(fg, bg);
          const need = needs(n);
          if (r < need) {
            const rule = colorRule(paintHex(p[0]), 'text'), better = rule && contrast(mix(rule.c, rule.c.a === undefined ? 1 : rule.c.a, bg), bg) >= need ? rule : readable(ix, usage, fg, bg, need);
            const link = p[0].boundVariables && p[0].boundVariables.color, now = link && byColor.get(link.id);
            put('contrast:' + hex(fg) + hex(bg) + need, () => ({ level: 3, impact: 'Customers struggle to read it', swatch: hex(fg), title: hex(fg) + ' text on ' + hex(bg) + ' is hard to read', why: 'Contrast is ' + (Math.floor(r * 100) / 100).toFixed(2) + '. The accessibility guideline (WCAG AA) asks for ' + need + ' at this size.', action: better ? 'Use ' + better.name + ' (' + better.h + '), ' + (better.rule ? 'your rule.' : 'the closest colour that is readable here.') : 'Use a stronger text colour or another background.', to: better && better.name, reason: better && (better.rule ? 'This is your rule.' : 'It is the closest colour that is readable here.'), fix: better && 'Use ' + better.name + ' for ' + hex(fg) + ' text on ' + hex(bg) }), n, '', undefined, better && better.rule && !n.fillStyleId ? colorTodo(n, 'fills', n.fills.findIndex(x => x.visible !== false), paintHex(p[0]), now && now.name, rule) : undefined);
          }
        }
      }
    }

    if (n.type === 'FRAME') {
      if (n.detachedInfo) {
        let name = '';
        if (n.detachedInfo.type === 'local') { const c = await figma.getNodeByIdAsync(n.detachedInfo.componentId).catch(() => null); if (c && pageOf(c)) name = setOf(c).name; }
        put('detached', () => ({ level: 2, impact: 'Component updates won’t reach it', grows: true, title: 'Detached instances', why: 'These no longer change when the component changes.', action: 'Replace each one with an instance from the library. If it differs on purpose, ignore it here.' }), n, name ? 'was ' + name : n.detachedInfo.type === 'library' ? 'from another library' : 'main component not found');
      }
      const kids = n.children.filter(c => c.visible !== false);
      if (!top && !art && n.layoutMode === 'NONE' && kids.length > 1 && !kids.every(c => SHAPES.has(c.type) || c.type === 'GROUP'))
        put('layout', () => ({ level: 2, impact: 'Breaks with longer text or other screens', title: 'Frames without auto layout', why: 'Longer texts or other screen sizes will break them.', action: 'Add auto layout, unless things overlap on purpose.' }), n);
    }
    if (n.type !== 'INSTANCE' && (n.layoutMode === 'HORIZONTAL' || n.layoutMode === 'VERTICAL')) {
      const keys = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];
      if (n.primaryAxisAlignItems !== 'SPACE_BETWEEN' && n.children.length > 1) keys.push('itemSpacing');
      const bad = [...new Set(keys.filter(k => n[k] && !bv[k] && n[k] % 2 !== 0).map(k => n[k]))];
      if (bad.length) put('spacing', () => ({ level: 1, impact: 'Customers see an uneven look', title: 'Uneven spacing values', why: 'Odd or broken numbers usually come from scaling or dragging by hand.', action: 'Use the spacing named beside each layer.' }), n, bad.map(x => {
        const v = ix.spaces.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
        return Math.round(x * 100) / 100 + (v ? ' → ' + v.x + ' (' + v.name + ')' : ' → ' + Math.round(x / 4) * 4);
      }).join(', '));
    }
    if (n.type === 'INSTANCE') {
      const m = await n.getMainComponentAsync().catch(() => null);
      if (unit && m && !m.remote && pageOf(m)) {
        const c = setOf(m), st = statusOf(c), once = unit.id + c.id;
        if (st && st !== 'READY' && st !== 'LIVE' && !told.has(once)) {
          told.add(once);
          const name = label(c.name).name;
          put('status:' + c.id, () => ({ level: 3, impact: 'The developer may start too early', title: 'Marked READY, but uses ' + name + ', which is ' + st, component: name, main: c.id, where: pageOf(c).name, state: st, why: st === 'OLD' ? 'This component should no longer be used.' : 'The developer would build it before it is finished.', action: 'Finish ' + name + ' first, or change the label of the screen.' }), { id: unit.id, name: unit.name });
        }
      }
      if (m && m.remote) {
        const name = setOf(m).name, twin = live.find(c => c.name.trim().toLowerCase() === name.trim().toLowerCase());
        put('external', () => ({ level: 2, impact: 'You can’t change it in this file', title: 'External components', why: 'Their main component is in another file. Nobody can finish or restyle them here, and they can change without you.', action: 'Use a component from this file.' }), n, 'instance of ' + name + (twin ? ' → also in this file' : ', not in this file yet'));
      }
      if (m && !m.remote && !pageOf(m)) {
        const name = setOf(m).name, stem = name.split('/')[0].trim().toLowerCase();
        let to = null;
        for (const c of live.filter(c => c.uses && c.name.split('/')[0].trim().toLowerCase() === stem).sort((a, b) => SAYS_OLD.test(a.name) - SAYS_OLD.test(b.name) || b.uses - a.uses)) { const x = await figma.getNodeByIdAsync(c.id).catch(() => null); if (x && pageOf(x)) { to = c; break; } }
        if (to) put('deleted:' + name, () => ({ level: 2, impact: 'Component updates won’t reach it', grows: true, title: 'Instances of a deleted component: ' + name, why: 'The main component is gone, so nobody can update these in one place.', action: 'Swap them for ' + to.name + ', the most used one with a similar name (' + to.uses + (to.uses === 1 ? ' use' : ' uses') + '). Compare one before you swap them all.', to: to.name, reason: 'It is the most used component with a similar name.', fix: 'Swap ' + name + ' for ' + to.name }), n);
        else put('deleted:none', () => ({ level: 2, ask: true, impact: 'Component updates won’t reach it', title: 'Instances of deleted components without a clear replacement', why: 'The main component is gone, and no component in use has a similar name.', action: 'Send the list, then swap them. The main component can also be restored from the right-hand panel.' }), n, name, 'What replaces the deleted component “' + name + '”?');
      }
      return; // what is inside an instance is checked where its component lives
    }
    if ('children' in n) for (const c of n.children) { if (n.type === 'SECTION') unit = null; await look(c, art, false); }
  }
  for (const c of page.children) { unit = null; await look(c, false, c.type !== 'SECTION'); }
  // Text that needs a more readable colour gets that advice only, not a second one about its current colour.
  const unreadable = new Set([...found.values()].filter(f => f.key.startsWith('contrast:') && f.fix).flatMap(f => f.items.map(i => i.id)));
  for (const f of found.values()) if (f.key.startsWith('color:')) f.items = f.items.filter(i => !unreadable.has(i.id));
  return { scope: page.id, title: page.name, layers: counted, status: { units: status.units, flows: status.flows }, findings: [...found.values()].filter(f => f.items.length) };
}

// ---------- One component ----------
// Which states a component needs is guessed from its name. Whether it has them is read from its variants and settings.
const STATES = {
  hover: ['Hover', 'the mouse is over it', /hover|mouse ?over/i], focus: ['Focus', 'it is reached with the keyboard', /focus/i],
  pressed: ['Pressed', 'it is being clicked', /press|\bactive\b/i], disabled: ['Disabled', 'it can’t be used', /disabled|inactive/i],
  error: ['Error', 'the value is wrong', /error|invalid|wrong/i], filled: ['Filled', 'something is typed in', /filled|typed|has value/i],
  checked: ['Selected', 'it is switched on', /\bchecked|\bselected|\bon\b/i], active: ['Active', 'it is the current one', /\bactive\b|current|selected/i],
  min: ['Lowest number', 'minus can’t be used', /\bmin(imum)?\b|minus.*disabled|disabled.*minus|lowest/i], max: ['Highest number', 'plus can’t be used', /\bmax(imum)?\b|plus.*disabled|disabled.*plus|highest/i]
};
const TYPES = [
  ['number field', /qty|quantity|stepper|counter/i, ['hover', 'focus', 'disabled', 'min', 'max', 'error']],
  ['choice', /checkbox|radio|switch|toggle/i, ['hover', 'focus', 'checked', 'disabled']],
  ['field', /input|field|select|search|textarea|dropdown|picker/i, ['hover', 'focus', 'filled', 'error', 'disabled']],
  ['button', /button|btn|\bcta\b/i, ['hover', 'focus', 'pressed', 'disabled']],
  ['link', /link|\btabs?\b|menu item/i, ['hover', 'focus', 'active']]
];
const UNCLEAR = /^(property|variant|boolean|text|instance|default)\s*\d+$/i;
async function checkComponent() {
  const picked = figma.currentPage.selection;
  if (picked.length !== 1) throw new Error(picked.length ? 'Select only one component in Figma, then press Check.' : 'Select a component in Figma first, then press Check.');
  let c = picked[0];
  if (c.type === 'INSTANCE') c = await c.getMainComponentAsync().catch(() => null);
  else while (c && c.type !== 'COMPONENT' && c.type !== 'COMPONENT_SET') c = c.parent && c.parent.type !== 'PAGE' && c.parent.type !== 'DOCUMENT' ? c.parent : null;
  if (!c) throw new Error('This isn’t a component. Select a main component, or an instance of one.');
  c = setOf(c);
  if (c.remote) throw new Error(c.name + ' comes from another file. Open that file to check it.');
  const home = pageOf(c);
  if (!home) throw new Error('The main component of ' + c.name + ' was deleted.');
  figma.skipInvisibleInstanceChildren = true;
  const usage = await getUsage();
  await home.loadAsync();
  await countLayers([c], true, 'Checking the component');
  const ix = await fileIndex(), rules = await getRules(), exact = new Map(), found = new Map(), name = label(c.name).name, looks = c.type === 'COMPONENT_SET' ? c.children : [c];
  for (const x of ix.colors) add(exact, x.h, x);
  // The key has the component's id, so that ignoring something here doesn't hide it for other components.
  const put = (kind, level, impact, title, why, action, item) => { const key = 'c:' + kind + ':' + c.id; if (!found.has(key)) found.set(key, { key, level, impact, title, why, action, items: [] }); found.get(key).items.push(Object.assign({ id: '', note: '' }, item)); };

  let defs = {}; try { defs = c.componentPropertyDefinitions || {}; } catch (e) { put('broken', 3, 'Nobody can choose the right version', 'Figma can’t read the variants', 'Two variants probably have the same settings.', 'Give each variant its own settings.', { id: c.id, name }); }
  const words = [];
  for (const [k, d] of Object.entries(defs)) {
    const p = k.replace(/#[^#]*$/, '').trim();
    if (d.type !== 'TEXT') words.push(p);
    for (const o of d.variantOptions || []) words.push(o, p + ' ' + o);
    const odd = (d.variantOptions || []).filter(o => UNCLEAR.test(o.trim()));
    if (UNCLEAR.test(p)) put('props', 2, 'People choose the wrong version', 'Settings with an unclear name', 'Nobody can tell what they change. The developer needs the name too.', 'Name them after what they change, such as Size or State.', { id: c.id, name: p, note: d.variantOptions ? listed(d.variantOptions, 4) : '' });
    if (odd.length) put('values', 2, 'People choose the wrong version', 'Choices with an unclear name', 'Nobody can tell them apart in the list.', 'Name them after what you see, such as Small or Disabled.', { id: c.id, name: p, note: listed(odd, 4) });
  }
  const type = TYPES.find(t => t[1].test(name)), has = k => words.some(w => STATES[k][2].test(w));
  if (type) for (const k of type[2]) if (!has(k)) put('states', 3, 'The developer has to guess', 'States that are missing', 'For a ' + type[0] + ', these are usually needed.', 'Draw them as variants.', { name: STATES[k][0], note: 'when ' + STATES[k][1], go: c.id });
  if (!type && !Object.keys(STATES).some(has)) put('nostates', 1, 'The developer has to guess', 'No states found', 'The plugin can’t tell from the name if this needs any.', 'If customers can click it or type in it, draw its states.', { id: c.id, name });

  async function look(n, art) {
    await tick();
    art = art || ARTWORK.test(n.name);
    const at = looks.length > 1 ? 'in ' + (looks.find(v => { for (let x = n; x; x = x.parent) if (x === v || x.id === v.id) return true; return false; }) || c).name : '';
    const item = note => ({ id: n.id, name: n.name, note: [note, at].filter(Boolean).join(', ') }), off = STATES.disabled[2].test(at + n.name);
    if (n.visible === false) { if (!(n.componentPropertyReferences || {}).visible) put('hidden', 1, 'Slows the team down', 'Hidden layers', 'Nobody knows if they are still needed. Layers switched on and off by a setting are not listed.', 'Delete them, or connect them to a setting.', item('')); return; }
    if (n.type !== 'INSTANCE' && DEFAULT_NAME.test(n.name) && n !== c) put('names', 1, 'Slows the team down', 'Layers without a real name', 'The developer can’t tell what they are.', 'Name them after what they are, such as Label or Icon.', item(''));
    if (!art && PAINTED.has(n.type) || !art && SHAPES.has(n.type)) for (const [prop, st] of [['fills', 'fillStyleId'], ['strokes', 'strokeStyleId']]) {
      if (n.type === 'COMPONENT_SET' || !Array.isArray(n[prop])) continue;
      for (const p of n[prop]) {
        if (p.type !== 'SOLID' || !seen(p)) continue;
        const h = paintHex(p), role = paintRole(n, prop);
        if (!n[st] && !(p.boundVariables && p.boundVariables.color)) {
          const best = ruled(rules, 'color:' + h + ':' + role, ix.colors) || (exact.has(h) ? bestVariable(exact.get(h), role, usage, at + n.name) : null);
          put('colour', 2, 'Colour changes won’t reach it', 'Colours set by hand', 'When the variable changes, this component stays behind, and so does every instance.', 'Use a colour variable.', Object.assign(item(h + (best ? ' → ' + best.name : ', no fitting variable')), { swatch: h.split('/')[0] }));
        }
      }
    }
    const drawn = SHAPES.has(n.type) && n.type !== 'RECTANGLE' && !art;
    if ((n.type === 'TEXT' && n.fontSize !== figma.mixed && n.characters.trim() || drawn) && !off) {
      const l = [n.fills, n.strokes].find(x => Array.isArray(x) && x.some(seen)) || [], p = l.filter(seen), bg = p.length === 1 && p[0].type === 'SOLID' ? behind(n) : null;
      if (bg) { const need = drawn ? 3 : needs(n), x = contrast(mix(p[0].color, p[0].opacity === undefined ? 1 : p[0].opacity, bg), bg); if (x < need) put('contrast', 3, 'Customers struggle to see it', 'Hard to see', 'Text needs a contrast of 4.5, large text and icons need 3 (WCAG AA).', 'Choose a stronger colour.', Object.assign(item((Math.floor(x * 10) / 10) + ' of ' + need), { swatch: paintHex(p[0]).split('/')[0] })); }
    }
    if (n.type === 'TEXT' && !n.textStyleId && !(n.boundVariables && n.boundVariables.fontSize)) put('text', 2, 'Text style changes won’t reach it', 'Text without a text style', 'A change to your text styles won’t reach it.', 'Apply a text style.', item(n.fontSize === figma.mixed || n.fontName === figma.mixed ? 'several looks' : fontOf(n) + ', ' + sizeOf(n) + ' px'));
    if (n.type === 'INSTANCE') { const m = await n.getMainComponentAsync().catch(() => null); if (m && m.remote) put('external', 2, 'You can’t change it in this file', 'External components inside it', 'Their main component is in another file. Nobody can finish or restyle them here.', 'Use a component from this file.', item('instance of ' + setOf(m).name)); return; }
    if ('children' in n) for (const x of n.children) await look(x, art);
  }
  await look(c, false);
  for (const v of looks) if (v.layoutMode === 'NONE' && v.children.filter(x => x.visible !== false && !SHAPES.has(x.type)).length > 1) put('layout', 2, 'Breaks with longer text', 'No auto layout', 'A longer text or bigger number won’t fit.', 'Add auto layout.', { id: v.id, name: v.name });
  if (!(c.description || '').trim()) put('note', 1, 'The developer has to guess', 'No note for the developer', 'A short note says when to use it and what it is called in the code.', 'Write one or two sentences.', { id: c.id, name });
  return { scope: 'component:' + c.id, title: name, layers: counted, about: { id: c.id, page: home.name, status: statusOf(c), looks: looks.length, type: type ? type[0] : '', settings: Object.keys(defs).map(k => k.replace(/#[^#]*$/, '')) }, findings: [...found.values()] };
}

async function checkLibrary(skip) {
  figma.skipInvisibleInstanceChildren = true;
  const usage = await scanUsage(skip), comps = usage.comps, uses = new Map(comps.map(c => [c.id, c.uses])), off = new Set(skip);
  const mine = comps.filter(c => !off.has(c.pageId)), out = [];
  const item = c => { const u = uses.get(c.id) || 0; return { id: c.id, name: c.name, note: (u ? u + (u === 1 ? ' use' : ' uses') : 'no instance found') + ', ' + c.page.replace(/^[^\p{L}\d]+/u, '') }; };
  const finding = (key, level, impact, title, why, action, items) => { if (items.length) out.push({ key, level, impact, title, why, action, items }); };

  const fam = new Map();
  for (const c of mine) { const m = c.name.trim().match(/^(.*?)[\s/_-]*\d+(\s*\/.*)?$/); add(fam, (m && m[1] ? m[1] : c.name).trim().replace(/[\s/_-]+$/, '').toLowerCase(), c); }
  const inFamily = new Set();
  for (const [, l] of [...fam].sort((a, b) => b[1].length - a[1].length)) if (l.length > 1) {
    l.forEach(c => inFamily.add(c.id));
    const none = l.filter(c => !uses.get(c.id)).length, name = l[0].name.trim().replace(/[\s/_-]*\d+(\s*\/.*)?$/, '') || l[0].name;
    finding('family:' + name.toLowerCase(), l.length - none > 1 ? 2 : 1, 'Pages look different from each other', name + ': ' + l.length + ' versions' + (none ? ', ' + none + ' not used' : ''), 'People can’t tell which one is right, so they pick at random.', 'Agree on which versions stay. Turn small differences into variants of one component.', l.slice().sort((a, b) => (uses.get(b.id) || 0) - (uses.get(a.id) || 0)).map(item));
  }
  finding('unused', 1, 'Slows the team down', 'Components without an instance in this file', 'They may clutter the library. But some can still be in use: in another file, or swapped in inside another component, where the plugin can’t see it.', 'Don’t delete them from this list alone. Ask the team, then move them to an archive page and wait.', mine.filter(c => !uses.get(c.id) && !inFamily.has(c.id)).map(item));
  finding('says-old', 1, 'People choose the wrong version', 'Components with a name that says old', 'The name says they are old, but they have no OLD label. Nobody knows if they may still be used.', 'If they are old, put ⚫ OLD in front of the name of the section around them. If not, change the name.', mine.filter(c => !c.old && SAYS_OLD.test(c.name)).map(item));
  finding('variants', 1, 'Slows the file and the team down', 'Components with more than 30 variants', 'They are slow to load and hard to keep correct.', 'Replace on/off variants, such as an icon, with component properties.', mine.filter(c => c.variants > 30).map(c => ({ id: c.id, name: c.name, note: c.variants + ' variants' })));

  const ix = await fileIndex(), same = new Map(); for (const c of ix.colors) add(same, c.h, c.name);
  const raw = new Map(ix.vars.map(v => [v.name, Object.values(v.valuesByMode).some(x => x && x.type === 'VARIABLE_ALIAS')]));
  finding('vars', 2, 'Rebranding takes longer and misses places', 'Colour variables with the same value', 'To change the colour you have to find and edit each of them.', 'Keep one and point the others to it, or delete them.', [...same].map(([h, l]) => [h, l.filter(n => !raw.get(n))]).filter(x => x[1].length > 1).map(([h, l]) => ({ id: '', name: l.join('  =  '), note: h, swatch: h.split('/')[0] })));
  return { scope: 'library', title: 'Components and variables', layers: counted, findings: out };
}

// ---------- Before and after an AI fix ----------
// Records every layer of a page as four short codes: look, text, place and build. Comparing them later shows what changed.
// What the fix list may change is left out of the codes, so only other changes show up.
// One record is kept, on this computer. It is found by page id, so it also works in a copy of the file.
const SNAP = 'audit:before', KINDS = ['look', 'text', 'place', 'build'];
const LOOK = ['effects', 'opacity', 'visible', 'blendMode', 'isMask', 'cornerRadius', 'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius', 'strokeWeight', 'strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeAlign', 'dashPattern', 'clipsContent'];
const TYPE = ['fontName', 'fontSize', 'lineHeight', 'letterSpacing', 'paragraphSpacing', 'paragraphIndent', 'textCase', 'textDecoration'];
const PLACE = ['layoutMode', 'layoutWrap', 'primaryAxisAlignItems', 'counterAxisAlignItems', 'layoutSizingHorizontal', 'layoutSizingVertical', 'layoutPositioning', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'counterAxisSpacing'];
const BOUND_TYPE = new Set([...TYPE, 'fontFamily', 'fontStyle', 'fontWeight']);
const flat = v => JSON.stringify(v, (k, x) => typeof x === 'symbol' ? 'mixed' : typeof x === 'number' ? Math.round(x * 1000) / 1000 : x) || '';
const code = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

function namer() {
  const seen = new Map();
  const get = async (id, read) => { if (!seen.has(id)) { let x = null; try { x = await read(id); } catch (e) {} seen.set(id, x ? x.name : id); } return seen.get(id); };
  const variable = id => get(id, i => figma.variables.getVariableByIdAsync(i)), style = id => typeof id === 'string' && id ? get(id, i => figma.getStyleByIdAsync(i)) : id ? 'mixed' : '';
  // Names instead of ids, because a copy of the file can have other ids.
  const bound = async v => { if (Array.isArray(v)) { const l = []; for (const x of v) l.push(await bound(x)); return l; } if (v && v.type === 'VARIABLE_ALIAS') return variable(v.id); if (v && typeof v === 'object') { if (typeof v.id === 'string' && Object.keys(v).length <= 2) return variable(v.id); const o = {}; for (const k of Object.keys(v)) o[k] = await bound(v[k]); return o; } return v; };
  return { variable, style, bound };
}

async function record(page, fixes, label) {
  const names = namer(), allowed = new Map(), layers = {};
  for (const g of fixes) for (const l of g.layers) { if (!allowed.has(l.id)) allowed.set(l.id, new Set()); allowed.get(l.id).add(g.kind === 'text' ? 'text' : g.property + l.paint); }
  const none = new Set(), pick = (n, keys) => keys.map(k => n[k]);
  await countLayers([page], false, label);
  async function look(n) {
    await tick();
    const may = allowed.get(n.id) || none, bv = n.boundVariables || {}, isText = n.type === 'TEXT', own = {}, type = {};
    for (const k of Object.keys(bv)) if (k !== 'fills' && k !== 'strokes') (isText && BOUND_TYPE.has(k) ? type : own)[k] = await names.bound(bv[k]);
    const paints = async prop => {
      if (!Array.isArray(n[prop])) return n[prop];
      const out = [];
      for (const [i, p] of n[prop].entries()) { const x = Object.assign({}, p, { boundVariables: await names.bound(p.boundVariables || {}) }); if (may.has(prop + i)) { delete x.color; delete x.boundVariables; } out.push(x); }
      return out;
    };
    const styleOf = async (prop, id) => [...may].some(x => x.startsWith(prop)) ? '' : names.style(n[id]);
    const main = n.type === 'INSTANCE' ? await n.getMainComponentAsync().catch(() => null) : null;
    layers[n.id] = [
      [await paints('fills'), await paints('strokes'), await styleOf('fills', 'fillStyleId'), await styleOf('strokes', 'strokeStyleId'), await names.style(n.effectStyleId), pick(n, LOOK), own],
      isText ? [n.characters, n.textAlignHorizontal, n.textAlignVertical, n.textAutoResize, may.has('text') ? '' : [pick(n, TYPE), await names.style(n.textStyleId), type]] : '',
      [Math.round(n.x * 10), Math.round(n.y * 10), Math.round(n.width * 10), Math.round(n.height * 10), n.rotation, pick(n, PLACE)],
      [n.type, n.name, n.parent.id, main ? main.id : '', n.type === 'INSTANCE' ? n.componentProperties : '', n.type === 'INSTANCE' && !may.size ? n.overrides : '']
    ].map(x => code(flat(x))).join(' ') + '|' + n.name.slice(0, 30);
    if (n.type !== 'INSTANCE' && 'children' in n) for (const c of n.children) await look(c);
  }
  for (const c of page.children) await look(c);
  // Variables and styles belong to the whole file, so a change there reaches other pages too.
  const shared = {}, cols = new Map((await figma.variables.getLocalVariableCollectionsAsync()).map(c => [c.id, c.name]));
  for (const v of await figma.variables.getLocalVariablesAsync()) shared['Variable ' + (cols.get(v.variableCollectionId) || '') + ': ' + v.name] = code(flat(await names.bound(Object.values(v.valuesByMode))));
  for (const t of await figma.getLocalTextStylesAsync()) shared['Text style: ' + t.name] = code(flat(pick(t, TYPE)));
  for (const t of await figma.getLocalPaintStylesAsync()) shared['Colour style: ' + t.name] = code(flat(t.paints));
  return { layers, shared };
}

// The frame a person sees as one screen: directly on the page or in a section.
const screenOf = n => { while (n.parent && n.parent.type !== 'PAGE' && n.parent.type !== 'SECTION') n = n.parent; return n; };
async function picture(n) {
  try { return await n.exportAsync({ format: 'JPG', constraint: { type: 'WIDTH', value: Math.max(1, Math.round(Math.min(700, n.width || 700))) } }); } catch (e) { return null; }
}
const PICTURES = 12, PICTURE_SPACE = 2500000;

async function takeBefore(pageId, fixes) {
  const page = await figma.getNodeByIdAsync(pageId);
  if (!page || page.type !== 'PAGE') throw new Error('This page no longer exists.');
  await page.loadAsync();
  const rec = await record(page, fixes, 'Remembering how the page is now'), screens = new Map(), shots = [];
  for (const g of fixes) for (const l of g.layers) { const n = await figma.getNodeByIdAsync(l.id); if (n && pageOf(n)) { const s = screenOf(n); screens.set(s.id, s); } }
  let space = 0, i = 0;
  for (const s of screens.values()) {
    await turn({ label: 'Taking pictures', done: i++, total: screens.size });
    if (shots.length >= PICTURES || space >= PICTURE_SPACE) break;
    const p = await picture(s); if (!p || space + p.length > PICTURE_SPACE) continue;
    space += p.length; shots.push({ id: s.id, name: s.name, image: p });
  }
  const snap = { page: page.id, title: page.name, file: figma.root.name, at: new Date().toISOString(), fixes, layers: rec.layers, shared: rec.shared, shots, screens: screens.size };
  try { await figma.clientStorage.setAsync(SNAP, snap); }
  catch (e) {
    snap.shots = [];
    try { await figma.clientStorage.setAsync(SNAP, snap); } catch (e2) { throw new Error('This page is too large to remember, so the result couldn’t be compared. No fix list was saved. Choose a smaller page.'); }
  }
  return about(snap);
}
const about = s => s ? { page: s.page, file: s.file, at: s.at, layers: s.fixes.reduce((n, g) => n + g.layers.length, 0), pictures: s.shots.length, screens: s.screens } : null;

async function compareNow(pageId) {
  const snap = await store.get(SNAP);
  if (!snap || snap.page !== pageId) throw new Error('There is no saved fix list for this page.');
  const page = await figma.getNodeByIdAsync(pageId);
  if (!page || page.type !== 'PAGE') throw new Error('This page no longer exists.');
  await page.loadAsync();
  const now = await record(page, snap.fixes, 'Comparing layers'), was = snap.layers, names = namer(), ids = Object.keys(was);
  if (ids.length && ids.filter(id => now.layers[id]).length < ids.length / 2) throw new Error('Most layers are different. The fix list was made in “' + snap.file + '”. Open that file or its copy.');
  const open = [], other = [], moved = [], split = s => { const i = s.indexOf('|'); return [s.slice(0, i).split(' '), s.slice(i + 1)]; };
  let done = 0, all = 0;
  for (const g of snap.fixes) for (const l of g.layers) {
    all++;
    const n = await figma.getNodeByIdAsync(l.id);
    let id = '', note = 'still ' + (g.uses || g.from);
    if (!n || !pageOf(n)) note = 'the layer is gone';
    else if (g.kind === 'text') id = typeof n.textStyleId === 'string' ? n.textStyleId : '';
    else { const p = Array.isArray(n[g.property]) && n[g.property][l.paint], b = p && p.boundVariables && p.boundVariables.color; id = b ? b.id : ''; }
    let good = !!id && id === g.to.id;
    if (id && !good) {
      const name = g.kind === 'text' ? await names.style(id) : await names.variable(id), read = g.kind === 'text' ? i => figma.getStyleByIdAsync(i) : i => figma.variables.getVariableByIdAsync(i);
      good = name === g.to.name && !(await read(g.to.id).catch(() => null)); // a copy can have other ids
      note = 'uses ' + name;
    }
    if (good) done++; else open.push({ id: n ? l.id : '', name: l.name, note: note + ', should be ' + g.to.name });
  }
  const WORDS = { look: 'colour or look', text: 'text', build: 'name, component or position in the layers' };
  for (const id of ids) {
    const [a, name] = split(was[id]);
    if (!now.layers[id]) { other.push({ id: '', name, note: 'deleted' }); continue; }
    const [b] = split(now.layers[id]), diff = KINDS.filter((k, i) => a[i] !== b[i]);
    const bad = diff.filter(k => k !== 'place').map(k => WORDS[k]);
    if (bad.length) other.push({ id, name, note: bad.join(', ') + ' changed' }); else if (diff.length) moved.push({ id, name, note: 'moved or resized' });
  }
  for (const id of Object.keys(now.layers)) if (!was[id]) other.push({ id, name: split(now.layers[id])[1], note: 'new' });
  const shared = [...new Set([...Object.keys(snap.shared), ...Object.keys(now.shared)])].filter(k => snap.shared[k] !== now.shared[k]).map(k => ({ id: '', name: k, note: !(k in now.shared) ? 'deleted' : !(k in snap.shared) ? 'new' : 'changed' }));
  const shots = [];
  for (const [i, s] of snap.shots.entries()) {
    await turn({ label: 'Taking pictures', done: i, total: snap.shots.length });
    const n = await figma.getNodeByIdAsync(s.id); shots.push({ id: s.id, name: s.name, before: s.image, after: n && pageOf(n) ? await picture(n) : null });
  }
  return { page: pageId, title: page.name, at: snap.at, from: snap.file, copy: snap.file !== figma.root.name, checked: Object.keys(now.layers).length, all, done, open, other, moved, shared, shots, screens: snap.screens, text: snap.fixes.some(g => g.kind === 'text') };
}

figma.showUI(__html__, { width: 600, height: 720, themeColors: true, title: 'File Audit v' + VERSION });
figma.ui.onmessage = async m => {
  if (m.type === 'stop') { stop = true; return; }
  if (m.type === 'check' || m.type === 'report' || m.type === 'decide' || m.type === 'before' || m.type === 'compare') stop = false;
  try {
    if (m.type === 'ready') figma.ui.postMessage({ init: { version: VERSION, file: figma.root.name, current: figma.currentPage.id,
      pages: figma.root.children.map(p => ({ id: p.id, name: p.name })), skip: (await store.get(keyFor('skip'))) || [] } });
    if (m.type === 'check') {
      const r = m.scope === 'library' ? await checkLibrary(m.skip || []) : m.scope === 'component' ? await checkComponent() : await checkPage(m.scope);
      if (m.scope === 'library') await store.set(keyFor('skip'), m.skip || []);
      r.ignored = (await store.get(keyFor('ignored'))) || {};
      r.before = (await store.get(keyFor('last:' + r.scope))) || null;
      figma.ui.postMessage({ result: r });
    }
    if (m.type === 'decide') figma.ui.postMessage({ decisions: await pageDecisions(m.scope) });
    if (m.type === 'rule') { const r = await getRules(); for (const [k, v] of Object.entries(m.rules)) if (v) Object.assign(r, cleanRules({ [k]: v })); else delete r[k]; await store.set(keyFor('rules'), r); }
    if (m.type === 'rules-out') figma.ui.postMessage({ rulesFile: { plugin: 'File Audit', version: VERSION, file: figma.root.name, rules: await getRules() } });
    if (m.type === 'rules-in') { const add = cleanRules(m.rules), n = Object.keys(add).length; if (n) await store.set(keyFor('rules'), Object.assign(await getRules(), add)); figma.ui.postMessage({ loaded: n }); }
    if (m.type === 'ignored') await store.set(keyFor('ignored'), m.ignored);
    if (m.type === 'before') figma.ui.postMessage({ before: await takeBefore(m.scope, m.fixes) });
    if (m.type === 'compare') figma.ui.postMessage({ compared: await compareNow(m.scope) });
    if (m.type === 'page') figma.ui.postMessage({ pageState: { scope: m.scope, snap: about(await store.get(SNAP)), last: (await store.get(keyFor('last:' + m.scope))) || null, ticks: (await store.get(keyFor('ticks:' + m.scope))) || {},
      team: Object.keys(await getRules()).filter(k => k.startsWith('check:')).map(k => k.slice(6)) } });
    if (m.type === 'ticks') await store.set(keyFor('ticks:' + m.scope), m.ticks);
    if (m.type === 'counts') await store.set(keyFor('last:' + m.scope), m.counts);
    if (m.type === 'show') {
      const nodes = (await Promise.all(m.ids.map(id => figma.getNodeByIdAsync(id).catch(() => null)))).filter(n => n && pageOf(n));
      if (!nodes.length) { figma.ui.postMessage({ note: 'This layer is gone. Check again.', bad: true }); return; }
      const page = pageOf(nodes[0]), here = nodes.filter(n => pageOf(n).id === page.id), moved = page.id !== figma.currentPage.id;
      try {
        if (moved) await figma.setCurrentPageAsync(page);
        page.selection = here; figma.viewport.scrollAndZoomIntoView(here);
      } catch (e) { figma.ui.postMessage({ note: 'Figma couldn’t select it. Look for “' + here[0].name + '” in the layer list.', bad: true }); return; }
      const unseen = here.every(n => { for (let x = n; x && x.type !== 'PAGE'; x = x.parent) if (x.visible === false) return true; return false; });
      figma.ui.postMessage({ note: unseen ? 'Selected, but hidden. Look at the layer list on the left.' : (here.length === 1 ? here[0].name.slice(0, 40) + ' is selected' : here.length + ' layers selected') + (moved ? ', on the page ' + page.name.replace(/^[^\p{L}\d]+/u, '') : '') });
    }
    if (m.type === 'report') { for (const k of Object.keys(F)) delete F[k]; figma.ui.postMessage({ report: await run() }); }
  } catch (e) { figma.ui.postMessage(e && e.message === STOPPED ? { stopped: true } : { error: String((e && e.message) || e) }); }
};
