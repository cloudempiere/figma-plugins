# Spec: one home for our Figma plugins and their documentation

Status: 27 December 2026. Steps 1 to 3 are made and wait for approval. The inventory shows how it was before.

## Goal

A designer and a coder work from the same words, and can find out alone what to do next.

It is reached when:

1. There is **one link** for all documentation, for every plugin.
2. A new designer can say after five minutes what the problem is, what their first step is, and what the coder does.
3. The coder can write the code of a finished component from its settings in Figma, without asking.
4. No fact is written in two places.

## Inventory

### What exists

| | Token Bridge | File Audit |
|---|---|---|
| Job | **Changes** the design, after a person ticked it | **Finds and explains**, never changes anything |
| Version | 0.28.2 | 22 |
| Code | TypeScript, build step, tests cover every line | Two plain files, no build, one test file |
| Was kept in | This repo, checked on GitHub at every push | A local folder with zip copies, **no Git** |
| Tried in real Figma | Button, icons, replacing one or a few. Not: shadows, variables, undo | Yes, with a designer |

Both use the same words. The rules they share are in [one list](./plugins/contract.md). Passing work from one to the other is a draft, and neither plugin does it yet.

### What was made in this project

| Result | State | Goes to |
|---|---|---|
| MDB to PrimeNG mapping: parts, icons, the shop's own components | Done, except 28 parts that are only a suggestion | Components |
| PrimeNG Button in Figma, from the shop theme | Works. Info, success, warn and contrast are not built yet | Components > Button |
| Design guideline by component | The designer’s 18 answers are in it, many values in Figma still have to be read | Design guideline |
| Alignment page: plan, decisions, audit of the file | Partly out of date | Where we are, and the pages it covers |
| First designer guide | Replaced | Archive |
| Token Bridge guide: problem and process | Proposal, the designer has not agreed yet | Start |
| Eight decisions with reasons | Done | Decisions |

### What was scattered

Four web pages with their own links, a 30 KB log, notes in two folders, and one plugin outside Git.

## Scope

**In:** one repo for all our Figma plugins, one documentation site, the contract between the plugins, the mapping data.

**Out:** the shop code (stays in the Nx repo), the Figma file itself, new plugin features, a general design system for other products.

## Structure

```
plugins/
  token-bridge/     changes the design      own version, changelog, tests, manifest
  file-audit/       finds and explains      own version, changelog, tests, manifest
  <next>/           same shape
docs/               the one site
data/               mapping files that the plugins and the site read
```

Each plugin stays independent: it can be installed, tested and released without the others.

## Documentation

**Two readers.** The designer knows Figma and no code. The coder knows PrimeNG and no Figma. Every page outside "Plugins" must be clear to both.

| Part | Answers | Pages |
|---|---|---|
| Start | Why, and how do we work? | The project, the process, two words for one thing, where we are |
| Components | What replaces what? | MDB to PrimeNG list, one page per finished component, icons, the shop's own parts |
| Design guideline | What is each color, size and part for? | Guideline with rules, values that differ, the Figma audit |
| Plugins | Which tool for which job? | Overview, then for each plugin: use it, inside the code, changelog |
| Decisions | Why is it like this? | One short page per decision |

**A component page** always has the same four parts: MDB before, PrimeNG after, the code, what is not done yet.

**A plugin** always has the same three pages, so a new plugin needs no new design.

### Rules

1. A fact is written once. Other pages link to it.
2. Long lists are read from `data/`, not copied.
3. A change to a plugin updates its page in the same commit.
4. Problem first, then the picture, then the steps. Plain words, short pages.
5. The menu shows only what is true today. The rest goes to `docs/archive`, which is not on the site.
6. Nothing private: the repo is public.

### Tool

VitePress: Markdown, one menu, search, readable on GitHub too. It handles several plugins as sections of one site.

## Order of work

| Step | Done when |
|---|---|
| 1. Site with the pages for Token Bridge | It runs locally, no dead links, both readers pass the five-minute test |
| 2. Token Bridge moves to `plugins/token-bridge` | Checks pass, and Figma starts it from the new place |
| 3. File Audit moves in, with its contract | Its test runs on GitHub, and its three pages are on the site |
| 4. Site goes online | One link, and the old pages point to it |

## To decide

| Question | Suggestion |
|---|---|
| Name of the repo | `figma-plugins`. GitHub forwards the old address |
| May File Audit become public, like this repo? | Yes, after a check that it holds nothing private |
| Where is the site hosted? | GitHub Pages: free, and public like the repo |
| Which plugin first for the designer? | File Audit to find, then Token Bridge to change |
