# Token Bridge: use it

Changes the design from MDB to PrimeNG, one ticked change at a time. **Goal:** replace old parts and loose values without breaking the design. [More about the goal](/goals#_2-token-bridge)

## Get it

<GetPlugin file="token-bridge" />

## Replace old buttons

::: warning Not for the current Demoshop file
The designer has built a new Button there and uses it on the pages. Use the plugin only to search for what is left. [See the button](/components/button#where-we-are)
:::

<Steps :steps="[
  { who: 'designer', title: 'Build', text: 'Choose the colors and kinds, then click Build Button. If the Button is there already, it says Update Button: that sets it back to the shop values, and its instances follow.' },
  { who: 'designer', title: 'Duplicates', text: 'Put the old button on one side and our Button on the other. Compare them.' },
  { who: 'designer', title: 'Replace one', text: 'Look at it in your design. The text, the icon and its side stay. Not right? Undo.' },
  { who: 'designer', title: 'Replace the rest', text: 'What would lose something is skipped, and the plugin says why.' },
]" />

Use this and not Figma’s own swap, which does not know which old variant belongs to which new one. To correct a button that is our Button already, choose our Button on both sides, select the button, then **Correct selected**.

## All tabs

| Tab | What it does |
|---|---|
| Start | Checks the page and shows the next step |
| Migrate | Prepares “button primeng” from the PrimeNG kit. Not needed for the current Demoshop file |
| External | Finds components from other files, deleted ones and detached instances. Replaces them with a component of this file, or creates the missing one |
| Duplicates | Finds components with the same content, and replaces the instances of one with the other. You choose which one stays |
| Scan | Finds loose values and suggests a variable for each. Look through the list, then **Apply**. Only exact matches are ticked for you |
| Standard set | Creates missing variables. Existing ones with the same value are used again |
| Replace | Swaps the values on the selected layers for a variable you choose |
| Variables | Lists names, duplicates and settings to improve |
| Icons | Finds MDB icons and gives the file’s own “Icon” the Lucide drawing. Size and name stay |
| Shadows | Links the shadows you approve to a shared style with the shop’s values |
| Build | Draws the PrimeNG Button with the values of the shop theme |
| MDB map | Shows what replaces each MDB part, and can write it in the component’s description |

## Good to know

- One Undo in Figma takes back one apply.
- An instance is never changed on its own. The change goes to its main component, after you tick it on the check screen. One exception: the icon in our Button gets the color and size of the text.
- Links between screens that point at a detached instance have to be set again after you replace it.
- A component marked OLD, or kept in an “Archive”, is always the one that goes. IDEA is left out.
- Old components stay in the file. Archive one when it has no instances left and no other file uses it.

## Limits

- Skipped: locked layers, text in a font you do not have, instances changed by hand, and main components in another file.
- Reported but not linked: gradients, and line height or letter spacing in percent.
- Not found: icons drawn by hand. Logos such as Google have no Lucide icon.
