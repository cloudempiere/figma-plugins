# The PrimeNG kit for Figma

**The makers of PrimeNG sell a Figma file with all their components drawn. We already bought it. It has the right names, but not the look of our shop.** So today we use it to look things up, and we draw our own Button.

```
PrimeNG  = the parts in the shop's code
the kit  = the same parts, drawn in Figma, in PrimeNG's own look
our part = the same part, drawn in Figma, in the look of our shop
```

## How well it fits

Compared with the Demoshop theme in December 2026, kit version 5.0.1:

| | The kit | Our shop |
|---|---|---|
| Components | 189, ready to use | The Button so far |
| Main color | Blue | Orange in code. [Not decided yet](/status#not-decided-yet) |
| Font | Inter | Poppins |
| Base size | 14 px | 16 px |
| Names of colors and sizes | 2,885 | 85% of them exist in our theme too |
| Names of settings | A little different, such as `Severity` and `🔲 Outlined` | As the coder types them: `severity`, `variant` |

We also put one kit button into a copy of the shop file. The text and its place stayed. The button became blue and lower than ours, 35 px instead of 46.

## Three ways to use it

| Way | Good | Not so good |
|---|---|---|
| **A. Use the kit’s parts** | All components are there at once | They need our colors, font and sizes first. Our plugin cannot do that yet. A new kit version means doing it again |
| **B. Draw our own**, as with the Button | Looks like the shop, same names as the code | Work for every component, and we keep it up to date |
| **C. Both** | Draw our own only for what a screen needs, and look at the kit for which states and settings to draw | The kit’s parts themselves stay unused |

**Suggestion: C.** The cart needs only a few parts, so we find out what one costs before deciding for all of them. The designer and the coder decide this together, after the Button: [decision 2](/adr/002-own-button-from-the-theme).

## What the designer can do now

1. Open the kit and look at **Button**, **Input** and **Dialog**.
2. Write down what our shop needs and the kit does not have, or the other way round.
3. Say which way you prefer: A, B or C.

Please do not copy kit parts into the real shop file before this is decided. They would bring a second look and a second set of colors.
