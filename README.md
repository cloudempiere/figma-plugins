# Figma plugins

Our Figma plugins, their documentation, and the lists that say what replaces what when the shop design moves from MDB to PrimeNG.

| Folder | What is in it |
|---|---|
| `plugins/token-bridge` | Token Bridge for PrimeNG & Tailwind: changes the design, one approved step at a time |
| `plugins/file-audit` | File Audit: finds and explains what to clean up, never changes the design |
| `docs` | One website for designer and coder. [Open it](https://cloudempiere.github.io/figma-plugins/), or run `npm run docs` to see your own changes |
| `data` | The reviewed lists: components, icons, the shop's own parts |

## Load a plugin in Figma

1. Open a design file in the **Figma desktop app**, a copy the first time.
2. Go to **Plugins > Development > Import plugin from manifest…**
3. Choose `plugins/token-bridge/manifest.json` or `plugins/file-audit/plugin/manifest.json`.

To publish it later, use **Publish** next to the plugin in the same menu. Figma then gives it an ID; add it to `manifest.json` as `"id"`.

## Develop

`npm install`, then `npm run check`: types, tests, build and the website. More in [Inside Token Bridge](docs/plugins/token-bridge/inside.md) and [Inside File Audit](docs/plugins/file-audit/inside.md).
