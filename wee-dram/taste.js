// Wee Dram: the flavor words on a bottle's page, and what the app makes of them: #taste, what he likes, what to open next and what to buy.
'use strict';

/* ---------- the words ----------
   FLAVORS (data.js) holds them by family; b.tags keeps the ones he tapped. */
const FAMILY = new Map(FLAVORS.flatMap(([k, , words]) => words.map(w => [w, k])));
// Words often found in a bottle like this one, most likely first. They only decide which buttons come first: nothing is ticked for him.
function likely(b) {
  const k = kindOf(b), sea = ['islay', 'island'].includes(b.region), out = [];
  if (b.smoke >= 3) out.push('Smoke', ...(sea ? ['Salt', 'Seaweed'] : ['Bonfire']), ...(b.smoke >= 4 && b.region === 'islay' ? ['Bandages'] : []), 'Black pepper'); else if (b.smoke) out.push('Smoke');
  if (inCask(b, 's')) out.push('Raisin', 'Christmas cake', 'Orange', 'Walnut'); if (inCask(b, 'p')) out.push('Cherry', 'Chocolate'); if (inCask(b, 'w')) out.push('Cherry', 'Peach'); if (inCask(b, 'r')) out.push('Banana', 'Coconut');
  if (k === 'rye') out.push('Clove', 'Ginger', 'Black pepper'); if (inCask(b, 'n')) out.push('Vanilla', 'Toffee', 'Oak', 'Cinnamon');
  out.push(...(b.rich <= 2 ? ['Honey', 'Apple', 'Pear', 'Lemon', 'Heather', 'Biscuit'] : ['Honey', 'Toffee', 'Vanilla', 'Orange', 'Ginger', 'Chocolate']), 'Vanilla', 'Oak', 'Orange');
  return [...new Set(out)];
}
const chip = (w, on) => `<label><input type="checkbox" value="${esc(w)}"${on ? ' checked' : ''}><span>${esc(w)}</span></label>`;
// On the bottle's page, right below the pour. The words he has already tapped stand first, then the likely ones; the whole list is one tap away.
function tastePart(b) {
  const el = $('#words'), is = stateOf(b), asleep = is === 'asleep'; if (!el || el.dataset.s === is) return; el.dataset.s = is;
  const guess = asleep && known().length >= ENOUGH ? predict(b) : null, first = [...new Set([...b.tags, ...likely(b)])].slice(0, Math.max(9, b.tags.length)), say = () => b.tags.length ? `${plural(b.tags.length, 'word')} on this one. <a href="#taste">See what you like</a>` : 'Tap what you find. The likely ones come first, and there are no wrong answers.';
  const words = `<div class="tags">${first.map(w => chip(w, b.tags.includes(w))).join('')}</div>`, every = `<details class="words"><summary>All ${TAGS.length} words</summary>${FLAVORS.map(([, n, l]) => `<h3>${n}</h3><div class="tags" role="group" aria-label="${n}">${l.map(w => chip(w, b.tags.includes(w))).join('')}</div>`).join('')}</details>`;
  el.innerHTML = `${guess ? `<h2>Will you like it?</h2><p class="guess8"><b>${guess.word}</b> ${guess.why}</p>` : ''}<h2${guess ? ' class="next8"' : ''}>${asleep ? 'Tasted it before?' : 'What do you taste?'}</h2><p class="hint" role="status">${say()}</p>${words}${every}`;
  const boxes = $$('.tags input', el); boxes.forEach(i => i.onchange = () => { b.tags = TAGS.filter(t => t === i.value ? i.checked : b.tags.includes(t)); boxes.forEach(x => { if (x.value === i.value) x.checked = i.checked; }); touch(b); play('tick'); $('.hint', el).innerHTML = say(); });
}

/* ---------- how much he likes a bottle: from his coos, and from the battles (battle.js) ----------
   -1 not at all, 1 very much. Bottles of the same name count as one. */
