# Demoshop: Figma and Nx alignment, status

Saved 2026-12-25. Phase 0, Prepare. Nothing has been changed in Figma or in clde-nx-monorepo.

## Where things are
- Common page: https://claude.ai/artifact/DXgtk7dT4S8WvzCksxTHwc (private), source `alignment/index.html`
- Older page, merged into the common one: https://claude.ai/artifact/Jg2Qt8MiRo83Dj2TiKPgd1, source `designer-guide/index.html`. Still exists; deletion was declined.
- Figma component list: `demoshop-structure.md`
- Data: `data/` (code scan, MDB mapping, shop component comparison, Figma structure audit)
- Scripts: `scripts/`. They still contain paths to a temporary folder; change these before running again. `inv.mjs` also reads the session transcript.
- Plugin: Token Bridge, in the project root. 41 tests passed, not yet tried in real Figma.

- Worked example on the common page: quantity selector (Figma "Qty button" 1940:32330, p-inputnumber, ec-ui-quantity-selector). Finding: plus and minus are #b2bcc7 in the Demoshop theme, contrast 1.9:1.

## Agreed direction
- Assume the designer does not know Nx and the developer does not know Figma. Write for people, in plain words.
- Page: about 200 words. Three actions first (choose color, check kit, fix greys), each with a picture and one button; then the path and the five layers. Working lists are folded. Write less instead of hiding more; show the next action instead of explaining. Built by `scripts/rebuild.py` from `scripts/v5.html` (paths point to the scratchpad).
- Demoshop is the seed. AquaSeed is a separate Figma project. Components can exist on only one side, in both directions.
- MDB is deprecated. Mapping: A original MDB, B Nx docs bridge, C PrimeNG and Nx components.
- One common page, not two.

## Open decisions
1. Primary color: orange #f58220 (code) or blue #5260ff (Figma)
2. Base size: 16px preferred; the PrimeOne kit and the current Nx preset are made for 14px
3. PrimeOne 4 kit, $249 for one designer: being considered. The linked preview is view-only.
   Check first: Button, Input and Dialog fit; PrimeNG 22 support; whether developers and AI tools may read the file.
4. Heading sizes, breakpoints, way of working, AquaSeed theme (see the common page)
5. Is the Demoshop copy (cwWG1Dstq2Z1oUmMtj1Wji) the real seed?

## Needed
- AquaSeed Figma link
- The purchased kit in a team the connected Figma account can open

## Next
1. Settle the decisions
2. Compare the kit's variables and Button with the Nx theme
3. Button pilot in a copy of Demoshop
4. Before new screens are built from Figma: replace the MDB guidance in the Nx skills figma-to-mdb-angular, mdb-component-patterns, design-implementation, designer-workflow, and in /designer, /figma-implement, /new-component. Needs a Linear issue and approval.

## Limits
Figma free plan: up to 20 MCP reads a month, about 7 used in December.

## Idea, not started
Improve the reader-check skill: a row for pages with several roles, project manager and designer as cold readers, "draw the layers", "could you create tasks from this", and advice for web pages. Needs a Linear issue and approval.

## Icons (25 Dec 2026)
- Rule: Lucide first (Nx ADR-224, shared). Brand logos: `sl-ui-brand-icon`. PrimeIcons only where a PrimeNG part takes an icon name. No FontAwesome.
- Figma: MDB `Icon` set (2846:135309), 84 icons, 4,779 uses: 4,199 from a library, 580 from the local copy; 3,285 sit inside another component or instance.
- Mapping: `data/icons.json`, made by `scripts/icons.mjs`. Token Bridge has an Icons tab that draws the Lucide components and swaps approved icons (built 25 Dec, not yet tried in real Figma). Icon list: `scripts/make-icons.mjs` in the plugin folder.
- Figma monthly reads used: about 9 of 20.

## Plugin, 25 Dec (paused)
- Components tab built (match + description, no swap). 59 tests pass; not yet tried in real Figma.
- Shadows: not started. Shop code uses Tailwind shadows (mostly `shadow-lg`, `shadow-md`) plus about 12 hand-written ones; cards have none. Demoshop's shadows were not read.
- Figma MCP call limit reached on the Starter plan, so Claude cannot read Demoshop for now. The plugin has no such limit.
- Open question from the owner: is more plugin work worth it? Advice: pause features, test on one real component first.

