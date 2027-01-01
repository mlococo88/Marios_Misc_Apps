// Wee Dram: the facts. Regions, distilleries and the quick-add list. The map outline is in map-shape.js.

// Order here is the order on the shelf. tartan = this region's yarn color; it is also the color of its map area.
const REGIONS = {
  islay:      { name: 'Islay', line: 'Smoke, salt and seaweed', yarn: '#0f6b74', ink: '#ffffff' },
  speyside:   { name: 'Speyside', line: 'Honey, barley and orchard fruit', yarn: '#e9a820', ink: '#14252d' },
  highland:   { name: 'Highlands', line: 'Heather, hills and one monster', yarn: '#6d4385', ink: '#ffffff' },
  island:     { name: 'Islands', line: 'Pepper, sea spray and weather', yarn: '#2e6fb0', ink: '#ffffff' },
  campbeltown:{ name: 'Campbeltown', line: 'Briny, oily and proud of it', yarn: '#c93a2b', ink: '#ffffff' },
  lowland:    { name: 'Lowlands', line: 'Light, grassy, good before dinner', yarn: '#4f8a3c', ink: '#ffffff' },
  blend:      { name: 'Blends', line: 'Several distilleries, one bottle', yarn: '#2b3357', ink: '#ffffff' },
  ireland:    { name: 'Ireland', line: 'Spelled with an e, forgiven', yarn: '#2fae84', ink: '#14252d' },
  america:    { name: 'America', line: 'Bourbon, rye and new oak', yarn: '#dd7a2c', ink: '#14252d' },
  world:      { name: 'Further afield', line: 'Honorary Scots', yarn: '#d8637c', ink: '#14252d' },
};

