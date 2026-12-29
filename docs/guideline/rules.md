# Shop design guideline

<!-- Made by scripts/make-guideline.mjs from docs/public/guideline-live.html. Change that page, not this file. -->
The [guideline](./) as text: first each component with its real names, then the rules for every component.

- Token names are shared by all shops. Each app's theme sets its own values, in `libs/shared/ui/theme/src/primeng-preset.ts` of the Nx repo. Never copy a value into a template.
- Only what is agreed may block a change. The shop does not follow it everywhere yet, so it counts for new and changed views. All else gives a comment at most.
- **Figma is the master.** Where the designer's answer and Figma differ, the value in Figma counts.
- "Check Figma first" means nobody has read that value in Figma yet. Do not change the shop before that. **Decide** means an open question.
- The values in Figma and in the shop are those of Demoshop, read on 27 December 2026. The lines from the designer's later answers were updated on 29 December 2026.
- A review finding names the component and the detail, for example "Product card, main price: semibold".

| App | Theme | text-base | Dark mode |
|---|---|---|---|
| Demoshop | `DemoShopPreset` | 16 px | yes |
| AquaSeed | `AquaSeedPreset` | 14 px | no |
| TripsyShop | `TripsyShopPreset` | 16 px | yes |

## Components

### Order summary

- Figma: Order summary card / B2C
- Code: `ec-ui-checkout-sales-summary`
- File: `libs/ecommerce/checkout/ui/src/lib/components/checkout-sales-summary`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Edge | Shadow 0 6 12, black 7%. No line | Shadow only, no line | The same | Fits |
| Corners | 8 px | One size per shop for all large boxes | 8 px | Fits |
| Space inside | 24 px, also on the one phone screen we checked | 24 px, and 16 px on a phone | 24 px everywhere | Fits |
| Title | Not read | Semibold | Medium | Check Figma first: Expected: font-semibold |
| Final total | Not read | Semibold | Medium | Check Figma first: Expected: font-semibold |
| Dividing lines | Not read | 1 px | 1 px | Check Figma first |

### Delivery and payment choice

- Figma: Selection card /card
- Code: `ec-ui-checkout-delivery-options, ec-ui-tender-type-selector`
- File: `libs/ecommerce/checkout/ui/src/lib/components`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Selected | 2 px, main blue | 2 px line in the main color | 2 px, main color | Fits |
| Not selected | 2 px, grey | No answer yet | 2 px, grey | Fits |
| Corners | 8 px | No answer yet | 8 px | Fits |
| Space inside | 16 px | 16 px | 16 px | Fits |
| Space between the cards | 8 px | No answer yet | 8 px for delivery | Fits |

### Checkout steps

- Figma: Form / checkout
- Code: `checkout.page.html`
- File: `libs/ecommerce/checkout/feature/src/lib/pages/checkout-page`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Boxes | One white form, 550 px wide | Each step has its own box | Steps are divided by a line | Check Figma first: The parts inside the form |
| Space inside | Not read | 24 px, and 16 px on a phone | 16 to 18 px | Check Figma first: Expected: p-4 md:p-6 |
| Space between boxes | About 20 px, measured on a picture | 16 px | 16 px | Check Figma first: The exact space |
| Titles | Not read | Semibold | Medium | Check Figma first: Expected: font-semibold |

### Product card

- Figma: Product card for catalog
- Code: `ec-ui-product-card`
- File: `libs/ecommerce/catalog/ui/src/lib/components/product-card`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Edge | No line and no shadow | Shadow only, no line | The same in the grid. In the list a light 1 px line | Fits |
| Mouse over | The style “Card shadow” | A shadow, and it moves up 2 px | The same | Fits |
| Corners | 0 on the card. The image has about 2 px, measured on a picture | 8 px, like the other large boxes | 8 px | Fits: Figma still has to change to 8 px |
| Space inside | 8 px | 16 px | 8 px | Fits |
| Main price | 16 px, medium. The old price stands next to it, 16 px, regular | Semibold | The same | Fits |
| Behind the cards in dark mode | Not read | The same color as the page, no grey area | The same | Fits |
| The card itself in dark mode | Figma has no dark mode | A little lighter than the page | The same in Demoshop | Fits |
| Order | Image, code, name, price, stock, quantity, total, button | No answer yet | The same | Fits |
| Height | Not read | No answer yet | All cards in a row are equally high, with or without a discount | Fits: Asked for by the shop |
| On the button | Only a cart icon | It depends on the template, not decided yet | The text “Add to cart” | **Decide**: Suggestion: text on a desktop, icon on a phone |

