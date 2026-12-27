# The design and the shop use different words

The shop is built with **PrimeNG**. Its design in Figma is still drawn with **MDB**, an older set of parts. So the designer and the coder look at the same button and call it something else, and every screen has to be translated by hand.

Our Figma plugins give the design the names of the code. What each project is for: [Projects and goals](/goals).

<Bridge :before="['Variant: Danger-outline', 'Size: Small']" :after="['severity: danger', 'variant: outlined', 'size: small']" code='<p-button label="Delete" severity="danger" variant="outlined" size="small" />'>
  <template #before><span class="was">Delete</span></template>
  <template #after><span class="now">Delete</span></template>
</Bridge>

The text stays, the look becomes that of the shop, and the settings become the words the coder types. A word you do not know? See [Same thing, two words](/words).

## Start here

| I am | Read first | Then |
|---|---|---|
| A designer | [How this helps you](/process#for-the-designer-this-is-here-to-help-you) | [The questions in the guideline](/guideline/), [what to fix first in Figma](/guideline/figma-file), and [which plugin for what](/plugins/) |
| A coder | [The process](/process) | [Your first task](/status#next), and [what replaces what](/components/) |
| Planning the work | [Where we are](/status) | [The decisions](/adr/) |

<style scoped>
.was { padding: 6px 12px; border: 2px solid #b3261e; border-radius: 3px; background: #fff; color: #b3261e; font-weight: 600; font-size: 12px; text-transform: uppercase }
.now { padding: 7px 14px; border: 1px solid #fecaca; border-radius: 6px; background: #fff; color: #ef4444; font-weight: 600; font-size: 14px }
</style>