// name | region | lat | lon | founded | smoke 0-5 | richness 0-5 | how to say it | a fact
const DISTILLERIES = `
Ardbeg|islay|55.6404|-6.1083|1815|5|2|ard-BEG|In 2011 a few vials of Ardbeg went to the International Space Station to see how whisky ages without gravity.
Ardnahoe|islay|55.8790|-6.1210|2018|4|2|ard-na-HOE|
Bowmore|islay|55.7567|-6.2897|1779|3|3|bow-MORE|One of its old warehouses is the town swimming pool, heated by the distillery's spare heat.
Bruichladdich|islay|55.7656|-6.3619|1881|1|2|brook-LAD-ee|
Bunnahabhain|islay|55.8830|-6.1264|1881|1|3|boo-na-HA-ven|
Caol Ila|islay|55.8536|-6.1094|1846|4|1|cull-EE-la|The name is Gaelic for the Sound of Islay, the strait outside its still house windows.
Kilchoman|islay|55.7863|-6.4297|2005|4|2|kil-HO-man|A farm distillery, and the first new one on Islay in 124 years.
Lagavulin|islay|55.6356|-6.1265|1816|5|4|lag-a-VOO-lin|Ron Swanson's favorite.
Laphroaig|islay|55.6303|-6.1521|1815|5|2|la-FROYG|Register a bottle and they lease you one square foot of Islay for life.
Port Ellen|islay|55.6334|-6.1960|1825|4|3||Shut in 1983 and reopened in 2024.
Arran|island|55.6990|-5.2760|1995|0|2||Building stopped for a while because a pair of golden eagles was nesting nearby.
Lagg|island|55.4450|-5.2350|2019|4|2||
Highland Park|island|58.9690|-2.9555|1798|2|3||Its peat is cut on Orkney, where there are no trees, so the smoke comes from heather.
Scapa|island|58.9638|-2.9853|1885|0|2|SKA-pa|
Talisker|island|57.3024|-6.3565|1830|3|3|TAL-is-ker|Robert Louis Stevenson put it among the kings of drinks.
Torabhaig|island|57.0930|-5.8560|2017|4|1|TOR-a-vaig|
Raasay|island|57.3520|-6.0780|2017|2|3|RAH-say|
Tobermory|island|56.6227|-6.0702|1798|1|3|toe-ber-MOR-ee|Its smoky whisky is called Ledaig, said LETCH-ig.
Jura|island|55.8330|-5.9510|1810|1|2|JOO-ra|One road, one pub, one distillery. George Orwell wrote Nineteen Eighty-Four here.
Isle of Harris|island|57.8970|-6.8040|2015|1|2||
Abhainn Dearg|island|58.1760|-7.0420|2008|1|1|AV-in JAR-ek|
Springbank|campbeltown|55.4256|-5.6088|1828|2|3||Malts, distills, matures and bottles everything on the one site.
Kilkerran|campbeltown|55.4268|-5.6103|2004|1|2|kil-KERR-an|Made at the Glengyle distillery, next door to Springbank.
Glen Scotia|campbeltown|55.4297|-5.6040|1832|1|3||
Auchentoshan|lowland|55.9225|-4.4388|1823|0|1|ock-en-TOSH-an|Distilled three times, where most Scotch is distilled twice.
Glenkinchie|lowland|55.8904|-2.8917|1837|0|1||
Bladnoch|lowland|54.8610|-4.4610|1817|0|2|BLAD-nock|The southernmost distillery in Scotland.
Ailsa Bay|lowland|55.2620|-4.8290|2007|3|1||
Annandale|lowland|55.0020|-3.2630|1836|2|2||
Daftmill|lowland|56.3010|-3.1120|2005|0|1||
Kingsbarns|lowland|56.2930|-2.6560|2014|0|1||
Lindores Abbey|lowland|56.3530|-3.2280|2017|0|2||
InchDairnie|lowland|56.1930|-3.2180|2015|0|2||
Eden Mill|lowland|56.3640|-2.8500|2014|0|2||
Glasgow|lowland|55.8590|-4.3660|2015|1|2||
Clydeside|lowland|55.8650|-4.3010|2017|0|1||
Holyrood|lowland|55.9430|-3.1790|2019|1|2||
Rosebank|lowland|55.9990|-3.8060|1840|0|1||
Borders|lowland|55.4280|-2.7870|2018|0|1||
Lochlea|lowland|55.5480|-4.4600|2018|0|2||
Aberfeldy|highland|56.6236|-3.8497|1896|0|3|ab-er-FELL-dee|
Ardmore|highland|57.3508|-2.7530|1898|3|2||
Ardnamurchan|highland|56.6900|-5.9600|2014|2|3|ard-na-MUR-kan|
Balblair|highland|57.8466|-4.1776|1790|0|2||
Ben Nevis|highland|56.8330|-5.0740|1825|1|4||At the foot of the highest mountain in Britain.
Blair Athol|highland|56.6970|-3.7210|1798|0|4||
Brora|highland|58.0240|-3.8670|1819|2|3||
Clynelish|highland|58.0250|-3.8700|1967|1|2|KLINE-leesh|
Dalmore|highland|57.6880|-4.2390|1839|0|5||
Dalwhinnie|highland|56.9400|-4.2400|1897|1|1|dal-WIN-ee|The name is Gaelic for meeting place.
Deanston|highland|56.1900|-4.0720|1965|0|2||The building was a cotton mill, designed by Richard Arkwright.
Edradour|highland|56.7010|-3.7010|1825|0|4|ED-ra-dower|
Fettercairn|highland|56.8500|-2.5790|1824|0|3||
Glen Garioch|highland|57.3360|-2.3210|1797|1|3|glen GEER-ee|
Glen Ord|highland|57.5215|-4.4750|1838|0|3||
Glencadam|highland|56.7380|-2.6540|1825|0|1||
GlenDronach|highland|57.4840|-2.6260|1826|0|5|glen-DRO-nack|
Glenglassaugh|highland|57.6850|-2.7440|1875|0|3|glen-GLASS-aw|
Glengoyne|highland|56.0137|-4.3640|1833|0|3||The stills are in the Highlands. The casks sleep across the road, in the Lowlands.
Glenmorangie|highland|57.8260|-4.0780|1843|0|2|glen-MOR-an-jee|Has the tallest stills in Scotland, about as tall as a giraffe. The name rhymes with orangey.
Glenturret|highland|56.3860|-3.8520|1763|1|3|glen-TURR-et|Towser, the distillery cat, is credited with catching 28,899 mice.
GlenWyvis|highland|57.5980|-4.4400|2015|0|2|glen-WIV-iss|
anCnoc|highland|57.5550|-2.7570|1894|0|1|a-NOCK|Made at Knockdhu. The whisky was renamed so nobody would mix it up with Knockando.
Loch Lomond|highland|55.9930|-4.5760|1964|1|2||
Macduff|highland|57.6650|-2.5090|1960|0|2||
Nc'nean|highland|56.6130|-5.9850|2017|0|1|nook-NEE-an|
Oban|highland|56.4151|-5.4713|1794|1|3|OH-bin|The town grew up around the distillery, not the other way about.
Old Pulteney|highland|58.4340|-3.0840|1826|1|2|PULT-nee|Its home town, Wick, was dry for more than twenty years, until 1947.
Royal Brackla|highland|57.5070|-3.9120|1812|0|4||
Royal Lochnagar|highland|57.0300|-3.2090|1845|0|3|lock-na-GAR|Queen Victoria came over from Balmoral for a look in 1848.
Teaninich|highland|57.6900|-4.2590|1817|0|1|tee-a-NIN-ick|
Tomatin|highland|57.3390|-4.0100|1897|0|2||
Tullibardine|highland|56.2570|-3.7870|1949|0|2|tully-BAR-din|
Wolfburn|highland|58.5890|-3.5560|2013|1|1||
Dornoch|highland|57.8810|-4.0290|2016|0|2|DOR-nock|
8 Doors|highland|58.6400|-3.0700|2022|0|2||
Arbikie|highland|56.6600|-2.5500|2014|0|1||
Aberlour|speyside|57.4670|-3.2280|1879|0|5|ab-er-LOW-er|A'bunadh, its cask strength bottling, is Gaelic for the original.
Allt-a-Bhainne|speyside|57.4120|-3.1500|1975|1|1|olt-a-VANE|
Auchroisk|speyside|57.5410|-3.1270|1974|0|2|ar-THRUSK|
Aultmore|speyside|57.5670|-2.9980|1896|0|1||
Ballindalloch|speyside|57.4090|-3.3730|2014|0|3||
Balmenach|speyside|57.3269|-3.5330|1824|0|3||
Balvenie|speyside|57.4590|-3.1280|1892|0|4|bal-VEN-ee|Still turns some of its own barley by hand on a malting floor.
BenRiach|speyside|57.6130|-3.2890|1898|1|3|ben-REE-ack|
Benrinnes|speyside|57.4440|-3.2360|1826|0|4||
Benromach|speyside|57.6145|-3.6200|1898|2|3|ben-ROE-mack|
Braeval|speyside|57.2727|-3.2577|1973|0|1||
Cardhu|speyside|57.4700|-3.3510|1824|0|1|kar-DOO|
Cragganmore|speyside|57.4090|-3.3960|1869|1|3||
Craigellachie|speyside|57.4870|-3.1850|1891|0|3|craig-ELL-a-key|
Dailuaine|speyside|57.4540|-3.2560|1852|0|4|dal-YOO-an|
Dalmunach|speyside|57.4570|-3.2970|2014|0|2||
Dufftown|speyside|57.4400|-3.1200|1895|0|2||
Glen Elgin|speyside|57.6000|-3.2690|1898|0|3||
Glen Grant|speyside|57.5300|-3.2120|1840|0|1||
Glen Keith|speyside|57.5480|-2.9560|1957|0|1||
Glen Moray|speyside|57.6440|-3.3400|1897|0|2|glen MURR-ee|
Glen Spey|speyside|57.5250|-3.2100|1878|0|1||
GlenAllachie|speyside|57.4552|-3.2273|1967|0|4|glen-ALLA-key|
Glenburgie|speyside|57.6160|-3.5210|1810|0|2||
Glendullan|speyside|57.4540|-3.1200|1897|0|2||
Glenfarclas|speyside|57.4270|-3.3180|1836|0|5||
Glenfiddich|speyside|57.4550|-3.1280|1887|0|2|glen-FID-ick|The name means valley of the deer. The bottle has three sides.
Glenlivet|speyside|57.3430|-3.3370|1824|0|2|glen-LIV-it|
Glenlossie|speyside|57.6060|-3.3150|1876|0|2||
Glenrothes|speyside|57.5250|-3.2130|1879|0|4|glen-ROTH-iss|
Glentauchers|speyside|57.5351|-3.0510|1897|0|2||
Inchgower|speyside|57.6650|-2.9650|1871|0|2||
Kininvie|speyside|57.4600|-3.1250|1990|0|2||
Knockando|speyside|57.4590|-3.3390|1898|0|2|nock-AN-doo|
Linkwood|speyside|57.6340|-3.2860|1821|0|2||
Longmorn|speyside|57.6110|-3.2850|1894|0|4||
Macallan|speyside|57.4845|-3.2070|1824|0|5|ma-KAL-an|A bottle from 1926 sold for more than two million pounds in 2023.
Mannochmore|speyside|57.6060|-3.3130|1971|0|2||
Miltonduff|speyside|57.6190|-3.3800|1824|0|2||
Mortlach|speyside|57.4420|-3.1230|1823|0|5|MORT-lack|Known as the Beast of Dufftown, and distilled 2.81 times.
Roseisle|speyside|57.6680|-3.4700|2009|0|2||
Speyburn|speyside|57.5390|-3.2130|1897|0|2||
Speyside|speyside|57.0850|-4.0100|1990|0|2||
Strathisla|speyside|57.5490|-2.9530|1786|0|3|strath-EYE-la|
Strathmill|speyside|57.5450|-2.9560|1891|0|1||
Tamdhu|speyside|57.4600|-3.3470|1897|0|5|tam-DOO|
Tamnavulin|speyside|57.3110|-3.3180|1966|0|2|tam-na-VOO-lin|
The Cairn|speyside|57.3600|-3.5700|2022|0|2||
Tomintoul|speyside|57.3120|-3.4117|1964|0|1|tom-in-TOWEL|
Tormore|speyside|57.3978|-3.4099|1958|0|2||
`.trim().split('\n').map(l => {
  const [name, region, lat, lon, year, smoke, rich, say, fact] = l.split('|');
  return { name, region, lat: +lat, lon: +lon, year: +year, smoke: +smoke, rich: +rich, say, fact };
});

