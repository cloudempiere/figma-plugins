# Shop design guideline

<!-- Made by scripts/make-guideline.mjs from docs/public/guideline-live.html. Change that page, not this file. -->
The rules of the [guideline](./) as a list.

- Rules and token names are shared by all shops. Each app's theme sets its own values.
- Values: `libs/shared/ui/theme/src/primeng-preset.ts` in the Nx repo. Never copy a value into a template.
- Only `agreed` rules may block a change. The shop does not follow them everywhere yet, so they count for new and changed views. All others give a comment at most. `in theme` means the code already works this way.
- A review finding names the rule, for example "breaks COLOR-2".

| App | Theme | text-base | Dark mode |
|---|---|---|---|
| Demoshop | `DemoShopPreset` | 16 px | yes |
| AquaSeed | `AquaSeedPreset` | 14 px | no |
| TripsyShop | `TripsyShopPreset` | 16 px | yes |

| ID | Rule | In code | Status |
|---|---|---|---|
| BOX-1 | A box stands out from the page by a shadow only, without a line | No border on the box | agreed |
| BOX-2 | Each shop picks one corner size for all its large boxes | --p-card-border-radius | agreed |
| BOX-3 | Buttons, fields, messages and other small parts have 6 px corners | --p-border-radius-md. Not rounded-md, which is 8 px | agreed |
| BOX-4 | Each checkout step has its own box |  | agreed |
| LINE-1 | Each shop decides the grey of its dividing lines | --p-content-border-color in the theme | agreed |
| LINE-2 | A dividing line is always 1 px | border-b, not border-b-2 | agreed |
| LINE-3 | A selected choice, such as delivery or payment, has a 2 px line in the main color | border-2 border-primary | agreed |
| LINE-4 | Lines are easy to see in every shop. TripsyShop gets darker ones | --p-content-border-color in the TripsyShop theme | agreed |
| SHADOW-1 | With the mouse over it, a box you can click gets a shadow and moves up a little | hover:-translate-y-0.5, which is 2 px | agreed |
| SHADOW-2 | Things that float have two shadow strengths: dropdowns and dialogs |  | agreed |
| SHADOW-3 | The page header has a shadow only after scrolling |  | agreed |
| PAD-1 | The space between the edge of a box and its content is 16 px in small boxes and 24 px in large ones | p-4 and p-6 | agreed |
| PAD-2 | Large boxes have 16 px inside on a phone, and 24 px from tablet up | p-4 md:p-6 | agreed |
| PAD-3 | There are 16 px between boxes, and 48 px between page sections | gap-4 and gap-12 | agreed |
| PAD-4 | AquaSeed stays more compact than the other shops, on purpose | The same classes. p-4 is 14 px there, p-6 is 21 px | agreed |
| WEIGHT-1 | The title of a box is semibold. For TripsyShop see WEIGHT-3 | font-semibold | agreed |
| WEIGHT-2 | The main price and the final total are semibold | font-semibold | agreed |
| WEIGHT-3 | In TripsyShop, titles are medium and buttons bold, because its font has no semibold |  | agreed |
| COLOR-1 | The main color is always “primary”. Each app’s theme sets it | bg-primary, --p-primary-color | in theme |
| COLOR-2 | Use theme names only. No Tailwind colors, no typed-in values | Don’t: text-red-500, bg-[#F8F3E9]. Do: text-danger, text-success. In Demoshop and TripsyShop these still need to be connected to the theme | suggested |
| COLOR-3 | Text contrast at least 4.5; large text and icons at least 3 | Fix in the theme, not in a template | suggested |
| COLOR-4 | Red is only for errors and deleting | severity="danger" | suggested |
| COLOR-5 | Every view works in light and dark, if the app has dark mode | .app-dark; bg-surface-0, text-color | in theme |
| TEXT-1 | The font comes from the app. Never set it in a component | Theme and styles.css of the app | suggested |
| TEXT-2 | Sizes by class. text-xs is the smallest | No text-[10px] or text-[11px] | suggested |
| TEXT-3 | Which heading size is used where | text-xl to text-4xl | **open** |
| SPACE-1 | Spacing steps 1, 2, 3, 4, 6, 8 and 12 | p-4, gap-6; no p-[13px] | suggested |
| SPACE-3 | Corners of images |  | **open** |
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

## Agreed, but not everywhere in the shop yet

| ID | In the shop on 26 December 2026 |
|---|---|
| BOX-1 | Product cards have a line, the order summary only a shadow, and 10 account boxes have both |
| BOX-2 | Product cards, order summary and dialogs 12 px, header panels 8 px, brand cards 16 px |
| BOX-3 | Buttons, fields and messages 6 px, cart icon buttons 4 px, the cart notice 8 px |
| BOX-4 | Steps are divided by a line |
| LINE-1 | Three greys: 51 uses of the normal one, 16 lighter, 11 darker |
| LINE-2 | Eight are 2 px, in the search panel, small cart and cart list |
| LINE-3 | Delivery and payment 2 px, sales unit tiles 1 px |
| LINE-4 | TripsyShop uses #F3F5F9, which is almost invisible on white |
| SHADOW-1 | Product cards get a shadow. Brand and document cards also move up 2 px |
| SHADOW-2 | At least three: header panels, small popups, and search results with dialogs |
| SHADOW-3 | Always the same shadow |
| PAD-1 | Product cards 16 px, checkout steps 16 to 18, dialogs 20, order summary 24 |
| PAD-2 | One box does this. The order summary is always 24 |
| PAD-3 | Checkout boxes are 16 px apart. Order detail uses 16 and 48 px |
| PAD-4 | Already so |
| WEIGHT-1 | Checkout and order summary titles are medium, filter and dialog titles semibold |
| WEIGHT-2 | Medium on product cards and in the cart, semibold on the product page, one total bold |
| WEIGHT-3 | The theme asks for semibold on buttons. Browsers then usually show bold |
