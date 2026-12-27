# File Audit: a Figma plugin that guides designers

Helps a designer clean up a Figma file one page at a time, and stops the same mistakes from coming back.
Read `CHANGELOG.md` first. It says why each version changed and what is proposed next.

## Files
- `plugin/code.js`: the checks, decisions and rules. Runs inside Figma.
- `plugin/ui.html`: the plugin window. One file, no libraries.
- `plugin/manifest.json`: imported in the Figma desktop app.
- `test/plugin.test.js`: runs `code.js` against a made-up Figma file.
- `test/window.js`: `npm run window` shows the plugin window in a browser, with the made-up file in `test/window.mock.js`. Click through it after every change to `ui.html`. Wait until the text under the buttons changes, not for a fixed time.

There is no build step and there are no dependencies.

## Rules that must not change without the owner's decision
- The plugin never changes the design. It only reads, selects layers and moves the view. Rules, ignored items and earlier counts go in `figma.clientStorage`, never in the file.
- No network access (`networkAccess` stays `none`).
- Audit and guidance only. Moving the design to PrimeNG is not part of this project.

## Why it exists
- One person cannot look after a whole design system alone. The plugin has to save them work, not give them more questions.
- The designer wants: the same colour for the same purpose, complete components with all states, clear names that match the code, labels that show what is finished, and a file that stays fast.
- Figma holds the design decisions and the code follows. The names come from PrimeNG.
- Existing components must not lose their instances. Change the main component, not single instances.

## How it should feel
- Written for designers: short plain sentences, no technical terms.
- Every finding says what is wrong, why it matters and what to do.
- One suggestion, not several. If nothing matches well, say so.
- The team decides a rule first, then pages are fixed.
- Choose one important page (top-down), then go colours, text, components, page (bottom-up).

## For every change
1. Raise `VERSION` in `plugin/code.js` by 1.
2. Add the version to the top of the version list in `CHANGELOG.md`: a "Why" first, then what is new. Update "What we propose next".
3. Run `npm test`. Add a test for new behaviour.
4. The owner runs it in Figma. Only use a copy of the file, and don't change the design. Only one Claude session at a time can control Figma. The test uses a made-up file and does not cover the window, so a passing test is not proof that it works in Figma.

## Things to know
- `documentAccess` is `dynamic-page`: use the async Figma functions and load a page before reading it.
- The real file has about 63,000 layers. Use `tick()` in every walk so the progress bar and Stop keep working.
- The walk stops at instances. What is inside is checked on the page where the component lives.
- Usage of the whole file is saved for 7 days. The Components and variables check refreshes it.
- A rule key is `color:#HEX:text|surface|stroke`, `text:Font Style:size` or `check:id` (a checklist question the team made a rule).
- The fix list for AI has only changes that follow a team rule (`todo` on an item in `code.js`, `fixGroups` and `AI_STEPS` in `ui.html`). The plugin writes the list; it never applies it. Saving the list first records the page (`record`), and `compareNow` shows what changed. One record is kept, under `audit:before`.
- The checklist is `AREAS` in `plugin/ui.html`. Its questions come from the shop design guideline of this repo (`docs/guideline/rules.md`). Don't change an `id`: answers are saved under it.
- A status is a label in front of a name (`LABEL`, `statuses` in `code.js`, `STATUS` in `ui.html`). The plugin reads it and never writes it. IDEA and OLD are left out of the check.
- The component check is `checkComponent` in `code.js`. Its keys are `c:<kind>:<component id>`, its scope is `component:<id>`. The steps for each kind are in `howTo` in `ui.html`.
- Words for components (main component, instance, detached instance, external component) are agreed with Token Bridge and listed in `docs/words.md` of this repo. Use the same ones.
- The rules shared with Token Bridge are in one block in `code.js` (`retired`, `seen`, `colorDistance`, `isCodeName`). The test compares them with `data/contract/rules.json`. Don't change them without the owner's yes.
