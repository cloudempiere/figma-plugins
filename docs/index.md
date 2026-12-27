# Moving the shop design from MDB to PrimeNG

The shop’s code already uses **PrimeNG**. Its design in Figma is still drawn with **MDB**, an older set of parts. **This project moves the design to PrimeNG too**, step by step and without breaking it.

| | |
|---|---|
| Result | Every current screen in Figma uses the same components as the shop |
| Who | The designer decides how it looks, the coder puts it in the shop, and the plugins do the repeated work |
| Tools | Two Figma plugins: [File Audit](/plugins/file-audit/) finds what to clean up, [Token Bridge](/plugins/token-bridge/) replaces the old parts |
| Now | [Where we are](/status) |

## One button, before and after

<Bridge :before="['Variant: Danger-outline', 'Size: Small']" :after="['severity: danger', 'variant: outlined', 'size: small']" code='<p-button label="Delete" severity="danger" variant="outlined" size="small" />'>
  <template #before><span class="was">Delete</span></template>
  <template #after><span class="now">Delete</span></template>
</Bridge>

The text stays, the look becomes that of the shop, and the settings become the words the coder types. A word you do not know? See [Same thing, two words](/words). What each part of the project is for: [Goals](/goals).

## Where we meet

A designer thinks in how it looks. A coder thinks in how it is built. Both are right, and nobody has to change how they think. **We meet in the component: its name, its settings and its values.** PrimeNG gives us the names.

```
DESIGNER                  WHERE WE MEET               CODER
how it looks    ------>   the component    <------    how it is built
"a red outline            Button                      "which setting
 for deleting"            severity: danger             do I type?"
                          variant: outlined
```

## Start here

| I am | Read first | Then |
|---|---|---|
| A designer | [How this helps you](/process#for-the-designer-this-is-here-to-help-you) | [What is agreed in the guideline](/guideline/), [what to fix first in Figma](/guideline/figma-file), and [which plugin for what](/plugins/) |
| A coder | [The process](/process) | [Your first task](/status#next), and [what replaces what](/components/) |
| Planning the work | [Where we are](/status) | [The decisions](/adr/) |

<style scoped>
.was { padding: 6px 12px; border: 2px solid #b3261e; border-radius: 3px; background: #fff; color: #b3261e; font-weight: 600; font-size: 12px; text-transform: uppercase }
.now { padding: 7px 14px; border: 1px solid #fecaca; border-radius: 6px; background: #fff; color: #ef4444; font-weight: 600; font-size: 14px }
</style>
