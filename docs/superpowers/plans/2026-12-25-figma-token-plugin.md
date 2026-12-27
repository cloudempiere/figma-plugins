# Figma Token Plugin Implementation Plan

> **For agentic workers:** execute with superpowers:executing-plans (native, chosen because the user approved plan and build together).

**Goal:** A Figma plugin that finds unlinked colors, spacing, radius and fonts, recommends PrimeNG/Tailwind variables, and applies the ones a person ticks.

**Architecture:** `src/core` is pure logic with no Figma calls and is unit tested. `src/plugin` reads and writes the document and is tested against a small fake. `src/ui` is a plain HTML/TS panel talking to the plugin through typed messages.

**Tech Stack:** TypeScript, esbuild, vitest, @figma/plugin-typings.

**Spec:** `docs/superpowers/specs/2026-12-25-figma-token-plugin-design.md`

## Global Constraints

- No commits: the user has not approved any, and the folder is not a git repository.
- Light mode only: new collections have one mode; never call `addMode`.
- `networkAccess.allowedDomains` is `["none"]`; `documentAccess` is `dynamic-page`.
- Base size defaults to 16 and never resizes a layer.
- Nothing in the file changes without a click; each apply is one undo step.
- Figma variable names cannot contain `.`, so Tailwind `2.5` is `spacing/2-5`.
- PrimeNG sizes: Aura at base 16, Aura-compat at base 14 (matches `@primeuix/themes` 3.0.1).

## Review Focus

- 16px font-size variable with unlimited scope must not be suggested for 16px padding (match test).
- `form/field/padding/x` must not be suggested for a card with the same padding (match test).
- A layer edited between scan and apply is skipped with a reason (apply test).
- A variable whose value differs in the layer's mode is skipped (apply test).
- Semi-transparent paint keeps its opacity after linking (apply test).

## Tasks

- [x] **1. Standard and values.** `src/core/{types,color,standard,palette}.ts`. Produces `standardTokens(base)`, `semanticTokens(base, primary, surface)`, `cssVar(name)`. Tests: `spacing/4` is 16 at base 16 and 14 at base 14; form padding x is 10 at 16 and 10.5 at 14; no name contains a dot; every semantic alias resolves.
- [x] **2. Matching.** `src/core/match.ts`, `src/core/basesize.ts`. Produces `suggest(usage, variables, tokens)`, `buildRows(usages, variables, base)`, `baseEvidence(usages)`. Tests: matching order from the spec, ties ask the user, nearest shows the difference, plus the first two Review Focus lines.
- [x] **3. Health and export.** `src/core/health.ts`, `src/core/export.ts`. Tests: duplicates, rename, raw semantic value, unlimited scope; token JSON uses `$value`/`$type`.
- [x] **4. Scan and apply.** `src/plugin/{scan,variables,apply,main}.ts`, `manifest.json`. Tests on a fake document: linked and styled values ignored, hidden and locked layers, mixed text, instances, percent line height, plus the last three Review Focus lines.
- [x] **5. Panel and packaging.** `src/ui/*`, `build.mjs`, `README.md`. Check: `npm run check` passes; the built panel is driven in a browser with sample messages in light and dark Figma themes.
