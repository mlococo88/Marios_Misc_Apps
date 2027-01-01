# Mario's Misc Apps

Personal apps that are not structural tools. Site: https://mlococo88.github.io/Marios_Misc_Apps/

| Folder | App | Came from |
| --- | --- | --- |
| `family-tree/` | Family Tree: the tree, the map, four films and printable posters | All-Structural, `apps/family-tree/` |
| `left-right-center/` | Left Right Center: pass-and-play dice game | All-Structural, `apps/left-right-center/` |
| `rainbow-lagoon/` | Rainbow Lagoon: unicorn and mermaid learning games | Portfolio, `rainbow-lagoon/` |
| `wee-dram/` | Wee Dram: the whisky shelf, what is on it, what to pour, and a room of games | New here |

`index.html` is the splash page that lists them. To add an app, copy the block in the comment at the end of its list. The page loads nothing from outside this repository (its font is in `fonts/`, with those of Wee Dram).

## Notes for changes

- Plain HTML, JS and CSS. No build step and no install.
- `fixlog/<app>.md` holds the history of changes and `pending/<app>.md` the open items. Read the pending log before changing an app, and add a fix log entry with each change.
- All sites on `mlococo88.github.io` share one browser storage. Keep the existing storage names (`rl-...` for Rainbow Lagoon, `lrc-game-v1` for Left Right Center, `wee-dram-v1`, `wee-dram-github` and the photo store `wee-dram-photos` for Wee Dram), or saved stickers, games and bottles are lost.
- Rainbow Lagoon: raise `VERSION` in `sw.js` with each change to it, as the comment there says.
- Wee Dram: raise `v` in the fourteen style and script lines of its `index.html` with each change to it, or phones keep running the old files.
