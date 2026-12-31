'use strict';
/* Wee Dram, the effects: the sky by the real sun, northern lights, snow, fireworks, a piper, peat smoke, the angels' star, shaking for a pick, clinking phones, and the page to drink with Scotland.
   Rule for all of them: a small canvas or one small drawing, taken away when it is done. Tablets run out of picture memory otherwise (see pending/wee-dram.md).
   Reduced motion and "Scenery that moves by itself" (S.still) switch off whatever nobody asked for. */

/* ---------- the sun: good to about a minute ---------- */
const RAD = Math.PI / 180, EDINBURGH = [55.95, -3.19];
function sunAlt([lat, lon], t = Date.now()) {
  const d = t / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RAD, l = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), h = (18.697374558 + 24.06570982441908 * d) * 15 * RAD + lon * RAD - ra;
  return Math.asin(Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(h)) / RAD;
}
function nextSun(place, up, t = Date.now()) { for (let was = sunAlt(place, t) > -.83, i = 1; i < 26 * 30; i++) { const now = sunAlt(place, t + i * 12e4) > -.83; if (now !== was && now === up) return t + i * 12e4; was = now; } return null; }
// where he is: roughly, from the clock's time zone alone. Nothing asks for his place.
const HEREABOUTS = (() => { const y = new Date().getFullYear(), std = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()), z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; return [/^(Australia|Antarctica|Pacific\/Auckland)/.test(z) ? -35 : /^Europe/.test(z) ? 51 : /^(America|US|Canada)/.test(z) ? 41 : 36, -std / 4]; })();
const scotTime = (opt, t = Date.now()) => new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/London', ...opt }).format(t), scotHour = t => +scotTime({ hour: 'numeric', hourCycle: 'h23' }, t);
function skyTime() {
  const scot = here.v === 'scotland' || S.sky === 'scot', p = scot ? EDINBURGH : HEREABOUTS, a = sunAlt(p), h = scot ? scotHour() : new Date().getHours(), d = document.body.dataset;
  d.time = a > 5 ? 'day' : a > -7 ? 'dusk' : 'night'; if (d.time === 'dusk' && sunAlt(p, Date.now() + 6e5) > a) d.dawn = ''; else delete d.dawn; return d.time === 'night' && (h >= 21 || h < 4);
}
function setSky() { // the page is up; the light may have changed since
  const was = document.body.dataset.time, late = skyTime(); if (was && was !== document.body.dataset.time && !CHAR) { $$('.panel, .stagebox').forEach(el => { const r = el.querySelector('.row')?.dataset.r || el.dataset.r, s = $('.scene', el); if (r && s) s.outerHTML = sceneSVG(r === 'scot' ? 'blend' : r); }); if (stack.length) { gather(); wake(); } }
  lights(late);
}
setInterval(() => { if (!document.hidden) setSky(); }, 24e4);

