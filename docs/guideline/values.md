# Values that differ

**Demoshop’s theme colors now come from Figma** (27 December 2026). The names come from PrimeNG. For what still differs, the shop code counts until [someone chooses](/process#who-decides).

## The same in Figma and code

| Meaning | Value | Name |
|---|---|---|
| Main color | `#5260ff` | `primary/color` |
| Main text | `#25252e` | `text/color` |
| Muted text | `#757575` | `text/muted/color` |
| Lines | `#e0e0e0` | `content/border/color` |
| Success | `#18a04c` | `green/500` |
| Danger | `#dc4c64` | `red/500` |
| Warning | `#e8a76d` | `orange/500` |
| Info | `#6cbde8` | `sky/500` |

Figma still has two more greens, `#14a44d` and `#129445`. They should become `#18a04c`.

## Still different

| Meaning | Figma | Shop code | Name | Note |
|---|---|---|---|---|
| “In stock” text | A darker green | `#00a63e` | `green/600` | The shop does not use the theme here. The theme’s `#13803d` is easier to read |
| Corners | 4 px is most common | 6 px | `border/radius/md` | Figma has no variables for corners of its own |
| Font | Poppins | Poppins on the page, Open Sans in the theme | `font/family` | Correct the theme |

| | Figma | Shop code |
|---|---|---|
| Heading sizes | 40, 32, 28, 24, 20, 16 | 36, 30, 24, 20, 18, 16 |
| Screen widths where the layout changes | 576, 768, 992, 1280 | 640, 768, 1024, 1280 |

Suggestion for both: keep the code.

## To correct in the theme

- The chip sets `padding` and `fontSize`, which PrimeNG does not read. It needs `paddingX`, `paddingY` and `label.fontSize`.
