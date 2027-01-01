// Wee Dram: every YouTube address the app uses. What follows youtube.com/watch?v= is the address of a film.
// They go stale: a stream gets a new address when it is started again, and films are taken down. Whether one may still be shown
// in another page: https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=ADDRESS answers 200 if so, 401 or 404 if not.

// live cameras: name, what it shows, the region whose bottles go with it, address, and 1 if it has no lights in view: that one is black at night.
// There is no live camera on the Royal Mile, so two films stand in for it: 'night' while it is dark there, 'day' while it is light
const CAMS = [
  ['The Royal Mile, filmed', 'An evening walk under the street lights. A film, not live.', 'blend', 'htOJ_0OVa1M', 'night'],
  ['The Royal Mile, filmed', 'A walk past St Giles’ on a sunny day. A film, not live.', 'blend', 'pXRWvuxsnGk', 'day'],
  ['Arthur’s Seat, Edinburgh', 'The hill and its crags, above the old town.', 'blend', 'd2Ii5ybhbQY', 1],
  ['Fort William', 'Loch Linnhe in the Highlands, at the foot of Ben Nevis.', 'highland', '2occtpoOu_w'],
  ['Stornoway harbour', 'Ferries and weather on the Isle of Lewis.', 'island', 'XZRikJIqxs4'],
  ['Millport', 'The seafront on the Isle of Cumbrae, in the Firth of Clyde.', 'island', 'tEnrH_QvOTs'],
  ['Around Britain', 'From camera to camera, the Highlands, Edinburgh and Oban among them.', '', 'lyROWpLIBEY'],
];

// the jukebox, a record for each region: name, what it is, address, minutes
const RECORDS = {
  islay: ['Skipinnish', 'West Highland songs with pipes and accordions, live at a folk festival.', 'a86BHusbJOE', 61],
  speyside: ['The Scottish Fiddle Orchestra', 'A stage full of fiddles, live in Belfast.', 'XPi-8XGaPAw', 46],
  highland: ['Military pipe bands', 'Pipes and drums from Edinburgh, for the neighbors too.', '_RY5pgFL5I8', 65],
  island: ['Capercaillie', 'Gaelic songs with a band behind them, in 1998.', 'PvYB5VP3jok', 30],
  campbeltown: ['Mull of Kintyre', 'Wings, with the pipe band of Campbeltown itself.', 'Plhtk_XJqhM', 5],
  lowland: ['The Corries', 'Folk songs from Edinburgh, a whole concert of them.', 'WiJhcAfBIuc', 99],
  blend: ['Jim McLeod’s dance band', 'Ceilidh music. Push the table to the wall.', '3pRrEQuOhfY', 58],
  ireland: ['The Dubliners', 'Twenty-five pub songs, for St. Patrick’s Day or any other.', 'FgSZgakakLw', 81],
  america: ['World Bluegrass Day', 'Banjos and fiddles, to go with the bourbon.', 'PyI2ctSBBWw', 55],
  world: ['A session far from home', 'Irish tunes around a table in Portland.', 'ziECEE0k0JQ', 79],
};

