// Wee Dram: the app. Everything is kept on this device under one storage name, wee-dram-v1.
'use strict';
const KEY = 'wee-dram-v1';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $('#view'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const oz = ml => (Math.round(ml / 29.574 * 10) / 10).toString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nameOf = b => [b.maker, String(b.expr) === String(b.maker) ? '' : b.expr].filter(Boolean).join(' ');
const distOf = b => DISTILLERIES.find(d => d.name === b.dist);

/* ---------- the record ----------
   { v, bottles: [...], look, still, sound, tilt, tagged, saved }
   bottle: id, maker, expr, age, abv, size, level (ml), dist, region, smoke, rich, color, look, boxed, opened, finished,
           price (paid, $), worths [{t, v}] (his own figure for a full one, $, newest last, v null = back to the usual price),
           bought, notes, tags, coos, pours [{t, ml}], t = last change, gone = removed.
   Two copies are joined bottle by bottle: the one with the newer t wins. A removed bottle stays in the list as gone, so it stays removed. */
const num = (v, lo, hi, d) => { const n = +v; return v !== '' && v != null && isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const str = (v, n) => String(v ?? '').slice(0, n);
function clean(b) {
  const size = num(b.size, 20, 6000, 750);
  return { id: str(b.id, 40).replace(/[^\w-]/g, '') || uid(), maker: str(b.maker, 60), expr: str(b.expr, 80), age: num(b.age, 1, 100, null), abv: num(b.abv, 1, 96, null), size, level: num(b.level, 0, size, size),
    dist: DISTILLERIES.some(d => d.name === b.dist) ? b.dist : null, region: REGIONS[b.region] ? b.region : 'world', smoke: Math.round(num(b.smoke, 0, 5, 0)), rich: Math.round(num(b.rich, 0, 5, 2)),
    color: Math.round(num(b.color, 0, 5, 2)), look: str(b.look, 60), boxed: !!b.boxed, opened: num(b.opened, 0, 9e15, 0), finished: num(b.finished, 0, 9e15, 0), price: num(b.price, 0, 1e7, null), bought: /^\d{4}-\d\d-\d\d$/.test(b.bought) ? b.bought : '',
    notes: str(b.notes, 4000), tags: Array.isArray(b.tags) ? b.tags.filter(t => TAGS.includes(t)) : [], coos: Math.round(num(b.coos, 0, 5, 0)),
    worths: Array.isArray(b.worths) ? b.worths.slice(-60).map(w => ({ t: num(w && w.t, 0, 9e15, 0), v: num(w && w.v, 0, 1e7, null) })) : [],
    pours: Array.isArray(b.pours) ? b.pours.slice(-500).map(p => ({ t: num(p && p.t, 0, 9e15, 0), ml: num(p && p.ml, 0, 6000, 0) })) : [], t: num(b.t, 0, 9e15, 0), gone: !!b.gone };
}
function read() {
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && Array.isArray(j.bottles)) return { v: 1, bottles: j.bottles.map(clean), look: j.look === 'char' ? 'char' : 'poster', still: !!j.still, sound: j.sound !== false, tilt: !!j.tilt, tagged: !!j.tagged, saved: +j.saved || 0 }; } catch {}
  return { v: 1, bottles: [], look: 'poster', sound: true, tilt: false, saved: 0 };
}
let S = read();
function keep() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { toast('This browser would not save that. Check that it is not in private mode or out of space.'); return false; } }
function touch(b) { b.t = Date.now(); if (!S.bottles.includes(b)) S.bottles.push(b); return keep(); }
addEventListener('storage', e => { if (e.key === KEY) { S = read(); stock(); setLook(); if (!$('form')) draw(); } }); // changed in another tab
const all = () => S.bottles.filter(b => !b.gone), shelf = () => all().filter(b => !b.finished), get = id => all().find(b => b.id === id);
const sealed = b => !b.opened;
const counts = () => { const c = {}; for (const r in REGIONS) c[r] = 0; for (const b of shelf()) c[b.region]++; return c; };
const fromCatalog = c => clean({ maker: c.maker, expr: c.expr, age: c.age, abv: c.abv, dist: c.dist, region: c.region, smoke: c.smoke, rich: c.rich, color: c.color, look: c.look });

/* ---------- what it is worth ----------
   His own figure when he has given one, else the usual shop price from the catalog, which is only a rough guide and is always shown with "about". */
const USUAL = new Map(CATALOG.map(c => [`${c.maker}|${c.expr}`, c.usd]));
const usual = b => { const p = USUAL.get(`${b.maker}|${b.expr}`); return p ? Math.round(p * (b.size >= 700 && b.size <= 750 ? 1 : (b.size / 750) ** .85)) : null; }; // by the ml a small bottle costs more, a big one less
const noted = b => b.worths.at(-1)?.v ?? null, worth = b => noted(b) ?? usual(b), inside = b => worth(b) * b.level / b.size;
const money = v => '$' + (v < 10 && v % 1 ? v.toFixed(2) : Math.round(v).toLocaleString('en-US')), about = (b, v = worth(b)) => (noted(b) == null ? 'about ' : '') + money(v);
const sum = (list, f) => list.reduce((s, b) => s + (f(b) || 0), 0);
const dollars = s => { s = s.replace(/[$\s]/g, '').replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, ''); return s === '' ? null : /^(\d+\.?\d*|\.\d+)$/.test(s) ? Math.min(1e7, Math.round(s * 100) / 100) : NaN; }; // null: left empty, NaN: not a price
function setWorth(b, v) { const l = b.worths.at(-1); if (l && day(l.t) === day(Date.now())) l.v = v; else b.worths.push({ t: Date.now(), v }); touch(b); } // one figure a day is enough
const priceBox = (id, b, k, more = '') => `<input id="${id}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${(k === 'paid' ? b.price : noted(b)) ?? ''}" placeholder="${k === 'paid' ? '' : usual(b) ?? ''}" ${more}>`;
function savePrice(el, b) {
  const v = dollars(el.value), was = el.dataset.k === 'paid' ? b.price : noted(b); if (Number.isNaN(v)) { el.setAttribute('aria-invalid', 'true'); toast('Type a price like 85 or 62.50.'); return; }
  el.removeAttribute('aria-invalid'); el.value = v ?? ''; if (v === was) return; if (el.dataset.k === 'paid') { b.price = v; touch(b); } else setWorth(b, v);
}

/* ---------- the look: a railway poster, or peat and char ---------- */
function setLook() { CHAR = S.look === 'char'; document.documentElement.toggleAttribute('data-still', !!S.still); document.documentElement.dataset.look = S.look; $('meta[name=theme-color]').content = CHAR ? '#15110e' : '#17313b'; $('#defs').innerHTML = `<defs>${bottleClips()}${CHAR ? charDefs() : ''}</defs>`; }
function switchLook(to) { S.look = to; keep(); const y = scrollY, f = () => { setLook(); draw(); scrollTo(0, y); }; if (document.startViewTransition && !calm.matches) { const t = document.startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); } else f(); }
const LOOKBTN = () => `<button class="look" aria-label="${CHAR ? 'Switch to the poster look' : 'Switch to the peat and char look'}"><svg viewBox="0 0 32 32" aria-hidden="true">${CHAR ? '<path d="M3 25l8-13 5 8 4-6 9 11z"/><circle cx="22" cy="8" r="3"/>' : '<path d="M16 3c1 6 8 9 8 16a8 8 0 0 1-16 0c0-4 2-6 3-9 2 1 3 3 3 5 2-3 3-7 2-12z"/>'}</svg></button>`;

/* ---------- small helpers ---------- */
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3600); }
function ask(html, wire) { const d = $('#dlg'); d.innerHTML = html; d.showModal(); $$('[data-x]', d).forEach(x => x.onclick = () => d.close()); wire && wire(d); return d; }
const back = (to = '#shelf') => `<a class="back" href="${to}" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>`;
const skyOf = r => `--sky:${SCENES[r].sky};--low:${SCENES[r].low};--ground:${SCENES[r].ground};--yarn:${yarn(r)};--yink:${CHAR ? '#efe5d4' : REGIONS[r].ink}`;

/* ---------- sound, all made on the spot ---------- */
let AC; const ac = () => { AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f0, f1, dur, vol = .2, type = 'sine', at = 0) { const c = ac(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02); }
function hiss(dur, freq, vol = .1, at = 0) { const c = ac(), t = c.currentTime + at, n = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(t); }
const SOUND = {
  pop() { tone(190, 620, .07, .5); hiss(.09, 900, .5); tone(520, 180, .12, .16, 'sine', .06); },
  glug(f = 1) { tone(230 * f, 420 * f, .085, .16); hiss(.06, 700, .05); },
  clink() { tone(2350, 2330, .7, .1); tone(3710, 3690, .5, .05); tone(5200, 5180, .3, .03); },
  tick() { tone(1300, 900, .025, .06, 'triangle'); },
  harp() { [523, 659, 784, 988, 1175, 1568].forEach((f, i) => tone(f, f * .998, 1.1, .08, 'triangle', i * .09)); },
  coo() { tone(170, 118, .95, .16, 'sawtooth'); tone(340, 238, .9, .05, 'triangle'); }, sheep() { for (let i = 0; i < 7; i++) tone(470, 430, .055, .08, 'sawtooth', i * .06); },
  train() { [0, .34].forEach(a => { tone(740, 720, .24, .06, 'triangle', a); tone(880, 860, .24, .05, 'triangle', a); hiss(.24, 2600, .05, a); }); },
  ship() { tone(116, 112, 1.3, .16, 'sawtooth'); }, seal() { [0, .2].forEach(a => tone(330, 210, .13, .12, 'sawtooth', a)); }, nessie() { tone(95, 58, .9, .3); hiss(.7, 420, .16, .1); },
  puffin() { tone(150, 210, .4, .1, 'sawtooth'); }, light() { tone(210, 206, 1.1, .1, 'square'); }, salmon() { hiss(.35, 1300, .2); }, horse() { for (let i = 0; i < 9; i++) tone(980 - i * 60, 900 - i * 60, .06, .05, 'sawtooth', i * .06); },
};
function play(n, ...a) { if (S.sound) try { SOUND[n](...a); } catch {} }
const SAYS = { coo: 'Moo.', nessie: 'There was nothing there. Ask anyone.', seal: 'Away for a swim.', salmon: 'The one that got away.', train: 'Next stop, the pub.', ship: 'All aboard.', light: 'Mind the rocks.', puffin: 'A puffin, off duty.' };

/* ---------- whisky that slops about ---------- */
const slosh = { a: 0, v: 0, lean: 0, on: false };
function nudge(v) { if (calm.matches) return; slosh.v = Math.max(-14, Math.min(14, slosh.v + v)); if (!slosh.on) { slosh.on = true; requestAnimationFrame(sloshStep); } }
function sloshStep() {
  slosh.v += (slosh.lean - slosh.a) * .05; slosh.v *= .93; slosh.a += slosh.v;
  const still = Math.abs(slosh.v) < .02 && Math.abs(slosh.lean - slosh.a) < .05;
  const a = `rotate(${Math.max(-32, Math.min(32, still ? slosh.lean : slosh.a)).toFixed(2)}deg)`;
  for (const p of stack) if (p.el.classList.contains('on')) for (const l of p.liq) l.style.transform = a;
  if (still) slosh.on = false; else requestAnimationFrame(sloshStep);
}
let shaken = 0;
function motion() {
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; const land = (screen.orientation?.angle ?? 0) % 180 !== 0; slosh.lean = Math.max(-28, Math.min(28, -(land ? e.beta : e.gamma) * .7)); nudge(0); });
  addEventListener('devicemotion', e => { const a = e.accelerationIncludingGravity; if (!a) return; const g = Math.hypot(a.x, a.y, a.z); if (g > 24 && Date.now() - shaken > 1500) { shaken = Date.now(); $('#spin')?.click(); } });
}
// iPhones ask before a page may feel the phone move, and only after a tap
const gate = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission;
if (gate) addEventListener('click', function once() { if (!S.tilt) return; removeEventListener('click', once); DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && motion()).catch(() => {}); });
else motion();

