import { vi } from 'vitest';
import type { ToPlugin, ToUi } from '../src/messages';
import { freshFile } from './fake-figma';

type Of<T extends ToUi['type']> = Extract<ToUi, { type: T }>;
export interface Plugin {
  /** Sends one message and resolves to the answers, without progress messages. */
  ask(m: ToPlugin): Promise<ToUi[]>;
  /** The same, and gives the answer of one type. */
  get<T extends ToUi['type']>(type: T, m: ToPlugin): Promise<Of<T>>;
  /** Everything sent to the panel, in order. */
  sent: ToUi[];
  /** Called for every message to the panel, for example to press Cancel at that moment. */
  hear(f: (m: ToUi) => void): void;
  tell(m: ToPlugin): void;
  /** Presses Cancel as soon as a progress message matches, once. */
  cancelAt(text: RegExp): void;
  select(...nodes: any[]): void;
}

/** Runs the real plugin/main.ts in a new simulated file. */
export async function startPlugin(): Promise<Plugin> {
  freshFile();
  const figma = (globalThis as any).figma, sent: ToUi[] = [];
  let onSelect = () => {}, heard: (m: ToUi) => void = () => {};
  Object.assign(figma, { showUI(_: string, o: any) { figma.title = o.title; }, on(_: string, f: () => void) { onSelect = f; }, ui: { postMessage: (m: ToUi) => { sent.push(m); heard(m); } } });
  (globalThis as any).__html__ = '';
  // Every piece of work seems to take long, so the plugin pauses, reports progress and looks at Cancel each time.
  let now = 0;
  vi.spyOn(Date, 'now').mockImplementation(() => (now += 600));
  vi.resetModules();
  await import('../src/plugin/main');
  const tell = (m: ToPlugin) => figma.ui.onmessage(m);
  const ask = async (m: ToPlugin) => {
    const from = sent.length;
    tell(m);
    await vi.waitFor(() => { if (!sent.slice(from).some(x => x.type === 'idle')) throw new Error('still busy'); }, { interval: 1, timeout: 4000 });
    return sent.slice(from).filter(x => x.type !== 'busy' && x.type !== 'idle');
  };
  return {
    ask, sent, tell, hear: f => { heard = f; },
    cancelAt(text) { heard = m => { if (m.type === 'busy' && text.test(m.text)) { heard = () => {}; tell({ type: 'cancel' }); } }; },
    async get(type, m) {
      const all = await ask(m), hit = all.filter(x => x.type === type).pop();
      if (!hit) throw new Error(`No "${type}" but ${JSON.stringify(all).slice(0, 400)}`);
      return hit as any;
    },
    select(...list) { figma.currentPage.selection = list; onSelect(); },
  };
}
