# 5. Icons keep the component they have

Status: accepted, 2026-12-27

**Problem.** The design has an "Icon" component with MDB drawings, used thousands of times. The shop uses Lucide.

**Decision.** That component gets the Lucide drawing, so all its instances follow. A swap never makes a new icon component. The one icon that Build needs as an example is kept on its own page.

**Consequence.** One place for icons. An icon that "Icon" does not have is skipped.

In the code: `src/plugin/icons.ts`