/* ---------- the stack of posters: runs while the shelf scrolls ---------- */
let stack = [], sweeping = false, lastY = 0, flip = 1;
const unit = x => Math.max(0, Math.min(1, x));
function gather() {
  stack = $$('.panel').map(el => ({ el, far: $('.far', el), mid: $('.mid', el), near: $('.near', el), ph: $('.ph', el), veil: $('.veil', el), dim: $('.dim', el), liq: $$('.liq', el), pan: 0, e: 1 }));
  const box = stack.map(p => [p.el.offsetLeft, p.el.offsetLeft + p.el.offsetWidth]); // the one that will cover it: the next that shares its column
  stack.forEach((p, i) => p.over = stack.slice(i + 1).find((_, j) => box[i + 1 + j][0] < box[i][1] - 5 && box[i + 1 + j][1] > box[i][0] + 5));
}
function layers(p) {
  const x = p.pan, up = 1 - p.e; if (calm.matches) return;
  if (p.far) { p.far.style.transform = `translate(${-26 * x}px,${up * 46}px)`; p.mid.style.transform = `translate(${-70 * x}px,${up * 96}px)`; p.near.style.transform = `translate(${-130 * x}px,${up * 150}px)`; }
  if (p.ph) { p.ph.style.transform = `translate(${-15 * x}%,${(-up * 9).toFixed(2)}%) scale(${(1.02 + up * .16).toFixed(3)})`; p.veil.style.opacity = (up * 1.05).toFixed(3); p.veil.style.transform = `translateY(${-(1 - up) * 14}%)`; }
}
function sweep() {
  sweeping = false; if (!stack.length || calm.matches || !stack[0].el.isConnected) return;
  const H = innerHeight, dy = scrollY - lastY; lastY = scrollY; if (Math.abs(dy) > 60) flip = -flip; nudge(Math.max(-3, Math.min(3, dy * .02)) * flip);
  const top = stack.map(p => p.el.getBoundingClientRect().top);
  stack.forEach((p, i) => {
    const h = p.el.offsetHeight, t = top[i]; if (t > H + 60 || t + h < -60) return;
    const e = 1 - (1 - unit((H - t) / (H * .72))) ** 2, c = p.over ? unit((t + h - top[stack.indexOf(p.over)]) / h) : 0;
    if (Math.abs(e - p.e) > .002 || e === 1 && p.e !== 1) { p.e = e; layers(p); }
    if (c !== p.c) { p.c = c; p.el.style.transform = c ? `scale(${(1 - c * .07).toFixed(4)})` : ''; p.dim.style.opacity = (c * .7).toFixed(3); p.el.classList.toggle('on', c < .92); p.el.classList.toggle('under', c > 0); }
  });
}
const wake = () => { if (!sweeping && here.v === 'shelf') { sweeping = true; requestAnimationFrame(sweep); } };
addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => { if (here.v === 'shelf') { gather(); wake(); } });
// a bottle reached with the keyboard may be on a poster that others cover: go back to where that poster lies
document.addEventListener('focusin', e => { const p = e.target.matches?.('.bt:focus-visible') && e.target.closest('.panel'); if (!p) return; p.style.position = 'relative'; const y = p.getBoundingClientRect().top + scrollY; p.style.position = ''; scrollTo(0, y - (parseFloat(getComputedStyle(p).top) || 0)); });
// things that make an entrance when they first come into view
let doors; const entrance = (el, f) => { doors ??= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { doors.unobserve(e.target); e.target.classList.add('seen'); e.target.enter?.(); } }), { threshold: .15 }); el.enter = f; doors.observe(el); };
function countUp(el) { const m = el.textContent.match(/^(\D*)([\d,.]+)(.*)$/); if (!m || calm.matches) return; const to = +m[2].replace(/,/g, ''), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(), final = el.textContent; const f = t => { if (!el.isConnected) return; const u = unit((t - t0) / 1100), v = to * (1 - (1 - u) ** 4); el.textContent = u < 1 ? m[1] + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[2].includes(',') }) + m[3] : final; if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

/* ---------- views ---------- */
const VIEWS = {};
let here = { v: '', a: '' }, shelfAt = { y: 0, rows: {} }, filter = { q: '', s: 'all' }, eyes;
function parse() { const [v, ...a] = location.hash.slice(1).split('/'); return { v: v || 'shelf', a: decodeURIComponent(a.join('/')) }; }
function draw() {
  stack = [];
  eyes?.disconnect(); eyes = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '60px' });
  const h = new Date().getHours(); document.body.dataset.time = h >= 21 || h < 6 ? 'night' : h >= 18 || h < 7 ? 'dusk' : 'day';
  if (CHAR) { const t = tartan(counts()); document.documentElement.style.setProperty('--cloth', `url(${t.url})`); document.documentElement.style.setProperty('--clothsize', t.size + 'px'); }
  (VIEWS[here.v] || VIEWS.shelf)(here.a);
  $$('.look', view).forEach(x => x.onclick = () => { switchLook(CHAR ? 'poster' : 'char'); $('.look')?.focus({ preventScroll: true }); });
  $$('.panel,.stagebox', view).forEach(p => eyes.observe(p));
  for (const a of $$('#nav a')) a.dataset.v === (here.v === 'prices' ? 'ledger' : here.v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
}
function go() {
  const n = parse(), was = here;
  if (n.v === 'add' && n.a === '' && location.hash.startsWith('#add=')) n.v = 'add';
  if (was.v === 'shelf') { shelfAt.y = scrollY; $$('.row').forEach(r => shelfAt.rows[r.dataset.r] = r.scrollLeft); }
  if (/^(load|shelf)=/.test(n.v)) { const code = location.hash.slice(1); history.replaceState(null, '', '#shelf'); here = { v: 'shelf', a: '' }; draw(); takeIn(code); return; }
  here = n; rig?.stop(); rig = null;
  arrive = was.v !== 'b';
  const swap = () => { draw(); if (here.v === 'shelf') { $$('.row').forEach(r => r.scrollLeft = shelfAt.rows[r.dataset.r] || 0); scrollTo(0, shelfAt.y); lastY = scrollY; sweep(); } else scrollTo(0, 0); };
  const focus = () => { const h = was.v === 'b' && here.v === 'shelf' ? $(`[data-b="${was.a}"]`) : $('h1', view); if (h && was.v) { if (h.tagName === 'H1') h.tabIndex = -1; h.focus({ preventScroll: true }); } };
  // the bottle travels between the shelf and its own page
  const tag = id => { const e = id && $(`[data-b="${CSS.escape(id)}"] .btl`); if (e) e.style.viewTransitionName = 'bottle'; return e; };
  if (!document.startViewTransition || calm.matches || !was.v) { swap(); focus(); return; }
  const root = document.documentElement; if (was.v === 'b' && here.v === 'b') root.dataset.dir = ring().indexOf(ring().find(b => b.id === here.a)) === (ring().findIndex(b => b.id === was.a) + 1) % ring().length ? 'next' : 'prev'; else if (here.v === 'b') tag(here.a);
  let back; const tr = document.startViewTransition(() => { swap(); if (was.v === 'b' && here.v !== 'b') back = tag(was.a); });
  tr.ready.catch(() => {}); tr.finished.catch(() => {}).finally(() => { delete root.dataset.dir; if (back) back.style.viewTransitionName = ''; focus(); });
}
addEventListener('hashchange', go);

/* the shelf */
VIEWS.shelf = () => {
  const list = shelf(), c = counts(), open = list.filter(b => b.opened).length, t = tartan(c);
  view.innerHTML = `<div class="mast"${CHAR ? '' : ` style="background-image:url(${t.url});background-size:${t.size}px;image-rendering:pixelated"`}>${LOOKBTN()}<div class="patch"><h1>Wee Dram</h1><p>${list.length ? `${plural(list.length, 'bottle')}, ${open} open` : 'A shelf for your whisky'}</p></div></div>
  ${list.length ? `<div class="find"><input type="search" id="q" placeholder="Do I own it?" aria-label="Search your bottles" autocomplete="off" value="${esc(filter.q)}"><select id="st" aria-label="Which bottles to show"><option value="all">All</option><option value="open">Open</option><option value="sealed">Sealed</option><option value="low">Nearly gone</option></select></div><div class="panels"></div>`
    : `<div class="none"><h2>The shelf is bare</h2><p>Add your first bottle, or fill the shelf with a dozen examples to see how it works. You can clear the examples in one tap.</p><div class="row-btns" style="justify-content:center"><a class="go" href="#add">Add a bottle</a><button class="alt" id="demo">Show me examples</button></div></div>`}`;
  if (!list.length) { $('#demo').onclick = demo; return; }
  $('#st').value = filter.s;
  $('#q').oninput = e => { filter.q = e.target.value; arrive = false; panels(); }; $('#st').onchange = e => { filter.s = e.target.value; arrive = true; panels(); };
  panels();
};
const plainText = s => String(s).normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').toLowerCase();
let arrive = true; // bottles are set down one by one, but not when you only step back from one
function panels() {
  const q = plainText(filter.q).split(/\s+/).filter(Boolean), hit = b => { const t = plainText(`${nameOf(b)} ${b.dist || ''} ${REGIONS[b.region].name}`); return q.every(w => t.includes(w)); };
  const st = { all: () => 1, open: b => b.opened, sealed, low: b => b.opened && b.level / b.size <= .2 }[filter.s];
  const list = shelf().filter(b => st(b) && hit(b)), el = $('.panels');
  el.innerHTML = Object.keys(REGIONS).map(r => {
    const bs = list.filter(b => b.region === r).sort(byName); if (!bs.length) return '';
    return `<section class="panel${bs.length < 7 ? ' half' : ''}" style="${skyOf(r)}${CHAR ? charPanel(r, bs) : ''}"><header><h2>${REGIONS[r].name}</h2><p>${plural(bs.length, 'bottle')}. ${REGIONS[r].line}</p></header>${sceneSVG(r)}<div class="ledge"></div><div class="dim"></div><ul class="row" data-r="${r}">${bs.map((b, i) => `<li style="--i:${i}"><a class="bt" href="#b/${b.id}" data-b="${b.id}">${bottleSVG(b)}${S.tagged && worth(b) ? `<em class="tag">${money(worth(b))}</em>` : ''}<span><b>${esc(b.maker)}</b><i>${esc(b.expr === b.maker ? '' : b.expr)}</i></span></a></li>`).join('')}</ul></section>`;
  }).join('') || `<div class="none"><h2>No, not that one</h2><p>${q.length ? `Nothing on the shelf matches “${esc(filter.q)}”.` : 'No bottles like that just now.'}</p>${q.length ? `<a class="go" href="#add/${encodeURIComponent(filter.q)}">Add it</a>` : ''}</div>`;
  const half = $$('.half', el); if (half.length % 2) half.at(-1).classList.remove('half'); // no gap beside the last one on wide screens
  gather(); wake();
  $$('.panel', el).forEach(p => {
    eyes.observe(p); if (arrive) entrance(p); const row = $('.row', p), me = stack.find(s => s.el === p); let last = 0;
    row.onscroll = () => { const x = row.scrollLeft; me.pan = x / Math.max(1, row.scrollWidth - row.clientWidth); layers(me); nudge((x - last) * .06); last = x; };
    row.onpointermove = e => { if (e.pointerType === 'mouse') nudge(e.movementX * .03); }; // wave the mouse along the shelf
  });
}
// drag the shelf along with a mouse
let drag; addEventListener('pointerdown', e => { const r = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('.row'); if (r) drag = { r, x: e.clientX, s: r.scrollLeft, moved: false }; });
addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; if (drag.moved) drag.r.scrollLeft = drag.s - dx; });
addEventListener('pointerup', () => { if (drag?.moved) addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }), setTimeout(() => dispatchEvent(new Event('x')), 0); drag = null; });
addEventListener('dragstart', e => { if (e.target.closest?.('.row')) e.preventDefault(); });
// poke the wildlife
document.addEventListener('click', e => { const c = e.target.closest?.('.crit'); if (!c) return; c.classList.remove('poke'); c.getBoundingClientRect(); c.classList.add('poke'); setTimeout(() => c.classList.remove('poke'), 3000); play(c.dataset.crit); if (SAYS[c.dataset.crit]) toast(SAYS[c.dataset.crit]); });

