# Where we are

Updated 27 December 2026.

**We are at the Button, the first component.** The plugin can build it and replace old buttons with it. It was tried on single buttons in a copy of the shop file. The shop’s real design has not been changed.

| Phase | Result you can check | State |
|---|---|---|
| 1. Values | Figma and the theme hold the same values | Started, see [values that differ](/guideline/values) |
| 2. Button | The six [checks](/process#six-checks-before-a-component-is-done) pass | **Now** |
| 3. Standard parts: input, select, checkbox, badge, dialog | No MDB left among them | Not started |
| 4. The shop’s own parts: product card, cart line, filters | Each one names its partner in code | [List](/components/shop) made |
| 5. Screens: cart, catalog, account | No MDB on current screens | Not started |
| 6. Clean up | MDB is in the archive, and new work starts in Figma | Not started |

## Next

| Who | What |
|---|---|
| Designer | Agree with [the process](/process) or change it, and answer the first five [questions](/guideline/) |
| Coder | Correct the [contrast of the Button](/components/button#not-done-yet) in the theme |
| Coder | Add info, success, warn and contrast to the Button in Figma |

## Not decided yet

| Question | Today | Suggestion |
|---|---|---|
| Demoshop’s main color | Orange `#f58220` in code, blue `#5260ff` in Figma | A brand choice for the shop owner |
| Base size | 16 px in the shop. PrimeNG’s ready-made theme starts at 14 | 16 px |
| Heading sizes | Code 36, 30, 24, 20, 18, 16. Figma 40, 32, 28, 24, 20, 16 | The code sizes |
| Screen widths where the layout changes | Code 640, 768, 1024, 1280. Figma 576, 768, 992, 1280 | The code widths |
| Other components after the Button | We drew the Button ourselves. There is also an official PrimeNG kit | Decide after the Button, see [decision 2](/adr/002-own-button-from-the-theme) |
| AquaSeed’s theme | A theme of its own | Build on Demoshop and change only the brand values |
