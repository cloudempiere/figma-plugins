# Figma token plugin: design

Status: approved by the user on 2026-12-25, with light mode only
Date: 2026-12-25

## Why

Designs should map cleanly to PrimeNG and Tailwind code. Today some Figma variables were not
planned well, and many layers carry raw values (colors, padding, fonts) linked to nothing.

## Goals

- Scan the current selection or the current page and report values not linked to a variable or style.
- Recommend a variable for each one, using PrimeNG and Tailwind naming.
- Let a person apply some or all recommendations inside Figma.
- Let a person select layers and replace a value with a variable they choose.
- Leave no disconnected fonts: family, size, weight, line height, letter spacing.

## Non-goals (first version)

- Importing tokens from `clde-nx-monorepo`. Leave a clean place to add it.
- Dark mode. The user's Figma file supports light mode only.
- Generating Angular code, or scanning all pages in one run.

## Must never happen

- A change to the file that nobody clicked for.
- A visual change that was not labelled as one before it was applied.
- Design data leaving Figma. The manifest allows no network domains.

## Approaches

1. **File first, then the standard. Chosen by the user.** Reuse good existing variables; propose
   PrimeNG/Tailwind ones only for gaps. Disturbs the file least; some old names stay until renamed.
2. Always the standard. Cleanest match with code, but two sets coexist during the move.
3. Import from code. Most exact, but needs re-exporting and ties the plugin to one brand at a time.

## How it behaves

### Scan

Covers fills, strokes, padding, gap, corner radius and text properties. A value linked to a variable
or a style counts as connected. Hidden layers are skipped by default. Long scans show progress and can
be cancelled. Equal values are grouped into one row per value and property type.

### Base font size

Starts at 16. The plugin shows evidence from the file (most common body text size, existing font-size
variables) and the user can switch it. It affects suggested names and never resizes anything:
16px is `spacing/4` at base 16; at base 14, `spacing/4` is 14px.

### Matching order

1. Existing variable, same value, suitable type and scope. A semantic variable beats a primitive one.
2. A new standard variable with the same value.
3. Nearest existing or standard value, labelled with the difference ("+1px", "changes look").
4. No good match: the user chooses.

If several variables match equally well, the row asks the user instead of guessing.

### Recommended structure

- **Primitive:** color palettes with 50-950 steps, `spacing/*` on the Tailwind scale, radius, font sizes.
- **Semantic:** PrimeNG roles such as `primary/color`, `text/color`, `content/background`,
  `form/field/padding/x`. These point at primitives. Light mode only:
  the plugin creates single-mode collections and never adds a dark mode.
- Each new variable carries its code name for Dev Mode, for example `var(--p-primary-color)`.

### Variable health

A separate list flags duplicate values, names that do not map to code, semantic variables holding raw
values, and variables with unlimited scope. Renames are suggested and applied only when ticked.

### Review and apply

- Exact matches are pre-ticked. Rows that change the look are not.
- "Show in Figma" selects and zooms to the affected layers.
- Applying is one undo step. Afterwards the plugin rescans and lists anything skipped, with the reason.
- **Replace on selection:** select layers, pick a property and a variable, apply. Works on values that
  are already linked too.

### Cases it must handle

- Locked layers: reported and skipped.
- Instances: recommend fixing the main component first; changing an instance creates an override and
  is labelled so.
- Missing fonts: reported; that text cannot be edited until the font is available.
- Mixed text styling in one layer: handled per text segment.
- Percentage line height or letter spacing: reported, not converted silently.
- Gradients and images: gradients reported only; images ignored.

### Export

The report as JSON and Markdown, and the variables as design-token JSON using `$value` and `$type`.

## Calls made by the builder (not by the user)

- TypeScript, bundled with esbuild; plain HTML/CSS interface that follows Figma's light/dark theme.
- Matching and naming logic is kept apart from the Figma API so it can be unit tested.
- `manifest.json` points at built files in `dist/`. Figma desktop loads it through
  Plugins > Development > Import plugin from manifest. Figma assigns the final plugin ID on publishing.
- Working name: "Token Bridge for PrimeNG & Tailwind".

## Done when

- Unit tests pass for matching, base size, naming and grouping.
- The build produces a manifest and `dist/` that Figma desktop can import.
- In a real file, the user can scan, apply some rows, undo, and replace a value on a selection.
  This last check needs Figma desktop and is done by the user.