function demo() {
  const pick = [['Lagavulin', '16', 60], ['Ardbeg', 'Uigeadail', 100], ['Laphroaig', '10', 30], ['Talisker', '10', 75], ['Highland Park', '12', 100], ['Glenmorangie', 'Original', 45], ['Oban', '14', 12], ['Balvenie', 'DoubleWood 12', 80], ['Glenfarclas', '105', 100], ['Springbank', '10', 55], ['Auchentoshan', 'Three Wood', 90], ['Monkey Shoulder', 'Monkey Shoulder', 40]];
  for (const [m, x, f] of pick) { const b = fromCatalog(CATALOG.find(c => c.maker === m && c.expr === x)); b.id = 'demo-' + uid(); b.level = b.size * f / 100; b.opened = f < 100 ? 1 : 0; b.t = Date.now(); S.bottles.push(b); }
  keep(); draw(); toast('Twelve examples are up. Clear them from the Ledger when you are done.');
}

/* one bottle */
let rig;
const byName = (a, b) => a.maker.localeCompare(b.maker) || (a.age || 99) - (b.age || 99) || a.expr.localeCompare(b.expr);
const ring = () => { const o = Object.keys(REGIONS); return shelf().sort((a, b) => o.indexOf(a.region) - o.indexOf(b.region) || byName(a, b)); }; // the shelf in the order you see it
const COOWORDS = ['Not rated yet', 'One coo. For cooking.', 'Two coos. Fine in company.', 'Three coos. A solid dram.', 'Four coos. Hide it from guests.', 'Five coos. The whole herd.'];
VIEWS.b = id => {
  const b = get(id); if (!b) { view.innerHTML = `<div class="page pad"><h1>That bottle is not here</h1><p class="sub">It may have been removed on this device.</p><p style="margin-top:18px"><a class="go" href="#shelf">Back to the shelf</a></p></div>`; return; }
  const d = distOf(b), r = REGIONS[b.region], rg = ring(), at = rg.indexOf(b), prev = at >= 0 && rg.length > 1 && rg.at(at - 1), next = prev && rg[(at + 1) % rg.length];
  const step = (x, c, w, p) => x ? `<a class="step ${c}" href="#b/${x.id}" aria-label="${w}: ${esc(nameOf(x))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg></a>` : '';
  view.innerHTML = `<article class="one"><div class="stagebox" style="${skyOf(b.region)}${CHAR ? charPanel(b.region, [b]) : ''}">${back(b.finished ? '#ledger' : '#shelf')}<div class="read" aria-live="off"><b></b><span></span><em></em></div>${step(prev, 'prev', 'Previous', 'M15 5l-7 7 7 7')}${step(next, 'next', 'Next', 'M9 5l7 7-7 7')}${sceneSVG(b.region)}<svg id="stage" viewBox="0 0 360 380" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(nameOf(b))}"></svg></div>
  <div class="info"><header><h1>${esc(b.maker)}<small>${esc(b.expr === b.maker ? '' : b.expr)}</small></h1><p class="meta">${[r.name, b.age ? `${b.age} years old` : 'no age given', b.abv ? `${b.abv}%` : ''].filter(Boolean).join(', ')}</p>${d?.say ? `<p class="say">Say it: ${esc(d.say)}</p>` : ''}</header>
  <div class="pourbox" id="pb"></div>
  <section><h2>How many coos?</h2><div class="coos"><div class="c" aria-hidden="true">${`<svg viewBox="-2 0 68 60">${COO}</svg>`.repeat(5)}</div><input type="range" id="coos" min="0" max="5" step="1" value="${b.coos}" aria-label="Rating in coos"></div><p class="coosay"><span id="cs"></span> <button class="plain" id="cz">Clear</button></p></section>
  <section><h2>What it is worth</h2><div class="f"><div class="h"><label class="t" for="worth">Worth now, $</label>${priceBox('worth', b, 'worth', 'enterkeyhint="done" aria-describedby="wsay"')}</div><div class="h"><label class="t" for="paid">Paid, $</label>${priceBox('paid', b, 'paid', 'enterkeyhint="done"')}</div></div><div id="wsay" aria-live="polite"></div></section>
  <section><h2>What is in there?</h2><div class="tags">${TAGS.map(t => `<label><input type="checkbox" value="${esc(t)}"${b.tags.includes(t) ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></section>
  <section><h2><label for="notes">Notes</label></h2><textarea id="notes" placeholder="Who gave it to you, what it went with, whether you would buy it again.">${esc(b.notes)}</textarea></section>
  ${d ? `<section><h2>${esc(d.name)}</h2><p>${esc([d.fact, `Founded in ${d.year}.`].filter(Boolean).join(' '))}</p><p style="margin-top:8px"><a href="#map/${encodeURIComponent(d.name)}">See it on the map</a></p></section>` : ''}
  <section id="hist"></section>
  <section><dl class="facts">${b.bought ? `<dt>Bought</dt><dd>${day(b.bought + 'T12:00')}</dd>` : ''}<dt>Bottle</dt><dd>${b.size} ml</dd><dt>Seal</dt><dd>${b.opened > 1 ? `Opened ${day(b.opened)}` : b.opened ? 'Open' : 'Unopened'}</dd>${b.finished ? `<dt>Finished</dt><dd>${day(b.finished)}</dd>` : ''}</dl></section>
  <div class="row-btns"><a class="alt" href="#edit/${b.id}">Edit</a><button class="alt" id="again">Add another</button>${b.finished ? '<button class="alt" id="un">Put it back on the shelf</button>' : ''}<button class="plain" id="rm">Remove</button></div></div></article>`;
  const coo = () => { const n = +$('#coos').value; $$('.coos svg').forEach((s, i) => s.classList.toggle('y', i < n)); $('#cs').textContent = COOWORDS[n]; $('#cz').hidden = !n; $('#coos').setAttribute('aria-valuetext', n ? `${n} out of 5 coos` : 'Not rated'); };
  coo(); $('#coos').oninput = coo; $('#cz').onclick = () => { $('#coos').value = 0; coo(); $('#coos').onchange(); $('#coos').focus(); }; $('#coos').onchange = () => { b.coos = +$('#coos').value; touch(b); if (b.coos === 5) play('coo'); };
  $$('.tags input').forEach(i => i.onchange = () => { b.tags = $$('.tags input:checked').map(x => x.value); touch(b); });
  for (const el of [$('#worth'), $('#paid')]) { el.onchange = () => { savePrice(el, b); worthSay(b); }; el.onkeydown = e => { if (e.key === 'Enter') el.blur(); }; }
  let nt; const saveNotes = () => { clearTimeout(nt); const v = $('#notes')?.value; if (v != null && v !== b.notes) { b.notes = str(v, 4000); touch(b); } }; $('#notes').oninput = () => { clearTimeout(nt); nt = setTimeout(saveNotes, 500); }; $('#notes').onblur = saveNotes;
  $('#again').onclick = () => { const n = clean({ ...b, id: uid(), level: b.size, opened: 0, finished: 0, pours: [], boxed: false, bought: '' }); touch(n); toast(`Another ${b.maker} is on the shelf.`); location.hash = '#b/' + n.id; };
  if ($('#un')) $('#un').onclick = () => { b.finished = 0; touch(b); draw(); };
  $('#rm').onclick = () => ask(`<h2>Remove ${esc(nameOf(b))}?</h2><p>This takes the bottle and its history out of your collection. If you drank it, finish it instead and it stays in the angels' share.</p><div class="row-btns"><button class="go" id="yes">Remove it</button><button class="alt" data-x>Keep it</button></div>`, d => $('#yes', d).onclick = () => { d.close(); b.gone = true; touch(b); toast(`${b.maker} is off the shelf.`); location.hash = '#shelf'; });
  rig = pourRig(b);
  // swipe the scenery (not the bottle, that one pours) to go along the shelf
  const box = $('.stagebox'); let sx = null, sy; box.onpointerdown = e => { sx = e.target.closest('#grab,.step,.back') ? null : e.clientX; sy = e.clientY; };
  box.onpointerup = e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - sy) * 1.4) $(dx < 0 ? '.step.next' : '.step.prev')?.click(); };
};
addEventListener('keydown', e => { if (here.v === 'b' && /^Arrow(Left|Right)$/.test(e.key) && !e.target.closest?.('input,textarea,select,dialog')) $(e.key === 'ArrowRight' ? '.step.next' : '.step.prev')?.click(); });
function history_(b) { const h = $('#hist'); if (h) h.innerHTML = b.pours.length ? `<h2>Drams from this bottle</h2><ul class="log">${b.pours.slice(-8).reverse().map(p => `<li><span>${day(p.t)}</span><span>${oz(p.ml)} oz</span></li>`).join('')}</ul>` : ''; }

function worthSay(b) {
  const el = $('#wsay'); if (!el) return; const u = usual(b), w = worth(b), p = b.price, own = b.worths.filter(x => x.v != null), say = [];
  if (noted(b) != null) { if (u) say.push(`The usual US shop price is about ${money(u)}.`); } else say.push(u ? `A full bottle usually sells for about ${money(u)} in the US. That is a rough guide: if you know better, type it in.` : 'There is no usual price for this one. Type in what a full bottle would cost today.');
  if (w && !b.finished) { if (b.level < b.size) say.push(`What is left in it is worth ${about(b, inside(b))}.`); if (b.level >= 1.5 * OZ) say.push(`A 1.5 oz dram comes to ${about(b, w * 1.5 * OZ / b.size)}.`); if (p != null) say.push(Math.round(w) === Math.round(p) ? 'A full one is worth what you paid.' : `A full one is worth ${about(b, Math.abs(w - p))} ${w > p ? 'more' : 'less'} than you paid.`); }
  el.innerHTML = `<p>${say.join(' ')}</p>${own.length > 1 ? `<ul class="log">${own.slice(-6).reverse().map(x => `<li><span>${day(x.t)}</span><span>${money(x.v)}</span></li>`).join('')}</ul>` : ''}`;
}

