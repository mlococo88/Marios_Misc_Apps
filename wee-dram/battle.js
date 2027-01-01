// Wee Dram: Battle of the Bottles. Two bottles at a time, he taps the one he would rather drink, until one is left. All battles together give a ranking of the shelf.
'use strict';
/* S.battles: the finished ones, kept in step between devices like the tasting nights. { id, at, t, champ, bouts: [[winner, loser, 1 if a coin decided], ...] }, all by the id of the bottle.
   S.ring: the one going on, on this device only. { field: [ids in the order of the draw], bouts } */
const cleanId = v => str(v, 40).replace(/[^\w-]/g, ''), cleanBouts = l => (Array.isArray(l) ? l : []).slice(0, 400).filter(x => Array.isArray(x) && cleanId(x[0]) && cleanId(x[1])).map(([w, l, c]) => [cleanId(w), cleanId(l), ...(c ? [1] : [])]);
const cleanBattle = x => ({ id: cleanId(x.id) || uid(), at: num(x.at, 0, 9e15, 0), t: num(x.t, 0, 9e15, 0), champ: cleanId(x.champ), bouts: cleanBouts(x.bouts) });
const cleanRing = r => { const field = (Array.isArray(r?.field) ? r.field : []).slice(0, 400).map(cleanId).filter(Boolean); return field.length > 1 && new Set(field).size === field.length ? { field, bouts: cleanBouts(r.bouts) } : null; };

/* Where a battle stands, worked out from the draw and the choices so far. If the number is not 8, 16, 32 and so on, a first round brings it down to that. */
function standing({ field, bouts }) {
  const big = 2 ** Math.floor(Math.log2(field.length)), extra = field.length - big, rounds = []; let i = 0;
  const round_ = (name, list) => { const r = { name, of: list.length / 2, pairs: [] }, on = []; rounds.push(r); for (let j = 0; j < list.length; j += 2) { if (i >= bouts.length) return { name, of: r.of, at: j / 2 + 1, pair: [list[j], list[j + 1]] }; r.pairs.push(bouts[i]); on.push(bouts[i++][0]); } return on; };
  let left = field; if (extra) { const on = round_('First round', field.slice(0, 2 * extra)); if (on.pair) return { ...on, rounds }; left = [...on, ...field.slice(2 * extra)]; }
  while (left.length > 1) { const on = round_({ 2: 'The final', 4: 'Semifinals', 8: 'Quarterfinals' }[left.length] || `Round of ${left.length}`, left); if (on.pair) return { ...on, rounds }; left = on; }
  return { champ: left[0], rounds };
}

/* ---------- the ranking ----------
   Each bottle gets a strength so that the wins and losses between all of them fit best (Bradley and Terry, 1952): beating a strong one counts for more.
   One win and one loss against an average bottle are added to each, so a single lucky win does not put a newcomer on top. Coin tosses do not count. */
let ranked = { key: '', list: [] };
function ranking() {
  const key = S.battles.map(x => x.id + x.t).join() + S.bottles.length + S.bottles.filter(b => b.gone).length; if (ranked.key === key) return ranked.list;
  const name = new Map(S.bottles.filter(b => !b.gone && !b.wish).map(b => [b.id, nameOf(b)])), R = new Map(), of = n => R.get(n) || R.set(n, { name: n, w: 0, l: 0, p: 1, met: new Map() }).get(n);
  for (const { bouts } of S.battles) for (const [a, b, coin] of bouts) { const x = name.get(a), y = name.get(b); if (coin || !x || !y || x === y) continue; const X = of(x), Y = of(y); X.w++; Y.l++; X.met.set(Y, (X.met.get(Y) || 0) + 1); Y.met.set(X, (Y.met.get(X) || 0) + 1); }
  const l = [...R.values()]; for (let k = 0; k < 60; k++) for (const x of l) { let d = 2 / (x.p + 1); for (const [y, n] of x.met) d += n / (x.p + y.p); x.p = (x.w + 1) / d; }
  ranked = { key, list: l.sort((a, b) => b.p - a.p || b.w - a.w || a.name.localeCompare(b.name)) }; return ranked.list;
}
const champions = () => S.battles.slice().sort((a, b) => b.at - a.at).map(x => ({ at: x.at, b: get(x.champ) })).filter(x => x.b);
const battleSay = b => { const l = ranking(), i = l.findIndex(r => r.name === nameOf(b)); return i < 0 ? '' : `Number ${i + 1} of ${l.length}, won ${l[i].w} and lost ${l[i].l}`; }; // on the bottle's page

