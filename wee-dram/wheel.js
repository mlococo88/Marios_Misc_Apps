// Wee Dram: bottle roulette (#play/roulette). Ten places on a wheel: nine of his bottles and a Highland cow, who is the house.
// A swipe or the button turns it. Every place is as likely as the next: it is drawn first, and the wheel is then turned to it.
// The wheel is one picture that the browser turns. Nothing moves once it is still.
const PLACES = 10, ARC = 360 / PLACES, SPINS = 10, PURSE = 20;
let ru = null; // what is set out: { mode: dram | corks, on: [bottle ids, and null for the cow], turn: degrees, corks, spin, bets: { key: corks }, last: the bets before, said, over, better }
const wheelLot = () => { // open ones first, the ones he is saving never; with a short shelf they go round again
  const l = shuffle(oneOfEach(shelf().filter(b => !saved(b)))).sort((a, b) => !!b.opened - !!a.opened).slice(0, PLACES - 1), on = Array.from({ length: PLACES - 1 }, (_, i) => l[i % l.length].id); return [null, ...shuffle(on)];
};
const setWheel = mode => { ru = { mode, on: wheelLot(), turn: 0, corks: PURSE, spin: 0, bets: {}, last: null, said: '', over: false }; };
/* what can be bet on: a key, its name, its color, which bottles it covers. It pays what the odds are worth, to the nearest half */
function betsOn(on) {
  const l = on.map(id => id && get(id)), n = f => l.filter(b => b && f(b)).length, pays = c => Math.floor(PLACES / c * 2) / 2, by = Object.keys(REGIONS).map(r => [r, n(b => b.region === r)]).filter(x => x[1]).sort((a, b) => a[1] - b[1]);
  return [...by.map(([r]) => [`r-${r}`, REGIONS[r].name, yarn(r), b => b?.region === r]), ['smoke', 'Smoky', '#5b5f66', b => !!b && b.smoke >= 2], ['calm', 'No smoke', '#e9e4d4', b => !!b && b.smoke < 1], ['old', '12 and older', '#c9701a', b => !!b && b.age >= 12], ['cow', 'The cow', '#cf6a26', b => !b]]
    .map(([k, name, col, f]) => ({ k, name, col, f, c: l.filter(f).length })).filter(x => x.c).map(x => ({ ...x, pays: pays(x.c) })).filter(x => x.pays > 1);
}
const corksOf = n => plural(n, 'cork'), half = v => String(v).replace('.5', '½');

function wheelSVG(on) {
  const a = ARC / 2 * Math.PI / 180, R = 174, sx = (R * Math.sin(a)).toFixed(2), sy = (-R * Math.cos(a)).toFixed(2);
  return `<svg viewBox="-200 -200 400 400" aria-hidden="true"><circle r="182" fill="${CHAR ? '#2a1d14' : '#7c4a24'}"/>${on.map((id, i) => { const b = id && get(id); return `<g transform="rotate(${i * ARC})"><path d="M0 0L-${sx} ${sy}A${R} ${R} 0 0 1 ${sx} ${sy}Z" fill="${b ? yarn(b.region) : '#f3ead2'}"/>${b ? `<path d="M0 0L-${sx} ${sy}A${R} ${R} 0 0 1 0-${R}Z" fill="#fff" opacity=".08"/>${mini(b).replace('<svg', '<svg x="-24.5" y="-182" width="49" height="127.400"')}` : `<svg x="-41" y="-160" width="82" height="74" viewBox="-3 -1 70 62">${COO}</svg>`}</g>`; }).join('')}
    ${on.map((_, i) => `<g transform="rotate(${i * ARC + ARC / 2})"><path d="M0-58V-174" stroke="${CHAR ? '#d9a657' : '#fbfaf4'}" stroke-width="2.500"/><circle cy="-180" r="5" fill="#ffe0a0" stroke="#8a5a14" stroke-width="1.500"/></g>`).join('')}</svg>`;
}
const ringSVG = () => `<svg class="ring" viewBox="-200 -200 400 400" aria-hidden="true"><circle r="190" fill="none" stroke="${CHAR ? '#1c1410' : '#0d2029'}" stroke-width="17"/><circle r="198" fill="none" stroke="#c98b2b" stroke-width="2.500"/>${Array.from({ length: 24 }, (_, i) => `<circle class="${i % 2 ? 'odd' : 'even'}" r="4.400" cx="${(190 * Math.sin(i * 15 * Math.PI / 180 + .131)).toFixed(1)}" cy="${(-190 * Math.cos(i * 15 * Math.PI / 180 + .131)).toFixed(1)}"/>`).join('')}</svg>`;
// corks jump out of the wheel when he wins
const corksFly = n => { let l; sheet(2.6, (x, t, dt, W, H, a) => { l ??= Array.from({ length: Math.min(46, 8 + n * 2) }, () => ({ x: W / 2, y: H * .4, vx: some(-W * .55, W * .55), vy: some(-H * 1.05, -H * .35), r: some(0, 6), s: some(-9, 9) })); for (const c of l) { c.vy += H * 1.7 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.s * dt; x.save(); x.translate(c.x, c.y); x.rotate(c.r); x.fillStyle = '#d2a56c'; x.fillRect(-6, -11, 12, 22); x.fillStyle = '#a97a45'; x.fillRect(-6, 3, 12, 8); x.fillStyle = '#e8c794'; x.fillRect(-6, -11, 4, 22); x.restore(); } }, { asked: true }); };

