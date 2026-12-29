# Changelog

Every version is tested in a simulated file. Also worked in real Figma, in a copy of the shop file: Build Button, replacing a button with its icon, correcting a button, swapping icons, and undo of "Replace one". Not tried there yet: changing shadows, linking variables, and undo of the larger steps.

## 0.30.13 (2026-12-28)
- **Duplicates**: one Undo in Figma now takes back "Replace one", and also correcting a selected button. It took two before: the first only took back the selection.

## 0.30.12 (2026-12-28)
- **Duplicates**: the text said that instances inside other instances "follow by themselves". That is not always true: one that someone changed by hand can stay old. The text now says so, and points to "Where they are".
- **Duplicates**: the window now says what the count leaves out: detached instances, instances whose main component was deleted, and other files.

## 0.30.11 (2026-12-28)
- **Duplicates**: after comparing, each row that has instances shows "Where they are": the component around them, the page, and a **Show** link that selects them in Figma. It changes nothing. Useful for the ones that are left after replacing.

## 0.30.10 (2026-12-28)
- **Duplicates**: the old button "Primary solid" is now replaced by a text button: blue text, no background. Despite its name it is light blue, as in the filters of the product catalog. It became solid blue before. Buttons that were already replaced do not change by themselves.

## 0.30.9 (2026-12-28)
- **Duplicates**: a button whose icon is switched on but was hidden by hand, such as "View Details" in the order list, is now replaced and shows no icon. It was skipped with "Its icon was not found". An icon that is drawn directly in the button is still skipped, so it cannot get lost.

## 0.30.8 (2026-12-28)
- **Duplicates** and **External**: meant to make "Replacing…" faster when many are alike. Each kind of button is tried on a copy once, not every time. Another text, icon or setting is still tried first.
- "Replacing…" pauses less often, so Figma has to redraw large components less often. Cancel still works, up to half a second later.
- In a copy of the shop file: 1,034 buttons in about 11 minutes. Before it took 15 to 20 minutes.

## 0.30.7 (2026-12-28)
- **Migrate** and **Build**: the counter now shows how far it is, such as "Preparing the button… 969/2382". It only said how many were done.

## 0.30.6 (2026-12-28)
- **Migrate**: the text of "button primeng" is now centered, as in PrimeNG and in the old button. It was on the left, which shows on a wide button such as "Log In".
- **Migrate**: the button now uses the font of this file (`font/family/sans`) instead of the font of the PrimeNG kit.
- Both are set in the main components, so buttons that were replaced already follow. Run **Migrate** again in a file where it ran before; it changes only these two.

## 0.30.5 (2026-12-28)
- **Duplicates**: comparing now shows a counter, such as "Comparing… 120/632", and "Replace one" too. All long steps use the same counter.
- **Duplicates**: the list after comparing is drawn faster and uses less memory. Each row had a dropdown with every variant of the new button; now a dropdown is filled when it is opened.

## 0.30.4 (2026-12-28)
- **Duplicates**: after "Replace one" of a button on a page, Figma is free again sooner. The plugin no longer counts all the other buttons a second time.

## 0.30.3 (2026-12-27)
- **Duplicates**: "Replace one" no longer compares the whole file a second time when the button lies on a page.

## 0.30.2 (2026-12-27)
- **Duplicates**: comparing an MDB button with "button primeng" is faster. The plugin reads only the new buttons it needs, not all of them. The result is the same.

## 0.30.1 (2026-12-27)
- **Migrate** pauses less often, so Figma has to redraw the large button sets less often. In real Figma, a fresh copy of the shop file took under 4½ minutes for 4,469 values: about 17 per second, before about 6. Part of that may come from keeping the buttons out of view.

## 0.30.0 (2026-12-27)
- New tab **Migrate**: prepares "button primeng" for the shop. It uses the colors of this file, and makes "button primeng-small" and "button primeng-large" with their own spacing, text size and icon-only size.
- It shows each step with the old and the new value, and what the last run changed.
- It looks at the file first and does only what is open, so running it twice changes nothing. Worked in real Figma, in a copy of the shop file: finishing the small and the large button (2,481 values, about 7 minutes). Also worked in a fresh copy, where they did not exist yet.

## 0.29.0 (2026-12-27)
- **Duplicates**: replacing an MDB button with the button of the PrimeNG kit, such as "button primeng", now keeps its icon: left, right, or an icon without text. Before, these buttons were skipped. The other sample icon is switched off.
- The color of that icon comes from the new button. The plugin does not set it. Not tried in real Figma yet.