### Cart list and small cart

- Figma: not matched yet
- Code: `ec-ui-cart-items-panel, ec-ui-mini-cart`
- File: `libs/ecommerce/cart/ui/src/lib/components`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Dividing lines | 2 px, light grey, measured on a picture | 1 px | 2 px, light grey | Fits |
| Prices | Not read | Semibold | Medium | Check Figma first: Expected: font-semibold |
| Corners of the notice | Not read | 6 px | 8 px | Check Figma first: Expected: --p-border-radius-md |
| Corners of the icon buttons | Not read | 6 px | 4 px | Check Figma first: Expected: --p-border-radius-md |
| Button text | Capitals in the old MDB buttons | No forced capitals | No forced capitals | Fits |
| Notice about the order conditions | Not read | amber-50, and green-50 when they are met | The same | Fits |

### Search panel

- Figma: not matched yet
- Code: `ec-ft-catalog-search-bar`
- File: `libs/ecommerce/feature/src/lib/components/catalog-search-bar`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Dividing lines | Not read | 1 px | 2 px | Check Figma first: Expected: border-b, border-t |
| “Show all” | Capitals, says a note in the code | No forced capitals | No forced capitals | Fits |
| Shadow | Not read | The same as dialogs or dropdowns | Its own shadow | Check Figma first: Expected: Use one of the two |

### Page header and menu

- Figma: not matched yet
- Code: `ec-ft-ecommerce-header, ec-ft-navbar, sl-ft-megamenu-host`
- File: `libs/ecommerce/feature/src/lib/components, libs/shared/feature-navigation`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Shadow of the header | Not read | Only after scrolling | Always | Check Figma first |
| Shadow of the menu panels | Not read | The same as dropdowns | Its own shadow | Check Figma first: Expected: Use the dropdown shadow |

### Dropdowns and dialogs

- Figma: not matched yet
- Code: `PrimeNG: p-select, p-popover, p-dialog`
- File: `libs/shared/ui/theme/src/primeng-preset.ts`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Shadow | About 20 shadow styles, not compared | Two strengths: one for dropdowns, one for dialogs | At least three | Check Figma first: Which ones Figma uses here |
| Space inside a dialog | Not read | 24 px, and 16 px on a phone | 20 px | Check Figma first: Expected: In the theme |
| Title of a dialog | Not read | Semibold | Semibold | Check Figma first |

### Brand and document cards

- Figma: not matched yet
- Code: `sl-ui-logo-card, sl-ui-document-gallery`
- File: `libs/shared/ui/logo-card, libs/shared/ui/document-gallery`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Mouse over | Not read | A stronger shadow, and it moves up 2 px | The same | Check Figma first |
| Corners | Not read | One size per shop for all large boxes | 16 px for brands, 12 px for documents | Check Figma first: Expected: --p-card-border-radius |

### Account boxes

- Figma: not matched yet
- Code: `.tw-card`
- File: `libs/shared/ui/theme/src/utilities.css`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Edge | Not read | Shadow only, no line | A line, and 10 boxes also have a shadow | Check Figma first: Expected: Remove the line in .tw-card |
| Space between boxes, order detail | Not read | 16 px, and 48 px between sections | 16 and 48 px | Check Figma first |

### Sales unit tiles

- Figma: not matched yet
- Code: `ec-ui-su-tiles`
- File: `libs/ecommerce/catalog/ui-deferred/src/lib/components/sales-unit/templates`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Selected | Not read | 2 px line in the main color | 1 px | Check Figma first: Expected: border-2 border-primary |

### Product page

