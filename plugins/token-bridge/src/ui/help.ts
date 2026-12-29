/** The help of one tab: what it is for, what to do, and what it changes in the design. */
export interface Help { what: string; steps: string[]; changes: string }

/** The help of every tab. */
export const HELP = {
  start: {
    what: 'Checks the page and shows what to do next.',
    steps: ['Try it on a copy of your file first.', 'Click "Check this page". It looks for icons, values and shadows.', 'Follow the highlighted step.'],
    changes: 'The check changes nothing.',
  },
  migrate: {
    what: 'Prepares the button of the PrimeNG kit, and shows what is done and what is next.',
    steps: ['Save a version of the file in Figma first.', 'Click "Check the button". It lists what is open, with the old and the new value.', 'Click "Prepare button". If a component is changed that was there already, look at it and tick it.', 'Then replace the old buttons with Duplicates.'],
    changes: 'Links the colors and the font of "button primeng" to this file, centers its text, and makes or corrects "button primeng-small" and "button primeng-large" next to it. What is right already stays, so you can run it again. Your old buttons do not change here.',
  },
  sources: {
    what: 'Finds components whose main component is not in this file.',
    steps: ['Choose the selection, the page or the whole file, and click "Find external components".', 'For each one, choose a component from this file, or "Create it in this file". For a detached instance that means attach or convert.', 'Tick the ones you agree with and click Replace.'],
    changes: 'Replaces the instances you ticked. If a text or setting would be lost, that one is skipped.',
  },
  merge: {
    what: 'Finds components in this file that have the same content.',
    steps: ['Click "Find duplicates". 100% means no difference, apart from sample content.', 'Click Compare, and choose which one stays. Or search two components by name.', 'After Compare, the Replace buttons are at the bottom. Replace one and look at it, then replace the rest. For many pairs: tick them in the list and click "Replace all chosen".'],
    changes: 'Instances point to the one that stays. The other component stays in the file until you archive it.',
  },
  scan: {
    what: 'Finds colors, spacing and text values that are not linked to a variable.',
    steps: ['Select layers or choose the page, and scan.', 'Check the suggested variable in each row. Exact matches are ticked for you.', 'Click Apply.'],
    changes: 'Links the values you ticked. Exact matches look the same afterwards.',
  },
  replace: {
    what: 'Changes the variable on the layers you selected.',
    steps: ['Select layers in Figma.', 'Choose the variable each value should use.', 'Click Change.'],
    changes: 'Links the values you ticked. The look can change, because you choose the variable.',
  },
  icons: {
    what: 'Replaces MDB icons with the Lucide icons the shop uses.',
    steps: ['Choose where to look, and click "Find MDB icons".', 'Compare the old and new icon in each row, and change it if needed.', 'Tick the ones you agree with and swap them.'],
    changes: 'The "Icon" component of this file gets the new drawing, and the icons you ticked use it. No new icon component is made. Size and color stay.',
  },
  shadows: {
    what: 'Links shadows to the shop\u2019s shared shadow styles.',
    steps: ['Choose where to look, and click "Find shadows".', 'Check which shop shadow is suggested.', 'Tick the ones you agree with and link them.'],
    changes: 'Links the shadows you ticked. The panel says when the look changes.',
  },
  parts: {
    what: 'Shows which PrimeNG part and shop component belongs to each MDB component.',
    steps: ['Choose where to look, and click "Find MDB components".', 'Check the names, and correct them if needed.', 'Tick the ones you agree with and write the descriptions.'],
    changes: 'Only the component descriptions. Your own text in them stays.',
  },
  build: {
    what: 'Draws a PrimeNG Button with the values of the shop theme.',
    steps: ['Choose the colors and types you need.', 'Click Build.', 'Later, click Update to use the newest values.'],
    changes: 'Adds one Button component. Update resets it and its variables to the shop values, and its instances follow.',
  },
  setup: {
    what: 'Creates the PrimeNG and Tailwind variables this file is missing.',
    steps: ['Choose the palette for Primary and Surface.', 'Check the list. Variables with the same value are reused.', 'Tick the groups you need and create them.'],
    changes: 'Adds variables. No layer changes until you link it with Scan.',
  },
  health: {
    what: 'Lists variables to improve: names, duplicates, and where they can be used.',
    steps: ['Scan first, so there is something to show.', 'Read each finding.', 'Tick the improvements you agree with and apply them.'],
    changes: 'Changes the variables you ticked. The layers stay linked.',
  },
} satisfies Record<string, Help>;
