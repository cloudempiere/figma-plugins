/** Models our reading of the Figma API, not Figma itself. */
export let nodes: Map<string, any>, page: any;
let id = 0, saved: Record<string, string>, refuseClone = false;
export const refuseClones = (v: boolean) => { refuseClone = v; };
export const add = (type: string, p: any = {}, kids: any[] = []): any => {
  const n: any = {
    id: `n${id++}`, key: `k${id}`, type, name: type, x: 0, y: 0, width: 100, height: 40, removed: false, locked: false, visible: true, remote: false, parent: null, children: [],
    detachedInfo: null, description: '', layoutMode: 'NONE', layoutSizingHorizontal: 'FIXED', layoutSizingVertical: 'FIXED', reactions: [], fills: [],
    appendChild(c: any) { this.insertChild(this.children.length, c); },
    insertChild(i: number, c: any) { if (c.parent) c.parent.children = c.parent.children.filter((x: any) => x !== c); c.parent = this; this.children = [...this.children.slice(0, i), c, ...this.children.slice(i)]; },
    resize(w: number, h: number) { this.width = w; this.height = h; },
    remove() { for (const c of [this, ...this.all()]) { c.removed = true; nodes.delete(c.id); } if (this.parent) this.parent.children = this.parent.children.filter((c: any) => c !== this); },
    all(): any[] { return this.children.flatMap((c: any) => [c, ...c.all()]); },
    findAllWithCriteria({ types }: any) { return this.all().filter((c: any) => types.includes(c.type)); }, loadAsync: async () => {}, ...p,
  };
  kids.forEach(k => n.appendChild(k)); nodes.set(n.id, n); return n;
};
export const text = (characters: string, name = 'Label', p: any = {}) => add('TEXT', { name, characters, hasMissingFont: false, getStyledTextSegments: () => [{ fontName: { family: 'Poppins', style: 'Regular' } }], ...p });
const copyKids = (n: any) => n.children.map((c: any) => (c.type === 'TEXT' ? text(c.characters, c.name, { visible: c.visible, fills: c.fills }) : c.type === 'INSTANCE' ? use(c.main, { width: c.width, height: c.height }) : add(c.type, { name: c.name, fills: c.fills, width: c.width, height: c.height }, copyKids(c))));
export const component = (name: string, kids: any[] = [], p: any = {}): any => {
  const c = add('COMPONENT', {
    name, clone() { if (refuseClone) throw new Error('read-only'); const x = component(this.name, copyKids(this)); page.appendChild(x); return x; }, async getInstancesAsync() { return [...nodes.values()].filter(n => n.type === 'INSTANCE' && n.main === this); }, createInstance() { const i = use(this); page.appendChild(i); return i; }, ...p,
  }, kids);
  Object.defineProperty(c, 'variantProperties', { get() { return this.name.includes('=') ? Object.fromEntries(this.name.split(', ').map((x: string) => x.split('='))) : null; } });
  return c;
};
export const set = (name: string, variants: any[], p: any = {}): any => Object.defineProperty(add('COMPONENT_SET', {
  name, componentPropertyDefinitions: {},
  addComponentProperty(n: string, type: string, defaultValue: unknown) { const k = `${n}#9:${Object.keys(this.componentPropertyDefinitions).length}`; this.componentPropertyDefinitions[k] = { type, defaultValue }; return k; },
  clone() { if (refuseClone) throw new Error('read-only'); const s = set(this.name, this.children.map((c: any) => component(c.name, copyKids(c)))); page.appendChild(s); return s; }, ...p,
}, variants), 'defaultVariant', { get() { return this.children[0]; } });
/** Swapping puts the new component's own texts in, the worst case Figma allows. */
export const use = (main: any, p: any = {}): any => add('INSTANCE', {
  name: main?.name ?? 'Lost', main, componentProperties: {}, getMainComponentAsync() { return Promise.resolve(this.main); }, setProperties() {},
  swapComponent(c: any) { this.main = c; this.children.forEach((k: any) => { k.parent = null; }); this.children = []; copyKids(c).forEach((k: any) => this.appendChild(k)); this.resize(c.width, c.height); },
  clone() { const c = use(this.main, { width: this.width, height: this.height }); c.children = []; copyKids(this).forEach((k: any) => c.appendChild(k)); page.appendChild(c); return c; },
  detachInstance() { const f = add('FRAME', { name: this.name }, copyKids(this)); page.appendChild(f); this.remove(); return f; }, ...p,
}, main ? copyKids(main) : []);
export const away = { remote: true };
export const freshFile = () => {
  nodes = new Map(); saved = {}; refuseClone = false; page = add('PAGE', { name: 'Cart' });
  const root = { children: [page], getSharedPluginData: (_: string, k: string) => saved[k] ?? '', setSharedPluginData: (_: string, k: string, v: string) => { saved[k] = v; } };
  (globalThis as any).figma = {
    root, currentPage: page, getNodeByIdAsync: async (i: string) => nodes.get(i) ?? null, loadFontAsync: async () => {},
    createPage: () => { const p = add('PAGE'); root.children.push(p); return p; }, createFrame: () => { const f = add('FRAME'); page.appendChild(f); return f; },
    createComponentFromNode: (f: any) => { const c = component(f.name, copyKids(f)); page.appendChild(c); f.remove(); return c; },
    combineAsVariants: (list: any[], parent: any) => {
      // Seen in real Figma: parts on another page cannot be combined.
      const pageOf = (n: any): any => (n.type === 'PAGE' ? n : pageOf(n.parent));
      if (list.some(c => pageOf(c) !== pageOf(parent))) throw new Error('Grouped nodes must be in the same page as the parent');
      const s = set('Set', list); parent.appendChild(s); return s; },
  };
};
