// Wee Dram: everything that plays from YouTube. The player itself, the bar TV (#bar), the tours on the map and the jukebox (#jukebox). The addresses are in films.js.
// Nothing is asked of YouTube before he taps something that plays. YouTube wants its player in sight and nothing drawn over it.

const TUBE = 'https://www.youtube-nocookie.com', onAir = () => !!$('#view iframe'); // something plays in the page: do not redraw it or cover it
function tube(v, title, more = '&mute=1', juke) { // v: what follows /embed/ in the address
  if (!juke) jukeStop(); // one player at a time
  const f = document.createElement('iframe'); f.title = title; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; // without a referrer YouTube answers "error 153"
  f.src = `${TUBE}/embed/${v}${v.includes('?') ? '&' : '?'}autoplay=1&playsinline=1&rel=0${more}`; return f;
}
const lookIn = c => /night|day/.test(c[4]) ? tube(c[3], `Film: ${c[0]}`, `&mute=1&loop=1&playlist=${c[3]}`) : tube(c[3], `Live camera: ${c[0]}`); // one of CAMS. A film starts over when it ends; for that YouTube wants its address a second time
/* A player asked to report says how far it is: currentTime, duration (seconds), playerState (1 playing, 2 paused, 0 at the end), videoData.
   Only what comes from YouTube's own address and from this very player counts. */