## Plugin 0.6.0, 25 Dec
- Icons: finds the MDB `Icon` component itself and redraws it in place; searches selection, page or whole file.
- Every change gets a version (`npm run check` enforces it); the changelog opens from the version button in the panel.
- Waiting for: one icon swap in a real Figma copy. After that: shadows, then component swap once Button exists.
- Button values and code problems: `button.md`. Code fix is for later, before the Button is drawn; no Linear issue yet.

## Plugin 0.8.0, 25 Dec
- Start (page check + next step), Shadows, Build (PrimeNG Button from `DemoShopPreset`). "Components" is now "MDB map".
- Direction: build our own small PrimeNG kit from the shop theme instead of buying or restyling MDB. Button first, then input, alert, tag, select.
- Button data checked against rendered PrimeNG buttons: 216 variants, 1,512 values, 0 differences (theme + Tailwind reset, not the running shop).
- Corrected: button text is 14/16/18 px Poppins, not 12/14/16 Open Sans.
- Open: first build in real Figma; then ask Figma MCP about the Button (call limit) and check it answers with the right `p-button` code.

## Plugin 0.8.1, 25 Dec
- `npm run check:shop` compares the plugin with the mapping and the shop code; run it before each version. All OK today.
- Strategy: code leads, plugin copies it into Figma, a person approves. Clean up, build our kit, swap, then only check. Gate: Button in real Figma.

## Plugin 0.8.4, 25 Dec: first run in real Figma
- Ran in "NORBERT Demoshop (Copy)" with approval. Button built: 135 variants on the new page "PrimeNG components", 62 variables in the collection "Components", check icon on the new page "Icons (Lucide)".
- Fixed on the way: variants must be on the target page before combining (0.8.2); white background (0.8.3); Update turned colors black (0.8.4).
- Seen in Figma: large button 57 px high, padding 18/14, corners 6, gap 8. One Undo removed the failed first try completely.
- Figma ignores menu bar commands while in the background; start the plugin from Actions in the bottom toolbar.
- Open: ask Figma MCP for the code of one Button (call limit), then input, alert, tag, select.

## Official kit found, 25 Dec
- `~/Downloads/uikit-5.0.1.fig` is the full PrimeOne 5.0.1 (107 pages incl. separators, 189 component sets), already bought. Read locally, no MCP calls.
- Fit with `DemoShopPreset`: 2,461 of 2,885 token names (85%) exist in the shop theme, 1,033 of them already have the same value. Button: 164 of 165 names. The kit is blue, Inter, base size 14; the shop is orange, Poppins, base size 16.
- Kit differs from code in property names (`Severity`, `🔤 Text`, `🔲 Outlined`; sizes are separate components `button-small`, `button-large`).
- Proposal (waiting for decision): use the kit, let the plugin load the shop values into its variables, drop drawing our own components.
- To check: license type (single = 1 designer), sharing the kit as a library needs Figma Professional.

