# 2. We draw our own Button from the shop theme

Status: accepted for the Button, 2026-12-27. Open for the other components: draw them too, or use the PrimeNG kit.

**Problem.** The official PrimeNG kit for Figma has its own look and is made for a base size of 14 px. The shop uses 16 px and its own theme.

**Decision.** The plugin draws the components it needs from the theme in the code. Until both match, code leads and Figma follows; after that, design comes first again. The Button is the first one.

**Consequence.** The Button has the same values in Figma and in the shop theme, and an update takes one click. Each component we draw is work to build and keep up to date.

More about the kit and the three ways to use it: [The PrimeNG kit for Figma](/components/kit).

In the code: `src/plugin/build.ts`, `scripts/make-button.mjs`
