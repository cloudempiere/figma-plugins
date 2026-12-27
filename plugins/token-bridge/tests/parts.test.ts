import { describe, expect, it } from 'vitest';
import { PARTS } from '../src/core/part-data';
import { partNote, partOf, readNote, withNote } from '../src/core/parts';
import { findParts, writeNotes, writtenNote } from '../src/plugin/parts';

let id = 0;
const node = (type: string, name: string, kids: any[] = [], p: any = {}): any => {
  const n: any = { id: `n${id++}`, type, name, removed: false, remote: false, parent: null, description: '', children: kids,
    all(): any[] { return kids.flatMap(k => [k, ...k.all()]); }, findAllWithCriteria({ types }: any) { return this.all().filter((x: any) => types.includes(x.type)); }, ...p };
  kids.forEach(k => { k.parent = n; }); return n;
};
const use = (main: any) => node('INSTANCE', 'x', [], { getMainComponentAsync: async () => main });
const find = async (...roots: any[]) => (await findParts(roots, () => {}, () => false)).groups;
const select = partOf('Select')!;

describe('component notes', () => {
  it('matches by name, not by inherited keys', () => {
    expect(partOf(' select ')).toMatchObject({ use: 'p-select', rule: 'mdb-select' });
    expect([partOf('constructor'), partOf('Product card')]).toEqual([undefined, undefined]);
    expect(Object.values(PARTS).every(p => p.use)).toBe(true);
    expect([PARTS.dropdown.warn, PARTS['collapse basic'].warn].every(Boolean)).toBe(true);
  });
  it('says where the match comes from', () => {
    expect(partNote(select, select.use, select.shop)).toContain('Source: Nx rule for mdb-select');
    expect(partNote(select, 'p-listbox', '')).toMatch(/Use: p-listbox\nSource: chosen by hand/);
    expect(partNote(partOf('Search input')!, 'p-iconfield + pInputText', '')).toContain('suggestion');
  });
  it('keeps text a person wrote and replaces only its own note', () => {
    const a = partNote(select, select.use, select.shop), b = partNote(select, 'p-listbox $& x', 'my\n\nshop');
    const first = withNote('Used in filters.\n\nAsk before changing.', a);
    const mixed = `${first}\n\nMore text.`;
    expect(withNote(mixed, b)).toBe(`Used in filters.\n\nAsk before changing.\n\n${b}\n\nMore text.`);
    expect(withNote(mixed, a)).toBe(mixed);
    expect(readNote(withNote(mixed, b))).toBe(b);
  });
});

describe('finding and writing', () => {
  it('finds main components and their uses, and counts a set once', async () => {
    const v = [node('COMPONENT', 'Size=S'), node('COMPONENT', 'Size=L')], set = node('COMPONENT_SET', 'Select', v);
    node('PAGE', '❖ MDB Components', [set]);
    const [g] = await find(set, node('FRAME', 'Cart', [use(v[0]), use(v[1])]));
    expect([g.mains, g.uses.length, g.library, g.unsure]).toEqual([[set], 2, false, false]);
  });
  it('warns about the same name elsewhere and never writes to a library', async () => {
    const own = node('COMPONENT', 'Button'); node('PAGE', 'Component library', [own]);
    const lib = node('COMPONENT', 'Alert', [], { remote: true });
    const gs = await find(own, use(lib));
    const by = (n: string) => gs.find(g => g.part.name === n)!;
    expect([by('Button').unsure, by('Alert').library, by('Alert').mains]).toEqual([true, true, []]);
    expect((await writeNotes([{ group: by('Alert'), use: 'p-message', shop: '' }], async () => false)).done).toBe(0);
    expect(lib.description).toBe('');
  });
  it('writes, can be read back, and can stop', async () => {
    const a = node('COMPONENT', 'Select'), b = node('COMPONENT', 'Alert');
    const gs = await find(a, b), picks = gs.map(group => ({ group, use: group.part.use, shop: group.part.shop }));
    expect(await writeNotes(picks, async () => true)).toMatchObject({ done: 1, stopped: true });
    expect(await writeNotes(picks, async () => false)).toMatchObject({ done: 2, stopped: false });
    const g = gs.find(x => x.part.name === 'Select')!;
    expect(writtenNote(g)).toBe(partNote(select, select.use, select.shop));
    a.removed = true;
    expect((await writeNotes(picks, async () => false)).skipped[0].reason).toMatch(/no longer/);
  });
});
