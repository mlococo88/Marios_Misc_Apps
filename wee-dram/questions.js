// Wee Dram: every question that can be asked about a bottle, for the mystery bottle, the blind tasting and the mind reader in games.js.
// Answers come from the record of the bottle, from the distillery table, and from the three lists below. Nothing is guessed: what is not known is null.
'use strict';

/* ---------- what the record of a bottle does not hold ---------- */
// What is in it. A bottle from a distillery in the table is a single malt. By maker, or by maker|expression where one differs.
const KINDS = Object.fromEntries(Object.entries({
  malt: "Amrut,Penderyn,Yamazaki,Connemara,Bothan,Teeling|Single Malt", vatted: 'Bellevoye,Monkey Shoulder,Compass Box,Johnnie Walker|Green Label', grain: 'Glendalough|Double Barrel', pot: 'Green Spot,Redbreast',
  blend: "Johnnie Walker,The Sassenach,Dewar's,Chivas Regal,Famous Grouse,Jameson,Midleton,Kilbrin,Bushmills|Prohibition Recipe,Tullamore Dew,Crown Royal,Hibiki,Nikka|From the Barrel",
  bourbon: "1792,Berkshire,Black Eagle,Booker's,Cathedral Ledge,Elijah Craig,Maker's Mark,Buffalo Trace,Blanton's,Woodford Reserve|Bourbon,Knob Creek|9,Wild Turkey|101,Four Roses,Bulleit|Bourbon", rye: 'WhistlePig,First Call', wheat: 'Ryan & Wood|Wheat Whiskey', tennessee: "Gentleman Jack,Jack Daniel's", cognac: 'Remy Martin',
}).flatMap(([k, l]) => l.split(',').map(n => [n, k])));
const kindOf = b => b.dist ? 'malt' : KINDS[`${b.maker}|${b.expr}`] || KINDS[b.maker] || [['bourbon', /\bbourbon\b/i], ['rye', /\brye\b/i], ['malt', /\bsingle malt\b/i]].find(([, r]) => r.test(nameOf(b)))?.[0] || null;
const ABROAD = { Amrut: 'India', Penderyn: 'Wales', Bellevoye: 'France', 'Remy Martin': 'France', 'Crown Royal': 'Canada', Yamazaki: 'Japan', Hibiki: 'Japan', Nikka: 'Japan' };
// Casks it has been in besides used bourbon barrels: s sherry, p port, w wine (Madeira and Marsala too), r rum, n brand-new oak. After a slash: not certain.
// Gathered January 2027 from what the makers and shops say. Where they disagree or keep quiet, the bottle is not in the list.
const CASKS = Object.fromEntries(`
Ailsa Bay|Sweet Smoke 1.2:n;Ardbeg|8 For Discussion:s;Ardbeg|Dolce:w;Ardbeg|Ten:;Ardbeg|Uigeadail:s;Ardbeg|An Oa:sn;Ardnamurchan|AD:s;Auchentoshan|Blood Oak:w;Auchentoshan|Three Wood:s;Ballechin|10:s;Bellevoye|Triple Malt:n
Ben Nevis|MacDonald's Traditional:s;Bothan|Sherry Expression:s;Bruichladdich|Rock'ndaal 01.1:;Octomore|12.2:w;Octomore|14.3:w;Bunnahabhain|12:s;Bunnahabhain|18:s;Bushmills|Prohibition Recipe:;Connemara|Peated:;Cù Bòcan|Signature:sn
Dalmore|12:s;Dalmore|15:s;Dalmore|King Alexander III:spw;Deanston|12:;Edradour|10:s;Glen Moray|Chardonnay Cask Finish:w;Glen Moray|Elgin Classic:;Glen Moray|Port Cask Finish:p;Glencadam|The Re-Awakening:;Glendalough|Double Barrel:s
Glenfarclas|12:s;Glenfarclas|17:s;Glenfarclas|105:s;GlenDronach|12:s;GlenDronach|15 Revival:s;GlenDronach|18 Allardice:s;Aberlour|12:s;Aberlour|16:s;Aberlour|A'bunadh:s;Balvenie|DoubleWood 12:s;Balvenie|Caribbean Cask 14:r;Balvenie|PortWood 21:p
Glenfiddich|14 Bourbon Barrel Reserve:n;Glenfiddich|15 Solera:sn;Glenfiddich|18:s;Glenfiddich|21 Gran Reserva:r/s;Glenfiddich|Vat 01 Perpetual Collection:w;Glenlivet|15 French Oak:n;Glenlivet|18:s;Glenlivet|Nàdurra Peated Cask:;Glengoyne|Spirit of Time First Fill:s
Glenmorangie|Original:;Glenmorangie|Astar 2017:;Glenmorangie|Lasanta:s;Glenmorangie|Lasanta 15:s;Glenmorangie|Quinta Ruban:p;Glenmorangie|18:s;Glenturret|12 2022 Release:s;Green Spot|Pot Still:s;Redbreast|12:s;Jameson|Crested:s;Highland Park|12:s;Highland Park|18:s
Kilchoman|Loch Gorm:s;Kilchoman|Machir Bay:s;Kilchoman|Sanaig:s;Lagavulin|Distillers Edition:s;Lagavulin|Offerman Charred Oak:w;Laphroaig|10:;Laphroaig|Quarter Cask:;Laphroaig|11 Oloroso Sherry Finish:s;Laphroaig|Cairdeas Cask Favourites:s;Laphroaig|Four Oak:n/s;Laphroaig|Lore:s;Laphroaig|Select:sn
Ledaig|10:;Macallan|12 Sherry Oak:s;Macallan|12 Double Cask:s;Macallan|18 Sherry Oak:s;Macallan|Edition No. 3:s;Macallan|Edition No. 4:s;Macallan|Quest:s;Midleton|Very Rare 2013:;Midleton|Very Rare 2015:;Midleton|Very Rare 2019:;Jameson|Jameson:s;Jameson|Limited Edition Design:s;Old Pulteney|12:;Penderyn|Legend:w;Scapa|16:;Scapa|Skiren:
Talisker|Distillers Edition:s;Talisker|Port Ruighe:p;Talisker|Skye:;Teeling|Single Malt:spw;Torabhaig|Legacy Series 2017:;Tullibardine|Artisan:;anCnoc|12:s
`.trim().split(/[;\n]/).map(l => l.split(':')));
const inCask = (b, c) => { const l = CASKS[`${b.maker}|${b.expr}`]; if (l == null) return ['bourbon', 'rye', 'wheat', 'tennessee'].includes(kindOf(b)) ? c === 'n' || (b.maker === 'WhistlePig' ? null : false) : null; const [yes, maybe = ''] = l.split('/'); return yes.includes(c) || (maybe.includes(c) ? null : false); }; // bourbon, rye and wheat whiskey go into new oak by law
// Each is true of one maker, distillery or bottle only. The question must not give the name away.
const STORIES = Object.entries({
  'd:Ardbeg': 'Have vials of its whisky been to the International Space Station?', 'd:Lagavulin': 'Is its distillery Ron Swanson’s favorite?', 'd:Laphroaig': 'Will its distillery lease you one square foot of land, for life?', 'd:Glenturret': 'Did its distillery cat catch 28,899 mice?',
  'd:Glenmorangie': 'Was it made in the tallest stills in Scotland?', 'd:Glenfiddich': 'Does its name mean valley of the deer?', 'd:Caol Ila': 'Is its distillery named after the Sound of Islay?', 'd:Auchentoshan': 'Is it the Lowlander that is distilled three times?', 'd:Old Pulteney': 'Did its home town go dry for more than twenty years?',
  'd:Talisker': 'Did Robert Louis Stevenson put it among the kings of drinks?', 'd:Highland Park': 'Is it smoked with heather peat, from an island without trees?', 'd:Macallan': 'Has a bottle from there sold for more than two million pounds?', 'd:anCnoc': 'Was it renamed so nobody would mix it up with Knockando?', 'd:Glengoyne': 'Is it distilled in the Highlands, while its casks sleep in the Lowlands?',
  'd:Ben Nevis': 'Is it made at the foot of the highest mountain in Britain?', 'd:Kilchoman': 'Is it a farm distillery, the first new one on Islay in 124 years?', 'd:Balvenie': 'Does its distillery still turn barley by hand on a malting floor?', 'd:Bowmore': 'Is one of its old warehouses the town swimming pool?', 'd:Dalwhinnie': 'Is its name Gaelic for meeting place?', 'd:Oban': 'Did a town grow up around its distillery?',
  'm:Johnnie Walker': 'Is there a man out for a walk on the label?', "m:Maker's Mark": 'Is the top dipped in red wax?', 'm:Crown Royal': 'Does it come in a bag with a drawstring?', 'm:WhistlePig': 'Is there a pig in its name?', 'm:SMWS': 'Is it a club bottling, with a code for a name?', 'm:1792': 'Is it named after the year Kentucky became a state?', 'm:The Sassenach': 'Does it belong to the star of Outlander?',
  'm:Element': 'Does it come in a chemist’s flask?', 'm:Tullamore Dew|Crock': 'Is the bottle made of stoneware?', 'm:Jameson|Cold Brew': 'Has it got coffee in it?', 'm:Bushmills|Prohibition Recipe': 'Do the Peaky Blinders have something to do with it?', 'e:Offerman': 'Is there a comedian’s name on the label?', 'e:Peter Arkle': 'Did an illustrator put his name to it?', 'e:Princes Street': 'Is it named after a street in Edinburgh?',
}).map(([k, q]) => { const [t, n] = [k[0], k.slice(2)]; return [q, t === 'd' ? b => b.dist === n && !BOTTLERS.includes(b.maker) : t === 'e' ? b => b.expr.includes(n) : b => b.maker === n || `${b.maker}|${b.expr}` === n]; });
const BOTTLERS = ['SMWS', 'Signatory', 'Old Particular'];

