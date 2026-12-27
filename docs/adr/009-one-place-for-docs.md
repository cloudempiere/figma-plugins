# 9. All plugins and all documentation in one repo

Status: proposal, 2026-12-27

**Problem.** The knowledge was spread over four web pages, a long log and two folders. Some of it was out of date, and each page had its own link.

**Decision.** One repo holds all our Figma plugins, the lists they use and one website made from Markdown with VitePress. Each plugin keeps its own version, tests and changelog.

**Consequence.** One link for designer and coder, and a plugin and its page change in the same commit. The repo is public, so nothing private goes in.

In the repo: `docs`, `plugins`, `data`
