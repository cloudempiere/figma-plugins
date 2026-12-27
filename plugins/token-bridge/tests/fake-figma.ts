/** Models our reading of the Figma API, not Figma itself. */
export let nodes: Map<string, any>, page: any;
let id = 0, saved: Record<string, string>, refuseClone = false;
/** What the plugin made or told Figma besides layers. `library` holds the variables of a team library. */
export let variables: Map<string, any>, collections: any[], library: any[], styles: any[], notes: string[], undos: number, fontList: any[];
export const alias = (v: any) => ({ type: 'VARIABLE_ALIAS', id: v.id });
export const deref = (v: any): any => { const x = Object.values(v.valuesByMode)[0] as any; return x?.type === 'VARIABLE_ALIAS' ? deref(variables.get(x.id)) : x; };
/** Figma hides these from a plugin while `skipInvisibleInstanceChildren` is on. */
const unseen = (n: any) => { let hidden = false; for (let x = n; x; x = x.parent) { if (hidden && x.type === 'INSTANCE') return true; hidden ||= x.visible === false; } return false; };
export const refuseClones = (v: boolean) => { refuseClone = v; };
export const add = (type: string, p: any = {}, kids: any[] = []): any => {
  const n: any = {
    id: `n${id++}`, key: `k${id}`, type, name: type, x: 0, y: 0, width: 100, height: 40, removed: false, locked: false, visible: true, remote: false, parent: null, children: [],
    detachedInfo: null, description: '', effects: [], effectStyleId: '', boundVariables: {}, absoluteTransform: [[1, 0, 0], [0, 1, 0]], exportAsync: async () => '<svg/>', layoutMode: 'NONE', layoutSizingHorizontal: 'FIXED', layoutSizingVertical: 'FIXED', reactions: [], fills: [],
    appendChild(c: any) { this.insertChild(this.children.length, c); },
    insertChild(i: number, c: any) { if (c.parent) c.parent.children = c.parent.children.filter((x: any) => x !== c); c.parent = this; this.children = [...this.children.slice(0, i), c, ...this.children.slice(i)]; },
    resize(w: number, h: number) { this.width = w; this.height = h; },
    remove() { for (const c of [this, ...this.all()]) { c.removed = true; nodes.delete(c.id); } if (this.parent) this.parent.children = this.parent.children.filter((c: any) => c !== this); },
    all(): any[] { return (this.children ?? []).flatMap((c: any) => [c, ...c.all()]); },
    findAllWithCriteria({ types }: any) { return this.all().filter((c: any) => types.includes(c.type)); }, loadAsync: async () => {}, findAll(f: any) { return this.all().filter(f); },
    setBoundVariable(f: string, v: any) { this.boundVariables = { ...this.boundVariables, [f]: alias(v) }; this[f] = deref(v); },
    async setEffectStyleIdAsync(i: string) { this.effectStyleId = i; const s = styles.find(x => x.id === i); if (s) this.effects = s.effects; }, ...p,
  };
  kids.forEach(k => n.appendChild(k)); nodes.set(n.id, n); return n;
};
export const text = (characters: string, name = 'Label', p: any = {}) => add('TEXT', { name, characters, hasMissingFont: false, getStyledTextSegments: () => [{ fontName: { family: 'Poppins', style: 'Regular' } }], ...p });
/** A text with everything a scan reads. It has one style from start to end. */
export const words = (characters: string, look: any = {}, p: any = {}) => {
  const all = { fontName: { family: 'Inter', style: 'Regular' }, fontSize: 16, fontWeight: 400, lineHeight: { unit: 'PIXELS', value: 24 }, letterSpacing: { unit: 'PERCENT', value: 0 }, fills: [], textStyleId: '', fillStyleId: '', boundVariables: {} as any, ...look };
  return text(characters, p.name ?? 'Label', {
    strokes: [], styled: all, getStyledTextSegments: () => [{ ...all, characters, start: 0, end: characters.length }],
    setRangeBoundVariable(_a: number, _b: number, f: string, v: any) { all.boundVariables = { ...all.boundVariables, [f]: v ? alias(v) : undefined }; if (!v) return; const x = deref(v);
      if (f === 'fontFamily') all.fontName = { ...all.fontName, family: x }; else all[f] = f === 'lineHeight' || f === 'letterSpacing' ? { unit: 'PIXELS', value: x } : x; },
    setRangeFontName(_a: number, _b: number, x: any) { all.fontName = x; }, setRangeFontSize(_a: number, _b: number, x: any) { all.fontSize = x; },
    setRangeLineHeight(_a: number, _b: number, x: any) { all.lineHeight = x; }, setRangeLetterSpacing(_a: number, _b: number, x: any) { all.letterSpacing = x; },
    setRangeFills(_a: number, _b: number, f: any) { all.fills = f; }, ...p,
  });
};
/** One shape, as in the MDB and Lucide icons. */
export const vector = (fills: any[] = [], p: any = {}): any => add('VECTOR', { name: 'Vector', width: 20, height: 20, fills, strokes: [], fillStyleId: '', async setFillStyleIdAsync(s: string) { this.fillStyleId = s; },
  vectorNetwork: { vertices: [], segments: [], regions: [] }, async setVectorNetworkAsync(v: any) { this.network = v; }, clone() { return vector(this.fills); }, ...p });