/* ---------- what color something is called ---------- */
function hueOf(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  if (l > 205 || (l > 180 && d < 50)) return 'white or cream'; if (hi < 64 && d < 41) return 'black'; if (d < 24) return l < 90 ? 'black' : 'gray or silver';
  const h = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return h < 14 || h > 335 ? 'red' : h < 33 && l < 110 ? 'brown' : h < 62 ? 'gold, yellow or orange' : h < 168 ? 'green' : h < 252 ? 'blue' : 'purple';
}
// Labels that are not one plain color, looked at one by one. Empty: too mixed to say.
const MIXED = 'several colors at once', BARE = 'printed on the bottle itself', SEEN = {
  'Auchentoshan|Blood Oak': MIXED, 'Lagavulin|Offerman Charred Oak': MIXED, "Bruichladdich|Rock'ndaal 01.1": MIXED, 'Torabhaig|Legacy Series 2017': MIXED, 'Elijah Craig|Small Batch': BARE, '1792|Full Proof': BARE, 'Cù Bòcan|Signature': BARE, 'Crown Royal|XR': BARE, 'Element|Whisky': BARE, 'Tullamore Dew|Crock': BARE,
  'Bothan|Sherry Expression': 'red', 'anCnoc|Blas': 'white or cream', 'Black Eagle|Bourbon': '', 'Midleton|Very Rare 2019': '', 'WhistlePig|The Boss Hog XI': '', 'First Call|Rye': '', 'Jameson|Distillery Edition': '', 'Jameson|Cold Brew': '', "Booker's|Boston Batch 2020-02": '', 'Glenmorangie|Astar 2017': '', 'SMWS|4.393 Fireworks on Orkney': '', 'Lagavulin|Distillers Edition': '' };