/* pouring: the bottle leans until the whisky reaches the lip; how much is left decides how far that is */
const OZ = 29.574;
const pourWord = ml => ml < 20 ? 'a wee nip' : ml < 38 ? 'a wee dram' : ml < 56 ? 'a proper dram' : ml < 80 ? 'a generous dram' : ml < 110 ? 'a dad dram' : 'that is a breakfast';
function pourRig(b) {
  const st = $('#stage'), L = lookOf(b), s = SHAPES[L.shape], K = 1.16, base = 348, rest = { x: 112, y: base - (254 - s.top) * K }, lip = { x: 276, y: 178 }, GX = 292, GK = 1.36, GY = base - 92 * GK;
  let k = 0, hold = false, glass = 0, entry = null, ang = 0, phi = 0, pv = 0, raf = 0, last = 0, glugT = 0, goal = 90, target = 0, swig = 0, dead = false;
  st.innerHTML = `<g id="gl" transform="translate(${GX} ${GY}) scale(${GK})"><clipPath id="gc"><path d="${DRAM.in}"/></clipPath><path d="${DRAM.path}" fill="#fff" fill-opacity=".34"/><g clip-path="url(#gc)"><path id="gw" fill="${WHISKY[b.color]}"/></g><path d="M-17 34C-19 48-14 58-9 62" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="${DRAM.path}" fill="none" stroke="${CHAR ? '#d9e2df' : '#5d7d86'}" stroke-width="${CHAR ? .8 : 1.5}"/>${CHAR ? charGlass() : ''}</g><path id="jet" fill="none" stroke="${WHISKY[b.color]}" stroke-linecap="round"/><g id="grab"><rect x="-10" y="-20" width="120" height="290" fill="transparent"/>${b.boxed ? boxArt(b) : bottleArt(b, { lq: true })}</g><g id="corkrest"></g>`;
  const G = $('#grab'), gl = $('#gl'), lq = $('.lq', G), gw = $('#gw'), jet = $('#jet'), rd = $('.read'), pb = $('#pb');
  const frac = () => b.level / b.size;
  const lean = () => { for (let a = 40; a < 140; a += 2) { const r = a * Math.PI / 180, lipDown = (50 + s.cap) * Math.sin(r) + s.top * Math.cos(r); if (surfaceAt(s.pts, s.vol, frac(), a) <= lipDown) return a + 5; } return 140; };
  const place = () => {
    const e = k * k * (3 - 2 * k), x = rest.x + (lip.x - rest.x) * e, y = rest.y + (lip.y - rest.y) * e - Math.sin(e * Math.PI) * 26; ang = e * goal;
    G.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${K}) translate(-50 ${-s.top})`);
    if (lq) { const a = ang + phi, t = surfaceAt(s.pts, s.vol, frac(), a), r = a * Math.PI / 180, n = [Math.sin(r), Math.cos(r)], d = [n[1], -n[0]], p = (u, v) => `${(n[0] * (t + v) + d[0] * u).toFixed(1)} ${(n[1] * (t + v) + d[1] * u).toFixed(1)}`, w = Math.min(3, Math.abs(pv) * .8);
      const mid = 50 * d[0] + 130 * d[1]; let q = ''; for (let u = -80; u <= 80; u += 10) q += (q ? 'L' : 'M') + p(mid + u, Math.sin(u / 11 + last / 90) * w); lq.setAttribute('d', q + `L${p(mid + 80, 400)}L${p(mid - 80, 400)}Z`); }
    const gh = surfaceAt(DRAM.pts, DRAM.vol, Math.min(.96, glass / 190), 0); gw.setAttribute('d', `M-40 ${gh}H40V90H-40Z`);
  };
  const flow = () => hold && k > .96 && b.level > 0 && glass < 150;
  const step = now => {
    if (dead) return; const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; const was = ang;
    k += (target - k) * Math.min(1, dt * (calm.matches ? 30 : 7)); if (Math.abs(target - k) < .004) k = target;
    if (target) goal += (lean() - goal) * Math.min(1, dt * 6);
    if (flow()) { const ml = Math.min(b.level, 26 * dt, 150 - glass); b.level -= ml; glass += ml; if (now - glugT > 170) { glugT = now; play('glug', .85 + glass / 220 + Math.random() * .1); navigator.vibrate?.(8); }
      const r = ang * Math.PI / 180, lx = lip.x + s.cap * K * Math.cos(r) + 1, ly = lip.y + s.cap * K * Math.sin(r), top = GY + GK * surfaceAt(DRAM.pts, DRAM.vol, Math.min(.96, glass / 190), 0);
      jet.setAttribute('d', `M${lx} ${ly}Q${GX - 1} ${ly + 5} ${GX} ${ly + 26}V${top + 3}`); jet.setAttribute('stroke-width', 4.200 + Math.sin(now / 40) * .6); jet.style.opacity = 1; show(); if (b.level <= 0) release(); }
    else jet.style.opacity = 0;
    place(); pv += (-(ang - was) * .5 - phi * .06) * 1; pv *= .9; phi = calm.matches ? 0 : Math.max(-26, Math.min(26, phi + pv));
    if (hold || k !== target || Math.abs(pv) > .02 || Math.abs(phi) > .05) raf = requestAnimationFrame(step); else { raf = 0; if (!target) $('.cork', G) && ($('.cork', G).style.visibility = glass ? 'hidden' : ''); }
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const show = () => { rd.classList.toggle('show', glass > 0); $('b', rd).textContent = oz(glass) + ' oz'; $('span', rd).textContent = pourWord(glass); $('em', rd).textContent = worth(b) ? about(b, worth(b) * glass / b.size) : ''; const g = $('.gauge i'); if (g) g.style.width = frac() * 100 + '%'; };
  const press = () => { if (hold || !b.opened || b.boxed || b.finished || b.level <= 0) return; hold = true; target = 1; goal = lean(); if (!glass) entry = null; const c = $('.cork', G); if (c) c.style.visibility = 'hidden'; run(); };
  const release = () => { if (!hold) return; hold = false; target = 0; run(); if (!glass) return;
    if (!entry) { entry = { t: Date.now(), ml: 0 }; b.pours.push(entry); } entry.ml = Math.round(glass); b.level = Math.max(0, Math.round(b.level * 10) / 10); if (b.level < 1) b.level = 0; touch(b); play('clink'); panel(); };
  const holdable = el => { el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} press(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, release); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }); el.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); } }); el.addEventListener('blur', release); };
  function panel(msg) {
    worthSay(b);
    const left = Math.round(b.level / (1.5 * OZ)), pct = Math.round(frac() * 100), bar = `<div class="gauge" role="img" aria-label="${pct} percent left"><i style="width:${pct}%"></i></div>`;
    if (b.finished) { pb.innerHTML = `<p>Finished ${day(b.finished)}. The angels have it now.</p>`; return; }
    if (b.boxed) { pb.innerHTML = `<button class="go" id="act">Take it out of the box</button>${bar}<p>Still in its box.</p>`; $('#act').onclick = unbox; return; }
    if (!b.opened) { pb.innerHTML = `<button class="go" id="act">Pull the cork</button>${bar}<p>Unopened, all ${b.size} ml of it.</p>`; $('#act').onclick = cork; return; }
    if (b.level <= 0) { pb.innerHTML = `<div class="last"><h2>That was the last of it</h2><p>Every cask loses a little to the angels. They would like the bottle too.</p><div class="row-btns"><button class="go" id="act">Send it to the angels</button>${glass ? '<button class="plain" id="undo">Pour it back</button>' : ''}</div></div>`; $('#act').onclick = ascend; if ($('#undo')) $('#undo').onclick = undo; return; }
    pb.innerHTML = `<button class="go" id="hold">${glass ? 'Hold for a wee bit more' : 'Hold to pour'}</button>${glass ? `<div class="row-btns"><button class="alt" id="drink">Drink it</button><button class="plain" id="undo">Pour it back</button></div>` : ''}${bar}<p>${msg || (left ? `About ${plural(left, 'dram')} left.` : 'One last sip left.')} ${glass ? '' : `<button class="plain" id="quick">Pour 1.5 oz for me</button>`}</p>`;
    holdable($('#hold')); if ($('#drink')) $('#drink').onclick = drink; if ($('#undo')) $('#undo').onclick = undo;
    if ($('#quick')) $('#quick').onclick = () => { press(); const t = setInterval(() => { if (dead || !hold || glass >= 1.5 * OZ) { clearInterval(t); release(); } }, 30); };
    history_(b);
  }
  const undo = () => { b.level = Math.min(b.size, b.level + glass); b.pours = b.pours.filter(p => p !== entry); glass = 0; entry = null; touch(b); show(); run(); panel(); };
  const drink = () => { if (swig) return; swig = 1; const from = glass, t0 = performance.now(), dur = calm.matches ? 1 : 1500; play('clink');
    const f = t => { if (dead) return; const u = Math.min(1, (t - t0) / dur), up = Math.sin(Math.min(1, u * 1.15) * Math.PI); glass = from * (1 - Math.min(1, Math.max(0, (u - .25) / .4))); gl.setAttribute('transform', `translate(${GX - up * 60} ${GY - up * 120}) rotate(${-up * 62}) scale(${GK})`); place(); if (u < 1) requestAnimationFrame(f); else { swig = 0; glass = 0; entry = null; gl.setAttribute('transform', `translate(${GX} ${GY}) scale(${GK})`); rd.classList.remove('show'); const c = $('.cork', G); if (c) c.style.visibility = ''; place(); panel(); toast('Slàinte mhath! Say it: SLAN-cha VA. Good health.'); } }; requestAnimationFrame(f); };
  const cork = () => { play('pop'); navigator.vibrate?.(30); b.opened = Date.now(); touch(b); const c = $('.cork', G); const done = () => { if (dead) return; rig = null; stop(); rig = pourRig(b); toast('Open. Best enjoyed soon, or slowly.'); };
    if (calm.matches || !c?.animate) return done(); c.style.transformBox = 'fill-box'; c.animate([{ transform: 'none' }, { transform: 'translate(0,-5px)', offset: .12 }, { transform: 'translate(34px,-120px) rotate(240deg)', offset: .5, easing: 'ease-in' }, { transform: 'translate(96px,120px) rotate(560deg)' }], { duration: 900, easing: 'ease-out' }).finished.then(done, done); };
  const unbox = () => { b.boxed = false; touch(b); const bx = $('.box', G); const done = () => { if (dead) return; stop(); rig = pourRig(b); }; if (calm.matches || !bx) return done();
    bx.insertAdjacentHTML('beforebegin', `<g class="rise">${bottleArt(b)}</g>`); hiss_(); bx.style.transformBox = 'fill-box'; bx.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px)', offset: .15 }, { transform: 'translateY(300px)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.5,0,.8,.6)' }).finished.then(done, done); };
  const hiss_ = () => { if (S.sound) try { hiss(.5, 1500, .12); } catch {} };
  const ascend = () => { b.finished = Date.now(); b.level = 0; touch(b); play('harp'); const done = () => { if (dead) return; toast(`${b.maker} has joined the angels' share.`); location.hash = '#ledger'; }; glass = 0; place();
    if (calm.matches) return done(); G.insertAdjacentHTML('afterbegin', wings()); G.animate([{ translate: '0 0' }, { translate: '0 10px', offset: .12 }, { translate: '20px -560px' }], { duration: 2600, easing: 'ease-in' }).finished.then(done, done); };
  const stop = () => { dead = true; cancelAnimationFrame(raf); };
  holdable(G); G.style.touchAction = b.opened && !b.boxed && !b.finished ? 'none' : 'pan-y'; G.addEventListener('click', () => { if ((!b.opened || b.boxed) && !b.finished) $('#act')?.click(); });
  place(); panel(); pv = calm.matches ? 0 : 3; run(); history_(b);
  return { stop };
}
const wings = () => `<g fill="#fff" stroke="#b9c9d6" stroke-width="1.500"><path class="wing" d="M24 130C0 96-40 92-62 108c10 2 16 6 18 10-8 0-14 2-20 6 10 2 16 6 20 12-6 0-10 2-14 6 24 14 58 14 82 4z"/><path class="wing r" d="M76 130c24-34 64-38 86-22-10 2-16 6-18 10 8 0 14 2 20 6-10 2-16 6-20 12 6 0 10 2 14 6-24 14-58 14-82 4z"/></g><ellipse cx="50" cy="-6" rx="20" ry="6" fill="none" stroke="#ffe07a" stroke-width="4"/>`;

