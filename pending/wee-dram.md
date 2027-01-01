# Pending: Wee Dram

Open items, decisions and notes from other chats for `wee-dram/`. See the [README](../README.md).

## Next

- **Connect his devices.** The shelf is `wee-dram/shelf.json` in his private repository `mlococo88/Temp_App_ouputs` (put there 2026-12-31 with the 85 bottles). Each device needs a fine-grained token for that repository (Contents: read and write), pasted once: Ledger, "Connect to GitHub". A token another of his apps already uses for that repository works too. Tested against a stand-in for GitHub; the file was read back from the real one, but never yet from a browser.
- **A new video of the shelf is coming.** The one the 85 bottles were read from was over a year old (Mario, 2026-12-31). When it comes, compare it with `wee-dram/shelf.json` in `Temp_App_ouputs`, not with `HOUSE`: by then he may have changed things. Mark what is finished, add what is new, and keep the ids, notes and prices. Cut the labels of new bottles out of it too, and better ones for those listed under "Real labels" below.
- `HOUSE` in `app.js` stays as the start of the shelf on a device that is not connected. A connected device ignores it.
- **Try on real devices:** knocking two phones together, shaking, and tilting. The strengths (`jolted()` in `effects.js`) were chosen without a phone at hand.
- Do not put a token in this repository: it is public.

## Decisions

- **Two looks.** Railway poster is the default; Peat and char is the second (the round button at the top of the shelf, or the ledger's settings). Each device remembers its own.
- **The catalog only grows.** `CATALOG` in `data.js` is addressed by line number in `#load=` links, so add new bottles at the end and never reorder or remove a line.
- **Distillery facts, founding years and strengths** were mostly written from memory. Check one before relying on it.

- **Usual prices** (last field of each `CATALOG` line) are rough guides in US dollars from December 2026. Twelve of the dearer ones were looked up, the other 177 were written from memory. They do not update by themselves. A figure Mario types always wins over them.

- **No levels (Mario, 2026-12-31).** A bottle is Sleeping (unopened), Awake (open) or With the angels (finished). Do not bring back amounts, ounces or "nearly gone".
- **Phones and tablets get fewer moving parts** (`TOUCH` in `app.js`, `any-pointer:coarse` in the two style files). They run out of picture memory otherwise, and bottles and landscapes go missing (Mario's video, 2026-12-31). No `position:sticky` regions, `will-change` or endless animations on the shelf there. Before adding something that moves, test it in Chrome started with `--force-gpu-mem-available-mb=48`, and time it in WebKit.
- **His shelf lives in the folder `wee-dram/` of his private repository `Temp_App_ouputs`** (Mario, 2026-12-31: "just add it to one of my other repos"), not in this public one: it holds notes, prices, photos and friends' names. Never read, change or list anything else there. The token opens that whole repository; a repository only for the shelf would be tighter, and only `HOME` in `sync.js` would change. The token is kept in each browser under `wee-dram-github` and never goes into the record, a backup or a link.
- **The whisky slops by an attribute inside the drawing** (`tip()` in `app.js`), never by a CSS transform or animation. The old way made each bottle a picture of its own in the browser's memory, which is what broke his tablet. Mario asked for it back (2026-12-31).
- **Cameras of Scotland play inside the app** (Mario, 2026-12-31: "I want the live stream to open within the app, not bring me to a separate website"). `CAMS` in `films.js`; only YouTube allows it. The player loads after a tap, from `www.youtube-nocookie.com`, the one other site `frame-src` in `index.html` lets in. It needs `referrerPolicy`, or YouTube answers "error 153". While one plays (`onAir()`), nothing may redraw or cover the page.
- **Stream addresses go stale.** One that is started anew gets a new address. To check one: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=<id>` answers 200 if it may be shown in other pages, 401 if not. Loch Ness, Glen Coe and Oban have no YouTube stream that was found, so they are links. The Daily Record's Hogmanay stream takes itself off the list on January 1, 2027; its line can then go.
- **All his bottles are on the roulette wheel, and only the top of it shows** (Mario, 2026-12-31). Do not go back to a picked few or to a full circle. At most nine pieces in the page (`PIECES` in `wheel.js`), for the sake of picture memory. The place is drawn before the wheel turns, and each is equally likely.
- **All YouTube addresses are in `films.js`**: cameras, the records of the jukebox, and a tour for 120 of the 127 distilleries. No film was found for Ailsa Bay, Dornoch, Balmenach, Braeval, Dufftown, Kininvie and Knockando; about a dozen others have only a minute or two, mostly from the air.
- **Rules for the player.** YouTube wants it in sight, at least 200 x 200, nothing drawn over it, and one playing at a time. So the jukebox sits in a corner outside `#view`, above the effects sheet, and any other player (`tube()`) stops it.
- **Stamps for tours** come after ten minutes really shown, or four fifths of a shorter film (`tour()` in `tv.js`), from what the player reports by message. If it reports nothing for 25 seconds, a button lets him stamp it himself.
- **Effects are drawn on one small sheet that is taken away afterwards** (`sheet()` in `effects.js`). Nothing starts by itself with reduced motion on, or when "Scenery that moves by itself" is off; what he asks for with a button still runs. At most three bursts of fireworks a second.
- **No CSS filter on the landscapes.** Night and dusk used one, and in the evening the poster look kept 46 pictures (666 MB) where noon keeps 22 (196 MB). `byNight()` in `art.js` draws them in darker colors instead.
- **Real labels** (Mario, 2027-01-01) come from his own video, not from the web: pictures of labels found there mostly belong to somebody else, and often show another bottling. The one free picture that fitted (Maker's Mark, on Wikimedia Commons) could not be downloaded from here. A bottle finds its label by its name (`labelKey()` in `labels.js`), so renaming one in `CATALOG` or `HOUSE` needs the same change in `labels.js` and `labels/`. No label yet: Maker's Mark. Weak ones, because something stood in front or the picture was soft: Remy Martin, Booker's, Lagavulin Distillers Edition, Aberfeldy 12, Laphroaig Cairdeas, Old Pulteney Huddart. Mario can now mend these himself with "Use my photo as the label"; his own always goes first, and never belongs in this public repository. Only publish tight cuts: the video shows his home.

## To identify (from the video of the shelf)

- A dark, square, embossed bottle with a cork, between the Spey box and the Glenturret. Not in the app yet.
- A green, statue-shaped bottle between the Glenturret and the Auchentoshan. Not in the app yet.
- A nearly empty bottle with a plain cream label, behind the Elijah Craig. Not in the app yet.
- Maker's Mark was recognized only by its red wax. Which bottles are open was read from the video too.

## Notes from other chats

<!-- Add new notes at the end of this list, one bullet each. -->
