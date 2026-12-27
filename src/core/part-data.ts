// Made by scripts/make-parts.mjs from docs/figma/data/rows.json.
export interface Part {
  name: string;
  /** MDB name in the Nx mapping rules. Empty when the match is only a suggestion. */
  rule: string;
  use: string;
  /** Component found in the shop code, if any. */
  shop: string;
  warn?: string;
}
/** MDB component name in Figma, lower case, to its match. */
export const PARTS: Record<string, Part> = {
 "autocomplete": {
  "name": "Autocomplete",
  "rule": "mdb-autocomplete",
  "use": "p-autocomplete",
  "shop": "ec-ft-catalog-search"
 },
 "toggle buttons": {
  "name": "Toggle buttons",
  "rule": "",
  "use": "p-selectbutton",
  "shop": ""
 },
 "checkbox validation": {
  "name": "Checkbox validation",
  "rule": "mdb-checkbox",
  "use": "p-checkbox",
  "shop": "ec-ui-filter-checkbox, sl-ui-filter-checkbox-list"
 },
 "inline group checkboxes": {
  "name": "Inline group checkboxes",
  "rule": "mdb-checkbox",
  "use": "p-checkbox",
  "shop": "ec-ui-filter-checkbox, sl-ui-filter-checkbox-list"
 },
 "checkbox": {
  "name": "Checkbox",
  "rule": "mdb-checkbox",
  "use": "p-checkbox",
  "shop": "ec-ui-filter-checkbox, sl-ui-filter-checkbox-list"
 },
 "datepicker different buttons on hover": {
  "name": "Datepicker different buttons on hover",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datepicker select year and month": {
  "name": "Datepicker select year and month",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datepicker modal container": {
  "name": "Datepicker modal container",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datepicker input": {
  "name": "Datepicker input",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "inline datetimepicker main view": {
  "name": "Inline Datetimepicker main view",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "inline datetimepicker select year and month": {
  "name": "Inline DateTimepicker select year and month",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker timepicker different buttons on hover": {
  "name": "DateTimepicker Timepicker different buttons on hover",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker choose hour and minutes": {
  "name": "DateTimepicker choose hour and minutes",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker datepicker different buttons on hover": {
  "name": "DateTimepicker Datepicker different buttons on hover",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker select year and month": {
  "name": "DateTimepicker select year and month",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker modal container": {
  "name": "DateTimepicker modal container",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "datetimepicker input": {
  "name": "DateTimepicker Input",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "timepicker different buttons on hover": {
  "name": "Timepicker different buttons on hover",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "timepicker choose hour and minutes": {
  "name": "Timepicker choose hour and minutes",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "timpicker input": {
  "name": "Timpicker input",
  "rule": "mdb-datepicker, mdb-timepicker",
  "use": "p-datepicker",
  "shop": "sl-ui-field-date-editor"
 },
 "file validation": {
  "name": "File validation",
  "rule": "mdb-file-input",
  "use": "p-fileupload",
  "shop": "sl-ui-drag-and-drop-attachment"
 },
 "file": {
  "name": "File",
  "rule": "mdb-file-input",
  "use": "p-fileupload",
  "shop": "sl-ui-drag-and-drop-attachment"
 },
 "input validation": {
  "name": "Input validation",
  "rule": "mdb-form-control + mdbInput",
  "use": "p-floatlabel + pInputText",
  "shop": "sl-ui-field-string-editor"
 },
 "readonly input": {
  "name": "Readonly input",
  "rule": "mdb-form-control + mdbInput",
  "use": "p-floatlabel + pInputText",
  "shop": "sl-ui-field-string-editor"
 },
 "input": {
  "name": "Input",
  "rule": "mdb-form-control + mdbInput",
  "use": "p-floatlabel + pInputText",
  "shop": "sl-ui-field-string-editor"
 },
 "input group validation": {
  "name": "Input group validation",
  "rule": "mdb-input-group",
  "use": "p-inputgroup",
  "shop": ""
 },
 "input group": {
  "name": "Input group",
  "rule": "mdb-input-group",
  "use": "p-inputgroup",
  "shop": ""
 },
 "multi-range": {
  "name": "Multi-range",
  "rule": "mdb-range",
  "use": "p-slider",
  "shop": "sl-ui-filter-range-slider"
 },
 "range": {
  "name": "Range",
  "rule": "mdb-range",
  "use": "p-slider",
  "shop": "sl-ui-filter-range-slider"
 },
 "search input": {
  "name": "Search input",
  "rule": "",
  "use": "p-iconfield + pInputText",
  "shop": ""
 },
 "select": {
  "name": "Select",
  "rule": "mdb-select",
  "use": "p-select",
  "shop": "sl-ui-field-lookup-editor"
 },
 "switch": {
  "name": "Switch",
  "rule": "mdb-switch",
  "use": "p-toggleswitch",
  "shop": "sl-ui-field-yes-no-editor"
 },
 "inline group radio": {
  "name": "Inline group radio",
  "rule": "mdb-radio",
  "use": "p-radiobutton",
  "shop": ""
 },
 "radio validation": {
  "name": "Radio validation",
  "rule": "mdb-radio",
  "use": "p-radiobutton",
  "shop": ""
 },
 "radio": {
  "name": "Radio",
  "rule": "mdb-radio",
  "use": "p-radiobutton",
  "shop": ""
 },
 "code input": {
  "name": "Code input",
  "rule": "",
  "use": "p-inputotp",
  "shop": ""
 },
 "icon": {
  "name": "Icon",
  "rule": "Icon decision, ADR-224",
  "use": "Lucide icon",
  "shop": "ec-ui-lucide-icon"
 },
 "display": {
  "name": "Display",
  "rule": "",
  "use": "Text style",
  "shop": ""
 },
 "heading": {
  "name": "Heading",
  "rule": "",
  "use": "Text style",
  "shop": ""
 },
 "paragraph": {
  "name": "Paragraph",
  "rule": "",
  "use": "Text style",
  "shop": ""
 },
 "link": {
  "name": "Link",
  "rule": "",
  "use": "Text style + link color",
  "shop": ""
 },
 "_swatch base": {
  "name": "_Swatch base",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "design note": {
  "name": "Design note",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "_spacing": {
  "name": "_Spacing",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "spacer": {
  "name": "Spacer",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "container spacer": {
  "name": "Container spacer",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "_container": {
  "name": "_Container",
  "rule": "",
  "use": "Remove, use variables",
  "shop": ""
 },
 "accordion": {
  "name": "Accordion",
  "rule": "mdb-accordion",
  "use": "p-accordion",
  "shop": ""
 },
 "alert": {
  "name": "Alert",
  "rule": "mdb-alert",
  "use": "p-message",
  "shop": "sl-ui-alert"
 },
 "alternative badges": {
  "name": "Alternative badges",
  "rule": "",
  "use": "p-tag",
  "shop": "sl-ui-tag, ec-ui-order-status-tag"
 },
 "badge": {
  "name": "Badge",
  "rule": "mdb-badge",
  "use": "p-badge",
  "shop": ""
 },
 "social button": {
  "name": "Social button",
  "rule": "",
  "use": "p-button + brand icon",
  "shop": "sl-ui-brand-icon, sl-ui-share-buttons"
 },
 "button-floating": {
  "name": "Button-floating",
  "rule": "mdbBtn rounded",
  "use": "p-button, rounded",
  "shop": "sl-ui-scroll-to-top"
 },
 "button": {
  "name": "Button",
  "rule": "mdbBtn",
  "use": "p-button",
  "shop": "sl-ui-action-bar"
 },
 "button group vertical": {
  "name": "Button group vertical",
  "rule": "mdb-btn-group",
  "use": "p-buttongroup",
  "shop": ""
 },
 "button group": {
  "name": "Button group",
  "rule": "mdb-btn-group",
  "use": "p-buttongroup",
  "shop": ""
 },
 "toolbar": {
  "name": "Toolbar",
  "rule": "",
  "use": "p-toolbar",
  "shop": "ec-ft-toolbar"
 },
 "cards groups": {
  "name": "Cards groups",
  "rule": "mdb-card",
  "use": "p-card",
  "shop": "sl-ft-content-card-simple"
 },
 "cards styles": {
  "name": "Cards styles",
  "rule": "mdb-card",
  "use": "p-card",
  "shop": "sl-ft-content-card-simple"
 },
 "card": {
  "name": "Card",
  "rule": "mdb-card",
  "use": "p-card",
  "shop": "sl-ft-content-card-simple"
 },
 "chip basic": {
  "name": "Chip basic",
  "rule": "mdb-chip",
  "use": "p-chip",
  "shop": "sl-ui-label-pill-list"
 },
 "chip select": {
  "name": "Chip select",
  "rule": "mdb-chip",
  "use": "p-chip",
  "shop": "sl-ui-label-pill-list"
 },
 "chip outline": {
  "name": "Chip outline",
  "rule": "mdb-chip",
  "use": "p-chip",
  "shop": "sl-ui-label-pill-list"
 },
 "chips within input": {
  "name": "Chips within input",
  "rule": "",
  "use": "p-autocomplete, multiple",
  "shop": ""
 },
 "collapse basic": {
  "name": "Collapse basic",
  "rule": "mdbCollapse",
  "use": "p-panel, toggleable",
  "shop": "",
  "warn": "Two rules: p-panel in Nx, p-accordion in the shared guide"
 },
 "multi carousel": {
  "name": "Multi carousel",
  "rule": "mdb-carousel",
  "use": "p-carousel",
  "shop": "sl-ft-promo-carousel"
 },
 "carousel": {
  "name": "Carousel",
  "rule": "mdb-carousel",
  "use": "p-carousel",
  "shop": "sl-ft-promo-carousel"
 },
 "carousel arrow": {
  "name": "Carousel arrow",
  "rule": "mdb-carousel",
  "use": "p-carousel",
  "shop": "sl-ft-promo-carousel"
 },
 "dropdown": {
  "name": "Dropdown",
  "rule": "mdbDropdown",
  "use": "p-menu",
  "shop": "",
  "warn": "Two rules: p-menu for menus, p-select for form fields"
 },
 "lightbox": {
  "name": "Lightbox",
  "rule": "mdb-lightbox",
  "use": "p-galleria",
  "shop": "sl-ui-image-gallery"
 },
 "list group animated": {
  "name": "List group animated",
  "rule": "",
  "use": "sl-ui-list-row",
  "shop": "sl-ui-list-row"
 },
 "list group active item and hovered items contextual classes": {
  "name": "List group active item and hovered items contextual classes",
  "rule": "",
  "use": "sl-ui-list-row",
  "shop": "sl-ui-list-row"
 },
 "list group": {
  "name": "List group",
  "rule": "",
  "use": "sl-ui-list-row",
  "shop": "sl-ui-list-row"
 },
 "list group item/address": {
  "name": "List group item/Address",
  "rule": "",
  "use": "sl-ui-list-row",
  "shop": "sl-ui-list-row"
 },
 "modal large with login and register forms": {
  "name": "Modal large with login and register forms",
  "rule": "mdb-modal",
  "use": "p-dialog",
  "shop": "sl-ft-modal, sl-ui-confirm-modal"
 },
 "modal frame": {
  "name": "Modal frame",
  "rule": "mdb-modal",
  "use": "p-dialog",
  "shop": "sl-ft-modal, sl-ui-confirm-modal"
 },
 "modal side": {
  "name": "Modal side",
  "rule": "mdb-modal",
  "use": "p-dialog",
  "shop": "sl-ft-modal, sl-ui-confirm-modal"
 },
 "modal various types": {
  "name": "Modal various types",
  "rule": "mdb-modal",
  "use": "p-dialog",
  "shop": "sl-ft-modal, sl-ui-confirm-modal"
 },
 "placeholder button": {
  "name": "Placeholder button",
  "rule": "mdb-placeholder",
  "use": "p-skeleton",
  "shop": "sl-ui-skeleton-loader"
 },
 "placeholder": {
  "name": "Placeholder",
  "rule": "mdb-placeholder",
  "use": "p-skeleton",
  "shop": "sl-ui-skeleton-loader"
 },
 "placeholder card": {
  "name": "Placeholder card",
  "rule": "mdb-placeholder",
  "use": "p-skeleton",
  "shop": "sl-ui-skeleton-loader"
 },
 "popconfirm basic": {
  "name": "Popconfirm basic",
  "rule": "mdb-popconfirm",
  "use": "p-confirmpopup",
  "shop": ""
 },
 "popover": {
  "name": "Popover",
  "rule": "mdbPopover",
  "use": "p-popover",
  "shop": "sl-ui-disclosure-popover"
 },
 "progress bar predefined values": {
  "name": "Progress bar predefined values",
  "rule": "mdb-progress",
  "use": "p-progressbar",
  "shop": ""
 },
 "rating static": {
  "name": "Rating static",
  "rule": "mdb-rating",
  "use": "p-rating",
  "shop": ""
 },
 "rating animated": {
  "name": "Rating animated",
  "rule": "mdb-rating",
  "use": "p-rating",
  "shop": ""
 },
 "spinner basic animated": {
  "name": "Spinner basic animated",
  "rule": "mdb-spinner",
  "use": "p-progressspinner",
  "shop": "sl-ft-loading-screen"
 },
 "spinner basic": {
  "name": "Spinner basic",
  "rule": "mdb-spinner",
  "use": "p-progressspinner",
  "shop": "sl-ft-loading-screen"
 },
 "linear stepper with validation": {
  "name": "Linear stepper with validation",
  "rule": "mdb-stepper",
  "use": "p-stepper",
  "shop": "ec-ui-checkout-stepper"
 },
 "stepper with buttons": {
  "name": "Stepper with buttons",
  "rule": "mdb-stepper",
  "use": "p-stepper",
  "shop": "ec-ui-checkout-stepper"
 },
 "stepper basic": {
  "name": "Stepper basic",
  "rule": "mdb-stepper",
  "use": "p-stepper",
  "shop": "ec-ui-checkout-stepper"
 },
 "toast": {
  "name": "Toast",
  "rule": "mdb-toast",
  "use": "p-toast",
  "shop": "sl-ui-toast, sl-ft-toast-host"
 },
 "tooltip within button": {
  "name": "Tooltip within button",
  "rule": "mdbTooltip",
  "use": "pTooltip",
  "shop": ""
 },
 "tooltip within link": {
  "name": "Tooltip within link",
  "rule": "mdbTooltip",
  "use": "pTooltip",
  "shop": ""
 },
 "overlay": {
  "name": "Overlay",
  "rule": "",
  "use": "Part of p-dialog",
  "shop": ""
 },
 "breadcrumb in header": {
  "name": "Breadcrumb in header",
  "rule": "mdb-breadcrumb",
  "use": "p-breadcrumb",
  "shop": "sl-ui-breadcrumb"
 },
 "bradcrumb in navbar": {
  "name": "Bradcrumb in navbar",
  "rule": "mdb-breadcrumb",
  "use": "p-breadcrumb",
  "shop": "sl-ui-breadcrumb"
 },
 "breadcrumb": {
  "name": "Breadcrumb",
  "rule": "mdb-breadcrumb",
  "use": "p-breadcrumb",
  "shop": "sl-ui-breadcrumb"
 },
 "footer": {
  "name": "Footer",
  "rule": "",
  "use": "sl-ft-ecommerce-footer",
  "shop": "sl-ft-ecommerce-footer, sl-ft-simple-footer"
 },
 "header": {
  "name": "Header",
  "rule": "",
  "use": "sl-ft-page-hero",
  "shop": "sl-ft-page-hero"
 },
 "navbar": {
  "name": "Navbar",
  "rule": "mdb-navbar",
  "use": "p-menubar",
  "shop": "ec-ft-navbar, sl-ft-megamenu-host"
 },
 "pagination": {
  "name": "Pagination",
  "rule": "mdb-pagination",
  "use": "p-paginator",
  "shop": "sl-ft-pagination"
 },
 "pills": {
  "name": "Pills",
  "rule": "mdb-tabs, mdb-pills",
  "use": "p-tabs",
  "shop": "ec-ui-nested-tabs"
 },
 "tabs": {
  "name": "Tabs",
  "rule": "mdb-tabs, mdb-pills",
  "use": "p-tabs",
  "shop": "ec-ui-nested-tabs"
 },
 "scrollspy": {
  "name": "Scrollspy",
  "rule": "",
  "use": "No match, build only if used",
  "shop": ""
 },
 "mdb navigation": {
  "name": "MDB Navigation",
  "rule": "",
  "use": "Remove after check",
  "shop": ""
 },
 "label": {
  "name": "Label",
  "rule": "",
  "use": "Remove after check",
  "shop": ""
 },
 "sidenav-small-with-categories": {
  "name": "Sidenav-small-with-categories",
  "rule": "mdb-sidenav",
  "use": "p-drawer",
  "shop": ""
 },
 "sidenav-slim": {
  "name": "Sidenav-slim",
  "rule": "mdb-sidenav",
  "use": "p-drawer",
  "shop": ""
 },
 "sidenav-variations": {
  "name": "Sidenav-variations",
  "rule": "mdb-sidenav",
  "use": "p-drawer",
  "shop": ""
 },
 "sidenav-colors": {
  "name": "Sidenav-colors",
  "rule": "mdb-sidenav",
  "use": "p-drawer",
  "shop": ""
 },
 "datatable": {
  "name": "Datatable",
  "rule": "mdb-table, mdbDatatable",
  "use": "p-table",
  "shop": "sl-ui-list-table"
 },
 "table": {
  "name": "Table",
  "rule": "mdb-table, mdbDatatable",
  "use": "p-table",
  "shop": "sl-ui-list-table"
 },
 "bar chart data": {
  "name": "Bar chart data",
  "rule": "mdb-chart",
  "use": "p-chart",
  "shop": ""
 },
 "bar horizontal chart data": {
  "name": "Bar horizontal chart data",
  "rule": "mdb-chart",
  "use": "p-chart",
  "shop": ""
 },
 "chart": {
  "name": "Chart",
  "rule": "mdb-chart",
  "use": "p-chart",
  "shop": ""
 },
 "chart advanced": {
  "name": "Chart advanced",
  "rule": "mdb-chart",
  "use": "p-chart",
  "shop": ""
 }
};