- Figma: not matched yet
- Code: `ec-ui-product-detail`
- File: `libs/ecommerce/catalog/ui-deferred/src/lib/components/product-detail`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Main price | Not read | Semibold | Semibold | Check Figma first |

### Product filter

- Figma: not matched yet
- Code: `ec-ft-filter-modal, product-filter, filter-list-horizontal`
- File: `libs/ecommerce/catalog`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Button text | Not read | Semibold, no forced capitals | Semibold, no forced capitals | Check Figma first |

### Buttons, fields and messages

- Figma: Button
- Code: `PrimeNG: p-button, pInputText, p-message`
- File: `libs/shared/ui/theme/src/primeng-preset.ts`

| Detail | In Figma | Designer's answer | In the shop | Next |
|---|---|---|---|---|
| Corners | Not compared | 6 px | 6 px | Check Figma first |
| Button, small | 8 px at the sides, 4 px above and below, text 12 px | PrimeNG’s default | The same in Demoshop | Fits |
| Button, normal (Medium in Figma) | 10 px at the sides, 6 px above and below, text 14 px | PrimeNG’s default | The same in Demoshop | Fits |
| Button, large | 12 px at the sides, 8 px above and below, text 16 px | PrimeNG’s default | The same in Demoshop | Fits |
| Field, height | 45 px, not final yet, as high as the main button of the form | PrimeNG’s large field | 43 px in Demoshop, as high as the main button | Fits: Figma still has to unify its fields |
| Field, space inside | 12 px at the sides, text 16 px, not final yet | PrimeNG’s paddings, not changed | The same in Demoshop | Fits: The same as PrimeNG’s large field |
| Button text | No forced capitals in the new Button. On the pages it is set by hand to “As typed” | First letter only | First letter only | Fits: Type the text with only the first letter big |

## Rules for every component

