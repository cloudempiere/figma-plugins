# 1. The Figma component has PrimeNG's settings

Status: accepted, 2026-12-27

**Problem.** The design used MDB's words and the code uses PrimeNG's, so someone had to translate every screen.

**Decision.** A component in Figma gets the settings PrimeNG has, with the same names and values: `severity`, `variant`, `size`, `iconPos`. Only what PrimeNG has goes in, not the logic of our own code. Hover and other states are there for the design; in code only `disabled` is a setting.

**Consequence.** The code can be read from the design. A look that PrimeNG does not have needs a talk first.

In the code: `src/core/button.ts`, `src/core/translate.ts`
