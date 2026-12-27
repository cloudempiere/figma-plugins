# Rules both plugins follow

File Audit finds a problem, Token Bridge changes the design. They must give the same answer to the same question, or nobody trusts either of them.

| Question | The rule | Example |
|---|---|---|
| Is this component old? | Yes, if it has the label OLD or is kept in an Archive. A name such as “deprecated” is only a hint: add the label | “Button” on the page “Archive” is old. “Archive button” is not |
| Are two colors almost the same? | Yes, if people cannot see the difference side by side | `#ffffff` and `#fafafa`: yes. `#000000` and `#0a0a0a`: no |
| May a main component change? | Only after a person said yes to **that** component, and saw how many instances follow. This also counts when an AI makes the change | [Decision 7](/adr/007-a-person-approves) |
| Which name do we suggest? | If two fit equally well, the one that code can use. The names come from PrimeNG | `primary/500`, not `Primary/500` |
| Is an invisible color a problem? | No | The invisible border of our Button |

They also use the same [words](/words), and read the labels IDEA, WIP, REVIEW, READY, LIVE and OLD the same way.

**Where each plugin is:** Token Bridge follows these rules since version 0.28.4. File Audit does not follow all of them yet.

## For the coder

The examples are in `data/contract/rules.json`. The test of a plugin reads that file, so a plugin that answers differently fails its test. Who wants to change a rule asks the owner first, then changes the example, then both plugins.

The rule about main components cannot be an example in a list. Each plugin tests it in its own way.

## Later: passing work from one to the other

Today a person carries the result from File Audit to Token Bridge. A note that both can read is a draft in `data/contract/note.md`. We decide at the first whole screen, the cart, if we need it: see [Where we are](/status).
