/** Everything the panel and the plugin say to each other. They run apart, so these messages are the only connection. */

import type { BaseEvidence } from './core/basesize';
import type { Candidate } from './core/candidates';
import type { Level } from './core/level';
import type { Children, Comparison } from './core/compare';
import type { HealthIssue } from './core/health';
import type { PackageChange } from './core/package';
import type { PlanItem } from './core/plan';
import type { Origin } from './core/sources';
import type { Kind, Notice, Target, Value, VarInfo } from './core/types';

/** A row as the panel needs it; the layer list stays in the plugin. */
export interface UiRow {
  id: string; kind: Kind; value: Value; target: Target | null; exact: boolean; confident: boolean; note: string;
  alternatives: { id: string; name: string }[]; layers: number; instances: number; locked: number; scope: string; linkedTo?: string;
}
/** One kind of MDB icon. The previews are SVG text, shown as images only. */
export interface UiIcon { mdb: string; preview: string; to: string | null; note: string; mains: number; uses: number; nested: number; locked: number }
/** One MDB component and what replaces it. `mains` is how many descriptions can be written. */
export interface UiPart { name: string; rule: string; use: string; shop: string; warn: string; uses: number; mains: number; library: boolean; unsure: boolean; written: string }
/** One kind of shadow. `key` names it for the plugin; `css` draws the preview. */
export interface UiShadow { key: string; css: string; style: string; to: string | null; exact: boolean; note: string; uses: number; instances: number; locked: number }
/** One component that is not in this file. `to` is the suggested one in this file; empty means create it. `prime` is the PrimeNG part. */
export interface UiSource { key: string; name: string; origin: Origin; to: string; note: string; prime: string; uses: number; nested: number; locked: number }
/** One variant of the component that goes. `to` is the variant that takes its place; empty means its copies stay. */
/** Instances in the same place: `name` is the component around them, `copy` is true inside an instance of it. */
export interface UiPlace { name: string; page: string; copy: boolean; ids: string[] }
export interface UiPair { id: string; name: string; to: string; uses: number; places: UiPlace[]; result: Comparison | null; listed?: string }
/** `tried` is true once one copy was replaced with exactly these choices. `left` counts every copy, `nested` those that follow an instance around them, `inMains` those placed in a main component. */
export interface UiCompared { from: string; to: string; toName: string; fromName: string; pairs: UiPair[]; variants: { id: string; name: string }[]; settings: string[]; warn: string; left: number; nested: number; inMains: number; tried: boolean }
/** Archived or OLD, still used, and nothing similar outside the archive. */
export interface UiLeftover { id: string; uses: number; old: '' | 'OLD' | 'Archive' }
/** Two components that may be duplicates. `uses` counts the instances that would move. */
export type UiCandidate = Candidate & { uses: number; match: number; children: Children; old: '' | 'OLD' | 'Archive' };
/** `mdb` is the PrimeNG part for a component of an MDB page, empty when there is none; null for your own components. */
export interface UiLocal { id: string; name: string; page: string; old: '' | 'OLD' | 'Archive'; mdb: string | null; level?: Level }
/** What the Start screen shows about a page. */
export interface Checked { where: string; icons: number; iconsOpen: number; variables: number; values: number; ready: number; shadows: number }
/** One step of Migrate. `id` is empty when the component has to be made. `open` still has to change, `done` was changed by the last run. */
export interface UiStep { title: string; name: string; id: string; open: PackageChange[]; done: PackageChange[] }
/** Where to look. Some searches also take the whole file. */
export type Where = 'selection' | 'page';
/** One row a person ticked, and the variable they chose. */
export interface Pick { rowId: string; target: Target }
/** Layers that were skipped for the same reason. */
export interface SkipGroup { reason: string; count: number; nodeIds: string[] }

/** Requests that can change main components. Without `mains`, the plugin first asks which ones a person approves. */
export type Change = Extract<ToPlugin, { mains?: string[] }>;
/** One main component on the check screen. `copies` is null when there were too many to count. */
export interface UiMain { id: string; name: string; page: string; layers: number; copies: number | null; what: string[] }

