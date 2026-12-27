# 6. Duplicates are found by content, not by name

Status: accepted, 2026-12-27

**Problem.** Copies in the file have different names, and different parts have the same name.

**Decision.** Each component gets a checksum of its layers, sizes, looks and links. Names, sample content, hidden layers and empty wrappers do not count. A person chooses which one stays.

**Consequence.** Copies are found whatever they are called. Similar parts are only a suggestion, with a percentage.

In the code: `src/core/candidates.ts`, `src/core/compare.ts`
