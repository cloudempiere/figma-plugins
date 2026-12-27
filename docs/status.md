# Where we are

Updated 27 December 2026.

**We are at the Button, the first component.** The plugin can build it and replace old buttons with it. It was tried on single buttons in a copy of the shop file. The shop’s real design has not been changed, and no phase is finished. **There are no dates or cost estimates yet.**

| Phase | Result you can check | State |
|---|---|---|
| 1. Values | Figma and the theme hold the same values | Started, see [values that differ](/guideline/values) |
| 2. Button | The six [checks](/process#six-checks-before-a-component-is-done) pass | **Now** |
| 3. Standard parts: input, select, checkbox, badge, dialog | No MDB left among them | Not started |
| 4. The shop’s own parts: product card, cart line, filters | Each one names its partner in code | [List](/components/shop) made |
| 5. Screens: cart, catalog, account | No MDB on current screens | Not started |
| 6. Clean up | MDB is in the archive, and new work starts in Figma | Not started |

The icons can already be replaced. That does not wait for a phase.

## Next

| Who | What | Waits for |
|---|---|---|
| Designer | Agree with [the process](/process) or change it, and answer the first five [questions](/guideline/) | Nothing |
| Designer | Build the Button in info, success, warn and contrast: Token Bridge, tab Build | Nothing |
| Coder | Correct the [contrast of the Button](/components/button#not-done-yet) in the shop repo `clde-nx-monorepo`, file `libs/shared/ui/theme/src/primeng-preset.ts`. Done when all its text has at least 4.5 | The main color |

## Not decided yet

| Question | Who decides | Blocks | Suggestion |
|---|---|---|---|
| Demoshop’s main color: orange `#f58220` as in code, or blue `#5260ff` as in Figma | Owner of the shop | **The Button** | – |
| Other components: draw them ourselves, or use the official PrimeNG kit for Figma | Designer and coder | Phase 3 | Decide after the Button, see [decision 2](/adr/002-own-button-from-the-theme) |
| Heading sizes and [screen widths](/guideline/values) | Designer and coder | Phase 5 | The code values |
| Base size: 16 px as in Demoshop, or 14 as in PrimeNG’s ready-made theme | Designer and coder | Nothing now | 16 px |
| AquaSeed: a theme of its own, or built on Demoshop | Owner of the shop | Nothing now | Build on Demoshop, change only the brand values |

## What could go wrong

| Risk | What we do about it |
|---|---|
| A replacement breaks a screen | Work on a copy, save a named version first, replace one and look at it, then the rest |
| Undo does not take everything back | It has not been tried in every tab yet. The named version is the safe way back |
| Designer and coder do not agree on the process | It is a proposal: change it before phase 3 |
| Every component we draw ourselves needs upkeep | Decide after the Button whether the official kit is less work |