/** From the panel to the plugin. */
export type ToPlugin =
  | { type: 'ready' }
  | { type: 'scan'; where: Where; hidden: boolean; libraries: boolean }
  | { type: 'cancel' }
  | { type: 'base'; base: number }
  | { type: 'show'; rowId: string; from: 'scan' | 'replace' }
  | { type: 'show-nodes'; nodeIds: string[] }
  | { type: 'show-main'; rowId: string; from: 'scan' | 'replace' }
  | { type: 'apply'; picks: Pick[]; from: 'scan' | 'replace'; mains?: string[] }
  | { type: 'inspect'; deep: boolean }
  | { type: 'stop-inspect' }
  | { type: 'icons'; where: Where | 'file' }
  | { type: 'show-icon'; mdb: string }
  | { type: 'swap-icons'; picks: { mdb: string; to: string }[]; mains?: string[] }
  | { type: 'parts'; where: Where }
  | { type: 'show-part'; name: string }
  | { type: 'write-notes'; picks: { name: string; use: string; shop: string }[] }
  | { type: 'check' }
  | { type: 'sources'; where: Where | 'file' }
  | { type: 'show-source'; key: string }
  | { type: 'replace-sources'; picks: { key: string; to: string | null }[]; mains?: string[] }
  | { type: 'locals' }
  | { type: 'compare'; from: string; to: string; map: Record<string, string> }
  | { type: 'merge'; from: string; to: string; map: Record<string, string>; one: boolean; mains?: string[] }
  | { type: 'merge-all'; picks: { from: string; to: string }[]; mains?: string[] }
  | { type: 'shadows'; where: Where }
  | { type: 'show-shadow'; key: string }
  | { type: 'link-shadows'; picks: { key: string; to: string }[]; mains?: string[] }
  | { type: 'build-info' }
  | { type: 'build-button'; severities: string[]; variants: string[]; mains?: string[] }
  | { type: 'package' }
  | { type: 'run-package'; mains?: string[] }
  | { type: 'plan'; primary: string; surface: string }
  | { type: 'create'; names: string[]; primary: string; surface: string }
  | { type: 'fix'; keys: string[] }
  | { type: 'export'; format: 'markdown' | 'json' | 'tokens' };

/** From the plugin to the panel. `idle` always ends a request, also after a failure. */
export type ToUi =
  | { type: 'selection'; count: number }
  | { type: 'busy'; text: string; cancellable: boolean }
  | { type: 'idle' }
  | { type: 'error'; text: string }
  | { type: 'result'; rows: UiRow[]; notices: Notice[]; health: HealthIssue[]; vars: VarInfo[]; base: number; evidence: BaseEvidence; layers: number; where: string }
  | { type: 'inspected'; rows: UiRow[]; vars: VarInfo[]; base: number; layers: number }
  | { type: 'icons'; icons: UiIcon[]; where: string }
  | { type: 'parts'; parts: UiPart[]; where: string }
  | { type: 'checked'; page: Checked }
  | { type: 'sources'; sources: UiSource[]; locals: UiLocal[]; where: string }
  | { type: 'locals'; locals: UiLocal[]; candidates: UiCandidate[]; leftovers: UiLeftover[]; large: number; ideas: number; archived: number; broken: string[]; unread: string[] }
  | { type: 'compared'; compared: UiCompared | null }
  /** Instances left per component, after several pairs were replaced. */
  | { type: 'left'; left: Record<string, number> }
  | { type: 'shadows'; shadows: UiShadow[]; where: string }
  | { type: 'build-info'; exists: boolean }
  /** `stop` says why nothing can be done. */
  | { type: 'package'; steps: UiStep[]; stop: string }
  | { type: 'plan'; items: PlanItem[]; palettes: string[] }
  | { type: 'review'; request: Change; plain: number; mains: UiMain[] }
  | { type: 'done'; text: string; skipped: SkipGroup[]; check?: SkipGroup[] }
  | { type: 'file'; name: string; content: string };