const ENOUGH = 5; // bottles with an opinion before the app dares to have one itself
function known() {
  const by = new Map(), won = new Map(ranking().map(r => [r.name, r])); for (const b of all()) { const n = nameOf(b); by.set(n, [...(by.get(n) || []), b]); }
  return [...by].map(([name, l]) => { const rated = l.filter(b => b.coos), r = won.get(name), parts = []; if (rated.length) parts.push([rated.reduce((s, b) => s + [0, -1, -.5, .1, .6, 1][b.coos], 0) / rated.length, 2]); if (r) parts.push([((r.w + 1) / (r.w + r.l + 2)) * 2 - 1, Math.min(4, r.w + r.l) * .4]);
    const t = parts.reduce((s, p) => s + p[1], 0); return t ? { name, b: l.find(b => !b.finished) || l[0], coos: Math.max(0, ...rated.map(b => b.coos)), r, like: parts.reduce((s, p) => s + p[0] * p[1], 0) / t, weight: Math.min(1, t / 1.6) } : null; }).filter(Boolean);
}
const CASKWORDS = { s: 'sherry casks', p: 'port casks', w: 'wine casks', r: 'rum casks', n: 'new oak' };
const bell = (d, w) => Math.exp(-((d / w) ** 2) / 2), shared = (a, b) => Object.keys(CASKWORDS).find(c => inCask(a, c) && inCask(b, c));
const alike = (a, b) => bell(a.smoke - b.smoke, 1.2) * bell(a.rich - b.rich, 1.4) * (kindOf(a) === kindOf(b) ? 1 : .45) * (a.region === b.region ? 1.3 : 1) * (a.maker === b.maker ? 1.5 : 1) * (shared(a, b) ? 1.3 : 1);
// What he would think of a bottle, judged by the ones most like it that he has an opinion on
function predict(x, K = known()) {
  const l = K.filter(k => k.name !== nameOf(x)).map(k => ({ ...k, near: alike(x, k.b) * k.weight })), t = l.reduce((s, k) => s + k.near, 0), score = l.reduce((s, k) => s + k.near * k.like, 0) / (t + .6), top = l.sort((a, b) => Math.abs(b.near * b.like) - Math.abs(a.near * a.like)), by = top.find(k => score >= 0 ? k.like > 0 : k.like < 0);
  const word = t < .5 || !by ? 'Hard to say.' : score > .34 ? 'Very likely.' : score > .12 ? 'Probably.' : score > -.1 ? 'It could go either way.' : 'Maybe not.';
  return { score: t < .5 ? 0 : score, word, why: t < .5 || !by ? 'You have not rated anything much like it yet.' : because(x, by) };
}
function because(x, k) {
  const b = k.b, c = shared(x, b), same = [x.maker === b.maker && 'the same maker', x.smoke >= 3 && b.smoke >= 3 && 'smoke in both', c && `${CASKWORDS[c]} for both`, x.maker !== b.maker && x.region === b.region && !['world', 'blend'].includes(x.region) && `both from ${REGIONS[x.region].name}`, x.rich >= 4 && b.rich >= 4 && 'both rich', x.smoke === 0 && b.smoke === 0 && 'no smoke in either', x.rich <= 2 && b.rich <= 2 && 'both light'].filter(Boolean).slice(0, 2);
  const own = k.coos ? `you gave ${plural(k.coos, 'coo')}` : k.like > 0 ? 'does well in your battles' : 'does badly in your battles';
  return `It is close to ${esc(k.name)}, which ${own}${same.length ? `: ${same.join(', and ')}` : ''}.`;
}

