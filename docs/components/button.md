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

From the Demoshop theme, 25 December 2026.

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

All sizes: Poppins (set on the page; the theme still says Open Sans), semibold (600), corners 6 px, space between icon and text 8 px, no shadow. Height follows from text and padding.

## Not done yet

- Info, success, warn and contrast can be built with the plugin, but are not in our Figma copy yet. Old buttons in those colors are skipped until then.
- Rounded buttons and buttons with only an icon.
- **For the coder:** text is hard to read. The minimum contrast is 4.5; today hover has 4.4, secondary 3.2, pressed 3.0 and outlined 2.6.
- **For the coder:** the large button has less space at the sides (18 px) than the normal one (20 px).

<style scoped>
.was { padding: 7px 14px; border-radius: 3px; background: #5260ff; color: #fff; font-weight: 600; font-size: 13px; text-transform: uppercase }
.now { padding: 9px 18px; border-radius: 6px; background: #f58220; color: #431407; font-weight: 600 }
</style>
