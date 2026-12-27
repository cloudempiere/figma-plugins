import { readFileSync } from 'node:fs';
import { vi } from 'vitest';
import type { ToPlugin, ToUi } from '../src/messages';

/** Runs the real panel (ui.ts in index.html) in a simulated browser. Needs `@vitest-environment jsdom` in the test file. */
export async function startPanel() {
  const html = readFileSync('src/ui/index.html', 'utf8');
  document.body.innerHTML = /<body>([\s\S]*)<script>/.exec(html)![1];
  (globalThis as any).RELEASES = [{ version: '2.0.0', date: '2026-12-27', items: ['Second'] }, { version: '1.0.0', date: '2026-12-01', items: ['First', 'One more'] }];
  const sent: ToPlugin[] = [];
  vi.spyOn(window.parent, 'postMessage').mockImplementation(((m: any) => { sent.push(m.pluginMessage); }) as any);
  vi.resetModules();
  await import('../src/ui/ui');
  const $ = (id: string) => document.getElementById(id)!;
  const shown = () => [...document.querySelectorAll<HTMLElement>('main > section')].find(s => !s.hidden)!;
  const named = (e: Element) => e.getAttribute('aria-label') ?? e.textContent ?? '';
  /** A control in the open tab (or in `box`) by its label; a string has to match fully. */
  const find = <T extends HTMLElement = HTMLElement>(css: string, name: string | RegExp, box: Element = shown()): T => {
    const all = [...box.querySelectorAll<T>(css)], text = (e: Element) => (e.getAttribute('aria-label') || !(e as HTMLInputElement).labels?.length || e.tagName === 'BUTTON' ? named(e) : (e as HTMLInputElement).labels![0].textContent ?? '');
    const hit = all.find(e => (typeof name === 'string' ? text(e).trim() === name : name.test(text(e))));
    if (!hit) throw new Error(`No ${css} "${name}" in: ${all.map(text).join(' | ')}`);
    return hit;
  };
  const change = (e: HTMLInputElement | HTMLSelectElement, value: string) => { e.value = value; e.dispatchEvent(new Event('change')); };
  return {
    $, sent, shown, find, change,
    text: () => shown().textContent!,
    /** What was sent since the last call. */
    took: () => sent.splice(0),
    get: (m: ToUi) => { window.onmessage!({ data: { pluginMessage: m } } as any); },
    open: (tab: string) => { $(`tab-${tab}`).click(); },
    press: (name: string | RegExp, box?: Element) => { find<HTMLButtonElement>('button', name, box).click(); },
    tick: (name: string | RegExp, box?: Element) => { find('input[type=checkbox],input[type=radio]', name, box).click(); },
    choose: (name: string | RegExp, value: string, box?: Element) => { const s = find<HTMLSelectElement>('select', name, box); s.dispatchEvent(new Event('focus')); change(s, value); },
    write: (name: string | RegExp, value: string) => { change(find<HTMLInputElement>('input', name), value); },
  };
}
export type Panel = Awaited<ReturnType<typeof startPanel>>;