/* add: look it up first */
VIEWS.add = q0 => {
  view.innerHTML = `<div class="page pad"><h1>What did you get?</h1><p class="sub">Type a name. Most well known bottles are here and fill themselves in.</p><div style="margin-top:18px"><input id="aq" type="search" autocomplete="off" aria-label="Whisky name" placeholder="Lagavulin 16" value="${esc(q0)}" style="width:100%;min-height:56px;padding:0 18px;border:2px solid var(--ink);border-radius:12px;font-size:20px;background:var(--field)"></div><ul class="hits"></ul><p><a class="alt" id="byhand" href="#edit">Fill it in by hand</a></p></div>`;
  const inp = $('#aq'), run = () => {
    const q = plainText(inp.value).split(/\s+/).filter(Boolean), own = b => shelf().filter(x => x.maker === b.maker && x.expr === b.expr).length;
    const hits = q.length ? CATALOG.filter(c => { const t = plainText(`${c.maker} ${c.expr} ${c.age || ''} ${c.dist || ''}`); return q.every(w => t.includes(w)); }).slice(0, 14) : [];
    const more = q.length ? DISTILLERIES.filter(d => q.every(w => plainText(d.name).includes(w))).slice(0, 4) : [];
    $('.hits').innerHTML = hits.map(c => { const n = own(c); return `<li><button data-c="${c.i}">${bottleSVG({ ...c, size: 750, level: 750 })}<span><b>${esc(nameOf(c))}</b>${REGIONS[c.region].name}${c.abv ? `, ${c.abv}%` : ''}${c.usd ? `, about ${money(c.usd)}` : ''}${n ? `<br><span class="own">You have ${n === 1 ? 'this one' : n}</span>` : ''}</span></button></li>`; }).join('') + more.map(d => `<li><button data-d="${esc(d.name)}">${bottleSVG({ maker: d.name, expr: '', look: LOOKS[d.name], color: 2, size: 750, level: 750 })}<span><b>Another ${esc(d.name)}</b>You fill in which one</span></button></li>`).join('');
    $('#byhand').href = '#edit/new:' + encodeURIComponent(inp.value.trim());
  };
  inp.oninput = run; run(); if (!q0 && matchMedia('(pointer:fine)').matches) inp.focus();
  $('.hits').onclick = e => { const x = e.target.closest('button'); if (!x) return; location.hash = x.dataset.c ? '#edit/c:' + x.dataset.c : '#edit/d:' + encodeURIComponent(x.dataset.d); };
};
const LABELS = ['f3eee2 1d2329', 'f3eee2 7a1f2b', 'f3eee2 1f3f63', 'f3eee2 1e5a38', '1b1b1e e8c46a', '1b1b1e e8ecec', '1f3a63 f0ead8', '7a1f2b f0e0b8', '1e5a38 f0e6c8', 'f3a81f 24304a', 'b3202a ffffff', 'd9d2c0 3a2a1c'];
VIEWS.edit = a => {
  let b, isNew = true; const m = a.match(/^(c|d|new):(.*)$/s);
  if (m?.[1] === 'c' && CATALOG[+m[2]]) b = fromCatalog(CATALOG[+m[2]]);
  else if (m?.[1] === 'd') { const d = DISTILLERIES.find(d => d.name === m[2]); b = clean({ maker: m[2], dist: m[2], region: d?.region, smoke: d?.smoke, rich: d?.rich, look: LOOKS[m[2]] || 'round clear f3eee2 1d2329 2a2a2a', color: 2 }); }
  else if (get(a)) { b = { ...get(a) }; isNew = false; } else b = clean({ maker: m ? m[2] : '', region: 'speyside', look: 'round clear f3eee2 1d2329 2a2a2a', color: 2 });
  const L = lookOf(b), lk = { shape: L.shape, glass: L.glass, label: `${L.bg.slice(1)} ${L.ink.slice(1)}`, cap: L.cap.slice(1) }, labels = LABELS.includes(lk.label) ? LABELS : [lk.label, ...LABELS];
  const swatches = (n, list, cur, f) => list.map((v, i) => `<label><input type="radio" name="${n}" value="${esc(v)}"${String(v) === String(cur) ? ' checked' : ''} aria-label="${n} ${i + 1}">${f(v)}</label>`).join('');
  view.innerHTML = `<div class="page pad"><h1>${isNew ? 'Add a bottle' : 'Edit bottle'}</h1><div class="preview"></div><form class="f" novalidate>
  <div><label class="t" for="maker">Distillery or brand</label><input id="maker" name="maker" list="mk" required autocomplete="off" value="${esc(b.maker)}"><datalist id="mk">${[...new Set([...Object.keys(LOOKS), ...DISTILLERIES.map(d => d.name)])].sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist><p class="err" id="e1" hidden>Give it a name so you can find it again.</p></div>
  <div><label class="t" for="expr">Which one</label><input id="expr" name="expr" autocomplete="off" placeholder="16, Port Cask, Batch 12" value="${esc(b.expr)}"></div>
  <div class="h"><label class="t" for="age">Age in years</label><input id="age" name="age" type="number" inputmode="numeric" min="1" max="100" value="${b.age ?? ''}"></div>
  <div class="h"><label class="t" for="abv">Strength, %</label><input id="abv" name="abv" type="number" inputmode="decimal" step="any" min="1" max="96" value="${b.abv ?? ''}"></div>
  <div class="h"><label class="t" for="region">Comes from</label><select id="region" name="region">${Object.entries(REGIONS).map(([k, r]) => `<option value="${k}"${k === b.region ? ' selected' : ''}>${r.name}</option>`).join('')}</select></div>
  <div class="h"><label class="t" for="size">Bottle, ml</label><input id="size" name="size" type="number" inputmode="numeric" min="20" max="6000" value="${b.size}"></div>
  <label class="chk"><input type="checkbox" name="open"${b.opened ? ' checked' : ''}> It is open</label>
  <div id="lv"><label class="lab" for="level">How much is left</label><input id="level" name="level" type="range" min="0" max="100" value="${Math.round(b.level / b.size * 100)}"><div class="ends"><span>Empty</span><output for="level"></output><span>Full</span></div></div>
  <label class="chk"><input type="checkbox" name="boxed"${b.boxed ? ' checked' : ''}> Keep it in its box</label>
  <div><label class="lab" for="smoke">Smoke</label><input id="smoke" name="smoke" type="range" min="0" max="5" value="${b.smoke}"><div class="ends"><span>None</span><span>Bonfire</span></div></div>
  <div><label class="lab" for="rich">Body</label><input id="rich" name="rich" type="range" min="0" max="5" value="${b.rich}"><div class="ends"><span>Light</span><span>Rich</span></div></div>
  <fieldset><legend>Whisky color</legend><div class="sw">${swatches('color', WHISKY.map((_, i) => i), b.color, v => `<span style="--c:${WHISKY[v]}"></span>`)}</div></fieldset>
  <fieldset><legend>Bottle shape</legend><div class="sw">${swatches('shape', Object.keys(SHAPES), lk.shape, v => `<span>${bottleSVG({ maker: '', expr: '', look: `${v} clear f3eee2 f3eee2 2a2a2a`, color: 2, size: 100, level: 80 })}</span>`)}</div></fieldset>
  <fieldset><legend>Glass</legend><div class="sw">${swatches('glass', Object.keys(GLASS), lk.glass, v => `<span style="--c:${GLASS[v].c}"></span>`)}</div></fieldset>
  <fieldset><legend>Label</legend><div class="sw">${swatches('label', labels, lk.label, v => `<span style="--c:#${v.slice(0, 6)};color:#${v.slice(7)}">A</span>`)}</div></fieldset>
  <div class="h"><label class="t" for="price">Paid, $</label><input id="price" name="price" type="number" inputmode="decimal" step="any" min="0" value="${b.price ?? ''}"></div>
  <div class="h"><label class="t" for="bought">Bought on</label><input id="bought" name="bought" type="date" value="${b.bought}"></div>
  <div class="row-btns"><button class="go">${isNew ? 'Put it on the shelf' : 'Save changes'}</button><a class="plain" style="display:inline-flex;align-items:center" href="${isNew ? '#add' : '#b/' + b.id}">Cancel</a></div></form></div>`;
  const f = $('form'), prev = $('.preview');
  const gather = () => { const d = new FormData(f), g = n => d.get(n), size = num(g('size'), 20, 6000, 750), open = !!g('open'), maker = g('maker').trim(), dist = DISTILLERIES.find(x => x.name.toLowerCase() === maker.toLowerCase())?.name || (maker === b.maker ? b.dist : null);
    const pct = +g('level'), keepLevel = !isNew && open && !!b.opened && size === b.size && pct === Math.round(b.level / b.size * 100); // the slider is coarser than the pours
    return clean({ ...b, maker, expr: g('expr').trim(), age: g('age'), abv: g('abv'), region: g('region'), dist, size, opened: open ? b.opened || (isNew ? 1 : Date.now()) : 0, level: keepLevel ? b.level : open ? size * pct / 100 : size, boxed: !!g('boxed'), smoke: g('smoke'), rich: g('rich'), color: g('color'), look: `${g('shape')} ${g('glass')} ${g('label')} ${lk.cap}`, price: g('price'), bought: g('bought') }); };
  const show = () => { const n = gather(); if (prev.dataset.r !== n.region) { prev.dataset.r = n.region; prev.style.cssText = skyOf(n.region); prev.innerHTML = sceneSVG(n.region) + '<div></div>'; } prev.lastChild.innerHTML = bottleSVG(n); $('#lv').hidden = !n.opened; $('output', f).textContent = Math.round(n.level / n.size * 100) + '%'; };
  $('#maker').onchange = () => { const v = $('#maker').value.trim(), d = DISTILLERIES.find(x => x.name.toLowerCase() === v.toLowerCase()); if (d && isNew) { $('#region').value = d.region; $('#smoke').value = d.smoke; $('#rich').value = d.rich; } show(); };
  f.oninput = show; show();
  f.onsubmit = e => { e.preventDefault(); const n = gather(); $('#e1').hidden = !!n.maker; if (!n.maker) { $('#maker').setAttribute('aria-invalid', 'true'); $('#maker').focus(); return; }
    if (isNew) { n.id = uid(); touch(n); play('clink'); toast(`${n.maker} is on the shelf.`); } else { Object.assign(get(b.id), n); touch(get(b.id)); toast('Saved.'); }
    location.hash = '#b/' + n.id; };
};

