# Where we are

Updated 29 December 2026.

**We are in phase 1: decide.** The main color is chosen: **blue**, as in Figma. The designer answered all 18 questions of the [guideline](/guideline/). What is left is to agree on [the process](/process). The plugin can already build the Button and replace old ones, but it was only tried on single buttons in a copy of the shop file. The shop’s real design has not been changed, and no phase is finished. **There are no dates or cost estimates yet.**

```
1. DECIDE         2. BUTTON         3. ONE SCREEN       4. REPEAT
the process, -->  the same in  -->  the cart, no   -->  the next
the questions     Figma and shop    MDB left in it      screens
 ^ we are here
```

| Phase | Finished when | Who accepts it | State |
|---|---|---|---|
| 1. Decide | The main color is chosen (done: blue), the designer agreed to [the process](/process), and the first five questions are answered (done: all 18) | Owner of the shop and designer | **Now** |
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
| Designer | Replace one button in the copy with [Token Bridge](/plugins/token-bridge/), and say what you think | Nothing |
| Designer | Take the Cart page through [File Audit](/plugins/file-audit/) without help, and say where you got stuck | Nothing |
| Designer | Agree with [the process](/process) or change it | Nothing |
| Designer | Look at Button, Input and Dialog in [the PrimeNG kit](/components/kit#what-the-designer-can-do-now), and say what is missing | Nothing |
| Designer | Build the Button in info, success, warn and contrast: Token Bridge, tab Build | Phase 1 |
| Designer | Say if the darkest shades (950) of green, light blue and yellow in Figma are final: see the open question on [Button](/components/button#open-questions) | Nothing |
| Designer | Change the corners of the product card in Figma to 8 px, as decided | Nothing |
| Designer | Make the four small choices: “What is still missing” in the [guideline](/guideline/) | Nothing |
| Coder | Put the lines marked “Change the shop” from the [guideline](/guideline/rules) into the shop, and read the values marked “Check Figma first” | The four choices, for shadows and TripsyShop’s lines |
| Coder | Update the Button in Token Bridge to the blue theme. Then a person checks it in the Figma copy, where it is still orange | Nothing |

## Not decided yet

| Question | Who decides | Blocks | Suggestion |
|---|---|---|---|
| Other components: draw them ourselves, or use [the PrimeNG kit](/components/kit) we already bought | Designer and coder | Phase 3, the cart | Draw only what the cart needs, and use the kit to look things up |
| [Screen widths](/guideline/values) | Designer and coder | Phase 3, the cart | The code values |
| Base size: 16 px as in Demoshop, or 14 as in PrimeNG’s ready-made theme | Designer and coder | Nothing now | 16 px |
| AquaSeed: a theme of its own, or built on Demoshop | Owner of the shop | Nothing now | Build on Demoshop, change only the brand values |

## Decided

| Question | Answer | When |
|---|---|---|
| Demoshop’s main color | Blue `#5260ff`, and the other theme colors from Figma too. The code had become orange in January 2026, without a stated reason | 27 December 2026 |
| Boxes, lines, corners, shadows, spacing and font weights | The designer’s 18 answers are in the [guideline](/guideline/rules), under each component. Where Figma shows another value, Figma counts | 27 December 2026 |
| Capital letters, smallest text, colors of status texts and of the cart notice, corners of the product card | No forced capitals, except in promo banners. The smallest text is 12 px. Status texts in Demoshop use shade 700. The product card has 8 px corners. Details are in the [guideline](/guideline/rules) | 29 December 2026 |
| Buttons, headings, forms, image corners and dark mode | PrimeNG’s default button sizes. Headings as in the shop. The label of a field on its border. Images have 6 px corners. Boxes are a little lighter than the page in dark mode. Red and green buttons keep shade 500. Details are in the [guideline](/guideline/rules) | 29 December 2026 |

## What could go wrong

| Risk | What we do about it |
|---|---|
| A replacement breaks a screen | Work on a copy, save a named version first, replace one and look at it, then the rest |
| Undo does not take everything back | It has not been tried in every tab yet. The named version is the safe way back |
| Designer and coder do not agree on the process | It is a proposal: agreeing on it is part of phase 1 |
| The designer does not trust the plugins | They try one button on a copy first, and nothing changes without their tick. See [how this helps the designer](/process#for-the-designer-this-is-here-to-help-you) |
| It takes more work than it saves | Measure the cart in phase 3, then decide whether to go on |
| Every component we draw ourselves needs upkeep | Decide after the Button whether the official kit is less work |
