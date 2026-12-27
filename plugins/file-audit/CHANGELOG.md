# File Audit changelog

The goal: help a designer clean up a Figma file step by step, and stop the same mistakes from coming back. The plugin explains and points. It never changes your design.

The version is shown in the plugin's window title.

## What we propose next

| Proposal | Why |
|---|---|
| Try the AI fix list on a copy of Cart, then decide which fixes to add, such as spacing | It has only been tested with a made-up file. We need to see that an AI follows it and changes nothing else. |
| History and team rules saved inside the Figma file | Everyone would see the same progress. Today it stays on one computer. This changes a fixed rule, so the owner decides. |
| Guide for components: choose the official navbar, cart row and buttons from pictures | The file has 13 numbered navbars and 10 are unused. Names alone don't show which one is right. |
| Guide for spacing: confirm one scale, such as 4, 8, 12, 16, 24 | Uneven spacing is only listed today. There is no rule to check it against. |
| Settle the rules under "Not decided yet" with a designer | Six shop rules are still open, such as heading sizes and the order in a product card. Until then the plugin can't ask about them. |
| Compare several Figma files | This was the first question: which components exist twice across projects? |
| Find repeated blocks: the same plain layers in several places, never made into a component. Start with exact copies on one page | The file has many repeats, and neither plugin finds these. A person decides, because equal blocks can have different purposes. Making the component stays a manual step. |
| One page about the quantity input: its states in Figma and in code, such as a disabled plus and minus | The designer wants complete components. This one is small and shows how to do the next ones. |
| Check what makes the file slow, such as large images and hidden colours | The designer asked for it. The plugin doesn't check it yet. |

