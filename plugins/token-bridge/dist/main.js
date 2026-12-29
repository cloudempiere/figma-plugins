"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __knownSymbol = (name, symbol) => (symbol = Symbol[name]) ? symbol : /* @__PURE__ */ Symbol.for("Symbol." + name);
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __objRest = (source, exclude) => {
    var target = {};
    for (var prop in source)
      if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
        target[prop] = source[prop];
    if (source != null && __getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(source)) {
        if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
          target[prop] = source[prop];
      }
    return target;
  };
  var __await = function(promise, isYieldStar) {
    this[0] = promise;
    this[1] = isYieldStar;
  };
  var __yieldStar = (value) => {
    var obj = value[__knownSymbol("asyncIterator")], isAwait = false, method, it = {};
    if (obj == null) {
      obj = value[__knownSymbol("iterator")]();
      method = (k) => it[k] = (x) => obj[k](x);
    } else {
      obj = obj.call(value);
      method = (k) => it[k] = (v) => {
        if (isAwait) {
          isAwait = false;
          if (k === "throw") throw v;
          return v;
        }
        isAwait = true;
        return {
          done: false,
          value: new __await(new Promise((resolve) => {
            var x = obj[k](v);
            if (!(x instanceof Object)) __typeError("Object expected");
            resolve(x);
          }), 1)
        };
      };
    }
    return it[__knownSymbol("iterator")] = () => it, method("next"), "throw" in obj ? method("throw") : it.throw = (x) => {
      throw x;
    }, "return" in obj && method("return"), it;
  };

  // src/core/color.ts
  var isColor = (v) => typeof v === "object";
  function fromHex(hex) {
    const n2 = parseInt(hex.slice(1), 16);
    return { r: (n2 >> 16) / 255, g: (n2 >> 8 & 255) / 255, b: (n2 & 255) / 255, a: 1 };
  }
  var byte = (x) => Math.round(x * 255);
  function toHex(c) {
    return "#" + [c.r, c.g, c.b].map((x) => byte(x).toString(16).padStart(2, "0")).join("");
  }
  var linear = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  function oklab(c) {
    const r = linear(c.r), g = linear(c.g), b = linear(c.b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }
  var NOTICEABLE = 2;
  function colorDistance(a, b) {
    const x = oklab(a), y = oklab(b);
    return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
  }
  var PILL = 500;
  function sameValue(kind, a, b) {
    if (isColor(a) && isColor(b)) return toHex(a) === toHex(b) && Math.abs(a.a - b.a) < 5e-3;
    if (typeof a === "number" && typeof b === "number")
      return Math.abs(a - b) < 0.01 || kind === "radius" && a >= PILL && b >= PILL;
    return a === b;
  }
  var round = (n2) => String(Math.round(n2 * 100) / 100);
  function showValue(kind, v) {
    if (isColor(v)) return toHex(v).toUpperCase() + (v.a < 0.995 ? ` ${Math.round(v.a * 100)}%` : "");
    if (typeof v === "number") return kind === "font-weight" ? String(v) : `${round(v)}px`;
    return v;
  }

  // src/core/palette.ts
  var PALETTES = {
    slate: {
      50: "#f8fafc",
      100: "#f1f5f9",
      200: "#e2e8f0",
      300: "#cbd5e1",
      400: "#94a3b8",
      500: "#64748b",
      600: "#475569",
      700: "#334155",
      800: "#1e293b",
      900: "#0f172a",
      950: "#020617"
    },
    gray: {
      50: "#f9fafb",
      100: "#f3f4f6",
      200: "#e5e7eb",
      300: "#d1d5db",
      400: "#9ca3af",
      500: "#6b7280",
      600: "#4b5563",
      700: "#374151",
      800: "#1f2937",
      900: "#111827",
      950: "#030712"
    },
    zinc: {
      50: "#fafafa",
      100: "#f4f4f5",
      200: "#e4e4e7",
      300: "#d4d4d8",
      400: "#a1a1aa",
      500: "#71717a",
      600: "#52525b",
      700: "#3f3f46",
      800: "#27272a",
      900: "#18181b",
      950: "#09090b"
    },
    neutral: {
      50: "#fafafa",
      100: "#f5f5f5",
      200: "#e5e5e5",
      300: "#d4d4d4",
      400: "#a3a3a3",
      500: "#737373",
      600: "#525252",
      700: "#404040",
      800: "#262626",
      900: "#171717",
      950: "#0a0a0a"
    },
    stone: {
      50: "#fafaf9",
      100: "#f5f5f4",
      200: "#e7e5e4",
      300: "#d6d3d1",
      400: "#a8a29e",
      500: "#78716c",
      600: "#57534e",
      700: "#44403c",
      800: "#292524",
      900: "#1c1917",
      950: "#0c0a09"
    },
    red: {
      50: "#fef2f2",
      100: "#fee2e2",
      200: "#fecaca",
      300: "#fca5a5",
      400: "#f87171",
      500: "#ef4444",
      600: "#dc2626",
      700: "#b91c1c",
      800: "#991b1b",
      900: "#7f1d1d",
      950: "#450a0a"
    },
    orange: {
      50: "#fff7ed",
      100: "#ffedd5",
      200: "#fed7aa",
      300: "#fdba74",
      400: "#fb923c",
      500: "#f97316",
      600: "#ea580c",
      700: "#c2410c",
      800: "#9a3412",
      900: "#7c2d12",
      950: "#431407"
    },
    amber: {
      50: "#fffbeb",
      100: "#fef3c7",
      200: "#fde68a",
      300: "#fcd34d",
      400: "#fbbf24",
      500: "#f59e0b",
      600: "#d97706",
      700: "#b45309",
      800: "#92400e",
      900: "#78350f",
      950: "#451a03"
    },
    yellow: {
      50: "#fefce8",
      100: "#fef9c3",
      200: "#fef08a",
      300: "#fde047",
      400: "#facc15",
      500: "#eab308",
      600: "#ca8a04",
      700: "#a16207",
      800: "#854d0e",
      900: "#713f12",
      950: "#422006"
    },
    lime: {
      50: "#f7fee7",
      100: "#ecfccb",
      200: "#d9f99d",
      300: "#bef264",
      400: "#a3e635",
      500: "#84cc16",
      600: "#65a30d",
      700: "#4d7c0f",
      800: "#3f6212",
      900: "#365314",
      950: "#1a2e05"
    },
    green: {
      50: "#f0fdf4",
      100: "#dcfce7",
      200: "#bbf7d0",
      300: "#86efac",
      400: "#4ade80",
      500: "#22c55e",
      600: "#16a34a",
      700: "#15803d",
      800: "#166534",
      900: "#14532d",
      950: "#052e16"
    },
    emerald: {
      50: "#ecfdf5",
      100: "#d1fae5",
      200: "#a7f3d0",
      300: "#6ee7b7",
      400: "#34d399",
      500: "#10b981",
      600: "#059669",
      700: "#047857",
      800: "#065f46",
      900: "#064e3b",
      950: "#022c22"
    },
    teal: {
      50: "#f0fdfa",
      100: "#ccfbf1",
      200: "#99f6e4",
      300: "#5eead4",
      400: "#2dd4bf",
      500: "#14b8a6",
      600: "#0d9488",
      700: "#0f766e",
      800: "#115e59",
      900: "#134e4a",
      950: "#042f2e"
    },
    cyan: {
      50: "#ecfeff",
      100: "#cffafe",
      200: "#a5f3fc",
      300: "#67e8f9",
      400: "#22d3ee",
      500: "#06b6d4",
      600: "#0891b2",
      700: "#0e7490",
      800: "#155e75",
      900: "#164e63",
      950: "#083344"
    },
    sky: {
      50: "#f0f9ff",
      100: "#e0f2fe",
      200: "#bae6fd",
      300: "#7dd3fc",
      400: "#38bdf8",
      500: "#0ea5e9",
      600: "#0284c7",
      700: "#0369a1",
      800: "#075985",
      900: "#0c4a6e",
      950: "#082f49"
    },
    blue: {
      50: "#eff6ff",
      100: "#dbeafe",
      200: "#bfdbfe",
      300: "#93c5fd",
      400: "#60a5fa",
      500: "#3b82f6",
      600: "#2563eb",
      700: "#1d4ed8",
      800: "#1e40af",
      900: "#1e3a8a",
      950: "#172554"
    },
    indigo: {
      50: "#eef2ff",
      100: "#e0e7ff",
      200: "#c7d2fe",
      300: "#a5b4fc",
      400: "#818cf8",
      500: "#6366f1",
      600: "#4f46e5",
      700: "#4338ca",
      800: "#3730a3",
      900: "#312e81",
      950: "#1e1b4b"
    },
    violet: {
      50: "#f5f3ff",
      100: "#ede9fe",
      200: "#ddd6fe",
      300: "#c4b5fd",
      400: "#a78bfa",
      500: "#8b5cf6",
      600: "#7c3aed",
      700: "#6d28d9",
      800: "#5b21b6",
      900: "#4c1d95",
      950: "#2e1065"
    },
    purple: {
      50: "#faf5ff",
      100: "#f3e8ff",
      200: "#e9d5ff",
      300: "#d8b4fe",
      400: "#c084fc",
      500: "#a855f7",
      600: "#9333ea",
      700: "#7e22ce",
      800: "#6b21a8",
      900: "#581c87",
      950: "#3b0764"
    },
    fuchsia: {
      50: "#fdf4ff",
      100: "#fae8ff",
      200: "#f5d0fe",
      300: "#f0abfc",
      400: "#e879f9",
      500: "#d946ef",
      600: "#c026d3",
      700: "#a21caf",
      800: "#86198f",
      900: "#701a75",
      950: "#4a044e"
    },
    pink: {
      50: "#fdf2f8",
      100: "#fce7f3",
      200: "#fbcfe8",
      300: "#f9a8d4",
      400: "#f472b6",
      500: "#ec4899",
      600: "#db2777",
      700: "#be185d",
      800: "#9d174d",
      900: "#831843",
      950: "#500724"
    },
    rose: {
      50: "#fff1f2",
      100: "#ffe4e6",
      200: "#fecdd3",
      300: "#fda4af",
      400: "#fb7185",
      500: "#f43f5e",
      600: "#e11d48",
      700: "#be123c",
      800: "#9f1239",
      900: "#881337",
      950: "#4c0519"
    }
  };

  // src/core/standard.ts
  var DEFAULT_BASE = 16;
  var SPACING_STEPS = [
    0.5,
    1,
    1.5,
    2,
    2.5,
    3,
    3.5,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    14,
    16,
    20,
    24,
    28,
    32,
    36,
    40,
    44,
    48,
    52,
    56,
    60,
    64,
    72,
    80,
    96
  ];
  var FONT_SIZES = {
    xs: 0.75,
    sm: 0.875,
    base: 1,
    lg: 1.125,
    xl: 1.25,
    "2xl": 1.5,
    "3xl": 1.875,
    "4xl": 2.25,
    "5xl": 3,
    "6xl": 3.75,
    "7xl": 4.5,
    "8xl": 6,
    "9xl": 8
  };
  var LEADING = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 24];
  var WEIGHTS = {
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900
  };
  var PRIME_RADII = { xs: 2, sm: 4, md: 6, lg: 8, xl: 12 };
  var TAILWIND_RADII = { "2xl": 1, "3xl": 1.5, "4xl": 2 };
  var COLOR_SCOPES = ["ALL_FILLS", "STROKE_COLOR"];
  var TEXT = ["TEXT_FILL"];
  var SURFACE = ["FRAME_FILL", "SHAPE_FILL"];
  var BORDER = ["STROKE_COLOR"];
  var cssVar = (name) => `var(--p-${name.replace(/\//g, "-")})`;
  var step = (n2) => String(n2).replace(".", "-");
  var px = (n2) => Math.round(n2 * 1e4) / 1e4;
  var primitive = (name, type, value, scopes, code) => ({
    name,
    type,
    value,
    scopes,
    code,
    tier: "primitive"
  });
  function scaleTokens(base2) {
    const rem = (n2) => px(n2 * base2);
    return [
      primitive("spacing/px", "FLOAT", 1, ["GAP"], "1px"),
      ...SPACING_STEPS.map((n2) => primitive(`spacing/${step(n2)}`, "FLOAT", rem(n2 / 4), ["GAP"], `calc(var(--spacing) * ${n2})`)),
      ...Object.entries(PRIME_RADII).map(([k, v]) => primitive(`border/radius/${k}`, "FLOAT", v, ["CORNER_RADIUS"], cssVar(`border/radius/${k}`))),
      ...Object.entries(TAILWIND_RADII).map(([k, v]) => primitive(`border/radius/${k}`, "FLOAT", rem(v), ["CORNER_RADIUS"], `var(--radius-${k})`)),
      primitive("border/radius/full", "FLOAT", 9999, ["CORNER_RADIUS"], "9999px"),
      ...Object.entries(FONT_SIZES).map(([k, v]) => primitive(`font/size/${k}`, "FLOAT", rem(v), ["FONT_SIZE"], `var(--text-${k})`)),
      ...LEADING.map((n2) => primitive(`font/leading/${n2}`, "FLOAT", rem(n2 / 4), ["LINE_HEIGHT"], `calc(var(--spacing) * ${n2})`)),
      ...Object.entries(WEIGHTS).map(([k, v]) => primitive(`font/weight/${k}`, "FLOAT", v, ["FONT_WEIGHT"], `var(--font-weight-${k})`))
    ];
  }
  function paletteTokens(names2 = Object.keys(PALETTES)) {
    return names2.flatMap((p) => Object.entries(PALETTES[p]).map(([s, hex]) => primitive(`${p}/${s}`, "COLOR", fromHex(hex), COLOR_SCOPES, cssVar(`${p}/${s}`))));
  }
  var WHITE = primitive("white", "COLOR", fromHex("#ffffff"), COLOR_SCOPES, "var(--color-white)");
  var standardTokens = (base2) => [
    ...scaleTokens(base2),
    ...paletteTokens(),
    WHITE,
    primitive("black", "COLOR", fromHex("#000000"), COLOR_SCOPES, "var(--color-black)")
  ];
  var STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
  function semanticTokens(base2, primary, surface, palettes = PALETTES) {
    var _a;
    const all = __spreadValues(__spreadValues({}, PALETTES), palettes);
    const out = [];
    const known3 = /* @__PURE__ */ new Map();
    for (const p of [surface, primary, "red"])
      for (const [s, hex] of Object.entries((_a = all[p]) != null ? _a : {}))
        known3.set(`${p}/${s}`, primitive(`${p}/${s}`, "COLOR", fromHex(hex), COLOR_SCOPES, cssVar(`${p}/${s}`)));
    for (const t of scaleTokens(base2)) known3.set(t.name, t);
    const add = (name, alias, scopes) => {
      const target = known3.get(alias);
      if (!target) return;
      const t = { name, type: target.type, value: target.value, alias, scopes, code: cssVar(name), tier: "semantic" };
      known3.set(name, t);
      out.push(t);
    };
    const size = (name, rem) => {
      const alias = `spacing/${step(rem * 4)}`;
      if (known3.has(alias)) return add(name, alias, ["GAP"]);
      out.push({ name, type: "FLOAT", value: px(rem * base2), scopes: ["GAP"], code: cssVar(name), tier: "semantic" });
    };
    known3.set(WHITE.name, WHITE);
    add("surface/0", "white", COLOR_SCOPES);
    for (const s of STEPS) add(`surface/${s}`, `${surface}/${s}`, COLOR_SCOPES);
    for (const s of STEPS) add(`primary/${s}`, `${primary}/${s}`, COLOR_SCOPES);
    add("primary/color", "primary/500", COLOR_SCOPES);
    add("primary/contrast/color", "surface/0", TEXT);
    add("primary/hover/color", "primary/600", COLOR_SCOPES);
    add("primary/active/color", "primary/700", COLOR_SCOPES);
    add("text/color", "surface/700", TEXT);
    add("text/hover/color", "surface/800", TEXT);
    add("text/muted/color", "surface/500", TEXT);
    add("content/background", "surface/0", SURFACE);
    add("content/hover/background", "surface/100", SURFACE);
    add("content/border/color", "surface/200", BORDER);
    add("content/border/radius", "border/radius/md", ["CORNER_RADIUS"]);
    add("highlight/background", "primary/50", SURFACE);
    add("highlight/color", "primary/700", TEXT);
    add("form/field/background", "surface/0", SURFACE);
    add("form/field/disabled/background", "surface/200", SURFACE);
    add("form/field/border/color", "surface/300", BORDER);
    add("form/field/hover/border/color", "surface/400", BORDER);
    add("form/field/focus/border/color", "primary/color", BORDER);
    add("form/field/invalid/border/color", "red/400", BORDER);
    add("form/field/color", "surface/700", TEXT);
    add("form/field/disabled/color", "surface/500", TEXT);
    add("form/field/placeholder/color", "surface/500", TEXT);
    add("form/field/icon/color", "surface/400", ["SHAPE_FILL", "STROKE_COLOR"]);
    add("form/field/border/radius", "border/radius/md", ["CORNER_RADIUS"]);
    add("overlay/modal/background", "surface/0", SURFACE);
    add("overlay/modal/border/color", "surface/200", BORDER);
    add("overlay/modal/border/radius", "border/radius/xl", ["CORNER_RADIUS"]);
    const compat = base2 <= 14;
    size("form/field/padding/x", compat ? 0.75 : 0.625);
    size("form/field/padding/y", compat ? 0.5 : 0.375);
    size("form/field/sm/padding/x", compat ? 0.625 : 0.5);
    size("form/field/sm/padding/y", compat ? 0.375 : 0.25);
    size("form/field/lg/padding/x", compat ? 0.875 : 0.75);
    size("form/field/lg/padding/y", compat ? 0.625 : 0.5);
    size("overlay/popover/padding", compat ? 0.75 : 0.625);
    size("overlay/modal/padding", compat ? 1.25 : 1.125);
    return out;
  }

  // src/core/basesize.ts
  function baseEvidence(usages2) {
    var _a, _b, _c;
    const sizes = usages2.filter((u) => typeof u.value === "number" && ["padding", "gap", "font-size"].includes(u.kind));
    const fonts2 = Object.values(FONT_SIZES), spaces = SPACING_STEPS.map((s) => s / 4);
    const known3 = /* @__PURE__ */ new Map();
    const fits2 = (base2, u) => {
      const key = `${base2}|${u.kind === "font-size"}|${u.value}`;
      let ok = known3.get(key);
      if (ok === void 0) known3.set(key, ok = (u.kind === "font-size" ? fonts2 : spaces).some((s) => Math.abs(s * base2 - u.value) < 0.01));
      return ok;
    };
    const fit2 = [16, 14].map((base2) => ({
      base: base2,
      percent: sizes.length ? Math.round(100 * sizes.filter((u) => fits2(base2, u)).length / sizes.length) : 0
    }));
    const layers2 = /* @__PURE__ */ new Map();
    for (const u of usages2)
      if (u.kind === "font-size" && u.value >= 12 && u.value <= 18)
        layers2.set(u.value, ((_a = layers2.get(u.value)) != null ? _a : /* @__PURE__ */ new Set()).add(u.nodeId));
    const body = [...layers2].sort((a, b) => b[1].size - a[1].size)[0];
    const enough = sizes.length >= 10;
    const gap = fit2[0].percent - fit2[1].percent;
    const suggested = enough && Math.abs(gap) >= 10 ? gap > 0 ? 16 : 14 : null;
    const parts2 = [];
    if (sizes.length) parts2.push(`At base 16, ${fit2[0].percent}% of sizes fit the Tailwind scale; at 14, ${fit2[1].percent}%.`);
    if (body) parts2.push(`Most common body text: ${body[0]}px (${body[1].size} layers).`);
    parts2.push(
      suggested ? `Suggested base: ${suggested}.` : !enough ? "Too few sizes to suggest a base; 16 is the standard." : "No clear winner; 16 is the standard."
    );
    return { fit: fit2, bodySize: (_b = body == null ? void 0 : body[0]) != null ? _b : null, bodyLayers: (_c = body == null ? void 0 : body[1].size) != null ? _c : 0, suggested, message: parts2.join(" ") };
  }

  // src/core/names.ts
  function codeName(name) {
    return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("/").map((p) => p.trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).filter(Boolean).join("/").replace(/([a-z])-(\d{2,3})$/, "$1/$2");
  }
  var isCodeName = (name) => codeName(name) === name;

  // src/core/match.ts
  var HINTS = [
    ["form", /\bform\b(?! ?\/ ?field)/],
    ["field", /\b(field|input|textarea|inputtext|select|dropdown|datepicker|autocomplete)\b/],
    ["overlay", /\b(overlay|modal|dialog|popover|drawer|tooltip)\b/],
    ["navigation", /\b(navigation|nav|navbar|menu|menubar|sidebar|breadcrumb)\b/],
    ["button", /\b(button|btn)\b/],
    ["tag", /\b(tag|chip|badge)\b/],
    ["table", /\b(table|datatable)\b/],
    ["card", /\bcard\b/],
    ["footer", /\bfooter\b/],
    ["header", /\bheader\b/],
    ["link", /\blink\b/],
    ["heading", /\bheading\b/],
    ["hover", /\bhover(ed)?\b/],
    ["active", /\b(active|pressed)\b/],
    ["focus", /\bfocus(ed)?\b/],
    ["disabled", /\bdisabled\b/],
    ["invalid", /\b(invalid|error|danger)\b/],
    ["success", /\bsuccess\b/],
    ["warning", /\b(warning|warn)\b/],
    ["info", /\binfo\b/],
    ["highlight", /\b(highlight|selected)\b/],
    ["placeholder", /\bplaceholder\b/],
    ["icon", /\bicon\b/],
    ["contrast", /\b(contrast|button|btn)\b/],
    ["small", /\/sm\/padding/],
    ["large", /\/lg\/padding/],
    ["small", /\b(size=sm|size=small|small)\b/],
    ["large", /\b(size=lg|size=large|large)\b/]
  ];
  var words = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[_-]+/g, " ");
  function remember(cache, key, make) {
    let v = cache.get(key);
    if (v === void 0) {
      if (cache.size >= 2e4) cache.clear();
      cache.set(key, v = make());
    }
    return v;
  }
  var hints = /* @__PURE__ */ new Map();
  function hintsOf(text) {
    return remember(hints, text, () => {
      const w = words(text);
      return [...new Set(HINTS.filter(([, re]) => re.test(w)).map(([h]) => h))];
    });
  }
  var CATEGORIES = [
    ["radius", /radius|rounded|corner/, ["radius"]],
    ["leading", /leading|line ?height/, ["line-height"]],
    ["tracking", /tracking|letter ?spacing/, ["letter-spacing"]],
    ["weight", /weight/, ["font-weight"]],
    ["font-size", /font ?\/? ?size|text ?\/? ?size|typography|font|\btext\b/, ["font-size"]],
    ["spacing", /spac|padding|gap|gutter|margin|inset/, ["padding", "gap"]],
    ["other", /width|height|breakpoint|container|opacity|shadow|blur|icon ?size|stroke|screen/, []]
  ];
  var categories = /* @__PURE__ */ new Map();
  function categoryOf(v) {
    return remember(categories, `${v.name}
${v.collection}`, () => findCategory(v));
  }
  function findCategory(v) {
    for (const text of [v.name, v.collection]) {
      const hit = CATEGORIES.find(([, re]) => re.test(words(text)));
      if (hit) return { name: hit[0], kinds: hit[2] };
    }
    return null;
  }
  var FILLS = ["TEXT_FILL", "FRAME_FILL", "SHAPE_FILL"];
  var typeOf = (kind) => kind === "fill" || kind === "stroke" || kind === "text-color" ? "COLOR" : kind === "font-family" ? "STRING" : "FLOAT";
  function scopeAllows(scopes, scope) {
    return scopes.includes("ALL_SCOPES") || scopes.includes(scope) || FILLS.includes(scope) && scopes.includes("ALL_FILLS");
  }
  function fits(u, v) {
    if (v.type !== typeOf(u.kind) || !scopeAllows(v.scopes, u.scope)) return "no";
    if (!v.scopes.includes("ALL_SCOPES") || v.type === "COLOR") return "yes";
    if (v.type === "STRING") return /font|family|typeface/.test(words(v.name + " " + v.collection)) ? "yes" : "no";
    const cat = categoryOf(v);
    return cat === null ? "unsure" : cat.kinds.includes(u.kind) ? "yes" : "no";
  }
  var level = (v) => !v.isAlias ? 1 : /\/?\d+$/.test(v.name) ? 2 : 3;
  var difference = (kind, from, to) => {
    if (typeof from === "number" && typeof to === "number") {
      const d = Math.round((to - from) * 100) / 100;
      return `${d > 0 ? "+" : "\u2212"}${Math.abs(d)}${kind === "font-weight" ? "" : "px"}, changes the look`;
    }
    return `${showValue(kind, from)} \u2192 ${showValue(kind, to)}, changes the look`;
  };
  function distance(a, b) {
    if (isColor(a) && isColor(b)) return Math.abs(a.a - b.a) > 5e-3 ? Infinity : colorDistance(a, b);
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b);
    return Infinity;
  }
  var closeEnough = (v) => typeof v === "number" ? Math.max(2, Math.abs(v) * 0.15) : NOTICEABLE;
  function suggest(u, vars, tokens) {
    const value = isColor(u.value) ? __spreadProps(__spreadValues({}, u.value), { a: 1 }) : u.value;
    const usable = vars.map((v) => ({ v, fit: fits(u, v), need: hintsOf(v.name) })).filter((x) => x.fit !== "no");
    const equal = usable.filter((x) => sameValue(u.kind, x.v.value, value));
    const alternatives = equal.map((x) => ({ id: x.v.id, name: x.v.name }));
    const none = (note) => ({ target: null, exact: false, confident: false, note, alternatives });
    const inContext = equal.filter((x) => x.need.every((h) => u.hints.includes(h)));
    if (inContext.length) {
      const score = (x) => (x.fit === "yes" ? 1e3 : 0) + level(x.v) * 100 + x.need.length;
      const best = Math.max(...inContext.map(score));
      const top = inContext.filter((x) => score(x) === best);
      const pick2 = top.length === 1 ? top : top.filter((x) => isCodeName(x.v.name));
      if (pick2.length !== 1) return none(`${top.length} variables match equally well; choose one`);
      const { v, fit: fit2 } = pick2[0];
      return {
        target: { type: "existing", id: v.id, name: v.name },
        exact: true,
        confident: fit2 === "yes",
        note: fit2 === "yes" ? "Exact match" : "Exact value, but the name does not say what it is for",
        alternatives
      };
    }
    const standard = tokens.filter((t) => t.type === typeOf(u.kind) && scopeAllows(t.scopes, u.scope));
    const same2 = standard.find((t) => sameValue(u.kind, t.value, value));
    if (same2) return { target: { type: "create", token: same2 }, exact: true, confident: true, note: "New variable, same value", alternatives };
    const near2 = [
      ...usable.filter((x) => x.fit === "yes" && x.need.every((h) => u.hints.includes(h))).map((x) => ({
        d: distance(x.v.value, value),
        to: x.v.value,
        target: { type: "existing", id: x.v.id, name: x.v.name }
      })),
      ...standard.map((t) => ({ d: distance(t.value, value), to: t.value, target: { type: "create", token: t } }))
    ].filter((x) => x.d <= closeEnough(value)).sort((a, b) => a.d - b.d)[0];
    if (near2) return { target: near2.target, exact: false, confident: false, note: difference(u.kind, value, near2.to), alternatives };
    return none("No good match; choose a variable");
  }
  var slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function closestPalette(c) {
    let best = { d: Infinity, name: "" };
    for (const t of paletteTokens()) {
      const d = colorDistance(c, t.value);
      if (d < best.d) best = { d, name: t.name };
    }
    const [family, step2] = best.name.split("/");
    return { family, step: step2 };
  }
  var chroma = (c) => {
    const [, a, b] = oklab(c);
    return Math.hypot(a, b);
  };
  function inventNames(rows2, vars) {
    const taken = new Set(vars.map((v) => v.name.toLowerCase()));
    const made = /* @__PURE__ */ new Map();
    const free = (name) => {
      let n2 = name, i = 2;
      while (taken.has(n2)) n2 = `${name}-${i++}`;
      taken.add(n2);
      return n2;
    };
    let brand = [...taken].some((n2) => n2.startsWith("brand/")) ? "" : null;
    let sans = [...taken].some((n2) => n2.includes("font") && n2.endsWith("sans"));
    for (const row of [...rows2].sort((a, b) => b.usages.length - a.usages.length)) {
      if (row.target || row.alternatives.length) continue;
      const key = isColor(row.value) ? showValue(row.kind, __spreadProps(__spreadValues({}, row.value), { a: 1 })) : String(row.value);
      let token = made.get(key);
      if (!token && isColor(row.value)) {
        const color2 = __spreadProps(__spreadValues({}, row.value), { a: 1 });
        const { family, step: step2 } = closestPalette(color2);
        if (brand === null && chroma(color2) > 0.05) brand = family;
        const name = free(`${family === brand ? "brand" : `${chroma(color2) > 0.05 ? "brand" : "custom"}-${family}`}/${step2}`);
        token = { name, type: "COLOR", value: color2, scopes: ["ALL_FILLS", "STROKE_COLOR"], code: `var(--p-${slug(name)})`, tier: "primitive" };
      } else if (!token && row.kind === "font-family") {
        const family = row.value;
        const role = /mono|code/i.test(family) ? "mono" : sans ? slug(family) : "sans";
        if (role === "sans") sans = true;
        const name = free(`font/family/${role}`);
        token = { name, type: "STRING", value: family, scopes: ["FONT_FAMILY"], code: `var(--font-${role})`, tier: "primitive" };
      }
      if (!token) continue;
      made.set(key, token);
      row.target = { type: "create", token };
      row.exact = true;
      row.note = "New variable, same value; check the name";
    }
  }
  function buildRows(usages2, vars, base2) {
    const tokens = standardTokens(base2);
    const rows2 = /* @__PURE__ */ new Map();
    const seen2 = /* @__PURE__ */ new Map();
    for (const u of usages2) {
      const value = showValue(u.kind, u.value);
      const key = [u.kind, value, u.scope, u.hints.join()].join("|");
      let s = seen2.get(key);
      if (!s) seen2.set(key, s = suggest(u, vars, tokens));
      const to = s.target ? s.target.type === "existing" ? s.target.id : s.target.token.name : `?${s.alternatives.map((a) => a.id)}`;
      const id = [u.kind, value, to].join("|");
      const row = rows2.get(id);
      if (row) row.usages.push(u);
      else rows2.set(id, __spreadProps(__spreadValues({}, s), { id, kind: u.kind, value: u.value, usages: [u] }));
    }
    const list = [...rows2.values()];
    inventNames(list, vars);
    return list.sort((a, b) => b.usages.length - a.usages.length);
  }

  // src/core/export.ts
  var KIND_LABEL = {
    "text-color": "Text color",
    fill: "Fill",
    stroke: "Stroke",
    padding: "Padding",
    gap: "Gap",
    radius: "Radius",
    "font-family": "Font family",
    "font-size": "Font size",
    "font-weight": "Font weight",
    "line-height": "Line height",
    "letter-spacing": "Letter spacing"
  };
  var targetName = (r) => !r.target ? "" : r.target.type === "existing" ? r.target.name : r.target.token.name;
  var layerCount = (r) => new Set(r.usages.map((u) => u.nodeId)).size;
  function reportJson(rows2, health2, notices2, base2) {
    return JSON.stringify({
      base: base2,
      unlinked: rows2.map((r) => ({
        property: KIND_LABEL[r.kind],
        value: showValue(r.kind, r.value),
        layers: layerCount(r),
        suggestion: targetName(r) || null,
        exact: r.exact,
        note: r.note,
        nodeIds: [...new Set(r.usages.map((u) => u.nodeId))]
      })),
      variables: health2.map(({ variable, problem, advice }) => ({ variable, problem, advice })),
      notLinkable: notices2
    }, null, 2);
  }
  var cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ");
  function reportMarkdown(rows2, health2, notices2, base2) {
    const table = (head, body) => [head, head.map(() => "---"), ...body].map((r) => `| ${r.map(cell).join(" | ")} |`).join("\n");
    return [
      "# Token report",
      `Base font size: ${base2}px`,
      "## Values not linked to a variable",
      rows2.length ? table(
        ["Property", "Value", "Layers", "Suggestion", "Note"],
        rows2.map((r) => [KIND_LABEL[r.kind], showValue(r.kind, r.value), String(layerCount(r)), targetName(r) || "\u2013", r.note])
      ) : "None.",
      "## Variables to improve",
      health2.length ? table(["Variable", "Problem", "Advice"], health2.map((h) => [h.variable, h.problem, h.advice])) : "None.",
      "## Cannot be linked automatically",
      notices2.length ? table(["Layer", "Reason"], notices2.map((n2) => [n2.nodeName, n2.message])) : "None."
    ].join("\n\n") + "\n";
  }
  function tokensJson(vars, aliases) {
    var _a, _b;
    const root = {};
    const names2 = new Set(vars.map((v) => v.name));
    const isGroup = (name) => [...names2].some((n2) => n2.startsWith(name + "/"));
    const path = (name) => [...name.split("/"), ...isGroup(name) ? ["$root"] : []];
    for (const v of vars) {
      const cat = v.type === "FLOAT" ? (_a = categoryOf(v)) == null ? void 0 : _a.name : void 0;
      const px2 = v.type === "FLOAT" && cat !== "weight" && (cat !== void 0 && !/opacity/i.test(v.name));
      const to = aliases.get(v.id);
      const $type = v.type === "COLOR" ? "color" : v.type === "STRING" ? "fontFamily" : cat === "weight" ? "fontWeight" : px2 ? "dimension" : "number";
      const $value = to && names2.has(to) ? `{${path(to).join(".")}}` : isColor(v.value) ? { colorSpace: "srgb", components: [v.value.r, v.value.g, v.value.b].map((n2) => Math.round(n2 * 1e4) / 1e4), alpha: v.value.a, hex: toHex(v.value) } : px2 ? { value: v.value, unit: "px" } : v.value;
      const parts2 = path(v.name);
      let at = root;
      for (const p of parts2.slice(0, -1)) at = (_b = at[p]) != null ? _b : at[p] = {};
      at[parts2[parts2.length - 1]] = { $type, $value };
    }
    return JSON.stringify(root, null, 2);
  }

  // src/core/health.ts
  var SCOPES = {
    radius: ["CORNER_RADIUS"],
    leading: ["LINE_HEIGHT"],
    tracking: ["LETTER_SPACING"],
    weight: ["FONT_WEIGHT"],
    "font-size": ["FONT_SIZE"],
    spacing: ["GAP"]
  };
  var PREFIX = {
    radius: "border/radius/",
    leading: "font/leading/",
    weight: "font/weight/",
    "font-size": "font/size/",
    spacing: "spacing/"
  };
  var ROLE = /(^|\/)(text|content|form|overlay|highlight|navigation|surface|primary|secondary|semantic)(\/|$)/;
  function checkHealth(vars, base2) {
    var _a, _b;
    const issues = [];
    const local = vars.filter((v) => !v.remote);
    const names2 = new Set(local.map((v) => `${v.collection}|${v.name}`));
    const tokens = standardTokens(base2);
    const group = (v) => {
      var _a2, _b2;
      return v.type === "FLOAT" ? (_b2 = (_a2 = categoryOf(v)) == null ? void 0 : _a2.name) != null ? _b2 : "unknown" : v.type;
    };
    const isSemantic = (v) => /semantic|alias|role/i.test(v.collection) || ROLE.test(codeName(v.name));
    for (const v of local) {
      const cat = v.type === "FLOAT" ? (_a = categoryOf(v)) == null ? void 0 : _a.name : void 0;
      const role = v.isAlias || isSemantic(v);
      const std = cat && PREFIX[cat] && !role ? tokens.find((t) => t.name.startsWith(PREFIX[cat]) && sameValue(cat === "radius" ? "radius" : void 0, t.value, v.value)) : void 0;
      const to = (_b = std == null ? void 0 : std.name) != null ? _b : codeName(v.name);
      if (to && to !== v.name) {
        const clash2 = names2.has(`${v.collection}|${to}`);
        if (!clash2) names2.add(`${v.collection}|${to}`);
        issues.push({
          key: `name|${v.id}`,
          variable: v.name,
          problem: "Name does not map to code",
          advice: clash2 ? `"${to}" already exists; merge the two by hand` : `Rename to ${to}`,
          fix: clash2 ? void 0 : { type: "rename", id: v.id, to }
        });
      }
      if (v.scopes.includes("ALL_SCOPES") && (v.type === "COLOR" || cat && SCOPES[cat])) {
        const scopes = v.type === "COLOR" ? ["ALL_FILLS", "STROKE_COLOR"] : SCOPES[cat];
        issues.push({
          key: `scope|${v.id}`,
          variable: v.name,
          problem: "Offered for every property",
          advice: v.type === "COLOR" ? "Limit to fills and strokes" : `Limit to ${cat}`,
          fix: { type: "scopes", id: v.id, scopes }
        });
      }
      if (!v.isAlias && isSemantic(v)) {
        const raw2 = local.filter((o) => o.id !== v.id && o.type === v.type && !o.isAlias && !isSemantic(o) && group(o) === group(v) && sameValue(void 0, o.value, v.value));
        if (raw2.length)
          issues.push({
            key: `alias|${v.id}`,
            variable: v.name,
            problem: "Semantic variable holds a raw value",
            advice: v.modes > 1 ? `Point it at ${raw2[0].name} by hand (several modes)` : `Point it at ${raw2[0].name}`,
            fix: v.modes > 1 ? void 0 : { type: "alias", id: v.id, targetId: raw2[0].id, targetName: raw2[0].name }
          });
      }
    }
    const raw = local.filter((v) => !v.isAlias && !isSemantic(v) && group(v) !== "unknown");
    const done = /* @__PURE__ */ new Set();
    for (const v of raw) {
      if (done.has(v.id)) continue;
      const twins = raw.filter((o) => group(o) === group(v) && sameValue(void 0, o.value, v.value));
      twins.forEach((t) => done.add(t.id));
      if (twins.length > 1)
        issues.push({
          key: `dup|${v.id}`,
          variable: twins.map((t) => t.name).join(", "),
          problem: `Same value: ${showValue(void 0, v.value)}`,
          advice: 'Keep one and move layers to it in the Scan tab, under "Selected layers"'
        });
    }
    return issues;
  }

  // src/core/icon-data.ts
  var LUCIDE = [
    { "name": "arrow-down-wide-narrow", "code": "ArrowDownWideNarrow", "inCode": true, "svg": '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h10"/><path d="M11 8h7"/><path d="M11 12h4"/>' },
    { "name": "arrow-left", "code": "ArrowLeft", "inCode": true, "svg": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>' },
    { "name": "arrow-right", "code": "ArrowRight", "inCode": true, "svg": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' },
    { "name": "badge-percent", "code": "BadgePercent", "inCode": true, "svg": '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m15 9-6 6"/><path d="M9 9h.01"/><path d="M15 15h.01"/>' },
    { "name": "banknote", "code": "Banknote", "inCode": true, "svg": '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>' },
    { "name": "bell", "code": "Bell", "inCode": true, "svg": '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>' },
    { "name": "boxes", "code": "Boxes", "inCode": false, "svg": '<path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"/><path d="m7 16.5-4.74-2.85"/><path d="m7 16.5 5-3"/><path d="M7 16.5v5.17"/><path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"/><path d="m17 16.5-5-3"/><path d="m17 16.5 4.74-2.85"/><path d="M17 16.5v5.17"/><path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"/><path d="M12 8 7.26 5.15"/><path d="m12 8 4.74-2.85"/><path d="M12 13.5V8"/>' },
    { "name": "building-complex", "code": "Building2", "inCode": true, "svg": '<path d="M10 12h4"/><path d="M10 8h4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/>' },
    { "name": "calendar", "code": "Calendar", "inCode": true, "svg": '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>' },
    { "name": "chart-line", "code": "ChartLine", "inCode": false, "svg": '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>' },
    { "name": "chart-pie", "code": "ChartPie", "inCode": false, "svg": '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>' },
    { "name": "check", "code": "Check", "inCode": true, "svg": '<path d="M20 6 9 17l-5-5"/>' },
    { "name": "chevron-down", "code": "ChevronDown", "inCode": true, "svg": '<path d="m6 9 6 6 6-6"/>' },
    { "name": "chevron-left", "code": "ChevronLeft", "inCode": true, "svg": '<path d="m15 18-6-6 6-6"/>' },
    { "name": "chevron-right", "code": "ChevronRight", "inCode": true, "svg": '<path d="m9 18 6-6-6-6"/>' },
    { "name": "chevron-up", "code": "ChevronUp", "inCode": true, "svg": '<path d="m18 15-6-6-6 6"/>' },
    { "name": "circle", "code": "Circle", "inCode": true, "svg": '<circle cx="12" cy="12" r="10"/>' },
    { "name": "circle-alert", "code": "CircleAlert", "inCode": false, "svg": '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>' },
    { "name": "circle-check-big", "code": "CheckCircle", "inCode": true, "svg": '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>' },
    { "name": "circle-chevron-right", "code": "CircleChevronRight", "inCode": false, "svg": '<circle cx="12" cy="12" r="10"/><path d="m10 8 4 4-4 4"/>' },
    { "name": "circle-question-mark", "code": "HelpCircle", "inCode": true, "svg": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>' },
    { "name": "circle-x", "code": "CircleX", "inCode": false, "svg": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>' },
    { "name": "clock", "code": "Clock", "inCode": true, "svg": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>' },
    { "name": "code", "code": "Code", "inCode": false, "svg": '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>' },
    { "name": "copy", "code": "Copy", "inCode": false, "svg": '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>' },
    { "name": "credit-card", "code": "CreditCard", "inCode": true, "svg": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/><path d="M6 14h2"/>' },
    { "name": "database", "code": "Database", "inCode": false, "svg": '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>' },
    { "name": "download", "code": "Download", "inCode": true, "svg": '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>' },
    { "name": "ellipsis", "code": "Ellipsis", "inCode": false, "svg": '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>' },
    { "name": "ellipsis-vertical", "code": "EllipsisVertical", "inCode": true, "svg": '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>' },
    { "name": "external-link", "code": "ExternalLink", "inCode": true, "svg": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>' },
    { "name": "eye", "code": "Eye", "inCode": true, "svg": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>' },
    { "name": "eye-off", "code": "EyeOff", "inCode": true, "svg": '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>' },
    { "name": "factory", "code": "Factory", "inCode": true, "svg": '<path d="M12 16h.01"/><path d="M16 16h.01"/><path d="M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M8 16h.01"/>' },
    { "name": "file", "code": "File", "inCode": true, "svg": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/>' },
    { "name": "file-down", "code": "FileDown", "inCode": true, "svg": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>' },
    { "name": "file-text", "code": "FileText", "inCode": true, "svg": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>' },
    { "name": "funnel", "code": "Filter", "inCode": true, "svg": '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>' },
    { "name": "gauge", "code": "Gauge", "inCode": false, "svg": '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>' },
    { "name": "gem", "code": "Gem", "inCode": false, "svg": '<path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/>' },
    { "name": "git-branch", "code": "GitBranch", "inCode": false, "svg": '<path d="M15 6a9 9 0 0 0-9 9V3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>' },
    { "name": "heart", "code": "Heart", "inCode": true, "svg": '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>' },
    { "name": "house", "code": "House", "inCode": false, "svg": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' },
    { "name": "image-off", "code": "ImageOff", "inCode": true, "svg": '<line x1="2" x2="22" y1="2" y2="22"/><path d="M10.41 10.41a2 2 0 1 1-2.83-2.83"/><line x1="13.5" x2="6" y1="13.5" y2="21"/><line x1="18" x2="21" y1="12" y2="15"/><path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"/><path d="M21 15V5a2 2 0 0 0-2-2H9"/>' },
    { "name": "images", "code": "Images", "inCode": true, "svg": '<path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16"/><path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2"/><circle cx="13" cy="7" r="1" fill="currentColor"/><rect x="8" y="2" width="14" height="14" rx="2"/>' },
    { "name": "inbox", "code": "Inbox", "inCode": true, "svg": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>' },
    { "name": "info", "code": "Info", "inCode": true, "svg": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
    { "name": "layout-grid", "code": "LayoutGrid", "inCode": true, "svg": '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>' },
    { "name": "link", "code": "Link", "inCode": false, "svg": '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>' },
    { "name": "list", "code": "List", "inCode": true, "svg": '<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>' },
    { "name": "loader-circle", "code": "Loader2", "inCode": true, "svg": '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>' },
    { "name": "mail", "code": "Mail", "inCode": false, "svg": '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>' },
    { "name": "map-pin", "code": "MapPin", "inCode": true, "svg": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>' },
    { "name": "megaphone", "code": "Megaphone", "inCode": true, "svg": '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>' },
    { "name": "menu", "code": "Menu", "inCode": true, "svg": '<path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/>' },
    { "name": "message-circle", "code": "MessageCircle", "inCode": false, "svg": '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>' },
    { "name": "minus", "code": "Minus", "inCode": true, "svg": '<path d="M5 12h14"/>' },
    { "name": "moon", "code": "Moon", "inCode": true, "svg": '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>' },
    { "name": "palette", "code": "Palette", "inCode": true, "svg": '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>' },
    { "name": "paperclip", "code": "Paperclip", "inCode": true, "svg": '<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/>' },
    { "name": "pencil", "code": "Pencil", "inCode": true, "svg": '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>' },
    { "name": "phone", "code": "Phone", "inCode": true, "svg": '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>' },
    { "name": "plus", "code": "Plus", "inCode": true, "svg": '<path d="M5 12h14"/><path d="M12 5v14"/>' },
    { "name": "pointer", "code": "Pointer", "inCode": false, "svg": '<path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>' },
    { "name": "qr-code", "code": "QrCode", "inCode": true, "svg": '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>' },
    { "name": "receipt", "code": "Receipt", "inCode": true, "svg": '<path d="M12 17V7"/><path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"/><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>' },
    { "name": "refresh-cw", "code": "RefreshCw", "inCode": true, "svg": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>' },
    { "name": "reply", "code": "Reply", "inCode": true, "svg": '<path d="M20 18v-2a4 4 0 0 0-4-4H4"/><path d="m9 17-5-5 5-5"/>' },
    { "name": "rotate-ccw", "code": "RotateCcw", "inCode": true, "svg": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>' },
    { "name": "scan", "code": "Scan", "inCode": false, "svg": '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>' },
    { "name": "search", "code": "Search", "inCode": true, "svg": '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>' },
    { "name": "settings", "code": "Settings", "inCode": false, "svg": '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>' },
    { "name": "shield", "code": "Shield", "inCode": false, "svg": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>' },
    { "name": "shopping-cart", "code": "ShoppingCart", "inCode": true, "svg": '<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"/><path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"/><circle cx="18" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>' },
    { "name": "sliders-horizontal", "code": "SlidersHorizontal", "inCode": true, "svg": '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>' },
    { "name": "smile", "code": "Smile", "inCode": false, "svg": '<path d="M15 10V9"/><path d="M16.472 15a6 6 0 01-8.943 0"/><path d="M9 10V9"/><circle cx="12" cy="12" r="10"/>' },
    { "name": "sparkles", "code": "Sparkles", "inCode": true, "svg": '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>' },
    { "name": "sprout", "code": "Sprout", "inCode": true, "svg": '<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/><path d="M5 21h14"/>' },
    { "name": "star", "code": "Star", "inCode": false, "svg": '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>' },
    { "name": "sun", "code": "Sun", "inCode": true, "svg": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>' },
    { "name": "trash", "code": "Trash2", "inCode": true, "svg": '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' },
    { "name": "triangle-alert", "code": "AlertTriangle", "inCode": true, "svg": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>' },
    { "name": "truck", "code": "Truck", "inCode": true, "svg": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>' },
    { "name": "upload", "code": "Upload", "inCode": false, "svg": '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' },
    { "name": "user", "code": "User", "inCode": true, "svg": '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { "name": "users", "code": "Users", "inCode": false, "svg": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>' },
    { "name": "wallet", "code": "Wallet", "inCode": true, "svg": '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>' },
    { "name": "x", "code": "X", "inCode": true, "svg": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' }
  ];
  var FROM_MDB = {
    "caret": "chevron-down",
    "angle-down-solid": "chevron-down",
    "download": "download",
    "close": "x",
    "angle-right-solid": "chevron-right",
    "check": "check",
    "magnifying-glass": "search",
    "heart": "heart",
    "home": "house",
    "angle-up-solid": "chevron-up",
    "angle-left-solid": "chevron-left",
    "trash-can": "trash",
    "trash": "trash",
    "info-circle": "info",
    "phone": "phone",
    "eye": "eye",
    "plus": "plus",
    "arrow-right": "arrow-right",
    "bars": "menu",
    "bars-staggered": "menu",
    "list": "list",
    "grid": "layout-grid",
    "envelope": "mail",
    "smile": "smile",
    "exclamation-triangle": "triangle-alert",
    "database": "database",
    "exclamation-circle": "circle-alert",
    "star-outline": "star",
    "calendar": "calendar",
    "question-mark-circle": "circle-question-mark",
    "comment": "message-circle",
    "contract": "file-text",
    "pie-chart": "chart-pie",
    "arrow-left": "arrow-left",
    "gears": "settings",
    "clock": "clock",
    "rotate": "refresh-cw",
    "filter": "funnel",
    "check-mark-circle": "circle-check-big",
    "line-chart": "chart-line",
    "creditcard": "credit-card",
    "user": "user",
    "money": "banknote",
    "xmark-circle": "circle-x",
    "code-branch": "git-branch",
    "code": "code",
    "copy": "copy",
    "cubes": "boxes",
    "dashboard": "gauge",
    "hand-pointer": "pointer",
    "shield": "shield",
    "users": "users",
    "circle": "circle",
    "gem": "gem",
    "link url": "link",
    "chevron-right-circle": "circle-chevron-right",
    "bell": "bell",
    "scan": "scan",
    "wallet": "wallet",
    "upload": "upload",
    "elipsis": "ellipsis",
    "arrow-up-right-from-square": "external-link",
    "reply": "reply"
  };
  var LOGOS = { "instagram": "instagram", "linkedin": "linkedin", "youtube": "youtube", "facebook": "facebook", "github": "github", "x-twitter": "x" };

  // src/core/icons.ts
  var byName = new Map(LUCIDE.map((i) => [i.name, i]));
  var lucide = (name) => byName.get(name);
  function mdbIcon(set, component) {
    var _a, _b;
    return set && /\bicons?\b/i.test(set) ? (_b = (_a = /(?:^|, *)Variant=([^,]+)/i.exec(component)) == null ? void 0 : _a[1].trim()) != null ? _b : null : null;
  }
  var DRAWN = /^Lucide: (.+)$/m;
  var isDrawn = (description) => DRAWN.test(description != null ? description : "");
  var drawnAs = (description) => {
    var _a, _b;
    return (_b = (_a = DRAWN.exec(description != null ? description : "")) == null ? void 0 : _a[1].trim()) != null ? _b : null;
  };
  function matchIcon(mdb) {
    const key = mdb.toLowerCase();
    const to = FROM_MDB[key];
    if (to) return { to, note: byName.get(to).inCode ? "" : "Not in the shop code yet" };
    if (LOGOS[key]) return { to: null, note: "Logo: Lucide has none; the shop code has its own logo icon" };
    return { to: null, note: "No Lucide match; choose one or leave it" };
  }
  var iconSvg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${i.svg.replace(/currentColor/g, "#000000")}</svg>`;

  // src/core/status.ts
  var CIRCLES = { "\u26AA": "IDEA", "\u{1F7E1}": "WIP", "\u{1F7E3}": "REVIEW", "\u{1F7E2}": "READY", "\u{1F535}": "LIVE", "\u26AB": "OLD" };
  var ORDER = ["OLD", "IDEA", "WIP", "REVIEW", "READY", "LIVE"];
  var LABEL = /^\s*(?:(⚪|🟡|🟣|🟢|🔵|⚫)\uFE0F?\s*(?:(IDEA|WIP|REVIEW|READY|LIVE|OLD)\b)?|(IDEA|WIP|REVIEW|READY|LIVE|OLD)(?=\s*[·:|–-]))/u;
  function labelOf(name) {
    var _a;
    const m = LABEL.exec(name);
    if (!m) return null;
    const found = [CIRCLES[m[1]], (_a = m[2]) != null ? _a : m[3]].filter(Boolean);
    return ORDER.find((s) => found.includes(s));
  }
  function statusOf(node) {
    for (let n2 = node; n2 && n2.type !== "PAGE" && n2.type !== "DOCUMENT"; n2 = n2.parent) {
      const s = labelOf(n2.name);
      if (s) return s;
    }
    return null;
  }
  function retired(node) {
    if (statusOf(node) === "OLD") return "OLD";
    for (let n2 = node.parent; n2 && n2.type !== "DOCUMENT"; n2 = n2.parent) if (/(^|[^\p{L}])archived?($|[^\p{L}])/iu.test(n2.name)) return "Archive";
    return "";
  }

  // src/core/button-data.ts
  var BUTTON = {
    "button/primary/background": { "kind": "fill", "value": "#f58220", "ref": "primary-color" },
    "button/primary/border/color": { "kind": "stroke", "value": "#f58220", "ref": "primary-color" },
    "button/primary/color": { "kind": "text", "value": "#431407", "ref": "primary-contrast-color" },
    "button/primary/hover/background": { "kind": "fill", "value": "#ea580c", "ref": "primary-hover-color" },
    "button/primary/hover/border/color": { "kind": "stroke", "value": "#ea580c", "ref": "primary-hover-color" },
    "button/primary/hover/color": { "kind": "text", "value": "#431407", "ref": "primary-contrast-color" },
    "button/primary/active/background": { "kind": "fill", "value": "#c2410c", "ref": "primary-active-color" },
    "button/primary/active/border/color": { "kind": "stroke", "value": "#c2410c", "ref": "primary-active-color" },
    "button/primary/active/color": { "kind": "text", "value": "#431407", "ref": "primary-contrast-color" },
    "button/primary/focus/ring/color": { "kind": "stroke", "value": "#f58220", "ref": "primary-color" },
    "button/outlined/primary/hover/background": { "kind": "fill", "value": "#fff7ed", "ref": "primary-50" },
    "button/outlined/primary/active/background": { "kind": "fill", "value": "#ffedd5", "ref": "primary-100" },
    "button/text/primary/hover/background": { "kind": "fill", "value": "#fff7ed", "ref": "primary-50" },
    "button/text/primary/active/background": { "kind": "fill", "value": "#ffedd5", "ref": "primary-100" },
    "button/outlined/primary/border/color": { "kind": "stroke", "value": "#fed7aa", "ref": "primary-200" },
    "button/outlined/primary/color": { "kind": "text", "value": "#f58220", "ref": "primary-color" },
    "button/text/primary/color": { "kind": "text", "value": "#f58220", "ref": "primary-color" },
    "button/secondary/background": { "kind": "fill", "value": "#edf0f2", "ref": "surface-100" },
    "button/secondary/border/color": { "kind": "stroke", "value": "#edf0f2", "ref": "surface-100" },
    "button/secondary/color": { "kind": "text", "value": "#7d879c", "ref": "surface-600" },
    "button/secondary/hover/background": { "kind": "fill", "value": "#dee3e7", "ref": "surface-200" },
    "button/secondary/hover/border/color": { "kind": "stroke", "value": "#dee3e7", "ref": "surface-200" },
    "button/secondary/hover/color": { "kind": "text", "value": "#4b566b", "ref": "surface-700" },
    "button/secondary/active/background": { "kind": "fill", "value": "#c9d1d8", "ref": "surface-300" },
    "button/secondary/active/border/color": { "kind": "stroke", "value": "#c9d1d8", "ref": "surface-300" },
    "button/secondary/active/color": { "kind": "text", "value": "#5f6674", "ref": "surface-800" },
    "button/secondary/focus/ring/color": { "kind": "stroke", "value": "#7d879c", "ref": "surface-600" },
    "button/outlined/secondary/hover/background": { "kind": "fill", "value": "#fafafa", "ref": "surface-50" },
    "button/outlined/secondary/active/background": { "kind": "fill", "value": "#edf0f2", "ref": "surface-100" },
    "button/text/secondary/hover/background": { "kind": "fill", "value": "#fafafa", "ref": "surface-50" },
    "button/text/secondary/active/background": { "kind": "fill", "value": "#edf0f2", "ref": "surface-100" },
    "button/outlined/secondary/border/color": { "kind": "stroke", "value": "#dee3e7", "ref": "surface-200" },
    "button/outlined/secondary/color": { "kind": "text", "value": "#9da8b7", "ref": "surface-500" },
    "button/text/secondary/color": { "kind": "text", "value": "#9da8b7", "ref": "surface-500" },
    "button/success/background": { "kind": "fill", "value": "#22c55e", "ref": "green-500" },
    "button/success/border/color": { "kind": "stroke", "value": "#22c55e", "ref": "green-500" },
    "button/success/color": { "kind": "text", "value": "#ffffff" },
    "button/success/hover/background": { "kind": "fill", "value": "#16a34a", "ref": "green-600" },
    "button/success/hover/border/color": { "kind": "stroke", "value": "#16a34a", "ref": "green-600" },
    "button/success/hover/color": { "kind": "text", "value": "#ffffff" },
    "button/success/active/background": { "kind": "fill", "value": "#15803d", "ref": "green-700" },
    "button/success/active/border/color": { "kind": "stroke", "value": "#15803d", "ref": "green-700" },
    "button/success/active/color": { "kind": "text", "value": "#ffffff" },
    "button/success/focus/ring/color": { "kind": "stroke", "value": "#22c55e", "ref": "green-500" },
    "button/outlined/success/hover/background": { "kind": "fill", "value": "#f0fdf4", "ref": "green-50" },
    "button/outlined/success/active/background": { "kind": "fill", "value": "#dcfce7", "ref": "green-100" },
    "button/text/success/hover/background": { "kind": "fill", "value": "#f0fdf4", "ref": "green-50" },
    "button/text/success/active/background": { "kind": "fill", "value": "#dcfce7", "ref": "green-100" },
    "button/outlined/success/border/color": { "kind": "stroke", "value": "#bbf7d0", "ref": "green-200" },
    "button/outlined/success/color": { "kind": "text", "value": "#22c55e", "ref": "green-500" },
    "button/text/success/color": { "kind": "text", "value": "#22c55e", "ref": "green-500" },
    "button/info/background": { "kind": "fill", "value": "#0ea5e9", "ref": "sky-500" },
    "button/info/border/color": { "kind": "stroke", "value": "#0ea5e9", "ref": "sky-500" },
    "button/info/color": { "kind": "text", "value": "#ffffff" },
    "button/info/hover/background": { "kind": "fill", "value": "#0284c7", "ref": "sky-600" },
    "button/info/hover/border/color": { "kind": "stroke", "value": "#0284c7", "ref": "sky-600" },
    "button/info/hover/color": { "kind": "text", "value": "#ffffff" },
    "button/info/active/background": { "kind": "fill", "value": "#0369a1", "ref": "sky-700" },
    "button/info/active/border/color": { "kind": "stroke", "value": "#0369a1", "ref": "sky-700" },
    "button/info/active/color": { "kind": "text", "value": "#ffffff" },
    "button/info/focus/ring/color": { "kind": "stroke", "value": "#0ea5e9", "ref": "sky-500" },
    "button/outlined/info/hover/background": { "kind": "fill", "value": "#f0f9ff", "ref": "sky-50" },
    "button/outlined/info/active/background": { "kind": "fill", "value": "#e0f2fe", "ref": "sky-100" },
    "button/text/info/hover/background": { "kind": "fill", "value": "#f0f9ff", "ref": "sky-50" },
    "button/text/info/active/background": { "kind": "fill", "value": "#e0f2fe", "ref": "sky-100" },
    "button/outlined/info/border/color": { "kind": "stroke", "value": "#bae6fd", "ref": "sky-200" },
    "button/outlined/info/color": { "kind": "text", "value": "#0ea5e9", "ref": "sky-500" },
    "button/text/info/color": { "kind": "text", "value": "#0ea5e9", "ref": "sky-500" },
    "button/warn/background": { "kind": "fill", "value": "#f97316", "ref": "orange-500" },
    "button/warn/border/color": { "kind": "stroke", "value": "#f97316", "ref": "orange-500" },
    "button/warn/color": { "kind": "text", "value": "#ffffff" },
    "button/warn/hover/background": { "kind": "fill", "value": "#ea580c", "ref": "orange-600" },
    "button/warn/hover/border/color": { "kind": "stroke", "value": "#ea580c", "ref": "orange-600" },
    "button/warn/hover/color": { "kind": "text", "value": "#ffffff" },
    "button/warn/active/background": { "kind": "fill", "value": "#c2410c", "ref": "orange-700" },
    "button/warn/active/border/color": { "kind": "stroke", "value": "#c2410c", "ref": "orange-700" },
    "button/warn/active/color": { "kind": "text", "value": "#ffffff" },
    "button/warn/focus/ring/color": { "kind": "stroke", "value": "#f97316", "ref": "orange-500" },
    "button/outlined/warn/hover/background": { "kind": "fill", "value": "#fff7ed", "ref": "orange-50" },
    "button/outlined/warn/active/background": { "kind": "fill", "value": "#ffedd5", "ref": "orange-100" },
    "button/text/warn/hover/background": { "kind": "fill", "value": "#fff7ed", "ref": "orange-50" },
    "button/text/warn/active/background": { "kind": "fill", "value": "#ffedd5", "ref": "orange-100" },
    "button/outlined/warn/border/color": { "kind": "stroke", "value": "#fed7aa", "ref": "orange-200" },
    "button/outlined/warn/color": { "kind": "text", "value": "#f97316", "ref": "orange-500" },
    "button/text/warn/color": { "kind": "text", "value": "#f97316", "ref": "orange-500" },
    "button/help/background": { "kind": "fill", "value": "#a855f7", "ref": "purple-500" },
    "button/help/border/color": { "kind": "stroke", "value": "#a855f7", "ref": "purple-500" },
    "button/help/color": { "kind": "text", "value": "#ffffff" },
    "button/help/hover/background": { "kind": "fill", "value": "#9333ea", "ref": "purple-600" },
    "button/help/hover/border/color": { "kind": "stroke", "value": "#9333ea", "ref": "purple-600" },
    "button/help/hover/color": { "kind": "text", "value": "#ffffff" },
    "button/help/active/background": { "kind": "fill", "value": "#7e22ce", "ref": "purple-700" },
    "button/help/active/border/color": { "kind": "stroke", "value": "#7e22ce", "ref": "purple-700" },
    "button/help/active/color": { "kind": "text", "value": "#ffffff" },
    "button/help/focus/ring/color": { "kind": "stroke", "value": "#a855f7", "ref": "purple-500" },
    "button/outlined/help/hover/background": { "kind": "fill", "value": "#faf5ff", "ref": "purple-50" },
    "button/outlined/help/active/background": { "kind": "fill", "value": "#f3e8ff", "ref": "purple-100" },
    "button/text/help/hover/background": { "kind": "fill", "value": "#faf5ff", "ref": "purple-50" },
    "button/text/help/active/background": { "kind": "fill", "value": "#f3e8ff", "ref": "purple-100" },
    "button/outlined/help/border/color": { "kind": "stroke", "value": "#e9d5ff", "ref": "purple-200" },
    "button/outlined/help/color": { "kind": "text", "value": "#a855f7", "ref": "purple-500" },
    "button/text/help/color": { "kind": "text", "value": "#a855f7", "ref": "purple-500" },
    "button/danger/background": { "kind": "fill", "value": "#ef4444", "ref": "red-500" },
    "button/danger/border/color": { "kind": "stroke", "value": "#ef4444", "ref": "red-500" },
    "button/danger/color": { "kind": "text", "value": "#ffffff" },
    "button/danger/hover/background": { "kind": "fill", "value": "#dc2626", "ref": "red-600" },
    "button/danger/hover/border/color": { "kind": "stroke", "value": "#dc2626", "ref": "red-600" },
    "button/danger/hover/color": { "kind": "text", "value": "#ffffff" },
    "button/danger/active/background": { "kind": "fill", "value": "#b91c1c", "ref": "red-700" },
    "button/danger/active/border/color": { "kind": "stroke", "value": "#b91c1c", "ref": "red-700" },
    "button/danger/active/color": { "kind": "text", "value": "#ffffff" },
    "button/danger/focus/ring/color": { "kind": "stroke", "value": "#ef4444", "ref": "red-500" },
    "button/outlined/danger/hover/background": { "kind": "fill", "value": "#fef2f2", "ref": "red-50" },
    "button/outlined/danger/active/background": { "kind": "fill", "value": "#fee2e2", "ref": "red-100" },
    "button/text/danger/hover/background": { "kind": "fill", "value": "#fef2f2", "ref": "red-50" },
    "button/text/danger/active/background": { "kind": "fill", "value": "#fee2e2", "ref": "red-100" },
    "button/outlined/danger/border/color": { "kind": "stroke", "value": "#fecaca", "ref": "red-200" },
    "button/outlined/danger/color": { "kind": "text", "value": "#ef4444", "ref": "red-500" },
    "button/text/danger/color": { "kind": "text", "value": "#ef4444", "ref": "red-500" },
    "button/contrast/background": { "kind": "fill", "value": "#000000", "ref": "surface-950" },
    "button/contrast/border/color": { "kind": "stroke", "value": "#000000", "ref": "surface-950" },
    "button/contrast/color": { "kind": "text", "value": "#ffffff", "ref": "surface-0" },
    "button/contrast/hover/background": { "kind": "fill", "value": "#242020", "ref": "surface-900" },
    "button/contrast/hover/border/color": { "kind": "stroke", "value": "#242020", "ref": "surface-900" },
    "button/contrast/hover/color": { "kind": "text", "value": "#ffffff", "ref": "surface-0" },
    "button/contrast/active/background": { "kind": "fill", "value": "#5f6674", "ref": "surface-800" },
    "button/contrast/active/border/color": { "kind": "stroke", "value": "#5f6674", "ref": "surface-800" },
    "button/contrast/active/color": { "kind": "text", "value": "#ffffff", "ref": "surface-0" },
    "button/contrast/focus/ring/color": { "kind": "stroke", "value": "#000000", "ref": "surface-950" },
    "button/outlined/contrast/hover/background": { "kind": "fill", "value": "#fafafa", "ref": "surface-50" },
    "button/outlined/contrast/active/background": { "kind": "fill", "value": "#edf0f2", "ref": "surface-100" },
    "button/text/contrast/hover/background": { "kind": "fill", "value": "#fafafa", "ref": "surface-50" },
    "button/text/contrast/active/background": { "kind": "fill", "value": "#edf0f2", "ref": "surface-100" },
    "button/outlined/contrast/border/color": { "kind": "stroke", "value": "#4b566b", "ref": "surface-700" },
    "button/outlined/contrast/color": { "kind": "text", "value": "#000000", "ref": "surface-950" },
    "button/text/contrast/color": { "kind": "text", "value": "#000000", "ref": "surface-950" },
    "button/padding/x": { "kind": "space", "value": 20 },
    "button/padding/y": { "kind": "space", "value": 10 },
    "button/font/size": { "kind": "size", "value": 16, "ref": "form-field-font-size" },
    "button/sm/padding/x": { "kind": "space", "value": 14, "ref": "form-field-sm-padding-x" },
    "button/sm/padding/y": { "kind": "space", "value": 10, "ref": "form-field-sm-padding-y" },
    "button/sm/font/size": { "kind": "size", "value": 14, "ref": "form-field-sm-font-size" },
    "button/lg/padding/x": { "kind": "space", "value": 18, "ref": "form-field-lg-padding-x" },
    "button/lg/padding/y": { "kind": "space", "value": 14, "ref": "form-field-lg-padding-y" },
    "button/lg/font/size": { "kind": "size", "value": 18, "ref": "form-field-lg-font-size" },
    "button/gap": { "kind": "space", "value": 8 },
    "button/border/radius": { "kind": "radius", "value": 6, "ref": "border-radius-md" }
  };
  var BUTTON_FIXED = { "weight": 600, "disabledOpacity": 0.6, "ringWidth": 1, "ringOffset": 2 };

  // src/core/button.ts
  var SEVERITIES = ["primary", "secondary", "success", "info", "warn", "help", "danger", "contrast"];
  var VARIANTS = ["filled", "outlined", "text"];
  var SIZES = ["small", "normal", "large"];
  var STATES = ["normal", "hover", "active", "focus", "disabled"];
  var ICON_POS = ["left", "right"];
  var FONT = { family: "Poppins", styles: ["SemiBold", "Semi Bold"], lineHeight: 150 };
  var has = (t) => {
    var _a, _b;
    return ((_b = (_a = BUTTON[t]) == null ? void 0 : _a.value) != null ? _b : null) !== null;
  };
  function buttonSpec(severity, variant, size, state, iconPos = "left") {
    const st = state === "hover" || state === "active" ? `${state}/` : "";
    const z = size === "small" ? "sm/" : size === "large" ? "lg/" : "";
    const filled = variant === "filled";
    const own = filled ? `button/${severity}` : `button/${variant}/${severity}`;
    const background = `${own}/${st}background`;
    const border = filled ? `${own}/${st}border/color` : `${own}/border/color`;
    return __spreadProps(__spreadValues(__spreadValues({
      name: `severity=${severity}, variant=${variant}, size=${size}, state=${state}, iconPos=${iconPos}`,
      severity,
      variant,
      size,
      state,
      iconPos
    }, has(background) ? { background } : {}), has(border) ? { border } : {}), {
      color: filled ? `${own}/${st}color` : `${own}/color`,
      ring: `button/${severity}/focus/ring/color`,
      paddingX: `button/${z}padding/x`,
      paddingY: `button/${z}padding/y`,
      fontSize: `button/${z}font/size`
    });
  }
  var buttonSpecs = (severities, variants) => {
    const known3 = (all, some) => all.filter((x) => some.includes(x));
    return known3(SEVERITIES, severities).flatMap((s) => known3(VARIANTS, variants).flatMap((v) => SIZES.flatMap((z) => STATES.flatMap((st) => ICON_POS.map((p) => buttonSpec(s, v, z, st, p))))));
  };
  var tokenOf = (name) => {
    const t = BUTTON[name];
    if (!t) throw new Error(`"${name}" is not a button token`);
    return t;
  };
  var DESCRIPTION = [
    "PrimeNG Button (p-button), drawn from the shop theme DemoShopPreset by Token Bridge. Not the official PrimeNG kit.",
    'Code: <p-button label="Save" severity="danger" variant="outlined" size="small" />',
    'Icon: <p-button label="Save" icon="..." iconPos="right" />. "icon" switches it on, "icon name" says which one.',
    "Leave out in code: severity=primary, variant=filled, size=normal, iconPos=left. The state property is for design only, except disabled."
  ].join("\n");

  // src/core/package.ts
  var BUTTON_PACKAGE = {
    base: "button primeng",
    // The font of the shop. The kit's button follows the font of the kit.
    font: "font/family/sans",
    // The kit library and the file have variables with these names. The button must use those of the file.
    colors: [
      "button/primary/background",
      "button/primary/border/color",
      "button/primary/hover/background",
      "button/primary/hover/border/color",
      "button/primary/active/background",
      "button/primary/active/border/color",
      "button/outlined/primary/color",
      "button/outlined/primary/border/color",
      "button/outlined/primary/hover/background",
      "button/outlined/primary/active/background",
      "button/text/primary/color",
      "button/text/primary/hover/background",
      "button/text/primary/active/background",
      "button/link/color",
      "button/link/hover/color"
    ],
    sizes: [
      { title: "Small", name: "button primeng-small", token: "button/sm" },
      { title: "Large", name: "button primeng-large", token: "button/lg" }
    ]
  };
  var sizeTokens = (token) => ({ x: `${token}/padding/x`, y: `${token}/padding/y`, font: `${token}/font/size`, width: `${token}/icon/only/width` });
  function summary(list) {
    const by = /* @__PURE__ */ new Map();
    for (const { what, from, to } of list) {
      const key = [what, showValue(void 0, from), showValue(void 0, to)].join("|"), had = by.get(key);
      if (had) had.count++;
      else by.set(key, { what, from, to, count: 1 });
    }
    return [...by.values()];
  }

  // src/core/part-data.ts
  var PARTS = {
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

  // src/core/parts.ts
  var partOf = (name) => {
    const key = name.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(PARTS, key) ? PARTS[key] : void 0;
  };
  var clean = (s) => s.replace(/\s+/g, " ").trim().slice(0, 200);
  function partNote(part, use, shop) {
    const own = clean(use) !== part.use || clean(shop) !== part.shop;
    return [
      "Token Bridge: MDB part, to be replaced",
      `Use: ${clean(use)}`,
      ...clean(shop) ? [`Shop code: ${clean(shop)}`] : [],
      `Source: ${own ? "chosen by hand" : part.rule ? `Nx rule for ${part.rule}` : "suggestion, approved by hand"}`
    ].join("\n");
  }
  var NOTE = /^Token Bridge: [^\n]*(?:\n[^\n]*\S[^\n]*)*/m;
  var readNote = (description) => {
    var _a, _b;
    return (_b = (_a = NOTE.exec(description)) == null ? void 0 : _a[0]) != null ? _b : "";
  };
  function withNote(description, note) {
    if (NOTE.test(description)) return description.replace(NOTE, () => note);
    return description.trim() ? `${description.trimEnd()}

${note}` : note;
  }

  // src/core/plan.ts
  function filePalettes(vars) {
    var _a, _b;
    const out = {};
    for (const v of vars) {
      const m = /^(.+)\/(50|[1-9]00|950)$/.exec(v.name);
      if (m && isColor(v.value) && !v.isAlias && !v.remote) ((_b = out[_a = m[1]]) != null ? _b : out[_a] = {})[m[2]] = toHex(v.value);
    }
    for (const k of Object.keys(out)) if (Object.keys(out[k]).length < 5 || !out[k]["500"]) delete out[k];
    return out;
  }
  function coveredBy(token, vars) {
    var _a;
    if (token.tier === "semantic") return void 0;
    const want = token.type === "FLOAT" ? (_a = categoryOf({ name: token.name, collection: "" })) == null ? void 0 : _a.name : void 0;
    return vars.find((v) => {
      var _a2;
      return v.type === token.type && !v.isAlias && !v.remote && sameValue(void 0, v.value, token.value) && (token.type !== "FLOAT" || ((_a2 = categoryOf(v)) == null ? void 0 : _a2.name) === want);
    });
  }
  var GROUPS = [
    ["Spacing", /^spacing\//],
    ["Corner radius", /^border\/radius\//],
    ["Font sizes", /^font\/size\//],
    ["Line heights", /^font\/leading\//],
    ["Font weights", /^font\/weight\//]
  ];
  function standardPlan(vars, base2, primary, surface) {
    const mine = filePalettes(vars);
    const palettes = [.../* @__PURE__ */ new Set([surface, primary, "red"])].filter((p) => PALETTES[p] && !mine[p]);
    const local = new Map(vars.filter((v) => !v.remote).map((v) => [v.name, v]));
    const item = (group, token) => {
      const same2 = local.get(token.name);
      if (same2) return { group, token, status: same2.type === token.type && sameValue(void 0, same2.value, token.value) ? "covered" : "conflict", by: same2.name };
      const other = coveredBy(token, vars);
      return other ? { group, token, status: "covered", by: other.name } : { group, token, status: "missing" };
    };
    return [
      ...scaleTokens(base2).map((t) => item(GROUPS.find(([, re]) => re.test(t.name))[0], t)),
      ...[WHITE, ...paletteTokens(palettes)].map((t) => item("Color palettes", t)),
      ...semanticTokens(base2, primary, surface, mine).map((t) => item("Semantic roles", t))
    ];
  }

  // src/core/shadows.ts
  var L = (y, blur, spread, a) => ({ inner: false, x: 0, y, blur, spread, r: 0, g: 0, b: 0, a });
  var SHADOWS = [
    { name: "xs", layers: [L(1, 2, 0, 0.05)] },
    { name: "sm", layers: [L(1, 3, 0, 0.1), L(1, 2, -1, 0.1)] },
    { name: "md", layers: [L(4, 6, -1, 0.1), L(2, 4, -2, 0.1)] },
    { name: "lg", layers: [L(10, 15, -3, 0.1), L(4, 6, -4, 0.1)] },
    { name: "xl", layers: [L(20, 25, -5, 0.1), L(8, 10, -6, 0.1)] },
    { name: "2xl", layers: [L(25, 50, -12, 0.25)] }
  ];
  var NO_SHADOW = "none";
  var shadowNamed = (name) => SHADOWS.find((s) => s.name === name);
  var styleName = (name) => `shadow/${name}`;
  var n = (v) => Math.round(v * 100) / 100 || 0;
  var shadowCss = (layers2) => layers2.map((s) => `${s.inner ? "inset " : ""}${n(s.x)}px ${n(s.y)}px ${n(s.blur)}px ${n(s.spread)}px rgba(${[s.r, s.g, s.b].map((c) => Math.round(c * 255)).join()},${n(s.a)})`).sort().join(", ");
  var strength = (layers2) => layers2.reduce((m, s) => ({
    blur: Math.max(m.blur, s.blur),
    y: Math.max(m.y, Math.abs(s.y)),
    a: 1 - (1 - m.a) * (1 - s.a)
  }), { blur: 0, y: 0, a: 0 });
  function matchShadow(layers2, names2 = []) {
    const css = shadowCss(layers2);
    const same2 = SHADOWS.find((s) => shadowCss(s.layers) === css);
    if (same2) return { to: same2.name, exact: true, note: "Same look" };
    if (layers2.some((s) => s.inner)) return { to: null, exact: false, note: "Inner shadow; the shop has none" };
    if (layers2.some((s) => Math.max(s.r, s.g, s.b) - Math.min(s.r, s.g, s.b) > 0.25)) return { to: null, exact: false, note: "Colored shadow; choose one or leave it" };
    if (names2.length && names2.filter((x) => /\bcards?\b/i.test(x)).length * 2 > names2.length) return { to: NO_SHADOW, exact: false, note: "Cards in the shop have no shadow" };
    const own = strength(layers2);
    const far = (s) => {
      const o = strength(s);
      return Math.abs(Math.log((own.blur + 1) / (o.blur + 1))) + Math.abs(Math.log((own.y + 1) / (o.y + 1))) / 2 + Math.abs(own.a - o.a);
    };
    return { to: [...SHADOWS].sort((a, b) => far(a.layers) - far(b.layers))[0].name, exact: false, note: "Closest one; changes the look a little" };
  }

  // src/plugin/pace.ts
  var reasonOf = (e) => e instanceof Error ? e.message : String(e);
  var SLICE_MS = 50;
  var LONG_SLICE_MS = 500;
  function pacer(onPause = () => {
  }, slice = SLICE_MS) {
    let start = Date.now();
    return () => {
      if (Date.now() - start < slice) return void 0;
      onPause();
      return new Promise((r) => setTimeout(r, 0)).then(() => {
        start = Date.now();
      });
    };
  }

  // src/plugin/mains.ts
  function onPage(node) {
    let p = node;
    while (p && p.type !== "PAGE") p = p.parent;
    return !!p;
  }
  function instanceAt(node, swap2) {
    for (let n2 = swap2 ? node.parent : node; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.type === "INSTANCE") return n2;
    return null;
  }
  function mainAround(node) {
    var _a;
    for (let n2 = node; n2 && n2.type !== "PAGE"; n2 = n2.parent)
      if (n2.type === "COMPONENT") return ((_a = n2.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? n2.parent : n2;
    return null;
  }
  async function spotOf(start, swap2) {
    let node = start;
    for (let depth2 = 0; depth2 < 20; depth2++) {
      const inst = instanceAt(node, swap2);
      if (!inst) return { node, owner: mainAround(node) };
      const main = await inst.getMainComponentAsync();
      if (!main || !onPage(main)) throw new Error((main == null ? void 0 : main.remote) ? "Its component is in another file; bring it in with External first" : "Its component is missing; use External first");
      if (inst.id === node.id) {
        node = main;
        continue;
      }
      const source = await figma.getNodeByIdAsync(node.id.slice(node.id.lastIndexOf(";") + 1));
      let p = source;
      while (p && p.id !== main.id) p = p.parent;
      if (!source || source.removed || !p || source.id === node.id) throw new Error("Not found in its main component; change it by hand");
      node = source;
    }
    throw new Error("Not found in its main component; change it by hand");
  }
  function guard(node, swap2, approved2) {
    if (instanceAt(node, swap2)) throw new Error("Inside an instance; the plugin does not make overrides");
    const owner = mainAround(node);
    if (owner && !approved2.has(owner.id)) throw new Error("In a main component you did not tick");
  }
  async function locate(items, swap2, progress, cancelled2) {
    const plain4 = /* @__PURE__ */ new Set(), mains = /* @__PURE__ */ new Map();
    const rest = pacer(progress);
    const BATCH5 = 100;
    for (let i = 0; i < items.length; i += BATCH5) {
      const batch = items.slice(i, i + BATCH5);
      const spots = await Promise.all(batch.map(async (x) => {
        const n2 = await figma.getNodeByIdAsync(x.id);
        return n2 && !n2.removed ? spotOf(n2, swap2).catch(() => null) : null;
      }));
      for (const [k, s] of spots.entries()) {
        if (!s) continue;
        if (!s.owner) {
          plain4.add(s.node.id);
          continue;
        }
        let t = mains.get(s.owner.id);
        if (!t) mains.set(s.owner.id, t = { owner: s.owner, layers: /* @__PURE__ */ new Set(), what: /* @__PURE__ */ new Set(), parts: /* @__PURE__ */ new Set() });
        t.layers.add(s.node.id);
        t.what.add(batch[k].what);
        for (let n2 = s.node; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.type === "COMPONENT") {
          t.parts.add(n2);
          break;
        }
      }
      await rest();
      if (cancelled2()) return null;
    }
    return { plain: plain4.size, mains: [...mains.values()].sort((a, b) => b.layers.size - a.layers.size) };
  }

  // src/plugin/scan.ts
  var PADDING = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
  var CORNERS = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
  var SEGMENT_FIELDS = [
    "fontName",
    "fontSize",
    "fontWeight",
    "lineHeight",
    "letterSpacing",
    "fills",
    "textStyleId",
    "fillStyleId",
    "boundVariables"
  ];
  var FRAME_LIKE = ["FRAME", "COMPONENT", "INSTANCE", "SECTION", "COMPONENT_SET"];
  var segmentsOf = (node, start, end) => start === void 0 ? node.getStyledTextSegments([...SEGMENT_FIELDS]) : node.getStyledTextSegments([...SEGMENT_FIELDS], start, end);
  var seenPaint = (p) => p.visible !== false && p.opacity !== 0;
  var paintValue = (p) => {
    var _a;
    return { r: p.color.r, g: p.color.g, b: p.color.b, a: (_a = p.opacity) != null ? _a : 1 };
  };
  function isLocked(node) {
    for (let n2 = node; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.locked) return true;
    return false;
  }
  var TOP = { locked: false, inInstance: false, names: [] };
  var within = (node, parent) => ({
    locked: parent.locked || node.locked,
    inInstance: parent.inInstance || node.type === "INSTANCE",
    // The layer's own name and its two nearest parents: enough to tell a field from a card.
    names: [node.name, ...parent.names.slice(0, 2)]
  });
  function placeOf(node) {
    const path = [];
    for (let n2 = node; n2 && n2.type !== "PAGE" && n2.type !== "DOCUMENT"; n2 = n2.parent) path.push(n2);
    return path.reduceRight((place2, n2) => within(n2, place2), TOP);
  }
  function readNode(node, opt, usages2, notices2, place2 = placeOf(node)) {
    var _a, _b, _c;
    if (node.type === "COMPONENT_SET") return;
    const n2 = node;
    const base2 = {
      nodeId: node.id,
      nodeName: (_a = place2.names[0]) != null ? _a : "",
      hints: hintsOf(place2.names.join(" | ")),
      locked: place2.locked,
      inInstance: place2.inInstance,
      missingFont: node.type === "TEXT" && node.hasMissingFont
    };
    const reasons = /* @__PURE__ */ new Set();
    const add = (kind, scope, field, value, linked, extra = {}) => {
      if (linked && !opt.linked) return;
      if (value === 0 && !opt.linked) return;
      usages2.push(__spreadValues(__spreadValues(__spreadProps(__spreadValues({}, base2), { kind, scope, field, value }), linked ? { linked } : {}), extra));
    };
    const paints2 = (list, styleId, kind, scope, field, extra = {}) => {
      if (!Array.isArray(list)) return;
      if (styleId && !opt.linked) return;
      list.forEach((p, paintIndex) => {
        var _a2, _b2;
        if (!seenPaint(p)) return;
        if (p.type === "SOLID") add(kind, scope, field, paintValue(p), styleId ? "style" : (_b2 = (_a2 = p.boundVariables) == null ? void 0 : _a2.color) == null ? void 0 : _b2.id, __spreadValues({ paintIndex }, extra));
        else if (p.type.startsWith("GRADIENT") && !p.gradientStops.every((s) => {
          var _a3;
          return (_a3 = s.boundVariables) == null ? void 0 : _a3.color;
        }))
          reasons.add("Gradient with unlinked colors: link its stops by hand");
      });
    };
    const links = n2.boundVariables;
    const bound = (field) => {
      var _a2;
      return (_a2 = links == null ? void 0 : links[field]) == null ? void 0 : _a2.id;
    };
    if (node.type === "TEXT") {
      if (node.hasMissingFont) reasons.add("Uses a font that is not available here, so its text cannot be changed");
      for (const s of segmentsOf(node)) {
        const range = { start: s.start, end: s.end, weight: s.characters.length };
        const b = (_b = s.boundVariables) != null ? _b : {};
        const link2 = (f) => {
          var _a2;
          return s.textStyleId ? "style" : (_a2 = b[f]) == null ? void 0 : _a2.id;
        };
        add("font-family", "FONT_FAMILY", "fontFamily", s.fontName.family, link2("fontFamily"), range);
        add("font-size", "FONT_SIZE", "fontSize", s.fontSize, link2("fontSize"), range);
        add("font-weight", "FONT_WEIGHT", "fontWeight", s.fontWeight, (_c = link2("fontWeight")) != null ? _c : link2("fontStyle"), range);
        for (const [kind, scope, field, v] of [
          ["line-height", "LINE_HEIGHT", "lineHeight", s.lineHeight],
          ["letter-spacing", "LETTER_SPACING", "letterSpacing", s.letterSpacing]
        ]) {
          if (v.unit === "PIXELS") add(kind, scope, field, v.value, link2(field), range);
          else if (v.unit === "PERCENT" && v.value !== 0 && !link2(field))
            reasons.add(`${kind === "line-height" ? "Line height" : "Letter spacing"} is ${Math.round(v.value * 100) / 100}%; variables hold pixels, so set it in a text style or in px`);
        }
        paints2(s.fills, s.fillStyleId, "text-color", "TEXT_FILL", "fills", range);
      }
    } else if ("fills" in n2) {
      paints2(n2.fills, n2.fillStyleId, "fill", FRAME_LIKE.includes(node.type) ? "FRAME_FILL" : "SHAPE_FILL", "fills");
    }
    if ("strokes" in n2) paints2(n2.strokes, n2.strokeStyleId, "stroke", "STROKE_COLOR", "strokes");
    if (n2.layoutMode && n2.layoutMode !== "NONE") {
      for (const f of PADDING) add("padding", "GAP", f, n2[f], bound(f));
      if (n2.layoutMode === "GRID") {
        for (const f of ["gridRowGap", "gridColumnGap"]) add("gap", "GAP", f, n2[f], bound(f));
      } else {
        if (n2.primaryAxisAlignItems !== "SPACE_BETWEEN") add("gap", "GAP", "itemSpacing", n2.itemSpacing, bound("itemSpacing"));
        if (n2.layoutWrap === "WRAP" && typeof n2.counterAxisSpacing === "number" && n2.counterAxisAlignContent !== "SPACE_BETWEEN")
          add("gap", "GAP", "counterAxisSpacing", n2.counterAxisSpacing, bound("counterAxisSpacing"));
      }
    }
    if ("topLeftRadius" in n2) for (const f of CORNERS) add("radius", "CORNER_RADIUS", f, n2[f], bound(f));
    else if (typeof n2.cornerRadius === "number") add("radius", "CORNER_RADIUS", "cornerRadius", n2.cornerRadius, bound("cornerRadius"));
    for (const message of reasons) notices2.push({ nodeId: base2.nodeId, nodeName: base2.nodeName, message });
  }
  async function scan(roots, opt, progress, cancelled2) {
    const out = { usages: [], notices: [], layers: 0, ids: /* @__PURE__ */ new Set(), cancelled: false };
    const above = (n2) => n2.parent && n2.parent.type !== "PAGE" && n2.parent.type !== "DOCUMENT" ? placeOf(n2.parent) : TOP;
    const stack = roots.map((node) => ({ node, parent: above(node) })).reverse();
    const rest = pacer(() => progress(out.layers));
    while (stack.length) {
      if (cancelled2()) return __spreadProps(__spreadValues({}, out), { cancelled: true });
      const { node, parent } = stack.pop();
      if (node.removed || out.ids.has(node.id) || !opt.hidden && !node.visible) continue;
      out.ids.add(node.id);
      const place2 = within(node, parent);
      readNode(node, opt, out.usages, out.notices, place2);
      out.layers++;
      if (opt.deep && "children" in node && node.type !== "BOOLEAN_OPERATION") {
        const children = node.children;
        for (let i = children.length - 1; i >= 0; i--) stack.push({ node: children[i], parent: place2 });
      }
      await rest();
    }
    return out;
  }
  function valuesOf(node) {
    const now = [];
    readNode(node, { hidden: true, linked: true, deep: false }, now, [], TOP);
    return now;
  }
  function currentValue(now, u) {
    const hits = now.filter((x) => x.field === u.field && x.paintIndex === u.paintIndex && (u.start === void 0 || x.start < u.end && x.end > u.start));
    if (!hits.length) return void 0;
    const key = (v) => isColor(v) ? JSON.stringify(v) : v;
    return hits.every((h) => key(h.value) === key(hits[0].value)) ? hits[0].value : void 0;
  }

  // src/plugin/variables.ts
  var TYPES = ["COLOR", "FLOAT", "STRING"];
  var isAlias = (v) => typeof v === "object" && v !== null && v.type === "VARIABLE_ALIAS";
  var plain = (v) => {
    var _a;
    if (typeof v === "object" && v !== null) {
      const c = v;
      return { r: c.r, g: c.g, b: c.b, a: (_a = c.a) != null ? _a : 1 };
    }
    return v;
  };
  var VariableStore = class {
    constructor() {
      this.infos = [];
      /** Variable id → name of the variable it points at. */
      this.aliases = /* @__PURE__ */ new Map();
      this.live = /* @__PURE__ */ new Map();
      this.collections = /* @__PURE__ */ new Map();
    }
    get(id) {
      return this.live.get(id);
    }
    async collection(id) {
      var _a;
      if (!this.collections.has(id)) this.collections.set(id, await figma.variables.getVariableCollectionByIdAsync(id));
      return (_a = this.collections.get(id)) != null ? _a : null;
    }
    async resolve(v, depth2 = 0) {
      var _a;
      const c = await this.collection(v.variableCollectionId);
      const raw = (_a = c && v.valuesByMode[c.defaultModeId]) != null ? _a : Object.values(v.valuesByMode)[0];
      if (!isAlias(raw)) return raw === void 0 ? void 0 : plain(raw);
      const next = depth2 < 10 ? await figma.variables.getVariableByIdAsync(raw.id) : null;
      if (!next) return void 0;
      if (depth2 === 0) this.aliases.set(v.id, next.name);
      return this.resolve(next, depth2 + 1);
    }
    /** Takes in one variable. Types and values the plugin cannot use are left out. */
    async add(v) {
      var _a, _b;
      if (this.live.has(v.id) || !TYPES.includes(v.resolvedType)) return;
      const value = await this.resolve(v);
      if (value === void 0) return;
      const c = await this.collection(v.variableCollectionId);
      this.live.set(v.id, v);
      this.infos.push({
        id: v.id,
        name: v.name,
        collection: (_a = c == null ? void 0 : c.name) != null ? _a : "",
        type: v.resolvedType,
        value,
        isAlias: this.aliases.has(v.id),
        scopes: [...v.scopes],
        remote: v.remote,
        modes: (_b = c == null ? void 0 : c.modes.length) != null ? _b : 1,
        codeSyntax: v.codeSyntax.WEB
      });
    }
    /** Reads local variables again; library variables already loaded are kept. */
    async refresh() {
      const remote = [...this.live.values()].filter((v) => v.remote);
      this.live.clear();
      this.collections.clear();
      this.aliases.clear();
      this.infos = [];
      for (const v of await figma.variables.getLocalVariablesAsync()) await this.add(v);
      for (const v of remote) await this.add(v);
    }
    /** Adds library variables the scanned layers already use. */
    async addLinked(usages2) {
      for (const id of new Set(usages2.map((u) => u.linked).filter((x) => !!x && x !== "style"))) {
        if (this.live.has(id)) continue;
        const v = await figma.variables.getVariableByIdAsync(id);
        if (v) await this.add(v);
      }
    }
    /** Loads the variables of the libraries the file uses. Slow, so only when asked. */
    async addLibraries(progress) {
      const keys = [];
      for (const c of await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync())
        for (const v of await figma.teamLibrary.getVariablesInLibraryCollectionAsync(c.key))
          if (TYPES.includes(v.resolvedType)) keys.push(v.key);
      let count2 = 0, failed = 0;
      for (let i = 0; i < keys.length; i += 20) {
        const got = await Promise.all(keys.slice(i, i + 20).map((k) => figma.variables.importVariableByKeyAsync(k).catch(() => null)));
        for (const v of got) {
          if (v) {
            await this.add(v);
            count2++;
          } else failed++;
        }
        progress(Math.min(i + 20, keys.length), keys.length);
      }
      return { count: count2, failed };
    }
    /** Finds the token in the file or creates it, together with anything it points at. */
    async ensure(token, all) {
      var _a;
      const found = this.infos.find((v2) => !v2.remote && v2.name === token.name);
      if (found) {
        if (found.type === token.type && sameValue(void 0, found.value, token.value)) return this.live.get(found.id);
        throw new Error(`"${token.name}" already exists with another value`);
      }
      const covered = coveredBy(token, this.infos);
      if (covered) return this.live.get(covered.id);
      let value = token.value;
      if (token.alias) {
        const target = all.get(token.alias);
        const known3 = this.infos.find((v2) => !v2.remote && v2.name === token.alias);
        const to = target ? await this.ensure(target, all) : known3 && this.live.get(known3.id);
        if (!to) throw new Error(`"${token.alias}" is missing`);
        value = figma.variables.createVariableAlias(to);
      }
      const wanted = token.tier === "semantic" ? "Semantic" : "Primitives";
      const same2 = (n2) => n2.trim().toLowerCase().replace(/s$/, "") === wanted.toLowerCase().replace(/s$/, "");
      const home2 = (_a = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => same2(c.name))) != null ? _a : figma.variables.createVariableCollection(wanted);
      const v = figma.variables.createVariable(token.name, home2, token.type);
      try {
        for (const m of home2.modes) v.setValueForMode(m.modeId, value);
        v.scopes = token.scopes;
        v.setVariableCodeSyntax("WEB", token.code);
      } catch (e) {
        v.remove();
        throw e;
      }
      this.collections.set(home2.id, home2);
      await this.add(v);
      return v;
    }
    /** Improves one variable. Everything linked to it stays linked. */
    async fix(f) {
      const v = this.live.get(f.id);
      if (!v) throw new Error("Variable no longer exists");
      if (f.type === "rename") v.name = f.to;
      else if (f.type === "scopes") v.scopes = f.scopes;
      else {
        const to = this.live.get(f.targetId);
        const c = await this.collection(v.variableCollectionId);
        if (!to || !c) throw new Error("Variable no longer exists");
        v.setValueForMode(c.defaultModeId, figma.variables.createVariableAlias(to));
      }
    }
  };

  // src/plugin/apply.ts
  var solid = (v) => isColor(v) ? __spreadProps(__spreadValues({}, v), { a: 1 }) : v;
  var loaded = /* @__PURE__ */ new Map();
  function loadFont(font) {
    const key = `${font.family}|${font.style}`;
    let p = loaded.get(key);
    if (!p) {
      p = figma.loadFontAsync(font);
      loaded.set(key, p);
      p.catch(() => loaded.delete(key));
    }
    return p;
  }
  var fonts;
  async function loadFamily(family) {
    const list = (await (fonts != null ? fonts : fonts = figma.listAvailableFontsAsync())).filter((f) => f.fontName.family === family);
    if (!list.length) throw new Error(`Font "${family}" is not available here`);
    await Promise.all(list.map((f) => loadFont(f.fontName)));
  }
  var LOOK = ["fontName", "fontSize", "lineHeight", "letterSpacing"];
  var look = (node, u) => JSON.stringify(node.getStyledTextSegments([...LOOK], u.start, u.end).map((s) => [s.start, s.end, s.fontName, s.fontSize, s.lineHeight, s.letterSpacing]));
  async function loadFonts(node, field, to, exact) {
    const used = node.getStyledTextSegments(["fontName"]).map((s) => s.fontName);
    await Promise.all(used.map(loadFont));
    if (!exact && field === "fontFamily") await loadFamily(to);
    if (!exact && field === "fontWeight") for (const f of new Set(used.map((x) => x.family))) await loadFamily(f);
  }
  function linkText(node, u, variable, exact) {
    const field = u.field;
    const before = exact ? node.getStyledTextSegments([...LOOK]) : [];
    const was = exact ? look(node, u) : "";
    node.setRangeBoundVariable(u.start, u.end, field, variable);
    if (!exact || look(node, u) === was) return;
    node.setRangeBoundVariable(u.start, u.end, field, null);
    for (const s of before) {
      const a = Math.max(s.start, u.start), b = Math.min(s.end, u.end);
      if (a >= b) continue;
      node.setRangeFontName(a, b, s.fontName);
      node.setRangeFontSize(a, b, s.fontSize);
      node.setRangeLineHeight(a, b, s.lineHeight);
      node.setRangeLetterSpacing(a, b, s.letterSpacing);
    }
    throw new Error("Linking would have changed the font, so it was undone");
  }
  function linkPaint(paints2, index, variable) {
    return paints2.map((p, i) => {
      var _a;
      if (i !== index || p.type !== "SOLID") return p;
      return __spreadProps(__spreadValues({}, figma.variables.setBoundVariableForPaint(p, "color", variable)), { opacity: (_a = p.opacity) != null ? _a : 1 });
    });
  }
  function link(node, now, u, variable, to, exact) {
    const value = currentValue(now, u);
    if (value === void 0 || !sameValue(u.kind, value, u.value)) throw new Error("Changed since the scan");
    if (exact && !sameValue(u.kind, solid(value), to)) throw new Error("The variable has another value in this layer's mode");
    if (u.field === "fills" && node.type === "TEXT") {
      for (const s of segmentsOf(node, u.start, u.end))
        node.setRangeFills(Math.max(s.start, u.start), Math.min(s.end, u.end), linkPaint(s.fills, u.paintIndex, variable));
    } else if (u.field === "fills" || u.field === "strokes") {
      const n2 = node;
      n2[u.field] = linkPaint(n2[u.field], u.paintIndex, variable);
    } else if (node.type === "TEXT") {
      linkText(node, u, variable, exact);
    } else {
      node.setBoundVariable(u.field, variable);
    }
  }
  async function linkLayer(node, usages2, variable, exact, skip) {
    if (isLocked(node)) throw new Error("Layer is locked");
    if (node.type === "TEXT" && node.hasMissingFont) throw new Error("Font is not available here");
    const to = plain(variable.resolveForConsumer(node).value);
    if (node.type === "TEXT" && usages2[0].field !== "fills" && usages2[0].field !== "strokes") {
      await loadFonts(node, usages2[0].field, to, exact);
      if (node.removed) throw new Error("Layer no longer exists");
    }
    const now = valuesOf(node);
    let done = 0;
    for (const u of usages2) {
      try {
        link(node, now, u, variable, to, exact);
        done++;
      } catch (e) {
        skip(u, reasonOf(e));
      }
    }
    return done;
  }
  var BATCH = 100;
  function inMain(source, usages2, variable) {
    const now = valuesOf(source);
    const hits = /* @__PURE__ */ new Set();
    for (const u of usages2) {
      const alike2 = now.filter((x) => x.kind === u.kind && x.field === u.field && x.paintIndex === u.paintIndex);
      const open2 = alike2.filter((x) => x.linked === u.linked && sameValue(u.kind, x.value, u.value));
      if (!open2.length && !alike2.some((x) => x.linked === variable.id)) throw new Error("This instance was changed by hand; its main component has another value");
      for (const x of open2) if (x.linked !== variable.id) hits.add(x);
    }
    return [...hits];
  }
  async function linkAll(usages2, variable, opt, step2 = async () => false) {
    const out = { done: 0, skipped: [], touched: [], followed: 0, stopped: false };
    const skip = (u, reason) => {
      out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason });
    };
    const layers2 = /* @__PURE__ */ new Map();
    for (const u of [...usages2.filter((x) => !x.inInstance), ...usages2.filter((x) => x.inInstance)]) {
      const list = layers2.get(u.nodeId);
      if (list) list.push(u);
      else layers2.set(u.nodeId, [u]);
    }
    const all = [...layers2];
    for (let i = 0; i < all.length; i += BATCH) {
      const batch = all.slice(i, i + BATCH);
      const nodes = await Promise.all(batch.map(([id]) => figma.getNodeByIdAsync(id)));
      for (const [k, [, list]] of batch.entries()) {
        try {
          let node = nodes[k], todo = list;
          if (!node || node.removed) throw new Error("Layer no longer exists");
          if (list[0].inInstance) {
            node = (await spotOf(node, false)).node;
            guard(node, false, opt.mains);
            todo = inMain(node, list, variable);
            if (!todo.length) out.followed += list.length;
          }
          guard(node, false, opt.mains);
          const done = todo.length ? await linkLayer(node, todo, variable, opt.exact, skip) : 0;
          out.done += done;
          if (done) out.touched.push(node);
        } catch (e) {
          for (const u of list) skip(u, reasonOf(e));
        }
        if (await step2(list.length)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      }
    }
    return out;
  }

  // src/plugin/home.ts
  async function homeFrame(id, name, width) {
    const old = id ? await figma.getNodeByIdAsync(id) : null;
    if (old && !old.removed && old.type === "FRAME") {
      let p = old;
      while (p && p.type !== "PAGE") p = p.parent;
      await (p == null ? void 0 : p.loadAsync());
      return old;
    }
    const frame = figma.createFrame();
    frame.name = name;
    try {
      const page = figma.createPage();
      page.name = name;
      page.appendChild(frame);
    } catch (e) {
      const others = figma.currentPage.children.filter((n2) => n2.id !== frame.id);
      frame.x = Math.max(0, ...others.map((n2) => n2.x + n2.width)) + 200;
    }
    frame.layoutMode = "HORIZONTAL";
    frame.layoutWrap = "WRAP";
    frame.itemSpacing = frame.counterAxisSpacing = 24;
    frame.paddingLeft = frame.paddingRight = frame.paddingTop = frame.paddingBottom = 24;
    frame.resize(width, 100);
    frame.primaryAxisSizingMode = "FIXED";
    frame.counterAxisSizingMode = "AUTO";
    return frame;
  }

  // src/core/sources.ts
  var settingName = (name) => name.replace(/#[^#]*$/, "").trim().toLowerCase();
  var sameName = (a, b) => clean2(a) === clean2(b);
  var clean2 = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
  var PLAIN = /^(default|false|none|normal|enabled|off|no)$/i;
  var tidy = (s) => new Map(Object.entries(s).map(([k, v]) => [settingName(k), v]));
  function pickVariant(from, usual, variants) {
    var _a;
    const want = [...tidy(from)], normal = tidy(usual), have = variants.map(tidy);
    const equal = (v, k, x) => v.has(k) && clean2(v.get(k)) === clean2(x);
    const score = have.map((v) => want.filter(([k, x]) => equal(v, k, x)).length);
    const index = Math.max(0, score.indexOf(Math.max(...score)));
    const best = (_a = have[index]) != null ? _a : /* @__PURE__ */ new Map();
    const lost = want.filter(([k, x]) => !equal(best, k, x) && (best.has(k) || !PLAIN.test(x.trim()) && normal.get(k) !== x));
    return { index, lost: lost.map(([k, x]) => `${k} "${x}"`) };
  }
  function pairTexts(before, after) {
    const rest = [...after], open2 = [], pairs = [];
    for (const b of before) {
      const i = rest.findIndex((a) => sameName(a.name, b.name));
      if (i < 0) open2.push(b);
      else pairs.push([b.text, rest.splice(i, 1)[0]]);
    }
    if (open2.length !== rest.length) return { pairs, lost: open2.map((o) => o.text), extra: rest };
    open2.forEach((o, i) => pairs.push([o.text, rest[i]]));
    return { pairs, lost: [], extra: [] };
  }

  // src/plugin/settings.ts
  var definitionsOf = (o) => {
    var _a;
    try {
      return (_a = o.componentPropertyDefinitions) != null ? _a : {};
    } catch (e) {
      return {};
    }
  };
  var find = (d, name, type) => Object.keys(d).find((k) => d[k].type === type && settingName(k) === settingName(name));
  function* sameLayers(from, to) {
    if (from.type === "INSTANCE" || !("children" in from) || !("children" in to) || from.children.length !== to.children.length) return;
    for (let i = 0; i < from.children.length; i++) {
      const a = from.children[i], b = to.children[i];
      if (a.type !== b.type || a.name !== b.name) continue;
      yield [a, b];
      yield* __yieldStar(sameLayers(a, b));
    }
  }
  async function keepSettings(from, to, variants) {
    var _a, _b, _c, _d;
    const wanted = Object.entries(definitionsOf(from)).filter(([, d]) => d.type !== "VARIANT");
    if (!wanted.length) return;
    const pairs = variants.flatMap(([a, b]) => [...sameLayers(a, b)]);
    const names2 = /* @__PURE__ */ new Map();
    for (const [name, d] of wanted) {
      let value = d.defaultValue;
      if (d.type === "INSTANCE_SWAP") {
        const spot = (_a = pairs.find(([a]) => {
          var _a2;
          return ((_a2 = a.componentPropertyReferences) == null ? void 0 : _a2.mainComponent) === name;
        })) == null ? void 0 : _a[1];
        const main = (spot == null ? void 0 : spot.type) === "INSTANCE" ? await spot.getMainComponentAsync() : null;
        if (main) value = main.id;
      }
      try {
        names2.set(name, (_b = find(definitionsOf(to), name, d.type)) != null ? _b : to.addComponentProperty(name.replace(/#[^#]*$/, ""), d.type, value));
      } catch (e) {
      }
    }
    for (const [a, b] of pairs) {
      const add = {};
      for (const [field, name] of Object.entries((_c = a.componentPropertyReferences) != null ? _c : {})) {
        const mine = names2.get(name);
        if (mine && !((_d = b.componentPropertyReferences) == null ? void 0 : _d[field])) add[field] = mine;
      }
      if (!Object.keys(add).length) continue;
      try {
        if (b.type === "TEXT" && !b.hasMissingFont) await Promise.all(b.getStyledTextSegments(["fontName"]).map((s) => figma.loadFontAsync(s.fontName)));
        b.componentPropertyReferences = __spreadValues(__spreadValues({}, b.componentPropertyReferences), add);
      } catch (e) {
      }
    }
  }

  // src/plugin/sources.ts
  var nothingFound = () => ({ groups: /* @__PURE__ */ new Map(), seen: /* @__PURE__ */ new Set() });
  var BATCH2 = 100;
  var WHOLE_SET = 100;
  var ownerOf = (c) => {
    var _a;
    return ((_a = c.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? c.parent : c;
  };
  var isNested = (node) => {
    for (let n2 = node.parent; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.type === "INSTANCE") return true;
    return false;
  };
  async function sourceOf(node) {
    if (node.type === "FRAME") {
      const d = node.detachedInfo;
      return d ? { key: `detached|${d.type === "local" ? d.componentId : d.componentKey}`, name: node.name, origin: "detached", owner: null } : null;
    }
    if (node.type !== "INSTANCE") return null;
    const main = await node.getMainComponentAsync();
    if (!main) return { key: `missing|${node.name}`, name: node.name, origin: "missing", owner: null };
    if (!main.remote && onPage(main)) return null;
    const owner = ownerOf(main);
    return { key: main.remote ? owner.key : owner.id, name: owner.name, origin: main.remote ? "library" : "deleted", owner, main };
  }
  async function findSources(roots, found, progress, cancelled2) {
    const rest = pacer(() => progress(found.seen.size));
    for (const root of roots) {
      if (root.removed) continue;
      const all = [root, ..."findAllWithCriteria" in root ? root.findAllWithCriteria({ types: ["INSTANCE", "FRAME"] }) : []];
      for (let i = 0; i < all.length; i += BATCH2) {
        const batch = all.slice(i, i + BATCH2).filter((n2) => !n2.removed);
        const from = await Promise.all(batch.map(sourceOf));
        for (const [k, node] of batch.entries()) {
          const f = from[k];
          if (!f || node.removed || found.seen.has(node.id)) continue;
          found.seen.add(node.id);
          let g = found.groups.get(f.key);
          if (!g) found.groups.set(f.key, g = { key: f.key, name: f.name, origin: f.origin, owner: f.owner, mains: /* @__PURE__ */ new Map(), uses: [] });
          if (f.main) g.mains.set(f.main.id, f.main);
          g.uses.push({ nodeId: node.id, nodeName: node.name, nested: isNested(node), locked: isLocked(node) });
        }
        await rest();
        if (cancelled2()) return true;
      }
    }
    return false;
  }
  async function localComponents(progress, cancelled2) {
    var _a;
    const out = [];
    const pages = figma.root.children;
    for (const [i, page] of pages.entries()) {
      progress(i + 1, pages.length);
      await page.loadAsync();
      for (const node of page.findAllWithCriteria({ types: ["COMPONENT", "COMPONENT_SET"] }))
        if (((_a = node.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET") out.push({ node, page: page.name });
      if (cancelled2()) return null;
    }
    return out;
  }
  function settingsOf(c) {
    var _a;
    try {
      return (_a = c.variantProperties) != null ? _a : {};
    } catch (e) {
      return {};
    }
  }
  function variantsOf(owner) {
    if (owner.type === "COMPONENT") return [owner];
    const all = owner.children.filter((c) => c.type === "COMPONENT");
    let first;
    try {
      first = owner.defaultVariant;
    } catch (e) {
    }
    return first ? [first, ...all.filter((c) => c.id !== first.id)] : all;
  }
  function variantFor(main, owner) {
    const variants = variantsOf(owner);
    if (!main) return { component: variants[0], lost: [] };
    const usual = variantsOf(ownerOf(main))[0];
    const { index, lost } = pickVariant(settingsOf(main), usual ? settingsOf(usual) : {}, variants.map(settingsOf));
    return { component: variants[index], lost };
  }
  var lostIn = (g, owner) => [...new Set([...g.mains.values()].flatMap((m) => variantFor(m, owner).lost))];
  var SPACE = "token_bridge";
  var KEY = "copies";
  var HOME = "Components from libraries";
  function known() {
    try {
      return __spreadValues({ ids: {} }, JSON.parse(figma.root.getSharedPluginData(SPACE, KEY) || "{}"));
    } catch (e) {
      return { ids: {} };
    }
  }
  function suggestLocal(g, locals) {
    const copy = known().ids[g.key];
    const made = locals.find((l) => l.node.id === copy || g.key === `detached|${l.node.id}` || l.node.type === "COMPONENT_SET" && l.node.children.some((c) => g.key === `detached|${c.id}`));
    if (made && !lostIn(g, made.node).length) return { to: made.node.id, note: "" };
    const named = locals.filter((l) => sameName(l.node.name, g.name));
    const fit2 = named.filter((l) => !lostIn(g, l.node).length);
    const shared = (l) => {
      const own = new Set([...g.mains.values()].flatMap((m) => Object.keys(settingsOf(m)).map(settingName)));
      return Object.keys(settingsOf(variantsOf(l.node)[0])).filter((k) => own.has(settingName(k))).length;
    };
    const best = fit2.sort((a, b) => shared(b) - shared(a))[0];
    if (best) return { to: best.node.id, note: fit2.length > 1 ? `${fit2.length} components in this file have this name` : "" };
    return { to: "", note: named.length ? `"${named[0].node.name}" in this file has no ${lostIn(g, named[0].node).slice(0, 3).join(", ")}` : "" };
  }
  function copyOne(main) {
    let copy = null;
    try {
      copy = main.clone();
      if (copy.type === "COMPONENT" && !copy.remote) return copy;
    } catch (e) {
    }
    copy == null ? void 0 : copy.remove();
    const frame = main.createInstance().detachInstance();
    try {
      const made = figma.createComponentFromNode(frame);
      made.name = main.name;
      made.description = main.description;
      return made;
    } catch (e) {
      if (!frame.removed) frame.remove();
      throw e;
    }
  }
  function copySet(set, used, home2) {
    if (set.children.length <= WHOLE_SET) {
      let copy = null;
      try {
        copy = set.clone();
        if (copy.type === "COMPONENT_SET" && !copy.remote) {
          home2.appendChild(copy);
          return copy;
        }
      } catch (e) {
      }
      if (copy && !copy.removed) copy.remove();
    }
    const from = set.children.length <= WHOLE_SET ? set.children.filter((c) => c.type === "COMPONENT") : used;
    const parts2 = [];
    try {
      for (const c of from) {
        const part = copyOne(c);
        parts2.push(part);
        home2.appendChild(part);
      }
      const made = figma.combineAsVariants(parts2, home2);
      made.name = set.name;
      made.description = set.description;
      made.layoutMode = "HORIZONTAL";
      made.layoutWrap = "WRAP";
      made.itemSpacing = made.counterAxisSpacing = 24;
      made.paddingLeft = made.paddingRight = made.paddingTop = made.paddingBottom = 24;
      made.resize(Math.max(600, ...parts2.map((p) => p.width + 48)), made.height);
      made.primaryAxisSizingMode = "FIXED";
      made.counterAxisSizingMode = "AUTO";
      return made;
    } catch (e) {
      for (const p of parts2) if (!p.removed) p.remove();
      throw e;
    }
  }
  async function createLocal(g) {
    const made = await makeLocal(g);
    const from = g.owner && variantsOf(g.owner), pairs = [];
    if (from) for (const to of variantsOf(made)) {
      const same2 = made.type === "COMPONENT" ? from[0] : from.find((v) => v.name === to.name);
      if (same2) pairs.push([same2, to]);
    }
    if (g.owner) await keepSettings(g.owner, made, pairs);
    return made;
  }
  async function makeLocal(g) {
    var _a;
    const k = known();
    const old = k.ids[g.key] ? await figma.getNodeByIdAsync(k.ids[g.key]) : null;
    if (old && !old.removed && onPage(old)) {
      if (old.type === "COMPONENT") return old;
      if (old.type === "COMPONENT_SET") {
        for (const main of g.mains.values()) if (variantFor(main, old).lost.length) old.appendChild(copyOne(main));
        return old;
      }
    }
    const home2 = await homeFrame(k.home, HOME, 1200);
    k.home = home2.id;
    let made;
    if (((_a = g.owner) == null ? void 0 : _a.type) === "COMPONENT_SET") made = copySet(g.owner, [...g.mains.values()], home2);
    else {
      if (g.owner) made = copyOne(g.owner);
      else {
        const use = g.uses.find((u) => !u.nested);
        const node = use && await figma.getNodeByIdAsync(use.nodeId);
        if (!node || node.removed || node.type !== "INSTANCE" && node.type !== "FRAME") throw new Error("No layer to make the component from");
        const copy = node.clone();
        let frame = null;
        try {
          frame = copy.type === "INSTANCE" ? copy.detachInstance() : copy;
          made = figma.createComponentFromNode(frame);
        } catch (e) {
          for (const n2 of [copy, frame]) if (n2 && !n2.removed) n2.remove();
          throw e;
        }
        made.name = g.name;
      }
      home2.appendChild(made);
    }
    k.ids[g.key] = made.id;
    figma.root.setSharedPluginData(SPACE, KEY, JSON.stringify(k));
    return made;
  }
  function textsOf(node) {
    const shown2 = (t) => {
      for (let n2 = t; n2 && n2.id !== node.id; n2 = n2.parent) if (n2.visible === false) return false;
      return true;
    };
    return node.findAllWithCriteria({ types: ["TEXT"] }).filter(shown2);
  }
  var readTexts = (node) => textsOf(node).map((t) => ({ name: t.name, text: t.characters }));
  async function loadFonts2(t) {
    if (t.hasMissingFont) throw new Error("Its font is not installed");
    await Promise.all(t.getStyledTextSegments(["fontName"]).map((s) => figma.loadFontAsync(s.fontName)));
  }
  var short = (s) => s.length > 30 ? `${s.slice(0, 30)}\u2026` : s;
  async function restoreTexts(node, before) {
    const { pairs, lost, extra } = pairTexts(before, textsOf(node));
    if (lost.length) throw new Error(`Text would be lost: "${short(lost[0])}"`);
    if (extra.length) throw new Error(`A text would appear: "${short(extra[0].characters)}"`);
    for (const [text, t] of pairs) if (t.characters !== text) {
      await loadFonts2(t);
      t.characters = text;
    }
  }
  function propsOf(n2) {
    try {
      return n2.componentProperties;
    } catch (e) {
      throw new Error("Its component set has errors in Figma; repair the set first");
    }
  }
  var ICON_NAME = "icon name";
  var SLOTS = [["icon", ICON_NAME], ["show left icon", "left icon"], ["show right icon", "right icon"], ["icon only", "icon"]];
  var slotIn = (show2) => SLOTS.find(([on]) => show2[on]);
  var readBefore = (n2) => ({
    texts: readTexts(n2),
    props: n2.type === "INSTANCE" ? propsOf(n2) : {},
    width: n2.width,
    height: n2.height,
    across: n2.layoutSizingHorizontal,
    down: n2.layoutSizingVertical
  });
  var DRAWN2 = ["VECTOR", "BOOLEAN_OPERATION", "ELLIPSE", "RECTANGLE", "POLYGON", "STAR", "LINE"];
  async function iconIn(node, own) {
    const shown2 = (n2) => {
      for (let p = n2; p && p.id !== node.id; p = p.parent) if (p.visible === false) return false;
      return true;
    };
    const icons2 = node.findAllWithCriteria({ types: ["INSTANCE"] }).filter((n2) => !n2.findAllWithCriteria({ types: ["TEXT"] }).length), all = icons2.filter(shown2);
    if (icons2.length && !all.length && !node.findAllWithCriteria({ types: [...DRAWN2] }).some(shown2)) return null;
    const top = all.filter((n2) => !all.some((o) => {
      for (let p = n2.parent; p && p.id !== node.id; p = p.parent) if (p.id === o.id) return true;
      return false;
    }));
    if (top.length !== 1) throw new Error(top.length ? "Has more than one icon" : "Its icon was not found");
    const main = await top[0].getMainComponentAsync();
    const mine = (main == null ? void 0 : main.remote) ? own(main) : main;
    if (!mine) throw new Error('Its icon is from another file, and the "Icon" of this file does not have it');
    return mine;
  }
  function restoreSize(node, b) {
    const attempt = (f) => {
      try {
        f();
      } catch (e) {
      }
    };
    const w = b.across === "FIXED" ? b.width : node.width, h = b.down === "FIXED" ? b.height : node.height;
    if (w !== node.width || h !== node.height) attempt(() => node.resize(w, h));
    if (b.across === "FILL" && node.layoutSizingHorizontal !== "FILL") attempt(() => {
      node.layoutSizingHorizontal = "FILL";
    });
    if (b.down === "FILL" && node.layoutSizingVertical !== "FILL") attempt(() => {
      node.layoutSizingVertical = "FILL";
    });
  }
  function usualProps(main) {
    try {
      return Object.fromEntries(Object.entries(ownerOf(main).componentPropertyDefinitions).map(([k, d]) => [k, d.defaultValue]));
    } catch (e) {
      return {};
    }
  }
  function iconFor(icon, px2) {
    var _a;
    if (((_a = icon.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET") return icon;
    const rest = (c) => c.name.split(",").map((x) => x.trim()).filter((x) => !/^size\s*=/i.test(x)).sort().join();
    return icon.parent.children.filter((c) => c.type === "COMPONENT" && rest(c) === rest(icon)).reduce((best, c) => Math.abs(c.width - px2) < Math.abs(best.width - px2) ? c : best, icon);
  }
  var PADDING2 = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing"];
  async function ownSpacing(node, to) {
    var _a;
    for (const f of PADDING2) if (node[f] !== to[f]) {
      const v = (_a = to.boundVariables) == null ? void 0 : _a[f];
      const own = v && await figma.variables.getVariableByIdAsync(v.id);
      if (own) node.setBoundVariable(f, own);
      else node[f] = to[f];
    }
  }
  function iconLikeText(node) {
    const icon = node.children.find((n2) => n2.name === "icon"), label2 = node.children.find((n2) => n2.name === "label");
    if ((icon == null ? void 0 : icon.type) !== "INSTANCE" || (label2 == null ? void 0 : label2.type) !== "TEXT" || typeof label2.fills === "symbol") return;
    const px2 = label2.fontSize;
    if (typeof px2 === "number" && Math.abs(icon.width - px2) > 0.5) try {
      icon.resize(px2, px2);
    } catch (e) {
    }
    for (const s of icon.findAllWithCriteria({ types: [...DRAWN2] })) {
      const drawn = (v) => Array.isArray(v) && v.some((p) => p.visible !== false);
      if (drawn(s.fills)) s.fills = label2.fills;
      if (drawn(s.strokes)) s.strokes = label2.fills;
    }
  }
  async function exchange(node, to, b, usual, show2) {
    node.swapComponent(to);
    const now = Object.entries(propsOf(node));
    const change = {};
    for (const [name, old] of Object.entries(b.props)) {
      if (old.type === "VARIANT") continue;
      const mine = now.find(([n2, p]) => p.type === old.type && settingName(n2) === settingName(name));
      const off = old.value === false && show2[settingName(name)] === false;
      if (!mine && !off && old.type !== "TEXT" && name in usual && usual[name] !== old.value) throw new Error(`The setting "${settingName(name)}" would be lost`);
      if (mine && mine[1].value !== old.value) change[mine[0]] = old.value;
    }
    for (const [name, p] of now) if (p.type === "BOOLEAN" && !(name in change) && settingName(name) in show2 && p.value !== show2[settingName(name)]) change[name] = show2[settingName(name)];
    const slot = slotIn(show2);
    if (b.icon && slot) {
      const own = (type, name) => {
        var _a;
        return (_a = now.find(([n2, p]) => p.type === type && settingName(n2) === name)) == null ? void 0 : _a[0];
      };
      const on = own("BOOLEAN", slot[0]), which = own("INSTANCE_SWAP", slot[1]);
      if (!on && slot[0] !== "icon only" || !which) throw new Error("Its icon would be lost: the new button has no setting for it");
      const [label2] = to.findAllWithCriteria({ types: ["TEXT"] }), [sample] = to.findAllWithCriteria({ types: ["INSTANCE"] });
      const px2 = label2 && typeof label2.fontSize === "number" ? label2.fontSize : (sample != null ? sample : b.icon).width;
      Object.assign(change, __spreadProps(__spreadValues({}, on ? { [on]: true } : {}), { [which]: iconFor(b.icon, px2).id }));
    }
    if (Object.keys(change).length) {
      for (const t of textsOf(node)) await loadFonts2(t);
      node.setProperties(change);
    }
    if ("icon" in show2) await ownSpacing(node, to);
    if (b.icon && "icon" in show2) iconLikeText(node);
    await restoreTexts(node, b.texts);
    restoreSize(node, b);
  }
  async function tidy2(node, to) {
    const icon = node.children.find((n2) => n2.name === "icon"), label2 = node.children.find((n2) => n2.name === "label");
    if ((icon == null ? void 0 : icon.type) === "INSTANCE" && icon.visible && (label2 == null ? void 0 : label2.type) === "TEXT") {
      const main = await icon.getMainComponentAsync(), which = Object.keys(propsOf(node)).find((n2) => settingName(n2) === ICON_NAME);
      const best = main && !main.remote && typeof label2.fontSize === "number" ? iconFor(main, label2.fontSize) : main;
      if (which && best && best.id !== main.id) {
        await loadFonts2(label2);
        node.setProperties({ [which]: best.id });
      }
      iconLikeText(node);
    }
    await ownSpacing(node, to);
  }
  async function swapOne(node, owner) {
    const main = await node.getMainComponentAsync();
    const { component, lost } = variantFor(main, owner);
    if (lost.length) throw new Error(`"${owner.name}" has no ${lost.join(", ")}`);
    await swapTo(node, main, component);
  }
  var kindOf = (node, main, to, show2, b) => {
    var _a;
    return JSON.stringify([
      main == null ? void 0 : main.id,
      to.id,
      show2,
      (_a = b.icon) == null ? void 0 : _a.id,
      b.texts,
      textsOf(node).map((t) => t.hasMissingFont),
      Object.entries(b.props).map(([n2, p]) => [n2, p.type, p.value])
    ]);
  };
  async function swapTo(node, main, to, show2 = {}, own = () => null, tried2 = /* @__PURE__ */ new Set()) {
    const before = readBefore(node), usual = usualProps(main);
    const slot = slotIn(show2);
    if (slot) {
      const icon = await iconIn(node, own);
      if (icon) before.icon = icon;
      else if (slot[0] === "icon only" || !before.texts.length) throw new Error("Its icon was not found");
      else show2 = __spreadProps(__spreadValues({}, show2), { [slot[0]]: false });
    }
    const kind = kindOf(node, main, to, show2, before);
    if (!tried2.has(kind)) {
      const trial = node.clone();
      try {
        await exchange(trial, to, before, usual, show2);
      } finally {
        trial.remove();
      }
      tried2.add(kind);
    }
    try {
      await exchange(node, to, before, usual, show2);
    } catch (e) {
      if (main) node.swapComponent(main);
      throw e;
    }
  }
  var LOOK2 = ["visible", "opacity", "fills", "strokes", "strokeWeight", "effects", "cornerRadius", "fontSize", "fontName", "layoutMode", "itemSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
  var lookOf = (n2) => JSON.stringify(LOOK2.map((k) => typeof n2[k] === "symbol" ? "mixed" : n2[k]));
  var samePlace = (a, b) => (a.type === "TEXT" ? ["x", "y"] : ["x", "y", "width", "height"]).every((k) => Math.abs(a[k] - b[k]) < 0.5);
  async function sameBuild(a, b, top = true) {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!top && (a.type !== b.type || a.type !== "TEXT" && a.name !== b.name || ((_a = a.reactions) == null ? void 0 : _a.length))) return false;
    if (lookOf(top ? __spreadProps(__spreadValues({}, pick(a)), { visible: true, opacity: 1 }) : a) !== lookOf(top ? __spreadProps(__spreadValues({}, pick(b)), { visible: true, opacity: 1 }) : b)) return false;
    if (a.type === "INSTANCE" && ((_b = await a.getMainComponentAsync()) == null ? void 0 : _b.id) !== ((_c = await b.getMainComponentAsync()) == null ? void 0 : _c.id)) return false;
    const [x, y] = [(_d = a.children) != null ? _d : [], (_e = b.children) != null ? _e : []];
    if (x.length !== y.length) return false;
    const placed = a.layoutMode === "NONE" && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
    for (let i = 0; i < x.length; i++) {
      if (Math.abs(((_f = x[i].rotation) != null ? _f : 0) - ((_g = y[i].rotation) != null ? _g : 0)) > 0.1 || placed && !samePlace(x[i], y[i])) return false;
      if (!await sameBuild(x[i], y[i], false)) return false;
    }
    return true;
  }
  var pick = (n2) => Object.fromEntries(LOOK2.map((k) => [k, n2[k]]));
  async function reconnect(frame, owner) {
    let to = null;
    for (const c of variantsOf(owner)) if (await sameBuild(frame, c)) {
      to = c;
      break;
    }
    if (!to) throw new Error(`Looks different from "${owner.name}"; connect it by hand`);
    const parent = frame.parent;
    if (!parent) throw new Error("Layer no longer exists");
    const before = readBefore(frame);
    const node = to.createInstance();
    try {
      parent.insertChild(parent.children.indexOf(frame), node);
      node.name = frame.name;
      if ("layoutMode" in parent && parent.layoutMode !== "NONE") {
        node.layoutPositioning = frame.layoutPositioning;
        node.layoutAlign = frame.layoutAlign;
        node.layoutGrow = frame.layoutGrow;
      }
      await restoreTexts(node, before.texts);
      restoreSize(node, before);
      node.constraints = frame.constraints;
      node.relativeTransform = frame.relativeTransform;
      node.visible = frame.visible;
      node.opacity = frame.opacity;
      if (frame.reactions.length) await node.setReactionsAsync([...frame.reactions]);
    } catch (e) {
      node.remove();
      throw e;
    }
    frame.remove();
    return node;
  }
  function seen(root) {
    const paints2 = (v) => Array.isArray(v) ? v.filter((p) => p.visible !== false).map((p) => {
      var _a;
      return [p.type, (_a = p.opacity) != null ? _a : 1, p.type === "SOLID" ? [p.color.r, p.color.g, p.color.b].map((c) => Math.round(c * 255)) : 0];
    }) : "mixed";
    const known3 = (v) => typeof v === "symbol" ? "mixed" : v != null ? v : null;
    const out = [];
    const visit = (n2) => {
      var _a, _b, _c, _d, _e;
      const strokes = paints2((_a = n2.strokes) != null ? _a : []);
      const look2 = [paints2((_b = n2.fills) != null ? _b : []), strokes, strokes.length ? known3(n2.strokeWeight) : 0, ((_c = n2.effects) != null ? _c : []).filter((e) => e.visible !== false).length];
      if (n2 === root) out.push(look2, known3(n2.cornerRadius), (_d = n2.opacity) != null ? _d : 1);
      else if (n2.type === "TEXT") out.push(look2, known3(n2.fontSize), known3(n2.fontName));
      else if (look2.some((x) => Array.isArray(x) ? x.length : x)) out.push(look2, known3(n2.cornerRadius));
      for (const c of (_e = n2.children) != null ? _e : []) if (c.visible !== false) visit(c);
    };
    visit(root);
    return JSON.stringify(out);
  }
  async function replaceSources(picks, mains, step2) {
    const out = { done: 0, created: [], followed: 0, resized: [], restyled: [], skipped: [], stopped: false };
    const owners = /* @__PURE__ */ new Map();
    for (const { group, to } of picks) {
      try {
        const node = to === null || to === known().ids[group.key] ? await createLocal(group) : await figma.getNodeByIdAsync(to);
        if (!node || node.removed || node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") throw new Error("The chosen component no longer exists");
        owners.set(group.key, node);
        if (to === null) out.created.push(node.id);
      } catch (e) {
        owners.set(group.key, new Error(reasonOf(e)));
      }
      if (await step2(0)) return __spreadProps(__spreadValues({}, out), { stopped: true });
    }
    for (const nested of [false, true]) for (const { group } of picks) {
      const owner = owners.get(group.key);
      for (const u of group.uses.filter((x) => x.nested === nested)) {
        try {
          if (owner instanceof Error) throw owner;
          let node = await figma.getNodeByIdAsync(u.nodeId);
          if (nested && node && !node.removed) node = (await spotOf(node, true)).node;
          const now = node && !node.removed ? await sourceOf(node) : null;
          if ((now == null ? void 0 : now.key) !== group.key) {
            if (!nested) throw new Error("Changed since the search");
            out.followed++;
          } else if (isLocked(node)) throw new Error("Layer is locked");
          else {
            guard(node, true, mains);
            const { width, height } = node, look2 = seen(node);
            let result = node;
            if (node.type === "FRAME") {
              result = await reconnect(node, owner);
            } else await swapOne(node, owner);
            if (Math.abs(result.width - width) > 1 || Math.abs(result.height - height) > 1) out.resized.push(result.id);
            if (seen(result) !== look2) out.restyled.push(result.id);
            out.done++;
          }
        } catch (e) {
          out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason: reasonOf(e) });
        }
        if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      }
    }
    return out;
  }

  // src/plugin/icons.ts
  var BATCH3 = 100;
  var MAX = 96;
  var nameOf = (main) => {
    var _a;
    return mdbIcon(((_a = main.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? main.parent.name : null, main.name);
  };
  async function iconOf(node) {
    const main = node.type === "COMPONENT" ? node : await node.getMainComponentAsync();
    return !main || isDrawn(main.description) ? null : nameOf(main);
  }
  function iconAround(node) {
    for (let n2 = node; n2 && n2.type !== "PAGE"; n2 = n2.parent)
      if ((n2.type === "INSTANCE" || n2.type === "COMPONENT") && n2.width <= MAX && n2.height <= MAX) return [n2];
    return [];
  }
  var isNested2 = (node) => {
    for (let n2 = node.parent; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.type === "INSTANCE") return true;
    return false;
  };
  async function findIcons(roots, progress, cancelled2, found = { groups: /* @__PURE__ */ new Map(), seen: /* @__PURE__ */ new Set() }) {
    const { groups, seen: seen2 } = found;
    let count2 = seen2.size;
    const rest = pacer(() => progress(count2));
    const done = (stopped2) => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length), cancelled: stopped2 });
    for (const root of roots) {
      if (root.removed) continue;
      const inside = "findAllWithCriteria" in root ? root.findAllWithCriteria({ types: ["INSTANCE", "COMPONENT"] }) : [];
      const list = (root.type === "INSTANCE" || root.type === "COMPONENT" ? [root, ...inside] : inside.length ? inside : iconAround(root)).filter((n2) => n2.width <= MAX && n2.height <= MAX);
      for (let i = 0; i < list.length; i += BATCH3) {
        const batch = list.slice(i, i + BATCH3).filter((n2) => !n2.removed);
        const names2 = await Promise.all(batch.map(iconOf));
        for (const [k, node] of batch.entries()) {
          const mdb = names2[k];
          if (!mdb || node.removed || seen2.has(node.id)) continue;
          seen2.add(node.id);
          count2++;
          let g = groups.get(mdb);
          if (!g) {
            groups.set(mdb, g = { mdb, uses: [], preview: "" });
            g.preview = await node.exportAsync({ format: "SVG_STRING" }).catch(() => "");
          }
          g.uses.push({ nodeId: node.id, nodeName: node.name, main: node.type === "COMPONENT", nested: isNested2(node), locked: isLocked(node) });
        }
        await rest();
        if (cancelled2()) return done(true);
      }
    }
    return done(false);
  }
  async function stillMdb(groups, changed2, rest) {
    const out = [];
    for (const g of groups) {
      if (!changed2.has(g.mdb)) {
        out.push(g);
        continue;
      }
      const uses = [];
      for (let i = 0; i < g.uses.length; i += BATCH3) {
        const batch = g.uses.slice(i, i + BATCH3);
        const names2 = await Promise.all(batch.map(async (u) => {
          const n2 = await figma.getNodeByIdAsync(u.nodeId);
          return n2 && !n2.removed && (n2.type === "INSTANCE" || n2.type === "COMPONENT") ? iconOf(n2) : null;
        }));
        batch.forEach((u, k) => {
          if (names2[k] === g.mdb) uses.push(u);
        });
        await rest();
      }
      if (uses.length) out.push(__spreadProps(__spreadValues({}, g), { uses }));
    }
    return out;
  }
  var SPACE2 = "token_bridge";
  var KEY2 = "lucide";
  var HOME2 = "Icons (Lucide)";
  function known2() {
    try {
      return __spreadValues({ ids: {} }, JSON.parse(figma.root.getSharedPluginData(SPACE2, KEY2) || "{}"));
    } catch (e) {
      return { ids: {} };
    }
  }
  var alive = async (id) => {
    const n2 = id ? await figma.getNodeByIdAsync(id) : null;
    return n2 && !n2.removed ? n2 : null;
  };
  async function home(k) {
    const frame = await homeFrame(k.home, HOME2, 440);
    k.home = frame.id;
    return frame;
  }
  var BLACK = { type: "SOLID", color: { r: 0, g: 0, b: 0 } };
  var visible = (p) => Array.isArray(p) && p.some((x) => x.visible !== false);
  function draw(name) {
    const icon = lucide(name);
    if (!icon) throw new Error(`"${name}" is not in the icon list`);
    const source = figma.createNodeFromSvg(iconSvg(icon));
    const comp = figma.createComponent();
    try {
      comp.resize(24, 24);
      comp.fills = [];
      const parts2 = [];
      for (const n2 of source.findAll((x) => "outlineStroke" in x)) {
        const put = (part) => {
          const [a, b] = [part.absoluteTransform, source.absoluteTransform];
          const x = a[0][2] - b[0][2], y = a[1][2] - b[1][2];
          comp.appendChild(part);
          part.x = x;
          part.y = y;
          parts2.push(part);
        };
        const line = n2.outlineStroke();
        const filled = visible(n2.fills);
        if (line) put(line);
        if (filled) {
          n2.strokes = [];
          put(n2);
        }
      }
      if (!parts2.length) throw new Error(`"${name}" could not be drawn`);
      const shape = figma.flatten(parts2, comp);
      if (shape.x < -0.5 || shape.y < -0.5 || shape.x + shape.width > 24.5 || shape.y + shape.height > 24.5) throw new Error(`"${name}" could not be drawn correctly`);
      shape.name = "Vector";
      shape.fills = [BLACK];
      shape.strokes = [];
      shape.constraints = { horizontal: "SCALE", vertical: "SCALE" };
      comp.name = `icon/${name}`;
      comp.description = `Lucide: ${name}
Code: <ec-ui-lucide-icon [icon]="${icon.code}" />${icon.inCode ? "" : "\nNot in the shop code yet"}`;
      comp.resize(16, 16);
      return comp;
    } catch (e) {
      comp.remove();
      throw e;
    } finally {
      source.remove();
    }
  }
  async function lucideComponent(name) {
    const k = known2();
    const old = await alive(k.ids[name]);
    if ((old == null ? void 0 : old.type) === "COMPONENT") return old;
    const comp = draw(name);
    try {
      (await home(k)).appendChild(comp);
    } catch (e) {
      comp.remove();
      throw e;
    }
    k.ids[name] = comp.id;
    figma.root.setSharedPluginData(SPACE2, KEY2, JSON.stringify(k));
    return comp;
  }
  function fileIcons(owners) {
    var _a, _b;
    const out = /* @__PURE__ */ new Map();
    for (const o of owners) {
      if (o.type !== "COMPONENT_SET" || !mdbIcon(o.name, "Variant=x")) continue;
      for (const c of variantsOf(o)) {
        const mdb = (_a = nameOf(c)) == null ? void 0 : _a.toLowerCase();
        if (mdb) out.set(mdb, [...(_b = out.get(mdb)) != null ? _b : [], c]);
      }
    }
    return out;
  }
  function homeOf(main, mdb, file) {
    var _a, _b, _c;
    if (onPage(main)) return main;
    const list = (_a = file.get(mdb.toLowerCase())) != null ? _a : [];
    return (_c = (_b = list.find((c) => c.name === main.name)) != null ? _b : [...list].sort((a, b) => Math.abs(a.width - main.width) - Math.abs(b.width - main.width))[0]) != null ? _c : null;
  }
  var ownIcon = (file) => (icon) => {
    const mdb = nameOf(icon);
    return mdb ? homeOf(icon, mdb, file) : null;
  };
  async function redrawsFor(picks, file, rest) {
    const out = /* @__PURE__ */ new Map(), moves = [];
    for (const { group, to } of picks) {
      for (const u of group.uses) if (u.main) out.set(u.nodeId, { id: u.nodeId, name: u.nodeName, mdb: group.mdb, to });
      const uses = group.uses.filter((u) => !u.main);
      for (let i = 0; i < uses.length; i += BATCH3) {
        const batch = uses.slice(i, i + BATCH3);
        const mains = await Promise.all(batch.map(async (u) => {
          const n2 = await figma.getNodeByIdAsync(u.nodeId);
          return (n2 == null ? void 0 : n2.type) === "INSTANCE" && !n2.removed ? n2.getMainComponentAsync() : null;
        }));
        for (const [k, main] of mains.entries()) {
          const home2 = main && nameOf(main) === group.mdb ? homeOf(main, group.mdb, file) : null;
          if (home2 && drawnAs(home2.description) !== to) out.set(home2.id, { id: home2.id, name: home2.name, mdb: group.mdb, to });
          if (home2 && home2.id !== main.id) moves.push({ id: batch[k].nodeId, mdb: group.mdb, to });
        }
        await rest();
      }
    }
    return { redraws: [...out.values()], moves };
  }
  var shapeOf = (node) => node.findAllWithCriteria({ types: ["VECTOR", "BOOLEAN_OPERATION"] })[0];
  async function swap(node, comp) {
    const size = Math.max(node.width, node.height);
    const old = shapeOf(node);
    const fills = old && Array.isArray(old.fills) ? old.fills : null;
    const style2 = old && typeof old.fillStyleId === "string" ? old.fillStyleId : "";
    node.swapComponent(comp);
    if (node.width !== size || node.height !== size) node.resize(size, size);
    const now = shapeOf(node);
    if (!now || !fills) return;
    now.fills = fills;
    if (style2) await now.setFillStyleIdAsync(style2);
  }
  async function redraw(main, drawing, name) {
    var _a;
    const size = Math.min(main.width, main.height);
    drawing.resize(size, size);
    const next = drawing.children[0];
    const x = (main.width - size) / 2 + next.x, y = (main.height - size) / 2 + next.y;
    const old = shapeOf(main);
    const fills = old && Array.isArray(old.fills) ? old.fills : [BLACK];
    const style2 = old && typeof old.fillStyleId === "string" ? old.fillStyleId : "";
    let shape;
    if ((old == null ? void 0 : old.type) === "VECTOR" && main.children.length === 1 && main.children[0].id === old.id) {
      shape = old;
      const { vertices, segments, regions } = next.vectorNetwork;
      await shape.setVectorNetworkAsync({ vertices, segments, regions: regions == null ? void 0 : regions.map((r) => ({ windingRule: r.windingRule, loops: r.loops })) });
      shape.strokes = [];
    } else {
      shape = next.clone();
      const before = [...main.children];
      main.appendChild(shape);
      for (const n2 of before) n2.remove();
    }
    shape.fills = fills;
    if (style2) await shape.setFillStyleIdAsync(style2);
    shape.resize(next.width, next.height);
    shape.relativeTransform = [[1, 0, x], [0, 1, y]];
    const own = (_a = main.description) == null ? void 0 : _a.replace(/^Lucide: .+$/m, "").trim();
    main.description = `${own ? `${own}

` : ""}Lucide: ${name}`;
  }
  async function swapIcons(picks, redraws, file, mains, step2) {
    var _a;
    const out = { redrawn: 0, done: 0, followed: 0, skipped: [], stopped: false };
    const skip = (nodeId, nodeName, e) => {
      out.skipped.push({ nodeId, nodeName, reason: reasonOf(e) });
    };
    const drawings = /* @__PURE__ */ new Map();
    try {
      for (const { id, name, mdb, to } of redraws) {
        try {
          const main = await figma.getNodeByIdAsync(id);
          if (!main || main.removed || main.type !== "COMPONENT") throw new Error("Component no longer exists");
          guard(main, true, mains);
          if (isLocked(main)) throw new Error("Layer is locked");
          if (((_a = nameOf(main)) == null ? void 0 : _a.toLowerCase()) !== mdb.toLowerCase()) throw new Error("Changed since the search");
          if (!drawings.has(to)) drawings.set(to, draw(to));
          await redraw(main, drawings.get(to), to);
          out.redrawn++;
        } catch (e) {
          skip(id, name, e);
        }
        if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      }
    } finally {
      for (const d of drawings.values()) d.remove();
    }
    for (const nested of [false, true]) {
      for (const { group, to } of picks) {
        const uses = group.uses.filter((u) => !u.main && u.nested === nested);
        for (let i = 0; i < uses.length; i += BATCH3) {
          const batch = uses.slice(i, i + BATCH3);
          const nodes = await Promise.all(batch.map((u) => figma.getNodeByIdAsync(u.nodeId)));
          for (const [k, u] of batch.entries()) {
            let node = nodes[k];
            try {
              if (nested && node && !node.removed) node = (await spotOf(node, true)).node;
              if (!node || node.removed || node.type !== "INSTANCE") {
                if (!nested) throw new Error("Layer no longer exists");
                out.followed++;
              } else {
                const main = await node.getMainComponentAsync();
                if (!main || nameOf(main) !== group.mdb) throw new Error(nested ? "Its main component has another icon here: this one was chosen on the copy. Change it by hand" : "Changed since the search");
                const home2 = homeOf(main, group.mdb, file);
                if (!home2) throw new Error(`This file has no "Icon" component for ${group.mdb}`);
                if (drawnAs(home2.description) !== to) throw new Error("Its icon component in this file was not changed");
                if (home2.id === main.id) out.followed++;
                else {
                  if (isLocked(node)) throw new Error("Layer is locked");
                  guard(node, true, mains);
                  await swap(node, home2);
                  out.done++;
                }
              }
            } catch (e) {
              skip(u.nodeId, u.nodeName, e);
            }
            if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
          }
        }
      }
    }
    return out;
  }

  // src/plugin/build.ts
  var SPACE3 = "token_bridge";
  var KEY3 = "button";
  var PAGE = "PrimeNG components";
  var COLLECTION = "Components";
  var SCOPES2 = {
    fill: ["FRAME_FILL"],
    stroke: ["STROKE_COLOR"],
    text: ["TEXT_FILL", "SHAPE_FILL"],
    space: ["GAP"],
    size: ["FONT_SIZE"],
    radius: ["CORNER_RADIUS"]
  };
  async function valueOf(v) {
    let raw = Object.values(v.valuesByMode)[0];
    for (let i = 0; i < 10 && typeof raw === "object" && "type" in raw; i++) {
      const next = await figma.variables.getVariableByIdAsync(raw.id);
      if (!next) return void 0;
      raw = Object.values(next.valuesByMode)[0];
    }
    return plain(raw);
  }
  async function variablesFor(specs) {
    var _a, _b;
    const local = await figma.variables.getLocalVariablesAsync();
    const home2 = (_a = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === COLLECTION)) != null ? _a : figma.variables.createVariableCollection(COLLECTION);
    const byName2 = new Map(local.filter((v) => v.variableCollectionId === home2.id).map((v) => [v.name, v]));
    const shared = new Map(local.filter((v) => v.variableCollectionId !== home2.id).map((v) => [v.name.replace(/\//g, "-"), v]));
    const names2 = /* @__PURE__ */ new Set(["button/gap", "button/border/radius"]);
    for (const s of specs) for (const n2 of [s.background, s.border, s.color, s.ring, s.paddingX, s.paddingY, s.fontSize]) if (n2) names2.add(n2);
    const out = /* @__PURE__ */ new Map();
    for (const name of names2) {
      const t = tokenOf(name);
      const type = typeof t.value === "number" ? "FLOAT" : "COLOR";
      const value = typeof t.value === "number" ? t.value : fromHex(t.value);
      const old = byName2.get(name);
      if (old && old.resolvedType !== type) throw new Error(`The variable "${name}" exists with another type`);
      const v = old != null ? old : figma.variables.createVariable(name, home2, type);
      const to = t.ref ? shared.get(t.ref) : void 0;
      const same2 = (to == null ? void 0 : to.resolvedType) === type && sameValue(void 0, (_b = await valueOf(to)) != null ? _b : "", value);
      for (const m of home2.modes) v.setValueForMode(m.modeId, same2 ? figma.variables.createVariableAlias(to) : value);
      v.scopes = SCOPES2[t.kind];
      v.setVariableCodeSyntax("WEB", cssVar(name));
      out.set(name, v);
    }
    return out;
  }
  function paintOf(name, v) {
    const { r, g, b } = fromHex(tokenOf(name).value);
    return figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r, g, b } }, "color", v);
  }
  function style(comp, s, vars, font, icon) {
    const v = (name) => vars.get(name);
    const paint = (name) => paintOf(name, v(name));
    comp.layoutMode = "HORIZONTAL";
    comp.primaryAxisSizingMode = comp.counterAxisSizingMode = "AUTO";
    comp.primaryAxisAlignItems = comp.counterAxisAlignItems = "CENTER";
    comp.strokesIncludedInLayout = true;
    comp.strokeWeight = 1;
    comp.strokeAlign = "INSIDE";
    comp.clipsContent = false;
    comp.fills = s.background ? [paint(s.background)] : [];
    comp.strokes = s.border ? [paint(s.border)] : [{ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: 0 }];
    for (const f of ["paddingLeft", "paddingRight"]) comp.setBoundVariable(f, v(s.paddingX));
    for (const f of ["paddingTop", "paddingBottom"]) comp.setBoundVariable(f, v(s.paddingY));
    comp.setBoundVariable("itemSpacing", v("button/gap"));
    for (const f of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) comp.setBoundVariable(f, v("button/border/radius"));
    comp.opacity = s.state === "disabled" ? BUTTON_FIXED.disabledOpacity : 1;
    let mark = comp.children.find((n2) => n2.name === "icon");
    if (!mark) {
      mark = icon.createInstance();
      mark.name = "icon";
      comp.appendChild(mark);
      mark.visible = false;
    }
    const px2 = tokenOf(s.fontSize).value;
    mark.resize(px2, px2);
    const shape = mark.findAllWithCriteria({ types: ["VECTOR"] })[0];
    if (shape) shape.fills = [paint(s.color)];
    let label2 = comp.children.find((n2) => n2.name === "label");
    if (!label2) {
      label2 = figma.createText();
      label2.name = "label";
      label2.fontName = font;
      label2.characters = "Button";
      comp.appendChild(label2);
    }
    label2.fontName = font;
    label2.textAutoResize = "WIDTH_AND_HEIGHT";
    label2.lineHeight = { unit: "PERCENT", value: FONT.lineHeight };
    label2.setBoundVariable("fontSize", v(s.fontSize));
    label2.fills = [paint(s.color)];
    if (s.iconPos === "right" && comp.children.indexOf(mark) < comp.children.indexOf(label2)) comp.appendChild(mark);
    if (s.state === "focus") {
      const out = BUTTON_FIXED.ringOffset + BUTTON_FIXED.ringWidth;
      let ring = comp.children.find((n2) => n2.name === "focus ring");
      if (!ring) {
        ring = figma.createRectangle();
        ring.name = "focus ring";
        comp.appendChild(ring);
      }
      ring.layoutPositioning = "ABSOLUTE";
      ring.fills = [];
      ring.strokes = [paint(s.ring)];
      ring.strokeWeight = BUTTON_FIXED.ringWidth;
      ring.strokeAlign = "INSIDE";
      ring.cornerRadius = tokenOf("button/border/radius").value + out;
      ring.x = ring.y = -out;
      ring.resize(comp.width + out * 2, comp.height + out * 2);
      ring.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
    }
  }
  async function loadFont2() {
    const all = (await figma.listAvailableFontsAsync()).map((f) => f.fontName).filter((f) => f.family === FONT.family);
    const font = all.find((f) => FONT.styles.includes(f.style));
    if (!font) throw new Error(`The font ${FONT.family} SemiBold is not available here`);
    await figma.loadFontAsync(font);
    return font;
  }
  async function knownSet() {
    const id = figma.root.getSharedPluginData(SPACE3, KEY3);
    const n2 = id ? await figma.getNodeByIdAsync(id) : null;
    if ((n2 == null ? void 0 : n2.type) !== "COMPONENT_SET" || n2.removed) return null;
    let p = n2;
    while (p && p.type !== "PAGE") p = p.parent;
    if (!p) return null;
    await p.loadAsync();
    return n2;
  }
  var buttonExists = async () => !!await knownSet();
  async function kitPage() {
    const old = figma.root.children.find((p) => p.name === PAGE);
    if (old) {
      await old.loadAsync();
      return { page: old, isNew: false };
    }
    try {
      const page = figma.createPage();
      page.name = PAGE;
      return { page, isNew: true };
    } catch (e) {
      return { page: figma.currentPage, isNew: false };
    }
  }
  function place(set) {
    var _a;
    const rows2 = /* @__PURE__ */ new Map();
    for (const c of set.children) {
      const row = c.name.replace(/, state=.*/, "");
      rows2.set(row, [...(_a = rows2.get(row)) != null ? _a : [], c]);
    }
    const columns = ICON_POS.flatMap((p) => STATES.map((s) => `state=${s}, iconPos=${p}`));
    const wide = Math.max(...set.children.map((c) => c.width)) + 32;
    let y = 32;
    for (const list of rows2.values()) {
      for (const c of list) {
        c.x = 32 + columns.findIndex((s) => c.name.endsWith(s)) * wide;
        c.y = y;
      }
      y += Math.max(...list.map((c) => c.height)) + 24;
    }
    set.resizeWithoutConstraints(32 + columns.length * wide, y + 8);
  }
  function connect(set, usual) {
    var _a, _b, _c;
    const has2 = (name) => Object.keys(set.componentPropertyDefinitions).find((k) => k.replace(/#.*$/, "") === name);
    const label2 = (_a = has2("label")) != null ? _a : set.addComponentProperty("label", "TEXT", "Button");
    const icon = (_b = has2("icon")) != null ? _b : set.addComponentProperty("icon", "BOOLEAN", false);
    const which = (_c = has2(ICON_NAME)) != null ? _c : set.addComponentProperty(ICON_NAME, "INSTANCE_SWAP", usual.id);
    for (const c of set.children) for (const n2 of c.children) {
      if (n2.name === "label") n2.componentPropertyReferences = { characters: label2 };
      if (n2.name === "icon") n2.componentPropertyReferences = { visible: icon, mainComponent: which };
    }
  }
  async function buildButton(severities, variants, step2) {
    var _a, _b;
    const specs = buttonSpecs(severities, variants);
    if (!specs.length) throw new Error("Choose at least one severity and one variant");
    const font = await loadFont2();
    const icon = await lucideComponent("check");
    const old = await knownSet();
    const vars = await variablesFor(specs);
    const fresh = [];
    for (const c of (_a = old == null ? void 0 : old.children) != null ? _a : []) if (!/, iconPos=/.test(c.name)) c.name += ", iconPos=left";
    let updated = 0, stopped2 = false;
    let made;
    try {
      for (const s of specs) {
        const c = old == null ? void 0 : old.children.find((n2) => n2.name === s.name);
        if (c) {
          style(c, s, vars, font, icon);
          updated++;
        } else {
          const comp = figma.createComponent();
          fresh.push(comp);
          comp.name = s.name;
          style(comp, s, vars, font, icon);
        }
        if (await step2(1)) {
          stopped2 = true;
          break;
        }
      }
      if (stopped2 && !old) {
        for (const c of fresh) c.remove();
        return null;
      }
      let set = old;
      if (set) for (const c of fresh) set.appendChild(c);
      else {
        const { page, isNew } = await kitPage();
        if (isNew) made = page;
        const right = Math.max(0, ...page.children.filter((n2) => !fresh.includes(n2)).map((n2) => n2.x + n2.width));
        for (const c of fresh) page.appendChild(c);
        set = figma.combineAsVariants(fresh, page);
        set.name = "Button";
        set.x = right + 200;
        set.y = 0;
        figma.root.setSharedPluginData(SPACE3, KEY3, set.id);
      }
      set.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
      set.description = DESCRIPTION;
      set.documentationLinks = [{ uri: "https://primeng.org/button" }];
      connect(set, icon);
      place(set);
      return { set, made: fresh.length, updated, stopped: stopped2 };
    } catch (e) {
      for (const c of fresh) if (!c.removed && ((_b = c.parent) == null ? void 0 : _b.type) !== "COMPONENT_SET") c.remove();
      if (made && !made.children.length) made.remove();
      throw e;
    }
  }

  // src/core/candidates.ts
  var ENOUGH = 3;
  var COMMON = 60;
  var SHARE = 0.6;
  function sum(s) {
    let a = 2166136261, b = 16777619;
    for (let i = 0; i < s.length; i++) {
      a = Math.imul(a ^ s.charCodeAt(i), 16777619);
      b = Math.imul(b ^ s.charCodeAt(i), 1540483477) ^ b >>> 13;
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }
  function codeOf(s, top = true) {
    var _a, _b;
    const kids = s.kids.map((k) => codeOf(k, false));
    const size = [
      s.across,
      s.across === "fixed" ? Math.round(s.width) : 0,
      s.down,
      s.down === "fixed" ? Math.round(s.height) : 0,
      top || !s.at ? 0 : s.at.map(Math.round),
      Object.entries(s.space).filter(([, v]) => v !== 0).map(([k, v]) => [k, typeof v === "number" ? Math.round(v) : v])
    ];
    const own = [size, Object.entries(s.look).sort(([a], [b]) => a < b ? -1 : 1), s.links, s.clicks, s.part && [s.part.id, Object.entries(s.part.settings).sort(([a], [b]) => a < b ? -1 : 1)]];
    const build2 = sum(`${s.type}|${(_b = (_a = s.part) == null ? void 0 : _a.family) != null ? _b : ""}|${s.part ? "" : kids.map((k) => k.build)}`), layers2 = kids.reduce((n2, k) => n2 + 1 + k.layers, 0);
    const inside = s.part ? [] : kids;
    return {
      build: build2,
      full: sum(`${s.type}|${JSON.stringify(own)}|${kids.map((k) => k.full)}`),
      layers: layers2,
      parts: inside.flatMap((k) => [k.build, ...k.parts]),
      blocks: [...layers2 >= ENOUGH && !s.part ? [build2] : [], ...inside.flatMap((k) => k.blocks)]
    };
  }
  var ORDER2 = ["identical", "some", "build", "part"];
  function alike(a, b) {
    var _a, _b;
    const left = /* @__PURE__ */ new Map();
    for (const p of b.parts) left.set(p, ((_a = left.get(p)) != null ? _a : 0) + 1);
    let both = 0;
    for (const p of a.parts) {
      const n2 = (_b = left.get(p)) != null ? _b : 0;
      if (n2) {
        both++;
        left.set(p, n2 - 1);
      }
    }
    return 2 * both / (a.parts.length + b.parts.length || 1);
  }
  function closest(c, list) {
    const scores = list.map((o) => o.full === c.full ? 3 : o.build === c.build ? 2 : alike(c, o));
    const score = Math.max(...scores);
    return { index: scores.indexOf(score), score };
  }
  function findCandidates(list) {
    const index = /* @__PURE__ */ new Map();
    const keys = list.map((e) => [...new Set(e.codes.flatMap((c) => [...c.layers ? [`full|${c.full}`] : [], ...c.blocks.map((b) => `block|${b}`)]))]);
    keys.forEach((ks, i) => ks.forEach((k) => {
      const s = index.get(k);
      if (s) s.add(i);
      else index.set(k, /* @__PURE__ */ new Set([i]));
    }));
    const better = (a, b) => Number(!!list[a].old) - Number(!!list[b].old) || list[b].variants - list[a].variants || list[b].uses - list[a].uses || a - b;
    const out = [];
    list.forEach((e, i) => {
      const near2 = new Set(keys[i].flatMap((k) => {
        const s = index.get(k);
        return k.startsWith("full|") || s.size <= COMMON ? [...s] : [];
      }));
      const found = [...near2].filter((j) => j !== i && !list[j].old && better(j, i) < 0).flatMap((j) => {
        const other = list[j].codes, of = e.codes.length;
        const same2 = e.codes.filter((c) => c.layers && other.some((o) => o.full === c.full)).length;
        if (same2) return [{ j, reason: same2 === of ? "identical" : "some", same: same2, of }];
        if (e.codes.every((c) => c.layers >= ENOUGH && other.some((o) => o.build === c.build))) return [{ j, reason: "build", same: 0, of }];
        const share = Math.max(...e.codes.map((c) => Math.max(...other.map((o) => alike(c, o)))));
        return share >= SHARE ? [{ j, reason: "part", same: Math.round(share * 100), of }] : [];
      });
      found.sort((a, b) => ORDER2.indexOf(a.reason) - ORDER2.indexOf(b.reason) || b.same - a.same || better(a.j, b.j));
      if (found[0]) out.push({ from: e.id, to: list[found[0].j].id, reason: found[0].reason, same: found[0].same, of: found[0].of });
    });
    return out.sort((a, b) => ORDER2.indexOf(a.reason) - ORDER2.indexOf(b.reason) || (a.reason === "part" ? b.same - a.same : 0));
  }

  // src/core/compare.ts
  var short2 = (s) => s.length > 30 ? `${s.slice(0, 30)}\u2026` : s;
  var label = (s) => s.text !== null ? `Text "${short2(s.text)}"` : s.name;
  var count = (s) => 1 + (s.part ? 0 : s.kids.reduce((n2, k) => n2 + count(k), 0));
  var leaves = (s) => s.part || !s.kids.length ? [label(s)] : s.kids.flatMap(leaves);
  var spaced = (s) => (s != null ? s : "").replace(/\s+/g, " ").trim();
  var near = (a, b) => Math.abs(a - b) <= 1;
  var build = (s) => `${s.type}${s.part ? `:${s.part.family}` : ""}(${s.part ? "" : s.kids.map(build).join()})`;
  function fit(a, b) {
    if (a.type !== b.type) return 0;
    return 1 + (build(a) === build(b) ? 1 : 0) + (a.name === b.name ? 0.3 : 0) + (a.text !== null && a.text === b.text ? 0.3 : 0);
  }
  function pair(a, b) {
    const best = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i2 = a.length - 1; i2 >= 0; i2--) for (let j2 = b.length - 1; j2 >= 0; j2--) {
      const f = fit(a[i2], b[j2]);
      best[i2][j2] = Math.max(best[i2 + 1][j2], best[i2][j2 + 1], f ? f + best[i2 + 1][j2 + 1] : 0);
    }
    const pairs = [], gone = [], extra = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) {
      const f = fit(a[i], b[j]);
      if (f && best[i][j] === f + best[i + 1][j + 1]) pairs.push([a[i++], b[j++]]);
      else if (best[i][j] === best[i + 1][j]) gone.push(a[i++]);
      else extra.push(b[j++]);
    }
    return { pairs, gone: [...gone, ...a.slice(i)], extra: [...extra, ...b.slice(j)] };
  }
  function compare(a, b) {
    const diffs = [];
    const children = { equal: [], changed: [], missing: [], extra: [] };
    let equal = 0, changed2 = 0, alone = 0;
    const real = () => diffs.filter((d) => d.kind !== "note").length;
    const add = (kind, text) => {
      diffs.push({ kind, text });
    };
    const note = (x, y, same2, top) => {
      if (same2) equal++;
      else changed2++;
      if (!same2) children.changed.push(top ? "Whole component" : label(x));
      else if (x.part || !x.kids.length && !y.kids.length) children.equal.push(label(x));
    };
    const visit = (x, y, top, inside) => {
      var _a;
      const start = real();
      look2(x, y, top);
      if (!inside && !x.part) note(x, y, real() === start, top);
      if (!x.part || x.part.id === ((_a = y.part) == null ? void 0 : _a.id)) layers2(x, y, inside || !!x.part);
      if (!inside && x.part) note(x, y, real() === start, top);
    };
    const look2 = (x, y, top) => {
      var _a, _b, _c, _d;
      const who = top ? "Whole component" : label(x);
      if (x.across !== y.across) add("look", `${who}: width ${x.across} \u2192 ${y.across}`);
      else if (x.across === "fixed" && !near(x.width, y.width)) add("look", `${who}: width ${Math.round(x.width)} \u2192 ${Math.round(y.width)}`);
      if (x.down !== y.down) add("look", `${who}: height ${x.down} \u2192 ${y.down}`);
      else if (x.down === "fixed" && !near(x.height, y.height)) add("look", `${who}: height ${Math.round(x.height)} \u2192 ${Math.round(y.height)}`);
      if (!top && x.at && y.at && !(near(x.at[0], y.at[0]) && near(x.at[1], y.at[1]))) add("look", `${who}: moved`);
      for (const k of /* @__PURE__ */ new Set([...Object.keys(x.space), ...Object.keys(y.space)])) {
        const [p, q] = [(_a = x.space[k]) != null ? _a : 0, (_b = y.space[k]) != null ? _b : 0];
        if (typeof p === "number" && typeof q === "number" ? !near(p, q) : p !== q) add("look", `${who}: ${k} ${p} \u2192 ${q}`);
      }
      const looks = [.../* @__PURE__ */ new Set([...Object.keys(x.look), ...Object.keys(y.look)])].filter((k) => {
        var _a2, _b2;
        return ((_a2 = x.look[k]) != null ? _a2 : "") !== ((_b2 = y.look[k]) != null ? _b2 : "");
      });
      if (looks.length) add("look", `${who}: other ${looks.join(", ")}`);
      else if (x.links !== y.links) add("look", `${who}: same look, linked to other variables`);
      if (x.clicks !== y.clicks) add("look", `${who}: other click actions`);
      if (x.text !== y.text && spaced(x.text) === spaced(y.text)) add("note", `${who}: only a space or line break differs`);
      else if (x.text !== y.text) add("note", `Other sample text: "${short2((_c = x.text) != null ? _c : "")}" \u2192 "${short2((_d = y.text) != null ? _d : "")}"`);
      if (x.picture !== y.picture) add("note", `${who}: other picture`);
      if (x.wraps !== y.wraps) add("note", `${who}: ${Math.abs(x.wraps - y.wraps)} extra wrapper in the one that ${x.wraps > y.wraps ? "goes" : "stays"}`);
      if (x.hidden !== y.hidden) add("note", `${who}: hidden layers ${x.hidden} \u2192 ${y.hidden}`);
      if (x.part && y.part) {
        if (x.part.family !== y.part.family) {
          add("build", `${who}: uses "${y.part.name}" instead of "${x.part.name}"`);
          return;
        }
        const other = Object.keys(x.part.settings).filter((k) => k in y.part.settings && x.part.settings[k] !== y.part.settings[k]);
        for (const k of other) add("look", `${who}: ${k} ${short2(x.part.settings[k])} \u2192 ${short2(y.part.settings[k])}`);
        if (x.part.id !== y.part.id && !other.length) add("look", `${who}: another variant`);
      }
    };
    const layers2 = (x, y, inside) => {
      const { pairs, gone, extra } = pair(x.kids, y.kids);
      for (const g of gone) {
        const at = extra.findIndex((e) => fit(g, e) > 2);
        if (at >= 0) {
          extra.splice(at, 1);
          if (!inside) {
            changed2 += count(g);
            children.changed.push(`${label(g)} (moved)`);
          }
          add("build", `${label(g)}: in another place`);
          continue;
        }
        if (!inside) {
          alone += count(g);
          children.missing.push(...leaves(g));
        }
        add("build", `${label(g)}: missing`);
      }
      for (const e of extra) {
        if (!inside) {
          alone += count(e);
          children.extra.push(...leaves(e));
        }
        add("build", `${label(e)}: new`);
      }
      for (const [p, q] of pairs) visit(p, q, false, inside);
    };
    visit(a, b, true, false);
    const match = Math.floor(100 * (equal + changed2 / 2) / (equal + changed2 + alone));
    const verdict = diffs.some((d) => d.kind === "build") ? match >= 50 ? "part" : "different" : diffs.some((d) => d.kind === "look") ? "look" : "same";
    const order = ["build", "look", "note"];
    return { verdict, match, children, diffs: diffs.sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind)) };
  }

  // src/core/level.ts
  var ICON = 32;
  var plain2 = (s) => s.type !== "TEXT" && !s.part && s.kids.every(plain2);
  var isIcon = (s) => Math.max(s.width, s.height) <= ICON && s.kids.every(plain2);
  var depth = (s) => Math.max(0, ...s.kids.map((k) => (k.part && !isIcon(k) ? 1 : 0) + depth(k)));
  var levelOf = (variants) => ["atom", "molecule", "organism"][Math.min(2, Math.max(0, ...variants.map(depth)))];

  // src/core/translate.ts
  var same = {};
  var color = (severity) => ({ set: { severity } });
  var ONLY = "Shows only an icon, which is not in the list yet";
  var LISTS = {
    "p-button": {
      variant: {
        base: same,
        primary: color("Primary"),
        secondary: color("Secondary"),
        success: color("Success"),
        danger: color("Danger"),
        warning: color("Warn"),
        info: color("Info"),
        light: color("Secondary"),
        dark: color("Contrast"),
        outline: { set: { outlined: "True" } },
        link: { set: { text: "True" } },
        // "Primary solid" is light blue with blue text in the shop file, despite its name. Text chosen by the user, 28 Dec 2026.
        solid: { set: { text: "True" } }
      },
      size: { default: same, medium: same, normal: same, large: { size: "large" }, small: { size: "small" } },
      shape: { default: same, rectangular: same, rounded: { set: { rounded: "True" } } },
      // The kit has no focused button; the browser shows the focus.
      state: { default: same, idle: same, focused: same, focus: same, hover: { set: { state: "Hover" } }, active: { set: { state: "Active" } }, pressed: { set: { state: "Active" } }, disabled: { set: { disabled: "True" } } },
      icon: { false: { show: { "show left icon": false, "show right icon": false } }, true: { icon: true } },
      "icon side": { none: same, left: { side: "left" }, right: { side: "right" } },
      // The settings of the kit's own button, for one that was already replaced by it.
      severity: { primary: color("Primary"), secondary: color("Secondary"), success: color("Success"), info: color("Info"), warn: color("Warn"), warning: color("Warn"), help: color("Help"), danger: color("Danger"), contrast: color("Contrast") },
      disabled: { false: same, true: { set: { disabled: "True" } } },
      outlined: { false: same, true: { set: { outlined: "True" } } },
      rounded: { false: same, true: { set: { rounded: "True" } } },
      text: { false: same, true: { set: { text: "True" } } },
      link: { false: same, true: { set: { text: "True" } } },
      raised: { false: same, true: { stop: "Is raised, which is not in the list" } },
      "icon only": { false: same, true: { stop: ONLY } }
    }
  };
  var plainName = (s) => s.replace(/#[^#]*$/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
  var START = /^(false|idle|default|none|normal|primary|left)$/i;
  function translate(part, old) {
    var _a, _b, _c, _d;
    const list = Object.prototype.hasOwnProperty.call(LISTS, part) ? LISTS[part] : null;
    if (!list) return null;
    const wish = { settings: {}, size: "", show: {}, icon: "", stop: "" };
    let icon = false, side = "";
    for (const [name, value] of Object.entries(old)) for (const word of plainName(value).split(" ")) {
      const m = (_a = list[plainName(name)]) == null ? void 0 : _a[word];
      if (!m) {
        wish.stop || (wish.stop = `"${name}: ${value}" is not in the list for ${part}`);
        continue;
      }
      Object.assign(wish.settings, m.set);
      Object.assign(wish.show, m.show);
      wish.size = (_b = m.size) != null ? _b : wish.size;
      icon || (icon = !!m.icon);
      side = (_c = m.side) != null ? _c : side;
      wish.stop || (wish.stop = (_d = m.stop) != null ? _d : "");
    }
    if (icon) {
      wish.icon = side || "only";
      wish.show = __spreadProps(__spreadValues({}, side ? {} : { "icon only": true }), { "show left icon": side === "left", "show right icon": side === "right" });
      if (!side) wish.settings["icon only"] = "True";
    }
    return wish;
  }
  function forOurs(w) {
    const { severity, outlined, text, rounded, disabled, state } = w.settings;
    const stop = w.stop || (w.icon === "only" ? ONLY : rounded ? "Is rounded, which the Button of this file does not have yet" : outlined && text ? "Is outlined and text at once" : "");
    return {
      settings: __spreadValues({ severity: (severity != null ? severity : "primary").toLowerCase(), variant: outlined ? "outlined" : text ? "text" : "filled", size: w.size || "normal", state: disabled ? "disabled" : (state != null ? state : "normal").toLowerCase() }, w.icon ? { iconpos: w.icon } : {}),
      size: "",
      show: { icon: !!w.icon, "show left icon": false, "show right icon": false },
      icon: w.icon,
      stop
    };
  }
  function variantLike(want, variants) {
    return variants.findIndex((v) => {
      const have = new Map(Object.entries(v).map(([k, x]) => [plainName(k), x.trim()]));
      return Object.entries(want).every(([k, x]) => {
        var _a;
        return ((_a = have.get(k)) == null ? void 0 : _a.toLowerCase()) === x.toLowerCase();
      }) && [...have].every(([k, x]) => k in want || START.test(x));
    });
  }

  // src/plugin/parts.ts
  var BATCH4 = 100;
  var ownerOf2 = (c) => {
    var _a;
    return ((_a = c.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? c.parent : c;
  };
  function onMdbPage(node) {
    let p = node;
    while (p && p.type !== "PAGE") p = p.parent;
    return !!p && /\bmdb\b/i.test(p.name);
  }
  async function findParts(roots, progress, cancelled2) {
    var _a;
    const groups = /* @__PURE__ */ new Map();
    const seenMain = /* @__PURE__ */ new Set(), seenUse = /* @__PURE__ */ new Set();
    let read = 0;
    const rest = pacer(() => progress(read));
    const add = (main) => {
      const part = partOf(main.name);
      if (!part) return null;
      let g = groups.get(part.name);
      if (!g) groups.set(part.name, g = { part, mains: [], library: false, unsure: false, uses: [] });
      if (!seenMain.has(main.id)) {
        seenMain.add(main.id);
        if (main.remote) g.library = true;
        else {
          g.mains.push(main);
          if (!onMdbPage(main)) g.unsure = true;
        }
      }
      return g;
    };
    const done = (stopped2) => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length || a.part.name.localeCompare(b.part.name)), cancelled: stopped2 });
    for (const root of roots) {
      if (root.removed) continue;
      const all = [root, ..."findAllWithCriteria" in root ? root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT", "INSTANCE"] }) : []];
      for (let i = 0; i < all.length; i += BATCH4) {
        const batch = all.slice(i, i + BATCH4).filter((n2) => !n2.removed);
        const mains = await Promise.all(batch.map((n2) => n2.type === "INSTANCE" ? n2.getMainComponentAsync() : null));
        for (const [k, n2] of batch.entries()) {
          read++;
          if (n2.removed) continue;
          if (n2.type === "COMPONENT_SET") add(n2);
          else if (n2.type === "COMPONENT") add(ownerOf2(n2));
          else if (mains[k] && !seenUse.has(n2.id)) {
            seenUse.add(n2.id);
            (_a = add(ownerOf2(mains[k]))) == null ? void 0 : _a.uses.push(n2.id);
          }
        }
        await rest();
        if (cancelled2()) return done(true);
      }
    }
    return done(false);
  }
  function writtenNote(g) {
    const notes = new Set(g.mains.filter((m) => !m.removed).map((m) => readNote(m.description)));
    return notes.size === 1 ? [...notes][0] : "";
  }
  async function writeNotes(picks, step2) {
    const out = { done: 0, skipped: [], stopped: false };
    for (const { group, use, shop } of picks) {
      for (const main of group.mains) {
        try {
          if (main.removed) throw new Error("Component no longer exists");
          if (!use.trim()) throw new Error("No match given");
          main.description = withNote(main.description, partNote(group.part, use, shop));
          out.done++;
        } catch (e) {
          out.skipped.push({ nodeId: main.id, nodeName: group.part.name, reason: reasonOf(e) });
        }
        if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      }
    }
    return out;
  }

  // src/plugin/snap.ts
  var plain3 = (v) => typeof v === "symbol" ? "mixed" : v != null ? v : null;
  var round2 = (v) => typeof v === "number" ? Math.round(v * 100) / 100 : plain3(v);
  var json = (v) => JSON.stringify(v, (_, x) => typeof x === "number" ? Math.round(x * 1e3) / 1e3 : x);
  var TEXT2 = ["fontName", "fontSize", "lineHeight", "letterSpacing", "textCase", "textDecoration", "fills"];
  var paints = (v) => Array.isArray(v) ? v.filter((p) => p.visible !== false).map((p) => {
    var _b, _c;
    const _a = p, { boundVariables, imageHash } = _a, rest = __objRest(_a, ["boundVariables", "imageHash"]);
    return __spreadProps(__spreadValues({}, rest), { visible: true, opacity: (_b = rest.opacity) != null ? _b : 1, blendMode: (_c = rest.blendMode) != null ? _c : "NORMAL" });
  }) : plain3(v);
  var pictures = (v) => Array.isArray(v) ? v.filter((p) => p.type === "IMAGE" && p.visible !== false).map((p) => p.imageHash).join() : "";
  var linksIn = (n2) => {
    var _a;
    return [(_a = n2.boundVariables) != null ? _a : {}, ...[n2.fills, n2.strokes, n2.effects].map((l) => Array.isArray(l) ? l.map((p) => {
      var _a2;
      return (_a2 = p.boundVariables) != null ? _a2 : {};
    }) : []), n2.fillStyleId, n2.strokeStyleId, n2.effectStyleId, n2.textStyleId].map((x) => typeof x === "object" ? x : x ? plain3(x) : "");
  };
  var SIZING = { FIXED: "fixed", HUG: "fits its content", FILL: "fills the space" };
  var ownVariants = (n2) => {
    var _a;
    return new Map((((_a = n2.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" ? n2.parent.children : [n2]).map((c) => [c.id, `own variant ${c.name}`]));
  };
  var clicksOf = (n2, own) => {
    var _a;
    return JSON.stringify(((_a = n2.reactions) != null ? _a : []).map((r) => {
      var _a2;
      return [r.trigger, (_a2 = r.actions) != null ? _a2 : r.action];
    }), (k, v) => {
      var _a2;
      return k === "destinationId" ? (_a2 = own.get(v)) != null ? _a2 : v : v;
    });
  };
  async function snap(n2, parent = null, own = ownVariants(n2), show2 = {}) {
    var _a, _b, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v;
    const isText = n2.type === "TEXT", isGroup = n2.type === "GROUP";
    const auto = !!n2.layoutMode && n2.layoutMode !== "NONE";
    const free = !!parent && (!parent.layoutMode || parent.layoutMode === "NONE" || n2.layoutPositioning === "ABSOLUTE");
    const sizing = (axis) => {
      var _a2;
      if (isGroup || isText && (n2.textAutoResize === "WIDTH_AND_HEIGHT" || n2.textAutoResize === "HEIGHT" && axis === "Vertical")) return SIZING.HUG;
      return (_a2 = SIZING[n2[`layoutSizing${axis}`]]) != null ? _a2 : SIZING.FIXED;
    };
    const strokes = paints((_a = n2.strokes) != null ? _a : []);
    const lined = !Array.isArray(strokes) || strokes.length > 0;
    const effects = ((_b = n2.effects) != null ? _b : []).filter((e) => e.visible !== false).map((_c) => {
      var _d = _c, { boundVariables } = _d, e = __objRest(_d, ["boundVariables"]);
      return e;
    });
    const look2 = {};
    const set = (k, v, none) => {
      const s = json(v);
      if (s !== json(none)) look2[k] = s;
    };
    if (isText) {
      const parts2 = n2.getStyledTextSegments([...TEXT2]).map((s) => {
        var _a2;
        return __spreadProps(__spreadValues({}, Object.fromEntries(TEXT2.map((k) => [k, plain3(s[k])]))), { fills: paints((_a2 = s.fills) != null ? _a2 : n2.fills) });
      });
      look2["text style or color"] = [...new Set(parts2.map(json))].sort().join();
      set("text alignment", [(_e = n2.textAlignHorizontal) != null ? _e : "LEFT", (_f = n2.textAlignVertical) != null ? _f : "TOP", (_g = n2.textTruncation) != null ? _g : "DISABLED", (_h = n2.maxLines) != null ? _h : null], ["LEFT", "TOP", "DISABLED", null]);
    } else set("color", paints((_i = n2.fills) != null ? _i : []), []);
    if (lined) set("lines", [strokes, round2(n2.strokeWeight), (_j = n2.strokeAlign) != null ? _j : null, (_k = n2.dashPattern) != null ? _k : [], ...["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"].map((k) => round2(n2[k]))], null);
    const radii = ["topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius"].map((k) => {
      var _a2;
      return round2((_a2 = n2[k]) != null ? _a2 : typeof n2.cornerRadius === "number" ? n2.cornerRadius : 0);
    });
    set("corners", radii, [0, 0, 0, 0]);
    set("shadow or blur", effects, []);
    set("transparency", [round2((_l = n2.opacity) != null ? _l : 1), (_m = n2.blendMode) != null ? _m : "PASS_THROUGH"], [1, "PASS_THROUGH"]);
    set("cropping", [!!n2.clipsContent, !!n2.isMask], [false, false]);
    set("rotation", round2((_n = n2.rotation) != null ? _n : 0), 0);
    if (n2.type === "ELLIPSE") set("shape", n2.arcData, void 0);
    if (["VECTOR", "BOOLEAN_OPERATION", "STAR", "POLYGON"].includes(n2.type)) set("shape", [n2.fillGeometry, lined ? n2.strokeGeometry : []], [[], []]);
    const space = {};
    if (auto) {
      space.direction = String(n2.layoutMode).toLowerCase();
      space.wrapping = n2.layoutWrap === "WRAP" ? "on" : "off";
      space.alignment = [n2.primaryAxisAlignItems, n2.counterAxisAlignItems].filter(Boolean).join(" / ").toLowerCase().replace(/_/g, " ");
      for (const [k, v] of [["gap", n2.itemSpacing], ["row gap", n2.layoutWrap === "WRAP" ? (_o = n2.counterAxisSpacing) != null ? _o : n2.itemSpacing : 0], ["left padding", n2.paddingLeft], ["right padding", n2.paddingRight], ["top padding", n2.paddingTop], ["bottom padding", n2.paddingBottom]])
        space[k] = k === "gap" && n2.primaryAxisAlignItems === "SPACE_BETWEEN" ? 0 : v != null ? v : 0;
      if (n2.layoutMode === "GRID") space.grid = `${n2.gridColumnCount} \xD7 ${n2.gridRowCount}`;
    }
    for (const [k, v] of [["smallest width", n2.minWidth], ["largest width", n2.maxWidth], ["smallest height", n2.minHeight], ["largest height", n2.maxHeight]]) if (v) space[k] = v;
    let part = null;
    if (n2.type === "INSTANCE") {
      const main = await n2.getMainComponentAsync();
      const owner = ((_p = main == null ? void 0 : main.parent) == null ? void 0 : _p.type) === "COMPONENT_SET" ? main.parent : main;
      const settings = {};
      let props = {};
      try {
        props = (_q = n2.componentProperties) != null ? _q : {};
      } catch (e) {
      }
      for (const [k, p] of Object.entries(props)) if (p.type !== "TEXT") settings[k.replace(/#[^#]*$/, "")] = String(p.value);
      part = { id: (_r = main == null ? void 0 : main.id) != null ? _r : "missing", family: (_s = owner == null ? void 0 : owner.id) != null ? _s : "missing", name: (_t = owner == null ? void 0 : owner.name) != null ? _t : n2.name, settings };
    }
    const children = n2.type === "BOOLEAN_OPERATION" ? [] : (_u = n2.children) != null ? _u : [];
    const shown2 = children.filter((c) => {
      var _a2, _b2;
      return c.visible !== false && show2[settingName((_b2 = (_a2 = c.componentPropertyReferences) == null ? void 0 : _a2.visible) != null ? _b2 : "")] !== false;
    });
    const kids = [];
    for (const c of shown2) kids.push(await snap(c, n2, own, show2));
    const me = {
      type: isGroup || n2.type === "COMPONENT" ? "FRAME" : n2.type,
      name: n2.name,
      wraps: 0,
      // In a group, Figma measures from the frame around the group.
      at: free ? parent.type === "GROUP" ? [n2.x - parent.x, n2.y - parent.y] : [n2.x, n2.y] : null,
      width: n2.width,
      height: n2.height,
      across: sizing("Horizontal"),
      down: sizing("Vertical"),
      space,
      look: look2,
      links: json(linksIn(n2)),
      clicks: clicksOf(n2, own),
      text: isText ? n2.characters : null,
      picture: pictures(n2.fills),
      part,
      hidden: children.length - shown2.length,
      kids
    };
    const adds = Object.keys(look2).length || me.hidden || ((_v = n2.reactions) == null ? void 0 : _v.length) || Object.entries(space).some(([k, v]) => typeof v === "number" && k !== "gap" && k !== "row gap" ? v !== 0 : /width|height/.test(k));
    if (parent && n2.type === "FRAME" && auto && kids.length === 1 && me.across === SIZING.HUG && me.down === SIZING.HUG && !adds) return __spreadProps(__spreadValues({}, kids[0]), { at: me.at, wraps: kids[0].wraps + 1 });
    return me;
  }

  // src/plugin/merge.ts
  async function componentAt(id) {
    const n2 = await figma.getNodeByIdAsync(id);
    if (!n2 || n2.removed || n2.type !== "COMPONENT" && n2.type !== "COMPONENT_SET" || !onPage(n2)) throw new Error("That component no longer exists. List the components again.");
    return n2;
  }
  var settingsIn = (o) => {
    var _a;
    try {
      return Object.entries((_a = o.componentPropertyDefinitions) != null ? _a : {}).filter(([, d]) => d.type !== "VARIANT").map(([k]) => k.replace(/#[^#]*$/, ""));
    } catch (e) {
      return [];
    }
  };
  function sizesOf(to) {
    let page = to;
    while (page && page.type !== "PAGE") page = page.parent;
    const base2 = to.name.trim().toLowerCase().replace(/-(small|large)$/, "");
    const all = page.findAllWithCriteria({ types: ["COMPONENT", "COMPONENT_SET"] }).filter((n2) => {
      var _a;
      return ((_a = n2.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET";
    });
    const named = (name) => {
      var _a;
      return to.name.trim().toLowerCase() === name ? to : (_a = all.find((n2) => n2.name.trim().toLowerCase() === name && !retired(n2))) != null ? _a : null;
    };
    return { "": named(base2), small: named(`${base2}-small`), large: named(`${base2}-large`) };
  }
  async function comparePair(fromId, toId, map, counting) {
    var _a, _b, _c, _d, _e;
    const [from, to] = [await componentAt(fromId), await componentAt(toId)];
    const has2 = (o, name) => variantsOf(o).some((v) => Object.keys(settingsOf(v)).some((k) => plainName(k) === name));
    const kit = /^button(?:-(small|large))?$/i.exec(from.name.trim()), fromKit = !!kit && has2(from, "severity") && !has2(from, "variant"), ours = has2(to, "severity") && has2(to, "variant");
    if (from.id === to.id) {
      if (!ours) throw new Error("Choose two different components.");
      const pairs2 = [], variants2 = variantsOf(to), step3 = counting(variants2.length);
      for (const v of variants2) {
        const own2 = await snap(v);
        pairs2.push({ from: v, to: v, uses: (await v.getInstancesAsync()).filter((n2) => !n2.removed && onPage(n2)), result: compare(own2, own2) });
        if (await step3(1)) return null;
      }
      return { from, to, pairs: pairs2, variants: variants2, settings: [], warn: "" };
    }
    const part = !has2(to, "severity") ? "" : onMdbPage(from) ? (_b = (_a = partOf(from.name)) == null ? void 0 : _a.use) != null ? _b : "" : fromKit && ours ? "p-button" : "";
    const wishOf = (mine) => {
      var _a2, _b2;
      const w = translate(part, mine);
      if (w && fromKit) w.size = (_b2 = (_a2 = kit[1]) == null ? void 0 : _a2.toLowerCase()) != null ? _b2 : "";
      return w && ours ? forOurs(w) : w;
    };
    const sizes = !translate(part, {}) ? null : ours ? { "": to, small: null, large: null } : sizesOf(to);
    const variants = sizes ? [.../* @__PURE__ */ new Set([to, ...Object.values(sizes)])].flatMap((o) => o ? variantsOf(o) : []) : variantsOf(to), pairs = [], snaps = /* @__PURE__ */ new Map(), codes = [], words2 = variants.map(settingsOf);
    const siblings = /* @__PURE__ */ new Map();
    const own = (v) => {
      var _a2;
      const key = ((_a2 = v.parent) == null ? void 0 : _a2.type) === "COMPONENT_SET" ? v.parent.id : v.id;
      if (!siblings.has(key)) siblings.set(key, ownVariants(v));
      return siblings.get(key);
    };
    const snapOf = async (i) => {
      if (!snaps.has(i)) snaps.set(i, await snap(variants[i], null, own(variants[i])));
      return snaps.get(i);
    };
    const old = variantsOf(from), step2 = counting(old.length + (sizes ? 0 : variants.length));
    if (!sizes) for (const i of variants.keys()) {
      codes.push(codeOf(await snapOf(i)));
      if (await step2(1)) return null;
    }
    for (const v of old) {
      const mine = settingsOf(v), { index, lost } = pickVariant(mine, {}, words2);
      const mySnap = await snap(v, null, own(v)), code = codeOf(mySnap), near2 = sizes ? { index: -1, score: 0 } : closest(code, codes);
      const named = Object.keys(mine).length && !lost.length ? index : -1;
      const score = named < 0 || sizes ? -1 : closest(code, [codes[named]]).score;
      const auto = named >= 0 && (score >= near2.score || near2.score < 2) ? named : near2.score >= 0.6 || variants.length === 1 && from.type === "COMPONENT" ? near2.index : -1;
      const wish = sizes ? wishOf(mine) : null;
      let listed, found = auto;
      if (wish && sizes) {
        const owner = sizes[wish.size], start = owner ? variants.indexOf(variantsOf(owner)[0]) : 0, at = owner ? variantLike(wish.settings, words2.slice(start, start + variantsOf(owner).length)) : -1;
        const need = Object.entries(wish.settings).map(([k, x]) => `${k}: ${x}`).join(", ");
        listed = wish.stop || (!owner ? `Needs "${(_d = (_c = sizes[""]) == null ? void 0 : _c.name) != null ? _d : to.name}-${wish.size}", which is not in this file yet` : at < 0 ? `Needs "${owner.name}" with ${need || "normal settings"}, which is not in this file yet` : "");
        found = listed ? -1 : start + at;
      }
      const chosen = map[v.id] === void 0 ? found : variants.findIndex((x) => x.id === map[v.id]);
      const uses = (await v.getInstancesAsync()).filter((n2) => !n2.removed && onPage(n2));
      const target = chosen < 0 ? null : wish && Object.values(wish.show).includes(false) ? await snap(variants[chosen], null, own(variants[chosen]), wish.show) : await snapOf(chosen);
      pairs.push({ from: v, to: (_e = variants[chosen]) != null ? _e : null, uses, result: target && compare(mySnap, target), show: wish == null ? void 0 : wish.show, listed: listed === "" && chosen !== found ? void 0 : listed });
      if (await step2(1)) return null;
    }
    const gone = retired(to), state = gone === "Archive" ? "in the archive" : gone || statusOf(to) === "IDEA" ? `marked ${gone || "IDEA"}` : "";
    const known3 = new Set(settingsIn(to).map(settingName));
    return { from, to, pairs, variants, settings: settingsIn(from).filter((k) => !known3.has(settingName(k))), warn: state && `"${to.name}" is ${state}. Are you sure that it stays?` };
  }
  var LARGE = 100;
  async function detect(locals, progress, step2) {
    var _a;
    const entries = [], snaps = /* @__PURE__ */ new Map();
    const broken = [], unread = [], levels = /* @__PURE__ */ new Map();
    let large = 0, ideas = 0;
    for (const [i, { node }] of locals.entries()) {
      progress(i + 1);
      const status = statusOf(node);
      const variants = variantsOf(node), codes = [], kept = [];
      try {
        void node.componentPropertyDefinitions;
      } catch (e) {
        broken.push(node.id);
      }
      if (status === "IDEA") ideas++;
      else if (variants.length > LARGE) large++;
      else try {
        for (const v of variants) {
          const s = await snap(v);
          kept.push(s);
          codes.push(codeOf(s));
          if (await step2()) return null;
        }
      } catch (e) {
        unread.push(node.id);
        kept.length = codes.length = 0;
      }
      if (kept.length) levels.set(node.id, levelOf(kept));
      snaps.set(node.id, kept);
      entries.push({ id: node.id, variants: variants.length, uses: 0, old: !!retired(node), codes });
    }
    const maybe = new Set(findCandidates(entries).flatMap((c) => [c.from, c.to]));
    for (const [i, e] of entries.entries()) if (maybe.has(e.id) || e.old) {
      for (const v of variantsOf(locals[i].node)) {
        e.uses += (await v.getInstancesAsync()).length;
        if (await step2()) return null;
      }
    }
    const by = new Map(entries.map((e) => [e.id, e])), nodes = new Map(locals.map((l) => [l.node.id, l.node]));
    let archived = 0;
    const list = [];
    for (const c of findCandidates(entries)) {
      const from = by.get(c.from), to = by.get(c.to);
      const results = from.codes.map((code, i) => compare(snaps.get(c.from)[i], snaps.get(c.to)[closest(code, to.codes).index]));
      const match = Math.floor(results.reduce((n2, x) => n2 + x.match, 0) / results.length);
      if (match >= 50 && from.old && !from.uses) archived++;
      else if (match >= 50) list.push(__spreadProps(__spreadValues({}, c), { uses: from.uses, old: retired(nodes.get(c.from)), match, children: ((_a = results.find((x) => x.match < 100)) != null ? _a : results[0]).children }));
      if (await step2()) return null;
    }
    const listed = new Set(list.map((c) => c.from));
    const leftovers = entries.filter((e) => e.old && e.uses && !listed.has(e.id)).map((e) => ({ id: e.id, uses: e.uses, old: retired(nodes.get(e.id)) })).sort((a, b) => b.uses - a.uses);
    return { levels, leftovers, list: list.sort((a, b) => Number(b.uses > 0) - Number(a.uses > 0) || b.match - a.match || b.uses - a.uses), large, ideas, archived, broken, unread };
  }
  var inMain2 = (n2) => {
    for (let p = n2.parent; p && p.type !== "PAGE"; p = p.parent) if (p.type === "COMPONENT") return true;
    return false;
  };
  function pointedAt(all, nodeOf, selected) {
    const mine = all.filter((x) => {
      const { id } = nodeOf(x);
      return selected.some((s) => s === id || s.startsWith(`${id.startsWith("I") ? "" : "I"}${id};`));
    });
    return mine.length ? mine : all.filter((x) => {
      for (let p = nodeOf(x); p; p = p.parent) if (selected.includes(p.id)) return true;
      return false;
    });
  }
  function whyNot(c, selected) {
    const every = c.pairs.flatMap((p) => p.uses.map((node) => ({ node, p }))), ready = every.filter((x) => x.p.to && !isNested(x.node));
    if (pointedAt(ready, (x) => x.node, selected).length) return "";
    const [hit] = pointedAt(every, (x) => x.node, selected);
    if (!hit) return "";
    return hit.p.to ? "It is inside an instance and follows its main component. Select it there" : hit.p.listed || "No variant is chosen for it";
  }
  function usesOf(c, one, selected = []) {
    const all = c.pairs.flatMap((p) => p.to ? p.uses.filter((n2) => !isNested(n2)).map((node) => ({ node, from: p.from, to: p.to, show: p.show })) : []);
    if (!one) return all;
    const pointed = pointedAt(all, (u) => u.node, selected);
    if (pointed.length) return pointed;
    if (c.from.id === c.to.id) return [];
    const open2 = all.filter((u) => !isLocked(u.node)), free = open2.filter((u) => !inMain2(u.node));
    return free.length ? free : open2.slice(0, 1);
  }
  function clash(picks) {
    var _a, _b;
    const gone = new Set(picks.map((p) => p.from));
    return (_b = (_a = picks.find((p) => gone.has(p.to))) == null ? void 0 : _a.to) != null ? _b : "";
  }
  function likeUses(c) {
    const like = c.pairs.filter((p) => p.result && p.result.verdict !== "different");
    return { uses: usesOf(__spreadProps(__spreadValues({}, c), { pairs: like }), false), kept: c.pairs.filter((p) => !like.includes(p)).reduce((n2, p) => n2 + p.uses.filter((u) => !isNested(u)).length, 0) };
  }
  async function mergeUses(uses, to, one, mains, step2, own) {
    var _a;
    const out = { done: [], resized: [], restyled: [], skipped: [], stopped: false }, tried2 = /* @__PURE__ */ new Set();
    for (const { node, from, to: variant, show: show2 } of uses) {
      try {
        if (node.removed || ((_a = await node.getMainComponentAsync()) == null ? void 0 : _a.id) !== from.id) throw new Error("Changed since the comparison");
        if (isLocked(node)) throw new Error("Layer is locked");
        for (let p = node.parent; p; p = p.parent) if (p.id === to.id) throw new Error(`Is part of "${to.name}" itself`);
        guard(node, true, mains);
        const { width, height } = node, look2 = seen(node);
        if (from.id === variant.id) await tidy2(node, variant);
        else await swapTo(node, from, variant, show2, own, tried2);
        if (Math.abs(node.width - width) > 1 || Math.abs(node.height - height) > 1) out.resized.push(node.id);
        if (seen(node) !== look2) out.restyled.push(node.id);
        out.done.push(node.id);
      } catch (e) {
        out.skipped.push({ nodeId: node.id, nodeName: node.removed ? "" : node.name, reason: reasonOf(e) });
      }
      if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      if (one && out.done.length) break;
    }
    return out;
  }

  // src/plugin/package.ts
  var stopped = (stop) => ({ steps: [], vars: /* @__PURE__ */ new Map(), stop });
  var boundTo = (node, field) => {
    var _a, _b;
    const b = (_a = node.boundVariables) == null ? void 0 : _a[field];
    return (_b = Array.isArray(b) ? b[0] : b) == null ? void 0 : _b.id;
  };
  function layersOf(variant) {
    const out = [{ node: variant, own: true }];
    const walk = (parent, set) => {
      for (const node of parent.children) {
        const inside = set != null ? set : node.type === "INSTANCE" ? new Set(node.overrides.map((o) => o.id)) : null;
        out.push({ node, own: !inside || inside.has(node.id) });
        if ("children" in node) walk(node, inside);
      }
    };
    walk(variant, null);
    return out;
  }
  async function colorFixes(variant, colors, vars, nameOf2) {
    var _a, _b, _c;
    const out = [];
    for (const { node, own } of layersOf(variant)) for (const field of ["fills", "strokes"]) {
      const paints2 = field in node ? node[field] : [];
      if (!Array.isArray(paints2)) continue;
      for (const [i, p] of paints2.entries()) {
        const id = p.type === "SOLID" ? (_b = (_a = p.boundVariables) == null ? void 0 : _a.color) == null ? void 0 : _b.id : void 0;
        if (p.type !== "SOLID" || !id) continue;
        const name = await nameOf2(id);
        if (!colors.has(name)) continue;
        const { variable, value } = vars.get(name);
        if (variable.id === id) continue;
        out.push({ variant, what: name, from: __spreadProps(__spreadValues({}, p.color), { a: (_c = p.opacity) != null ? _c : 1 }), to: value, run() {
          var _a2;
          if (!own) throw new Error("This color comes from the icon itself; change it in the icon component");
          const now = [...node[field]], old = now[i];
          now[i] = __spreadProps(__spreadValues({}, figma.variables.setBoundVariableForPaint(old, "color", variable)), { opacity: (_a2 = old.opacity) != null ? _a2 : 1 });
          node[field] = now;
        } });
      }
    }
    return out;
  }
  var SIDE = { MIN: "left", MAX: "right", SPACE_BETWEEN: "spread" };
  function textFixes(variant, font) {
    const out = [], { variable, value } = font;
    if (variant.primaryAxisAlignItems !== "CENTER") out.push({ variant, what: "Position of the text", from: SIDE[variant.primaryAxisAlignItems], to: "center", run() {
      variant.primaryAxisAlignItems = "CENTER";
    } });
    for (const node of variant.children) {
      if (node.type !== "TEXT" || boundTo(node, "fontFamily") === variable.id) continue;
      out.push({ variant, what: "Font", from: node.getStyledTextSegments(["fontName"])[0].fontName.family, to: value, async run() {
        await loadFonts2(node);
        await loadFamily(value);
        node.setBoundVariable("fontFamily", variable);
      } });
    }
    return out;
  }
  function sizeFixes(variant, token, vars) {
    const names2 = sizeTokens(token), out = [];
    const need = (node, what, fields, name, before = () => {
    }) => {
      const { variable, value } = vars.get(name);
      if (fields.every((f) => boundTo(node, f) === variable.id)) return;
      out.push({ variant, what, from: node[fields[0]], to: value, async run() {
        await before();
        for (const f of fields) node.setBoundVariable(f, variable);
      } });
    };
    const alone = Object.entries(settingsOf(variant)).some(([k, v]) => k.trim().toLowerCase() === "icon only" && /^true$/i.test(v));
    need(variant, "Space above and below", ["paddingTop", "paddingBottom"], names2.y);
    if (!alone) need(variant, "Space at the sides", ["paddingLeft", "paddingRight"], names2.x);
    for (const { node, own } of layersOf(variant)) {
      if (node.type === "TEXT" && own && (node.parent === variant || boundTo(node, "fontSize"))) need(node, "Text size", ["fontSize"], names2.font, () => loadFonts2(node));
    }
    if (alone) {
      need(variant, "Only an icon: width", ["width"], names2.width, () => {
        variant.layoutSizingHorizontal = "FIXED";
      });
      need(variant, "Only an icon: height", ["height"], names2.width, () => {
        variant.layoutSizingVertical = "FIXED";
      });
    }
    return out;
  }
  var variantsIn = (set) => set.children;
  var pageOf = (n2) => {
    let p = n2;
    while (p.type !== "PAGE") p = p.parent;
    return p;
  };
  function names() {
    const known3 = /* @__PURE__ */ new Map();
    return async (id) => {
      var _a, _b;
      if (!known3.has(id)) known3.set(id, (_b = (_a = await figma.variables.getVariableByIdAsync(id)) == null ? void 0 : _a.name) != null ? _b : "");
      return known3.get(id);
    };
  }
  async function openIn(set, size, pack, vars, pause) {
    const out = [], colors = new Set(pack.colors), nameOf2 = names();
    for (const v of variantsIn(set)) {
      out.push(...await colorFixes(v, colors, vars, nameOf2), ...textFixes(v, vars.get(pack.font)), ...size ? sizeFixes(v, size.token, vars) : []);
      if (await pause()) return null;
    }
    return out;
  }
  async function readPackage(pack, locals, store2, pause) {
    var _a, _b;
    const named = (name) => locals.filter((l) => l.node.name.trim().toLowerCase() === name && !retired(l.node));
    const all = [pack.base, ...pack.sizes.map((s) => s.name)].map((name) => ({ name, hits: named(name) }));
    const twice = all.find((a) => a.hits.length > 1);
    if (twice) return stopped(`There are ${twice.hits.length} components called "${twice.name}". Keep one, and rename or archive the other.`);
    const [base2, ...sizes] = all.map((a) => {
      var _a2, _b2;
      return (_b2 = (_a2 = a.hits[0]) == null ? void 0 : _a2.node) != null ? _b2 : null;
    });
    if (!base2) return stopped(`"${pack.base}" is not in this file. Bring it in from the PrimeNG kit first.`);
    const flat = [base2, ...sizes].find((n2) => n2 && n2.type !== "COMPONENT_SET");
    if (flat) return stopped(`"${flat.name}" has no variants, so it is not the button of the kit.`);
    const away = sizes.find((n2) => n2 && pageOf(n2) !== pageOf(base2));
    if (away) return stopped(`"${away.name}" is on page "${pageOf(away).name}". Move it to page "${pageOf(base2).name}", next to "${pack.base}".`);
    const vars = /* @__PURE__ */ new Map(), missing = [];
    for (const name of [pack.font, ...pack.colors, ...pack.sizes.flatMap((s) => Object.values(sizeTokens(s.token)))]) {
      const own = store2.infos.filter((v) => !v.remote && v.name === name);
      if (own.some((v) => !sameValue(void 0, v.value, own[0].value))) return stopped(`This file has two variables called "${name}" with different values. Keep one.`);
      if (own.length) vars.set(name, { variable: store2.get(own[0].id), value: own[0].value });
      else missing.push(name);
    }
    if (missing.length) return stopped(`This file has no variable called ${missing.slice(0, 3).map((n2) => `"${n2}"`).join(", ")}${missing.length > 3 ? ` and ${missing.length - 3} more` : ""}. Bring in the variables of the PrimeNG kit first.`);
    const steps = [];
    for (const [i, size] of [null, ...pack.sizes].entries()) {
      const set = [base2, ...sizes][i];
      const open2 = await openIn(set != null ? set : base2, size, pack, vars, pause);
      if (!open2) return null;
      steps.push({ title: (_a = size == null ? void 0 : size.title) != null ? _a : "Colors and text", name: (_b = size == null ? void 0 : size.name) != null ? _b : pack.base, set, size, fixes: set ? open2 : [], changes: summary(open2) });
    }
    return { steps, vars, stop: "" };
  }
  function valuesToChange(state, mains) {
    const count2 = (list) => list.reduce((n2, c) => n2 + c.count, 0);
    const [base2] = state.steps, open2 = (s) => mains.has(s.set.id) ? s.fixes.length : 0;
    return state.steps.reduce((n2, s) => n2 + (s.set ? open2(s) : count2(s.changes) - open2(base2)), 0);
  }
  async function runPackage(pack, state, mains, handled) {
    const r = { made: [], changes: {}, done: 0, skipped: [], stopped: false }, ok = new Set(mains);
    const base2 = state.steps[0].set;
    for (const step2 of state.steps) {
      let set = step2.set, fixes = step2.fixes;
      if (!set) {
        set = base2.clone();
        set.name = step2.name;
        ok.add(set.id);
        const page = pageOf(base2), right = Math.max(...page.children.filter((n2) => n2.id !== set.id).map((n2) => n2.x + n2.width));
        page.appendChild(set);
        set.x = right + 40;
        set.y = base2.y;
        r.made.push(step2.name);
        fixes = await openIn(set, step2.size, pack, state.vars, () => handled(0));
      } else if (fixes.length && !ok.has(set.id)) {
        r.skipped.push({ nodeId: set.id, nodeName: set.name, reason: "In a main component you did not tick" });
        continue;
      }
      if (!fixes) {
        r.stopped = true;
        break;
      }
      const did = [];
      for (const f of fixes) {
        try {
          guard(f.variant, false, ok);
          await f.run();
          did.push(f);
        } catch (e) {
          r.skipped.push({ nodeId: f.variant.id, nodeName: f.variant.name, reason: reasonOf(e) });
        }
        if (await handled(1)) {
          r.stopped = true;
          break;
        }
      }
      r.done += did.length;
      r.changes[step2.name] = summary(did);
      if (r.stopped) break;
    }
    return r;
  }

  // src/plugin/shadows.ts
  var TYPES2 = ["FRAME", "COMPONENT", "INSTANCE", "GROUP", "RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "LINE", "BOOLEAN_OPERATION", "TEXT"];
  var shown = (node) => {
    var _a;
    return ((_a = node.effects) != null ? _a : []).filter((e) => e.visible !== false);
  };
  var isShadow = (e) => e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW";
  var layersOf2 = (effects) => effects.filter(isShadow).map((e) => {
    var _a;
    return {
      inner: e.type === "INNER_SHADOW",
      x: e.offset.x,
      y: e.offset.y,
      blur: e.radius,
      spread: (_a = e.spread) != null ? _a : 0,
      r: e.color.r,
      g: e.color.g,
      b: e.color.b,
      a: e.color.a
    };
  });
  var toEffects = (layers2) => layers2.map((s) => ({
    type: "DROP_SHADOW",
    visible: true,
    blendMode: "NORMAL",
    offset: { x: s.x, y: s.y },
    radius: s.blur,
    spread: s.spread,
    color: { r: s.r, g: s.g, b: s.b, a: s.a }
  }));
  var isOurs = (name, css) => {
    const own = /^shadow\/(.+)$/.exec(name);
    const shop = own && shadowNamed(own[1]);
    return !!shop && shadowCss(shop.layers) === css;
  };
  async function findShadows(roots, progress, cancelled2) {
    var _a, _b, _c;
    const groups = /* @__PURE__ */ new Map();
    const styles = /* @__PURE__ */ new Map();
    const seen2 = /* @__PURE__ */ new Set();
    const rest = pacer(() => progress(seen2.size));
    const done = (stopped2) => ({ groups: [...groups.values()].sort((a, b) => b.uses.length - a.uses.length), cancelled: stopped2 });
    for (const root of roots) {
      if (root.removed) continue;
      const nodes = [root, ..."findAllWithCriteria" in root ? root.findAllWithCriteria({ types: [...TYPES2] }) : []];
      for (const node of nodes) {
        await rest();
        if (cancelled2()) return done(true);
        if (node.removed || seen2.has(node.id) || !("effects" in node)) continue;
        const layers2 = layersOf2(shown(node));
        if (!layers2.length) continue;
        seen2.add(node.id);
        const id = node.effectStyleId || "";
        if (id && !styles.has(id)) styles.set(id, (_b = (_a = await figma.getStyleByIdAsync(id).catch(() => null)) == null ? void 0 : _a.name) != null ? _b : "a style");
        const css = shadowCss(layers2), style2 = (_c = styles.get(id)) != null ? _c : "";
        if (isOurs(style2, css)) continue;
        const key = `${css}|${style2}`;
        let g = groups.get(key);
        if (!g) groups.set(key, g = { css, layers: layers2, style: style2, uses: [] });
        const place2 = placeOf(node);
        g.uses.push({ nodeId: node.id, nodeName: node.name, instance: place2.inInstance, locked: place2.locked });
      }
    }
    return done(false);
  }
  async function styleFor(name) {
    const shop = shadowNamed(name);
    if (!shop) throw new Error(`"${name}" is not a shop shadow`);
    const old = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === styleName(name));
    if (old) {
      if (shadowCss(layersOf2(old.effects)) !== shadowCss(shop.layers)) throw new Error(`The style "${old.name}" exists with other values`);
      return old.id;
    }
    const style2 = figma.createEffectStyle();
    style2.name = styleName(name);
    style2.effects = toEffects(shop.layers);
    style2.description = `Shop code: shadow-${name}`;
    return style2.id;
  }
  async function linkShadows(picks, mains, step2) {
    const out = { done: 0, followed: 0, skipped: [], stopped: false };
    const ids = /* @__PURE__ */ new Map();
    for (const instance of [false, true]) for (const { group, to } of picks) {
      const uses = group.uses.filter((u) => u.instance === instance);
      if (!uses.length) continue;
      if (!ids.has(to)) ids.set(to, to === NO_SHADOW ? "" : await styleFor(to).catch((e) => new Error(reasonOf(e))));
      const id = ids.get(to);
      for (const u of uses) {
        try {
          if (id instanceof Error) throw id;
          const found = await figma.getNodeByIdAsync(u.nodeId);
          const node = instance && found && !found.removed ? (await spotOf(found, false)).node : found;
          const effects = node && !node.removed && "effects" in node ? shown(node) : null;
          if (!effects) throw new Error("Layer no longer exists");
          const already = instance && !!id && node.effectStyleId === id;
          if (already || shadowCss(layersOf2(effects)) !== group.css) {
            if (!instance) throw new Error("Changed since the search");
            out.followed++;
          } else {
            guard(node, false, mains);
            if (placeOf(node).locked) throw new Error("Layer is locked");
            if (effects.some((e) => !isShadow(e))) throw new Error("Also has a blur or another effect; set it by hand");
            const n2 = node;
            await n2.setEffectStyleIdAsync(id);
            if (!id) n2.effects = [];
            out.done++;
          }
        } catch (e) {
          out.skipped.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason: reasonOf(e) });
        }
        if (await step2(1)) return __spreadProps(__spreadValues({}, out), { stopped: true });
      }
    }
    return out;
  }

  // src/plugin/main.ts
  var store = new VariableStore();
  var base = DEFAULT_BASE;
  var usages = [];
  var notices = [];
  var rows = [];
  var health = [];
  var replaceRows = [];
  var layers = 0;
  var scanned = /* @__PURE__ */ new Set();
  var last = null;
  var icons = [];
  var ownIcons = /* @__PURE__ */ new Map();
  var iconPlace = null;
  var parts = [];
  var partPlace = null;
  var shadows = [];
  var shadowPlace = null;
  var sources = [];
  var sourcePlace = null;
  var tried = "";
  var aimed = [];
  var packed = {};
  var inspecting = null;
  var cancelled = false;
  var inspectRunning = false;
  var queue = Promise.resolve();
  var send = (m) => figma.ui.postMessage(m);
  var uiRow = (r) => {
    var _a, _b;
    const count2 = (f) => new Set(r.usages.filter(f).map((u) => u.nodeId)).size;
    const linked = r.usages[0].linked;
    return {
      id: r.id,
      kind: r.kind,
      value: r.value,
      target: r.target,
      exact: r.exact,
      confident: r.confident,
      note: r.note,
      alternatives: r.alternatives,
      layers: count2(() => true),
      instances: count2((u) => u.inInstance),
      locked: count2((u) => u.locked),
      scope: r.usages[0].scope,
      linkedTo: linked && (linked === "style" ? "a style" : (_b = (_a = store.get(linked)) == null ? void 0 : _a.name) != null ? _b : "a variable")
    };
  };
  function sendResult() {
    var _a;
    rows = buildRows(usages, store.infos, base);
    health = checkHealth(store.infos, base);
    send({
      type: "result",
      rows: rows.map(uiRow),
      notices,
      health,
      vars: store.infos,
      base,
      evidence: baseEvidence(usages),
      layers,
      where: (_a = last == null ? void 0 : last.label) != null ? _a : ""
    });
  }
  var open = (u) => !u.linked && u.value !== 0;
  async function runScan(roots, hidden) {
    figma.skipInvisibleInstanceChildren = !hidden;
    cancelled = false;
    const found = await scan(
      roots,
      { hidden, linked: true, deep: true },
      (n2) => send({ type: "busy", text: `Scanning\u2026 ${n2} layers`, cancellable: true }),
      () => cancelled
    );
    if (found.cancelled) return false;
    await store.refresh();
    await store.addLinked(found.usages);
    usages = found.usages.filter(open);
    scanned = found.ids;
    notices = found.notices;
    layers = found.layers;
    sendResult();
    return true;
  }
  async function rootsOf(ids) {
    const nodes = await Promise.all(ids.map((id) => figma.getNodeByIdAsync(id)));
    return nodes.flatMap((n2) => !n2 ? [] : n2.type === "PAGE" ? [...n2.children] : [n2]);
  }
  var inComponent = (node) => {
    for (let n2 = node; n2 && n2.type !== "PAGE"; n2 = n2.parent) if (n2.type === "COMPONENT") return true;
    return false;
  };
  async function update(touched) {
    if (!last) return;
    const mine = [...touched].filter((n2) => !n2.removed && scanned.has(n2.id));
    const ids = new Set(mine.map((n2) => n2.id));
    usages = usages.filter((u) => !ids.has(u.nodeId));
    notices = notices.filter((n2) => !ids.has(n2.nodeId));
    const rest = pacer();
    for (const node of mine) {
      if (node.removed) continue;
      const found = [];
      readNode(node, { hidden: last.hidden, linked: true, deep: false }, found, notices);
      for (const u of found) if (open(u)) usages.push(u);
      await rest();
    }
    await store.refresh();
    sendResult();
    if ([...touched].some((n2) => !n2.removed && inComponent(n2))) await runScan(await rootsOf(last.rootIds), last.hidden);
  }
  async function inspect() {
    var _a;
    if (!inspecting) return;
    cancelled = false;
    inspectRunning = true;
    figma.skipInvisibleInstanceChildren = false;
    const found = await scan(
      figma.currentPage.selection,
      { hidden: true, linked: true, deep: inspecting.deep },
      (n2) => send({ type: "busy", text: `Reading\u2026 ${n2} layers`, cancellable: true }),
      () => cancelled
    ).finally(() => {
      inspectRunning = false;
    });
    if (found.cancelled) {
      replaceRows = [];
      return send({ type: "inspected", rows: [], vars: store.infos, base, layers: 0 });
    }
    await store.refresh();
    await store.addLinked(found.usages);
    const map = /* @__PURE__ */ new Map();
    for (const u of found.usages) {
      const id = [u.kind, showValue(u.kind, u.value), (_a = u.linked) != null ? _a : ""].join("|");
      const row = map.get(id);
      if (row) row.usages.push(u);
      else map.set(id, { id, kind: u.kind, value: u.value, usages: [u], target: null, exact: false, confident: false, note: "", alternatives: [] });
    }
    replaceRows = [...map.values()];
    send({ type: "inspected", rows: replaceRows.map(uiRow), vars: store.infos, base, layers: found.layers });
  }
  function sendIcons(where) {
    send({
      type: "icons",
      where,
      icons: icons.map((g) => __spreadProps(__spreadValues({
        mdb: g.mdb,
        preview: g.preview
      }, matchIcon(g.mdb)), {
        mains: g.uses.filter((u) => u.main).length,
        uses: g.uses.filter((u) => !u.main).length,
        nested: g.uses.filter((u) => !u.main && u.nested).length,
        locked: g.uses.filter((u) => u.locked).length
      }))
    });
  }
  async function searchIcons(place2) {
    iconPlace = place2;
    cancelled = false;
    figma.skipInvisibleInstanceChildren = true;
    const found = { groups: /* @__PURE__ */ new Map(), seen: /* @__PURE__ */ new Set() };
    const pages = place2.file ? place2.rootIds.map((id) => [id]) : [place2.rootIds];
    icons = [];
    for (const [i, ids] of pages.entries()) {
      const progress = (n2) => send({ type: "busy", text: `${place2.file ? `Page ${i + 1} of ${pages.length}` : "Looking for icons"}\u2026 ${n2} found`, cancellable: true });
      progress(found.seen.size);
      if (place2.file) {
        const page = await figma.getNodeByIdAsync(ids[0]);
        if ((page == null ? void 0 : page.type) !== "PAGE") continue;
        await page.loadAsync();
      }
      const result = await findIcons(await rootsOf(ids), progress, () => cancelled, found);
      if (result.cancelled || cancelled) {
        icons = [];
        figma.notify("Search cancelled");
        return sendIcons("");
      }
      icons = result.groups;
    }
    sendIcons(place2.label);
  }
  var fileOr = (where) => where === "file" ? { rootIds: figma.root.children.map((p) => p.id), label: "whole file", file: true } : placeFor(where);
  async function searchSources() {
    if (!sourcePlace) return;
    const place2 = sourcePlace;
    cancelled = false;
    figma.skipInvisibleInstanceChildren = true;
    const busy = (text) => send({ type: "busy", text, cancellable: true });
    const stop = () => {
      sources = [];
      figma.notify("Search cancelled");
      send({ type: "sources", sources: [], locals: [], where: "" });
    };
    const locals = await localComponents((n2, all) => busy(`Reading the components in this file\u2026 page ${n2} of ${all}`), () => cancelled);
    if (!locals) return stop();
    const found = nothingFound();
    const pages = place2.file ? place2.rootIds.map((id) => [id]) : [place2.rootIds];
    for (const [i, ids] of pages.entries()) {
      const progress = (n2) => busy(`${place2.file ? `Page ${i + 1} of ${pages.length}` : "Looking for external components"}\u2026 ${n2} found`);
      progress(found.seen.size);
      if (await findSources(await rootsOf(ids), found, progress, () => cancelled) || cancelled) return stop();
    }
    sources = [...found.groups.values()].sort((a, b) => b.uses.length - a.uses.length);
    send({
      type: "sources",
      where: place2.label,
      locals: locals.map((l) => ({ id: l.node.id, name: l.node.name, page: l.page, old: retired(l.node), mdb: mdbOf(l.node) })),
      sources: sources.map((g) => {
        var _a, _b;
        return __spreadProps(__spreadValues({
          key: g.key,
          name: g.name,
          origin: g.origin
        }, suggestLocal(g, locals)), {
          prime: (_b = (_a = partOf(g.name)) == null ? void 0 : _a.use) != null ? _b : "",
          uses: g.uses.length,
          nested: g.uses.filter((u) => u.nested).length,
          locked: g.uses.filter((u) => u.locked).length
        });
      })
    });
  }
  function counter(label2, total, unit = "", slice) {
    let handled = 0;
    const show2 = () => send({ type: "busy", text: `${label2}\u2026 ${handled}/${total}${unit}`, cancellable: true });
    const rest = pacer(show2, slice);
    cancelled = false;
    show2();
    return async (n2) => {
      handled += n2;
      await rest();
      return cancelled;
    };
  }
  var choiceKey = (m, c) => JSON.stringify([m.from, m.to, c.pairs.map((p) => {
    var _a, _b;
    return (_b = (_a = p.to) == null ? void 0 : _a.id) != null ? _b : "";
  })]);
  async function runCompare(m) {
    figma.skipInvisibleInstanceChildren = false;
    const c = await comparePair(m.from, m.to, m.map, (total) => counter("Comparing", total));
    if (!c) figma.notify("Cancelled; nothing was changed");
    return c;
  }
  var mdbOf = (n2) => {
    var _a, _b;
    return onMdbPage(n2) ? (_b = (_a = partOf(n2.name)) == null ? void 0 : _a.use) != null ? _b : "" : null;
  };
  var leftOf = (c) => c.pairs.reduce((n2, p) => n2 + p.uses.length, 0);
  function placesOf(uses) {
    var _a;
    const found = /* @__PURE__ */ new Map();
    for (const u of uses) {
      let box = u.parent;
      while (!["INSTANCE", "COMPONENT", "PAGE"].includes(box.type) && box.parent.type !== "PAGE") box = box.parent;
      const { name } = box.type === "COMPONENT" ? ownerOf(box) : box, page = pageOf2(u).name, copy = box.type === "INSTANCE", key = JSON.stringify([name, page, copy]);
      const place2 = (_a = found.get(key)) != null ? _a : { name, page, copy, ids: [] };
      place2.ids.push(u.id);
      found.set(key, place2);
    }
    return [...found.values()].sort((a, b) => b.ids.length - a.ids.length);
  }
  var summaryOf = (m, c) => ({
    from: m.from,
    to: m.to,
    fromName: c.from.name,
    toName: c.to.name,
    settings: c.settings,
    warn: c.warn,
    variants: c.variants.map((v) => {
      var _a;
      return { id: v.id, name: ((_a = v.parent) == null ? void 0 : _a.type) === "COMPONENT_SET" && v.parent !== c.to ? `${v.parent.name}: ${v.name}` : v.name };
    }),
    pairs: c.pairs.map((p) => {
      var _a, _b;
      return { id: p.from.id, name: p.from.name, to: (_b = (_a = p.to) == null ? void 0 : _a.id) != null ? _b : "", uses: p.uses.length, places: placesOf(p.uses), result: p.result, listed: p.listed };
    }),
    left: leftOf(c),
    nested: c.pairs.reduce((n2, p) => n2 + p.uses.filter(isNested).length, 0),
    inMains: c.pairs.reduce((n2, p) => n2 + p.uses.filter((u) => !isNested(u) && inMain2(u)).length, 0),
    tried: tried === choiceKey(m, c)
  });
  var sendCompared = (m, c) => send({ type: "compared", compared: summaryOf(m, c) });
  function placeFor(where) {
    const page = figma.currentPage;
    if (where === "page") return { rootIds: [page.id], label: `page "${page.name}"` };
    if (page.selection.length) return { rootIds: page.selection.map((n2) => n2.id), label: `${page.selection.length} selected` };
    send({ type: "error", text: "Select one or more layers first." });
    return null;
  }
  var keyOf = (g) => `${g.css}|${g.style}`;
  async function searchShadows() {
    if (!shadowPlace) return;
    cancelled = false;
    figma.skipInvisibleInstanceChildren = true;
    const found = await findShadows(
      await rootsOf(shadowPlace.rootIds),
      (n2) => send({ type: "busy", text: `Looking for shadows\u2026 ${n2} found`, cancellable: true }),
      () => cancelled
    );
    shadows = found.cancelled ? [] : found.groups;
    if (found.cancelled) figma.notify("Search cancelled");
    send({
      type: "shadows",
      where: found.cancelled ? "" : shadowPlace.label,
      shadows: shadows.map((g) => __spreadProps(__spreadValues({
        key: keyOf(g),
        css: g.css,
        style: g.style
      }, matchShadow(g.layers, g.uses.map((u) => u.nodeName))), {
        uses: g.uses.length,
        instances: g.uses.filter((u) => u.instance).length,
        locked: g.uses.filter((u) => u.locked).length
      }))
    });
  }
  async function checkPage() {
    const page = figma.currentPage;
    const place2 = { rootIds: [page.id], label: `page "${page.name}"` };
    const before = last;
    last = __spreadProps(__spreadValues({}, place2), { pageId: page.id, hidden: false });
    if (!await runScan(page.children, false)) {
      last = before;
      return void figma.notify("Check cancelled");
    }
    await searchIcons(place2);
    if (cancelled) return;
    shadowPlace = place2;
    await searchShadows();
    if (cancelled) return;
    const swappable = icons.filter((g) => matchIcon(g.mdb).to).length;
    send({
      type: "checked",
      page: {
        where: page.name,
        icons: swappable,
        iconsOpen: icons.length - swappable,
        variables: store.infos.length,
        values: rows.length,
        ready: rows.filter((r) => r.exact && r.confident).length,
        shadows: shadows.length
      }
    });
  }
  async function searchParts() {
    if (!partPlace) return;
    cancelled = false;
    figma.skipInvisibleInstanceChildren = true;
    const found = await findParts(
      await rootsOf(partPlace.rootIds),
      (n2) => send({ type: "busy", text: `Looking for components\u2026 ${n2} layers`, cancellable: true }),
      () => cancelled
    );
    parts = found.cancelled ? [] : found.groups;
    if (found.cancelled) figma.notify("Search cancelled");
    send({
      type: "parts",
      where: found.cancelled ? "" : partPlace.label,
      parts: parts.map((g) => {
        var _a;
        return {
          name: g.part.name,
          rule: g.part.rule,
          use: g.part.use,
          shop: g.part.shop,
          warn: (_a = g.part.warn) != null ? _a : "",
          uses: g.uses.length,
          mains: g.mains.length,
          library: g.library,
          unsure: g.unsure,
          written: writtenNote(g)
        };
      })
    });
  }
  async function searchPackage() {
    cancelled = false;
    figma.skipInvisibleInstanceChildren = false;
    const busy = (text) => send({ type: "busy", text, cancellable: true });
    const locals = await localComponents((n2, all) => busy(`Looking for the button\u2026 page ${n2} of ${all}`), () => cancelled);
    await store.refresh();
    const rest = pacer(() => busy("Checking the button\u2026"));
    const state = locals && await readPackage(BUTTON_PACKAGE, locals, store, async () => {
      await rest();
      return cancelled;
    });
    if (!state) {
      figma.notify("Cancelled");
      return null;
    }
    send({ type: "package", stop: state.stop, steps: state.steps.map((s) => {
      var _a, _b, _c;
      return { title: s.title, name: s.name, id: (_b = (_a = s.set) == null ? void 0 : _a.id) != null ? _b : "", open: s.changes, done: (_c = packed[s.name]) != null ? _c : [] };
    }) });
    return state.stop ? null : state;
  }
  var pageOf2 = (n2) => {
    let p = n2;
    while (p && p.type !== "PAGE") p = p.parent;
    return p;
  };
  var SHOW_LIMIT = 500;
  async function show(ids) {
    const nodes = (await Promise.all([...new Set(ids)].slice(0, SHOW_LIMIT).map((id) => figma.getNodeByIdAsync(id)))).filter((n2) => n2);
    const page = nodes.length ? pageOf2(nodes[0]) : null;
    if (!page) return void figma.notify("Those layers no longer exist. Scan again.");
    if (page !== figma.currentPage) await figma.setCurrentPageAsync(page);
    const here = nodes.filter((n2) => pageOf2(n2) === page);
    figma.currentPage.selection = here;
    const more = new Set(ids).size - here.length;
    if (more > 0) figma.notify(`Showing ${here.length} on "${page.name}"; ${more} more in this file`);
    figma.viewport.scrollAndZoomIntoView(here);
  }
  async function showMain(row) {
    const u = row.usages.find((x) => x.inInstance);
    let n2 = u && await figma.getNodeByIdAsync(u.nodeId);
    while (n2 && n2.type !== "INSTANCE") n2 = n2.parent;
    const main = n2 ? await n2.getMainComponentAsync() : null;
    if (!main) return void figma.notify("Main component not found");
    if (main.remote) return void figma.notify(`"${main.name}" lives in a library. Fix it in the library file.`);
    await show([main.id]);
  }
  function groupSkips(skips) {
    var _a;
    const by = /* @__PURE__ */ new Map();
    for (const s of skips) by.set(s.reason, ((_a = by.get(s.reason)) != null ? _a : /* @__PURE__ */ new Set()).add(s.nodeId));
    return [...by].map(([reason, ids]) => ({ reason, count: ids.size, nodeIds: [...ids].slice(0, SHOW_LIMIT) }));
  }
  var changed = (resized, restyled) => [["The size changed", resized], ["Colors, lines, corners or text style changed", restyled]].filter(([, ids]) => ids.length).map(([reason, ids]) => ({ reason, count: ids.length, nodeIds: ids.slice(0, SHOW_LIMIT) }));
  async function asOneUndo(work) {
    figma.commitUndo();
    try {
      await work();
    } finally {
      figma.commitUndo();
    }
  }
  var COUNT_LIMIT = 40;
  async function approved(request, items, swap2) {
    if (request.mains) return new Set(request.mains);
    cancelled = false;
    const busy = () => send({ type: "busy", text: "Looking for main components\u2026", cancellable: true });
    busy();
    const at = await locate(items, swap2, busy, () => cancelled);
    if (!at) {
      figma.notify("Cancelled; nothing was changed");
      return null;
    }
    if (!at.mains.length) return /* @__PURE__ */ new Set();
    const count2 = at.mains.reduce((n2, t) => n2 + t.parts.size, 0) <= COUNT_LIMIT;
    const mains = [];
    for (const t of at.mains) {
      const copies = count2 ? (await Promise.all([...t.parts].map((c) => c.getInstancesAsync()))).reduce((n2, l) => n2 + l.length, 0) : null;
      mains.push({ id: t.owner.id, name: t.owner.name, page: pageOf2(t.owner).name, layers: t.layers.size, copies, what: [...t.what] });
    }
    send({ type: "review", request, plain: at.plain, mains });
    return null;
  }
  var planFor = (primary, surface) => standardPlan(store.infos, base, primary, surface);
  async function handle(m) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    switch (m.type) {
      case "ready":
        return send({ type: "selection", count: figma.currentPage.selection.length });
      case "scan": {
        const page = figma.currentPage;
        const roots = m.where === "page" ? page.children : page.selection;
        if (!roots.length) return send({ type: "error", text: m.where === "page" ? "This page is empty." : "Select one or more layers first." });
        send({ type: "busy", text: "Scanning\u2026", cancellable: true });
        if (m.libraries) {
          const r = await store.addLibraries((a, b) => send({ type: "busy", text: `Loading library variables\u2026 ${a}/${b}`, cancellable: false }));
          if (r.failed) figma.notify(`${r.failed} library variables could not be loaded`);
        }
        const before = last;
        last = {
          rootIds: m.where === "page" ? [page.id] : roots.map((r) => r.id),
          pageId: page.id,
          hidden: m.hidden,
          label: m.where === "page" ? `page "${page.name}"` : `${roots.length} selected`
        };
        if (!await runScan(roots, m.hidden)) {
          last = before;
          figma.notify("Scan cancelled");
        }
        return;
      }
      case "base":
        base = m.base;
        if (last) sendResult();
        return;
      case "show":
      case "show-main": {
        const row = (m.from === "scan" ? rows : replaceRows).find((r) => r.id === m.rowId);
        if (!row) return;
        return m.type === "show" ? show(row.usages.map((u) => u.nodeId)) : showMain(row);
      }
      case "show-nodes":
        return show(m.nodeIds);
      case "apply": {
        figma.skipInvisibleInstanceChildren = false;
        const list = new Map((m.from === "scan" ? rows : replaceRows).map((r) => [r.id, r]));
        const mains = await approved(m, m.picks.flatMap((p) => {
          const row = list.get(p.rowId);
          const to = p.target.type === "existing" ? p.target.name : p.target.token.name;
          return row ? [...new Set(row.usages.map((u) => u.nodeId))].map((id) => ({ id, what: `${showValue(row.kind, row.value)} \u2192 ${to}` })) : [];
        }), false);
        if (!mains) return;
        const total = m.picks.reduce((n2, p) => {
          var _a2, _b2;
          return n2 + ((_b2 = (_a2 = list.get(p.rowId)) == null ? void 0 : _a2.usages.length) != null ? _b2 : 0);
        }, 0);
        const touched = /* @__PURE__ */ new Set();
        let followed = 0, stopped2 = false;
        const step2 = counter("Applying", total, " values");
        const standard = new Map(standardTokens(base).map((t) => [t.name, t]));
        const skips = [];
        let done = 0;
        await asOneUndo(async () => {
          for (const pick2 of m.picks) {
            if (stopped2) break;
            const row = list.get(pick2.rowId);
            if (!row) continue;
            try {
              const t = pick2.target;
              const variable = t.type === "existing" ? store.get(t.id) : await store.ensure(t.token, standard);
              if (!variable) throw new Error("Variable no longer exists");
              const own = row.target;
              const same2 = row.exact && !!own && (t.type === "existing" ? own.type === "existing" && own.id === t.id : own.type === "create" && sameValue(row.kind, own.token.value, t.token.value));
              const r = await linkAll(row.usages, variable, { exact: same2, mains }, step2);
              done += r.done;
              stopped2 = r.stopped;
              followed += r.followed;
              for (const s of r.skipped) skips.push(s);
              for (const n2 of r.touched) touched.add(n2);
            } catch (e) {
              const reason = reasonOf(e);
              for (const u of row.usages) skips.push({ nodeId: u.nodeId, nodeName: u.nodeName, reason });
              stopped2 = await step2(row.usages.length);
            }
          }
        });
        send({ type: "done", text: `${stopped2 ? "Stopped. " : ""}Linked ${done} ${done === 1 ? "value" : "values"}. ${followed ? `${followed} in instances followed their main component. ` : ""}Undo in Figma reverts all of it.`, skipped: groupSkips(skips) });
        await update(touched);
        if (m.from === "replace") await inspect();
        return;
      }
      case "inspect":
        inspecting = { deep: m.deep };
        return inspect();
      case "stop-inspect":
        inspecting = null;
        return;
      case "icons": {
        const place2 = fileOr(m.where);
        if (!place2) return;
        send({ type: "busy", text: "Looking for icons\u2026", cancellable: true });
        return searchIcons(place2);
      }
      case "show-icon":
        return show((_b = (_a = icons.find((g) => g.mdb === m.mdb)) == null ? void 0 : _a.uses.map((u) => u.nodeId)) != null ? _b : []);
      case "swap-icons": {
        const picks = m.picks.flatMap((p) => {
          const group = icons.find((g) => g.mdb === p.mdb);
          return group ? [{ group, to: p.to }] : [];
        });
        cancelled = false;
        const reading = (text) => send({ type: "busy", text, cancellable: true });
        const locals = await localComponents((n2, all) => reading(`Looking for the icon components in this file\u2026 page ${n2} of ${all}`), () => cancelled);
        const file = fileIcons((locals != null ? locals : []).map((l) => l.node).filter((n2) => !retired(n2)));
        const plan = locals && await redrawsFor(picks, file, pacer(() => reading("Looking for the icon components in this file\u2026")));
        if (!plan || cancelled) return void figma.notify("Cancelled; nothing was changed");
        const { redraws, moves } = plan;
        const mains = await approved(m, [...redraws, ...moves].map((x) => ({ id: x.id, what: `${x.mdb} \u2192 ${x.to}` })), true);
        if (!mains) return;
        const total = redraws.length + picks.reduce((n2, p) => n2 + p.group.uses.filter((u) => !u.main).length, 0);
        const step2 = counter("Swapping icons", total);
        await asOneUndo(async () => {
          const r = await swapIcons(picks, redraws, file, mains, step2);
          const text = `${r.stopped ? "Stopped. " : ""}${r.redrawn ? `Redrew ${r.redrawn} icon ${r.redrawn === 1 ? "component" : "components"}; instances follow. ` : ""}${r.done || !r.redrawn ? `Swapped ${r.done} ${r.done === 1 ? "icon" : "icons"}. ` : ""}${r.followed ? `${r.followed} followed their component. ` : ""}Undo in Figma reverts all of it.`;
          send({ type: "done", text, skipped: groupSkips(r.skipped) });
        });
        send({ type: "busy", text: "Checking the result\u2026", cancellable: false });
        icons = await stillMdb(icons, new Set(picks.map((p) => p.group.mdb)), pacer());
        return sendIcons((_c = iconPlace == null ? void 0 : iconPlace.label) != null ? _c : "");
      }
      case "sources": {
        const place2 = fileOr(m.where);
        if (!place2) return;
        sourcePlace = place2;
        send({ type: "busy", text: "Looking for external components\u2026", cancellable: true });
        return searchSources();
      }
      case "show-source":
        return show((_e = (_d = sources.find((g) => g.key === m.key)) == null ? void 0 : _d.uses.map((u) => u.nodeId)) != null ? _e : []);
      case "replace-sources": {
        const picks = m.picks.flatMap((p) => {
          const group = sources.find((g) => g.key === p.key);
          return group ? [{ group, to: p.to }] : [];
        });
        const names2 = new Map(await Promise.all(picks.flatMap((p) => p.to === null ? [] : [p.to]).map(async (id) => {
          const n2 = await figma.getNodeByIdAsync(id);
          return [id, n2 && n2.parent ? `${n2.name} from this file` : void 0];
        })));
        const mains = await approved(m, picks.flatMap((p) => p.group.uses.map((u) => {
          var _a2;
          return { id: u.nodeId, what: `${p.group.name} \u2192 ${p.to === null ? "a new component in this file" : (_a2 = names2.get(p.to)) != null ? _a2 : "component in this file"}` };
        })), true);
        if (!mains) return;
        const total = picks.reduce((n2, p) => n2 + p.group.uses.length, 0);
        const step2 = counter("Replacing", total, "", LONG_SLICE_MS);
        await asOneUndo(async () => {
          const r = await replaceSources(picks, mains, step2);
          const made = r.created.length;
          const text = `${r.stopped ? "Stopped. " : ""}${made ? `${made} ${made === 1 ? "component is" : "components are"} now in this file. ` : ""}Replaced ${r.done} ${r.done === 1 ? "use" : "uses"}. ${r.followed ? `${r.followed} followed their component. ` : ""}Undo in Figma reverts all of it.`;
          send({ type: "done", text, skipped: groupSkips(r.skipped), check: changed(r.resized, r.restyled) });
        });
        return searchSources();
      }
      case "locals": {
        cancelled = false;
        figma.skipInvisibleInstanceChildren = true;
        const list = await localComponents((n2, all) => send({ type: "busy", text: `Reading the components in this file\u2026 page ${n2} of ${all}`, cancellable: true }), () => cancelled);
        if (!list) return void figma.notify("Cancelled");
        let at = 0;
        const progress = () => send({ type: "busy", text: `Looking for duplicates\u2026 component ${at} of ${list.length}`, cancellable: true });
        const rest = pacer(progress);
        progress();
        ownIcons = fileIcons(list.map((l) => l.node).filter((n2) => !retired(n2)));
        const found = await detect(list, (n2) => {
          at = n2;
        }, async () => {
          await rest();
          return cancelled;
        });
        if (!found) return void figma.notify("Cancelled");
        send({ type: "locals", locals: list.map((l) => ({ id: l.node.id, name: l.node.name, page: l.page, old: retired(l.node), mdb: mdbOf(l.node), level: found.levels.get(l.node.id) })), candidates: found.list, leftovers: found.leftovers, large: found.large, ideas: found.ideas, archived: found.archived, broken: found.broken, unread: found.unread });
        return send({ type: "compared", compared: null });
      }
      case "compare": {
        const c = await runCompare(m);
        return c ? sendCompared(m, c) : void 0;
      }
      case "merge": {
        const c = await runCompare(m);
        if (!c) return;
        const key = choiceKey(m, c);
        if (!m.one && tried !== key) return send({ type: "error", text: "Replace one instance first and look at it." });
        const selected = aimed = m.mains ? aimed : figma.currentPage.selection.map((n2) => n2.id), no = m.one && whyNot(c, selected);
        if (no) return send({ type: "error", text: `The selected one was not replaced, and nothing was changed. ${no}.` });
        const uses = usesOf(c, m.one, selected);
        const fix = c.from.id === c.to.id;
        if (!uses.length) return send({ type: "error", text: fix ? "First select one of our buttons in Figma." : "There is no instance to replace. Locked ones, and ones inside other components, are left alone." });
        const mains = await approved(m, uses.map((u) => ({ id: u.node.id, what: fix ? "Icon and spacing of one button" : `${c.from.name} \u2192 ${c.to.name}` })), true);
        if (!mains) return;
        const before = m.one ? summaryOf(m, c) : null;
        const step2 = counter(fix ? "Correcting" : "Replacing", m.one ? 1 : uses.length, "", LONG_SLICE_MS);
        let r;
        await asOneUndo(async () => {
          r = await mergeUses(uses, c.to, m.one, mains, step2, ownIcon(ownIcons));
          if ((fix || m.one) && r.done.length) await show(r.done);
        });
        const { done, stopped: stopped2, skipped, resized, restyled } = r;
        if (fix) {
          return send({ type: "done", text: `Corrected ${done.length} ${done.length === 1 ? "button" : "buttons"}.${done.length ? " Undo in Figma reverts this step." : ""}`, skipped: groupSkips(skipped), check: changed(resized, restyled) });
        }
        if (m.one && done.length) tried = key;
        const alone = done.length > 0 && uses.find((u) => u.node.id === done[0] && !inMain2(u.node));
        const after = before && alone ? __spreadProps(__spreadValues({}, before), { tried: true, left: before.left - 1, pairs: before.pairs.map((p) => p.id === alone.from.id ? __spreadProps(__spreadValues({}, p), { uses: p.uses - 1, places: p.places.map((x) => __spreadProps(__spreadValues({}, x), { ids: x.ids.filter((id) => id !== done[0]) })).filter((x) => x.ids.length) }) : p) }) : await runCompare(m).then((x) => x && summaryOf(m, x));
        const left = after ? after.left : null;
        const text = [
          stopped2 && "Stopped.",
          `Replaced ${done.length} ${done.length === 1 ? "instance" : "instances"} of "${c.from.name}".`,
          m.one && done.length ? "It is selected in Figma: look at it before you replace the rest." : "",
          left === 0 ? `No instances are left in this file. Before you archive "${c.from.name}", check that no other file uses it.` : left !== null && `${left} left.`,
          done.length > 0 && "Undo in Figma reverts this step."
        ].filter(Boolean).join(" ");
        send({ type: "done", text, skipped: groupSkips(skipped), check: changed(resized, restyled) });
        return after ? send({ type: "compared", compared: after }) : void 0;
      }
      case "merge-all": {
        if (clash(m.picks)) return send({ type: "error", text: "One component goes in one pair and stays in another. Untick one of the two." });
        const jobs = [];
        let kept = 0;
        for (const p of m.picks) {
          const c = await runCompare(__spreadProps(__spreadValues({}, p), { map: {} }));
          if (!c) return;
          const l = likeUses(c);
          kept += l.kept;
          jobs.push({ c, uses: l.uses });
        }
        const total = jobs.reduce((n2, j) => n2 + j.uses.length, 0);
        if (!total) return send({ type: "error", text: "There is no instance to replace in these pairs. Variants that are really different are left alone." });
        const mains = await approved(m, jobs.flatMap(({ c, uses }) => uses.map((u) => ({ id: u.node.id, what: `${c.from.name} \u2192 ${c.to.name}` }))), true);
        if (!mains) return;
        let stopped2 = false;
        const done = [], skipped = [], resized = [], restyled = [];
        const step2 = counter("Replacing", total, "", LONG_SLICE_MS);
        await asOneUndo(async () => {
          for (const { c, uses } of jobs) {
            const r = await mergeUses(uses, c.to, false, mains, step2, ownIcon(ownIcons));
            done.push(...r.done);
            skipped.push(...r.skipped);
            resized.push(...r.resized);
            restyled.push(...r.restyled);
            if (stopped2 = r.stopped) break;
          }
        });
        const left = {};
        for (const { c } of jobs) {
          left[c.from.id] = 0;
          for (const v of variantsOf(c.from)) left[c.from.id] += (await v.getInstancesAsync()).length;
        }
        send({ type: "left", left });
        return send({ type: "done", skipped: groupSkips(skipped), check: changed(resized, restyled), text: [
          stopped2 && "Stopped.",
          `Replaced ${done.length} ${done.length === 1 ? "instance" : "instances"} in ${jobs.length} ${jobs.length === 1 ? "pair" : "pairs"}.`,
          kept > 0 && `${kept} left alone, because their variant is really different.`,
          done.length > 0 && "Undo in Figma reverts this step."
        ].filter(Boolean).join(" ") });
      }
      case "check":
        send({ type: "busy", text: "Checking the page\u2026", cancellable: true });
        return checkPage();
      case "shadows": {
        const place2 = placeFor(m.where);
        if (!place2) return;
        shadowPlace = place2;
        send({ type: "busy", text: "Looking for shadows\u2026", cancellable: true });
        return searchShadows();
      }
      case "show-shadow":
        return show((_g = (_f = shadows.find((g) => keyOf(g) === m.key)) == null ? void 0 : _f.uses.map((u) => u.nodeId)) != null ? _g : []);
      case "link-shadows": {
        const picks = m.picks.flatMap((p) => {
          const group = shadows.find((g) => keyOf(g) === p.key);
          return group ? [{ group, to: p.to }] : [];
        });
        const mains = await approved(m, picks.flatMap((p) => p.group.uses.map((u) => ({ id: u.nodeId, what: `Shadow \u2192 ${p.to}` }))), false);
        if (!mains) return;
        const total = picks.reduce((n2, p) => n2 + p.group.uses.length, 0);
        const step2 = counter("Changing shadows", total);
        await asOneUndo(async () => {
          const r = await linkShadows(picks, mains, step2);
          send({ type: "done", text: `${r.stopped ? "Stopped. " : ""}Changed the shadow of ${r.done} ${r.done === 1 ? "layer" : "layers"}. ${r.followed ? `${r.followed} followed their component. ` : ""}Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
        });
        return searchShadows();
      }
      case "build-info":
        return send({ type: "build-info", exists: await buttonExists() });
      case "build-button": {
        const set = await knownSet();
        const mains = await approved(m, ((_h = set == null ? void 0 : set.children) != null ? _h : []).map((c) => ({ id: c.id, what: "Reset to the values of the shop theme" })), true);
        if (!mains) return;
        if (set && !mains.has(set.id)) return void figma.notify("Nothing was changed");
        const step2 = counter("Building Button", buttonSpecs(m.severities, m.variants).length);
        await asOneUndo(async () => {
          const r = await buildButton(m.severities, m.variants, step2);
          if (!r) return void figma.notify("Cancelled; nothing was built");
          send({ type: "done", text: `${r.stopped ? "Stopped. " : ""}Button: ${r.made} variants made, ${r.updated} updated. Undo in Figma reverts it.`, skipped: [] });
          await show([r.set.id]);
        });
        await store.refresh();
        return send({ type: "build-info", exists: await buttonExists() });
      }
      case "parts": {
        const place2 = placeFor(m.where);
        if (!place2) return;
        partPlace = place2;
        send({ type: "busy", text: "Looking for components\u2026", cancellable: true });
        return searchParts();
      }
      case "show-part": {
        const g = parts.find((p) => p.part.name === m.name);
        return show(g ? g.uses.length ? g.uses : g.mains.map((n2) => n2.id) : []);
      }
      case "write-notes": {
        const picks = m.picks.flatMap((p) => {
          const group = parts.find((g) => g.part.name === p.name);
          return group ? [{ group, use: p.use, shop: p.shop }] : [];
        });
        const total = picks.reduce((n2, p) => n2 + p.group.mains.length, 0);
        const step2 = counter("Writing descriptions", total);
        await asOneUndo(async () => {
          const r = await writeNotes(picks, step2);
          send({ type: "done", text: `${r.stopped ? "Stopped. " : ""}Wrote ${r.done} ${r.done === 1 ? "description" : "descriptions"}. Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
        });
        return searchParts();
      }
      case "package":
        await searchPackage();
        return;
      case "run-package": {
        const state = await searchPackage();
        if (!state) return;
        if (state.steps.every((s) => s.set && !s.fixes.length)) return send({ type: "done", text: "Everything is right already. Nothing was changed.", skipped: [] });
        const mains = await approved(m, state.steps.flatMap((s) => s.fixes.map((f) => ({ id: f.variant.id, what: `${f.what}: ${showValue(void 0, f.from)} \u2192 ${showValue(void 0, f.to)}` }))), false);
        if (!mains) return;
        const step2 = counter("Preparing the button", valuesToChange(state, mains), "", LONG_SLICE_MS);
        await asOneUndo(async () => {
          const r = await runPackage(BUTTON_PACKAGE, state, mains, step2);
          packed = r.changes;
          send({ type: "done", text: `${r.stopped ? "Stopped; run it again to finish. " : ""}${r.made.length ? `Made ${r.made.map((n2) => `"${n2}"`).join(" and ")}. ` : ""}Changed ${r.done} ${r.done === 1 ? "value" : "values"}. Undo in Figma reverts all of it.`, skipped: groupSkips(r.skipped) });
        });
        await searchPackage();
        return;
      }
      case "plan":
        await store.refresh();
        return send({ type: "plan", items: planFor(m.primary, m.surface), palettes: Object.keys(filePalettes(store.infos)) });
      case "create": {
        const items = planFor(m.primary, m.surface);
        const all = new Map(items.map((i) => [i.token.name, i.token]));
        const failed = [];
        let made = 0;
        await asOneUndo(async () => {
          for (const name of m.names) {
            const token = all.get(name);
            if (!token) continue;
            try {
              await store.ensure(token, all);
              made++;
            } catch (e) {
              failed.push(reasonOf(e));
            }
            if (made % 25 === 0) send({ type: "busy", text: `Creating variables\u2026 ${made}/${m.names.length}`, cancellable: false });
          }
        });
        send({ type: "done", text: `Created ${made} variables.`, skipped: failed.map((reason) => ({ reason, count: 1, nodeIds: [] })) });
        await store.refresh();
        send({ type: "plan", items: planFor(m.primary, m.surface), palettes: Object.keys(filePalettes(store.infos)) });
        return last ? sendResult() : void 0;
      }
      case "fix": {
        const failed = [];
        let made = 0;
        await asOneUndo(async () => {
          for (const key of m.keys) {
            const issue = health.find((h) => h.key === key);
            if (!(issue == null ? void 0 : issue.fix)) continue;
            try {
              await store.fix(issue.fix);
              made++;
            } catch (e) {
              failed.push(`${issue.variable}: ${reasonOf(e)}`);
            }
          }
        });
        send({ type: "done", text: `Improved ${made} variables.`, skipped: failed.map((reason) => ({ reason, count: 1, nodeIds: [] })) });
        await store.refresh();
        return sendResult();
      }
      case "export": {
        if (m.format === "tokens") {
          await store.refresh();
          const local = store.infos.filter((v) => !v.remote);
          return send({ type: "file", name: "design-tokens.json", content: tokensJson(local, store.aliases) });
        }
        const args = [rows, health, notices, base];
        return send(m.format === "json" ? { type: "file", name: "token-report.json", content: reportJson(...args) } : { type: "file", name: "token-report.md", content: reportMarkdown(...args) });
      }
    }
  }
  figma.showUI(__html__, { width: 898, height: 680, themeColors: true, title: `Token Bridge ${true ? "0.30.13" : "dev"}` });
  figma.ui.onmessage = (m) => {
    if (m.type === "cancel") {
      cancelled = true;
      return;
    }
    queue = queue.then(() => handle(m)).catch((e) => send({ type: "error", text: reasonOf(e) })).then(() => send({ type: "idle" }));
  };
  figma.on("selectionchange", () => {
    if (inspectRunning) cancelled = true;
    send({ type: "selection", count: figma.currentPage.selection.length });
  });
})();