/* the map */
const AREAS = { // rough outlines, drawn over the coast: [lon, lat]
  lowland: [[-4.95,55.93],[-4.4,56.02],[-3.9,56.2],[-3.3,56.42],[-2.9,56.47],[-1.5,56.6],[-1.5,54.4],[-5.4,54.4],[-5.4,55.1],[-4.95,55.35]],
  island: [[[-7.9,56.7],[-6.95,56.7],[-6.95,57.72],[-6.1,57.95],[-6.1,58.7],[-7.9,58.7]],[[-6.95,56.95],[-5.9,56.98],[-5.62,57.24],[-5.72,57.3],[-5.93,57.36],[-5.93,57.75],[-6.95,57.75]],[[-7.2,56.15],[-5.6,56.28],[-5.63,56.46],[-5.98,56.61],[-6.1,56.7],[-7.2,56.7]],[[-6.4,55.96],[-6.08,55.85],[-6.03,55.7],[-5.7,55.7],[-5.5,56.25],[-6.4,56.2]],[[-5.45,55.38],[-5.02,55.38],[-5.02,55.76],[-5.45,55.76]],[[-3.6,58.7],[-2.2,58.7],[-2.2,59.45],[-3.6,59.45]]],
  islay: [[-6.7,55.5],[-5.95,55.5],[-6.03,55.7],[-6.09,55.86],[-6.12,55.97],[-6.7,55.97]],
  campbeltown: [[-5.9,55.25],[-5.4,55.25],[-5.4,55.5],[-5.9,55.5]],
  speyside: [[-3.8,57.75],[-2.86,57.75],[-2.86,57.42],[-3.05,57.2],[-3.6,57.2],[-3.72,57.42]],
};
const MAPV = [0, 0, 345, 480];
VIEWS.map = a => {
  const own = {}; for (const b of shelf()) if (b.dist) (own[b.dist] ??= []).push(b);
  const d0 = DISTILLERIES.find(d => d.name === a); let region = d0 ? d0.region : AREAS[a] || a === 'highland' ? a : '', dist = d0?.name || '', vb = [...MAPV], anim;
  const area = pts => 'M' + pts.map(([x, y]) => `${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)}`).join('L') + 'Z', path = k => Array.isArray(AREAS[k][0][0]) ? AREAS[k].map(area).join('') : area(AREAS[k]);
  view.innerHTML = `<div class="mapgrid"><div class="mapbox"><svg id="map" viewBox="${vb.join(' ')}" role="img" aria-label="Map of Scotland's distilleries"><defs><clipPath id="land"><path d="${LAND}"/></clipPath></defs><path class="c1" d="${LAND}" fill="none" stroke="#b3d7df" stroke-width="9" stroke-linejoin="round"/><path class="c2" pathLength="1" d="${LAND}" fill="none" stroke="#98c7d2" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#land)"><path class="ra" data-r="highland" d="M-50-50H400V560H-50Z" fill="${yarn('highland')}"/>${['lowland', 'island', 'islay', 'campbeltown', 'speyside'].map(k => `<path class="ra" data-r="${k}" d="${path(k)}" fill="${yarn(k)}"/>`).join('')}</g><g id="dots" class="fresh"></g></svg><button class="zoomout" hidden>All of Scotland</button></div><div class="page pad" id="mi"></div></div>`;
  const map = $('#map'), seen = r => DISTILLERIES.filter(d => d.region === r);
  function dots() {
    const w = vb[2], z = w / 345, list = region ? seen(region) : DISTILLERIES, R = region ? w * .017 : 3.1, P = list.map(d => ({ d, x: mapX(d.lon), y: mapY(d.lat) }));
    if (region) for (let n = 0; n < 60; n++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const p = P[i], q = P[j], dx = q.x - p.x || .01, dy = q.y - p.y || .013, g = Math.hypot(dx, dy), need = R * 2.7; if (g < need) { const m = (need - g) / 2 / g; p.x -= dx * m; p.y -= dy * m; q.x += dx * m; q.y += dy * m; } }
    P.sort((p, q) => (own[p.d.name]?.length || 0) - (own[q.d.name]?.length || 0));
    $('#dots').innerHTML = P.map(({ d, x, y }, i) => { const n = own[d.name]?.length || 0, on = d.name === dist; return `<g data-d="${esc(d.name)}" style="--i:${Math.max(0, i - P.length + Object.keys(own).length)}"><circle class="${n ? 'mine' : 'dot'}${on ? ' pickd' : ''}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(n ? R * (region ? 1.35 : 1.5 + Math.min(n, 6) * .22) : region ? R * .8 : R * .5).toFixed(2)}" stroke-width="${(on ? R * .55 : R * .22).toFixed(2)}"/>${n > 1 && region ? `<text x="${x}" y="${y + R * .55}" font-size="${R * 1.6}" text-anchor="middle" style="fill:#12262f;stroke:none">${n}</text>` : ''}</g>`; }).join('')
      + (region ? names(P.filter(p => own[p.d.name] || p.d.name === dist), P, R, w) : '');
  }
  // each name goes right, left, under or over its dot: the first place that is free
  // each name tries eight places around its dot; going round a few times lets neighbors make room for one another
  let pen;
  function names(list, P, R, w) {
    const F = w * .042; pen ??= document.createElement('canvas').getContext('2d'); pen.font = `400 100px ${getComputedStyle(map).getPropertyValue('--disp')}`;
    const dotsAt = P.filter(p => own[p.d.name]).map(p => [p.x - R * 1.2, p.y - R * 1.2, p.x + R * 1.2, p.y + R * 1.2]);
    const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const L = list.map(({ d, x, y }) => { const len = pen.measureText(d.name).width / 100 * F, up = y - R * 1.7, dn = y + R * 1.4 + F * .85, mid = y + F * .32;
      const at = [[x + R * 1.7, mid], [x - R * 1.7 - len, mid], [x - len / 2, dn], [x - len / 2, up], [x + R * .7, dn], [x - R * .7 - len, dn], [x + R * .7, up], [x - R * .7 - len, up]];
      return { d, k: 0, at: at.map(([a, b]) => ({ a, b, q: [a - F * .1, b - F * .85, a + len + F * .1, b + F * .28] })) }; });
    for (let n = 0; n < 8; n++) for (const l of L) { let least = Infinity; l.at.forEach(({ q }, k) => { let c = k * F * F * .02; for (const t of dotsAt) c += over(q, t) * 3; for (const m of L) if (m !== l) c += over(q, m.at[m.k].q) * 2; if (q[0] < vb[0] || q[2] > vb[0] + w) c += F * F * 20; if (c < least) { least = c; l.k = k; } }); }
    return L.map(({ d, k, at }) => `<text x="${at[k].a.toFixed(2)}" y="${at[k].b.toFixed(2)}" font-size="${F}" stroke-width="${w * .011}">${esc(d.name)}</text>`).join('');
  }
  function zoom() {
    $('#dots').classList.add('fresh');
    let to = MAPV; if (region) { const p = seen(region).filter(d => d.name !== 'Speyside').map(d => [mapX(d.lon), mapY(d.lat)]), x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1])), s = Math.max((x1 - x0) * 1.5, (y1 - y0) * 1.3 * .8, 15); to = [(x0 + x1) / 2 - s / 2, (y0 + y1) / 2 - s * .6, s, s * 1.2]; }
    const from = [...vb], t0 = performance.now(), dur = calm.matches ? 1 : 520; cancelAnimationFrame(anim); $('.zoomout').hidden = !region; $$('.ra').forEach(p => p.style.opacity = !region || p.dataset.r === region ? 1 : .35); $('#dots').innerHTML = '';
    const f = t => { if (!map.isConnected) return; const u = Math.min(1, (t - t0) / dur), e = 1 - (1 - u) ** 3; vb = from.map((v, i) => v + (to[i] - v) * e); map.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' ')); map.style.setProperty('--z', ((vb[2] / MAPV[2]) ** .75).toFixed(3)); if (u < 1) anim = requestAnimationFrame(f); else dots(); }; anim = requestAnimationFrame(f);
  }
  function info() {
    const mi = $('#mi'), c = counts();
    const card = () => { const d = DISTILLERIES.find(x => x.name === dist); if (!d) return ''; const bs = own[d.name] || []; return `<div class="dcard"><h2>${esc(d.name)}</h2>${d.say ? `<p class="say" style="margin:0">Say it: ${esc(d.say)}</p>` : ''}<p>${d.fact ? esc(d.fact) + ' ' : ''}Founded in ${d.year}.</p>${bs.length ? `<ul class="log">${bs.map(b => `<li><a href="#b/${b.id}">${esc(nameOf(b))}</a><span>${b.opened ? Math.round(b.level / b.size * 100) + '% left' : 'Unopened'}</span></li>`).join('')}</ul>` : `<p>None of yours come from here yet.</p>`}<p><a class="alt" href="#edit/d:${encodeURIComponent(d.name)}">Add one from here</a></p></div>`; };
    if (region) { const list = seen(region).sort((p, q) => (own[q.name]?.length || 0) - (own[p.name]?.length || 0) || p.name.localeCompare(q.name)), n = list.filter(d => own[d.name]).length;
      mi.innerHTML = `<h1>${REGIONS[region].name}</h1><p class="sub">${REGIONS[region].line}. You have bottles from ${n} of its ${plural(list.length, 'distiller').replace(/distillers?$/, list.length === 1 ? 'distillery' : 'distilleries')} on this map.</p>${card()}<div class="names">${list.map(d => `<button data-n="${esc(d.name)}" class="${own[d.name] ? 'has' : ''}"${d.name === dist ? ' aria-current="true"' : ''}>${esc(d.name)}</button>`).join('')}</div>`;
    } else { const n = Object.keys(own).length, got = Object.keys(REGIONS).filter(r => c[r]);
      mi.innerHTML = `<h1>Your Scotland</h1><p class="sub">${n ? `Your shelf reaches ${n} of the ${DISTILLERIES.length} distilleries on this map.` : `There are ${DISTILLERIES.length} distilleries on this map and you have none of them yet.`} Tap a region to go closer.</p><section class="sec"><h2>Passport</h2><p>${got.length === Object.keys(REGIONS).length ? 'Every page is stamped.' : `Still to visit: ${Object.keys(REGIONS).filter(r => !c[r]).map(r => REGIONS[r].name).join(', ')}.`}</p><div class="stamps">${Object.keys(REGIONS).map((r, i) => stamp(r, c[r], i)).join('')}</div></section>`; }
    $$('.stamps', mi).forEach(s => entrance(s));
    $$('[data-n]', mi).forEach(x => x.onclick = () => { dist = x.dataset.n; $('#dots').classList.remove('fresh'); dots(); info(); $('.dcard')?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); });
    $$('[data-st]', mi).forEach(x => x.onclick = () => { const r = x.dataset.st; if (AREAS[r] || r === 'highland') { region = r; dist = ''; zoom(); info(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); } else { filter = { q: REGIONS[r].name, s: 'all' }; shelfAt = { y: 0, rows: {} }; location.hash = c[r] ? '#shelf' : '#add'; } });
  }
  map.onclick = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
    if (region) { const near = $$('#dots g').map(g => { const c = $('circle', g); return [Math.hypot(c.cx.baseVal.value - p.x, c.cy.baseVal.value - p.y), g.dataset.d]; }).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < vb[2] * .075) { dist = near[1]; $('#dots').classList.remove('fresh'); dots(); info(); return; } }
    const r = e.target.closest('.ra')?.dataset.r; if (r && r !== region) { region = r; dist = ''; zoom(); info(); } };
  $('.zoomout').onclick = () => { region = dist = ''; zoom(); info(); };
  info(); if (region) zoom(); else dots();
};
function stamp(r, n, i) {
  const R = REGIONS[r], c = n ? yarn(r) : CHAR ? '#6d5f53' : '#9db0b5', nm = R.name.toUpperCase(), tilt = [-7, 5, -3, 8, -6, 4, -8, 6, -4, 7][i];
  return `<button class="stamp" style="--i:${i}" data-st="${r}" aria-label="${R.name}, ${n ? plural(n, 'bottle') : 'not stamped'}"><svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(${n ? tilt : 0} 60 60)" fill="none" stroke="${c}" stroke-width="3"${n ? '' : ' stroke-dasharray="5 6"'}>${i % 3 === 1 ? '<rect x="8" y="26" width="104" height="68" rx="8"/><rect x="14" y="32" width="92" height="56" rx="4" stroke-width="1.500"/>' : i % 3 === 2 ? '<path d="M60 6l47 27v54l-47 27-47-27V33z"/><path d="M60 14l40 23v46l-40 23-40-23V37z" stroke-width="1.500"/>' : '<circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="45" stroke-width="1.500"/>'}<g fill="${n ? c : CHAR ? '#93857a' : '#6d848b'}" stroke="none" text-anchor="middle" class="lt"><text x="60" y="${n ? 59 : 65}" font-size="${fitText(nm, 17, 82)}">${nm}</text>${n ? `<text x="60" y="80" font-size="18">${n}</text>` : ''}</g></g></svg></button>`;
}

