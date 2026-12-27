# A tidy Figma file

The layouts are built well. The problem is that the file is organised for someone who already knows it. These counts come from four pages of the Demoshop copy, read on 25 December 2026.

| What we found | Do this |
|---|---|
| None of the 360 components has a description | Write three lines in each: name in code, PrimeNG part, when to use it |
| All 283 variables are offered for every property | Limit each one to its job, such as text color or gap |
| Only 15 of the 283 variables point to another one | Two layers: raw colors, then meanings such as “muted text” that point to them |
| 1 of 91 text styles uses a variable | Link the sizes and fonts to variables |
| 24 components have a setting called “Property 1” | Use PrimeNG’s names: `size`, `severity`, `disabled` |
| 31% of the frames in the component library have names like “Frame 12” | Name layers by what they are for |
| Names count instead of explain: Navbar 1 to 18 | Say what differs, and archive those nobody uses |
| Finished work and drafts look the same | Give every page a status, and keep experiments in another file |
| 235 components on one page | One page for each family of components |

## A better order

```
1  Foundations       colors, type, spacing, corners, with PrimeNG's names
2  Base components   button, input, dialog: one page per family
3  Shop components   product card, cart line, filters
4  Shop screens      use 1 to 3, no components of their own
5  Archive           MDB and old versions, only to look at
```

File Audit helps to find these things page by page: see [File Audit](/plugins/file-audit/).