## 0.28.4 (2026-12-27)
- **Scan**: a fully see-through color, such as the invisible border of our Button, is no longer listed as a loose value.
- **Scan**: when two variables fit equally well, the one with a name for code is suggested, such as `primary/500` and not `Primary/500`.
- The rules shared with File Audit are now a list of examples that the tests check: old components, almost equal colors, names and invisible colors.

## 0.28.3 (2026-12-27)
- The plugin moved to the folder `plugins/token-bridge`. Import it in Figma again from there. Nothing else changed.

## 0.28.2 (2026-12-27)
- **Duplicates**: "Show in Figma" on the check screen no longer changes which button **Replace one** takes.
- **External**: a detached copy with a layer that was turned, moved or resized by hand is no longer connected again. Before, that change was lost without a word.
- **Icons**: icons in hidden layers are swapped too, instead of "no longer exists".
- **Scan**: "All shown" ticks only the rows you can see. A selection made during work no longer replaces the list behind the check screen.
- **Shadows**: a clear message when a layer was deleted after the search.
- **Standard set**: a new font variable keeps its `--font-…` name for code when you rename it.

## 0.28.1 (2026-12-27)
- **Duplicates**: when the selected one cannot be replaced, nothing changes and the plugin says why. Before, **Replace one** took another one instead.

## 0.28.0 (2026-12-27)
- **Duplicates**: a button whose icon comes from a library keeps that icon too. The plugin takes the same one from the "Icon" component of this file. Before, such a button was skipped.

## 0.27.0 (2026-12-27)
- **Duplicates**: corrects a button that is our Button already. Choose our Button on both sides, select the button in Figma, then **Correct selected**. Only its icon and spacing change.
- The check screen now names the one exception: an icon in our Button.

## 0.26.0 (2026-12-27)
- **Duplicates**: when a button is switched to our Button, its icon gets the color and size of the text, as in PrimeNG. This is the one thing the plugin sets inside an instance.
- **Duplicates**: spacing that was changed by hand on the old button no longer comes along; our Button keeps its own.

## 0.25.1 (2026-12-27)
- **Build**: an icon on the right is placed in a safer way.

## 0.25.0 (2026-12-27)
- **Duplicates**: a button keeps its icon and its side when it is switched to our Button. If the icon cannot come along, the button is skipped and the result says why. Before, the icon was lost when you chose the variant by hand.
- **Build**: our Button has the settings "icon name" (which icon) and "iconPos" (left or right). An update keeps the buttons that already use it.

## 0.24.3 (2026-12-27)
- **Duplicates**: "Replace one" also finds the instance inside a frame you selected.

## 0.24.2 (2026-12-27)
- **Duplicates**: "Replace one" also takes the instance when you selected a layer inside it, such as its text.

## 0.24.1 (2026-12-27)
- **Duplicates**: "Replace one" takes the instance you selected in Figma, if it is one of them.

## 0.24.0 (2026-12-27)
- **Duplicates**: the list for buttons also knows the Button this plugin builds (severity, variant, size, state). Buttons from the PrimeNG kit can be switched to it as well.
- Texts are never retyped. "save" stays "save", also when the old button showed it in capitals.

## 0.23.1 (2026-12-27)
- **Icons**: when an icon was chosen on a copy and its main component has another one, the result now says so. Before, it said "Changed since the search".

## 0.23.0 (2026-12-27)
- **Icons**: swapping no longer makes a new icon component such as "icon/search". The "Icon" component this file already has gets the new drawing, and icons from a library are pointed at it. You tick that component first.
- An icon that the file's "Icon" does not have is left alone, and the result says why.

## 0.22.0 (2026-12-26)
- **Duplicates**: a button text that was shown in capitals by style only gets a first capital, "save" → "Save", as the shop writes it. Compare lists these texts before anything changes. Nothing else in the text changes.
- The list for buttons: light becomes Secondary, dark becomes Contrast, and focused becomes the normal button.
- Compare no longer shows icons as new when they stay off.
- **Scan** and **Replace** are one tab now. In Scan, choose "Selected layers" to change a variable.

## 0.21.2 (2026-12-26)
- The list for buttons knows "solid": it is the normal filled button.

## 0.21.1 (2026-12-26)
- Compare: the reason why an icon button is left alone starts with a capital letter.

## 0.21.0 (2026-12-26)
- **Duplicates**: for buttons, a list says which PrimeNG variant takes the place of an MDB variant: colors, outline, link and size from the Nx docs; shape, state and icon from Figma. Icons that the old button did not have stay off.
- A variant that is not in this file yet, an icon that would be lost, or a word that is not in the list: these buttons are left alone, and Compare says why.
- Compare shows the most used variants first.