/* ---------- the game ---------- */
let finale = null, many_ = 16, awakeOnly = true;
const pickField = (n, lot) => { const met = new Map(ranking().map(r => [r.name, r.w + r.l])); return shuffle(shuffle(lot).sort((a, b) => (met.get(nameOf(a)) || 0) - (met.get(nameOf(b)) || 0)).slice(0, n)).map(b => b.id); }; // those with the fewest battles first, so that in time the whole shelf is ranked
const rosette = () => `<svg class="rosette" viewBox="-50 -50 100 130" aria-hidden="true"><path d="M-16 22L-30 76l16-8 10 12 8-50zM16 22l14 54-16-8-10 12-8-50z" fill="#1f5fa8"/><path d="M-16 22L-22 74l8-6 10 12 2-50zM16 22l6 52-8-6-10 12-2-50z" fill="#c93a2b" opacity=".85"/>${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-9-34L0-47 9-34z" fill="${i % 2 ? '#f6bd27' : '#fbfaf4'}"/>`).join('')}<circle r="36" fill="#c93a2b"/><circle r="27" fill="#fbfaf4"/><text y="11" text-anchor="middle" font-size="31" class="lt" fill="#17313b">1</text></svg>`;
function battle() {
  const every = oneOfEach(shelf()), woken = oneOfEach(shelf().filter(b => b.opened)); if (every.length < 4) { S.ring = null; return tooFew('Battle of the Bottles', 'This needs four different bottles on the shelf.'); }
  if (S.ring && !S.ring.field.every(id => get(id))) { S.ring = null; keep(); }
  if (finale) return crowned(finale); if (S.ring && battle.on) return bout(); battle.on = false;
  const few = woken.length < 4; if (few) awakeOnly = false; const lot = () => awakeOnly ? woken : every;
  view.innerHTML = `<div class="picker game battle">${top_('Battle of the Bottles', 'Two at a time. Tap the one you would rather drink, until one is left.', 'battle')}<div class="steps first"><div class="draw"></div></div><section class="left" id="rank"></section></div>`;
  const draw_ = () => { const n = lot().length, sizes = [8, 16, 32].filter(x => x < n).concat(n); if (!sizes.includes(many_)) many_ = sizes.includes(16) ? 16 : sizes.at(-1);
    $('.draw').innerHTML = `${S.ring ? `<h2>One is still going</h2><p>${standing(S.ring).name}, battle ${standing(S.ring).at} of ${standing(S.ring).of}.</p><div class="row-btns"><button class="go" id="on">Carry on</button></div><h2 class="next8">Or start a new one</h2>` : ''}<fieldset class="wx sizes"><legend>How many bottles?</legend>${sizes.map(x => `<label><input type="radio" name="n" value="${x}"${x === many_ ? ' checked' : ''}><span>${x === n ? `All ${x}` : x}<small>${plural(x - 1, 'choice')}</small></span></label>`).join('')}</fieldset>${few ? '' : `<label class="chk"><input type="checkbox" id="aw"${awakeOnly ? ' checked' : ''}> Only bottles that are awake</label>`}<div class="row-btns"><button class="${S.ring ? 'alt' : 'go'}" id="start">Start the battle</button></div>`;
    $$('[name=n]').forEach(x => x.onchange = () => { many_ = +x.value; }); if ($('#aw')) $('#aw').onchange = e => { awakeOnly = e.target.checked; draw_(); $('#aw').focus({ preventScroll: true }); };
    if ($('#on')) $('#on').onclick = () => { battle.on = true; bout(); scrollTo(0, 0); }; $('#start').onclick = () => { S.ring = { field: pickField(many_, lot()), bouts: [] }; keep(); battle.on = true; bout(); scrollTo(0, 0); play('clink'); }; };
  draw_(); rankList($('#rank'), woken);
}
function rankList(el, woken) {
  const l = ranking(), won = champions(), row = (r, i) => { const b = all().find(x => nameOf(x) === r.name); return `<li value="${i + 1}"><a href="#b/${b.id}">${mini(b)}<span><b>${esc(r.name)}</b>${r.w} won, ${r.l} lost${b.finished && !shelf().some(x => nameOf(x) === r.name) ? ', finished now' : ''}</span></a></li>`; }, rest = woken.filter(b => !l.some(r => r.name === nameOf(b))).length;
  el.innerHTML = `<h2>Your ranking</h2>${l.length ? `<p>From ${plural(S.battles.length, 'battle')}. Beating a strong one counts for more.${rest ? ` ${plural(rest, 'open bottle')} ${rest === 1 ? 'has' : 'have'} not been in one yet, and ${rest === 1 ? 'goes' : 'go'} first next time.` : ''}</p><ol class="rank8">${l.slice(0, 10).map(row).join('')}</ol>${l.length > 10 ? `<details><summary>The other ${l.length - 10}</summary><ol class="rank8">${l.slice(10).map((r, i) => row(r, i + 10)).join('')}</ol></details>` : ''}<h3>Champions</h3><ul class="log">${won.slice(0, 6).map(x => `<li><a href="#b/${x.b.id}">${esc(nameOf(x.b))}</a><span>${day(x.at)}</span></li>`).join('')}</ul><p class="swap"><a href="#taste">What this says about your taste</a></p>` : '<p>It starts with your first battle and grows with each one.</p>'}`;
}
function bout() {
  const show = entering => {
    const s = standing(S.ring), [a, b] = s.pair.map(get), total = S.ring.field.length - 1, done = S.ring.bouts.length;
    const side = (x, k) => `<button class="fighter ${k}" data-w="${x.id}" style="${skyOf(x.region)}">${mini(x)}<span><b>${esc(nameOf(x))}</b><small>${[REGIONS[x.region].name, x.age && `${x.age} years`, x.abv && `${x.abv}%`].filter(Boolean).join(', ')}</small></span></button>`;
    if (!$('.ring8')) view.innerHTML = `<div class="picker game battle on">${top_('Battle of the Bottles', '', 'battle')}<div class="card8"><p role="status"></p><progress max="${total}" aria-label="How far along"></progress></div><div class="ring8"></div><div class="steps"><div class="row-btns mid8"><button class="alt" id="coin">Toss a coin</button><button class="alt" id="undo8">Take back the last one</button></div></div></div>`;
    $('.card8 p').innerHTML = `<b>${s.name}</b> ${s.of > 1 ? `Battle ${s.at} of ${s.of}. ` : ''}Which would you rather drink?`; $('.card8 progress').value = done; $('#undo8').disabled = !done;
    $('.ring8').innerHTML = side(a, 'l') + side(b, 'r');
    if (entering && !calm.matches) $$('.fighter .btl').forEach((x, i) => x.animate([{ transform: `translateX(${i ? 90 : -90}px) rotate(${i ? 12 : -12}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.2)' }));
    $$('.fighter').forEach(x => x.onclick = () => choose(x.dataset.w));
    $('#coin').onclick = () => choose(pickOne(s.pair), true); $('#undo8').onclick = () => { if (busy) return; S.ring.bouts.pop(); keep(); play('tick'); show(true); if ($('#undo8').disabled) $('.fighter').focus({ preventScroll: true }); };
  };
  let busy = false;
  const choose = (w, coin) => {
    if (busy) return; busy = true; const s = standing(S.ring), l = s.pair.find(x => x !== w), win = $(`[data-w="${w}"]`), out = $(`[data-w="${l}"]`), kb = document.activeElement?.matches?.(':focus-visible') && document.activeElement.closest('.fighter') ? (win.classList.contains('l') ? '.l' : '.r') : '';
    S.ring.bouts.push([w, l, ...(coin ? [1] : [])]); play('clink'); navigator.vibrate?.(12); if (coin) toast(`The coin says ${nameOf(get(w))}.`);
    const on = () => { busy = false; const t = standing(S.ring); if (t.champ) return crown(t); keep(); if (!win.isConnected) return; show(true); if (kb) $(`.fighter${kb}`).focus({ preventScroll: true }); };
    if (calm.matches) return on(); const away = out.classList.contains('l') ? -1 : 1; win.classList.add('won');
    $('.btl', win).animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.06)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    $('.btl', out).animate([{ transform: 'none', opacity: 1 }, { transform: `rotate(${away * 24}deg)`, offset: .35 }, { transform: `translate(${away * 60}px,90px) rotate(${away * 86}deg)`, opacity: 0 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }); setTimeout(on, 400);
  };
  show();
}
function crown(s) { // the last one standing
  const x = cleanBattle({ id: uid(), at: Date.now(), t: Date.now(), champ: s.champ, bouts: S.ring.bouts }); S.battles.push(x); S.ring = null; battle.on = false; keep(); finale = { s, fresh: true }; if (here.a === 'battle') { crowned(finale); scrollTo(0, 0); $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); }
}
function crowned(f) {
  const b = get(f.s.champ), beat = f.s.rounds.flatMap(r => r.pairs).filter(p => p[0] === b?.id).map(p => get(p[1])).filter(Boolean), last = f.s.rounds.at(-1).pairs[0]; if (!b) { finale = null; return battle(); }
  const at = ranking().findIndex(r => r.name === nameOf(b)) + 1;
  view.innerHTML = `<div class="picker game battle">${top_(esc(nameOf(b)))}${onLedge(`<div class="champ">${mini(b)}${rosette()}</div>`)}<div class="steps"><h2>The champion</h2><p>It beat ${beat.slice().reverse().map(x => esc(nameOf(x))).join(', ').replace(/, ([^,]*)$/, ' and $1')}.${at ? ` In your ranking it is number ${at}.` : ''}</p><div class="row-btns mid8"><a class="go" href="#b/${b.id}">${b.opened ? 'Pour it' : 'See the bottle'}</a><button class="alt" id="more8">Another battle</button></div></div>
    <section class="left"><details><summary>How it went</summary>${f.s.rounds.slice().reverse().map(r => `<h3>${r.name}</h3><ul class="log">${r.pairs.map(([w, l, c]) => `<li><span><b>${esc(nameOf(get(w) || { maker: 'A bottle' }))}</b> beat ${esc(nameOf(get(l) || { maker: 'another' }))}</span>${c ? '<span>by a coin</span>' : ''}</li>`).join('')}</ul>`).join('')}</details></section><section class="left" id="rank"></section></div>`;
  $('#more8').onclick = () => { finale = null; battle(); scrollTo(0, 0); $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); }; rankList($('#rank'), oneOfEach(shelf().filter(x => x.opened)));
  if (!f.fresh) return; f.fresh = false; cheer(); if (calm.matches) return; $('.champ').animate([{ transform: 'translateY(-240px)' }, { transform: 'none', offset: .55, easing: 'ease-out' }, { transform: 'translateY(-16px)', offset: .75, easing: 'ease-in' }, { transform: 'none' }], { duration: 800, easing: 'ease-in' }); $('.rosette').animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.15)', offset: .8 }, { transform: 'none' }], { duration: 520, delay: 700, easing: 'ease-out', fill: 'backwards' });
}
