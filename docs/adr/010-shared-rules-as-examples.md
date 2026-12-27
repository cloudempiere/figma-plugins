# 10. Both plugins follow the same rules, written as examples

Status: accepted, 2026-12-27

**Problem.** The plugins used the same words, but not the same rules. One called a component old and the other did not, and they agreed on only half of the colors that are almost the same.

**Decision.** The [shared rules](/plugins/contract) are a list of examples with the right answer. The test of each plugin reads that list. The plugins share no code, so each can still be used and changed alone. Token Bridge is first, File Audit follows.

**Consequence.** A plugin that answers differently fails its test. A rule changes only with the owner's yes. Passing work from one plugin to the other is not part of this and waits until a screen needs it.

In the code: `data/contract/rules.json`, `plugins/token-bridge/tests/contract.test.ts`