| About | Rule | In code | Status |
|---|---|---|---|
| Figma is the master | If Figma shows another value than a rule here, Figma counts. If Figma shows nothing, the rule counts | The value goes into the theme of the app, not into a template | agreed |
| Corners of large boxes | Each shop picks one size for all its large boxes | --p-card-border-radius | agreed |
| Corners of small parts | Buttons, fields, messages and other small parts have 6 px | --p-border-radius-md. Not rounded-md, which is 8 px | agreed |
| Edge of a box | A box stands out by a shadow only, without a line | No border on the box | agreed |
| Mouse over a box | A box you can click gets a shadow and moves up 2 px | hover:-translate-y-0.5 | agreed |
| Shadows of floating parts | Two strengths: dropdowns and dialogs |  | agreed |
| Space inside a box | 16 px in small boxes, 24 px in large ones. Large boxes have 16 px on a phone, except where Figma shows 24, as in the order summary | p-4, and p-4 md:p-6 | agreed |
| Space between boxes | 16 px between boxes, 48 px between page sections | gap-4 and gap-12 | agreed |
| Dividing lines | 1 px, except where Figma shows 2, as in the cart list. Each shop decides its grey, and the line must be easy to see | border-b, --p-content-border-color in the theme | agreed |
| Selected choice | A 2 px line in the main color | border-2 border-primary | agreed |
| Titles and prices | The title of a box, the main price and the final total are semibold | font-semibold | agreed |
| AquaSeed is more compact | All its spacing is about 12% smaller, on purpose | The same classes: p-4 is 14 px there, p-6 is 21 px | agreed |
| TripsyShop: font weights | Titles are medium and buttons bold, because its font has no semibold |  | agreed |
| TripsyShop: darker lines | Its lines are almost invisible today (#F3F5F9) | --p-content-border-color in its theme | agreed |
| Capital letters | Only the first letter is a capital, in buttons, links, titles, labels and messages: “Add to cart”. Names and short forms stay as they are: PrimeNG, VAT, PDF | For buttons, base.css of the theme already says so | agreed |
| No forced capitals | The text itself is written correctly in the translation files | No uppercase, no capitalize. Promo banners are the exception | agreed |
| Capitals in small captions and promo banners | Small captions: no forced capitals. Promo banners may keep them | Captions: e-wallet balance, stock by source, price checks, order confirmation. Banners: promo-banner, promo-grid, promo-slide | agreed |
| Main color | Always “primary”. Each app’s theme sets it | bg-primary, --p-primary-color | in theme |
| Color names | Use theme names only. No Tailwind colors, no typed-in values | Don’t: text-red-500, bg-[#F8F3E9]. Do: text-danger, text-success | suggested |
| Error, success and warning texts | Demoshop: shade 700 of red, green and amber. In dark mode a lighter shade, 400. The other shops keep their own shades | text-danger, text-success, text-warning. The shades are in styles.css of the app | agreed |
| Text contrast | At least 4.5; large text and icons at least 3 | Fix in the theme, not in a template | suggested |
| Red | Only for errors and deleting | severity="danger" | suggested |
| Dark mode | Every view works in light and dark, if the app has dark mode | .app-dark; bg-surface-0, text-color | in theme |
| Boxes in dark mode | A little lighter than the page, because a shadow is hard to see there | shop-box, or box-background. Demoshop sets --p-box-background | agreed |
| Font | Comes from the app. Never set it in a component | Theme and styles.css of the app | suggested |
| Text sizes | By class. text-xs is the smallest, 12 px in Demoshop. Only the number on the cart icon is 10 px | No text-[10px] or text-[11px] | agreed |
| Heading sizes | h1 to h6: 36, 30, 24, 20, 18 and 16 px in Demoshop. On a phone h1 to h3 are 30, 24 and 20 px | Set by app-theme.css. PrimeNG has no heading sizes of its own | agreed |
| Spacing steps | 1, 2, 3, 4, 6, 8 and 12 | p-4, gap-6; no p-[13px] | suggested |
| Corners of images | 6 px. An image that fills the top of a card follows the corners of the card | --p-border-radius-md | agreed |
| Page width | Comes from the theme | Demoshop: --p-layout-container-max-width | **open** |
| PrimeNG first | Use the PrimeNG part if there is one. No new MDB | p-button, p-select, p-message | suggested |
| Styling PrimeNG | Tokens first, then Tailwind classes. No custom CSS on it | Theme, then the pt option | suggested |
| Icons | Lucide | @clde/shared/ui/lucide-icon | in theme |
| Filled buttons | One per area | variant="outlined" or "text" for the others | suggested |
| Button sizes | Three, with PrimeNG’s default sizes. New buttons get no padding of their own. The same on a phone | size="small", none, size="large" | agreed |
| Field sizes | A field and the main button of its form are equally high. Forms use the size of PrimeNG’s large field (43 px, text 16 px), next to a large button. Search and the cart use PrimeNG’s normal size (35 px, text 14 px), next to a normal button. Fields get no padding of their own. If larger paddings are needed later, they change in the theme for all fields at once | Set in the Demoshop theme: pInputText is the 43 px field, pSize="small" the 35 px one. Main button of a login form: form-submit | agreed |
| Loading in a button | A spinner turns in the text color of the button, for at least one full turn. The button keeps its size | ec-ui-lucide-icon--spinning, 0.5 s | agreed |
| Red and green buttons | Shade 500, as PrimeNG does. White text on them has a contrast of 4.0 and 3.4. This is a known exception from the rule for text | severity="danger", severity="success" | agreed |
| Plain buttons | “Plain” exists for text and outlined buttons, not for filled ones | [plain]="true", not a severity | in theme |
| Form layout | The label moves onto the border of the field. Help and error text stand below the field | p-floatlabel variant="on" | agreed |
| Loading, empty and error | Lists and forms have all three | p-skeleton, p-message | suggested |
| Error messages | Follow the error guide | ERROR_HANDLING_UX_GUIDE.md | in theme |
| Keyboard focus | Always visible | --p-focus-ring-color | suggested |
| Touch targets | At least 44 px on a phone. Buttons keep PrimeNG’s size |  | suggested |
| Phone, tablet and desktop | What changes on each | sm, md, lg, xl | **open** |
| What an app may change | Token values, font and logo. Names, components and rules stay | One theme per app in primeng-preset.ts | suggested |