/** A variable of this file, or of a library with `{ remote: true }`. */
export const variable = (name: string, value: any, p: any = {}, home = 'Tokens') => {
  const f = (globalThis as any).figma.variables, c = collections.find(x => x.name === home) ?? f.createVariableCollection(home);
  const v = f.createVariable(name, c, typeof value === 'number' ? 'FLOAT' : typeof value === 'string' ? 'STRING' : 'COLOR');
  v.setValueForMode('m', value); return Object.assign(v, p);
};
const copyKids = (n: any) => (n.children ?? []).map((c: any) => (c.type === 'TEXT' ? (c.styled ? words : (t: string, _l: any, q: any) => text(t, q.name, q))(c.characters, { ...c.styled }, { name: c.name, visible: c.visible, ...(c.styled ? {} : { fills: c.fills }) }) : c.type === 'INSTANCE' ? use(c.main, { width: c.width, height: c.height }) : c.type === 'VECTOR' ? vector(c.fills, { name: c.name, strokes: c.strokes, width: c.width, height: c.height }) : add(c.type, { name: c.name, fills: c.fills, width: c.width, height: c.height }, copyKids(c))));
export const component = (name: string, kids: any[] = [], p: any = {}): any => {
  const c = add('COMPONENT', {
    name, clone() { if (refuseClone) throw new Error('read-only'); const x = component(this.name, copyKids(this)); page.appendChild(x); return x; }, async getInstancesAsync() { return [...nodes.values()].filter(n => n.type === 'INSTANCE' && n.main === this); }, createInstance() { const i = use(this); page.appendChild(i); return i; }, ...p,
  }, kids);
  Object.defineProperty(c, 'variantProperties', { configurable: true, get() { return this.name.includes('=') ? Object.fromEntries(this.name.split(', ').map((x: string) => x.split('='))) : null; } });
  return c;
};
export const set = (name: string, variants: any[], p: any = {}): any => Object.defineProperty(add('COMPONENT_SET', {
  name, componentPropertyDefinitions: {},
  resizeWithoutConstraints(w: number, h: number) { this.resize(w, h); }, addComponentProperty(n: string, type: string, defaultValue: unknown) { const k = `${n}#9:${Object.keys(this.componentPropertyDefinitions).length}`; this.componentPropertyDefinitions[k] = { type, defaultValue }; return k; },
  clone() { if (refuseClone) throw new Error('read-only'); const s = set(this.name, this.children.map((c: any) => component(c.name, copyKids(c)))); page.appendChild(s); return s; }, ...p,
}, variants), 'defaultVariant', { get() { return this.children[0]; } });
/** Swapping puts the new component's own texts in, the worst case Figma allows. */
export const use = (main: any, p: any = {}): any => add('INSTANCE', {
  name: main?.name ?? 'Lost', width: main?.width ?? 100, height: main?.height ?? 40, main, componentProperties: {}, getMainComponentAsync() { return Promise.resolve(this.main); }, setProperties() {},
  swapComponent(c: any) { this.main = c; this.children.forEach((k: any) => { k.parent = null; }); this.children = []; copyKids(c).forEach((k: any) => this.appendChild(k)); this.resize(c.width, c.height); },
  clone() { const c = use(this.main, { width: this.width, height: this.height }); c.children = []; copyKids(this).forEach((k: any) => c.appendChild(k)); page.appendChild(c); return c; },
  detachInstance() { const f = add('FRAME', { name: this.name }, copyKids(this)); page.appendChild(f); this.remove(); return f; }, ...p,
}, main ? copyKids(main) : []);
export const away = { remote: true };
export const freshFile = () => {
  nodes = new Map(); saved = {}; refuseClone = false; page = add('PAGE', { name: 'Cart', selection: [] });
  variables = new Map(); collections = []; library = []; styles = []; notes = []; undos = 0; fontList = [{ fontName: { family: 'Poppins', style: 'SemiBold' } }, { fontName: { family: 'Inter', style: 'Regular' } }];
  const root = { children: [page], getSharedPluginData: (_: string, k: string) => saved[k] ?? '', setSharedPluginData: (_: string, k: string, v: string) => { saved[k] = v; } };
  (globalThis as any).figma = {
    root, currentPage: page, async getNodeByIdAsync(i: string) { const n = nodes.get(i); return n && !(this.skipInvisibleInstanceChildren && unseen(n)) ? n : null; }, loadFontAsync: async () => {}, listAvailableFontsAsync: async () => fontList,
    skipInvisibleInstanceChildren: false, async setCurrentPageAsync(p: any) { this.currentPage = p; }, viewport: { scrollAndZoomIntoView() {} }, notify: (t: string) => { notes.push(t); }, commitUndo: () => { undos++; },
    createComponent: () => { const c = component('Component'); page.appendChild(c); return c; }, createText: () => text(''), createRectangle: () => add('RECTANGLE'),
    createNodeFromSvg: () => add('FRAME', {}, [vector([], { outlineStroke: () => vector([], { x: 2, y: 2 }) })]),
    flatten: (parts: any[], parent: any) => { const v = vector([], { x: 2, y: 2 }); parts.forEach(p => p.remove()); parent.appendChild(v); return v; },
    getStyleByIdAsync: async (i: string) => styles.find(s => s.id === i) ?? null, getLocalEffectStylesAsync: async () => styles,
    createEffectStyle: () => { const s = { id: `style${styles.length}`, name: '', effects: [] }; styles.push(s); return s; },
    teamLibrary: {
      getAvailableLibraryVariableCollectionsAsync: async () => (library.length ? [{ key: 'lib' }] : []),
      getVariablesInLibraryCollectionAsync: async () => library.map(v => ({ key: v.key, resolvedType: v.resolvedType })),
    },
    variables: {
      getLocalVariablesAsync: async () => [...variables.values()].filter(v => !v.remote), getVariableByIdAsync: async (i: string) => variables.get(i) ?? null,
      importVariableByKeyAsync: async (k: string) => { const v = library.find(x => x.key === k); if (v.broken) throw new Error('gone'); variables.set(v.id, v); return v; },
      getLocalVariableCollectionsAsync: async () => collections, getVariableCollectionByIdAsync: async (i: string) => collections.find(c => c.id === i) ?? null,
      createVariableCollection: (name: string) => { const c = { id: `c${id++}`, name, defaultModeId: 'm', modes: [{ modeId: 'm', name: 'Mode 1' }] }; collections.push(c); return c; },
      createVariable: (name: string, c: any, resolvedType: string) => {
        if (/[.{}]/.test(name)) throw new Error('invalid name');
        const v: any = {
          id: `v${id++}`, name, resolvedType, variableCollectionId: c.id, valuesByMode: {}, scopes: ['ALL_SCOPES'], remote: false, codeSyntax: {},
          setValueForMode(m: string, x: any) { this.valuesByMode[m] = x; }, setVariableCodeSyntax(p: string, x: string) { this.codeSyntax[p] = x; },
          remove() { variables.delete(this.id); }, resolveForConsumer() { return { value: deref(this) }; },
        };
        variables.set(v.id, v); return v;
      },
      createVariableAlias: alias, setBoundVariableForPaint: (_p: any, _f: string, v: any) => ({ type: 'SOLID', color: deref(v), boundVariables: { color: alias(v) } }),
    },
    createPage: () => { const p = add('PAGE', { selection: [] }); root.children.push(p); return p; }, createFrame: () => { const f = add('FRAME'); page.appendChild(f); return f; },
    createComponentFromNode: (f: any) => { const c = component(f.name, copyKids(f)); page.appendChild(c); f.remove(); return c; },
    combineAsVariants: (list: any[], parent: any) => {
      // Seen in real Figma: parts on another page cannot be combined.
      const pageOf = (n: any): any => (n.type === 'PAGE' ? n : pageOf(n.parent));
      if (list.some(c => pageOf(c) !== pageOf(parent))) throw new Error('Grouped nodes must be in the same page as the parent');
      const s = set('Set', list); parent.appendChild(s); return s; },
  };
};
