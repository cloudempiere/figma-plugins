# File Audit: use it

Checks one page of a Figma file and says what is wrong, why it matters and what to do. **It never changes the design.** What it finds stays on your computer, unless you share it.

**Goal:** clean up a Figma file one page at a time, and stop the same mistakes from coming back. [More about the goal](/goals#_3-file-audit)

## Get it

<GetPlugin file="file-audit" />

## Check a page

<Steps :steps="[
  { who: 'designer', title: 'Choose a page', text: 'Start with one that customers need to buy, such as the cart. Leave old pages and experiments for later.' },
  { who: 'designer', title: 'Decide the rules', text: 'First colors, then text styles. Agree with the clear matches in one click. Leave what you are not sure about.' },
  { who: 'designer', title: 'Fix the page', text: 'Open the first problem and follow its steps in Figma. Or copy the fix list for an AI that is connected to Figma.' },
  { who: 'designer', title: 'Check the changes', text: 'It shows what is fixed, what is left, and what else changed.' },
  { who: 'designer', title: 'See if the page is ready', text: 'Hand over when nothing under “Do these first” is open. The coder gets the link to the Figma page.' },
]" />

## Also

- **One component:** click it in Figma and press Check. It shows which states may be missing, such as disabled or error.
- **Components and variables:** looks at the shared parts of the whole file. Do not delete a component from this list alone; another file may use it.

## Labels in front of a name

Both plugins read these. You write them in Figma: ⚪ IDEA, 🟡 WIP, 🟣 REVIEW, 🟢 READY, 🔵 LIVE, ⚫ OLD.

## Limits

- It cannot tell whether a design is good, or whether a screen is missing. It asks you those questions.
- Your decisions are saved on your computer only. Colleagues do not see them yet.
