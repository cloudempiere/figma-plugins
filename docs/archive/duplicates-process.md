# Duplicates: words, process, plan

Status: proposal, 26 December 2026. The designer has not agreed yet.

## Words (Figma's own)

| Word | Meaning | For a developer |
|---|---|---|
| Main component | The original. Changing it changes its instances | The component's source |
| Instance | A linked copy that follows the main component | Using `<ec-ui-cart-line>` |
| Override | A change made only on one instance, such as a text | An input value |
| Detach instance | Cuts the link. The layers stay as a normal frame | Pasting the template instead of using the component |
| Swap instance | The instance points to another component | Using another tag |
| Component set, variant | One component with several versions | `variant="page"` |
| Create component | Turns layers into a main component | Extracting a component |
| Hide when publishing | Other files no longer get it as a new choice | Not exported |

"Attach" and "archive" are our words. Figma's help describes no way to reattach a detached instance; the plugin replaces it with a new instance.

## Process: one decision per pair

1. Same job? No: keep both, with clear names.
2. Same job, small difference: combine as variants (designer, in Figma).
3. Same job, no useful difference: swap the instances (plugin), then retire the old one.

Retire: no instances left here, other files checked, move to Archive, hide when publishing. Delete last.

## Plan

| Step | Who | Done when |
|---|---|---|
| 1. Decide on the archived parts still used | Designer | Each of the 9 has a replacement, or leaves the Archive |
| 2. Test one swap and one "Combine as variants" on a copy | Designer, with the plugin | Existing instances are still linked and look right |
| 3. Swap the approved small parts, then the larger ones | Designer, with the plugin | "Archived but still used" shows 0 |
| 4. Combine the pairs that are variants, such as B2B and B2C | Designer | One component per job |
| 5. Match the names and variants with the code | Developer and designer | Same name in Figma and Nx |

Not confirmed by Figma's help: what happens to existing instances when components are combined as variants, and to instances in other files when a published component is deleted. So test on a copy first.

Sources: help.figma.com articles 360038662654 (components), 360038665754 (detach), 360039150413 (swap), 360056440594 (variants), 360039238193 (hide), 360039150733 (overrides).