/* ---------- northern lights: a canvas of 96 by 40 dots, stretched, over the Highlands and the islands ---------- */
let glows = [], glowing = 0;
function lights(on) {
  $$('.aurora').forEach(c => c.remove()); glows = []; if (!on) return;
  for (const el of $$('.panel, .stagebox')) { const r = el.querySelector('.row')?.dataset.r || el.dataset.r; if (!['highland', 'island', 'scot'].includes(r)) continue; const c = document.createElement('canvas'); c.width = 96; c.height = 40; c.className = 'aurora'; c.setAttribute('aria-hidden', 'true'); $('.scene', el)?.[CHAR ? 'after' : 'before'](c); glows.push({ c, x: c.getContext('2d'), el, s: r.length * 7 }); }
  glows.forEach(g => glow(g, 0)); if (glows.length && !glowing && !calm.matches && !S.still) glowing = setTimeout(shimmer, 90);
}
function shimmer() { glowing = 0; glows = glows.filter(g => g.c.isConnected); if (!glows.length || S.still) return; if (!document.hidden) { const t = performance.now() / 1000; for (const g of glows) if (g.el.classList.contains('on')) glow(g, t); } glowing = setTimeout(shimmer, 90); }
function glow({ x, s }, t) {
  x.clearRect(0, 0, 96, 40);
  for (let i = 0; i < 96; i++) for (const [k, col] of [[0, '92,240,170'], [1, '150,120,235']]) { const u = i / 13 + s + k * 2.1, foot = 25 - k * 5 + 6 * Math.sin(u * .8 + t * .16) + 3 * Math.sin(u * 1.9 - t * .23), a = Math.max(0, .5 + .5 * Math.sin(u * 1.3 + t * .31) * Math.sin(u * .37 - t * .11)) * (k ? .34 : .5) * Math.sin((i + .5) / 96 * Math.PI), tall = 15 + 7 * Math.sin(u * 2.3 + t * .4); const g = x.createLinearGradient(0, foot - tall, 0, foot + 2); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.8, `rgba(${col},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(i, foot - tall, 1, tall + 2); }
}

/* ---------- one sheet over the page, or over a bottle's scene, gone when the time is up ---------- */
function sheet(secs, paint, { host, asked } = {}) {
  if (calm.matches || S.still && !asked) return null; const c = document.createElement('canvas'), W = host ? host.clientWidth : innerWidth, H = host ? host.clientHeight : innerHeight, k = Math.min(host ? .7 : 1, 1000 / W); $$('.fx', host || document.body).forEach(o => (host || o.parentNode === document.body) && o.remove());
  c.className = 'fx'; c.setAttribute('aria-hidden', 'true'); c.width = W * k; c.height = H * k; (host || document.body).append(c); const x = c.getContext('2d'); x.scale(k, k); let t0 = 0, last = 0;
  if (!host && secs > 5) { const off = new AbortController(), end = e => { if (e.type === 'click' || e.key === 'Escape') { off.abort(); c.remove(); } }; for (const k of ['click', 'keydown']) addEventListener(k, end, { capture: true, signal: off.signal }); setTimeout(() => off.abort(), secs * 1000); } // a tap or Escape ends it
  const step = now => { if (!c.isConnected) return; t0 ||= now; const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (t >= secs) return c.remove(); x.clearRect(0, 0, W, H); paint(x, t, dt, W, H, Math.min(1, t / 1.2, (secs - t) / 1.6)); requestAnimationFrame(step); }; requestAnimationFrame(step); return c;
}
const some = (a, b) => a + Math.random() * (b - a);
function snow(asked) { let l; sheet(18, (x, t, dt, W, H, a) => { l ??= Array.from({ length: Math.min(110, W / 7) }, () => ({ x: some(0, W), y: some(-H, 0), r: some(1.2, 3.8), s: some(0, 6) })); x.fillStyle = `rgba(255,255,255,${(a * .92).toFixed(2)})`; x.strokeStyle = `rgba(70,100,120,${(a * .25).toFixed(2)})`; x.lineWidth = .6; for (const f of l) { f.y += (26 + f.r * 17) * dt; f.x += Math.sin(t * 1.1 + f.s) * 16 * dt; if (f.y > H + 6) { f.y = -6; f.x = some(0, W); } x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill(); if (!CHAR) x.stroke(); } }, { asked }); }
function fireworks(secs = 11, asked) {
  const cols = ['255,205,84', '255,120,96', '120,220,170', '130,180,255', '225,150,255', '255,255,255'], up = [], bits = []; let next = 0, burst = -1; // never more than three bursts in a second: faster flashing can cause seizures
  sheet(secs, (x, t, dt, W, H, a) => {
    x.fillStyle = `rgba(10,17,32,${(a * .62).toFixed(2)})`; x.fillRect(0, 0, W, H); if (t > next && t < secs - 2.6) { next = t + some(.4, .85); up.push({ x: some(.12, .88) * W, y: H, to: some(.14, .5) * H, c: cols[Math.random() * cols.length | 0] }); }
    for (const s of up) { s.y -= H * .85 * dt; x.fillStyle = `rgba(${s.c},.9)`; x.fillRect(s.x - 1, s.y, 2.5, 10); if (s.y <= s.to && t - burst > .36) { burst = t; s.off = true; const n = 44, v = some(90, 165); for (let i = 0; i < n; i++) { const g = i / n * 6.283, q = v * (i % 2 ? 1 : .62); bits.push({ x: s.x, y: s.y, vx: Math.cos(g) * q, vy: Math.sin(g) * q, life: 0, c: s.c }); } } }
    for (const b of bits) { b.life += dt / 1.9; b.vx *= 1 - 1.1 * dt; b.vy = b.vy * (1 - 1.1 * dt) + 60 * dt; b.x += b.vx * dt; b.y += b.vy * dt; x.fillStyle = `rgba(${b.c},${Math.max(0, 1 - b.life).toFixed(2)})`; x.beginPath(); x.arc(b.x, b.y, 2.3 * (1 - b.life * .5), 0, 7); x.fill(); }
    for (const l of [up, bits]) for (let i = l.length; i--;) if (l[i].off || l[i].life >= 1) l.splice(i, 1);
  }, { asked });
}

/* ---------- Auld Lang Syne: Robert Burns, 1788, on whatever is to hand ---------- */
function auld(pipes) { if (!S.sound) return; try { let t = .1; const beat = pipes ? .5 : .46; for (const [f, n] of [[262, 1], [349, 1.5], [349, .5], [349, 1], [440, 1], [392, 1.5], [349, .5], [392, 1], [440, 1], [349, 1.5], [349, .5], [440, 1], [523, 1], [587, 3]]) { pipes ? tone(f, f * .999, n * beat * 1.25, .07, 'sawtooth', t) : (tone(f, f * .999, n * beat * 1.9, .13, 'triangle', t), tone(f * 2, f * 1.998, n * beat, .03, 'sine', t)); t += n * beat; } if (pipes) [87, 131].forEach(f => { for (let i = 0; i < t; i += 1.4) tone(f, f, 1.9, .05, 'sawtooth', i); }); } catch {} }

/* ---------- Burns Night: a piper goes along the shelf, once ---------- */
function piper(asked) {
  if (calm.matches || S.still && !asked || $('.piper')) return; const p = document.createElement('button'); p.className = 'piper'; p.setAttribute('aria-label', 'A piper. Hear the tune');
  p.innerHTML = `<svg viewBox="0 0 90 120" aria-hidden="true"><path d="M50 20L66-2M55 22L78 4M58 26l28-14" stroke="#1c1714" stroke-width="3.500" stroke-linecap="round"/><g class="legs"><path class="leg" d="M38 82l-6 30" stroke="#efe5d4" stroke-width="8"/><path class="leg two" d="M48 82l6 30" stroke="#d9ccb5" stroke-width="8"/></g><path d="M28 58h30l6 28H22z" fill="#a8242d"/><path d="M35 58l-4 28M44 58v28M52 58l4 28M26 68h34M24 77h38" stroke="#173f33" stroke-width="2.500"/><path d="M36 60h10v14q-5 4-10 0z" fill="#efe5d4"/><path d="M28 34q14-7 30 0v25H28z" fill="#1d2a44"/><path d="M42 40c14-10 30-4 28 8s-20 14-28 6z" fill="#2c6b56"/><path d="M34 38l14 12-14 12" fill="none" stroke="#1d2a44" stroke-width="7" stroke-linejoin="round"/><circle cx="38" cy="22" r="10" fill="#f0bd98"/><path d="M26 17q4-13 22-9l2 7q-12-2-24 2z" fill="#1d2a44"/><circle cx="40" cy="6" r="3" fill="#c93a2b"/><path d="M34 27l14 12" stroke="#1c1714" stroke-width="3"/></svg>`;
  document.body.append(p); p.onclick = () => auld(true); p.animate([{ transform: `translateX(-100px)` }, { transform: `translateX(${innerWidth + 20}px)` }], { duration: 9000 + innerWidth * 18, easing: 'linear' }).finished.then(() => p.remove(), () => p.remove());
}

/* ---------- what the calendar brings to the shelf, once each time the app is opened ---------- */
function season() {
  const d = new Date(), k = d.toDateString(), m = d.getMonth(), n = d.getDate(); try { if (sessionStorage.getItem('wee-dram-day') === k) return; sessionStorage.setItem('wee-dram-day', k); } catch {}
  if (m === 11 && n === 31 && d.getHours() >= 17 || m === 0 && n === 1) fireworks(); else if (m === 0 && n === 25) setTimeout(piper, 1200); else if (m === 11 || m < 2) snow();
}
// the New Year comes twice: in Edinburgh, and where he is
let bells = []; const scotBells = () => Date.UTC(+scotTime({ year: 'numeric' }) + 1, 0, 1); // the next one. Britain keeps Greenwich time in winter
function armBells() {
  bells.forEach(clearTimeout); const now = Date.now(), a = scotBells(), b = new Date(new Date().getFullYear() + 1, 0, 1).getTime();
  bells = [[a, true], [b, false]].filter(([t, s]) => t > now && t - now < 864e5 && (s || t !== a)).map(([t, s]) => setTimeout(() => { if (Date.now() - t > 6e4 || document.hidden) return; if (!onAir()) { fireworks(26, true); auld(); } navigator.vibrate?.([60, 60, 60]); toast(s ? 'Midnight in Edinburgh. Happy New Year!' : 'Happy New Year! Lang may yer lum reek.'); if (['scotland', 'shelf'].includes(here.v) && !onAir()) draw(); }, t - now));
}
const untilBells = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : plural(m, 'minute'); };
function bellsLine() { const left = scotBells() - Date.now(), first = scotTime({ month: 'numeric', day: 'numeric' }) === '1/1'; return left > 864e5 && !first ? '' : `<a class="due" href="#scotland">${first ? '<b>Happy New Year from Scotland.</b> Raise a glass with them.' : `<b>Midnight in Edinburgh is in ${untilBells(left)}.</b> Drink it in with them.`}</a>`; }

/* ---------- peat smoke out of the neck: the peatier, the thicker ---------- */
function peatSmoke(b, st, x, y) {
  if (!(b.smoke > 0)) return; const host = st.closest('.stagebox'), m = st.getScreenCTM(), r = host.getBoundingClientRect(), X = m.a * x + m.e - r.left, Y = m.d * y + m.f - r.top, l = [], col = CHAR ? '205,196,184' : '246,246,242'; let n = 0;
  sheet(4.2 + b.smoke * .4, (c, t, dt) => { while (t < 1.4 + b.smoke * .4 && n < t * (3 + b.smoke * 4)) { l.push({ x: X + some(-3, 3), y: Y, r: some(3, 6), s: some(0, 6), a: 0 }); n++; } for (const p of l) { p.a += dt; p.y -= Math.max(12, 46 - p.a * 11) * dt; p.x += Math.sin(p.a * 2.4 + p.s) * 22 * dt; p.r += (7 + b.smoke) * dt; const o = Math.max(0, Math.min(1, p.a * 4) * (1 - p.a / 3)) * .42; if (!o) continue; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${col},${o.toFixed(2)})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } }, { host, asked: true });
}

/* ---------- the angels' share: every finished bottle is a star over its region ---------- */
const STAR = 'M0-9L2-2.200 9 0 2 2.200 0 9-2 2.200-9 0-2-2.200z';
const souls = l => l.length ? `<svg class="souls" viewBox="0 0 400 90" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${l.slice(0, 40).map((b, i) => { let h = 7; for (const c of b.id) h = h * 31 + c.charCodeAt(0) >>> 0; return `<path d="${STAR}" transform="translate(${14 + (h % 97 * 3.9 + i * 61) % 372} ${10 + h % 13 * 5}) scale(${(.5 + h % 5 * .11).toFixed(2)})"/>`; }).join('')}</svg>` : '';
const starRise = st => { st.insertAdjacentHTML('beforeend', `<g transform="translate(150 46)"><path class="newstar" d="${STAR}" fill="#ffd873"/></g>`); return $('.newstar', st).animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(3.400) rotate(20deg)', offset: .55 }, { transform: 'scale(1.800) rotate(0)' }], { duration: 1100, easing: 'ease-out', fill: 'forwards' }).finished; };

/* ---------- shaking and bumping ---------- */
let shaken = false; // Pick for me starts by itself when it opens
let flips = [], big = null, hush = 0, onBump = null, grav = [0, 0, 0];
function jolted(e) {
  let a = e.acceleration; if (a?.x == null) { const g = e.accelerationIncludingGravity; if (g?.x == null) return; const v = [g.x, g.y, g.z]; grav = grav.map((o, i) => o * .85 + v[i] * .15); a = { x: v[0] - grav[0], y: v[1] - grav[1], z: v[2] - grav[2] }; }
  const m = Math.hypot(a.x, a.y, a.z), now = performance.now(); if (now < hush || document.hidden) return;
  if (here.v === 'cheers' || here.v === 'scotland') { if (m > 7) { hush = now + 1300; onBump?.(); } return; } // two phones that touch: one short knock
  if (m < 13 || S.sway === false || !(here.v === 'shelf' || here.v === 'pick' || here.v === 'play' && !here.a) || $('#dlg').open || document.activeElement?.matches('input,textarea,select')) return;
  if (big && a.x * big.x + a.y * big.y + a.z * big.z < 0) flips.push(now); big = a; flips = flips.filter(t => now - t < 1100); if (flips.length < 3) return; // there, back, there, back
  flips = []; big = null; hush = now + 4500; navigator.vibrate?.(30); if (here.v === 'pick') $('#spin')?.click(); else { shaken = true; location.hash = '#pick'; }
}
addEventListener('devicemotion', jolted);

/* ---------- cheers: two phones, tapped together ---------- */
const TOASTS = [['Slàinte mhath!', 'Say it: SLAN-cha VA. Good health.'], ['Lang may yer lum reek.', 'Long may your chimney smoke.'], ['Here’s tae us.', 'Wha’s like us? Damn few, and they’re a’ deid.'], ['Slàinte mhòr!', 'Say it: SLAN-cha VOR. Great health, one better.'], ['May the best ye’ve ever seen be the worst ye’ll ever see.', 'And the rest of the glass to that.']];
function cheersPage(id) {
  const last = shelf().filter(b => b.opened).sort((a, b) => (b.pours.at(-1)?.t || 0) - (a.pours.at(-1)?.t || 0))[0], b = get(id) || last, col = WHISKY[b?.color] || WHISKY[2]; let n = 0, a = 0, v = 0, raf = 0;
  view.innerHTML = `<div class="picker game">${top_('Cheers', 'Two phones, one each. Knock them together, gently.')}<button class="clinker" id="clk" aria-label="Clink"><svg viewBox="-70 -14 140 116" aria-hidden="true"><clipPath id="ckc"><path d="${DRAM.in}"/></clipPath><path d="${DRAM.path}" fill="#fff" fill-opacity=".1"/><g clip-path="url(#ckc)"><rect class="ckw" x="-90" y="38" width="180" height="90" fill="${col}"/></g><path d="M-17 34C-19 48-14 58-9 62" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/><path d="${DRAM.path}" fill="none" stroke="#dbe7e8" stroke-width="1.500"/></svg></button>
    <div class="asking said" aria-live="polite"><h2>${b ? esc(nameOf(b)) : 'Something golden'}</h2><p>No second phone? Tap the glass.</p></div><div class="asking"><div class="row-btns"><a class="alt" href="#scotland">Drink with Scotland</a></div></div></div>`;
  const g = $('#clk'), w = $('.ckw', g), tick = () => { if (!w.isConnected) return; v += (-slant - a) * .05; v *= .94; a = Math.max(-26, Math.min(26, a + v)); w.setAttribute('transform', `rotate(${a.toFixed(1)} 0 38)`); raf = Math.abs(v) > .04 || Math.abs(a + slant) > .2 ? requestAnimationFrame(tick) : 0; }, stir = () => { if (!raf && !calm.matches) raf = requestAnimationFrame(tick); };
  rig = { stop() { onBump = null; rig = null; }, feel: stir };
  onBump = () => { play('clink'); navigator.vibrate?.([25, 30, 50]); v = n % 2 ? 5 : -5; stir(); const [t, s] = TOASTS[n++ % TOASTS.length]; $('.said').innerHTML = `<h2>${t}</h2><p>${s}</p>`; if (calm.matches) return;
    g.firstChild.animate([{ transform: 'none' }, { transform: `translateX(${n % 2 ? 16 : -16}px) rotate(${n % 2 ? 9 : -9}deg)`, offset: .18 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
    const r = g.getBoundingClientRect(), l = Array.from({ length: 26 }, () => ({ x: r.left + r.width / 2 + some(-20, 20), y: r.top + r.height * .24, vx: some(-150, 150), vy: some(-330, -120), r: some(1.5, 4) })); sheet(1.7, (x, t, dt, W, H, al) => { x.fillStyle = col; x.globalAlpha = Math.min(1, (1.7 - t) * 1.5); for (const d of l) { d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); x.fill(); } x.globalAlpha = 1; }, { asked: true }); };
  g.onclick = () => { if (!felt) askTilt(); if (performance.now() < hush) return; hush = performance.now() + 700; onBump(); };
}

/* ---------- drink with Scotland ----------
   The cameras play in the page (Mario, 2026-12-31). Only YouTube allows that, so each one is a YouTube stream; the last field is what follows /embed/ in its address. Nothing is asked of YouTube before he taps one.
   Checked with YouTube on 2026-12-31: live, and may be shown in other pages. A stream that is started anew gets a new address, so these need replacing now and then. (The address that should always find a channel's live stream did not work for Stornoway.) */
const CAMS = [
  ...(Date.now() < Date.UTC(2027, 0, 1, 6) ? [['Edinburgh Castle, tonight', 'The Hogmanay fireworks at midnight, shown by the Daily Record.', 'blend', 'XXvnSZ96oAA']] : []),
  ['Edinburgh', 'Arthur’s Seat and Salisbury Crags, above the old town.', 'blend', 'd2Ii5ybhbQY'],
  ['Fort William', 'Loch Linnhe in the Highlands, at the foot of Ben Nevis.', 'highland', '2occtpoOu_w'],
  ['Stornoway harbour', 'Ferries and weather on the Isle of Lewis.', 'island', 'XZRikJIqxs4'],
  ['Millport', 'The seafront on the Isle of Cumbrae, in the Firth of Clyde.', 'island', 'tEnrH_QvOTs'],
  ['Around Britain', 'From camera to camera, the Highlands, Edinburgh and Oban among them.', '', 'lyROWpLIBEY'],
];
const ELSEWHERE = [['Loch Ness', 'https://www.skylinewebcams.com/en/webcam/united-kingdom/scotland/inverness/loch-ness.html'], ['Glen Coe', 'https://www.vision-environnement.com/en/webcam/scotland/highland/2050-glencoe/'], ['Oban harbour', 'https://www.oban.org.uk/webcams/']];
const onAir = () => !!$('.onair'); // a camera is playing: do not redraw the page or cover it
function airs(i) { // plays camera i in place of the landscape, or stops
  const box = $('.scot .stagebox'); if (!box) return; $('.air', box)?.remove(); box.classList.toggle('onair', i != null); $$('.cams .see').forEach((x, k) => { x.setAttribute('aria-pressed', k === i); x.closest('li').classList.toggle('on', k === i); }); if (i == null) return;
  const [n, , , v] = CAMS[i], el = document.createElement('div'); el.className = 'air'; el.innerHTML = `<div class="airbar"><p aria-live="polite"><b>${n}</b></p><button class="alt" id="airx">Stop</button></div>`;
  const f = document.createElement('iframe'); f.title = `Live camera: ${n}`; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; // without a referrer YouTube answers "error 153"
  f.src = `https://www.youtube-nocookie.com/embed/${v}${v.includes('?') ? '&' : '?'}autoplay=1&mute=1&playsinline=1&rel=0`; el.append(f); box.append(el); if (box.getBoundingClientRect().top < 0) box.scrollIntoView(); // on a phone held sideways it scrolls with the page
  $('#airx').onclick = () => { airs(null); $$('.cams .see')[i].focus({ preventScroll: true }); };
}
function scotlandPage() {
  const awake = shelf().filter(b => b.opened), day0 = Math.floor(Date.now() / 864e5), forRegion = (r, i) => { const l = awake.filter(b => b.region === r).sort(byName); return l.length ? l[(day0 + i * 5) % l.length] : null; };
  const clock = t => scotTime({ hour: 'numeric', minute: '2-digit' }, t).toLowerCase();
  view.innerHTML = `<div class="page scot"><div class="stagebox" data-r="scot" style="${skyOf('blend')}${CHAR ? charPanel('blend', [{ smoke: 1 }]) : ''}">${back('#play')}${sceneSVG('blend')}</div><div class="pad"><h1 id="sck"></h1><p class="sub" id="scs"></p><div id="scb"></div><div class="row-btns" style="margin-top:18px"><a class="go" id="raise" href="#cheers">Raise a glass</a></div>
    <section class="sec"><h2>Look in on them</h2><p id="scl"></p><ul class="cams">${CAMS.map(([n, w, r], i) => { const b = r && forRegion(r, i); return `<li>${b ? `<a href="#b/${b.id}" aria-label="${esc(nameOf(b))}">${mini(b)}</a>` : bagSVG()}<div><h3>${n}</h3><p>${w}</p>${b ? `<p class="hint">Goes with your ${esc(nameOf(b))}.</p>` : ''}</div><button class="see" aria-label="Watch ${n}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M8 5l11 7-11 7z"/><path class="st" d="M7 7h10v10H7z"/></svg></button></li>`; }).join('')}</ul><p class="hint">They play from YouTube, and only once you tap one. If a camera is off, try the next.</p><p class="hint">These may only be shown on their own sites: ${ELSEWHERE.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(', ')}.</p></section></div></div>`;
  $$('.cams .see').forEach((x, i) => x.onclick = () => airs(x.getAttribute('aria-pressed') === 'true' ? null : i));
  let n = 0; onBump = () => { play('clink'); navigator.vibrate?.([25, 30, 50]); toast(TOASTS[n++ % TOASTS.length][0]); }; rig = { stop() { onBump = null; rig = null; }, feel() {} }; // two phones knocked together clink here as well
  $('#raise').onclick = e => { if (onAir()) { e.preventDefault(); if (!felt) askTilt(); hush = performance.now() + 700; onBump(); } };
  const tick = () => {
    if (!$('#sck')) return; const now = Date.now(), light = sunAlt(EDINBURGH) > -.83, turn = nextSun(EDINBURGH, !light), h = scotHour(), left = scotBells() - now, same = clock(now) === new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(now).toLowerCase();
    const say = scotTime({ month: 'numeric', day: 'numeric' }) === '1/1' && h < 6 ? 'They are out first-footing.' : h >= 23 || h < 1 ? 'Last orders.' : h < 5 ? 'The pubs are shut and the foxes are out.' : h < 9 ? 'Porridge first.' : h < 12 ? 'A coffee, for now.' : h < 17 ? 'The pubs are open.' : 'The pubs are filling up.', c = `${clock(now)} in Edinburgh`;
    if ($('#sck').textContent !== c) { $('#sck').textContent = c; $('#scs').textContent = `${same ? '' : `${scotTime({ weekday: 'long' })}. `}${left > 0 && left < 432e5 ? 'Hogmanay, the last night of the year.' : say}`; $('#scl').textContent = light ? `It is light there until ${clock(turn)}.` : `It is dark there until ${clock(turn)}, so the towns show more than the hills.`; }
    const near = left > 0 && left < 864e5, s = Math.ceil(left / 1000), two = v => String(v).padStart(2, 0);
    $('#scb').innerHTML = near ? `<p class="count"><b>${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}</b> to the bells</p>` : left > 3e10 && scotTime({ month: 'numeric', day: 'numeric' }) === '1/1' ? '<p class="count"><b>Happy New Year</b> from Scotland</p>' : '';
    clearTimeout(scotlandPage.t); scotlandPage.t = setTimeout(tick, near ? 1010 - now % 1000 : 15e3);
  };
  tick();
}
