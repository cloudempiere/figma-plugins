# Button: what to draw in Figma

Values come from a button rendered with the shop theme (`DemoShopPreset`, 25 Dec 2026). The plugin's Build tab draws it. Light mode.

**Draw 3 kinds, each in 3 sizes and 3 states (normal, hover, pressed).**

| Kind | Normal | Hover | Pressed | Text |
|---|---|---|---|---|
| Primary | `#f58220` | `#ea580c` | `#c2410c` | `#431407` |
| Secondary | `#edf0f2` | `#dee3e7` | `#c9d1d8` | `#7d879c`, hover `#4b566b`, pressed `#5f6674` |
| Outlined | no fill, border `#fed7aa` | fill `#fff7ed` | fill `#ffedd5` | `#f58220` |

| Size | Text | Padding left/right | Padding top/bottom |
|---|---|---|---|
| Small | 14 px | 14 px | 10 px |
| Normal | 16 px | 20 px | 10 px |
| Large | 18 px | 18 px | 14 px |

All: Poppins, semibold (600), corners 6 px, space between icon and text 8 px, no shadow. Height follows from text and padding.

## For the developer to decide
- Text is hard to read (4.5 is the minimum contrast): hover 4.4, secondary 3.2, pressed 3.0, outlined 2.6.
- Large has less side padding (18 px) than normal (20 px).
