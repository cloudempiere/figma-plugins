# Shop design guideline (draft)

<!-- Made by scripts/make-guideline.mjs from docs/public/guideline-live.html. Change that page, not this file. -->
The rules of the [guideline](./) as a list.

- Rules and token names are shared by all shops. Each app's theme sets its own values.
- Values: `libs/shared/ui/theme/src/primeng-preset.ts` in the Nx repo. Never copy a value into a template.
- Only `agreed` rules may block a change, and none is agreed yet. All others give a comment at most. `in theme` means the code already works this way.
- A review finding names the rule, for example "breaks COLOR-2".

| App | Theme | text-base | Dark mode |
|---|---|---|---|
| Demoshop | `DemoShopPreset` | 16 px | yes |
| AquaSeed | `AquaSeedPreset` | 14 px | no |
| TripsyShop | `TripsyShopPreset` | 16 px | yes |

| ID | Rule | In code | Status |
|---|---|---|---|
| COLOR-1 | The main color is always “primary”. Each app’s theme sets it | bg-primary, --p-primary-color | in theme |
| COLOR-2 | Use theme names only. No Tailwind colors, no typed-in values | Don’t: text-red-500, bg-[#F8F3E9]. Do: text-danger, text-success. In Demoshop and TripsyShop these still need to be connected to the theme | suggested |
| COLOR-3 | Text contrast at least 4.5; large text and icons at least 3 | Fix in the theme, not in a template | suggested |
| COLOR-4 | Red is only for errors and deleting | severity="danger" | suggested |
| COLOR-5 | Every view works in light and dark, if the app has dark mode | .app-dark; bg-surface-0, text-color | in theme |
| TEXT-1 | The font comes from the app. Never set it in a component | Theme and styles.css of the app | suggested |
| TEXT-2 | Sizes by class. text-xs is the smallest | No text-[10px] or text-[11px] | suggested |
| TEXT-3 | Which heading size is used where | text-xl to text-4xl | **open** |
| SPACE-1 | Spacing steps 1, 2, 3, 4, 6, 8 and 12 | p-4, gap-6; no p-[13px] | suggested |
| SPACE-2 | Buttons, fields and messages have medium corners | --p-border-radius-md | in theme |
| SPACE-3 | Large boxes and dialogs have 12 px corners, see question BOX-2. Images are open | rounded-lg. In these shops it is 12 px, and rounded-xl is 16 px | **open** |
| SPACE-4 | Page width comes from the theme | Demoshop: --p-layout-container-max-width | **open** |
| COMP-1 | Use the PrimeNG part if there is one. No new MDB | p-button, p-select, p-message | suggested |
| COMP-2 | Icons are Lucide | @clde/shared/ui/lucide-icon | in theme |
| COMP-3 | Style PrimeNG with tokens first, then Tailwind classes. No custom CSS on it | Theme, then the pt option | suggested |
| BUTTON-1 | One filled button per area | variant="outlined" or "text" for the others | suggested |
| BUTTON-2 | Three button sizes | size="small", none, size="large" | in theme |
| FORM-1 | Where the label, help and error text go | p-floatlabel is common today | **open** |
| CARD-1 | Product card: order of image, name, price, stock and button |  | **open** |
| STATE-1 | Lists and forms have a loading, empty and error state | p-skeleton, p-message | suggested |
| STATE-2 | Error messages follow the error guide | ERROR_HANDLING_UX_GUIDE.md | in theme |
| FOCUS-1 | Keyboard focus is always visible | --p-focus-ring-color | suggested |
| TOUCH-1 | Touch targets at least 44 px on a phone | Check small buttons | suggested |
| MOBILE-1 | What changes on phone, tablet and desktop | sm, md, lg, xl | **open** |
| SHOP-1 | An app changes token values, font and logo. Names, components and rules stay | One theme per app in primeng-preset.ts | suggested |

## Questions for the designer

Not rules yet. Do not report them in a review.

| ID | Question | Today | Suggested |
|---|---|---|---|
| BOX-1 | How should a box stand out from the page? | Product cards have a line, the order summary only a shadow, and 10 account boxes have both. | Line only. Shadow is for things that float |
| BOX-2 | Should all large boxes have the same corners? | Product cards, order summary and dialogs 12 px, header panels 8 px, brand cards 16 px. | 12 px for all |
| LINE-1 | Should all dividing lines use the same grey? | Three greys: 51 uses of the normal one, 16 lighter, 11 darker. | One grey. Darker only for form fields |
| PAD-1 | How much space between the edge of a box and its content? | Product cards 16 px, checkout steps 16 to 18, dialogs 20, order summary 24. | 16 px in small boxes, 24 px in large ones |
| WEIGHT-1 | How bold is the title of a box? | Checkout and order summary titles are medium, filter and dialog titles semibold. | Semibold everywhere |
| LINE-2 | May a dividing line be thicker? | Almost all are 1 px. Eight are 2 px, in the search panel, small cart and cart list. | Always 1 px |
| LINE-3 | How does a selected choice stand out, such as delivery or payment? | Delivery and payment have a 2 px line in the main color, sales unit tiles 1 px. | 2 px line in the main color |
| LINE-4 | Must lines be easy to see in every shop? | TripsyShop uses #F3F5F9, which is almost invisible on white. | Yes, make them darker in TripsyShop |
| BOX-3 | Should small parts share the same corners? | Buttons, fields and messages 6 px, cart icon buttons 4 px, the cart notice 8 px. | 6 px for all |
| BOX-4 | Should each checkout step have its own box? | Steps are divided by a line. The order summary next to them has a box. | Yes, one box for each step |
| SHADOW-1 | What happens when the mouse is over a box you can click? | Product cards get a shadow. Brand and document cards also move up 2 px. | Soft shadow, no movement |
| SHADOW-2 | How many shadow strengths for things that float? | At least three: header panels, small popups, and search results with dialogs. | Two: dropdowns and dialogs |
| SHADOW-3 | Should the page header always have a shadow? | Yes, the same at the top of the page and after scrolling. | Only after scrolling |
| PAD-2 | Should large boxes have less space inside on a phone? | One box goes from 16 to 24 px on wider screens. The order summary is always 24. | Yes: 16 px on a phone, 24 px from tablet up |
| PAD-3 | How much space between boxes, and between page sections? | Checkout boxes are 16 px apart. Order detail uses 16 and 48 px. | 16 px between boxes, 48 px between sections |
| PAD-4 | Should AquaSeed stay more compact than the other shops? | Its spacing is about 12% smaller, because it follows the smaller text. | Yes, on purpose |
| WEIGHT-2 | How bold are prices and totals? | Medium on product cards and in the cart, semibold on the product page, one total bold. | Semibold for main price and final total |
| WEIGHT-3 | The TripsyShop font has no semibold. What should we use? | The theme asks for semibold on buttons. Browsers then usually show bold. | Medium for titles, bold for buttons |