/* pick for me */
const WEATHER = {
  any: { n: 'Any', d: 'Any weather will do. Surprise me.', sky: ['#a8d6ee', '#d9ecec'], ok: () => true, why: 'No reason. It called your name.' },
  dreich: { n: 'Dreich', d: 'Dreich: gray, wet and miserable. Something smoky, then.', sky: ['#7f95a3', '#a9b9c0'], ok: b => b.smoke >= 3, why: 'Smoke for a day with no light in it.' },
  baltic: { n: 'Baltic', d: 'Baltic: freezing. Something rich, then.', sky: ['#8fb4d6', '#e8f1f8'], ok: b => b.rich >= 4, why: 'Rich enough to feel in your toes.' },
  braw: { n: 'Braw', d: 'Braw: fine and sunny. Something light, then.', sky: ['#5fb7e8', '#fbeec0'], ok: b => b.smoke <= 1 && b.rich <= 2, why: 'Light and bright, like the day.' },
};
let wx = 'any', openOnly = true, tickT;
VIEWS.pick = () => {
  const has = shelf().filter(b => b.level > 0);
  view.innerHTML = `<div class="picker"><div class="pagehead"><h1>What will it be?</h1><p class="sub">${has.length ? WEATHER[wx].d : 'Put a few bottles on the shelf first, then come back.'}</p>${has.length ? `<fieldset class="wx"><legend>How is it outside?</legend>${Object.entries(WEATHER).map(([k, w]) => `<label><input type="radio" name="wx" value="${k}"${k === wx ? ' checked' : ''}><span>${w.n}</span></label>`).join('')}</fieldset>` : ''}</div>${has.length ? `<div class="reel">${CHAR ? photo('highland') : ''}<div class="wxs"></div><div class="strip"></div></div><div class="verdict" aria-live="polite"></div><div class="pagehead"><button class="go" id="spin" style="width:100%">Pick my dram</button><label class="chk" style="margin-top:14px"><input type="checkbox" id="oo"${openOnly ? ' checked' : ''}> Only bottles that are already open</label></div>` : '<div class="pagehead"><a class="go" href="#add">Add a bottle</a></div>'}</div>`;
  if (!has.length) return; const reel = $('.reel'), strip = $('.strip'), v = $('.verdict');
  const pool = () => { const base = has.filter(b => !openOnly || b.opened), p = base.filter(WEATHER[wx].ok); return { base, p }; };
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const sky = () => { const w = WEATHER[wx]; reel.style.setProperty('--sky', w.sky[0]); reel.style.setProperty('--low', w.sky[1]); $('.wxs').innerHTML = calm.matches ? '' : wx === 'dreich' ? Array.from({ length: 46 }, (_, i) => `<i class="drop" style="left:${i * 2.200}%;animation-delay:-${(i * .37 % .8).toFixed(2)}s"></i>`).join('') : wx === 'baltic' ? Array.from({ length: 34 }, (_, i) => `<i class="flake" style="left:${i * 3}%;animation-delay:-${(i * 1.37 % 5).toFixed(2)}s;scale:${.5 + i % 3 * .3}"></i>`).join('') : ''; };
  const fill = win => { const src = pool().p.length ? pool().p : has; strip.innerHTML = Array.from({ length: 30 }, (_, i) => `<div>${bottleSVG({ ...(win && i === 25 ? win : rnd(src)), boxed: false })}</div>`).join(''); };
  const at = i => -(i * 120 + 60); let busy = false; sky(); strip.style.transform = `translateX(${at(3)}px)`;
  const idle = () => { if (busy) return; fill(); const n = pool().p.length; v.innerHTML = `<p>${plural(n, 'bottle')} in the running.</p>`; $('#spin').textContent = 'Pick my dram'; }; idle();
  $$('[name=wx]').forEach(x => x.onchange = () => { wx = x.value; $('.picker .sub').textContent = WEATHER[wx].d; sky(); idle(); }); $('#oo').onchange = e => { openOnly = e.target.checked; idle(); };
  $('#spin').onclick = () => {
    if (busy) return; const { base, p } = pool(); if (!p.length) { v.innerHTML = `<h2>Nothing fits</h2><p>${base.length ? 'No bottle on the shelf suits that weather.' : 'Nothing is open yet.'} ${openOnly ? 'Untick “already open” to look at the sealed ones too.' : 'Try other weather.'}</p>`; return; }
    const w = rnd(p); busy = true; v.innerHTML = ''; fill(w); strip.getAnimations().forEach(x => x.cancel()); const dur = calm.matches ? 1 : 3400, an = strip.animate([{ transform: `translateX(${at(2)}px)` }, { transform: `translateX(${at(25)}px)` }], { duration: dur, easing: 'cubic-bezier(.12,.62,.12,1)', fill: 'forwards' }); let lastI = 0;
    const tk = () => { if (!strip.isConnected || !busy) return; const i = Math.round(-new DOMMatrix(getComputedStyle(strip).transform).m41 / 120); if (i !== lastI) { lastI = i; play('tick'); } tickT = requestAnimationFrame(tk); }; tk();
    an.finished.then(() => { busy = false; if (!strip.isConnected) return; strip.children[25].classList.add('won'); play('clink'); navigator.vibrate?.(20); v.innerHTML = `<h2>${esc(nameOf(w))}</h2><p>${WEATHER[wx].why}</p><p style="margin-top:12px"><a class="alt" href="#b/${w.id}">${w.opened ? 'Pour it' : 'Go to the bottle'}</a></p>`; $('#spin').textContent = 'Pick again'; }, () => { busy = false; });
  };
};

/* the ledger */
const HEATS = { poster: ['#dfe8e8', '#f7dfae', '#efbf6a', '#dd9433', '#b5651a', '#7d3d10'], char: ['#2b231e', '#5a3118', '#87481a', '#b8651c', '#e08a2e', '#ffbe63'] };
VIEWS.ledger = () => {
  const HEAT = HEATS[S.look];
  const list = shelf(), done = all().filter(b => b.finished).sort((a, b) => b.finished - a.finished), c = counts(), t = tartan(c);
  const ages = list.filter(b => b.age), old = ages.slice().sort((a, b) => b.age - a.age)[0], strong = list.filter(b => b.abv).sort((a, b) => b.abv - a.abv)[0], ml = list.reduce((s, b) => s + b.level, 0);
  const pours = all().flatMap(b => b.pours.map(p => ({ b, ...p }))).sort((a, b) => b.t - a.t), low = list.filter(b => b.opened && b.level / b.size <= .2).sort((a, b) => a.level / a.size - b.level / b.size);
  const demoN = all().filter(b => b.id.startsWith('demo-')).length;
  const cell = {}; list.forEach(b => (cell[b.smoke + '-' + b.rich] ??= []).push(b)); const top = Math.max(1, ...Object.values(cell).map(a => a.length)), shade = n => n ? HEAT[Math.min(5, 1 + Math.floor((n - 1) / Math.max(1, top) * 5))] : HEAT[0];
  view.innerHTML = `<div class="page pad"><h1>The ledger</h1>${list.length ? `<dl class="nums"><div><dt>bottles, ${list.filter(b => b.opened).length} of them open</dt><dd>${list.length}</dd></div><div><dt>drams left to pour</dt><dd>${Math.round(ml / 44.4)}</dd></div><div><dt>years in the cask, all told</dt><dd>${ages.reduce((s, b) => s + b.age, 0)}</dd></div>${old ? `<div><dt>oldest: <a href="#b/${old.id}">${esc(nameOf(old))}</a></dt><dd>${old.age}</dd></div>` : ''}${strong ? `<div><dt>strongest: <a href="#b/${strong.id}">${esc(nameOf(strong))}</a></dt><dd>${strong.abv}%</dd></div>` : ''}</dl>
  ${worthPart(list)}
  <section class="sec"><h2>Your tartan</h2><p>Woven from your shelf. Each region has its own yarn, and the more bottles it has, the wider its stripe.</p><div class="cloth" style="${CHAR ? '' : 'image-rendering:pixelated;'}margin-top:14px"><div class="warp" style="background:url(${t.warp}) 0 0/${t.size}px 100%"></div><div class="weft" style="background:url(${t.url}) 0 0/${t.size}px"></div></div><ul class="yarns">${Object.keys(REGIONS).filter(r => c[r]).map(r => `<li><i style="background:${yarn(r)}"></i>${REGIONS[r].name} ${c[r]}</li>`).join('')}</ul></section>
  <section class="sec"><h2>What you lean toward</h2><p>Every bottle by smoke and body. Tap a square to see what is in it.</p><div class="fmap"><div class="ay"><span>No smoke</span><span>Bonfire</span></div>${[5, 4, 3, 2, 1, 0].map(s => [0, 1, 2, 3, 4, 5].map(r => { const n = cell[s + '-' + r]?.length || 0, bg = shade(n); return `<button data-k="${s}-${r}" aria-pressed="false" aria-label="Smoke ${s} of 5, body ${r} of 5: ${plural(n, 'bottle')}" style="background:${bg};color:${CHAR ? HEAT.indexOf(bg) > 3 ? '#1a120c' : '#fff' : HEAT.indexOf(bg) > 3 ? '#fff' : 'var(--ink)'}"${n ? '' : ' disabled'}>${n || ''}</button>`; }).join('')).join('')}<div></div><div class="ax" style="grid-column:2/5;justify-content:flex-start">Light</div><div class="ax" style="grid-column:5/8;justify-content:flex-end">Rich</div></div><div id="fk" aria-live="polite"></div></section>
  ${low.length ? `<section class="sec"><h2>Nearly gone</h2><ul class="log">${low.map(b => `<li><a href="#b/${b.id}">${esc(nameOf(b))}</a><span>${Math.round(b.level / b.size * 100)}% left</span></li>`).join('')}</ul></section>` : ''}` : '<p class="sub">Nothing to count yet. Add a bottle and this page fills itself in.</p>'}
  ${pours.length ? `<section class="sec"><h2>Lately poured</h2><ul class="log">${pours.slice(0, 10).map(p => `<li><span>${p.b.gone ? esc(nameOf(p.b)) : `<a href="#b/${p.b.id}">${esc(nameOf(p.b))}</a>`}</span><span>${day(p.t)}, ${oz(p.ml)} oz</span></li>`).join('')}</ul></section>` : ''}
  <section class="sec heaven"><h2>The angels' share</h2><p>${done.length ? `${plural(done.length, 'bottle')} finished and fondly remembered.` : 'Bottles you finish come here, with wings.'}</p>${done.length ? `<ul>${done.map(b => `<li><a href="#b/${b.id}"><svg class="btl" viewBox="-66 -14 232 274" style="width:104px" aria-hidden="true">${wings()}${bottleArt({ ...b, level: 0 })}</svg>${esc(nameOf(b))}</a></li>`).join('')}</ul>` : ''}</section>
  <section class="sec"><h2>Move and back up</h2><p>This shelf is kept on this device only. Send a copy to your other devices, and save a backup now and then.${S.saved ? ` Last backup: ${day(S.saved)}.` : ''}</p><div class="row-btns" style="margin-top:14px"><button class="go" id="send">Send to another device</button><button class="alt" id="save">Save a backup</button><button class="alt" id="load">Load a copy</button></div></section>
  <section class="sec"><h2>Settings</h2><fieldset class="wx looks"><legend>Look</legend>${[['poster', 'Railway poster'], ['char', 'Peat and char']].map(([k, n]) => `<label><input type="radio" name="look" value="${k}"${S.look === k ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><label class="chk"><input type="checkbox" id="snd"${S.sound ? ' checked' : ''}> Sounds</label><label class="chk"><input type="checkbox" id="mv"${S.still ? '' : ' checked'}> Scenery that moves by itself</label><label class="chk"><input type="checkbox" id="tg"${S.tagged ? ' checked' : ''}> Price tags on the shelf</label>${gate ? `<label class="chk"><input type="checkbox" id="tl"${S.tilt ? ' checked' : ''}> Slosh when I tilt the phone</label>` : ''}${demoN ? `<p style="margin-top:12px"><button class="alt" id="undemo">Clear the ${demoN} examples</button></p>` : ''}<p style="margin-top:18px"><a href="../">All of Mario's apps</a></p>${CHAR ? '<p class="credit">The landscapes are Photochrom prints from about 1890 to 1900, in the Library of Congress. Several stand in for a region nearby.</p>' : ''}</section></div>`;
  $$('.nums').forEach(n => entrance(n, () => $$('dd', n).forEach(countUp)));
  $$('.bars').forEach(x => entrance(x));
  $$('.fmap button').forEach(x => x.onclick = () => { $$('.fmap button').forEach(y => y.setAttribute('aria-pressed', y === x)); $('#fk').innerHTML = `<ul class="log" style="margin-top:12px">${cell[x.dataset.k].map(b => `<li><a href="#b/${b.id}">${esc(nameOf(b))}</a><span>${REGIONS[b.region].name}</span></li>`).join('')}</ul>`; });
  $$('[name=look]').forEach(x => x.onchange = () => { const v = x.value; switchLook(v); setTimeout(() => $(`[name=look][value=${v}]`)?.focus({ preventScroll: true }), 60); });
  $('#snd').onchange = e => { S.sound = e.target.checked; keep(); play('clink'); };
  $('#mv').onchange = e => { S.still = !e.target.checked; keep(); setLook(); };
  $('#tg').onchange = e => { S.tagged = e.target.checked; keep(); toast(S.tagged ? 'Every bottle on the shelf has its price tag.' : 'The price tags are off.'); };
  if ($('#tl')) $('#tl').onchange = e => { S.tilt = e.target.checked; keep(); if (S.tilt) gate.call(DeviceOrientationEvent).then(r => { if (r === 'granted') { motion(); toast('Tilt away.'); } else { S.tilt = e.target.checked = false; keep(); toast('The phone said no. You can allow motion in its browser settings.'); } }).catch(() => {}); };
  if ($('#undemo')) $('#undemo').onclick = () => { S.bottles = S.bottles.filter(b => !b.id.startsWith('demo-')); keep(); draw(); toast('Examples cleared.'); };
  $('#save').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify(record(), null, 1)], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `wee-dram-${new Date().toISOString().slice(0, 10)}.json`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); S.saved = Date.now(); keep(); toast('Backup saved to your downloads.'); };
  $('#send').onclick = async () => { const url = location.href.split('#')[0] + '#shelf=' + await pack(record()); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'My Wee Dram shelf', url }); else { await navigator.clipboard.writeText(url); toast('Link copied. Open it on the other device.'); } } catch (e) { if (e.name !== 'AbortError') ask(`<h2>Your shelf as a link</h2><p>Copy all of this and open it on the other device.</p><textarea readonly>${esc(url)}</textarea><div class="row-btns"><button class="go" data-x>Done</button></div>`, d => $('textarea', d).select()); } };
  $('#load').onclick = () => ask(`<h2>Load a copy</h2><p>Choose a backup file, or paste the link you sent from another device. Your bottles here stay; the newer version of each one wins.</p><label class="lab" for="lf">Backup file</label><input type="file" id="lf" accept=".json,application/json" style="margin:6px 0 16px;max-width:100%"><label class="lab" for="lt">Or paste the link</label><textarea id="lt"></textarea><p class="err" id="le" hidden></p><div class="row-btns"><button class="go" id="lg">Load it</button><button class="alt" data-x>Cancel</button></div>`, d => {
    $('#lf', d).onchange = async e => { d.close(); takeIn(await e.target.files[0].text()); }; $('#lg', d).onclick = () => { const v = $('#lt', d).value.trim(); if (!v) { $('#le', d).textContent = 'Choose a file or paste a link first.'; $('#le', d).hidden = false; return; } d.close(); takeIn(v.includes('#') ? v.split('#').pop() : v); }; });
};

