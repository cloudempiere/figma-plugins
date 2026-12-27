# Values that differ

Figma and the shop code have different values for the same thing. The names come from PrimeNG. Until [someone chooses](/process#who-decides), the shop code counts. Read on 25 December 2026.

| Meaning | Figma | Shop code | Name | Note |
|---|---|---|---|---|
| Main color | `#5260ff` | `#f58220` | `primary/color` | A brand choice, not decided |
| Main text | `#25252e` | `#4b566b` | `text/color` | Figma is darker |
| Muted text | `#757575` | `#9da8b7` | `text/muted/color` | Use Figma: the code value is too faint |
| Lines | `#e0e0e0` | `#dee3e7` | `content/border/color` | Nearly the same |
| Success | `#18a04c`, `#14a44d`, `#129445` | `#22c55e` | `green/500` | Merge the Figma greens first |
| Danger | `#dc4c64` | `#ef4444` | `red/500` | MDB’s red against PrimeNG’s |
| Corners | 4 px is most common | 6 px | `border/radius/md` | Figma has no variables for corners of its own |
| Font | Poppins | Poppins on the page, Open Sans in the theme | `font/family` | Correct the theme |

| | Figma | Shop code |
|---|---|---|
| Heading sizes | 40, 32, 28, 24, 20, 16 | 36, 30, 24, 20, 18, 16 |
| Screen widths where the layout changes | 576, 768, 992, 1280 | 640, 768, 1024, 1280 |

Suggestion for both: keep the code.

## To correct in the theme

- Grey 800 (`#5f6674`) is lighter than grey 700 (`#4b566b`), so text gets lighter on hover instead of darker.
- The chip sets `padding` and `fontSize`, which PrimeNG does not read. It needs `paddingX`, `paddingY` and `label.fontSize`.
