// Wee Dram: everything that plays from YouTube. The player itself, and the bar TV (#bar). The cameras are listed in effects.js.
// Nothing is asked of YouTube before he taps something that plays. YouTube wants its player in sight and nothing drawn over it.

const onAir = () => !!$('#view iframe'); // something plays in the page: do not redraw it or cover it
function tube(v, title, more = '&mute=1') { // v: what follows /embed/ in the address
  const f = document.createElement('iframe'); f.title = title; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; // without a referrer YouTube answers "error 153"
  f.src = `https://www.youtube-nocookie.com/embed/${v}${v.includes('?') ? '&' : '?'}autoplay=1&playsinline=1&rel=0${more}`; return f;
}

/* ---------- a glass that moves: it follows the device, and rocks when it is knocked ---------- */
function liveGlass(el, col, box = '-70 -14 140 116') {
  el.innerHTML = `<svg viewBox="${box}" aria-hidden="true"><clipPath id="ckc"><path d="${DRAM.in}"/></clipPath><path d="${DRAM.path}" fill="#fff" fill-opacity=".1"/><g clip-path="url(#ckc)"><rect class="ckw" x="-90" y="38" width="180" height="90" fill="${col}"/></g><path d="M-17 34C-19 48-14 58-9 62" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/><path d="${DRAM.path}" fill="none" stroke="#dbe7e8" stroke-width="1.500"/></svg>`;
  const w = $('.ckw', el); let a = 0, v = 0, raf = 0, n = 0;
  const tick = () => { if (!w.isConnected) return; v += (-slant - a) * .05; v *= .94; a = Math.max(-26, Math.min(26, a + v)); w.setAttribute('transform', `rotate(${a.toFixed(1)} 0 38)`); raf = Math.abs(v) > .04 || Math.abs(a + slant) > .2 ? requestAnimationFrame(tick) : 0; }, stir = () => { if (!raf && !calm.matches) raf = requestAnimationFrame(tick); };
  return { stir, color: c => w.setAttribute('fill', c), knock() { const s = n++ % 2 ? 1 : -1; play('clink'); navigator.vibrate?.([25, 30, 50]); v = s * 5; stir(); if (!calm.matches) el.firstChild.animate([{ transform: 'none' }, { transform: `translateX(${-16 * s}px) rotate(${-9 * s}deg)`, offset: .18 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.9,.3,1.3)' }); } };
}

/* ---------- the bar TV: prop the tablet up, the camera fills the screen, and the bar below it has the time there and tonight's bottle ---------- */
function barTV(a) {
  const awake = shelf().filter(b => b.opened).sort(byName), ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  let i = Math.max(0, CAMS.findIndex(c => c[3] === a)), n = 0, lock, over = false;
  const late = awake.filter(b => Date.now() - (b.pours.at(-1)?.t || 0) < 432e5).sort((p, q) => q.pours.at(-1).t - p.pours.at(-1).t)[0], near = awake.filter(b => b.region === CAMS[i][2]); // poured this evening, or one from where the camera is
  let b = late || shuffle(near.length ? near : awake)[0];
  view.innerHTML = `<div class="bartv"><h1 class="hid">Bar TV</h1><div class="tv"></div><div class="counter"><div class="told"><p class="ckt"></p><p class="cks"></p></div>
    <div class="stand"><button id="nb" aria-label="Another bottle"></button><button id="clk" aria-label="Clink"></button><p id="nbn" aria-live="polite"></p></div>
    <div class="knobs"><button id="pv" aria-label="Camera before">${ic('M15 5l-7 7 7 7')}</button><p id="cn" aria-live="polite"></p><button id="nx" aria-label="Next camera">${ic('M9 5l7 7-7 7')}</button><a id="off" href="#scotland" aria-label="Leave the bar">${ic('M6 6l12 12M18 6L6 18')}</a></div></div></div>`;
  const g = liveGlass($('#clk'), WHISKY[b?.color] || WHISKY[2], '-30 -3 60 98');
  const show = () => { $('.tv').replaceChildren(tube(CAMS[i][3], `Live camera: ${CAMS[i][0]}`)); $('#cn').textContent = CAMS[i][0]; history.replaceState(null, '', '#bar/' + CAMS[i][3]); };
  const stand = () => { $('#nb').innerHTML = b ? mini(b) : bagSVG(); $('#nbn').textContent = b ? nameOf(b) : 'Nothing is awake yet'; g.color(WHISKY[b?.color] || WHISKY[2]); };
  const tick = () => { if (!$('.ckt')) return clearInterval(t); const left = scotBells() - Date.now(), s = Math.ceil(left / 1000), two = v => String(v).padStart(2, 0), put = (el, v) => { if ($(el).textContent !== v) $(el).textContent = v; };
    put('.ckt', scotTime({ hour: 'numeric', minute: '2-digit' }).toLowerCase()); put('.cks', left < 864e5 ? `in Edinburgh, ${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)} to the bells` : scotTime({ month: 'numeric', day: 'numeric' }) === '1/1' ? 'in Edinburgh. Happy New Year!' : `in Edinburgh, ${scotTime({ weekday: 'long' })}`); }, t = setInterval(tick, 1000);
  const awakeScreen = () => { if (!over && !document.hidden) navigator.wakeLock?.request('screen').then(l => { if (over) l.release(); else lock = l; }, () => {}); }; // the tablet does not go to sleep on the bar
  rig = { stop() { over = true; onBump = null; rig = null; clearInterval(t); lock?.release(); document.removeEventListener('visibilitychange', awakeScreen); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, feel: g.stir };
  onBump = () => { g.knock(); toast(TOASTS[n++ % TOASTS.length][0]); };
  $('#clk').onclick = () => { if (!felt) askTilt(); if (performance.now() < hush) return; hush = performance.now() + 700; onBump(); };
  $('#nb').onclick = () => { if (awake.length < 2) return; let c; do c = awake[Math.random() * awake.length | 0]; while (c === b); b = c; stand(); };
  $('#pv').onclick = () => { i = (i + CAMS.length - 1) % CAMS.length; show(); }; $('#nx').onclick = () => { i = (i + 1) % CAMS.length; show(); };
  show(); stand(); tick(); awakeScreen(); document.addEventListener('visibilitychange', awakeScreen); if (navigator.userActivation?.isActive) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
}
