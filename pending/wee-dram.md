# Pending: Wee Dram

Open items, decisions and notes from other chats for `wee-dram/`. See the [README](../README.md).

## Next

- **A Royal Mile camera** (Mario, 2027-01-01). Nothing of the kind is live on YouTube (a dozen searches that day). The one lead: the Radisson Blu hotel's camera, from the Royal Mile toward St Giles' and the castle, shown at https://www.cruisingearth.com/port-webcams/europe/edinburgh-scotland2/ in a frame from `camera.deckchair.com/radisson-blu-edinburgh-scotland-uk`. That server did not answer from a Claude session, and another site lists the camera as off since 2024. If Mario sees a picture there, try it in the app: it needs its host in `frame-src`, a player of its own beside `tube()`, and a look at whether its owner lets other pages show it.
- **Connect his devices.** The shelf is `wee-dram/shelf.json` in his private repository `mlococo88/Temp_App_ouputs` (renewed 2027-01-01 with the 125 bottles of the second video). Each device needs a fine-grained token for that repository (Contents: read and write), pasted once: Ledger, "Connect to GitHub". A token another of his apps already uses for that repository works too. The first device connected and saved on 2026-12-31 (11:06 pm Eastern), with v=19 and all 125 bottles whole. **From then on `shelf.json` is the real shelf: fetch it before any change, and never put a copy made from `HOUSE` over it.** Not seen yet: a save from a second device.
- **Ask Mario about these** (second video, 2026-12-31; they are in the app as the best guess): which Singleton of Glen Ord it is. Macallan No. 3 and No. 4, Lasanta 15, Laphroaig 11 and Ardbeg Dolce: he did not say, they look unopened. Answered 2027-01-01: the Crown Royals, the year of the second Midleton (2013), the blue Jameson, the black Offerman box (open).
- **A later video or count:** compare with `wee-dram/shelf.json` in `Temp_App_ouputs` once a device is connected, not with `HOUSE`. For devices that are not connected, write the new `HOUSE` and raise `COUNT` and `COUNTED`; ids are the line in `CATALOG` and the how-manieth, so keep the order.
- `HOUSE` in `app.js` stays as the start of the shelf on a device that is not connected. A connected device ignores it.
- **Try on real devices:** scanning the guest menu from his tablet with a phone, knocking two phones together, shaking, and tilting. The strengths (`jolted()` in `effects.js`) were chosen without a phone at hand.
- **The wall menu** is switched on (Mario, 2027-01-01; `shelf.json` carries `wall`). The gist itself can't be seen from a Claude session. Still to hear from him: that the printed code scans on the wall, and that a guest's phone shows the live menu, without the line "Counted on".
- **If a new count of the shelf changes `HOUSE`,** look at `HELD` in `menu.js` too: the open bottles that are not for guests when the wall code shows the counted list.
- Do not put a token in this repository: it is public.

## Decisions