const REPORT = () => `&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
function hears(f, tell) {
  const end = () => { clearInterval(t); removeEventListener('message', on); }, on = e => {
    if (!f.isConnected) return end(); if (e.origin !== TUBE || e.source !== f.contentWindow) return; let d; try { d = JSON.parse(e.data); } catch { return; }
    if (d?.event === 'initialDelivery') clearInterval(t); if (d?.info && typeof d.info === 'object') tell(d.info);
  }, t = setInterval(() => f.isConnected ? f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), TUBE) : end(), 500); addEventListener('message', on);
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
  const cams = camsNow();
  const awake = shelf().filter(b => b.opened).sort(byName), ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  let i = Math.max(0, cams.findIndex(c => c[3] === a)), n = 0, lock, over = false;
  const late = awake.filter(b => Date.now() - (b.pours.at(-1)?.t || 0) < 432e5).sort((p, q) => q.pours.at(-1).t - p.pours.at(-1).t)[0], near = awake.filter(b => b.region === cams[i][2]); // poured this evening, or one from where the camera is
  let b = late || shuffle(near.length ? near : awake)[0];
  view.innerHTML = `<div class="bartv"><h1 class="hid">Bar TV</h1><div class="tv"></div><div class="counter"><div class="told"><p class="ckt"></p><p class="cks"></p></div>
    <div class="stand"><button id="nb" aria-label="Another bottle"></button><button id="clk" aria-label="Clink"></button><p id="nbn" aria-live="polite"></p></div>
    <div class="knobs"><button id="pv" aria-label="Camera before">${ic('M15 5l-7 7 7 7')}</button><p id="cn" aria-live="polite"></p><button id="nx" aria-label="Next camera">${ic('M9 5l7 7-7 7')}</button><a id="off" href="#scotland" aria-label="Leave the bar">${ic('M6 6l12 12M18 6L6 18')}</a></div></div></div>`;
  const g = liveGlass($('#clk'), WHISKY[b?.color] || WHISKY[2], '-30 -3 60 98');
  const put = (el, v) => { if ($(el).textContent !== v) $(el).textContent = v; };
  const show = () => { $('.tv').replaceChildren(lookIn(cams[i])); put('#cn', cams[i][0]); history.replaceState(null, '', '#bar/' + cams[i][3]); };
  const stand = () => { $('#nb').innerHTML = b ? mini(b) : bagSVG(); $('#nbn').textContent = b ? nameOf(b) : 'Nothing is awake yet'; g.color(WHISKY[b?.color] || WHISKY[2]); };
  const tick = () => { if (!$('.ckt')) return clearInterval(t); const left = scotBells() - Date.now(), s = Math.ceil(left / 1000), two = v => String(v).padStart(2, 0);
    put('.ckt', scotTime({ hour: 'numeric', minute: '2-digit' }).toLowerCase()); put('.cks', left < 864e5 ? `in Edinburgh, ${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)} to the bells` : blackout(cams[i]) ? `in Edinburgh. Too dark to see until ${scotTime({ hour: 'numeric', minute: '2-digit' }, nextSun(EDINBURGH, true)).toLowerCase()}.` : scotTime({ month: 'numeric', day: 'numeric' }) === '1/1' ? 'in Edinburgh. Happy New Year!' : `in Edinburgh, ${scotTime({ weekday: 'long' })}`); }, t = setInterval(tick, 1000);
  const awakeScreen = () => { if (!over && !document.hidden) navigator.wakeLock?.request('screen').then(l => { if (over) l.release(); else lock = l; }, () => {}); }; // the tablet does not go to sleep on the bar
  rig = { stop() { over = true; onBump = null; rig = null; clearInterval(t); lock?.release(); document.removeEventListener('visibilitychange', awakeScreen); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, feel: g.stir };
  onBump = () => { g.knock(); toast(TOASTS[n++ % TOASTS.length][0]); };
  $('#clk').onclick = () => { if (!felt) askTilt(); if (performance.now() < hush) return; hush = performance.now() + 700; onBump(); };
  $('#nb').onclick = () => { if (awake.length < 2) return; let c; do c = awake[Math.random() * awake.length | 0]; while (c === b); b = c; stand(); };
  $('#pv').onclick = () => { i = (i + cams.length - 1) % cams.length; show(); tick(); }; $('#nx').onclick = () => { i = (i + 1) % cams.length; show(); tick(); };
  show(); stand(); tick(); awakeScreen(); document.addEventListener('visibilitychange', awakeScreen); if (navigator.userActivation?.isActive) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
}

/* ---------- a tour of a distillery (the map): ten minutes of it, or most of a shorter film, puts a stamp in the passport ---------- */
const clockOf = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, 0)}`, needOf = m => Math.min(600, Math.round(m * 60 * .8)), tourLen = m => m < 2 ? 'a minute' : `${m} minutes`;
function tourBox(d) { // on the card of a distillery
  const f = TOURS[d.name]; if (!f) return ''; const at = S.seenTo[d.name]?.[0] || 0, t = S.tours[d.name];
  return `<div class="tour"><div class="row-btns"><button class="go" id="tour">${at > 60 ? 'Carry on with the tour' : t ? 'Take the tour again' : 'Take the tour'}</button>${t ? tourStamp(d, t) : ''}</div><p class="hint">${at > 60 ? `You got to ${clockOf(at)} of ${f[1]} minutes.` : `A film of ${tourLen(f[1])}, from YouTube.`}${t ? '' : f[1] > 12 ? ' Ten minutes of it earn the stamp.' : ' See it to the end for the stamp.'}</p></div>`;
}
function tour(d) {
  const box = $('.tour'), [v, mins] = TOURS[d.name]; let [at, got] = S.seenTo[d.name] || [0, 0], last = null, need = needOf(mins), kept = got, heard = false; if (at > mins * 60 - 60 || at < 20) at = 0;
  box.innerHTML = `<div class="film"></div><div class="filmbar"><p aria-live="polite"></p>${S.tours[d.name] ? '' : `<progress max="${need}" value="${got}" aria-label="Towards the stamp"></progress>`}<button class="alt" id="tourx">Stop</button></div>`; box.classList.add('on');
  const f = tube(v, `A tour of ${d.name}`, `${at ? `&start=${Math.floor(at)}` : ''}${REPORT()}`), said = $('.filmbar p', box), save = () => { if (got !== kept) { kept = got; S.seenTo[d.name] = [Math.round(at), Math.round(got)]; keep(); } };
  const word = () => { if (S.tours[d.name]) return; const w = got < 1 ? 'The stamp comes later.' : `Stamp in ${clockOf(Math.max(1, need - got))}`; if (said.textContent !== w) said.textContent = w; };
  const stampIt = () => { if (S.tours[d.name]) return; S.tours[d.name] = Date.now(); save(); keep(); $('progress', box)?.remove(); $('#byhand')?.remove(); said.innerHTML = tourStamp(d, S.tours[d.name], 'fell'); play('clink'); navigator.vibrate?.([20, 40, 60]); };
  $('.film', box).append(f); word(); said.setAttribute('aria-live', 'off');
  hears(f, i => { // only seconds that were really shown count, not what was skipped
    if (i.duration > 0) need = Math.min(600, i.duration * .8); if (!Number.isFinite(i.currentTime)) return; heard = true; const step = i.currentTime - (last ?? i.currentTime); last = i.currentTime; if (step <= 0 || step > 4) return;
    at = i.currentTime; got += step; if ($('progress', box)) { $('progress', box).max = need; $('progress', box).value = got; } word(); if (got >= need) stampIt(); if (got - kept > 15) save();
  });
  setTimeout(() => { if (!heard && f.isConnected && !S.tours[d.name]) { $('progress', box)?.remove(); said.innerHTML = '<button class="plain" id="byhand">I have seen it, stamp it</button>'; $('#byhand').onclick = stampIt; } }, 25000); // the player says nothing: then his word is good
  rig = { stop() { rig = null; save(); }, feel() {} };
  $('#tourx').onclick = () => { rig?.stop(); box.outerHTML = tourBox(d); $('#tour').onclick = () => tour(d); $('#tour').focus({ preventScroll: true }); };
  box.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
}
function tourStamp(d, t, cls = '') {
  const c = yarn(d.region), i = [...d.name].reduce((s, x) => s + x.charCodeAt(0), 0), nm = d.name.toUpperCase(), when = new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  return `<svg class="tst ${cls}" viewBox="0 0 120 120" role="img" aria-label="Toured ${esc(d.name)}, ${day(t)}"><g transform="rotate(${i % 23 - 11} 60 60)" fill="none" stroke="${c}"><rect x="7" y="17" width="106" height="86" rx="${i % 2 ? 12 : 43}" stroke-width="3.500"/><rect x="13" y="23" width="94" height="74" rx="${i % 2 ? 7 : 37}" stroke-width="1.500"/><g stroke="none">${pagoda(60, 53, .42, c, c)}</g><g fill="${c}" stroke="none" text-anchor="middle" class="lt"><text x="60" y="74" font-size="${fitText(nm, 17, 84)}">${esc(nm)}</text><text x="60" y="88" font-size="9.500">${when}</text></g></g></svg>`;
}