## Style guide in Figma, 26 Dec
- About page > "Style guide – demoshop": logo, typography (Poppins), system colors, greys, text colors. No rules for use, no spacing, no components.
- CONFLICT: its primary color is blue, the shop code (`DemoShopPreset`) is orange #f58220. The label under the blue swatch says #50B281, a green. Grey 500 also has a dark swatch with a light grey label (#9F9F9F). Must be decided before Load.
- Draft guideline page: `docs/figma/guideline/index.html` (artifact slug `75ac10e0-1682-4101-a993-1e9e4bf75ad8`). `node scripts/make-guideline.mjs ../clde-nx-monorepo` refreshes its values from the PrimeNG theme of each app and writes `docs/figma/design-guideline.md`. Figma values are no longer the source (user's decision, 26 Dec). `text-success`, `text-warning`, `text-danger` exist in all shops but follow the theme only in AquaSeed. Next: the designer answers the open rules, then move it to the Nx repo (needs approval and a Linear issue) and let the review skills read it. `designer-workflow` and `design-implementation` still teach MDB; `primeng-ux-validator` says PrimeNG 21, the code is on 22.

## Lessons from File Audit (26 Dec, reported by the `figma-plugin-audit` session, not checked by us)
Folder `/Users/norbertbede/github/figma-plugin-audit`. It cleans up a Figma file and never changes the design.
- Proposed split, not confirmed by the user: File Audit cleans and decides, Token Bridge does Load, Swap, Check.
- Proposed for Token Bridge 0.9.0, not confirmed: three steps with Back and Next instead of 9 tabs; one suggestion with a reason; before and after picture; a check after each swap that nothing else changed; warn when the new color is far from the old one.
- Demoshop counts: 400 components, 120 unused. `Navbar / 1` 203 uses, 10 numbered navbars unused. Cart rows in use: `cart 3` 76, `cart 1` 39, `cart 2` 14.
- Buttons come from two sources: the local MDB page (1,197 uses, none on Cart) and an external library (267, 12 on Cart). Swap must find both. 67 of 433 component sources are deleted.
- Test the real `main.js` and `ui.html` together in a browser with a fake Figma: their unit tests missed an empty screen.
- Its rules file (JSON) names the official old variable per color. To read it we need a table: old color and role, token name, value per app, agreed or not.

## Goal set by the user (26 Dec): keep the components, change their look and structure
Existing components stay connected and designs must not break. Their look or structure is changed to match PrimeNG. So the kit is a reference, not a replacement for every part.
1. **Done in 0.9.1, not yet tried in real Figma:** External tab. Finds external and disconnected components, replaces them with one from this file or creates it here (`src/plugin/sources.ts`, `src/core/sources.ts`, `tests/sources.test.ts`).
2. Later: check components and their settings against design system rules.
3. Later: match names with the component names in code, and mark each one as custom or native PrimeNG.
To confirm in real Figma: can an external component be copied (`clone`), do layers keep their id after a swap, does one Undo revert everything.

## Rule set by the user (26 Dec), built in 0.10.0: no overrides
The plugin never overrides instances. It changes plain layers, or the main component after a person ticks it on the check screen. Every write goes through `guard()` in `src/plugin/mains.ts`; new features must do the same.
A layer in an instance is found in its main component through its id (`I<instance>;<layer>`), as Figma names them. To confirm in real Figma, with the points above.
Replacing a whole instance keeps the text, size and settings it already had. Swapped icons keep their color and size (since 0.11.0).

## First replacement in real Figma, 26 Dec (0.10.0)
One external button on Cart, "Frontend Design System (archive)" to the local Button. Settings, place and size (156 x 29) stayed; the text looked slightly greyer. Undo from the background did not work, so the user has to undo it. Not tested: undo in one step, main component through the check screen, creating a component, layer id after a swap.

## The designer's notes (recorded 26 Dec, Hungarian, in the File Audit session)
Two of the four recordings came out in the wrong script and were read by sound.
1. Colors look right but are not linked to the right variable, by meaning. MDB and PrimeNG also use other names and another structure. One person had no capacity for a whole design system.
2. Figma holds the logic; clean up there first, then correct the code. This differs from the owner's decision that token names and values come from the PrimeNG theme. **Agreed by the owner on 26 Dec:** the designer decides what each color is for, PrimeNG gives the names, each app theme sets the value. The designer has not confirmed it yet.
3. Components are incomplete: names, states, accessibility. Only what the shop uses has to be in Figma. Example: the quantity field.
4. Finished work, work in progress and explorations are mixed. A page and a component each have a status, and a selection can hold both.
5. The file is large: layer names, too many images, hidden images and colors.

Who: File Audit finds 3, 4 and parts of 1 and 5. Token Bridge fixes 1, step by step. For 2, ask the designer to confirm the split.

Quantity field, read from `quantity-selector.component` in Nx on 26 Dec. The code has: normal, lowest number (minus at 40% opacity), highest number (plus at 40%), out of stock and disabled (whole field), wrong number (message). Box sizes 28, 30, 32, 34 and 40 px, all under the 44 px touch rule (TOUCH-1). States in Figma were not checked.

## Cart rows, Figma and Nx compared (26 Dec, read only)
- Nx: one component, `ec-ui-cart-line`, with 3 variants: `page` (cart page; one row for desktop and phone), `mini` (small cart), `summary` (checkout, read-only).
- Figma, Component library > My cart: `OrderlineList/cart 1` (3 variants, 39 uses), `cart 2` (2, 14), `cart 3` (7, 76), `cart 4` (2, not in the list of used rows), plus `OrderlineList/checkout` (2) and `Cart line` (5). Uses counted by File Audit. The layers were not read, so what differs between 1, 2 and 3 is not known.
- Proposal, not agreed: one Figma component `Cart line` with Variant = Page, Mini, Summary; start from `cart 3`. Real layouts stay as variants, the rest is archived, nothing deleted.
- States in code to check in Figma: read-only, quantity refused (message under the field), sold out, reservation time, no picture, discount, "without VAT".
- The stock badge in the cart row is switched off in code on request.
- Next: a screenshot of the rows, or a read through MCP in January.

## Duplicates tab (0.12.0, 26 Dec)
- Compares two components of the file, variant by variant and layer by layer, then replaces copies of one with the other: one first, then the rest. Tested in a simulated file only.
- A person chooses which one stays, and which variant replaces which when the names don't match.
- File Audit got the checksum idea for finding candidates in the whole file. Its build needs approval in that session.
- 0.13.0 and 0.14.0 (26 Dec, asked by the user): the tab finds candidates itself, by checksum of the content, never by name. It shows the match in % and the child elements that are equal, changed, missing or new. This now overlaps with the duplicates idea for File Audit.
- 0.14.1 (26 Dec): first real run stopped on a broken component set ("existing errors"). Now it goes on and lists the broken sets. Not yet confirmed in real Figma.
- 0.15.0 (26 Dec, approved): Duplicates reads File Audit's labels: OLD always goes, IDEA is left out.
- Words in both plugins (approved for Token Bridge): main component, instance, detached instance, external component, duplicate components, repeated block. A detached instance made on purpose is not a problem.

## First Duplicates list from real Figma (26 Dec, 0.16.1)
- 56 suggestions: 0 at 100%, 18 at 80-99%, 38 at 50-79%. 14 component sets with errors. 8 sets with more than 100 variants not checked.
- The first five are date and time pickers, all unused in this file. Our map gives PrimeNG `p-datepicker` for them: archive, don't merge.
- Clean up from small to large: buttons and icons first, cart rows last.
- 0.16.2 list, used ones first: UOM Selector / 1 → / 2 (91%, 9 instances, 2 of 4 variants identical), Section- product features / 1 → /2 (86%, 4), Cart summary B2C → B2B (80%, 2), Accordion shipping info guest → new address (76%, 1). No used pair above 91%.
- UOM Selector / 1 and / 2 are both in the library group "Archive", yet / 1 still has 9 instances. Don't merge them into each other; compare them with "UOM selector" in the group Product Catalog.
- Idea: label the Archive section "⚫ OLD · Archive". Duplicates then never suggests an archived component as the one that stays.
- 0.17.0 (26 Dec): Duplicates recognises an "Archive" page, section or frame by itself, so no label is needed.
- Section- product features / 1 and /2 (Large): the image is in another place. Don't merge as they are: it would move the image in 4 instances. Proposal: one component with a variant for the image side; ask the designer about / 3.
- 0.17.2: the archive filter also lists used components without a match outside the archive (UOM Selector / 1 was missing in 0.17.1).
- 0.17.2 in real Figma: 9 archived parts still used. Seen: UOM Selector 50, cube-outline 39, grid-outline 39, Product card for catalog - aqs 15, UOM Selector / 2 12, UOM Selector / 1 9; three more not seen yet. None has a match outside the archive, so replacing changes the look.
- Proposal, not agreed: the three UOM selectors → "UOM selector" (Product Catalog); the aqs card → "Product card for catalog" (code has one `ec-ui-product-card`). Code has two forms of unit choice: a dropdown (`ec-ui-uom-order-box`) and price rows (`ec-ui-uom-price-row`). Icons last; what they mean in the design is not checked.
- 0.18.0: Duplicates has a search by name.
- 0.18.0: Duplicates has a search by name, for components without a suggestion.
- 26 Dec, first real "Replace one" (UOM selector → archived UOM Selector, so the wrong way round): 0 replaced, 6 skipped by the text guard. One variant shows 3%: the two are different designs, so don't swap them in either direction.
- UOM Selector contains cube-outline and grid-outline, which explains the equal counts (39 each).
- Next technical test, copy only: UOM Selector / 1 → / 2 with only Property 1=Variant3 (100%, 3 instances).
- 26 Dec, own test in the copy (0.18.1): search by name, Compare, "Leave these instances alone" and the check for main components work. Nothing replaced yet: the instance it picks sits in the main component "Product card for catalog - aqs" (1 layer, 0 instances follow), which a person must approve.
- 26 Dec, approved by the user: first real replacement works. UOM Selector / 1 → / 2 in "Product card for catalog - aqs", Variant7, in the copy: 1 replaced, 8 left, size kept (54 wide). It took a few seconds without a sign that it was working.
- Undo from the background did nothing again; one-step undo is still unconfirmed. The test change is still in the copy.
- 0.18.2: instances in main components are counted separately.
- 0.19.0: "Replace all chosen" for many pairs at once. Not run in real Figma yet; first confirm that one Cmd+Z takes back a replacement. Archived parts without a suggested pair are not part of it.
- 0.20.0: Duplicates marks each component as "MDB part" (with its PrimeNG part, from our map; "MDB" = on an MDB page) or "your own" atom, molecule or organism (read from the content). Not run in real Figma yet.
- Rule proposed to the user: MDB part with a PrimeNG match → switch to PrimeNG, don't merge. Own component → merge or make variants. Open: take the PrimeNG part from the kit, or restyle the existing main component. Suggested test: one Button in the copy.
- 26 Dec: user agreed to test the kit Button first. Blocked: in Figma only PrimeOne 4.0.0 is imported; 5.0.1 is only a local file. The UOM test change is still in the copy (Undo not tried yet).
- 26 Dec: full kit 5.0.1 is imported in the drafts of the connected account ("uikit-5.0.1"). Next: copy its `button` into the Demoshop copy, then test one replacement.
- 26 Dec: background control may not use the clipboard, so copying the kit Button needs the user (Cmd+C, Cmd+V). Example "Submit" (Primary, Idle) is selected in the kit. The replaced UOM Selector / 2 was seen on the card: text, price and size are kept.
- 26 Dec: kit Button "Submit" is pasted in the Demoshop copy (empty area, x 34883, y 605). Seen in Figma: it stays linked to "uikit-5.0.1", keeps its settings (Severity, State, Outlined...) and its color variables (`button/primary/background`, `button/primary/border/color`, `button/primary/color`). Comparison with an old button NOT done yet: Duplicates only takes components of this file, so the Button must first be brought in (External > create here; needs the user's yes). Sets over 100 variants: only the used variant is copied.
- 0.20.1, seen in real Figma: the first try of External > create made the kit `button` without its settings and rightly left "Submit" alone ("show right icon" would be lost). Fixed: settings are added again, also to a component made earlier. Second try: 1 replaced, size 70 x 35 and color variables kept, no second component made.
- 0.20.0 labels in real Figma: 55 pairs, 34 your own, 21 MDB parts.
- MDB Button -> kit button, compared in real Figma, nothing replaced: 0 of 842 variants identical; 2875 instances (1066 in main components, 1677 follow by themselves, so about 132 placed directly). Primary-base/Rectangular/Large: 25%, 114 instances. Differences seen: 2 check icons new, gap 0 -> 8, side padding 27 -> 10, alignment. Only one kit variant (Primary, Idle) is in the file, so every MDB variant is offered that one: never use "Replace the rest" here. A real switch needs a translation of settings (Primary-outline -> Severity Primary + Outlined; Size -> separate kit components).
- 0.20.2: one kit variant is no longer offered to every variant of the other component (under 60% = left alone until chosen).
- First MDB -> kit Button in real Figma (copy, "USE FILTER" in a filter panel, not in a main component): text, place and width (140, Fill) kept. Changed: height now 35, capitals gone ("use filter"), kit blue, and two check icons appeared because "Show Left/Right Icon" start as on. The plugin did not warn about the icons. The test change is still in the copy.
- Next, not started: translation list MDB Button settings -> kit settings (severity, outlined, size, icons off unless the old one has them).
- Source for the button translation list (Nx, read 26 Dec): accepted ADR-226 (platform/angular/shared), "Migration Patterns Reference": primary, secondary, outline, link -> text, btn-sm. The archived ADR-225 MDB plan adds success, danger, warning -> `warn`, info, btn-lg -> large. Conflict: link is `[link]` in ADR-225 (archived), `variant="text"` in ADR-226; ADR-226 wins. Not in the docs: Figma-only settings (Shape, State, Icon, Icon-side) and kit names.
- Capitals are decided in Nx: `libs/shared/ui/theme/src/base.css` "Button Text Standard (Feb 2026)": sentence case, no uppercase through CSS. So no question for the designer; MDB capitals in Figma are out of date.
- 0.21.0: `src/core/translate.ts` holds the list old setting -> new setting, one entry per PrimeNG part, only `p-button` so far (Nx ADR-226 + ADR-225; shape, state, icon are ours). Kit facts: normal, small and large are 3 sets with 655 variants each: Severity 9, State Idle/Hover/Active, Disabled, Icon Only, Raised, Rounded, Text, Outlined, Link. Next lists: inputs, select, checkbox, radio; then messages and badges.
- User note (26 Dec): the tabs Duplicates and Replace seem to overlap. Replace changes variables, Duplicates changes components; both use the word "Replace". Open: rename or join tabs.
- 0.21.1 Compare in the copy (read only), MDB Button -> kit button: 327 of 3070 instances matched. Left alone: 433 icon, 305 link (text), 299 small, 289 large, 271 "Primary solid" (added in 0.21.2), 208 primary outlined, 179 state Focused, 382 light/dark (163 Light-base, 78 Light-outline, 67 Dark-link, 38 Dark-base, 36 Dark-outline), 119 danger outlined, rest under 40 each.
- Open: Nx has no rule for light and dark buttons, and the kit has no Focused state. Suggested: light -> Secondary, dark -> Contrast, Focused -> normal.
- 0.21.2 real test in the copy (approved): one Primary Medium button "save" in the "Edit cart" window replaced by the kit button. No check marks, text and place kept, size now 54x35, 326 matches left. The old button showed SAVE through its style, the typed text is "save", so the new one shows lowercase. Nx rule (base.css, Feb 2026) is sentence case: "Save".
- Compare still lists "check: new" twice although both icons stay hidden: misleading, fix with the next version.
- 0.22.0: first letter becomes a capital ("save" -> "Save"), light -> Secondary, dark -> Contrast, Focused -> normal, Scan and Replace are one tab, Compare ignores icons that stay off. Not run in real Figma yet.
- 0.23.0 (27 Dec, asked by the user): swapping icons never makes a new icon component. The file's own "Icon" component is redrawn, library icons are pointed at the same variant in it. Not run in real Figma yet. Build Button still draws its own check icon ("icon/check").
- 0.23.0 real test in the copy (approved, 27 Dec): Magnifying-glass -> search in the whole file. 192 uses: 3 components in the file's own "Icon" set redrawn, 37 library icons pointed at it, 139 followed, 16 skipped (inside instances from the library "Frontend Design System (archive)"). 11 main components ticked. No new icon component made. The "Search" component looks right: white icon on the blue button, grey icon beside the field. Undo not tried. 84 icons left in the list, because of those 16.
- 0.23.0 second real test in the copy (approved, 27 Dec): Angle-down-solid, Download, Close, Angle-right-solid and Check, whole file, 43 main components ticked. 15 icon components redrawn, 619 icons pointed at the file's "Icon" set, 1307 followed, 519 skipped: 277 inside library components, 238 where the copy shows another icon than its main component, 4 without a main component. Toast looks right (colors and places kept); arrows and download not looked at yet. Took about a minute. Undo not tried.
- 0.23.1: the 238 get a correct reason (icon chosen on the copy) instead of "Changed since the search".
- Caret (263 uses) left out: filled triangle -> thin arrow is a choice for the designer.
- Chips in the copy (27 Dec, asked by the user): kit chip pasted on the page "Components from libraries" and made a component of the file ("chip", 4 variants: Image x Focus). Its close icon "times-circle" still points to the kit. Nothing replaced by the PrimeNG chip. Compare: Chip basic 6 instances, all in main components (the first one is in "Chips within input", 0 instances follow; the other 5 not looked at); Chip select 0; Chip outline 1 (an earlier test Chip basic -> Chip outline, chip "Nike"). Blocker: the kit chip shows a sample Apple icon, so p-chip needs a list like p-button (show icon off, removable on for With-close-btn).
- Page check "Component library" in the copy (27 Dec, asked by the user, read only): 42413 layers. 337 values without a variable (colors 152, spacing 101, radius 21, fonts 63), 107 exact, 1453 to fix by hand, 26 icons, 25 shadows. 33 kinds of MDB parts: Icon 1223, Button 483, Badge 294, Input 237, Radio 132, Select 94, Button-floating 83, Checkbox 72, Social button 67, Alternative badges 55, others below 50. Some are library components (Heading, Paragraph, Alternative badges, List group, Tabs).
- Finding: Scan counts a layer linked to an old variable ("Palette/Primary/500", "light/text-icon/...") as done, and offers old variables as exact match. So do not apply the 107 yet. The Variables tab only tidies names ("palette/grey-neutral/800"), it does not give PrimeNG names ("surface/800").
- Theme conflicts with DemoShopPreset: primary #5260FF in Figma, #f58220 in code; font Poppins in Figma, Open Sans in code; greys differ.
- User's wish (27 Dec): leave MDB, PrimeNG look, tokens and properties, texts untouched, instances intact. Proposed, not confirmed: keep the components and change them in place (rename variables, load shop values, rename properties) instead of swapping them for kit parts.
- 0.24.0 to 0.24.3 (27 Dec): the button list also knows our own PrimeNG Button; the plugin never changes a text; "Replace one" takes what is selected in Figma (the instance, a layer inside it, or the instance inside a selected frame). 146 tests pass.
- Test in the copy (27 Dec, approved): kit button -> our Button for "use filter" (Product catalog; width 140 kept, height now 46) and "save" (Component library, Modal - Edit cart; now 82x46, was 54x35). Text kept, no check marks, shop orange. "save" is now taller than the MDB CANCEL next to it. Only the pasted "Submit" still uses the kit button.
- 0.25.0 and 0.25.1 (27 Dec): icons on buttons. Cause of the lost icon: the list always switched the icon off, also for a variant chosen by hand. Now icon, icon choice ("icon name") and side (iconPos) come along, or the button is skipped with a reason. 148 tests pass.
- In the copy (approved): our Button updated from 135 to 270 variants (iconPos left/right); "save" and "use filter" still use it. "Continue shopping" (main component "Cart bottom actions", xl lg md; 26 instances follow) switched to it: outlined, icon left, Info-circle. Open: the icon keeps its own dark grey and small size (it was dark before too), and the padding of the old button (24/10/24/8) came along, so it is 230x44. "cancel" in Edit cart was already our secondary Button, not switched by Claude.
- MDB Button -> our Button: 2722 of 3123 instances match the list, 401 are left alone (reasons not looked at yet).
- 0.26.0 and 0.27.0 (27 Dec): the icon takes the color and size of the text, old MDB spacing is dropped, and "Correct selected" repairs a button that is ours already (our Button on both sides). 150 tests pass.
- 0.28.0 (27 Dec): an icon that comes from a library is taken from the "Icon" of this file; before, such a button was skipped. 151 tests pass.
- In the copy (approved), tried in real Figma: the loose "Read more" next to the blog card is our Button now (text, normal, arrow right), and "Continue shopping" is corrected (icon orange and larger, padding 20/10). The orange "Read more" below it was made with Figma's own swap, which loses the icon.
- 0.28.1 (27 Dec): when the selected button cannot be replaced, nothing changes and the plugin says why; before, "Replace one" took another button. 152 tests pass; not tried in real Figma yet.
- 27 Dec: the user renamed the plugin folder to `figma-plugin-token-bridge`. Figma still points to the old folder until the manifest is imported again. `docs/figma/scripts/icons.mjs` and `rebuild.py` still hold the old path.