const SHAPE_WORDS = { round: ['a plain round one'], broad: ['broad in the shoulders'],  square: ['square'], dumpy: ['short and wide'], stout: ['short and wide'], bulge: ['swollen in the neck'], pulteney: ['swollen in the neck'], tall: ['tall and narrow'], curvy: ['curved like an hourglass'], flask: ['flat, like a flask'] };

/* ---------- the questions ----------
   f gives true, false, or null when the record does not say. ease: how easily a person can answer it, for the mind reader, who only asks those.
   stem: a question with a gap; its answers stand together as buttons. find: other words somebody may type to find it. */
const GROUPS = { where: 'Where', kind: 'Kind', cask: 'Casks', smoke: 'Smoke', glass: 'In the glass', age: 'Age', label: 'Strength', price: 'Price', name: 'Name', looks: 'Looks', story: 'History', shelf: 'Yours' };
function questions() {
  const list = shelf(), lot = oneOfEach(list), by = (l, k) => l.reduce((m, b) => m.set(k(b), (m.get(k(b)) || 0) + 1), new Map()), same = by(list, nameOf), makers = by(lot, b => b.maker), out = [];
  const has = (v, f) => v == null ? null : f(v), first = b => plainText(b.maker)[0], glass = b => lookOf(b).glass, abroad = b => ['ireland', 'america', 'world'].includes(b.region), year = b => has(distOf(b), d => d.year), lat = b => distOf(b)?.lat ?? (abroad(b) ? 45 : null), sum_ = b => b.pours.length;
  const ask1 = (g, q, f, ease = 0, find = '') => out.push({ g, q, f, ease, find }), askAll = (g, stem, rows, find = '') => rows.forEach(([opt, f, ease = 0, more = '']) => out.push({ g, stem, opt: String(opt), q: stem.replace('…', opt), f, ease, find: `${find} ${more}` }));
  const range = (v, ns, say) => ns.map(n => [say(n), b => has(v(b), x => x >= n)]), used = (f, l = lot) => [...new Set(l.map(f).filter(v => v != null && v !== ''))], sorted = l => l.sort((a, b) => a > b ? 1 : -1);

  ask1('where', 'Is it Scotch?', b => !abroad(b), 1, 'scotland scottish');
  askAll('where', 'Is it from …?', [...Object.entries({ islay: 'Islay', speyside: 'Speyside', highland: 'the Highlands', island: 'one of the other islands', campbeltown: 'Campbeltown', lowland: 'the Lowlands', ireland: 'Ireland', america: 'America', world: 'further afield' }).map(([r, t]) => [t, b => b.region === r, 1, { ireland: 'irish', america: 'american usa states', world: 'foreign abroad' }[r]]), ...used(b => ABROAD[b.maker]).sort().map(c => [c, b => b.region === 'world' ? has(ABROAD[b.maker], v => v === c) : false])], 'region country');
  askAll('where', 'Is it made …?', [['on a Scottish island, Islay or another', b => b.region === 'blend' ? null : ['islay', 'island'].includes(b.region)], ['farther north than Inverness', b => has(lat(b), v => v > 57.478)], ['farther south than Glasgow', b => has(lat(b), v => v < 55.86)]], 'map distillery sea coast');

  askAll('kind', 'Is it …?', [['a single malt', 'malt'], ['a blend of malt and grain', 'blend'], ['a blend of malts only', 'vatted'], ['a single grain', 'grain'], ['a pot still whiskey', 'pot'], ['a bourbon', 'bourbon'], ['a rye', 'rye'], ['a wheat whiskey', 'wheat'], ['a Tennessee whiskey', 'tennessee']].map(([t, k]) => [t, b => has(kindOf(b), v => v === k)]), 'type blended');
  ask1('kind', 'Is it a Scotch blend?', b => b.region === 'blend', 1); ask1('kind', 'Was it bottled by somebody other than the distillery?', b => BOTTLERS.includes(b.maker), 0, 'independent bottler');

  askAll('cask', 'Has it been in …?', [['a sherry cask', 's', 'oloroso px'], ['a port cask', 'p'], ['a wine cask', 'w', 'madeira marsala red white sauternes'], ['a rum cask', 'r'], ['brand-new oak', 'n', 'virgin charred']].map(([t, c, more]) => [t, b => inCask(b, c), 0, more]), 'barrel wood finish matured aged');
  ask1('cask', 'Does its name mention a cask, a barrel or oak?', b => /cask|barrel|\boak|wood/i.test(nameOf(b)), 0, 'wood');

  ask1('smoke', 'Is there any smoke in it?', b => b.smoke >= 1, .85, 'smoky peat peated'); ask1('smoke', 'Is it properly smoky?', b => b.smoke >= 3, .9, 'peat peated'); ask1('smoke', 'Is it one of the smokiest you own?', b => b.smoke >= 5, .7, 'peat peated');
  askAll('smoke', 'How much smoke: is it …?', ['none at all', 'a wisp', 'a little', 'a fair amount', 'thick', 'as thick as it gets'].map((t, i) => [t, b => b.smoke === i]), 'smoky peat peated');

  ask1('glass', 'Is it pale?', b => b.color <= 1, .6, 'color light'); ask1('glass', 'Is it dark, copper or deeper?', b => b.color >= 4, .6, 'color');
  askAll('glass', 'Is the whisky …?', ['pale as straw', 'light gold', 'gold', 'amber', 'copper', 'as dark as an old table'].map((t, i) => [t, b => b.color === i]), 'color');
  ask1('glass', 'Is it on the light side to drink?', b => b.rich <= 2, .65, 'taste body thin'); ask1('glass', 'Is it a rich one?', b => b.rich >= 4, .65, 'taste body heavy sweet');
  askAll('glass', 'Did you once taste … in it?', TAGS.filter(t => lot.some(b => b.tags.includes(t))).map(t => [t.toLowerCase(), b => b.tags.includes(t)]), 'flavor notes');

  ask1('age', 'Does the label give an age?', b => b.age != null, .85, 'years old');
  askAll('age', 'Does the label say … or more?', [8, 10, 12, 14, 15, 16, 18, 21, 25, 30].map(n => [`${n} years`, b => (b.age || 0) >= n, n === 12 ? .8 : 0]), 'age old older than');
  askAll('age', 'Does the label say exactly …?', sorted(used(b => b.age)).map(n => [`${n} years`, b => b.age === n]), 'age old');

  askAll('label', 'Is it … or stronger?', [43, 45, 46, 48, 50, 52, 55, 60].map(n => [`${n}%`, b => has(b.abv, v => v >= n), n === 50 ? .75 : 0, `${n * 2}`]), 'proof strength abv alcohol strong');
  ask1('label', 'Is it stronger than 43%?', b => has(b.abv, v => v > 43), .7, 'proof abv alcohol 86'); askAll('label', 'Is it exactly …?', [40, 43, 46].map(n => [`${n}%`, b => has(b.abv, v => v === n), 0, `${n * 2}`]), 'proof strength abv alcohol'); ask1('label', 'Is it weaker than whisky is allowed to be, under 40%?', b => has(b.abv, v => v < 40), 0, 'proof strength abv alcohol 80');
  askAll('label', 'Is it a … bottle?', [['700 ml', b => b.size === 700, 0, 'european 70'], ['750 ml', b => b.size === 750, 0, 'american 75'], ['bigger than usual', b => b.size > 760, 0, 'liter large'], ['smaller than usual', b => b.size < 690, 0, 'half little mini']], 'size ml');

  askAll('price', 'Is it worth … or more?', [[30], [40], [50], [60, .55], [75], [100, .65], [125], [150], [200], [300], [500], [1000]].map(([n, e]) => [`$${n}`, b => has(worth(b), v => v >= n), e]), 'price cost dollars expensive dear cheap money');
  askAll('price', 'Is it one of the … you own?', [['five dearest', 1, 5], ['ten dearest', 1, 10], ['ten cheapest', -1, 10]].map(([t, way, n]) => { const l = lot.filter(worth).sort((a, b) => way * (worth(b) - worth(a))), edge = l[n - 1] && worth(l[n - 1]); return [t, b => edge == null ? null : has(worth(b), v => way * v >= way * edge)]; }), 'price cost expensive cheap most least money');

  askAll('name', 'Does its name start with A to …?', ['C', 'G', 'L', 'P', 'S'].map(l => [l, b => first(b) >= 'a' && first(b) <= l.toLowerCase(), 'CGL'.includes(l) ? .8 : 0]), 'letter alphabet first');
  askAll('name', 'Does its name start with …?', sorted(used(first)).map(c => [/\d/.test(c) ? 'a number' : c.toUpperCase(), b => first(b) === c]), 'letter first');
  askAll('name', 'Does its name have … in it?', [['a number', /\d/], ['Glen', /glen/i], ['Mac', /mac/i], ['an apostrophe', /['’]/], ['the word edition', /edition/i], ['the word single', /single/i], ['a dot or a hyphen', /[.-]/], ['an accent', /[^\u0000-\u007f’]/], ['a Z, X or J', /[zxj]/i], ['a double O', /oo/i]].map(([t, r]) => [t, b => r.test(nameOf(b))]), 'letter word');
  askAll('name', 'Is its name …?', [['one or two words', n => n.split(' ').length <= 2], ['four words or more', n => n.split(' ').length >= 4], ['longer than 15 letters', n => n.replace(/[^\p{L}]/gu, '').length > 15], ['longer than 20 letters', n => n.replace(/[^\p{L}]/gu, '').length > 20]].map(([t, f]) => [t, b => f(nameOf(b))]), 'long short words letters');
  ask1('name', 'Do you own others by the same maker?', b => makers.get(b.maker) > 1, .85, 'brand');
  askAll('name', 'Is it one of your … bottles?', sorted([...makers].filter(([, n]) => n > 1).map(([m]) => m)).map(m => [m, b => plainText(nameOf(b)).includes(plainText(m))]), 'maker brand');

  const tone = (b, k) => { const s = k === 'bg' ? b.mylab ? '' : SEEN[`${b.maker}|${b.expr}`] : undefined; return s === undefined ? hueOf(lookOf(b)[k]) : s || null; }, TONES = [MIXED, BARE, 'white or cream', 'black', 'gray or silver', 'red', 'brown', 'gold, yellow or orange', 'green', 'blue', 'purple'], known = k => TONES.filter(t => lot.some(b => tone(b, k) === t));
  askAll('looks', 'Is the label …?', known('bg').map(t => [t === MIXED || t === BARE ? t : `mostly ${t}`, b => has(tone(b, 'bg'), v => v === t)]), 'color'); askAll('looks', 'Is the cap …?', known('cap').map(t => [t, b => tone(b, 'cap') === t]), 'color top cork stopper');
  ask1('looks', 'Is it in clear glass?', b => glass(b) === 'clear', .85, 'see through color'); ask1('looks', 'Is it in green glass?', b => ['green', 'olive'].includes(glass(b)), .85, 'color'); askAll('looks', 'Is the glass …?', [['brown', 'brown'], ['black', 'black'], ['turquoise', 'aqua']].map(([t, k]) => [t, b => glass(b) === k]), 'color dark');
  askAll('looks', 'Is the bottle …?', [...new Set(Object.values(SHAPE_WORDS).flat())].map(t => [t, b => !!SHAPE_WORDS[lookOf(b).shape]?.includes(t)]), 'shape');

  askAll('story', 'Was its distillery there before …?', [1800, 1820, 1830, 1850, 1880, 1900].map(y => [y, b => has(year(b), v => v < y)]), 'old founded started oldest history built'); askAll('story', 'Was its distillery started after …?', [1950, 2000, 2010].map(y => [y, b => has(year(b), v => v > y)]), 'new founded young history modern built');
  STORIES.forEach(([q, f]) => ask1('story', q, f));

  ask1('shelf', 'Is it awake, so already open?', b => !!b.opened, .95, 'opened unopened sealed asleep sleeping'); ask1('shelf', 'Is it still in its box?', b => !!b.boxed, .9, 'boxed tube'); ask1('shelf', 'Do you own more than one of it?', b => same.get(nameOf(b)) > 1, .85, 'two three double spare');
  askAll('shelf', 'Did you give it … or more?', [[3], [4, .6], [5]].map(([n, e]) => [n === 5 ? 'five coos' : n === 4 ? 'four coos' : 'three coos', b => b.coos >= n, e]), 'rating rate rated score favorite stars'); ask1('shelf', 'Have you written anything about it?', b => !!(b.notes || b.tags.length), 0, 'notes'); ask1('shelf', 'Have you taken its picture?', b => !!b.photo, 0, 'photo');
  ask1('shelf', 'Have you logged a dram of it?', b => sum_(b) > 0, 0, 'drank poured pour'); ask1('shelf', 'Have you had five drams of it or more?', b => sum_(b) >= 5, 0, 'drank poured pour'); ask1('shelf', 'Have you had some in the last month?', b => b.pours.some(p => Date.now() - p.t < 2.7e9), 0, 'drank poured recent lately'); ask1('shelf', 'Have you shared it with somebody?', b => b.pours.some(p => p.w), 0, 'friend'); ask1('shelf', 'Are you saving it for something?', b => !!b.saving, 0, 'special occasion');
  out.forEach((q, i) => { const f = q.f, seen = new Map(); q.i = i; q.f = b => { if (!seen.has(b)) seen.set(b, f(b)); return seen.get(b); }; }); // asked of every bottle again and again: worked out once
  return out;
}

/* ---------- finding one by typing ---------- */
const IDLE = new Set('a an and i any when much many are as at be been did do does have has in is it its me my of on one or than that the there this to was were what which with you your whisky whiskey bottle'.split(' '));
const wordsOf = s => plainText(s).split(/[^a-z0-9]+/).filter(w => w && !IDLE.has(w)).map(w => w.length > 3 ? w.replace(/s$/, '') : w);
function findQuestions(list, typed) { // all that hold every word, and if there are none, the nearest
  const want = wordsOf(typed); if (!want.length) return { hits: [], near: false };
  const scored = list.map(q => { q.words ??= wordsOf(`${q.q} ${q.find} ${GROUPS[q.g]}`); return { q, n: want.filter(w => q.words.some(x => x.startsWith(w) || (x.length > 3 && w.startsWith(x)))).length, whole: want.filter(w => q.words.includes(w)).length }; }).sort((a, b) => b.whole - a.whole), most = Math.max(0, ...scored.map(x => x.n));
  return { hits: most ? scored.filter(x => x.n === most).map(x => x.q) : [], near: most < want.length };
}