**The order:**
1. A designer takes Cart through version 23 without help from anyone.
2. We fix what they get stuck on.
3. We write the page about the quantity input.
4. The rest waits. The [plan](https://cloudempiere.github.io/figma-plugins/status) allows new plugin features only if the current phase can't be finished without them.

Two things to check in that test:
- **Clicks that did nothing.** A designer reported them on a component page. Version 20 fixed two causes, but nobody has confirmed that these were the ones.
- **White backgrounds on the "About us" page.** A saved rule would turn four of them into an almost invisible black. Since version 21 the plugin warns about it. Choose the right colour in step 2, Rules.

**A known mistake, to fix first in version 24:** choose Cart, go to step 3, then choose another page at the top. The new page is selected, but steps 2 to 5 still show Cart until you press Start. Someone could fix the wrong page. The cause is in `begin` in `plugin/ui.html`: it takes the new page only when no step was open yet. Seen in the browser with the made-up file. Until it is fixed, press Start after you choose another page.

Still to answer: which Figma plan does the team have? It decides if Figma's own status "Ready for dev" can be used next to our labels.

## Version 23 (27 December 2026): the same rules in both plugins

**Why:** File Audit and Token Bridge used the same words, but gave different answers. One button showed 90 colours "set by hand" that nobody can see.

**Changed**
- Invisible colours are no longer a problem.
- Two colours are almost the same only if people can't see the difference side by side. White and `#FAFAFA` are, white and `#F5F5F5` are not.
- A component is old if it has the label OLD or is kept in an Archive. The name alone doesn't decide any more.
- When two variables fit equally well, the plugin suggests the name that code can use, such as `primary/500`. The variable used most still comes first.
- The fix list tells the AI to ask before it changes a main component. It shows the name and how many instances follow, and needs a yes for each component.

**New**
- "Components with a name that says old", such as "Button (deprecated)". Add the label, or change the name.

The first check after this update reads the whole file again, so it takes longer once.

## Version 22 (26 December 2026): the same words in both plugins

**Why:** File Audit said "original" and "copy", Token Bridge used other words. A designer uses both, so they must say the same.

**Changed**
- Main component, instance, detached instance, external component, duplicate components. These are Figma's own words where it has one. Help explains them, and the full list is in `docs/words.md`.
- "Components nobody uses in this file" is now "Components without an instance in this file". Some can still be in use, so it says not to delete them from this list alone.

## Version 21 (26 December 2026): one list instead of 31 questions

**Why:** Step 2 asked about one colour at a time, such as "Colour 18 of 31". Most had an obvious answer, so people clicked without thinking or gave up.

**Changed**
- Step 2 is one list. Clear matches are ticked, and one click agrees with all of them. A match is clear only if it looks the same or almost the same.
- The ones that need a choice are below, the most used first. Only six are shown at first. You can go on without deciding them.
- Decisions are folded at the bottom. Open one to change or remove it.

**New**
- A warning when the chosen colour looks very different from the present one. A saved rule like that comes back under "your choice", such as white that becomes a see-through black.

## Version 20 (26 December 2026): clicking always leads somewhere

**Why:** While testing with a designer, clicking in the plugin didn't always show something in Figma.

**Fixed**
- A missing state, such as Disabled, does nothing when clicked, because it isn't drawn yet. Now it selects the component where it belongs.
- Clicking a hidden layer looked as if nothing happened. Now the plugin says that it's selected but hidden, and where to look.
- When something READY uses an unfinished component, a button leads to that component.

**New**
- The row you clicked stays marked, and the bottom line names what is selected, and on which page.
- If Figma can't select it, the plugin says so.

## Version 19 (26 December 2026): is this component complete?

**Why:** Many components have only their normal look. What happens when plus can't be pressed isn't drawn, so the developer guesses. The designer also wants to know which parts come from another file.

**New**
- Choose "The component I select in Figma" at the top, click a component and press Check. It lists missing states, unclear names of settings and versions, colours and texts set by hand, and text or icons that are hard to see.
- The states it expects follow from the name: a number field also needs "lowest number" and "highest number".
- The page check lists components from another file, and says if this file has one with the same name.

**Good to know**
- It reads names, not pictures. A state with another name is reported as missing.
- File Audit finds, Token Bridge changes. For parts from another file it sends the designer to Token Bridge.

## Version 18 (26 December 2026): how far is it?

**Why:** Finished screens, unfinished ones and ideas are mixed on the same page. A developer can't see what to build. Every screen and component has its own life, so the page can't tell it for all of them.

**New**
- The plugin reads a status in front of a name: ⚪ IDEA, 🟡 WIP, 🟣 REVIEW, 🟢 READY, 🔵 LIVE, ⚫ OLD. For a component it is in the name of the section around it. The nearest label counts.
- Hand over shows the status of every screen, and of every flow (a section with several screens). The least finished screen decides. Ideas and old versions don't count.
- It warns when something marked READY uses a component that isn't, or when a READY section has unfinished screens.
- One click copies a label, ready to paste in front of a name.

**Changed**
- Screens marked IDEA or OLD are not checked.
- If a page has labels but nothing is READY, it can't be handed over. A page without labels works as before.

**Good to know**
- Components from another file have no status here, so they give no warning. The same goes for components without a label.

## Version 17 (26 December 2026): copy the fix list

**Why:** Saving a file, finding it and adding it to a chat is more work than pasting.

**Changed**
- Copy fix list puts the list on the clipboard, with a short request for the AI. Paste it into the chat.
- Save as a file is still there, for very long lists.

## Version 16 (26 December 2026): a wider window

**Why:** The window was narrow, so sentences broke over many lines and the before and after pictures were small.

**Changed**
- The window is 600 px wide instead of 440, and 720 px high instead of 680.

## Version 15 (26 December 2026): Back and Next

**Why:** The button to go on was at the end of long screens, and in some places there was none. People had to search for how to continue.

**New**
- Back and Next are always at the bottom of the window, on every step. The best next move is highlighted.
- If something must be chosen first, that place says what.
- Next problem, in Fix: closes this problem and opens the one below it.

**Changed**
- Next replaces Start on the first screen.

## Version 14 (26 December 2026): where to click

**Why:** The plugin said what to use, such as "use text/dark", but not how. A designer had to know where to click in Figma.

**New**
- Every problem on a page has steps: what to select, where to go in Figma's right panel, and what to choose.
- The first step has the button that selects the layers.
- It says why this variable, style or component is suggested, and what is better afterwards.

**Good to know**
- The names of Figma's sections and buttons come from Figma's help pages in December 2026. If Figma renames them, change `howTo` in `ui.html`.

## Version 13 (26 December 2026): five steps, five questions

**Why:** The steps were not clear, and the choice to use an AI was hidden at the bottom of Fix. Nobody was asked who makes the changes.

**New**
- Each step answers one question, shown at the top: Page, Rules, Fix, Check, Hand over. The first screen lists them.
- Fix starts with a question: who makes the changes, you or an AI? You see how many an AI can do, and how many stay with you.
- Check is its own step: how many are fixed and left, and for an AI also what else changed, with the pictures.

**Changed**
- Colours and Text are one step, Rules. It is still one decision at a time.
- Final check is now called Hand over.

**Good to know**
- An AI needs its own connection to Figma to make the changes, such as Claude with Figma's MCP connection. The plugin has no connection to an AI. It only makes the list and checks the result.

## Version 12 (26 December 2026): clearer answers

**Why:** A test reader in the role of a UX designer went through version 11. They guessed at every step, and got stuck at the AI part and at Final check. They couldn't tell if they may hand over, who decides the rules, or what to do when the AI changed something else.

**New**
- Final check answers one question: can you hand over this page? Yes, or not yet and what to do first.
- After checking the AI's work you see what to do next: keep the other changes, or undo them. Until then the page isn't ready.
- Hard-to-read text is in the fix list for AI when it has a rule. It was missing.

**Changed**
- Fix is one list with the most urgent first. The separate Start here list is gone, because it named other things than the ones to do first.
- The AI part is below the fixes, and explained in three steps.
- The first screen explains that one person should decide the rules, and to load their file first. The colour and text steps say that a choice stays on your computer until you share it.
- The 12 questions are only in Final check. The first screen shows how many are left.
- Plainer words, for example in the text step, and "Ask first" instead of "design system owner".

**Good to know**
- The reader was an AI playing a designer. It finds confusion, but doesn't show what real designers need.
- We assumed that one person decides the rules. The owner still has to confirm this, and who it is.

## Version 11 (26 December 2026): a fix list for AI, and proof of what it changed

**Why:** Finding 48 problems is useful, but fixing them one by one is slow. When the team already has a rule, there is nothing left to decide, so an AI can make the change. But nobody should have to trust that it changed only what was asked.

**New**
- Let AI fix it, in the Fix step: choose which changes to include and save them to a file. Give the file to an AI that can edit Figma, such as Claude.
- Each change names the exact layers, what they have now and what they should use. The file also tells the AI how to work: use a copy, change nothing else, skip what doesn't match, and report back.
- Check the AI's work: saving the list also remembers every layer on the page and takes pictures. Afterwards the plugin shows which changes were made, which other layers changed, whether variables or styles changed, and the pictures from before and after with the differences marked.
- You see before saving if a change will look different, or is inside a component and changes every copy.

**Good to know**
- The plugin still never changes the design. The AI works outside the plugin.
- The comparison covers one page, and the file's variables and styles. It doesn't cover other pages, or layers inside copies of a component. Pictures are taken of up to 12 screens that have changes.
- Only the last fix list is remembered, on your computer. It also works in a copy of the file.
- Only colours and text styles with a team rule are included. Everything else is listed as left for people.
- Ignored layers are left out.
- The file contains names of layers, and a text layer is often named after its text.

## Version 10 (26 December 2026): a checklist for each page

**Why:** The plugin said a page was ready when it was built cleanly. It didn't say whether the page follows the shop's rules, or whether a design is missing, such as an empty cart. It also wasn't clear what the plugin checks and what it doesn't.

**New**
- The first screen is a checklist for the chosen page, with seven areas and what is left in each.
- The plugin checks four areas: colours, text, spacing and layout, components and layers. They show the result of the last check.
- You check three areas: buttons and icons; empty, loading and error; phone, keyboard and dark mode. Answer each question with Yes, Not yet or Doesn't apply.
- Team rules: a question is advice until your team makes it a team rule. After that, a page is ready only when it's done. Team rules are part of the rules file.
- Not decided yet: six rules the shops still have to agree on. They never stop a page.
- Finds text smaller than 12 px. Low priority.

**Changed**
- Final check shows the same checklist, and also looks at your team rules.

**Good to know**
- The questions come from the draft shop design guideline. A designer still has to confirm them.
- Answers are saved on your computer for each page, never in the Figma file. The rules file shares team rules, not answers.
- Pages checked before version 10 show "not checked yet" until you check them again.

## Version 9 (26 December 2026): help and a calmer start

**Why:** A designer who opens the plugin for the first time should feel safe to start. The first screen said that the plugin never changes the design, but it was easy to miss, and there was no help inside the steps.

**New**
- The first screen starts with three promises: the plugin never changes your design, you can change any decision later, and what it finds stays on your computer unless you share a file.
- Help at the bottom of every step: what to do now, and short answers to common questions, such as what "official" means and what to do when you're not sure.
- Help for the Components and variables check.

**Changed**
- The first screen lists the same five steps as the guide.

**Good to know**
- The questions in Help are our best guess. Replace them with what designers really ask.

## Version 8 (26 December 2026): a guide instead of a list

**Why:** The file has two different problems. Some things are built the wrong way in Figma, and for others no rule exists. With 23 black variables and no rule, setting a colour by hand is the easy way out, and fixing layers alone would not last. So the team decides first and fixes after.

**Why this order:** Choosing one important page first keeps the work small. Going from colours to text to the page avoids fixing the same page twice.

**New**
- Five steps: Page, Colours, Text, Fix, Final check. Colours, Text and Final check each start with one principle.
- Decisions: choose the official variable for each colour and the official style for each text size on the page. The plugin suggests one when there is a good match, and says why.
- Rules: decisions are remembered on your computer, so the next page has fewer. Save them to a file to share them with a colleague.
- Fix follows your rules, and also lists layers that use another variable or style than the one you chose.
- Final check: ready, or not ready with what to fix first.

**Good to know**
- Findings about spacing and components are still listed under Fix.

## Version 7 (26 December 2026): one clear suggestion

**Why:** Reading the results as a designer showed that about half could be acted on. Three possible variables were listed, but not which one to use, and there was no first step.

**New**
- One suggestion per problem: the variable the file uses most for that kind of layer (text, background or border).
- Copies of a deleted component: suggests the most used component with a similar name.
- Start here: up to three fixes that clear the most findings on the page.
- Ask the design system owner: questions a designer can't settle alone, ready to copy.
- Text without a style: suggests the closest style, up to 1 px larger or smaller.

**Changed**
- The first page check reads the whole file once and remembers what it uses for 7 days, on your computer. Checking Components and variables refreshes it.
- Text that is hard to read gets one piece of advice: the closest readable colour.

**Good to know**
- Colours, text styles and deleted components ignored in versions 5 and 6 may have to be ignored again.

## Version 6 (26 December 2026): visible progress

**Why:** A check of a large file takes time, and nothing clearly showed that it was still working.

**New**
- Progress bar with a percentage, for every check and for the full report.
- Stop button. A stopped check saves nothing.

## Version 5 (26 December 2026): made for designers

**Why:** Version 4 said "hardcoded colour: 5894". A designer could not tell where, whether it matters or what to do.

**New**
- A to-do list for one page, or for Components and variables.
- Priority and impact for every finding, with why it matters and what to do.
- Click a layer to jump to it, or select all of them.
- Ignore what is intentional, and see how the number changed since the last check.
- Check for text that is hard to read (WCAG AA contrast).
- Pages can be left out of the Components and variables check.

## Version 4 (26 December 2026): what is used, and with which value

**Why:** The report listed variables without their values, so duplicates could not be compared.

**New in the report**
- Variable values for each mode, and how often each variable is used.
- Text styles, and how often each one is used.

## Version 3 (26 December 2026): version number

**Why:** Reports from different versions looked the same.

**New**
- Version number in the window title, the report and the report's file name.

## Version 2 (26 December 2026): where the problems are

**Why:** Totals for the whole file were misleading. Most detached items turned out to be in the MDB kit, not in the shop pages.

**New in the report**
- Findings for each page.
- How often each component is used.

## Version 1 (26 December 2026): first look

**Why:** To find out what is wrong in a Figma file without changing anything in it.

- Reads the whole file, counts common problems and saves a report.
