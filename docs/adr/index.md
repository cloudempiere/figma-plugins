# Decisions

Why things are the way they are. Each page is short: the problem, the decision, what follows from it. A new decision gets the next number; a changed one says which page replaces it.

| | Decision | Problem it solves |
|---|---|---|
| 1 | [The Figma component has PrimeNG's settings](./001-primeng-settings-in-figma) | The design used MDB's words and the code uses PrimeNG's, so someone had to translate every screen. |
| 2 | [We draw our own Button from the shop theme](./002-own-button-from-the-theme) | The official PrimeNG kit for Figma has its own look and is made for a base size of 14 px. The shop uses 16 px and its own theme. |
| 3 | [Instances are not overridden](./003-no-overrides) | A change on one instance hides later changes of its main component. |
| 4 | [Text is never changed](./004-text-stays) | Swapping a component in Figma can bring back the sample text of the new one. |
| 5 | [Icons keep the component they have](./005-use-the-icon-of-the-file) | The design has an "Icon" component with MDB drawings, used thousands of times. The shop uses Lucide. |
| 6 | [Duplicates are found by content, not by name](./006-duplicates-by-content) | Copies in the file have different names, and different parts have the same name. |
| 7 | [A person approves, one Undo takes it back](./007-a-person-approves) | A tool that changes hundreds of layers can break hundreds of layers. |
| 8 | [The rules do not know Figma, and every line is tested](./008-rules-without-figma) | Figma cannot run in an automated test, and mistakes were found only by clicking. |
| 9 | [All plugins and all documentation in one repo](./009-one-place-for-docs) | The knowledge was spread over four web pages, a long log and two folders. Some of it was out of date, and each page had its own link. |