// How each maker's bottle is drawn: shape glass label-color label-ink cap-color
const LOOKS = {
  Aberfeldy: 'round clear 1d1c1a e0a83a 1d1c1a', Aberlour: 'stout clear f2ead8 7a1f2b 7a1f2b', 'Ailsa Bay': 'tall clear eef1f1 1f3550 c9a26a',
  Amrut: 'round clear 2a1a2e f0a33c 3b2136', anCnoc: 'round clear f4f3ee 7c2f1e 1f1f22', Annandale: 'round clear 20242c d8dde0 20242c',
  Ardbeg: 'bulge green 1c211c e7dcc0 15181a', Ardmore: 'round clear e8dcc2 3b2a1c 3b2a1c', Ardnamurchan: 'tall clear f4f2ec 26323c 26323c',
  Arran: 'round clear f3f1ea 1d3b57 1d3b57', Auchentoshan: 'broad clear 1a1a1c e2574c 1a1a1c', Ballantine: 'square clear f0e6cc 243a66 243a66',
  Ballechin: 'stout clear f3efe0 1e5a38 1b1b1b', Balblair: 'curvy clear f0ece2 2a2a2a 2a2a2a', Balvenie: 'stout clear f3e9cf 6b2c1a 6b2c1a',
  Bellevoye: 'square clear 1b2360 d8b45e 7a4326', 'Ben Nevis': 'round olive f1ead6 5c1a1e b3162c', BenRiach: 'round clear f0e8d8 1f3f3a 1f3f3a',
  Berkshire: 'round clear f7f5ef 1d1d2a 1a1a1a',
  Benromach: 'round clear f3eee2 b5341f 7a1f16', 'Black Eagle': 'square clear 26221d e8b98f 15120f', "Blanton's": 'flask clear eadfc4 3a2a1c b08a44',
  "Booker's": 'round clear f0ebdc 26241f 1b1b1e', Bothan: 'stout clear f0e9dc d8452f d8552f', Bowmore: 'round clear 1a1a1d d9c9a0 1a1a1d',
  Bruichladdich: 'dumpy aqua 63c3b8 ffffff 7fd0c6', 'Buffalo Trace': 'round clear e7d2a0 3f2a16 3b5a34', Bulleit: 'flask clear ef8a2c 33261b 1f1f1f',
  Bunnahabhain: 'stout black f2ede0 243447 d9d6cc', Bushmills: 'square olive f0ece0 1c1c1c c79a3e', 'Caol Ila': 'broad olive efe5cb 26313a 2a2a2a',
  "Chivas Regal": 'round clear eef1f2 2f6d96 2f7f98', Clynelish: 'broad clear f0e6cc 6d5320 5a4a20', 'Compass Box': 'round clear f4efe3 7a3a22 2a2a2a',
  'Cathedral Ledge': 'tall clear 1c1d22 f2f2f2 1c1d22', 'Crown Royal': 'dumpy clear 2a1a78 e6d36a d8b25a',
  Connemara: 'stout green 1c241c e4e6dc 8a9a55', Craigellachie: 'round olive ece3cc 3a2a1a 1f1f1f', Cragganmore: 'round olive ead9ae 3a2a1a 7a2a1a',
  "Cù Bòcan": 'round clear 2a1b14 e8ecec 1a1a1c', Dalmore: 'stout clear 1b1c20 c9ccd0 b9bcc0', Dalwhinnie: 'round clear efe6cd 24405c 1f2f45',
  Deanston: 'round clear f0ebdd 3a4a3a 2a3a30', "Dewar's": 'round clear f3f0e6 8a5a22 8a6a2a', Edradour: 'stout clear f0e6cc 6a1f1f 1f1f1f',
  'Element': 'cone clear d9e4e2 24404a d8c08c', 'Elijah Craig': 'flask clear 2a1616 f0e6cf 5a1a24', "Famous Grouse": 'round clear ecdcb4 7a2a1a 8a2a1a',
  'First Call': 'flask clear 1c2730 dfe6e6 1f6a70', 'Four Roses': 'round clear efe2c2 8a2a2a c9a24a', 'Gentleman Jack': 'square clear f1efe8 22201e 1a1a1a',
  'Glen Garioch': 'round clear ece2cc 33414a 33414a', 'Glen Grant': 'round clear f2ecd9 8a6a1a 2a4a2a', 'Glen Moray': 'bulge clear 1f2d5a e6d9a8 1f2d5a',
  'Glen Scotia': 'round clear f0ede4 1f4a5c 1f4a5c', GlenAllachie: 'round clear f0e8dc 4a2a5a 2a1f33', Glencadam: 'round clear f0e6cc 7a1f2f 7a1f2f',
  Glendalough: 'round clear f4f3ee 1e1e1e f0eee6', GlenDronach: 'round clear efe3c8 5a1a1a 3a1414', Glenfarclas: 'bulge brown f2e6b8 b3202a c98a5c',
  Glenfiddich: 'square green ecebe0 1f3f2f 7a6a3a', Glengoyne: 'round clear f6c22c 1d1d1f 1d1d1f', Glenkinchie: 'round clear f0e2b8 5a4a1a 3a3a1a',
  Glenlivet: 'round clear f3ecd8 2a4a7a 2a3a5a', Glenmorangie: 'curvy clear e8862c ffffff b3162c', Glenrothes: 'dumpy clear f0e6cc 3a2a1a 2a1a10',
  Glenturret: 'square clear f3efe2 2b2f7a c99a6a', 'Green Spot': 'round clear f2f3ee 1b6a5a 16443a', Hibiki: 'square clear efe8d8 5a3a5a d8c88a',
  'Highland Park': 'square clear 23262a d7cfae 23262a', Jameson: 'round green f1ecd6 2d3a22 8a7a3a', "Jack Daniel's": 'square clear 171717 f2f2f0 171717',
  'Johnnie Walker': 'square clear 17171a e0b64a 17171a', Jura: 'curvy clear f0ede4 2a3a4a 1f2a3a', Kilbrin: 'round green f4f1ea 1d2320 1d2320',
  Kilchoman: 'stout clear 1b1a18 d9b35c 1b1a18', Kilkerran: 'round olive f0ede2 7a2a2a 2a2a2a', 'Knob Creek': 'square clear efe0b8 2a1f14 1f1f1f',
  Lagavulin: 'broad olive f1e8cf 2c2a26 2c2a26', Laphroaig: 'bulge green f5f4ee 1f3a2c f1f1ec', Ledaig: 'round clear 2b3438 d5d9d6 2f3a3e',
  'Loch Lomond': 'round clear f0ede4 1f3f5a 1f3f5a', Longrow: 'round olive f1ece0 1f1f1f 1f1f1f', Macallan: 'broad clear f3efe6 7a2a2a 2a2a2a',
  "Maker's Mark": 'flask clear f3e6c8 3a1a14 d3122a', Midleton: 'flask clear 14161a e3c98a 14161a', 'Monkey Shoulder': 'stout clear ecd9ae 3a2412 8a5a2a',
  Mortlach: 'flask clear efe9dc 3a2a1a 1a1a1a', Nikka: 'square clear f0ece0 1a1a1a 1a1a1a', Oban: 'round clear f0e4c4 24405a 2a2a2a',
  'Octomore': 'tall black 1a1a1c d8d8d8 1a1a1c', 'Old Pulteney': 'pulteney clear f3efe2 1c2433 1c2f55', 'Old Particular': 'round clear f2ecda 2c2a28 5f8fae',
  Penderyn: 'round clear c8202f f0eeee 2a2a2e', 'Port Charlotte': 'tall green 23382f e8ece6 1a1a1a', Raasay: 'dumpy clear e6e9ea 1f3f52 1f3f52',
  Redbreast: 'round green f0e2c0 8a2a1a 8a2a1a', 'Remy Martin': 'curvy green 9c1c26 e6c98a 1d2433', 'Royal Lochnagar': 'round clear f0e4c4 24406a 24406a',
  'Ryan & Wood': 'tall clear f3a81f 24304a f0c81f', SMWS: 'round green f3eee2 1d2a4a 12201a', Scapa: 'tall clear 24385a eef2f4 c9a26a', Signatory: 'bulge clear dfe9e2 9c4a1f b9622a',
  Singleton: 'round green f3ead3 1a7f92 1f2a30', Spey: 'round clear 5a1624 e0b860 5a1624', Springbank: 'round olive f1ecdc 1f2a4a 1f1f1f',
  Talisker: 'broad clear 1f3a63 eef2f4 17263e', Teeling: 'round black 3a2a44 efe3c4 1b1b1e', "The Sassenach": 'round clear 1c1c20 d6a84a 1c1c20',
  Tomatin: 'round clear f0ede2 5a2a1a 2a2a2a', Torabhaig: 'round clear 1c2f45 f0f3f3 1c2836', 'Tullamore Dew': 'crock cream efe9da 1d4a35 1d4a35',
  Tullibardine: 'round clear f0eadc 2a4a5a 2a4a5a', WhistlePig: 'flask clear 1c1720 b43ac0 b9bcc4', 'Wild Turkey': 'round clear f1e4c4 7a2a14 2a2a2a',
  'Woodford Reserve': 'flask clear efe0bc 3a2414 2a1c12', Yamazaki: 'round clear f0dfae 1d2230 2a2a2e', '1792': 'flask clear 171314 d9b25a c9a043',
};

