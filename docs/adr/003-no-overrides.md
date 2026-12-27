# 3. Instances are not overridden

Status: accepted, 2026-12-27

**Problem.** A change on one instance hides later changes of its main component.

**Decision.** The plugin changes the main component instead, and only after a person ticked it on the check screen. One exception, approved by the owner: the icon in our Button takes the color and size of the button's text, as in PrimeNG.

**Consequence.** Some layers are skipped. The result says which and why.

In the code: `guard()` in `src/plugin/mains.ts`, called right before a write
