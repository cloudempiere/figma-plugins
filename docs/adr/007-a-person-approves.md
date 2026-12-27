# 7. A person approves, one Undo takes it back

Status: accepted, 2026-12-27

**Problem.** A tool that changes hundreds of layers can break hundreds of layers.

**Decision.** The plugin suggests and a person ticks. Only exact matches are ticked beforehand. Each change is one step for Undo, and a word that is not in the mapping is never guessed.

**Consequence.** Slower than a full conversion, but a designer can trust it. Undo still has to be tried on all tabs in real Figma.

In the code: `asOneUndo()` in `src/plugin/main.ts`
