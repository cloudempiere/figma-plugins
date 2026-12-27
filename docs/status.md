# Where we are

Updated 27 December 2026.

**We are in phase 1: decide.** The plugin can already build the Button and replace old ones, but it was only tried on single buttons in a copy of the shop file. The shop’s real design has not been changed, and no phase is finished. **There are no dates or cost estimates yet.**

```
1. DECIDE         2. BUTTON         3. ONE SCREEN       4. REPEAT
main color,  -->  the same in  -->  the cart, no   -->  the next
the process       Figma and shop    MDB left in it      screens
 ^ we are here
```

| Phase | Finished when | Who accepts it | State |
|---|---|---|---|
| 1. Decide | The main color is chosen, the designer agreed to [the process](/process), and the first five [questions](/guideline/) are answered | Owner of the shop and designer | **Now** |
| 2. Button | The six [checks](/process#six-checks-before-a-component-is-done) pass, in Figma and in the shop | Designer and coder | Prepared, waits for phase 1 |
| 3. One screen: the cart | No MDB on it in Figma, and it looks the same in the running shop. The time it took is written down | Designer and coder | Not started |
| 4. Repeat, screen by screen | No MDB on current screens. MDB is in the archive | Owner of the shop | Only if phase 3 was worth it |

Three rules:

1. **A phase starts when the one before it is accepted.** Trying something out on a copy is always fine.
2. **A component is made when a screen needs it**, not all of them in advance. The cart needs its own parts too, see [the shop’s own parts](/components/shop).
3. **No new plugin features**, unless the current phase cannot be finished without them.

## Next

| Who | What | Waits for |
|---|---|---|
| Owner of the shop | Choose the main color: orange or blue | Nothing |
| Designer | Replace one button in the copy with [Token Bridge](/plugins/token-bridge/), and say what you think | Nothing |
| Designer | Take the Cart page through [File Audit](/plugins/file-audit/) without help, and say where you got stuck | Nothing |
| Designer | Agree with [the process](/process) or change it, and answer the first five [questions](/guideline/) | Nothing |
| Designer | Look at Button, Input and Dialog in [the PrimeNG kit](/components/kit#what-the-designer-can-do-now), and say what is missing | Nothing |
| Designer | Build the Button in info, success, warn and contrast: Token Bridge, tab Build | Phase 1 |
| Coder | Correct the [contrast of the Button](/components/button#not-done-yet) in the shop repo `clde-nx-monorepo`, file `libs/shared/ui/theme/src/primeng-preset.ts`. Done when all its text has at least 4.5 | Phase 1 |

## Not decided yet

| Question | Who decides | Blocks | Suggestion |
|---|---|---|---|
| Demoshop’s main color: orange `#f58220` as in code, or blue `#5260ff` as in Figma | Owner of the shop | **Phases 1 and 2** | – |
| Other components: draw them ourselves, or use [the PrimeNG kit](/components/kit) we already bought | Designer and coder | Phase 3, the cart | Draw only what the cart needs, and use the kit to look things up |
| Heading sizes and [screen widths](/guideline/values) | Designer and coder | Phase 3, the cart | The code values |
| Base size: 16 px as in Demoshop, or 14 as in PrimeNG’s ready-made theme | Designer and coder | Nothing now | 16 px |
| AquaSeed: a theme of its own, or built on Demoshop | Owner of the shop | Nothing now | Build on Demoshop, change only the brand values |

## What could go wrong

| Risk | What we do about it |
|---|---|
| A replacement breaks a screen | Work on a copy, save a named version first, replace one and look at it, then the rest |
| Undo does not take everything back | It has not been tried in every tab yet. The named version is the safe way back |
| Designer and coder do not agree on the process | It is a proposal: agreeing on it is part of phase 1 |
| The designer does not trust the plugins | They try one button on a copy first, and nothing changes without their tick. See [how this helps the designer](/process#for-the-designer-this-is-here-to-help-you) |
| It takes more work than it saves | Measure the cart in phase 3, then decide whether to go on |
| Every component we draw ourselves needs upkeep | Decide after the Button whether the official kit is less work |