/* ---------- the jukebox (#jukebox): it plays on while he goes about the app, in a corner outside the page ---------- */
const SIDES = Object.keys(RECORDS), vinyl = r => `<svg class="vin" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="49" fill="#14110f"/>${[44, 38, 32, 26].map(q => `<circle r="${q}" fill="none" stroke="#4a4440" stroke-width=".8"/>`).join('')}<path d="M-9-47A48 48 0 0 1 9-47L4-20H-4zM-9 47A48 48 0 0 0 9 47L4 20H-4z" fill="#fff" opacity=".13"/><circle r="18" fill="${yarn(r)}"/><path d="M-18 0H18M0-18V18" stroke="#fff" stroke-width="2" opacity=".45"/><circle r="3" fill="#efe5d4"/></svg>`;
const ICON = { play: 'M8 5l11 7-11 7z', stop: 'M7 7h10v10H7z', next: 'M5 5l9 7-9 7zM16 5h3v14h-3z' }, icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const jukeOn = () => $('.juke')?.dataset.r || '';
const most = l => { const c = {}; for (const b of l) if (b) c[b.region] = (c[b.region] || 0) + 1; return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; };
function jukeMark() { const r = jukeOn(); document.documentElement.toggleAttribute('data-juke', !!r); $$('[data-rec]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.rec === r); x.closest('li,.machine')?.classList.toggle('on', x.dataset.rec === r); }); $('#mus')?.replaceChildren(r ? 'Stop the music' : 'Music for this table'); }
function jukeStop() { if (!$('.juke')) return; $('.juke').remove(); jukeMark(); }
function jukePlay(r) {
  jukeStop(); const el = document.createElement('aside'), i = SIDES.indexOf(r), rest = [...SIDES.slice(i + 1), ...SIDES.slice(0, i)]; el.className = 'juke'; el.setAttribute('aria-label', 'Jukebox'); let began = false;
  el.innerHTML = `<div class="jf"></div><div class="jt"><p aria-live="polite"><b></b><span></span></p><div class="jb"><button id="jn" aria-label="Next record">${icon('next')}</button><button id="jx" aria-label="Stop the music">${icon('stop')}</button></div></div>`;
  const now = k => { el.dataset.r = k; el.style.setProperty('--c', yarn(k)); $('b', el).textContent = RECORDS[k][0]; $('span', el).textContent = REGIONS[k].name; jukeMark(); };
  const f = tube(`${RECORDS[r][2]}?playlist=${rest.map(k => RECORDS[k][2]).join()}`, 'Jukebox', REPORT(), true); $('.jf', el).append(f); document.body.append(el); now(r); // one record after another, all evening
  hears(f, x => { const k = SIDES.find(k => RECORDS[k][2] === x.videoData?.video_id); if (k && k !== el.dataset.r) now(k); if (x.playerState === 1 && !began) { began = true; $('span', el).textContent = REGIONS[el.dataset.r].name; } });
  setTimeout(() => { if (!began && el.isConnected) $('span', el).textContent = 'Not playing? Press play in the picture.'; }, 6000); // phones often want a tap on the player itself before they make a sound
  $('#jx', el).onclick = () => { jukeStop(); ($('#mus') || $('[data-rec]') || $('h1', view))?.focus({ preventScroll: true }); }; $('#jn', el).onclick = () => { jukePlay(SIDES[(SIDES.indexOf(el.dataset.r) + 1) % SIDES.length]); $('#jn').focus({ preventScroll: true }); };
}
function jukebox() {
  const all = shelf(), b = all.filter(b => b.pours.length).sort((p, q) => q.pours.at(-1).t - p.pours.at(-1).t)[0], r = b?.region || most(all) || 'highland', [n, w] = RECORDS[r], where = { island: 'the Islands', highland: 'the Highlands', lowland: 'the Lowlands', blend: 'here and there', world: 'further afield' }[r] || REGIONS[r].name, see = k => `<button class="see" data-rec="${k}" aria-label="Play ${RECORDS[k][0]}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="${ICON.play}"/><path class="st" d="${ICON.stop}"/></svg></button>`;
  view.innerHTML = `<div class="picker game jukeroom">${top_('Pub jukebox')}
    <div class="machine"><svg class="cab" viewBox="0 0 320 300" aria-hidden="true"><path d="M20 300V150a140 140 0 0 1 280 0v150z" fill="${CHAR ? '#2a1a10' : '#7c4a24'}"/>${[['#c93a2b', 126], ['#f6bd27', 114], ['#2fae84', 102]].map(([c, q]) => `<path d="M${160 - q} 300V150a${q} ${q} 0 0 1 ${2 * q} 0v150" fill="none" stroke="${c}" stroke-width="7" class="neon"/>`).join('')}<path d="M66 300V150a94 94 0 0 1 188 0v150z" fill="#0c171c"/></svg><div class="plate">${vinyl(r)}</div></div>
    <div class="steps"><h2>${esc(n)}</h2><p>${b ? `You last poured ${esc(nameOf(b))}, from ${where}. This goes with it.` : `More of your bottles come from ${where} than from anywhere else, so start with this one.`}</p><div class="row-btns"><button class="go" data-rec="${r}" aria-pressed="false"><span class="pl">Play it</span><span class="st">Stop the music</span></button></div></div>
    <div class="left">${howHere('jukebox')}<h2>The other records</h2><ul class="cams recs">${SIDES.filter(k => k !== r).map(k => `<li>${vinyl(k)}<div><h3>${esc(RECORDS[k][0])}</h3><p>${esc(RECORDS[k][1])}</p><p class="hint">For ${REGIONS[k].name}. ${RECORDS[k][3]} minutes.</p></div>${see(k)}</li>`).join('')}</ul><p class="hint">They play from YouTube, one after the other, and go on while you use the rest of the app. The picture has to stay in sight, and a locked phone stops the music.</p></div></div>`;
  $$('[data-rec]').forEach(x => x.onclick = () => jukeOn() === x.dataset.rec ? jukeStop() : jukePlay(x.dataset.rec)); jukeMark();
}
// on a tasting night: what suits most of the bottles. In a blind one it must not give them away
const tableMusic = n => n.blind && n.step !== 'over' ? 'blend' : most(n.lot.map(x => get(x.id))) || 'blend';