## 0.20.2 (2026-12-26)
- **Duplicates**: when the component that stays has only one variant, it is no longer chosen for every variant of the other one. Variants that are less than 60% alike are left alone until you choose.

## 0.20.1 (2026-12-26)
- **External**: a component created in this file keeps its text, on/off and swap settings. Before, only its variants were kept. A component created earlier gets its missing settings when you replace again.

## 0.20.0 (2026-12-26)
- **Duplicates** marks every component: **MDB part**, with the PrimeNG part that takes its place, or **your own** atom, molecule or organism. The level is read from the content.
- New filters: "Your own" and "MDB parts". MDB parts are never ticked for you.

## 0.19.0 (2026-12-26)
- **Duplicates**: tick several pairs and click **Replace all chosen**. You check all main components on one screen, and get one report.
- Only pairs with a 100% match are ticked for you. Variants that are really different are left alone.

## 0.18.2 (2026-12-26)
- Fixed: the comparison now counts the instances placed in main components, which you are asked to check, separately from those that follow by themselves.

## 0.18.1 (2026-12-26)
- **Duplicates**: when both components are chosen, the bottom of the panel leads to Compare and says that Replace comes next.
- Fixed: it said "No instances to replace" when you only had to choose a variant first.
- **External**: for detached instances the button now says **Attach** (to a component of this file) or **Convert** (to a new component).

## 0.18.0 (2026-12-26)
- **Duplicates** has a search by name. It finds every component in the file, also those without a suggestion, and you choose which one goes and which one stays.
- "Search again" is now called "Check the file again".

## 0.17.2 (2026-12-26)
- Fixed: "Archived but still used" missed components whose only match is archived too, or that match nothing. They are now listed, and you choose what stays.

## 0.17.1 (2026-12-26)
- Fixed: when an element only moved, such as a picture from left to right, the list named a layer inside it. It now says, for example, "Image (moved)".

## 0.17.0 (2026-12-26)
- **Duplicates** recognises an archive: a page, section or frame called "Archive". An archived component is never suggested as the one that stays.
- Archived or OLD components without instances are left out, and the panel says how many.
- New filter "Archived but still used" shows the leftovers to clean up.

## 0.16.3 (2026-12-26)
- Fixed: **Duplicates** reported "other click actions" when a hover leads to a variant with the same name in its own set.
- When two texts differ only by a space or line break, the comparison says so.

## 0.16.2 (2026-12-26)
- **Duplicates** shows components that are used first, then the unused ones.
- Fixed: the list did not say what differs when only a frame or the component itself was different.

## 0.16.1 (2026-12-26)
- Shorter texts on empty tabs, because the help line above says the same.

## 0.16.0 (2026-12-26)
- Every tab says what it is for, and has a **?** with the steps and what will change in your design.
- The version number at the top right is now a **Changelog** tab.

## 0.15.3 (2026-12-26)
- The window is 10% wider than in 0.15.1, and as tall as before.

## 0.15.2 (2026-12-26)
- The window is another 20% wider, and 15% taller.

## 0.15.1 (2026-12-26)
- The window is 20% wider.

## 0.15.0 (2026-12-26)
- **Duplicates** reads the status labels, the same way as File Audit: a component marked OLD is always the one that goes, and components marked IDEA are left out. The label can also be on the section around it.
- A warning when you choose a component marked OLD or IDEA as the one that stays.
- Same words as in File Audit and Figma: "Detached instance" instead of "Disconnected copy". The filter in **External** is now called "Without main component".

## 0.14.2 (2026-12-26)
- The panel says "instances" where it said "copies". A copy that lost its component is still called a "disconnected copy".

## 0.14.1 (2026-12-26)
- Fixed: **Duplicates** stopped with "Component set for node has existing errors" when the file has a broken component set. The search now goes on and lists the broken sets, with a link to each.
- Copies of a broken set are not replaced, because Figma cannot tell which settings they have. The reason is shown, in **External** too.

## 0.14.0 (2026-12-26)
- **Duplicates** finds candidates by content only: every layer gets a checksum, and names play no part any more.
- Each candidate shows its match in %, highest first, and which child elements are equal, changed, missing or new. The comparison shows the same for each variant.
- 100% means no difference at all, apart from sample content and hidden layers. A changed element counts for half.
- Variants are paired by content first; their names only help when two are equally close.
- Sets with more than 100 variants, such as icons, are not checked, and the panel says so.

