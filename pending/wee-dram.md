# Pending: Wee Dram

Open items, decisions and notes from other chats for `wee-dram/`. See the [README](../README.md).

## Next

- **Connect his devices.** Syncing is built (`sync.js`) and needs a private repository `mlococo88/wee-dram-shelf` with nothing in it, and a fine-grained token for that repository alone (Contents: read and write), pasted once on each device: Ledger, "Connect to GitHub". The first device puts all its bottles there. Tested against a stand-in for GitHub only, never yet from a browser against the real one.
- **A new video of the shelf is coming.** The one the 85 bottles were read from was over a year old (Mario, 2026-12-31). When it comes, compare it with `shelf.json` in `wee-dram-shelf`, not with `HOUSE`: by then he may have changed things. Mark what is finished, add what is new, and keep the ids, notes and prices.
- `HOUSE` in `app.js` stays as the start of the shelf on a device that is not connected. A connected device ignores it.
- Do not put a token in this repository: it is public.

## Decisions

- **Two looks.** Railway poster is the default; Peat and char is the second (the round button at the top of the shelf, or the ledger's settings). Each device remembers its own.
- **The catalog only grows.** `CATALOG` in `data.js` is addressed by line number in `#load=` links, so add new bottles at the end and never reorder or remove a line.
- **Distillery facts, founding years and strengths** were mostly written from memory. Check one before relying on it.

- **Usual prices** (last field of each `CATALOG` line) are rough guides in US dollars from December 2026. Twelve of the dearer ones were looked up, the other 177 were written from memory. They do not update by themselves. A figure Mario types always wins over them.

- **No levels (Mario, 2026-12-31).** A bottle is Sleeping (unopened), Awake (open) or With the angels (finished). Do not bring back amounts, ounces or "nearly gone".
- **Phones and tablets get fewer moving parts** (`TOUCH` in `app.js`, `any-pointer:coarse` in the two style files). They run out of picture memory otherwise, and bottles and landscapes go missing (Mario's video, 2026-12-31). No `position:sticky` regions, `will-change` or endless animations on the shelf there. Before adding something that moves, test it in Chrome started with `--force-gpu-mem-available-mb=48`, and time it in WebKit.
- **His shelf lives in a private repository of its own**, not in this public one: it holds notes, prices, photos and friends' names, and the token then cannot touch the website. The token is kept in each browser under `wee-dram-github` and never goes into the record, a backup or a link.
- **The whisky slops by an attribute inside the drawing** (`tip()` in `app.js`), never by a CSS transform or animation. The old way made each bottle a picture of its own in the browser's memory, which is what broke his tablet. Mario asked for it back (2026-12-31).

## To identify (from the video of the shelf)

- A dark, square, embossed bottle with a cork, between the Spey box and the Glenturret. Not in the app yet.
- A green, statue-shaped bottle between the Glenturret and the Auchentoshan. Not in the app yet.
- A nearly empty bottle with a plain cream label, behind the Elijah Craig. Not in the app yet.
- Maker's Mark was recognized only by its red wax. Which bottles are open was read from the video too.

## Notes from other chats

<!-- Add new notes at the end of this list, one bullet each. -->
