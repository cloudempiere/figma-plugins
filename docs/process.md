# The process

One component at a time, on a copy of the Figma file first. This way of working is a proposal until the designer agrees.

## For the designer: this is here to help you

The shop moved from MDB to PrimeNG, and the design has to follow. By hand that means changing every button on every screen. **The plugins do the repeated work of that move. How the design looks stays your decision.**

| You may wonder | The answer |
|---|---|
| Will it change my design without asking? | No. Token Bridge changes only what you ticked. File Audit changes nothing |
| Will I lose my texts? | No. Texts stay as they are. What cannot be replaced safely is skipped, and you see why |
| What if I do not like the result? | Go back to the version you saved before. We start on a copy, with one button |
| Is File Audit judging my work? | No. It is a to-do list for an old file that many changes went through |
| Do I have to learn code? | No. You see a few new names, explained in [Same thing, two words](/words) |
| We have the PrimeNG kit. Why not just use it? | It has the right names but another look. [What it is good for](/components/kit) is decided together with you |
| Can I say no? | Yes. This process is a proposal, and it starts only when you agree |

What you get: the same button everywhere, a change made in one place, and fewer questions from the coder.

It is not proven yet: replacing was only tried on single buttons in a copy. So **your first step is small:** replace one button in the copy and say what you think.

## The six steps

<Steps :steps="[
  { who: 'designer', title: 'Decide how it should look', text: 'Start with five questions about boxes, lines, corners, spacing and bold titles. Copy your answers and send them to the coder. Then say which rules you agree with, such as: red is only for errors and deleting.', link: './guideline/', linkText: 'Answer the first five questions' },
  { who: 'coder', title: 'Put the values in the shop theme', text: 'The theme is a file in the shop’s code with all its colors and sizes. Every shop has its own, with the same names.' },
  { who: 'plugin', title: 'Build the new component in Figma', text: 'In Token Bridge, tab Build. The plugin draws it once, with PrimeNG’s settings and the values of the theme. The old one stays for now.' },
  { who: 'plugin', title: 'Replace the old with the new', text: 'The plugin suggests and the designer ticks. First one, look at it, then the rest. What would lose a text or a setting is skipped, with the reason.' },
  { who: 'coder', title: 'Write the code from the settings', text: 'Select the component in Figma, read its settings, type the same words.' },
  { who: 'both', title: 'Check it together', text: 'The component is done when all six checks below pass and both say yes.' },
]" />

## It is a loop, not a line

Figma and the shop code (Nx) keep feeding each other. The six steps are one round.

```
        FIGMA                                       SHOP CODE (Nx)
  +------------------+    what it is for,     +------------------+
  | designer decides | -- how it looks -----> | coder sets the   |
  |                  |                        | value in theme   |
  |                  |                        |                  |
  | design shows the | <- names, settings, -- | theme holds the  |
  | shop's values    |    exact values        | value            |
  +------------------+    (Token Bridge)      +------------------+
            \                                      /
             +--- compare: the same? next one ----+
                  different? one more round
```

| Direction | What travels | How |
|---|---|---|
| Figma to code | What a color is for, how something should look, a new variant | The designer's answers and the finished component. The coder changes the theme |
| Code to Figma | Names, settings and exact values | A new version of Token Bridge with the new values, then **Update Button** or **Scan** |
| Both | What still differs | [Values that differ](/guideline/values) |

Three rules keep the loop from going in circles:

1. **A value lives in one place: the theme of the shop.** Figma shows it, and does not keep its own.
2. **One side changes at a time.** The other follows before the next change.
3. **A round ends when both are the same**, or when the difference is written down with who decides it.

For example, the outlined button: the designer says its text must be easy to read. The coder makes it darker in the theme and puts the new value in a new version of Token Bridge. The designer installs it and clicks Update Button, and Figma shows the new color. Both compare, and it is done.

## Six checks before a component is done

| Check | It passes when | Who |
|---|---|---|
| It has a match | The [list](/components/) names it in Figma, in PrimeNG and in our code | Coder |
| Its settings are real | PrimeNG knows every setting and value | Coder |
| Its values are linked | No loose color, spacing or corner in Figma | Designer, with Token Bridge |
| Its values match | Figma and the theme hold the same values | Coder |
| Everyone can use it | Text has a contrast of at least 4.5, icons 3. Hover, focus, disabled and error are drawn | Designer |
| It looks right | Figma and the running shop, side by side | Both |

A whole page has its own check: File Audit says when it is [ready to hand over](/plugins/file-audit/).

## When the design needs something new

Ask each other before drawing it.

- **PrimeNG has it**, such as a rounded button: the coder adds it to the plugin, and the designer clicks **Update Button** in the tab Build.
- **PrimeNG does not have it:** decide together whether it is worth building.

## When two components do the same

1. Different job? Keep both, with clear names.
2. Same job, small difference? Make them variants of one component (designer, in Figma).
3. Same job, no useful difference? Replace one with the other (Token Bridge, tab Duplicates), then move the old one to the archive.

## Who decides

| Question | Who | Written down in |
|---|---|---|
| What is this color for? | Designer | [Design guideline](/guideline/) |
| What is it called? | PrimeNG | [PrimeNG’s documentation](https://primeng.org) |
| What is the main color of a shop? | The owner of that shop | The theme of that shop |
| Any other exact color or size? | Designer and coder together | The theme of each shop |
| May this main component change? | Designer | The check screen of the plugin |

## How we keep the design safe

- Work on a copy, and save a named version before each step. That is also the way back.
- Add first, remove last. The new component is approved before the old one goes to the archive.
- The plugins delete nothing. An old component goes to the archive, and a person removes it when nobody uses it any more.
