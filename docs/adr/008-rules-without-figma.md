# 8. The rules do not know Figma, and every line is tested

Status: accepted, 2026-12-27

**Problem.** Figma cannot run in an automated test, and mistakes were found only by clicking.

**Decision.** What replaces what lives in `src/core` and works on plain data. The Figma side is tested in a simulated file. `npm test` fails below 100% coverage, and every plugin change gets a new version.

**Consequence.** Mistakes show up early. The simulation is not Figma: each new feature is also tried once on a copy of the real file.

In the code: `tests/fake-figma.ts`, `vitest.config.ts`
