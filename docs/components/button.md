# Button

Starts an action. One filled button per area; the others are outlined or text.

<Bridge :before="['Variant: Primary-base', 'Size: Medium', 'Icon: True', 'Icon side: Left']" :after="['severity: primary', 'variant: filled', 'size: normal', 'icon: true', 'iconPos: left']" code='<p-button label="Save"> + icon'>
  <template #before><span class="was">Save</span></template>
  <template #after><span class="now">Save</span></template>
</Bridge>

In code you leave out `primary`, `filled`, `normal` and `left`. `filled` and `normal` are only our names in Figma for “nothing set”; PrimeNG has no such values.

The icon goes inside the button:

```html
<p-button label="Save">
  <ec-ui-lucide-icon [icon]="Save" size="sm" aria-hidden="true" />
</p-button>
```

## Settings

| MDB in Figma | PrimeNG |
|---|---|
| Primary, Secondary, Success, Info, Danger | `severity` with the same name |
| Warning | `severity="warn"` |
| Light | `severity="secondary"` |
| Dark | `severity="contrast"` |
| Outline | `variant="outlined"` |
| Link | `variant="text"` |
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

| Size | Text | Padding left/right | Padding top/bottom |
|---|---|---|---|
| Small | 14 px | 14 px | 10 px |
| Normal | 16 px | 20 px | 10 px |
| Large | 18 px | 18 px | 14 px |

All sizes: Poppins (set on the page; the theme still says Open Sans), semibold (600), corners 6 px, space between icon and text 8 px, no shadow. Height follows from text and padding.

## Not done yet

- **The Button in our Figma copy is still orange.** The plugin gets the blue values next.
- Info, success, warn and contrast can be built with the plugin, but are not in our Figma copy yet. Old buttons in those colors are skipped until then.
- Rounded buttons and buttons with only an icon.
- **For the designer:** some Figma colors are still a little hard to read. The minimum contrast is 4.5:

| Text | Contrast |
|---|---|
| White on the green button | 3.4 |
| White on the red button | 4.0 |
| Blue outlined and text button, hover | 4.1 |
| Blue outlined and text button, pressed | 3.7 |
| Outlined and text button in warning | 3.2 |
| Outlined and text button in info | 4.0 |

- **For the designer:** the filled warning and info buttons have dark text in the shop, because white has only about 2. Is that fine?
- **For the coder:** the large button has less space at the sides (18 px) than the normal one (20 px).

<style scoped>
.was { padding: 7px 14px; border-radius: 3px; background: #5260ff; color: #fff; font-weight: 600; font-size: 13px; text-transform: uppercase }
.now { padding: 9px 18px; border-radius: 6px; background: #5260ff; color: #fff; font-weight: 600 }
</style>