function worthPart(list) {
  const priced = list.filter(worth), paid = all().filter(b => b.price != null), both = paid.filter(b => !b.finished && worth(b)), up = Math.round(sum(both, worth) - sum(both, b => b.price)), guess = priced.filter(b => noted(b) == null).length;
  const by = Object.keys(REGIONS).map(r => ({ r, bs: priced.filter(b => b.region === r).sort((a, b) => worth(b) - worth(a)) })).filter(x => x.bs.length).map(x => ({ ...x, v: sum(x.bs, worth) })).sort((a, b) => b.v - a.v), row = b => `<li><a href="#b/${b.id}">${esc(nameOf(b))}</a><span>${about(b)}</span></li>`;
  return `<section class="sec" id="value"><h2>What it is worth</h2>${priced.length ? `<dl class="nums"><div><dt>to buy ${priced.length === list.length ? 'every bottle' : `the ${priced.length} with a price`} again</dt><dd>${money(sum(priced, worth))}</dd></div><div><dt>counting only what is left in them</dt><dd>${money(sum(priced, inside))}</dd></div>${paid.length ? `<div><dt>paid, for the ${paid.length} you noted</dt><dd>${money(sum(paid, b => b.price))}</dd></div>` : ''}</dl>${both.length ? `<p class="gain">${both.length === 1 ? 'The one' : `The ${both.length}`} on the shelf with a price paid ${both.length === 1 ? 'is' : 'are'} worth ${up ? `${money(Math.abs(up))} ${up > 0 ? 'more' : 'less'} than you paid` : 'what you paid'}.</p>` : ''}
  <h3>The most valuable</h3><ul class="log">${priced.slice().sort((a, b) => worth(b) - worth(a)).slice(0, 5).map(row).join('')}</ul>
  <h3>By region, full bottles</h3><p>Tap a region to see its bottles.</p><div class="bars">${by.map(x => `<details name="worth"><summary><span>${REGIONS[x.r].name}</span><b>${money(x.v)}</b><i style="width:${(x.v / by[0].v * 100).toFixed(1)}%"></i></summary><ul class="log">${x.bs.map(row).join('')}</ul></details>`).join('')}</div>` : ''}
  <p class="gain">${guess ? `“About” marks the usual US shop price, a rough guide. ${guess === priced.length ? 'Every price here is one of those' : `${plural(guess, 'bottle')} still ${guess === 1 ? 'has' : 'have'} one`} until you type in your own.` : priced.length ? 'Every price here is your own.' : 'None of these bottles has a price yet.'}</p><p style="margin-top:14px"><a class="go" href="#prices">Open the price list</a></p></section>`;
}

/* the price list: every bottle in one place, quick to fill in */
VIEWS.prices = k0 => {
  const list = shelf().sort(byName); let k = k0 === 'paid' ? 'paid' : 'worth';
  if (!list.length) { view.innerHTML = `<div class="page pad"><h1>Price list</h1><p class="sub">No bottles on the shelf yet.</p><p style="margin-top:18px"><a class="go" href="#add">Add a bottle</a></p></div>`; return; }
  view.innerHTML = `<div class="page pad"><h1>Price list</h1><p class="sub">Each price is saved as soon as you leave its box. Leave a box empty to go by the usual price.</p><form class="plist"><fieldset class="wx looks"><legend>Fill in</legend>${[['worth', 'Worth now'], ['paid', 'Paid']].map(([v, n]) => `<label><input type="radio" name="k" value="${v}"${k === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><div class="tally" aria-live="polite"></div><ul></ul></form><p style="margin-top:22px"><a class="alt" href="#ledger">Back to the ledger</a></p></div>`;
  const f = $('.plist'), hint = b => k === 'paid' ? (worth(b) ? `Worth ${about(b)}` : 'No price yet') : usual(b) ? `Usually about ${money(usual(b))}` : 'No usual price';
  const tally = () => { const l = shelf(), n = l.filter(b => k === 'paid' ? b.price != null : noted(b) != null).length; $('.tally', f).innerHTML = k === 'paid' ? `<b>${money(sum(l, b => b.price))}</b><span>paid, ${n} of ${l.length} filled in</span>` : `<b>${money(sum(l, worth))}</b><span>worth now, ${n} of ${l.length} priced by you</span>`; };
  const rows = () => { $('ul', f).innerHTML = shelf().sort(byName).map(b => `<li><label for="p-${b.id}"><b>${esc(b.maker)}</b> ${esc(b.expr === b.maker ? '' : b.expr)}</label><small id="h-${b.id}">${hint(b)}</small><span class="usd">${priceBox('p-' + b.id, b, k, `data-id="${b.id}" enterkeyhint="next" aria-describedby="h-${b.id}"`)}</span></li>`).join(''); tally(); };
  $$('[name=k]', f).forEach(x => x.onchange = () => { k = x.value; rows(); });
  f.onsubmit = e => e.preventDefault();
  $('ul', f).onchange = e => { const b = get(e.target.dataset.id); if (b) { savePrice(e.target, b); tally(); } };
  $('ul', f).onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const i = $$('ul input', f); (i[i.indexOf(e.target) + 1] || e.target).focus(); };
  rows();
};

/* ---------- copies: a link, a file or a short "load=" code ---------- */
const record = () => ({ app: 'wee-dram', v: 1, bottles: S.bottles.filter(b => !b.id.startsWith('demo-')) });
const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function pack(o) { const s = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw')); return b64(new Uint8Array(await new Response(s).arrayBuffer())); }
async function unpack(t) { const u = Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()); }
// load= is three characters a bottle: two for its line in CATALOG (base 36), then its size and how much is left.
// A small letter is a 750 ml bottle, a capital a 700: a to x is empty to full, y in its box, z unopened. 1 to 9 is a 375, empty to full. 0 is an unopened set of minis.
function fromCode(code) {
  const nth = {}, out = [];
  if (!code || code.length % 3) throw 0;
  for (let i = 0; i < code.length; i += 3) {
    const n = parseInt(code.slice(i, i + 2), 36), ch = code[i + 2], c = CATALOG[n]; if (!c || !/[0-9a-z]/i.test(ch)) throw 0;
    const b = fromCatalog(c), v = ch.toLowerCase().charCodeAt(0) - 97, small = v < 0; nth[n] = (nth[n] || 0) + 1; b.id = `v${n}-${nth[n]}`; b.t = 1;
    b.size = b.level = ch === '0' ? 150 : small ? 375 : ch !== ch.toLowerCase() ? 700 : 750;
    const f = small ? (ch === '0' ? 1 : (ch - 1) / 8) : v / 23;
    if (v === 24) b.boxed = true; else if (v !== 25 && ch !== '0') { b.opened = 1; b.level = Math.round(b.size * f); }
    out.push(b);
  }
  return out;
}
// Mario's bottles, built in until the devices can sync, so every device starts with the full shelf (same code as load=).
// A bottle he has changed, finished or removed is left as he left it; one he has not touched follows this list. Empty the string to turn it off.
const HOUSE = '00Y01y02Y03y04z05y06y07V08y09y0ay0ai0bY0cy0dy0eb0fy0gy0hZ0is0jZ0kZ0lF0mi0nf0oz0pz0qg0ry0sd0tr0ut0vn0vo0vn0wu0xc0yz0zk10o11z12r13z14z15i16z17z18z19Z1a01bq1ci1dg1ej1fj1gj1hs1iR1js1kq1lv1mz1nu1ou1pr1ql1ry1sr1tz1uj1vf1wz1xd1yq1zz20721u22m23h24g25r26v27o28i29m';
function stock() {
  if (!HOUSE) return; const have = new Map(S.bottles.map(b => [b.id, b]));
  for (const h of fromCode(HOUSE)) { const b = have.get(h.id); if (!b) S.bottles.push(h); else if (b.t <= 1) Object.assign(b, h); }
  S.bottles = S.bottles.filter(b => !b.id.startsWith('demo-'));
}
async function takeIn(text) {
  let list; try { if (/^load=/.test(text)) list = fromCode(text.slice(5)); else { const j = /^shelf=/.test(text) ? await unpack(text.slice(6)) : JSON.parse(text); if (!Array.isArray(j.bottles)) throw 0; list = j.bottles.map(clean); } } catch { ask(`<h2>That copy could not be read</h2><p>It may have been cut short on the way. Send it again, or use a backup file.</p><div class="row-btns"><button class="go" data-x>OK</button></div>`); return; }
  const mine = new Map(S.bottles.map(b => [b.id, b])), fresh = list.filter(b => !mine.has(b.id)), newer = list.filter(b => mine.has(b.id) && b.t > mine.get(b.id).t), add = fresh.filter(b => !b.gone).length;
  if (!add && !newer.length) { toast('Nothing new in that copy. This device is up to date.'); return; }
  ask(`<h2>${add ? `Put ${plural(add, 'bottle')} on the shelf?` : `Update ${plural(newer.length, 'bottle')}?`}</h2><p>${[add && newer.length ? `${plural(newer.length, 'bottle')} you already have will be updated.` : '', all().some(b => !b.id.startsWith('demo-')) ? 'Everything else on this device stays as it is.' : ''].filter(Boolean).join(' ')}</p><div class="row-btns"><button class="go" id="yes">${add ? 'Put them up' : 'Update'}</button><button class="alt" data-x>Not now</button></div>`, d => $('#yes', d).onclick = () => { d.close(); S.bottles = S.bottles.filter(b => !newer.some(n => n.id === b.id) && !b.id.startsWith('demo-')).concat(newer, fresh); if (keep()) toast('Done. Slàinte.'); play('clink'); filter = { q: '', s: 'all' }; draw(); });
}

/* A page left open, or on the Home Screen, never fetches a new version by itself. Each time it comes back into view,
   compare the version in index.html with the one running, and start again if there is a newer one. */
const VERSION = document.querySelector('script[src*="app.js"]').src.split('v=')[1];
async function fresh() {
  if (document.hidden) return;
  try {
    const v = (await (await fetch(location.pathname, { cache: 'no-cache' })).text()).match(/app\.js\?v=(\w+)/)?.[1];
    if (!v || v === VERSION || sessionStorage.getItem('wee-dram-new') === v) return; // only one try for each version
    if ($('form') || $('#dlg').open || here.v === 'b') return; // not while he is typing or pouring: the next time will do
    sessionStorage.setItem('wee-dram-new', v); location.reload();
  } catch {}
}
document.addEventListener('visibilitychange', fresh); addEventListener('pageshow', fresh);

stock();
setLook();
navigator.storage?.persist?.().catch(() => {});
go();