// The quick-add list. ADD NEW LINES AT THE END ONLY: a "load my bottles" link stores positions in this list.
// maker | expression | age | abv | distillery or @region | smoke | richness | whisky color 0 pale - 5 dark | look, if not the maker's |
// usual US shop price of a full 700 or 750 ml bottle in dollars, a rough guide only (gathered December 2026)
const CATALOG = `
Talisker|Skye||45.8|Talisker||||broad clear 3f6fb8 f4f6f8 1f3a63|50
Johnnie Walker|Black Label Princes Street Edition|12|40|@blend|2|3|3||50
Glencadam|The Re-Awakening|13|46|Glencadam|||2|round clear c9a24a 6a1a2c 6a1a2c|65
Jameson|Crested||40|@ireland|0|3|3|round clear f1ecd6 1f1f1f 8a7a3a|40
Ben Nevis|MacDonald's Traditional||46|Ben Nevis|2||4||95
Glenmorangie|Astar 2017||52.5|Glenmorangie|||1|curvy clear e6c98f 2a2a2a c9a24a|150
Spey|Chairman's Choice||40|Speyside||3|3||75
Glenturret|12 2022 Release|12|46|Glenturret|||4||80
Auchentoshan|Blood Oak||46|Auchentoshan||3|4||65
Lagavulin|Offerman Charred Oak|11|46|Lagavulin|||3|broad olive 1e1c1a f0a02c 1e1c1a|95
Lagavulin|Offerman Edition|11|46|Lagavulin|||3||85
Talisker|Distillers Edition||45.8|Talisker||4|4||95
Midleton|Very Rare 2015||40|@ireland|0|3|3||425
Glengoyne|Spirit of Time First Fill|10|40|Glengoyne|||3||65
WhistlePig|The Boss Hog XI||52.4|@america|0|5|4||600
Old Particular|Caol Ila|10|48.4|Caol Ila|||0||95
Johnnie Walker|Blue Label||40|@blend|1|4|3|square clear 1b2f5c d8c27a 1b2f5c|200
Ballechin|10|10|46|Edradour|4|3|2||80
Scapa|Skiren||40|Scapa|||2||65
Ailsa Bay|Sweet Smoke 1.2||48.9|Ailsa Bay|||1||85
Talisker|Port Ruighe||45.8|Talisker||4|4|broad clear f3ecdc 7a1f3a 1c2436|70
Talisker|Storm||45.8|Talisker|4||2|broad clear 27476a e8eef2 1c2436|65
Glenmorangie|Lasanta|12|43|Glenmorangie||4|4|curvy clear b3162c ffffff b3162c|60
Old Pulteney|Huddart||46|Old Pulteney|3||2||60
Glenfarclas|12|12|43|Glenfarclas|||3||65
Old Pulteney|12|12|40|Old Pulteney|||3||45
Aberfeldy|12|12|40|Aberfeldy|||2||45
The Sassenach|Blended Scotch||46|@blend|0|3|3||100
Glen Moray|Elgin Classic||40|Glen Moray|||1||25
Glen Moray|Port Cask Finish||40|Glen Moray||3|3|bulge clear 1f2d5a e6d9a8 5a3a8a|30
Glen Moray|Chardonnay Cask Finish||40|Glen Moray|||2|bulge clear 1f2d5a e6d9a8 b98a4a|28
anCnoc|12|12|43|anCnoc|||1||45
anCnoc|Peter Arkle||46|anCnoc||2|2|round clear dcd8d0 26262a 1f1f22|70
anCnoc|Blas||54|anCnoc||2|2|round clear 7fb33a 26262a 1f1f22|75
Singleton|Luscious Nectar|12|40|Glendullan|||2|round green 1a7f92 f3ead3 1f2a30|45
Singleton|Glendullan 18|18|40|Glendullan||3|3|round green f3ead3 24262c 1f2a30|95
Caol Ila|Moch||43|Caol Ila|||0|broad olive d9d8cc 26313a 2a2a2a|80
Kilchoman|Loch Gorm||46|Kilchoman||5|4||110
Ardbeg|8 For Discussion|8|50.8|Ardbeg||3|2|bulge green efe3d2 9c2a22 15181a|90
Laphroaig|Cairdeas Cask Favourites|10|52.4|Laphroaig||4|4|bulge olive ecebe4 2a2a2a 2a2a2a|95
Laphroaig|Lore||48|Laphroaig||3|3|bulge green 1f3230 eef0ea 15181a|120
Ardnamurchan|AD||46.8|Ardnamurchan|||1||65
Signatory|Caol Ila 2010|11|46|Caol Ila|||0||85
Caol Ila|Natural Cask Strength|||Caol Ila||3|3|broad brown efe0b8 8a1f33 2a2a2a|90
Lagavulin|Distillers Edition||43|Lagavulin||5|4|broad brown dfe3bf 8a1f1f 2a2a2a|115
Bruichladdich|Rock'ndaal 01.1||50|Bruichladdich|3||1||115
Ardnamurchan|Miniature set|||Ardnamurchan|||2|dumpy clear aab0b2 26323c 26323c|110
Ardbeg|Ten|10|46|Ardbeg|||0||60
Ledaig|10|10|46.3|Tobermory|4||1||60
Glenlivet|Nàdurra Peated Cask|||Glenlivet|2||1||75
Torabhaig|Legacy Series 2017||46|Torabhaig|||0||65
Laphroaig|Select||40|Laphroaig|4||2||45
Laphroaig|Four Oak||40|Laphroaig|4||2|bulge green f5f4ee b3202a f1f1ec|60
Bunnahabhain|Eirigh Na Greine||46.3|Bunnahabhain|0|4|3|stout black f2e6dc b8402c d9d6cc|55
Bunnahabhain|Abhainn Araig||50.8|Bunnahabhain|0|4|3||130
Elijah Craig|Small Batch||47|@america|0|4|4||33
1792|Full Proof||62.5|@america|0|5|4||55
Ryan & Wood|Wheat Whiskey|||@america|0|2|3||45
Booker's|Boston Batch 2020-02||63.25|@america|0|5|5||200
First Call|Rye|||@america|0|3|3||40
Element|Whisky|||@america|0|1|1||35
Black Eagle|Bourbon||40|@america|0|2|2||15
Maker's Mark|Bourbon||45|@america|0|3|3||30
Dalmore|King Alexander III||40|Dalmore|||4||300
Glendalough|Double Barrel||42|@ireland|0|2|2||40
Teeling|Single Malt||46|@ireland|0|2|2||60
Kilbrin|Irish Whiskey||40|@ireland|0|1|1||25
Green Spot|Pot Still||40|@ireland|0|2|1||65
Jameson|Cold Brew||30|@ireland|0|4|4|round black 6a6038 f1ecd6 1a1a1a|28
Bothan|Sherry Expression|||@lowland|0|3|3||40
Connemara|Peated||40|@ireland|3|1|1||45
Tullamore Dew|Crock||40|@ireland|0|2|2||35
Gentleman Jack|Tennessee Whiskey||40|@america|0|2|2||33
Cù Bòcan|Signature||46|Tomatin|2|3|2||50
Bellevoye|Triple Malt||40|@world|0|2|2||60
Chivas Regal|Mizunara||40|@blend|0|2|2||45
Penderyn|Legend|||@world|0|2|1||50
Dewar's|15 The Monarch|15|40|@blend|0|3|3||50
Bushmills|Prohibition Recipe||46|@ireland|0|2|1||45
Amrut|Fusion||50|@world|2|4|3||75
Yamazaki|12|12|43|@world|0|3|2||165
Remy Martin|VSOP Cognac||40|@world|0|4|3||50
Ardbeg|Uigeadail||54.2|Ardbeg||4|3||85
Ardbeg|Corryvreckan||57.1|Ardbeg||4|3||100
Ardbeg|Wee Beastie|5|47.4|Ardbeg|||1||50
Ardbeg|An Oa||46.6|Ardbeg||3|2||60
Lagavulin|16|16|43|Lagavulin|||3||110
Lagavulin|8|8|48|Lagavulin||2|0||75
Laphroaig|10|10|43|Laphroaig|||2||60
Laphroaig|Quarter Cask||48|Laphroaig||3|2||60
Bowmore|12|12|40|Bowmore|||2||60
Bowmore|15|15|43|Bowmore||4|4||100
Bowmore|18|18|43|Bowmore||4|4||190
Bruichladdich|The Classic Laddie||50|Bruichladdich|0||0||65
Port Charlotte|10|10|50|Bruichladdich|5|3|1||75
Octomore|Octomore|5||Bruichladdich|5|2|0||180
Bunnahabhain|12|12|46.3|Bunnahabhain|||3||65
Bunnahabhain|18|18|46.3|Bunnahabhain||5|4||190
Caol Ila|12|12|43|Caol Ila|||0||80
Kilchoman|Machir Bay||46|Kilchoman|||1||65
Kilchoman|Sanaig||46|Kilchoman||4|3||75
Talisker|10|10|45.8|Talisker|||2||75
Talisker|18|18|45.8|Talisker||4|3||290
Highland Park|12|12|43|Highland Park|||2||55
Highland Park|18|18|43|Highland Park||4|3||170
Arran|10|10|46|Arran|||1||60
Jura|10|10|40|Jura|||2||50
Jura|12|12|40|Jura|||3||65
Tobermory|12|12|46.3|Tobermory|||1|round green f0ede2 1f4a3a 1f4a3a|70
Raasay|Signature||46.4|Raasay|||2||80
Springbank|10|10|46|Springbank|||1||100
Springbank|15|15|46|Springbank||4|4||200
Springbank|18|18|46|Springbank||4|3||350
Longrow|Peated||46|Springbank|4||1||85
Kilkerran|12|12|46|Kilkerran|||1||85
Glen Scotia|Double Cask||46|Glen Scotia|||4||75
Glen Scotia|15|15|46|Glen Scotia|||3||100
Glen Scotia|Victoriana||54.2|Glen Scotia||4|4||100
Auchentoshan|12|12|40|Auchentoshan|||2|broad clear f3ecdc 7a3a1a 2a2a2a|55
Auchentoshan|Three Wood||43|Auchentoshan||4|5||90
Glenkinchie|12|12|43|Glenkinchie|||1||65
Glenfiddich|12|12|40|Glenfiddich|||1||45
Glenfiddich|15 Solera|15|40|Glenfiddich||3|2|square clear efe0c0 8a3a1a 8a3a1a|70
Glenfiddich|18|18|40|Glenfiddich||3|3||130
Balvenie|DoubleWood 12|12|43|Balvenie|||3||75
Balvenie|Caribbean Cask 14|14|43|Balvenie|||3||90
Balvenie|PortWood 21|21|43|Balvenie||5|4||290
Glenlivet|12|12|40|Glenlivet|||1||50
Glenlivet|15 French Oak|15|40|Glenlivet||3|2||75
Glenlivet|18|18|43|Glenlivet||4|3||170
Macallan|12 Sherry Oak|12|43|Macallan|||4||95
Macallan|12 Double Cask|12|43|Macallan||4|3||75
Macallan|18 Sherry Oak|18|43|Macallan|||5||400
Aberlour|12|12|43|Aberlour||4|3||75
Aberlour|A'bunadh||60|Aberlour|||5||105
Aberlour|16|16|43|Aberlour|||4||130
Cragganmore|12|12|40|Cragganmore|||2||75
Craigellachie|13|13|46|Craigellachie|||1||60
GlenAllachie|12|12|46|GlenAllachie|||3||80
GlenAllachie|15|15|46|GlenAllachie||5|5||125
Glenfarclas|105||60|Glenfarclas|||4||100
Glenfarclas|17|17|43|Glenfarclas|||4||130
BenRiach|10|10|43|BenRiach|||2||50
Benromach|10|10|43|Benromach|||2||55
Mortlach|12|12|43.4|Mortlach||4|3||65
Mortlach|16|16|43.4|Mortlach|||4||120
Glen Grant|12|12|43|Glen Grant|||1||60
Dalmore|12|12|40|Dalmore||4|4||85
Dalmore|15|15|40|Dalmore|||4||160
Dalmore|Cigar Malt||44|Dalmore|||4||150
Dalwhinnie|15|15|43|Dalwhinnie|||1||75
Oban|14|14|43|Oban|||2||95
Oban|Little Bay||43|Oban|||3||75
Clynelish|14|14|46|Clynelish|||1||80
Glenmorangie|Original||40|Glenmorangie|||0||45
Glenmorangie|Quinta Ruban|14|46|Glenmorangie||4|4|curvy clear 1f6a4a ffffff 1f6a4a|60
Glenmorangie|Signet||46|Glenmorangie||5|4|curvy clear 1f1a1a d9b25a 1f1a1a|280
Glenmorangie|18|18|43|Glenmorangie||3|2||130
GlenDronach|12|12|43|GlenDronach|||4||75
GlenDronach|15 Revival|15|46|GlenDronach|||5||110
GlenDronach|18 Allardice|18|46|GlenDronach|||5||210
Glengoyne|12|12|43|Glengoyne|||2||75
Edradour|10|10|40|Edradour|||3||70
Deanston|12|12|46.3|Deanston|||1||60
Tomatin|12|12|43|Tomatin|||2||45
Loch Lomond|12|12|46|Loch Lomond|||1||45
Balblair|12|12|46|Balblair|||1||65
Johnnie Walker|Black Label|12|40|@blend|2|3|3||38
Johnnie Walker|Double Black||40|@blend|3|3|3||45
Johnnie Walker|Green Label|15|43|@blend|2|3|2|square clear 1f4a34 e0c27a 1f4a34|70
Johnnie Walker|18|18|40|@blend|1|4|3|square clear c9a24a 1f1a14 1f1a14|90
Monkey Shoulder|Monkey Shoulder||43|@blend|0|2|2||35
Chivas Regal|12|12|40|@blend|0|2|2|round clear ecdcb4 7a1f2f b9b2a0|35
Dewar's|12|12|40|@blend|0|2|2||22
Famous Grouse|Famous Grouse||40|@blend|0|2|2||25
Compass Box|The Peat Monster||46|@blend|4|2|1||65
Compass Box|The Spice Tree||46|@blend|0|4|3||75
Redbreast|12|12|40|@ireland|0|4|3||75
Jameson|Jameson||40|@ireland|0|1|1||30
Buffalo Trace|Bourbon||45|@america|0|3|3||30
Blanton's|Single Barrel||46.5|@america|0|4|4||75
Woodford Reserve|Bourbon||45.2|@america|0|4|3||40
Knob Creek|9|9|50|@america|0|5|4||40
Wild Turkey|101||50.5|@america|0|4|4||25
Four Roses|Single Barrel||50|@america|0|4|3||50
Bulleit|Bourbon||45|@america|0|3|3||32
Jack Daniel's|Old No. 7||40|@america|0|2|3||27
Hibiki|Harmony||43|@world|0|3|2||100
Nikka|From the Barrel||51.4|@world|1|4|3||80
SMWS|4.393 Fireworks on Orkney|15|62.3|Highland Park|||2||165
Macallan|Estate||43|Macallan|||4|broad clear 2b2c31 e3c77a 1a1a1a|410
Macallan|Edition No. 6||48.6|Macallan|||4|broad clear 4bb0d8 ffffff 1f3b4c|340
Macallan|Edition No. 5||48.5|Macallan|||4|broad clear 8c2f6b f6e3ee 5f1f48|250
Macallan|Edition No. 4||48.4|Macallan|||4|broad clear 3f7f3f eef0c8 1f4a2a|250
Macallan|Edition No. 3||48.3|Macallan|||4|broad clear f2b21a 4a2c0a 2a2a2a|250
Macallan|Quest||40|Macallan||3|2|broad clear efeae0 24406a 24406a|85
Crown Royal|XR||40|@world|0|3|4|dumpy clear 3a160c ecd9b0 e8ecec|130
Crown Royal|Crown Royal||40|@world|0|2|2|dumpy clear 2a1a78 e6d36a d8b25a|28
Crown Royal|Reserve||40|@world|0|3|3|dumpy clear f3efe4 4a3a24 c9a24a|50
Midleton|Very Rare 2019||40|@ireland|0|3|2||260
Midleton|Very Rare 2013||40|@ireland|0|3|3||600
Singleton|Glen Ord||40|Glen Ord|||2|round green 24507a f3efe2 1f3a3a|50
Caol Ila|25|25|43|Caol Ila||3|2|broad olive 2a2b30 efe0a8 2a2b30|400
Jameson|Distillery Edition||40|@ireland|0|3|3|round clear f1ecdc 1f1f1f c9a24a|75
Octomore|14.3|5|61.4|Bruichladdich|5|3|2|tall clear d98a2a ffffff 1a1a1c|300
Octomore|12.2|5|57.3|Bruichladdich|5|3|2||200
Glenfiddich|21 Gran Reserva|21|40|Glenfiddich||4|3|square clear dc4a14 f3e6c8 2a2a2a|230
Dalmore|18|18|43|Dalmore|||5|stout clear 23254a e6e2d6 b9bcc0|250
Glengoyne|White Oak||48|Glengoyne||2|1|round clear f6f6f4 1d1d1f 1d1d1f|50
Lagavulin|11 Sweet Peat|11|43|Lagavulin||3|2||75
Balvenie|12 The 1931 Collection|12|47.5|Balvenie|||3|stout clear f4f0e6 1f1f1f 1f1f1f|105
Glenfiddich|16 Aston Martin F1|16|43|Glenfiddich||3|3|square green 0f4f48 dfe62a 0f4f48|72
Balvenie|16 French Oak|16|47.6|Balvenie||3|2|stout clear f4f2ea 3d3a8a 1f1f1f|170
Glenlivet|25 XXV|25|43|Glenlivet||4|4|round clear e9e9eb 1d1d1f b98a4a|500
Scapa|16|16|48|Scapa||3|2|stout clear 3a748c 10222c 2a5a6a|125
Glenfiddich|14 Bourbon Barrel Reserve|14|43|Glenfiddich||3|2|square clear f4f3ee 1f2a5a 17323a|55
Glenfiddich|Vat 01 Perpetual Collection||40|Glenfiddich||3|2|square clear 7a2c10 f6d79a 3a1a10|45
Tullibardine|Artisan||40|Tullibardine|||2|round clear 3a3542 e0c684 1c1c1e|40
Singleton|Glendullan 12|12|40|Glendullan|||2|round green f3ead3 24502c 1f3a34|42
Glenmorangie|Lasanta 15|15|43|Glenmorangie||4|4|curvy clear 9c1226 ffffff 9c1226|65
Ardbeg|Dolce||47.8|Ardbeg||4|3|bulge green 15161a f2f2ee 15161a|110
Laphroaig|11 Oloroso Sherry Finish|11|48|Laphroaig||4|4||70
Berkshire|Bourbon||43|@america|0|3|3|round clear f7f5ef 1d1d2a 1a1a1a|45
Cathedral Ledge|Wheated Bourbon||50|@america|0|3|3|tall clear 1c1d22 f2f2f2 1c1d22|65
Jameson|Limited Edition Design||40|@ireland|0|1|1|round green 1c4fa8 ffffff b3202a|30
Crown Royal|Northern Harvest Rye||45|@world|0|3|3|dumpy clear f3efe4 4a3a24 c9a24a|32
`.trim().split('\n').map((l, i) => {
  const [maker, expr, age, abv, place, smoke, rich, color, look, usd] = l.split('|');
  const d = place[0] === '@' ? null : DISTILLERIES.find(d => d.name === place);
  return { i, maker, expr, age: +age || null, abv: +abv || null, dist: d ? d.name : null, region: d ? d.region : place.slice(1),
    smoke: smoke === '' ? (d ? d.smoke : 0) : +smoke, rich: rich === '' ? (d ? d.rich : 2) : +rich, color: color === '' ? 2 : +color,
    look: look || LOOKS[maker], usd: +usd || null };
});

// The flavor words, by family. A word that is in use may move to another family, but must not be renamed or dropped: bottles keep them as they are written here.
const FLAVORS = [
  ['smoke', 'Smoke and sea', ['Smoke', 'Bonfire', 'Bandages', 'Seaweed', 'Salt']],
  ['sweet', 'Sweet', ['Honey', 'Vanilla', 'Toffee', 'Chocolate', 'Maple syrup']],
  ['fruit', 'Fresh fruit', ['Apple', 'Pear', 'Orange', 'Lemon', 'Peach', 'Cherry', 'Banana', 'Coconut']],
  ['cake', 'Dried fruit and nuts', ['Raisin', 'Fig', 'Christmas cake', 'Walnut']],
  ['spice', 'Spice', ['Ginger', 'Cinnamon', 'Clove', 'Black pepper']],
  ['wood', 'Wood and leather', ['Oak', 'Leather', 'Tobacco', 'Coffee']],
  ['grain', 'Grain and flowers', ['Biscuit', 'Fresh bread', 'Hay', 'Heather']],
  ['odd', 'Odd ones', ['Wet dog', 'Old rope']],
], TAGS = FLAVORS.flatMap(f => f[2]); // 36 at most: a guest menu (menu.js) has one character for each