- **The address `wee-dram/#menu` is on paper on his wall. It must always open the guest menu.** Do not rename the folder, the site or that address.
- **Guests see the whole shelf** (Mario, 2027-01-01). Nothing is hidden: unopened bottles, and open ones with "Open to guests" unticked, are marked as off limits.
- **No votes from guests, and no story line for each bottle** (Mario, 2027-01-01). Votes would need a server of their own.
- **The wall menu is a public gist, not a file in this repository:** his token then needs no right to change the website, and the devices do not write into `main`.
- **The guest menu is a tab of its own, not a game** (Mario, 2027-01-01: "I should have quick access to it"). Six tabs is the most that fits on a phone 320 px wide.
- **The guest menu never shows a price, a note or a photo** (promised to Mario with the suggestion, 2027-01-01), and a guest's phone stores nothing. What a guest picks is shown on their own phone; it does not arrive on his tablet, as that would need a server.
- **Flavor words are kept as written** in `FLAVORS` (`data.js`): add at the end of the list only if the guest links already sent do not matter, because a link holds the position of a word. 36 is the most one character can hold.
- **What counts as liking a bottle** (`known()` in `taste.js`): coos first, battles second. Pours do not count: a bottle that is poured often may just be the everyday one.
- **Questions about a bottle** (`questions.js`): never a guess. A bottle that is new in `CATALOG` gets a line in `CASKS`, and in `KINDS` if it has no distillery in the table, only if the makers or several shops agree; else it stays out and the question is free. About thirty of the 89 have no line in `CASKS` yet. A `STORIES` question must not give the name away.
- **Two looks.** Railway poster is the default; Peat and char is the second (the round button at the top of the shelf, or the ledger's settings). Each device remembers its own.
- **The catalog only grows.** `CATALOG` in `data.js` is addressed by line number in `#load=` links, so add new bottles at the end and never reorder or remove a line.
- **Distillery facts, founding years and strengths** were mostly written from memory. Check one before relying on it.

- **Usual prices** (last field of each `CATALOG` line) are rough guides in US dollars from December 2026 and January 2027. About twenty-five of the dearer or newer ones were looked up, the others were written from memory. They do not update by themselves. A figure Mario types always wins over them.

- **No levels (Mario, 2026-12-31).** A bottle is Sleeping (unopened), Awake (open) or With the angels (finished). Do not bring back amounts, ounces or "nearly gone".
- **Phones and tablets get fewer moving parts** (`TOUCH` in `app.js`, `any-pointer:coarse` in the two style files). They run out of picture memory otherwise, and bottles and landscapes go missing (Mario's video, 2026-12-31). No `position:sticky` regions, `will-change` or endless animations on the shelf there. Before adding something that moves, test it in Chrome started with `--force-gpu-mem-available-mb=48`, and time it in WebKit.
- **His shelf lives in the folder `wee-dram/` of his private repository `Temp_App_ouputs`** (Mario, 2026-12-31: "just add it to one of my other repos"), not in this public one: it holds notes, prices, photos and friends' names. Never read, change or list anything else there. The token opens that whole repository; a repository only for the shelf would be tighter, and only `HOME` in `sync.js` would change. The token is kept in each browser under `wee-dram-github` and never goes into the record, a backup or a link.
- **The whisky slops by an attribute inside the drawing** (`tip()` in `app.js`), never by a CSS transform or animation. The old way made each bottle a picture of its own in the browser's memory, which is what broke his tablet. Mario asked for it back (2026-12-31).
- **Cameras of Scotland play inside the app** (Mario, 2026-12-31: "I want the live stream to open within the app, not bring me to a separate website"). `CAMS` in `films.js`; only YouTube allows it. The player loads after a tap, from `www.youtube-nocookie.com`, the one other site `frame-src` in `index.html` lets in. It needs `referrerPolicy`, or YouTube answers "error 153". While one plays (`onAir()`), nothing may redraw or cover the page.
- **Stream addresses go stale.** One that is started anew gets a new address. To check one: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=<id>` answers 200 if it may be shown in other pages, 401 if not. Loch Ness, Glen Coe and Oban have no YouTube stream that was found, so they are links. The Daily Record's Hogmanay stream takes itself off the list on January 1, 2027; its line can then go.
- **All his bottles are on the roulette wheel, and only the top of it shows** (Mario, 2026-12-31). Do not go back to a picked few or to a full circle. Nine pieces in the page, eleven on a wide screen (`fit()` in `wheel.js`), and pictures of their own only while it turns, for the sake of picture memory. On a tablet or computer the wheel fills the width (Mario, 2027-01-01: "should fill more of the screen with the wheel"); the controls stay in the strip below. The place is drawn before the wheel turns, and each is equally likely.
- **All YouTube addresses are in `films.js`**: cameras, the records of the jukebox, and a tour for 120 of the 127 distilleries. No film was found for Ailsa Bay, Dornoch, Balmenach, Braeval, Dufftown, Kininvie and Knockando; about a dozen others have only a minute or two, mostly from the air.
- **Rules for the player.** YouTube wants it in sight, at least 200 x 200, nothing drawn over it, and one playing at a time. So the jukebox sits in a corner outside `#view`, above the effects sheet, and any other player (`tube()`) stops it.
- **Stamps for tours** come after ten minutes really shown, or four fifths of a shorter film (`tour()` in `tv.js`), from what the player reports by message. If it reports nothing for 25 seconds, a button lets him stamp it himself.
- **Effects are drawn on one small sheet that is taken away afterwards** (`sheet()` in `effects.js`). Nothing starts by itself with reduced motion on, or when "Scenery that moves by itself" is off; what he asks for with a button still runs. At most three bursts of fireworks a second.
- **No CSS filter on the landscapes.** Night and dusk used one, and in the evening the poster look kept 46 pictures (666 MB) where noon keeps 22 (196 MB). `byNight()` in `art.js` draws them in darker colors instead.
- **Real labels** (Mario, 2027-01-01) come from his own video, not from the web: pictures of labels found there mostly belong to somebody else, and often show another bottling. The one free picture that fitted (Maker's Mark, on Wikimedia Commons) could not be downloaded from here. A bottle finds its label by its name (`labelKey()` in `labels.js`), so renaming one in `CATALOG` or `HOUSE` needs the same change in `labels.js` and `labels/`. No label yet: Maker's Mark, Glenmorangie 18, Macallan No. 3, No. 4 and Quest, Crown Royal Reserve, Octomore 12.2 and 14.3. Weak ones, because something stood in front or the picture was soft: Lagavulin Distillers Edition, Laphroaig Cairdeas, and two that are empty now. Mario can now mend these himself with "Use my photo as the label"; his own always goes first, and never belongs in this public repository. Only publish tight cuts: the video shows his home.

## To identify (from the videos of the shelf)

- The dark, square, embossed bottle and the green, statue-shaped one beside the Glenturret are still there. Mario did not name them, and they are probably not whisky. Not in the app.
- A few empty bottles at the back that he waved away ("we don't worry about those") are not in the app either.

## Notes from other chats

<!-- Add new notes at the end of this list, one bullet each. -->