function roulette() {
  const lot = shelf().filter(b => !saved(b)); if (oneOfEach(lot).length < 2) return tooFew('Bottle roulette', 'The wheel needs two different bottles.');
  if (!ru || ru.on.some(id => id && !get(id))) setWheel(ru?.mode || 'dram');
  view.innerHTML = `<div class="picker game wheelroom">${top_('Bottle roulette')}
    <div class="whl"><div class="disc">${wheelSVG(ru.on)}</div>${ringSVG()}<svg class="flap" viewBox="-20 -14 40 64" aria-hidden="true"><path d="M-9-2L0 46 9-2z" fill="#f6bd27" stroke="#5d3d1a" stroke-width="2" stroke-linejoin="round"/><circle r="11" fill="#c93a2b" stroke="#5d3d1a" stroke-width="2"/><circle r="4" fill="#ffe0a0"/></svg><button class="hub" id="spin">Spin</button><div class="prize" hidden></div></div>
    <div class="asking side2"><fieldset class="wx tabs two"><legend class="hid">What are you playing for?</legend>${[['dram', 'For a dram'], ['corks', 'For corks']].map(([k, n]) => `<label><input type="radio" name="md" value="${k}"${ru.mode === k ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><div class="say8" aria-live="polite"></div><div class="felt"></div></div></div>`;
  const disc = $('.disc'), flap = $('.flap'), whl = $('.whl'), prize = $('.prize'), hub = $('#spin'); let busy = false, raf = 0, lit = 0;
  const put = d => { ru.turn = d; disc.style.transform = `rotate(${d.toFixed(2)}deg)`; }; put(ru.turn);
  const bend = v => flap.style.transform = `rotate(${v.toFixed(1)}deg)`;
  const say = html => $('.say8').innerHTML = html;

  /* the table under the wheel */
  const felt8 = () => {
    const dram = ru.mode === 'dram', on = Object.values(ru.bets).reduce((s, v) => s + v, 0);
    if (!ru.said) say(dram ? '<p>Swipe the wheel sideways, or press Spin. Nine bottles and one cow.</p>' : `<h2>${corksOf(ru.corks)}</h2><p>Spin ${ru.spin + 1} of ${SPINS}. Tap a bet to put a cork on it.</p>`); else say(ru.said);
    $('.felt').innerHTML = dram ? `<div class="row-btns">${ru.hit ? `<a class="go" href="#b/${ru.hit.id}">${ru.hit.opened ? 'Pour it' : 'Go to the bottle'}</a>` : ''}${ru.said ? '<button class="alt" id="more">Spin again</button>' : ''}<button class="${ru.said ? 'plain' : 'alt'}" id="deal">Other bottles</button></div>` : ru.over ? '<div class="row-btns"><button class="go" id="anew">Play again</button></div>'
      : `<ul class="bets">${betsOn(ru.on).map(x => `<li><button data-k="${x.k}" style="--c:${x.col}" aria-label="${x.name}, pays ${half(x.pays)} for one${ru.bets[x.k] ? `, ${corksOf(ru.bets[x.k])} on it` : ''}"><i></i><span>${x.name}<small>pays ${half(x.pays)}</small></span>${ru.bets[x.k] ? `<b>${ru.bets[x.k]}</b>` : ''}</button></li>`).join('')}</ul>
      <div class="row-btns">${on ? '<button class="alt" id="undo">Take them back</button>' : ru.last && Object.values(ru.last).reduce((s, v) => s + v, 0) <= ru.corks ? '<button class="alt" id="same">Same again</button>' : ''}</div>`;
    $$('.bets button').forEach(x => x.onclick = () => { if (busy) return; if (!ru.corks) return toast('That was your last cork. Spin the wheel.'); const k = x.dataset.k; ru.corks--; ru.bets[k] = (ru.bets[k] || 0) + 1; ru.said = ''; play('tick'); prize.hidden = true; felt8(); $(`[data-k="${k}"]`).focus({ preventScroll: true }); });
    const undo = () => { for (const k in ru.bets) ru.corks += ru.bets[k]; ru.bets = {}; ru.said = ''; };
    if ($('#undo')) $('#undo').onclick = () => { if (busy) return; undo(); felt8(); }; if ($('#same')) $('#same').onclick = () => { if (busy) return; undo(); ru.bets = { ...ru.last }; ru.corks -= Object.values(ru.bets).reduce((s, v) => s + v, 0); prize.hidden = true; felt8(); };
    if ($('#more')) $('#more').onclick = () => { whl.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); hub.click(); };
    if ($('#deal')) $('#deal').onclick = () => { if (busy) return; setWheel('dram'); roulette(); $('#spin').focus({ preventScroll: true }); }; if ($('#anew')) $('#anew').onclick = () => { setWheel('corks'); roulette(); $('#spin').focus({ preventScroll: true }); };
  }; felt8();
  $$('[name=md]').forEach(x => x.onchange = () => { if (busy) return; const m = x.value; setWheel(m); roulette(); $(`[name=md][value=${m}]`).focus({ preventScroll: true }); });

  /* the spin: way is 1 with the clock, -1 against it; force 0 to 1 */
  function spin(way = 1, force = .6) {
    if (busy || ru.over) return; if (ru.mode === 'corks' && !Object.keys(ru.bets).length) { say(`<h2>${corksOf(ru.corks)}</h2><p>Put at least one cork down first.</p>`); shake($('.felt')); return; }
    busy = true; whl.classList.add('going'); prize.hidden = true; ru.said = ''; if (ru.mode === 'dram') say('<p>Round it goes.</p>'); $$('.side2 :is(button,input)').forEach(x => x.disabled = true); hub.disabled = true;
    const to = Math.random() * PLACES | 0, from = ru.turn, want = -to * ARC + (Math.random() - .5) * ARC * .74, rest = (((want - from) * way) % 360 + 360) % 360, far = way * (rest + 360 * (2 + Math.round(force * 2))), T = calm.matches ? 1 : 5200 + force * 2600, t0 = performance.now(); let peg = Math.floor((from + ARC / 2) / ARC), at = 0, dip = 0;
    const step = now => {
      if (!disc.isConnected) return; const u = Math.min(1, Math.max(0, (now - t0) / T)); put(from + far * (1 - (1 - u) ** 3));
      const p = (ru.turn + ARC / 2) / ARC, k = Math.floor(p), near = way > 0 ? 1 - (p - k) : p - k; // near: how far the next peg still is, of one place
      if (k !== peg) { peg = k; dip = 0; if (now - at > 55) { play('tick'); if (now - at > 130) navigator.vibrate?.(8); at = now; } } dip = near < .3 ? Math.max(dip, (1 - near / .3) * 26) : dip * .7; bend(-way * dip);
      const l = Math.floor((now - t0) / 260) % 2; if (l !== lit) whl.dataset.lit = lit = l; // the lamps change under four times a second, each one stays small
      if (u < 1) raf = requestAnimationFrame(step); else { flap.animate?.([{ transform: `rotate(${-way * dip}deg)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' }); bend(0); ru.turn = ((ru.turn % 360) + 360) % 360; put(ru.turn); setTimeout(() => stop(ru.on[to] && get(ru.on[to])), calm.matches ? 0 : 700); }
    }; raf = requestAnimationFrame(step);
  }
  function stop(b) {
    if (!disc.isConnected) return; busy = false; whl.classList.remove('going'); hub.disabled = false; $$('.side2 :is(button,input)').forEach(x => x.disabled = false);
    prize.innerHTML = `<i class="rays"></i><div class="out">${b ? mini(b) : cowSVG()}</div>`; prize.hidden = false; play(b ? 'clink' : 'coo'); navigator.vibrate?.([20, 40, 30]);
    const name = b ? esc(nameOf(b)) : 'The cow'; let won = 0; ru.hit = b;
    if (ru.mode === 'dram') ru.said = b ? `<h2>${name}</h2><p>${b.opened ? 'Tonight it is you.' : 'Still sleeping. You could wake it.'}</p>` : '<h2>The cow has it</h2><p>A glass of water for everybody. Then whoever sits on your left picks the bottle.</p>';
    else {
      const hit = betsOn(ru.on).filter(x => ru.bets[x.k] && x.f(b)); for (const x of hit) won += Math.ceil(ru.bets[x.k] * x.pays); ru.corks += won; ru.last = ru.bets; ru.bets = {}; ru.spin++;
      const what = `${b ? `It stops at ${name}.` : 'It stops at the cow.'} ${won ? `${hit.map(x => x.name).join(' and ')} ${hit.length > 1 ? 'come' : 'comes'} in, for ${corksOf(won)}.` : b ? 'Nothing for you there.' : 'The house takes the lot.'}`;
      if (!ru.corks) { ru.over = true; ru.said = `<h2>Cleaned out</h2><p>${what} That was the last of them, on spin ${ru.spin}.</p>`; } else if (ru.spin >= SPINS) { ru.over = true; ru.better = keepBest('roulette', ru.corks); ru.said = `<h2>You leave with ${corksOf(ru.corks)}</h2><p>${what} ${ru.better ? 'Your best yet.' : ru.corks > PURSE ? `You came with ${PURSE}.` : `You came with ${PURSE}. The cow says thank you.`}</p>`; if (ru.corks > PURSE) cheer(); }
      else ru.said = `<h2>${corksOf(ru.corks)}</h2><p>${what} Spin ${ru.spin + 1} of ${SPINS} is next.</p>`;
    }
    felt8(); if (won) corksFly(won); $('.say8').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  hub.onclick = () => spin(1, .3 + Math.random() * .6);

  /* a swipe: the wheel goes with the finger, and keeps going when it is let go. Up and down still scrolls the page */
  let grip = null; const angle = e => { const r = whl.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  whl.onpointerdown = e => { if (busy || ru.over || !e.isPrimary || e.button || e.target === hub) return; prize.hidden = true; grip = { a: angle(e), v: 0, t: e.timeStamp }; whl.setPointerCapture(e.pointerId); };
  whl.onpointermove = e => { if (!grip) return; const a = angle(e), d = ((a - grip.a + 540) % 360) - 180, dt = e.timeStamp - grip.t; if (dt < 1) return; grip.v = grip.v * .4 + d / dt * .6; grip.a = a; grip.t = e.timeStamp; put(ru.turn + d); };
  whl.onpointerup = e => { const g = grip; grip = null; if (!g) return; const v = e.timeStamp - g.t > 90 ? 0 : g.v; if (Math.abs(v) > .12) spin(Math.sign(v), Math.min(1, Math.abs(v))); };
  whl.onpointercancel = () => { grip = null; };
}
GAMES.roulette = roulette; BEST.roulette = v => `Best: ${corksOf(v)}`;
