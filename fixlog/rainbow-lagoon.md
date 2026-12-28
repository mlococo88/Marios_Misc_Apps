# Fix log: Rainbow Lagoon (`rainbow-lagoon/index.html`)

## 2026-12-28: copied from the Portfolio repository

- **What:** every file copied unchanged from `Portfolio/rainbow-lagoon/` (commit a178299, version 11), except `sw.js`.
- **`sw.js`:** the saved (offline) files are named `misc-rl-...` instead of `rl-...`. Both copies are on the same website (`mlococo88.github.io`), and each one clears old saved files by name, so with the same names an update to one could wipe the offline files of the other. `VERSION` stays `'rl-v11'`, because "Check for updates" reads it.
- **Stickers:** kept in the browser's `localStorage` (keys `rl-...`), which belongs to the whole website and not to a folder. The names are unchanged, so both copies read the same stickers in the same browser. An iPad or iPhone Home Screen app keeps its own storage, so there a new install starts empty.
- **Check case:** win a sticker at one address, open the other in the same browser: it is there.
