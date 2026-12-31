# Pending: Wee Dram

Open items, decisions and notes from other chats for `wee-dram/`. See the [README](../README.md).

## Next

- **Syncing between devices.** Mario wants to sort this out later, probably through GitHub with an access token. The data is ready for it: every bottle has an id and `t` (its last change), a removed bottle stays in the list as `gone`, and `takeIn()` in `app.js` already joins two copies bottle by bottle, the newer one winning. Until then the ledger page sends a copy by link or saves a backup file.
- Do not put a token or his bottle list in this repository: it is public.

## Decisions

- **Two looks.** Railway poster is the default; Peat and char is the second (the round button at the top of the shelf, or the ledger's settings). Each device remembers its own.
- **The catalog only grows.** `CATALOG` in `data.js` is addressed by line number in `#load=` links, so add new bottles at the end and never reorder or remove a line.
- **Distillery facts, founding years and strengths** were mostly written from memory. Check one before relying on it.

## Notes from other chats

<!-- Add new notes at the end of this list, one bullet each. -->
