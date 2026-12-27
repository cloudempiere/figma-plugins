/** The variables of the file and of its libraries: reading, creating and improving them. */

import { sameValue } from '../core/color';
import { coveredBy } from '../core/plan';
import type { Token, Usage, Value, VarInfo, VarType } from '../core/types';
import type { Fix } from '../core/health';

const TYPES = ['COLOR', 'FLOAT', 'STRING'];
const isAlias = (v: unknown): v is VariableAlias => typeof v === 'object' && v !== null && (v as VariableAlias).type === 'VARIABLE_ALIAS';

/** Figma's value as the rules use it: every color has a transparency. */
export const plain = (v: unknown): Value => {
  if (typeof v === 'object' && v !== null) { const c = v as RGBA; return { r: c.r, g: c.g, b: c.b, a: c.a ?? 1 }; }
  return v as Value;
};

/** The variables the plugin can link to, with their values worked out. */
export class VariableStore {
  infos: VarInfo[] = [];
  /** Variable id → name of the variable it points at. */
  aliases = new Map<string, string>();
  private live = new Map<string, Variable>();
  private collections = new Map<string, VariableCollection | null>();

  get(id: string) { return this.live.get(id); }

  private async collection(id: string) {
    if (!this.collections.has(id)) this.collections.set(id, await figma.variables.getVariableCollectionByIdAsync(id));
    return this.collections.get(id) ?? null;
  }

  private async resolve(v: Variable, depth = 0): Promise<Value | undefined> {
    const c = await this.collection(v.variableCollectionId);
    const raw = (c && v.valuesByMode[c.defaultModeId]) ?? Object.values(v.valuesByMode)[0];
    if (!isAlias(raw)) return raw === undefined ? undefined : plain(raw);
    const next = depth < 10 ? await figma.variables.getVariableByIdAsync(raw.id) : null;
    if (!next) return undefined;
    if (depth === 0) this.aliases.set(v.id, next.name);
    return this.resolve(next, depth + 1);
  }

  /** Takes in one variable. Types and values the plugin cannot use are left out. */
  async add(v: Variable): Promise<void> {
    if (this.live.has(v.id) || !TYPES.includes(v.resolvedType)) return;
    const value = await this.resolve(v);
    if (value === undefined) return;
    const c = await this.collection(v.variableCollectionId);
    this.live.set(v.id, v);
    this.infos.push({
      id: v.id, name: v.name, collection: c?.name ?? '', type: v.resolvedType as VarType, value, isAlias: this.aliases.has(v.id),
      scopes: [...v.scopes], remote: v.remote, modes: c?.modes.length ?? 1, codeSyntax: v.codeSyntax.WEB,
    });
  }

  /** Reads local variables again; library variables already loaded are kept. */
  async refresh(): Promise<void> {
    const remote = [...this.live.values()].filter(v => v.remote);
    this.live.clear(); this.collections.clear(); this.aliases.clear(); this.infos = [];
    for (const v of await figma.variables.getLocalVariablesAsync()) await this.add(v);
    for (const v of remote) await this.add(v);
  }

  /** Adds library variables the scanned layers already use. */
  async addLinked(usages: Usage[]): Promise<void> {
    for (const id of new Set(usages.map(u => u.linked).filter((x): x is string => !!x && x !== 'style'))) {
      if (this.live.has(id)) continue;
      const v = await figma.variables.getVariableByIdAsync(id);
      if (v) await this.add(v);
    }
  }

  /** Loads the variables of the libraries the file uses. Slow, so only when asked. */
  async addLibraries(progress: (done: number, total: number) => void): Promise<{ count: number; failed: number }> {
    const keys: string[] = [];
    for (const c of await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync())
      for (const v of await figma.teamLibrary.getVariablesInLibraryCollectionAsync(c.key))
        if (TYPES.includes(v.resolvedType)) keys.push(v.key);
    let count = 0, failed = 0;
    for (let i = 0; i < keys.length; i += 20) {
      const got = await Promise.all(keys.slice(i, i + 20).map(k => figma.variables.importVariableByKeyAsync(k).catch(() => null)));
      for (const v of got) { if (v) { await this.add(v); count++; } else failed++; }
      progress(Math.min(i + 20, keys.length), keys.length);
    }
    return { count, failed };
  }

  /** Finds the token in the file or creates it, together with anything it points at. */
  async ensure(token: Token, all: Map<string, Token>): Promise<Variable> {
    const found = this.infos.find(v => !v.remote && v.name === token.name);
    if (found) {
      if (found.type === token.type && sameValue(undefined, found.value, token.value)) return this.live.get(found.id)!;
      throw new Error(`"${token.name}" already exists with another value`);
    }
    const covered = coveredBy(token, this.infos);
    if (covered) return this.live.get(covered.id)!;

    let value: VariableValue = token.value as VariableValue;
    if (token.alias) {
      const target = all.get(token.alias);
      const known = this.infos.find(v => !v.remote && v.name === token.alias);
      const to = target ? await this.ensure(target, all) : known && this.live.get(known.id);
      if (!to) throw new Error(`"${token.alias}" is missing`);
      value = figma.variables.createVariableAlias(to);
    }
    const wanted = token.tier === 'semantic' ? 'Semantic' : 'Primitives';
    const same = (n: string) => n.trim().toLowerCase().replace(/s$/, '') === wanted.toLowerCase().replace(/s$/, '');
    const home = (await figma.variables.getLocalVariableCollectionsAsync()).find(c => same(c.name))
      ?? figma.variables.createVariableCollection(wanted);
    const v = figma.variables.createVariable(token.name, home, token.type);
    try {
      for (const m of home.modes) v.setValueForMode(m.modeId, value);
      v.scopes = token.scopes as VariableScope[];
      v.setVariableCodeSyntax('WEB', token.code);
    } catch (e) {
      v.remove();
      throw e;
    }
    this.collections.set(home.id, home);
    await this.add(v);
    return v;
  }

  /** Improves one variable. Everything linked to it stays linked. */
  async fix(f: Fix): Promise<void> {
    const v = this.live.get(f.id);
    if (!v) throw new Error('Variable no longer exists');
    if (f.type === 'rename') v.name = f.to;
    else if (f.type === 'scopes') v.scopes = f.scopes as VariableScope[];
    else {
      const to = this.live.get(f.targetId);
      const c = await this.collection(v.variableCollectionId);
      if (!to || !c) throw new Error('Variable no longer exists');
      v.setValueForMode(c.defaultModeId, figma.variables.createVariableAlias(to));
    }
  }
}