// a tour of each distillery on the map, where there is a film of one: name | address | minutes
const TOURS = Object.fromEntries(`
Ardbeg|hhW3Jo3SYUo|46
Ardnahoe|t_c4x0SBgEo|21
Bowmore|9sgHsl2nYDU|35
Bruichladdich|S-OPXTXLAcg|40
Bunnahabhain|_r7Oqxf-ODI|42
Caol Ila|hlqU_7KVFds|16
Kilchoman|nH3aHeMDN0A|58
Lagavulin|9Dt622MZNdA|9
Laphroaig|q2CZA0NJcfU|44
Port Ellen|lICQKWS0Zjo|6
Arran|-gGKmRx_D-Y|33
Lagg|LdRA1VN-SJM|36
Highland Park|B-ebSjYARbI|35
Scapa|FjGvWmVdYo0|1
Talisker|XFzN7feUD7A|41
Torabhaig|54BiRy6o3r4|5
Raasay|yq3f3o4HXxU|31
Tobermory|pmnzcjEs8Nw|42
Jura|7mCrBRnOznU|17
Isle of Harris|fAq2DjD8E-g|23
Abhainn Dearg|JTGi0PMYvds|10
Springbank|c7oQjsePXgE|11
Kilkerran|EO1aZnmum4w|7
Glen Scotia|Uzrkm0sJvFA|5
Auchentoshan|vwTcmDYWj4o|36
Glenkinchie|6QsG2XTWOY4|6
Bladnoch|7_ENBy4YaSA|57
Annandale|eDTc73NYT7o|8
Daftmill|uRXssKo8-dQ|16
Kingsbarns|V69Y5Jxgc0Y|39
Lindores Abbey|YXbW3h1GYaU|48
InchDairnie|ri_87UZ74PM|50
Eden Mill|1QqOi17RCUk|5
Glasgow|LpYxVHgGPCU|20
Clydeside|htpoxXhlOe0|42
Holyrood|wmhe3fnbeZc|18
Rosebank|W6x3VVWjQio|35
Borders|rV7Ch4_qcLA|12
Lochlea|xssVzZPx_wk|2
Aberfeldy|roYNtezcwmQ|21
Ardmore|GCQqe_018Ic|10
Ardnamurchan|R-0a0nH93LQ|39
Balblair|abDW4aiab8E|38
Ben Nevis|1vOXjLfz-n8|2
Blair Athol|uHDxruKzex0|28
Brora|ztOgPoorYVU|6
Clynelish|4a70pp0AhKM|27
Dalmore|f1DNEbjzlh8|41
Dalwhinnie|ws7m0FagoM4|29
Deanston|tl0jeQMz84s|31
Edradour|eQ1-xuiQXHc|30
Fettercairn|_zT6Ca4uC5M|22
Glen Garioch|TBVbcEf1XqU|22
Glen Ord|Qhk08iwtDT8|15
Glencadam|w7wa_4AUzEU|9
GlenDronach|BTQiP6zkrvE|35
Glenglassaugh|WjR65-9ZvW8|32
Glengoyne|0e9OdbEZlWU|44
Glenmorangie|EiiP0oVu1IY|46
Glenturret|_L-h7ZhYkf0|19
GlenWyvis|I68BnA7llh0|9
anCnoc|DxRTNSeSImQ|8
Loch Lomond|CQDi0Gvtr6w|36
Macduff|GS1WHqf8_h4|1
Nc'nean|55ejj6tsnTM|37
Oban|bGwYeoyv5lI|34
Old Pulteney|kPjHgM3IoZo|35
Royal Brackla|Lhj48JW5_jc|43
Royal Lochnagar|oTIDlS8QJuo|14
Teaninich|UOHca7kvfZI|21
Tomatin|6mnUW0BqFN4|68
Tullibardine|Nhmlswrb7So|30
Wolfburn|Ckb6Cn7ARDc|43
8 Doors|Q8Jkg4WFWZY|12
Arbikie|zZX8JuNgSJo|3
Aberlour|fxPsfoXneXs|4
Allt-a-Bhainne|MGhvZptjXSU|1
Auchroisk|ZLfBksf72zM|2
Aultmore|GHl4MnMuCtA|1
Ballindalloch|Xm_2cn1ZZyA|13
Balvenie|iWTqTHJFqN0|65
BenRiach|lDnNlofWSpk|33
Benrinnes|u8f3NefYxek|3
Benromach|GCc10ksSVNU|14
Cardhu|19k0TmlAFOE|8
Cragganmore|I3s0vFzTsHo|14
Craigellachie|1azOS1TdRuE|44
Dailuaine|wIt3c6EdwLE|2
Dalmunach|N0JNIelE8CM|1
Glen Elgin|2VYrNSjntsE|3
Glen Grant|wkbUe_alF7A|13
Glen Keith|9mI40xiTEM8|4
Glen Moray|kdd25B3AuYE|39
Glen Spey|oxOPpil71zQ|3
GlenAllachie|-fFGcrsfd-s|31
Glenburgie|oqC_5RCgQeU|10
Glendullan|VKwKz3xZsno|1
Glenfarclas|jvN7mV40W14|48
Glenfiddich|OT09rtiFp6M|71
Glenlivet|ar1fY6VbR_I|13
Glenlossie|5y7d9cHtOAM|3
Glenrothes|XHx-0OIRFuI|6
Glentauchers|TP5YkOtjOsM|1
Inchgower|nPxJLZQOkKQ|17
Linkwood|O91_DyPWenE|1
Longmorn|PtW9hkdKm-I|5
Macallan|-nZLDvCVR1M|35
Mannochmore|Y0WplkFWdBA|1
Miltonduff|82bGk4Y4pU8|2
Mortlach|sxWmKBoliWA|34
Roseisle|kZOv5qP2SSU|4
Speyburn|FwaotTHrn8w|46
Speyside|E7jyCcApqHw|24
Strathisla|A7Hw8zqG5P4|8
Strathmill|aPqVM6MtX20|1
Tamdhu|vzO6xa9PnPk|36
Tamnavulin|WmYs-zbctdw|24
The Cairn|5zF78A4I2NM|1
Tomintoul|KYDPq6mKsuA|36
Tormore|64gKODJe2z0|3
`.trim().split('\n').map(l => l.split('|')).map(([n, v, m]) => [n, [v, +m]]));
