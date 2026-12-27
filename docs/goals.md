# Goals

**The goal of everything here:** the shop design moves from MDB to PrimeNG, so designer and coder meet in the same components. Then a finished design can be built without asking what was meant.

**What it saves:** today every screen is translated by hand, and again for every shop made from Demoshop. How much time that takes has not been measured.

The project has four parts. The goals come from our notes; “reached when” is a proposal until the owner agrees.

```
File Audit  -->  Token Bridge  -->  Shop design in PrimeNG
 finds            changes            the result
      \               |               /
       Design guideline and this site
        what is right, and how we work
```

## 1. Shop design from MDB to PrimeNG

| | |
|---|---|
| What it is | The Figma design of Demoshop moves from the old MDB parts to PrimeNG, which the shop already uses |
| For | Designer, coder, and every shop made from Demoshop |
| Goal | A component has the same name, settings and values in Figma and in code |
| Reached when | No current screen uses MDB, and a coder can write a component from its settings in Figma |
| Not part of it | Changing the shop code, other than its theme. Dark mode |
| Now | Phase 1, decide: [Where we are](/status) |

## 2. Token Bridge

| | |
|---|---|
| What it is | A Figma plugin that **changes** the design, after a person ticked each change |
| For | The designer |
| Goal | Replace old parts and loose values without breaking the design |
| Reached when | Every MDB part on a current screen can be replaced with it, without losing a text or a setting |
| Not part of it | Deciding what is right. Writing code. Dark mode |
| Now | Works for the Button and icons, tried on a copy: [Use it](/plugins/token-bridge/) |

## 3. File Audit

| | |
|---|---|
| What it is | A Figma plugin that **finds and explains** problems, page by page. It never changes the design |
| For | The designer |
| Goal | Clean up a Figma file one page at a time, and stop the same mistakes from coming back |
| Reached when | A designer takes one page from the first check to “ready” without help |
| Not part of it | Changing the design, or moving it to PrimeNG |
| Now | Works, but no designer has done a whole page alone yet: [Use it](/plugins/file-audit/) |

## 4. Design guideline and this site

| | |
|---|---|
| What it is | The rules for colors, sizes and components, and one place for all documentation |
| For | Designer and coder |
| Goal | Everyone finds out alone what is right and what to do next |
| Reached when | The rules are agreed, and a new designer can say after five minutes what the problem is and what to do first |
| Not part of it | A design system for other products |
| Now | The site is online. The [guideline](/guideline/) lists each component with its real names. The designer’s 18 answers are in it, and many values in Figma still have to be read |
