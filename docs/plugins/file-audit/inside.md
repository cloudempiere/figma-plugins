# Inside File Audit

```
window   plugin/ui.html         shows the steps, asks, explains
  |
Figma    plugin/code.js         reads the file, checks it, keeps the decisions
  |
test     test/plugin.test.js    runs code.js on a made-up file;
                                any attempt to change a layer fails
```

No build step and no dependencies: Figma runs these files as they are.

## Rules that stay

1. It never changes the design. It reads, selects layers and moves the view.
2. No network access.
3. It finds and guides. Changing the design is the work of [Token Bridge](../token-bridge/).

## A new version

1. Make the change with a test, and raise `VERSION` in `plugin/code.js` by 1.
2. Add it to the top of `CHANGELOG.md`: first why, then what is new.
3. `npm run check` in the root of the repo.
4. Try it in Figma. The test does not cover the window.

More for the coder in `plugins/file-audit/CLAUDE.md`. How both plugins will pass work to each other is a draft in `plugins/file-audit/docs/contract.md`.
