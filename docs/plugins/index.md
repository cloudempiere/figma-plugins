# Which plugin for what

```
File Audit             a person            Token Bridge
finds and explains --> decides what   -->  changes what was ticked
never changes                              one step for Undo
```

| | File Audit | Token Bridge |
|---|---|---|
| Use it to | Check a page: colors, text, components, names | Build PrimeNG components, replace old parts, swap icons, link values |
| Changes the design | Never | Only what you ticked |
| Status | Works. A designer still has to take one page through it without help | Works for the Button and icons, tried on a copy of the file |
| Read more | [Use it](./file-audit/) | [Use it](./token-bridge/) |

Both use the [same words](/words) and the [same rules](/plugins/contract). Passing a list from one plugin to the other is planned, not built.

**Start with File Audit** on one page, to see what is wrong. Then use Token Bridge for what has to change. Each page has a download.

## For the coder: a new plugin

It gets a folder in `plugins/` with its own version, changelog, tests and `manifest.json`, and three pages here: use it, inside the code, changelog. Its test reads the [shared rules](/plugins/contract).
