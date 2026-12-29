// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import type { UiStep } from '../src/messages';
import { startPanel, type Panel } from './start-panel';

let p: Panel;
beforeEach(async () => { p = await startPanel(); p.open('migrate'); p.took(); });
const step = (title: string, more: Partial<UiStep> = {}): UiStep => ({ title, name: `button ${title}`, id: title, open: [], done: [], ...more });
const show = (steps: UiStep[], stop = '') => p.get({ type: 'package', steps, stop });
const blue = { what: 'button/primary/background', from: { r: 0, g: 0, b: 1, a: 1 }, to: { r: 1, g: 0, b: 0, a: 1 }, count: 3 };

it('asks to check first', () => {
  p.press('Check the button');
  expect(p.took()).toEqual([{ type: 'package' }]);
});
it('shows the steps in order with old and new values, and prepares', () => {
  show([step('Colors', { open: [blue] }), step('Small', { id: '', open: [{ what: 'Text size', from: 14.004, to: 12, count: 2 }] }), step('Large', { done: [blue] })]);
  expect(p.text()).toMatch(/Next: colors.*1Colors.*not finished.*What will change.*3×.*2Small.*will be made.*Text size14 → 12 2×.*✓Large.*done.*Changed in the last run.*4Replace the old buttons/);
  expect([...p.shown().querySelectorAll('.dot')].map(e => e.getAttribute('style'))).toContain('background:rgba(255,0,0,1)');
  expect(p.find<HTMLButtonElement>('button', 'Open Duplicates').disabled).toBe(true);
  p.press('Prepare button'); p.press('Show in Figma'); p.press('Check again');
  expect(p.took()).toEqual([{ type: 'run-package' }, { type: 'show-nodes', nodeIds: ['Colors'] }, { type: 'package' }]);
});
it('cannot run again when all is right, and leads to Duplicates', () => {
  show([step('Colors'), step('Small'), step('Large')]);
  expect(p.text()).toContain('The button is ready.');
  expect(p.find<HTMLButtonElement>('button', 'Prepare button').disabled).toBe(true);
  p.press('Open Duplicates');
  expect(p.shown().id).toBe('merge');
});
it('says why it cannot start', () => {
  show([], 'Two of them');
  expect([p.text().includes('Two of them'), p.shown().textContent!.includes('Prepare button')]).toEqual([true, false]);
});
