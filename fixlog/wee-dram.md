# Fix log: Wee Dram (`wee-dram/`)

## 2026-12-31 — PR: claude/charming-einstein-ifxcyi — new app: the whisky shelf   [no engineering calculation]
- **Why (Mario, 2026-12-31):** a fun, Scotch-themed way to track the bottles he owns, mostly on his phone, also on a tablet and a computer, opened from the splash page.
- **What:** five pages. Shelf (bottles stand in the landscape of their region; search answers "Do I own it?"), Map (Scotland with 127 distilleries and a passport), Pick for me (a reel that chooses by weather), Ledger (counts, a tartan woven from the shelf, a smoke and body grid, drams poured, finished bottles, backups, settings) and Add (189 well known bottles fill themselves in). A bottle's own page: unbox it, pull the cork, hold to pour, drink, rate in coos, tags and notes.
- **Where:** `index.html` page; `app.js` everything that happens; `art.js` the drawings; `data.js` regions, distilleries, catalog; `map-shape.js` the coast; `style.css` layout and the poster look; `char.js`, `char.css`, `char.jpg`, `oak.jpg`, `smoke.webp`, `scenes/` the Peat and char look; `manifest.webmanifest` and icons for the Home Screen. Splash panel in the root `index.html`; four new fonts in `fonts/` with their licenses.
- **Second look (Mario, same day):** less cartoonish, more tartan, smoke, char and landscape. The landscapes are Photochrom prints from the Library of Congress (about 1890 to 1900, no known restrictions), darkened and toned to match: Iona Cathedral (Islay, a stand-in), the Feugh at Banchory (Speyside, a stand-in), Kilchurn Castle (Highlands), Fingal's Cave (Islands), Port Bannatyne (Campbeltown, a stand-in), the old bridge at Stirling (Lowlands), Edinburgh (Blends), Glendalough (Ireland), Peekskill Bay on the Hudson (America), the Matterhorn (Further afield).
- **Scroll effects (Mario, same day):** each region slides over the last one, landscapes move at their own depth, bottles swell in the middle of a swipe, the tartan weaves itself, numbers count up, stamps land. `sweep()` in `app.js` moves the panels; the rest is CSS tied to the scroll position and is left out where a browser does not support it. Reduced motion turns all of it off, and "Scenery that moves by itself" in the ledger's settings stops the background movement.
- **Storage:** `wee-dram-v1` in the browser, one JSON record: `{v, bottles, look, still, sound, tilt, saved}`. Fields of a bottle are listed at the top of `app.js`. **Network:** none.
- **His bottles:** loaded once per device from a `#load=` link (changed the same day, see below).
- **Check case:** open the app with nothing saved and tap "Show me examples". Open a bottle, hold "Hold to pour" for two seconds: the level drops by the ounces shown, and "Pour it back" restores it. Send the link from the ledger to a second browser: the same bottles appear, and opening the link again says there is nothing new.

## 2026-12-31 — branch: claude/charming-einstein-ifxcyi — his bottles are built in   [data only]
- **Why (Mario, 2026-12-31):** "load all my bottles in the app for now", so no device needs the link.
- **Where:** `HOUSE` and `stock()` in `app.js`, just before `takeIn()`. `HOUSE` is the same code as the `#load=` link: 85 bottles.
- **Before:** a new device opened an empty shelf. **After:** it opens with all 85. A bottle he has changed, finished or removed stays as he left it; one he has not touched follows the list. Example bottles are cleared.
- **Storage:** unchanged. Built-in bottles keep the ids the link gives them (`v<catalog line>-<number>`), so the link, backups and copies between devices do not double anything.
- **Not changed:** bottles he adds or changes still stay on their own device until they are sent to another one.
- **Check case:** open the app in a private window: "85 bottles, 50 open". Remove one and reload: 84. The "Show me examples" check in the entry above needs `HOUSE` emptied first.

## 2026-12-31 — branch: claude/charming-einstein-ifxcyi — the app picks up new versions by itself   [no engineering calculation]
- **Why (Mario, 2026-12-31):** his phone still said 12 bottles (the examples) after the 85 were online. The browser keeps the site's files for 10 minutes, even through a refresh, and a page left open never fetches them again.
- **Where:** `?v=` on the seven style and script lines in `index.html`; `VERSION` and `fresh()` at the end of `app.js`.
- **After:** a refresh always brings the new version. When the app comes back into view it compares its version with the one online and reloads once if there is a newer one, but not while a form, a question or a bottle's page is open.
- **With each change to the app:** raise `v` in all seven lines of `index.html`.
- **Network:** the app now reads its own `index.html` again when it comes into view. Nothing else, and nothing is sent.
- **Check case:** open the app, raise `v` on the server, switch to another app and back: the page reloads once.

## 2026-12-31 — branch: claude/charming-einstein-ifxcyi — what each bottle and the collection is worth   [no engineering calculation]
- **Why (Mario, 2026-12-31):** "Can we add a cost/price feature as well to track the value of each bottle and the collection".
- **Where:** "what it is worth" near the top of `app.js` (`usual`, `noted`, `worth`, `inside`, `dollars`, `savePrice`), `worthSay()` for the bottle's page, `worthPart()` and `VIEWS.prices` after the ledger; the last field of each `CATALOG` line in `data.js`.
- **Before:** one "Paid" field in the edit form, and a "spent" figure in the ledger. **After:**
  - Bottle page: "Worth now" and "Paid" are typed right there. It says what is left in the bottle and a 1.5 oz dram of it come to, and the difference with what he paid. A figure typed on a later day is added to a dated list. The read-out while pouring shows the cost of the pour.
  - Ledger: what it would cost to buy every bottle again, the same counting only what is left, what he paid, the five most valuable, and a bar for each region that opens to its bottles.
  - Price list (`#prices`, from the ledger): every bottle with one box to fill in, for "Worth now" or "Paid", and the total on top.
  - Settings: price tags on the shelf, off at first. The Add page shows the usual price of what he looks up.
- **Rules:** a bottle's value is his own figure, else the usual price from the catalog (always shown with "about"). Usual prices are for 700 or 750 ml; for another size they are multiplied by (ml / 750) to the power 0.85. What is left is value x level / size. The paid total includes finished bottles; the comparison does not.
- **Usual prices are rough guides, not appraisals.** Twelve were set from US shop and auction listings found on 2026-12-31 (Boss Hog XI, Midleton 2015, King Alexander III, Blue Label, Yamazaki 12, Booker's 2020-02, Rock'ndaal 01.1, Loch Gorm, Astar 2017, Offerman Charred Oak, Glendullan 18, Abhainn Araig). The other 177 were written from memory.
- **Fixed on the way, a fault from the second look:** the search box on the Add page was styled as the look button. It covered the heading, and tapping it switched the look instead of typing. It no longer has the class `look`.
- **Storage:** `wee-dram-v1` as before; a bottle gains `worths` (a list of `{t, v}`), the record gains `tagged`. Older records open unchanged. **Network:** none new.
- **Check case:** in a private window the ledger says $6,900 to buy every bottle again and $5,030 counting what is left. Type 250 as "Worth now" for Johnnie Walker Blue Label (usual price $200): the first figure becomes $6,950. Empty the box: $6,900 again.
