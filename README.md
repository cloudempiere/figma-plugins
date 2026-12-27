# Token Bridge for PrimeNG & Tailwind

A Figma plugin that finds colors, spacing, corner radius and fonts that are not linked to a variable,
recommends PrimeNG/Tailwind variables, and links the ones you approve. It also replaces MDB components
with their PrimeNG version, one approved step at a time. Light mode only.

New here, as a designer or a coder? Open `docs/how-it-works.html` in a browser: the problem, the process, and who decides what.
The reasons behind the rules are in [docs/adr](docs/adr).

## Load it in Figma

1. Open a design file in the **Figma desktop app**.
2. Go to **Plugins > Development > Import plugin from manifest…**
3. Choose `manifest.json` in this folder. Keep `dist/` next to it.

To publish later, use **Publish** next to the plugin under Plugins > Development. Figma assigns the
plugin ID then; add it to `manifest.json` as `"id"`.

## Use it

Try it on a copy of your file first.

1. **Start** checks the page and shows the next step.
2. **External** finds components from other files, and ones whose component was deleted or that were detached.
   Tick them and replace them with a component from this file, or create the missing one here. Texts, settings and size are
   checked on a copy first; a layer that would lose something is skipped. Detached instances are only connected
   when they still look the same. Links between screens that point at a detached instance have to be set again.
3. **Duplicates** finds components of this file that may be duplicates, compares two of them variant by variant, and replaces the instances of one with the other.
   You choose which one stays. Replace one, look at it, then do the rest. Instances inside other components are changed in the
   main component, after you tick it. A component marked OLD or kept in an "Archive" is always the one that goes, and IDEA is left out. The old component stays; archive it when no instances are left and no other file uses it.
   For buttons, use this and not Figma's own swap: the plugin keeps the text, the icon and its side, and picks the matching variant.
   To correct a button that is our Button already, choose our Button on both sides, select the button, then **Correct selected**.
4. **Scan** the selection or the page. Check the base font size suggestion.
5. **Standard set** creates missing variables. Existing ones with the same value are reused.
6. Scan again, review the rows, and click **Apply**. Exact matches are ticked; anything that changes
   the look, or needs a name, is not.
7. **Replace** swaps the values on selected layers for a variable you choose.
8. **Variables** lists names, duplicates and scopes to improve.
9. **Icons** finds MDB icons in the selection, page or whole file and suggests the Lucide icon the shop uses. Tick the ones you agree with and swap them.
   The "Icon" component this file already has gets the Lucide drawing, after you tick it: size and name stay, and all its
   instances follow. Icons that come from a library are pointed at that component. The plugin never makes a new icon
   component for this; an icon that the file's "Icon" does not have is skipped, with the reason.
   For single uses, the size and color in the design stay.
10. **Shadows** finds shadows and links the ones you approve to a shared style with the shop's values (`shadow/md`).
11. **Build** draws a PrimeNG Button from the shop theme. Its settings are PrimeNG's own, such as severity, size, icon and iconPos. Run it again to update. Data: `node scripts/make-button.mjs <path to clde-nx-monorepo>`.
12. **MDB map** shows the PrimeNG part and shop component for each MDB component, and writes the ones you approve
    into the component description. Your own text in a description stays. Nothing is swapped.

One Undo in Figma reverts one apply.

## Large files

- Scanning and applying run in short slices, so Figma stays usable. Both show progress and can be cancelled.
- Stopping an apply keeps what was already linked; one Undo reverts it.
- After an apply only the changed layers are read again. A change in a main component triggers a full scan,
  because its instances change too. Edits you make by hand need a new scan.

## Limits

- Percentage line height and letter spacing, and gradients, are reported but not linked.
- Text in a font that is not installed cannot be changed.
- Locked layers are skipped.
- Instances are never overridden, with one exception: the icon in our Button gets the color and size of the text. A change found in an instance goes to its main component, and only after a person ticks
  that component on the check screen. An instance changed by hand, or whose component is in another file, is skipped.
- Logos such as Google have no Lucide icon. Icons drawn by hand are not found.
- Values linked to a style count as linked, even if the style itself holds a raw value.

## Develop

The component matches come from `docs/figma/data/rows.json`: `node scripts/make-parts.mjs`.
The icon list comes from the shop repo: `node scripts/make-icons.mjs <path to clde-nx-monorepo>`.

Before a new version, compare with the mapping and the shop code: `npm run check:shop -- <path to clde-nx-monorepo>`.
Every change gets a new version: `npm version patch --no-git-tag-version` (a new feature: `minor`) and a line in
`CHANGELOG.md`. `npm run check` stops when the plugin changed and the version did not. The panel title shows it.

`npm install`, then `npm run check` (types, tests, build) or `npm run watch`.

`src/core` has the rules and knows nothing of Figma, `src/plugin` changes the design, `src/ui` is the panel. The tests run in a
simulated Figma file (`tests/fake-figma.ts`). `npm test` fails when a line or branch has no test.