## 0.13.0 (2026-12-26)
- **Duplicates** now finds possible duplicates in this file by itself, and says why: Identical, Partly identical, Same build, or Similar name such as "cart 1" and "cart 3".
- Each one shows how many copies it has. Click **Compare** to see the differences.
- New ⇄ button swaps which component stays.
- Sets with more than 100 variants, such as icons, are compared by name only.

## 0.12.0 (2026-12-26)
- New **Duplicates** tab: compare two components of this file, such as "cart 1" and "cart 3", and replace the copies of one with the other. You choose which one stays, and which variant takes the place of which.
- The comparison goes through every layer, variant by variant: missing and new layers, sizes, spacing, colors, text styles, components inside, links to variables and click actions. Layer names, sample texts and sample pictures don't make two components different.
- Four results: Identical; Same build, small differences; Partly the same; Different.
- Replace one copy first and look at it. Only then can you replace the rest. The old component stays in the file, and you see how many copies are left.
- **External** and **Duplicates** skip a copy when an on/off or icon setting would be lost. Before, only variants and texts were checked.

## 0.11.1 (2026-12-26)
- Removed code for the old icon sizes. Nothing changes in use.

## 0.11.0 (2026-12-26)
- **External** tells you when a replacement changed colors, lines, corners or text style, with a link to those layers.
- The check screen names the component that will be used.
- Swapped icons keep the size they have in the design. Before, they moved to the closest size in the shop code.

## 0.10.0 (2026-12-26)
- The plugin never overrides instances any more. The options "Also change instances (overrides)" are gone.
- A value, icon, shadow or part found in an instance is changed in its main component instead.
- New check screen: before a main component changes, you see its name, what changes and how many copies follow. Nothing is ticked in advance, and what you don't tick stays as it is.

## 0.9.1 (2026-12-26)
- Fixed: **External** could fail to create a component with several variants.

## 0.9.0 (2026-12-26)
- New **External** tab: finds components that come from another file or lost their connection, on a selection, a page or in the whole file.
- Replace the ones you tick with a component from this file, or create the missing one here. New ones are kept together on the page "Components from libraries".
- Each replacement is tried on a copy first. If a text or setting would be lost, that layer is skipped and listed.
- Shows the matching PrimeNG part, or "No PrimeNG match".

## 0.8.4 (2026-12-25)
- Fixed: **Update Button** turned the colors black.

## 0.8.3 (2026-12-25)
- The Button now sits on white, so outlined and text buttons are easy to see.

## 0.8.2 (2026-12-25)
- Fixed: **Build Button** stopped with an error in real Figma.

## 0.8.1 (2026-12-25)
- Up to date with the shop code of today: the credit card icon is in the shop, the radio box component is gone.

## 0.8.0 (2026-12-25)
- New **Build** tab: draws a PrimeNG Button with the names and values of the shop code: severity, variant, size, label, icon.
- **Components** is now called **MDB map**.

## 0.7.0 (2026-12-25)
- New **Start** tab: checks the page and shows the next step.
- New **Shadows** tab: finds shadows and suggests the one the shop uses. Approved ones become shared styles such as `shadow/md`.

## 0.6.0 (2026-12-25)
- **Icons** can search the whole file, page by page. You can cancel at any time.
- After a swap, only the swapped icons are checked again.

## 0.5.0 (2026-12-25)
- The version at the top right opens this list of changes.

## 0.4.2 (2026-12-25)
- The panel title shows the version. Every change now gets its own number.

## 0.4.1 (2026-12-25)
- Fixed: **Icons** finds the MDB "Icon" component itself, not only copies of it, and can redraw the icons inside it.

## 0.4.0 (2026-12-25)
- New **Components** tab: shows the PrimeNG part and shop component for each MDB component, and writes the ones you
  approve into the description. It does not swap components.

## 0.3.0 (2026-12-25)
- New **Icons** tab: finds MDB icons, suggests the Lucide match and swaps the ones you approve. Keeps the color and its variable link.

## 0.2.0 (2026-12-25)
- Applying to many layers is about 3 times faster in a simulated file, and Figma no longer freezes.
- Cancel while applying. What was already linked stays.
- Long lists in the panel respond at once. After an apply, only changed layers are read again, unless a main component changed.

## 0.1.0 (2026-12-25)

- **Scan:** finds colors, spacing, corners and fonts without a variable, and suggests PrimeNG or Tailwind ones.
- **Replace:** links selected layers to a variable you choose.
- **Standard set:** creates missing variables.
- **Variables:** lists names, duplicates and scopes to improve.
- Report and token export. One Undo reverts one apply.
