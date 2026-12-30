# Button

Starts an action. One filled button per area; the others are outlined or text.

<Bridge :before="['Variant: Primary-base', 'Size: Medium', 'Icon: True', 'Icon side: Left']" :after="['Severity: Primary', 'Size: Medium', 'Icon: True', 'Icon-side: Left']" code='<p-button label="Save"> + icon'>
  <template #before><span class="was">Save</span></template>
  <template #after><span class="now">Save</span></template>
</Bridge>

In code you leave out Primary, Medium and Left: they are what PrimeNG does when nothing is set.

The icon goes inside the button:

```html
<p-button label="Save">
  <ec-ui-lucide-icon [icon]="Save" size="sm" aria-hidden="true" />
</p-button>
```

## Settings

The Button in Figma, on the page “Primeng Components”, has almost the same settings as PrimeNG:

| Button in Figma | PrimeNG |
|---|---|
| Severity: Primary | Nothing, it is the default |
| Severity: Secondary, Danger | `severity="secondary"`, `severity="danger"` |
| Outlined: True | `variant="outlined"` |
| Text: True | `variant="text"` |
| Link: True | `variant="link"` |
| Rounded: True | `[rounded]="true"` |
| Size: Small, Large | `size="small"`, `size="large"` |
| Size: Medium | Nothing, it is the default |
| Icon-side: Right | `iconPos="right"` |
| Icon-only: True | An icon without `label`. Give it an `ariaLabel` |
| Severity: Plain | `[plain]="true"`, only with `variant="text"` or `variant="outlined"` |
| Disabled: True | `[disabled]="true"` |
| State: Idle, Hover, Active | Not a setting in code. The browser shows them |

“Text” is there twice in Figma: once True or False for the look, once for the words on the button (`label`).

### Old MDB buttons

For the ones that may still be left on a page:

| MDB in Figma | PrimeNG |
|---|---|
| Primary, Secondary, Success, Info, Danger | `severity` with the same name |
| Warning | `severity="warn"` |
| Light | `severity="secondary"` |
| Dark | `severity="contrast"` |
| Outline | `variant="outlined"` |
| Link | `variant="text"` |
| Primary solid (light blue, despite its name) | `variant="text"` |
| Size Small, Large | `size="small"`, `size="large"` |
| State Disabled | `disabled` |
| State Hover, Active, Focused | Not a setting in code. The browser shows them |
| Icon side | `iconPos` |

## Values

From the Demoshop theme, 27 December 2026: the colors of the Figma file.

| Kind | Normal | Hover | Pressed | Text |
|---|---|---|---|---|
| Primary | `#5260ff` | `#424dcc` | `#313a99` | `#ffffff` |
| Secondary | `#f1f2f4` | `#e4e6e9` | `#d6d9de` | `#404650`, pressed `#3e3e3e` |
| Outlined | no fill, border `#a9b0ff` | fill `#eef0ff` | fill `#e0e2fc` | `#5260ff` |

In Figma, read on 28 December 2026 from the blue filled button:

| Size | Text | Padding left/right | Padding top/bottom | Height |
|---|---|---|---|---|
| Small | 12 px | 8 px | 4 px | 26 px |
| Medium | 14 px | 10 px | 6 px | 33 px |
| Large | 16 px | 12 px | 8 px | 40 px |

These are PrimeNG’s own default sizes, and Demoshop uses the same ones. New buttons get no padding of their own. In the shop a button is 2 px higher, because the border comes on top. AquaSeed and TripsyShop keep their own sizes.

All sizes: Poppins (set on the page; the theme still says Open Sans), semibold (600), corners 6 px, space between icon and text 8 px, no shadow. In the shop, height follows from text and padding.

## Where we are

The designer built the new Button in Figma. We looked at it on 28 December 2026, while the work was still going on.

| Checked | Result |
|---|---|
| Main Button: blue, filled and text | Colors, spacing and text size use PrimeNG variables |
| “Register” on Checkout, “INVOICE” on Orders | Use the new Button, but keep an old text color and “Title case” |
| All other pages | Not checked yet |

## Open questions

- **For the designer:** are the darkest shades (950) of green, light blue (sky) and yellow (orange) final? In Figma they are `#052E16`, `#082F49` and `#431407`, which look like Tailwind’s defaults. The shop still uses its own values there. Shades 50 to 900 are the same in Figma and in the shop.

## Answered on 29 December 2026

| Question | Answer |
|---|---|
| “Register” on Checkout has State “Active” | It should be “Idle” |
| Height on a phone | PrimeNG’s default, the same as on a desktop |
| Paddings | PrimeNG’s defaults, without our own values. Figma is set up the same way |
| The large button that is rounded and outlined looks bigger | PrimeNG’s default padding counts here too |
| “INVOICE” has Severity “Plain” | PrimeNG has “Plain”. In code it is not a severity but a setting of its own, `[plain]="true"`, for text and outlined buttons |
| White text on red and green is a little hard to read | Red and green stay at shade 500, as PrimeNG does. The contrast is 4.0 on red and 3.4 on green, below the usual 4.5. We accept that |
| The red colors | The red palette in Figma is ready, and Demoshop uses the same shades |
| “Title case” on the buttons of the pages | Figma can only do “As typed”, set by hand on each button. So type the text with only the first letter big. The shop already shows it as it is written |
| “reorder”, “pay” and “checkout” started with a small letter | Fixed in Figma |
| Dark text on the filled warning and info buttons | Yes |
| Outlined and text buttons that are a little hard to read | Darker shades are possible. Blue uses the shades of the Button in Figma. Red uses shade 600, in Figma and in the shop |

## Answered on 30 December 2026

| Question | Answer |
|---|---|
| Outlined and text buttons in green, light blue and yellow | The text uses green 600, light blue (sky) 700 and yellow (orange) 600, in Figma and in the shop |
| Text or a cart icon on the product card | Only a cart icon. On the product page the button shows the icon and the text “Add to cart”. “Select variant” keeps its text, because it does not put anything into the cart |

<style scoped>
.was { padding: 7px 14px; border-radius: 3px; background: #5260ff; color: #fff; font-weight: 600; font-size: 13px; text-transform: uppercase }
.now { padding: 9px 18px; border-radius: 6px; background: #5260ff; color: #fff; font-weight: 600 }
</style>
