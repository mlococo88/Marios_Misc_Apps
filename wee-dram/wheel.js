// Wee Dram: bottle roulette (#play/roulette). A giant wheel with every bottle he has, and a few Highland cows, who are the house.
// Only the top of it shows over the bar, about five bottles; the rest come up from behind the bar as it turns.
// A swipe or the button turns it. Every place is as likely as the next: it is drawn first, and the wheel is then turned to it.
// Nine pieces are in the page at any time, eleven where the wheel is seen from side to side. One that goes down on one side comes up on the other as the next bottle. Nothing moves once the wheel is still.
const SPINS = 10, PURSE = 20, LEAN = 13, RIM = 451, WIDE = 700; // LEAN: degrees from one bottle to the next. RIM: how big the wheel is where a phone is 390 wide. WIDE: from this width on, in the same measure, the wheel needs two pieces more
let ru = null; // what is set out: { mode: dram | corks, open: open ones only, on: [bottle ids, and null for a cow], at: which place is under the pointer, corks, spin, bets: { key: corks }, last: the bets before, hit, said, over, better }
const wheelLot = open => { // each bottle has its own place, three of the same have three; a very short shelf goes round more than once
  const l = shuffle(shelf().filter(b => !open || b.opened)).map(b => b.id), on = []; while (on.length < 11) on.push(...l); const cows = Math.max(1, Math.round(on.length / 28)); for (let i = 0; i < cows; i++) on.splice(Math.round((i + .5) * on.length / cows), 0, null); return on;
};
const setWheel = (mode, open = false) => { const on = wheelLot(open); ru = { mode, open, on, at: on.indexOf(null), corks: PURSE, spin: 0, bets: {}, last: null, hit: null, said: '', over: false }; };
const mod = (a, n) => ((a % n) + n) % n;
/* what can be bet on: a key, its name, its color, which bottles it covers. It pays what the odds are worth, rounded down to the nearest half */
function betsOn(on) {
  const l = on.map(id => id && get(id)), by = Object.keys(REGIONS).map(r => [r, l.filter(b => b?.region === r).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  return [...by.map(([r]) => [`r-${r}`, REGIONS[r].name, yarn(r), b => b?.region === r]), ['smoke', 'Smoky', '#5b5f66', b => !!b && b.smoke >= 2], ['calm', 'No smoke', '#e9e4d4', b => !!b && b.smoke < 1], ['old', '12 and older', '#c9701a', b => !!b && b.age >= 12], ['cow', 'A cow', '#cf6a26', b => !b]]
    .map(([k, name, col, f]) => ({ k, name, col, f, c: l.filter(f).length })).filter(x => x.c).map(x => ({ ...x, pays: Math.floor(on.length / x.c * 2) / 2 })).filter(x => x.pays > 1);
}
const corksOf = n => plural(n, 'cork'), half = v => String(v).replace('.5', '½');

// one piece of the wheel, 276 deep, with a peg on its left edge and its bottle standing on it
const pieceSVG = (() => {
  const a = (LEAN / 2 + .12) * Math.PI / 180, q = RIM - 15, r = RIM - 276, x = v => (v * Math.sin(a)).toFixed(2), y = v => (RIM - v * Math.cos(a)).toFixed(2), wedge = `M-${x(q)} ${y(q)}A${q} ${q} 0 0 1 ${x(q)} ${y(q)}L${x(r)} ${y(r)}H-${x(r)}Z`;
  return (b, odd) => `<svg class="wedge" viewBox="-56 0 112 276" aria-hidden="true"><path d="${wedge}" fill="${b ? yarn(b.region) : '#f3ead2'}"/>${odd ? `<path d="${wedge}" fill="#fff" opacity=".09"/>` : ''}<path d="M-${x(q)} ${y(q)}L-${x(r)} ${y(r)}" stroke="${CHAR ? '#d9a657' : '#fbfaf4'}" stroke-width="2.500"/><circle cx="-${x(RIM - 7)}" cy="${y(RIM - 7)}" r="5" fill="#ffe0a0" stroke="#8a5a14" stroke-width="1.500"/></svg>${b ? mini(b) : cowSVG()}`;
})();
const round8 = (cls, more, html) => `<svg class="${cls}" viewBox="${-RIM - more} ${-more} ${2 * (RIM + more)} ${2 * (RIM + more)}" aria-hidden="true"><g transform="translate(0 ${RIM})" fill="none">${html}</g></svg>`;
const backSVG = () => round8('back8', 14, `<circle r="${RIM + 9}" fill="${CHAR ? '#1c1410' : '#0d2029'}" stroke="#c98b2b" stroke-width="3"/><circle r="${RIM}" fill="${CHAR ? '#3a2616' : '#7c4a24'}"/>`);
// at speed the bottles run into one another, as they would to the eye. It also takes the flicker out of a fast wheel
// A small canvas made large: as a drawing it took a picture of the whole wheel, 13 MB on a tablet
const blurOn = cv => { cv.width = 2 * RIM; cv.height = 330; const x = cv.getContext('2d'); x.translate(RIM, RIM); for (const [d, w, c, o] of [[153, 276, CHAR ? '#6b5442' : '#5f7d84', .8], [24, 5, '#fff', .3], [48, 13, '#e6a02f', .3], [74, 4, '#fff', .22], [101, 17, '#17313b', .22], [128, 7, '#fff', .3], [151, 20, '#e6a02f', .32], [183, 5, '#fff', .25], [214, 9, '#17313b', .2]]) { x.globalAlpha = o; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(0, 0, RIM - d, 0, 7); x.stroke(); } };
// corks jump out of the wheel when he wins
const corksFly = n => { let l; sheet(2.6, (x, t, dt, W, H, a) => { l ??= Array.from({ length: Math.min(46, 8 + n * 2) }, () => ({ x: W / 2, y: H * .4, vx: some(-W * .55, W * .55), vy: some(-H * 1.05, -H * .35), r: some(0, 6), s: some(-9, 9) })); for (const c of l) { c.vy += H * 1.7 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.s * dt; x.save(); x.translate(c.x, c.y); x.rotate(c.r); x.fillStyle = '#d2a56c'; x.fillRect(-6, -11, 12, 22); x.fillStyle = '#a97a45'; x.fillRect(-6, 3, 12, 8); x.fillStyle = '#e8c794'; x.fillRect(-6, -11, 4, 22); x.restore(); } }, { asked: true }); };

function roulette() {
  if (oneOfEach(shelf()).length < 2) return tooFew('Bottle roulette', 'The wheel needs two different bottles.');
  const awake = shelf().filter(b => b.opened).length, mine = o => new Set(o.filter(Boolean)).size;
  if (!ru || ru.on.some(id => id && !get(id)) || !ru.open && !ru.spin && mine(ru.on) < shelf().length) setWheel(ru?.mode || 'dram'); // a bottle came or went meanwhile
  const N = ru.on.length, cows = ru.on.filter(x => !x).length;
  view.innerHTML = `<div class="picker game wheelroom${ru.mode === 'corks' ? ' corky' : ''}">${top_('Bottle roulette', '', 'roulette')}
    <div class="asking modes"><fieldset class="wx tabs two"><legend class="hid">What are you playing for?</legend>${[['dram', 'For a dram'], ['corks', 'For corks']].map(([k, n]) => `<label><input type="radio" name="md" value="${k}"${ru.mode === k ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset></div>
    <div class="whl">${backSVG()}${Array.from({ length: 11 }, () => '<div class="pl8"></div>').join('')}<canvas class="blur8" aria-hidden="true"></canvas><svg class="flap" viewBox="-20 -14 40 64" aria-hidden="true"><path d="M-9-2L0 46 9-2z" fill="#f6bd27" stroke="#5d3d1a" stroke-width="2" stroke-linejoin="round"/><circle r="11" fill="#c93a2b" stroke="#5d3d1a" stroke-width="2"/><circle r="4" fill="#ffe0a0"/></svg><div class="prize" hidden></div><div class="bar8"></div></div>
    <div class="asking side2"><button class="go" id="spin">Spin</button><div class="say8" aria-live="polite"></div><div class="felt"></div></div></div>`;
  const whl = $('.whl'), flap = $('.flap'), prize = $('.prize'), hub = $('#spin'), blur = $('.blur8'), all11 = $$('.pl8'), faces = []; let pls = []; let busy = false, s = 1; blurOn(blur);
  const face = i => { if (faces[i]) return faces[i]; const h = pieceSVG(ru.on[i] && get(ru.on[i]), i % 2); if (!h.includes('data-own')) faces[i] = h; return h; }; // a label that is still on its way: ask again next time
  const put = at => { // which piece shows which bottle, and how far round it is
    ru.at = at; const mid = Math.round(at), k = pls.length >> 1; for (let i = mid - k; i <= mid + k; i++) { const el = pls[mod(i, pls.length)], p = mod(i, N); if (el.p !== p) { el.p = p; el.innerHTML = face(p); } el.style.transform = `rotate(${((i - at) * LEAN).toFixed(2)}deg)`; }
  };
  const fit = () => { if (!whl.isConnected) return removeEventListener('resize', fit); s = whl.clientHeight / 330; whl.style.setProperty('--s', s.toFixed(4)); const n = whl.clientWidth / s > WIDE ? 11 : 9; if (n !== pls.length) { all11.forEach((el, i) => el.hidden = i >= n); pls = all11.slice(0, n); put(ru.at); } }; addEventListener('resize', fit); fit();
  const bend = v => flap.style.transform = `rotate(${v.toFixed(1)}deg)`, say = html => $('.say8').innerHTML = html, total = o => Object.values(o).reduce((a, v) => a + v, 0), hold = on => { busy = on; whl.classList.toggle('going', on); $$('.wheelroom :is(button,input)').forEach(x => x.disabled = on); };

  /* the table under the wheel */
  const felt8 = () => {
    const dram = ru.mode === 'dram'; hub.hidden = ru.over; hub.textContent = ru.said && dram ? 'Spin again' : 'Spin'; hub.className = ru.hit && dram ? 'alt' : 'go';
    say(ru.said || (dram ? `<p>${ru.open ? `The ${plural(mine(ru.on), 'open bottle')}` : `All ${mine(ru.on)} of your bottles`} and ${plural(cows, 'cow')} are on the wheel. Swipe it sideways, or press Spin.</p>` : `<h2>${corksOf(ru.corks)}</h2><p>Spin ${ru.spin + 1} of ${SPINS}. Tap a bet to put a cork on it.</p>`));
    $('.felt').innerHTML = dram ? `${ru.hit ? `<div class="row-btns"><a class="go" href="#b/${ru.hit.id}">${ru.hit.opened ? 'Pour it' : 'Go to the bottle'}</a></div>` : ''}${awake > 1 ? `<label class="chk"><input type="checkbox" id="ro"${ru.open ? ' checked' : ''}> Only bottles already awake</label>` : ''}` : ru.over ? '<div class="row-btns"><button class="go" id="anew">Play again</button></div>'
      : `<ul class="bets">${betsOn(ru.on).map(x => `<li><button data-k="${x.k}" style="--c:${x.col}" aria-label="${x.name}, pays ${half(x.pays)} for one${ru.bets[x.k] ? `, ${corksOf(ru.bets[x.k])} on it` : ''}"><i></i><span>${x.name}<small>pays ${half(x.pays)}</small></span>${ru.bets[x.k] ? `<b>${ru.bets[x.k]}</b>` : ''}</button></li>`).join('')}</ul>
      <div class="row-btns">${total(ru.bets) ? '<button class="alt" id="undo">Take them back</button>' : ru.last && total(ru.last) <= ru.corks ? '<button class="alt" id="same">Same again</button>' : ''}</div>`;
    const on = (id, ev, f) => { const x = $(id); if (x) x[ev] = f; }, undo = () => { ru.corks += total(ru.bets); ru.bets = {}; ru.said = ''; };
    $$('.bets button').forEach(x => x.onclick = () => { if (!ru.corks) return toast('That was your last cork. Spin the wheel.'); const k = x.dataset.k; ru.corks--; ru.bets[k] = (ru.bets[k] || 0) + 1; ru.said = ''; play('tick'); prize.hidden = true; felt8(); $(`[data-k="${k}"]`).focus({ preventScroll: true }); });
    on('#undo', 'onclick', () => { undo(); felt8(); }); on('#same', 'onclick', () => { undo(); ru.bets = { ...ru.last }; ru.corks -= total(ru.bets); prize.hidden = true; felt8(); });
    on('#ro', 'onchange', e => { setWheel('dram', e.target.checked); roulette(); $('#ro').focus({ preventScroll: true }); }); on('#anew', 'onclick', () => { setWheel('corks'); roulette(); $('#spin').focus({ preventScroll: true }); });
  }; felt8();
  $$('[name=md]').forEach(x => x.onchange = () => { const m = x.value; setWheel(m); roulette(); $(`[name=md][value=${m}]`).focus({ preventScroll: true }); });

  /* the spin: way is 1 to the right, -1 to the left; force 0 to 1. Every bottle comes by at least once before it stops */
  function spin(way, force) {
    if (busy || ru.over) return; if (ru.mode === 'corks' && !total(ru.bets)) { say(`<h2>${corksOf(ru.corks)}</h2><p>Put at least one cork down first.</p>`); shake($('.bets')); return; }
    prize.hidden = true; ru.said = ''; ru.hit = null; felt8(); if (ru.mode === 'dram') say('<p>Round it goes.</p>'); hold(true); whl.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    const to = Math.random() * N | 0, from = ru.at, far = mod((from - to) * way, N) + N * Math.max(1, Math.ceil(36 / N)) + (Math.random() - .5) * .72, T = calm.matches ? 1 : 7000 + force * 2400, t0 = performance.now(); let peg = Math.floor(from + .5), ticked = 0, dip = 0;
    const step = now => {
      if (!whl.isConnected) return; const u = Math.min(1, Math.max(0, (now - t0) / T)), v = 2.6 * far / T * 1000 * (1 - u) ** 1.6; put(from - way * far * (1 - (1 - u) ** 2.6)); blur.style.opacity = Math.min(.92, (v - 5) / 9).toFixed(2); blur.style.visibility = v > 5 ? 'visible' : ''; // v: bottles a second
      const p = ru.at + .5, k = Math.floor(p), near = way > 0 ? p - k : 1 - (p - k); // near: how far the next peg still is, of one place
      if (k !== peg) { peg = k; if (v < 12) dip = 0; if (now - ticked > 55) { play('tick'); if (now - ticked > 130) navigator.vibrate?.(8); ticked = now; } } dip = v > 12 ? 20 + 5 * Math.sin(now / 23) : near < .3 ? Math.max(dip, (1 - near / .3) * 26) : dip * .7; bend(-way * dip);
      if (u < 1) return requestAnimationFrame(step); flap.animate?.([{ transform: `rotate(${-way * dip}deg)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' }); bend(0); setTimeout(() => stop(ru.on[to] && get(ru.on[to])), calm.matches ? 0 : 700);
    }; requestAnimationFrame(step);
  }
  function stop(b) {
    if (!whl.isConnected) return; hold(false); put(ru.at); ru.hit = b;
    prize.innerHTML = `<i class="rays"></i><div class="out">${b ? mini(b) : cowSVG()}</div>`; prize.hidden = false; play(b ? 'clink' : 'coo'); navigator.vibrate?.([20, 40, 30]);
    const name = b ? esc(nameOf(b)) : 'A cow'; let won = 0;
    if (ru.mode === 'dram') ru.said = b ? `<h2>${name}</h2><p>${saved(b) ? `You are saving this one for ${esc(b.saving)}. Leave it be, or spin again.` : b.opened ? 'Tonight it is you.' : 'Still sleeping. You could wake it.'}</p>` : '<h2>The cow has it</h2><p>A glass of water for everybody. Then whoever sits on your left picks the bottle.</p>';
    else {
      const hits = betsOn(ru.on).filter(x => ru.bets[x.k] && x.f(b)); for (const x of hits) won += Math.ceil(ru.bets[x.k] * x.pays); ru.corks += won; ru.last = ru.bets; ru.bets = {}; ru.spin++;
      const what = `${b ? `It stops at ${name}.` : 'It stops at a cow.'} ${won ? `${hits.map(x => x.name).join(' and ')} ${hits.length > 1 ? 'come' : 'comes'} in, for ${corksOf(won)}.` : b ? 'Nothing for you there.' : 'The house takes the lot.'}`;
      if (!ru.corks) { ru.over = true; ru.said = `<h2>Cleaned out</h2><p>${what} That was the last of them, on spin ${ru.spin}.</p>`; } else if (ru.spin >= SPINS) { ru.over = true; ru.better = keepBest('roulette', ru.corks); ru.said = `<h2>You leave with ${corksOf(ru.corks)}</h2><p>${what} ${ru.better ? 'Your best yet.' : ru.corks > PURSE ? `You came with ${PURSE}.` : `You came with ${PURSE}. The cow says thank you.`}</p>`; if (ru.corks > PURSE) cheer(); }
      else ru.said = `<h2>${corksOf(ru.corks)}</h2><p>${what} Spin ${ru.spin + 1} of ${SPINS} is next.</p>`;
    }
    felt8(); if (won) corksFly(won);
  }
  hub.onclick = () => spin(1, Math.random());

  /* a swipe: the wheel goes with the finger, and keeps going when it is let go. Up and down still scrolls the page */
  let grip = null; const angle = e => { const r = whl.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + (26 + RIM) * s - e.clientY) * 180 / Math.PI / LEAN; }; // in places
  whl.onpointerdown = e => { if (busy || ru.over || !e.isPrimary || e.button) return; prize.hidden = true; grip = { a: angle(e), v: 0, t: e.timeStamp }; whl.classList.add('held'); whl.setPointerCapture(e.pointerId); };
  whl.onpointermove = e => { if (!grip) return; const a = angle(e), d = a - grip.a, dt = e.timeStamp - grip.t; if (dt < 1) return; grip.v = grip.v * .4 + d / dt * .6; grip.a = a; grip.t = e.timeStamp; put(ru.at - d); };
  whl.onpointerup = e => { const g = grip; grip = null; whl.classList.remove('held'); if (!g) return; const v = e.timeStamp - g.t > 90 ? 0 : g.v; if (Math.abs(v) > .004) spin(Math.sign(v), Math.min(1, Math.abs(v) * 40)); };
  whl.onpointercancel = () => { grip = null; whl.classList.remove('held'); };
}
GAMES.roulette = roulette; BEST.roulette = v => `Best: ${corksOf(v)}`;
