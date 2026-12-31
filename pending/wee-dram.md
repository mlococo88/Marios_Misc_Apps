# Pending: Wee Dram

Open items, decisions and notes from other chats for `wee-dram/`. See the [README](../README.md).

## Next

- **Syncing between devices.** Mario wants to sort this out later, probably through GitHub with an access token. The data is ready for it: every bottle has an id and `t` (its last change), a removed bottle stays in the list as `gone`, and `takeIn()` in `app.js` already joins two copies bottle by bottle, the newer one winning. Until then the ledger page sends a copy by link or saves a backup file.
- **When syncing works, take the built-in list out:** empty `HOUSE` in `app.js`. It is there only until then (Mario, 2026-12-31).
- Do not put a token in this repository: it is public.

## Decisions

- **Two looks.** Railway poster is the default; Peat and char is the second (the round button at the top of the shelf, or the ledger's settings). Each device remembers its own.
- **The catalog only grows.** `CATALOG` in `data.js` is addressed by line number in `#load=` links, so add new bottles at the end and never reorder or remove a line.
- **Distillery facts, founding years and strengths** were mostly written from memory. Check one before relying on it.

- **Usual prices** (last field of each `CATALOG` line) are rough guides in US dollars from December 2026. Twelve of the dearer ones were looked up, the other 177 were written from memory. They do not update by themselves. A figure Mario types always wins over them.

- **No levels (Mario, 2026-12-31).** A bottle is Sleeping (unopened), Awake (open) or With the angels (finished). Do not bring back amounts, ounces or "nearly gone".
- **Phones and tablets get fewer moving parts** (`TOUCH` in `app.js`, `any-pointer:coarse` in the two style files). They run out of picture memory otherwise, and bottles and landscapes go missing (Mario's video, 2026-12-31). No `position:sticky` regions, `will-change` or endless animations on the shelf there. Before adding something that moves, test it in Chrome started with `--force-gpu-mem-available-mb=48`, and time it in WebKit.
- **Ideas offered, not asked for yet:** a tasting night with scores, a wish list with a target price, "saving it for" on a sleeping bottle, who shared it and a photo.

## To identify (from the video of the shelf)

- A dark, square, embossed bottle with a cork, between the Spey box and the Glenturret. Not in the app yet.
- A green, statue-shaped bottle between the Glenturret and the Auchentoshan. Not in the app yet.
- A nearly empty bottle with a plain cream label, behind the Elijah Craig. Not in the app yet.
- Maker's Mark was recognized only by its red wax. Which bottles are open was read from the video too.

## Notes from other chats

<!-- Add new notes at the end of this list, one bullet each. -->
