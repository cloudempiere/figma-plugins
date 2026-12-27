# Inside Token Bridge

```
panel   src/ui             shows, asks, sends what was ticked
  |     src/messages.ts    the only connection between the two
Figma   src/plugin         reads and changes the design
  |
rules   src/core           what replaces what; knows nothing of Figma
  |
data    ../../data         the reviewed lists, turned into code by scripts
```

The code is in [github.com/cloudempiere/figma-plugins](https://github.com/cloudempiere/figma-plugins). Run `npm install` once in its root. The commands in this table run in `plugins/token-bridge`.

| I want to | Do this |
|---|---|
| Change what an old button setting becomes | `src/core/translate.ts` |
| Change what replaces an MDB part, in the list and in “MDB map” | `data/rows.json` in the root, then `node scripts/make-parts.mjs` |
| Change what replaces an icon | `data/icons.json` in the root, then `node scripts/make-icons.mjs` |
| Get new values from the shop theme for the Button | `node scripts/make-button.mjs` |
| Get new values for the design guideline | `node scripts/make-guideline.mjs` |
| Compare the plugin with the shop code | `npm run check:shop` |
| See changes in Figma while working | `npm run watch` |

The scripts expect the shop repo `clde-nx-monorepo` next to this repo. For another place, add its path to the command.

Only buttons and icons are replaced with their settings today. Another component first needs a drawing in `src/plugin/build.ts` and a translation in `translate.ts`.

## Two rules for every change

1. Every write to the design goes through `guard()` in `src/plugin/mains.ts`. It refuses to change an instance, or a main component nobody ticked. See [decision 3](/adr/003-no-overrides).
2. Rules go in `src/core`, not in the Figma side, so they can be tested. See [decision 8](/adr/008-rules-without-figma).

## Large files

Scanning and applying run in short parts, so Figma stays usable, and both can be cancelled. After an apply only the changed layers are read again; a change in a main component starts a full scan, because its instances change too.

## A new version

1. Make the change with a test. The tests run in a simulated Figma file, `tests/fake-figma.ts`.
2. `npm version patch --no-git-tag-version`, or `minor` for a new feature.
3. Add what a designer notices to the top of `CHANGELOG.md`. The panel shows it.
4. `npm run check` in the **root**: types, tests, build and this site. It stops when a line has no test, when the version did not change, or when a link here is broken.
5. Try it on a copy of the Figma file. The simulation is not Figma.
