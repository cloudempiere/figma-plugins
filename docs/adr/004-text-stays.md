# 4. Text is never changed

Status: accepted, 2026-12-27

**Problem.** Swapping a component in Figma can bring back the sample text of the new one.

**Decision.** Every swap is tried on a copy first. If a text or a setting has no place in the new component, that instance is skipped and stays as it was.

**Consequence.** Safe for finished screens. A few instances need a person.

In the code: `swapTo()` in `src/plugin/sources.ts`