/* ---------- the page ---------- */
// Traits that at least two of his rated bottles share, against how he likes the rest
function traits() {
  const l = known(), mean = l.reduce((s, k) => s + k.like, 0) / Math.max(1, l.length), T = [['Smoke', b => b.smoke >= 3], ['No smoke at all', b => b.smoke === 0], ['Rich ones', b => b.rich >= 4], ['Light ones', b => b.rich <= 1 || b.rich === 2 && b.smoke <= 1], ...Object.entries(CASKWORDS).map(([c, n]) => [n[0].toUpperCase() + n.slice(1), b => inCask(b, c)]), ...Object.keys(REGIONS).filter(r => !['world', 'blend'].includes(r)).map(r => [REGIONS[r].name, b => b.region === r]), ['Bourbon', b => kindOf(b) === 'bourbon'], ['Blends', b => ['blend', 'vatted'].includes(kindOf(b))], ['Cask strength', b => b.abv >= 55], ['Eighteen years and up', b => b.age >= 18]];
  return T.map(([n, f]) => { const has = l.filter(k => f(k.b)); return { n, has, up: has.length < 2 || has.length === l.length ? 0 : (has.reduce((s, k) => s + k.like, 0) / has.length - mean) * has.length / (has.length + 1) }; }).filter(t => Math.abs(t.up) > .09).sort((a, b) => b.up - a.up);
}
let spend = 0; // the most he would pay, 0: any price
const BUDGETS = [[0, 'Any price'], [60, 'Up to $60'], [120, 'Up to $120']];
function tastePage() {
  const l = known(), ready = l.length >= ENOUGH, T = ready ? traits() : [], up = T.filter(t => t.up > 0).slice(0, 4), down = T.filter(t => t.up < 0).slice(-3).reverse(), noted_ = oneOfEach(all()).filter(b => b.tags.length);
  const fam = FLAVORS.map(([k, n, words]) => ({ n, words: words.map(w => ({ w, l: noted_.filter(b => b.tags.includes(w)) })).filter(x => x.l.length).sort((a, b) => b.l.length - a.l.length) })).map(f => ({ ...f, sum: f.words.reduce((s, x) => s + x.l.length, 0) })).filter(f => f.sum).sort((a, b) => b.sum - a.sum);
  const own = new Set(shelf().map(nameOf)), been = new Set(finished().map(nameOf)), hoped = new Set(wishes().map(nameOf)), best_ = list => list.map(b => ({ b, p: predict(b, l) })).filter(x => x.p.score > .05).sort((a, b) => b.p.score - a.p.score);
  const next = ready ? best_(oneOfEach(shelf()).filter(b => sealed(b) && !b.saving)).slice(0, 3) : [], sayTraits = l => `<ul class="likes">${l.map(t => `<li><b>${t.n}</b><span>${plural(t.has.length, 'bottle')}</span></li>`).join('')}</ul>`;
  const item = ({ b, p }, more, pic = mini(b)) => `<li>${pic}<div><b>${esc(nameOf(b))}</b><p><strong>${p.word}</strong> ${p.why}</p>${more}</div></li>`;
  view.innerHTML = `<div class="page pad"><h1>Your taste</h1><p class="sub">${ready ? `Worked out from the ${l.length} bottles you have rated or sent into battle. The more you do, the better it gets.` : `The app needs an opinion on ${ENOUGH} bottles before it can tell what you like. You have given ${l.length || 'none'} so far.`}</p>
  ${ready ? '' : '<section class="sec"><h2>Two ways to start</h2><p>Play a Battle of the Bottles, which takes a minute or two. Or open the page of a bottle you know and give it some coos.</p><div class="row-btns" style="margin-top:14px"><a class="go" href="#play/battle">Battle of the Bottles</a><a class="alt" href="#shelf">Go to the shelf</a></div></section>'}
  ${ready ? `<section class="sec"><h2>What you go for</h2>${up.length ? sayTraits(up) : '<p>Nothing stands out yet. You like a bit of everything.</p>'}${down.length ? `<h3>Less your thing</h3>${sayTraits(down)}` : ''}</section>` : ''}
  ${ready ? `<section class="sec"><h2>Open next</h2>${next.length ? `<p>Sleeping on your shelf, and much like the ones you rate highly.</p><ul class="tips">${next.map(x => item(x, `<a href="#b/${x.b.id}">Go to the bottle</a>`)).join('')}</ul>` : '<p>None of your sleeping bottles is much like the ones you rate highly. Bottles you are saving are left out.</p>'}</section>
  <section class="sec"><h2>Buy next</h2><p>Bottles you do not have. Prices are the usual ones in US shops, a rough guide.</p><fieldset class="wx looks three"><legend class="hid">Price</legend>${BUDGETS.map(([v, n]) => `<label><input type="radio" name="spend" value="${v}"${v === spend ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><ul class="tips" id="buy" aria-live="polite"></ul></section>` : ''}
  <section class="sec"><h2>The words you use</h2>${fam.length ? `<p>From ${plural(noted_.length, 'bottle')} with flavor notes. Tap a family to see its words.</p><div class="bars">${fam.map(f => `<details name="words"><summary><span>${f.n}</span><b>${f.sum}</b><i style="width:${(f.sum / fam[0].sum * 100).toFixed(1)}%"></i></summary><ul class="log">${f.words.map(x => `<li><span><b>${x.w}</b>: ${x.l.slice(0, 4).map(b => `<a href="#b/${b.id}">${esc(nameOf(b))}</a>`).join(', ')}${x.l.length > 4 ? ` and ${x.l.length - 4} more` : ''}</span><span>${x.l.length}</span></li>`).join('')}</ul></details>`).join('')}</div>` : '<p>None yet. Pour a dram, and tap the words you find on the bottle’s page.</p>'}</section>
  <p style="margin-top:34px"><a class="alt" href="#ledger">Back to the ledger</a></p></div>`;
  $$('.bars').forEach(x => entrance(x));
  const buy = () => { const l = best_(CATALOG.map((c, i) => ({ ...fromCatalog(c), id: 'c' + i, usd: c.usd })).filter(b => !own.has(nameOf(b)) && b.usd && (!spend || b.usd <= spend))).slice(0, 5);
    $('#buy').innerHTML = l.length ? l.map(x => item(x, `<p class="usd8">About ${money(x.b.usd)}${been.has(nameOf(x.b)) ? '. You have finished one before' : ''}</p>${hoped.has(nameOf(x.b)) ? '<p class="own">On your wish list</p>' : `<button class="alt" data-wish="${x.b.id.slice(1)}">Put it on the wish list</button>`}`)).join('') : '<li><p>Nothing that fits at this price. Try a higher one.</p></li>';
    $$('[data-wish]').forEach(x => x.onclick = () => { const n = fromCatalog(CATALOG[+x.dataset.wish]); n.wish = true; touch(n); hoped.add(nameOf(n)); x.outerHTML = '<p class="own">On your wish list</p>'; toast(`${n.maker} is on the wish list.`); }); };
  if (ready) { buy(); $$('[name=spend]').forEach(x => x.onchange = () => { spend = +x.value; buy(); }); }
}
