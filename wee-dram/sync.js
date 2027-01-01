// Wee Dram: the shelf kept in step between devices through a private GitHub repository, and the photos of the bottles.
'use strict';
/* G is what this device knows about GitHub. It has its own storage name, so the token never gets into a backup, a link or the shared file.
   { repo, token, at (last time in step), sig (the shelf as it was then), sent [photos that are up], drop [photos to take down], woe (what went wrong last) }
   In the repository, in the folder wee-dram: shelf.json (bottles, wishes, tasting nights, battles, best scores, distillery tours) and photos/ (his photos, and the labels he cut out of them). The rest of that repository is other work of his: never read, list or write outside the folder. */
const GKEY = 'wee-dram-github', HOME = 'mlococo88/Temp_App_ouputs', DIR = 'wee-dram/', FILE = DIR + 'shelf.json', PHOTOS = DIR + 'photos/', FORMAT = 1;
let G = readG();
function readG() { try { const g = JSON.parse(localStorage.getItem(GKEY)); if (g?.token && g.repo) return { sent: [], drop: [], ...g }; } catch {} return {}; }
function keepG() { try { G.token ? localStorage.setItem(GKEY, JSON.stringify(G)) : localStorage.removeItem(GKEY); } catch {} }
addEventListener('storage', e => { if (e.key === GKEY) G = readG(); });

const WOES = {
  offline: 'GitHub is out of reach just now. Changes wait on this device and go up by themselves.',
  busy: 'GitHub was busy. The next try is automatic.',
  token: 'GitHub does not accept this token. It may have run out, or a piece is missing. Make a new one and paste it in.',
  rights: 'This token can read the shelf but not change it. It needs the permission Contents, set to Read and write.',
  repo: 'This token cannot see that repository. Check the name, and that the token was given access to it.',
  broken: 'The shelf file in GitHub could not be read, so nothing was changed there. An earlier version of the file is in its history on GitHub.',
  newer: 'This page is older than the shelf in GitHub. Refresh it to go on.',
};
const passing = k => k === 'offline' || k === 'busy'; // these mend themselves
const woe = kind => Object.assign(new Error(WOES[kind] || kind), { kind });

/* ---------- talking to GitHub ---------- */
async function hub(path, { method = 'GET', body, raw } = {}, g = G) {
  const gist = path.startsWith('/gists'); let r; try { r = await fetch(`https://api.github.com${gist ? '' : `/repos/${g.repo}`}${path}`, { method, cache: 'no-store', signal: AbortSignal.timeout?.(25000), headers: { Authorization: `Bearer ${g.token}`, Accept: `application/vnd.github${raw ? '.raw' : path && !gist && method === 'GET' ? '.object' : ''}+json` }, body: body && JSON.stringify(body) }); } catch { throw woe('offline'); }
  if (r.ok) return raw ? r.blob() : r.status === 204 ? null : r.json();
  const says = (await r.json().catch(() => ({}))).message || '', c = r.status;
  throw woe(c === 401 ? 'token' : c === 404 ? 'gone' : c === 409 || c === 422 ? 'clash' : c === 403 && !/rate limit/i.test(says) ? 'rights' : 'busy');
}
const to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const from64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));

async function pull(g = G) {
  let f; try { f = await hub(`/contents/${FILE}`, {}, g); } catch (e) {
    if (e.kind !== 'gone') throw e; // no file: a new repository, or one the token cannot see
    try { await hub('', {}, g); } catch (x) { throw x.kind === 'gone' ? woe('repo') : x; } return {};
  }
  const text = f.content ? from64(f.content) : await (await hub(`/contents/${FILE}`, { raw: true }, g)).text(); // over 1 MB it comes without its content
  let data; try { data = JSON.parse(text); } catch { throw woe('broken'); }
  if (data.v > FORMAT) throw woe('newer'); if (!Array.isArray(data.bottles)) throw woe('broken');
  return { sha: f.sha, data };
}

/* ---------- joining two copies: the newer version of each bottle, wish or night wins ---------- */
const LOWBEST = ['mystery', 'blind', 'pairs'], better = (k, a, b) => a == null ? b : b == null ? a : LOWBEST.includes(k) ? Math.min(a, b) : Math.max(a, b);
function merge(mine, theirs, tidy) { // in place: the page on screen holds on to these very objects
  const have = new Map(mine.map(x => [x.id, x])), got = new Set();
  for (const raw of theirs || []) {
    if (!raw?.id) continue; const n = tidy(raw), m = have.get(n.id);
    if (!m) { mine.push(n); have.set(n.id, n); got.add(n.id); } else if (n.t > m.t) { for (const k in m) delete m[k]; Object.assign(m, n); got.add(n.id); }
  }
  return got;
}
const newerHere = (mine, theirs) => { const t = new Map((theirs || []).filter(x => x?.id).map(x => [x.id, +x.t || 0])); return mine.filter(x => !t.has(x.id) || x.t > t.get(x.id)); };
const ours = () => record().bottles, sig = () => [...ours(), ...S.nights, ...S.battles].map(x => x.id + x.t).join() + JSON.stringify(S.best) + JSON.stringify(S.tours) + S.barAt;
// one line for each bottle, so the history on GitHub shows what changed
const asFile = () => { const l = a => a.length ? `[\n${a.map(x => JSON.stringify(x)).join(',\n')}\n]` : '[]'; return `{"app":"wee-dram","v":${FORMAT},\n"bar":${JSON.stringify({ name: S.bar, wall: S.wall, t: S.barAt })},\n"best":${JSON.stringify(S.best)},\n"tours":${JSON.stringify(S.tours)},\n"nights":${l(S.nights)},\n"battles":${l(S.battles)},\n"bottles":${l(ours())}}\n`; };

/* ---------- one round: fetch, join, send back what is newer here ---------- */
let syncing = null, soon = 0;
function later() { if (!G.token || sig() === G.sig) return; clearTimeout(soon); soon = setTimeout(() => sync(), 2500); } // keep() in app.js calls this
function sync() { clearTimeout(soon); soon = 0; if (!G.token) return Promise.resolve(false); return syncing ??= oneRound().finally(() => { syncing = null; tellNav(); later(); }); }
async function oneRound() {
  const g = G; let got = new Set(), named = false;
  try {
    for (let i = 0; ; i++) {
      const { sha, data } = await pull(g); if (G.token !== g.token) return false; // stopped meanwhile
      const seen = data || {}, best = Object.fromEntries(Object.entries(seen.best || {}).filter(([k, v]) => /^\w{1,12}$/.test(k) && v > 0));
      got = new Set([...got, ...merge(S.bottles, seen.bottles, clean), ...merge(S.nights, seen.nights, cleanNight), ...merge(S.battles, seen.battles, cleanBattle)]);
      for (const k in best) S.best[k] = better(k, S.best[k], +best[k]);
      const tours = cleanTours(seen.tours); for (const k in tours) S.tours[k] = Math.min(S.tours[k] || Infinity, tours[k]); // the day he first saw it
      const sign = { name: str(seen.bar?.name, 30), wall: /^[pc]$/.test(seen.bar?.wall) ? seen.bar.wall : '', t: num(seen.bar?.t, 0, 9e15, 0) }; if (sign.t && sign.t >= S.barAt && (sign.t > S.barAt || sign.name !== S.bar)) { named = true; S.bar = sign.name; S.wall = sign.wall; S.barAt = sign.t; } // names from before v=21 carry no time: of those, the first to arrive in GitHub stays
      const send = newerHere(ours(), seen.bottles), nights = newerHere(S.nights, seen.nights), fights = newerHere(S.battles, seen.battles), mark = sig(), up = send.length || nights.length || fights.length || S.barAt > sign.t || Object.keys(S.best).some(k => S.best[k] !== best[k]) || Object.keys(S.tours).some(k => S.tours[k] !== tours[k]);
      if (up) try { await hub(`/contents/${FILE}`, { method: 'PUT', body: { message: `Wee Dram: ${send.length > 3 ? plural(send.length, 'bottle') : send.map(nameOf).join(', ') || (nights.length ? 'a tasting night' : fights.length ? 'a battle of the bottles' : S.barAt > sign.t ? 'the guest menu' : Object.keys(S.tours).some(k => !tours[k]) ? 'a distillery tour' : 'best scores')}`, content: to64(new TextEncoder().encode(asFile())), sha } }, g); } catch (e) { if (e.kind === 'clash' && i < 4) continue; throw e.kind === 'gone' ? woe('rights') : e.kind === 'clash' ? woe('busy') : e; }
      if (G.token !== g.token) return false; G.sig = mark; break;
    }
    G.at = Date.now(); keep(); // always: from here on the built-in list no longer fills an empty device
    await sendPhotos(g); delete G.woe; keepG(); await hang(); bringAll(); if (here.v === 'guests' && (named || got.size) && !$('#dlg').open && !document.activeElement?.matches('.name8 input,.list8 input')) { const y = scrollY, open = $('.which8')?.open; draw(); scrollTo(0, y); if (open) $('.which8').open = true; }
  } catch (e) { if (!e.kind) throw e; const k = WOES[e.kind] ? e.kind : 'busy', first = G.woe !== k; if (G.token !== g.token) return false; G.woe = k; keepG(); if (first && !passing(k) && here.v !== 'sync') toast('Syncing has stopped. The Ledger says why.'); }
  if (got.size) { if (G.woe) keep(); showNew(got); } else if (here.v === 'ledger' && $('#syncsay')) $('#syncsay').innerHTML = syncSay();
  return !G.woe;
}
/* The menu behind the code on the wall: one public gist with the text that menuCode() in menu.js makes. Guests read it without a token (wallMenu there).
   G: gist (its id), hung (what this device last put there), hungAt, wallWoe (what went wrong last). A failure here never stops the syncing of the shelf. */
async function hang(look = S.wall, now) {
  const g = G; if (!g.token || !look || VISITOR) return false;
  try {
    const code = await menuCode(onMenu(), barName(), look); if (!now && !g.wallWoe && g.hung === code) return true;
    const body = { description: 'The whisky menu behind the code on the wall (Wee Dram)', files: { [WALLFILE]: { content: code } } }; let id = g.gist || onWall(await hub('/gists?per_page=100', {}, g))?.id;
    if (id) try { await hub(`/gists/${id}`, { method: 'PATCH', body }, g); } catch (e) { if (e.kind !== 'gone') throw e; id = ''; } // it was deleted on GitHub
    if (!id) id = (await hub('/gists', { method: 'POST', body: { ...body, public: true } }, g)).id;
    if (G.token !== g.token) return false; Object.assign(G, { gist: id, hung: code, hungAt: Date.now() }); delete G.wallWoe;
  } catch (e) { if (!e.kind) throw e; if (G.token !== g.token) return false; G.wallWoe = e.kind === 'gone' ? 'rights' : e.kind; }
  keepG(); return !G.wallWoe;
}
async function takeDown() {
  const g = G; try { const id = g.gist || onWall(await hub('/gists?per_page=100', {}, g))?.id; if (id) await hub(`/gists/${id}`, { method: 'DELETE' }, g); } catch (e) { if (!e.kind) throw e; if (e.kind !== 'gone') { G.wallWoe = e.kind; keepG(); return false; } }
  for (const k of ['gist', 'hung', 'hungAt', 'wallWoe']) delete G[k]; keepG(); return true;
}
function showNew(ids) { // what came in goes on the screen, but not while he is in the middle of something
  if ($('form') || $('#dlg').open || ['play', 'pick', 'map', 'sync', 'guests', 'menu', 'scotland', 'cheers', 'bar', 'jukebox', 'label'].includes(here.v) || $('#undo') || document.activeElement?.matches('textarea,input:not([type=checkbox],[type=radio])')) { if (here.v === 'shelf' && $('.panels')) { arrive = false; panels(); } return; }
  if (here.v === 'b' && !ids.has(here.a)) return; const y = scrollY; rig?.stop(); rig = null; arrive = false; draw(); scrollTo(0, y);
}
const tellNav = () => { const a = $('#nav [data-v=ledger]'), bad = !!G.woe && !passing(G.woe); a.classList.toggle('woe', bad); bad ? a.setAttribute('aria-label', 'Ledger, syncing has stopped') : a.removeAttribute('aria-label'); };
document.addEventListener('visibilitychange', () => { if (!G.token) return; if (document.hidden ? soon : Date.now() - (G.at || 0) > 15000 || sig() !== G.sig) sync(); });
addEventListener('online', () => sync());

/* ---------- the photos: kept in IndexedDB, as localStorage is too small for them ---------- */
const album = (() => {
  let db; const open = () => db ??= new Promise((ok, no) => { const r = indexedDB.open('wee-dram-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
  const act = async (mode, f) => { const t = (await open()).transaction('p', mode), r = f(t.objectStore('p')); return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  // kept as bare bytes: a private window of Safari takes a Blob without a word and then has nothing. Versions up to v=13 kept Blobs, and those are still read
  return { get: async k => { const v = await act('readonly', s => s.get(k)); return v instanceof ArrayBuffer ? new Blob([v], { type: 'image/jpeg' }) : v; }, put: async (k, v) => { const d = await v.arrayBuffer(); return act('readwrite', s => s.put(d, k)); }, drop: k => act('readwrite', s => s.delete(k)) };
})();
async function onCanvas(file, most) { // most: how many dots the longer side may have
  const im = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, most / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); im.close(); return c;
}
async function shrink(file) { // drawing it again also leaves out the place where it was taken
  const c = await onCanvas(file, 1400); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/jpeg', .82));
}
// all pictures of a bottle: the photo, and what he cut out of photos for its label and its box (labels.js)
const picturesOf = b => [b.photo, b.mylab?.p, b.mybox?.p].filter(Boolean);
async function newPhoto(b, file) { const p = await shrink(file), n = `${b.id}-${Date.now().toString(36)}.jpg`, old = b.photo; await album.put(n, p); b.photo = n; dropFile(old); touch(b); asTaken = { of: n, file }; }
async function fileOf(n) { // from this device, else from GitHub
  let p = await album.get(n).catch(() => null); if (p || !G.token) return p;
  p = await hub(`/contents/${PHOTOS}${n}`, { raw: true }); p = new Blob([p], { type: 'image/jpeg' }); G.sent = [...new Set([...G.sent, n])]; keepG(); album.put(n, p).catch(() => {}); return p;
}
function dropFile(n) { if (!n || S.bottles.some(b => !b.gone && picturesOf(b).includes(n))) return; album.drop(n).catch(() => {}); if (G.token) { G.drop.push(n); G.sent = G.sent.filter(x => x !== n); keepG(); } }
function unphoto(b) { const n = b.photo; b.photo = ''; dropFile(n); }
async function sendPhotos(g) { // one after the other: GitHub refuses two at a time
  for (const [n, b] of S.bottles.filter(b => !b.gone).flatMap(b => picturesOf(b).map(n => [n, b])).filter(([n]) => !G.sent.includes(n))) {
    const p = await album.get(n).catch(() => null); if (!p) continue;
    try { await hub(`/contents/${PHOTOS}${n}`, { method: 'PUT', body: { message: `Wee Dram ${n === b.photo ? 'photo' : 'label'}: ${nameOf(b)}`, content: to64(new Uint8Array(await p.arrayBuffer())) } }, g); } catch (e) { if (e.kind !== 'clash') throw e.kind === 'gone' ? woe('rights') : e; } // clash: it is up already
    G.sent.push(n); keepG();
  }
  for (const n of [...G.drop]) { try { const f = await hub(`/contents/${PHOTOS}${n}`, {}, g); await hub(`/contents/${PHOTOS}${n}`, { method: 'DELETE', body: { message: 'Wee Dram photo removed', sha: f.sha } }, g); } catch (e) { if (e.kind !== 'gone') throw e; } G.drop = G.drop.filter(x => x !== n); keepG(); }
}
function photoPart(b) { // on the bottle's page
  const el = $('#snap'); if (!el) return; const own = !!mine(b, b.boxed ? 'mybox' : 'mylab'), what = own ? 'Change the label' : 'Use my photo as the label', on = `#label/${b.id}`;
  el.innerHTML = b.photo ? `<div class="pic"><p>Fetching the photo.</p></div><div class="row-btns"><a class="go" href="${on}">${what}</a>${pickFile('Change the photo')}<button class="plain" id="nophoto">Remove the photo</button></div>` : `<p>Take a picture of the bottle and mark where its label is. The bottle then wears it here, on the shelf and in the games.</p><div class="row-btns" style="margin-top:14px"><span class="aslab">${pickFile(what, 'go')}</span>${pickFile('Only add a photo')}</div>`;
  if (!b.photo) takes($('.aslab', el), b, () => { location.hash = on; });
  const rest = $('.row-btns', el); takes(b.photo ? rest : rest.lastChild, b, () => { photoPart(b); toast('Photo saved.'); });
  if (!b.photo) return; $('#nophoto', el).onclick = () => { unphoto(b); touch(b); photoPart(b); $('#snap input')?.focus({ preventScroll: true }); };
  const name = b.photo; fileOf(name).then(p => { if (!el.isConnected || b.photo !== name) return; if (!p) throw 0; const u = URL.createObjectURL(p), i = new Image(); i.alt = `Your photo of ${nameOf(b)}`; i.onload = () => URL.revokeObjectURL(u); i.src = u; $('.pic', el).replaceChildren(i); }).catch(() => { if (el.isConnected && b.photo === name && $('.pic', el)) $('.pic', el).innerHTML = `<p>${G.token ? 'The photo has not arrived from the other device yet.' : 'This photo is on another device.'}</p>`; });
}

/* ---------- the page where a device is connected ---------- */
const clock = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${plural(m, 'minute')} ago` : day(t) === day(Date.now()) ? `today at ${new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : day(t); };
const syncSay = () => !G.token ? 'This shelf is kept on this device only. Connect your phone, tablet and computer to GitHub and a change on one shows up on the others.' : G.woe ? `<b class="err">${WOES[G.woe] || WOES.busy}</b>${G.at ? ` Last in step ${clock(G.at)}.` : ''}` : `In step with GitHub, checked ${G.at ? clock(G.at) : 'just now'}.`;
const tokenLink = repo => `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({ name: 'Wee Dram', description: 'Lets the Wee Dram app keep the shelf in step', target_name: repo.split('/')[0], expires_in: '365', contents: 'write', gists: 'write' })}`;
function syncPage() {
  const on = !!G.token, repo = G.repo || HOME;
  view.innerHTML = `<div class="page pad"><h1>${on ? 'Your devices are connected' : 'Keep your devices in step'}</h1><p class="sub" id="syncsay" role="status">${on ? syncSay() : 'Your shelf is kept in a folder of a private repository in your GitHub account. Each device needs the token once.'}</p>
  ${on ? `<div class="row-btns" style="margin-top:18px"><button class="go" id="now">Sync now</button><button class="alt" id="stop">Stop on this device</button></div><section class="sec"><h2>Add another device</h2><p>Open Wee Dram there, go to the Ledger, choose “Connect to GitHub” and paste the same token. If your browser saved it as a password, it fills it in for you.</p></section><section class="sec"><h2>Where it is</h2><p><a href="https://github.com/${esc(repo)}/tree/HEAD/wee-dram" target="_blank" rel="noopener">github.com/${esc(repo)}, folder wee-dram</a>. Every change is a version there, so nothing is lost for good.</p></section>` : ''}
  ${on && !['token', 'rights', 'repo'].includes(G.woe) ? '' : `<section class="sec"><h2>${on ? 'Make a new token' : 'First, make a token'}</h2><p>If another of your apps already has a token for ${esc(repo.split('/')[1])}, paste that one below and skip this part.</p><p>Otherwise GitHub opens with most of it filled in. Do these three things there:</p><ol class="todo"><li>Under Repository access, choose “Only select repositories” and pick <b>${esc(repo.split('/')[1])}</b>.</li><li>Check that Permissions lists Contents as “Read and write”. Gists is only for the guest menu on the wall, so leave it out if you do not want that.</li><li>Press “Generate token” and copy it. GitHub shows it only once.</li></ol><p><a class="go" id="mk" href="${esc(tokenLink(repo))}" target="_blank" rel="noopener">Open GitHub</a></p></section>
  <section class="sec"><h2>Then paste it here</h2><form class="f" id="gf" novalidate><div><label class="t" for="tok">Token</label><div class="peek"><input id="tok" name="password" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" aria-describedby="ge tokwhy"><button type="button" class="plain" id="show" aria-pressed="false" aria-label="Show the token">Show</button></div><p id="tokwhy" class="hint">It stays in this browser. It opens everything in that repository, so do not paste it anywhere else.</p></div>
  <div><label class="t" for="rep">Repository</label><input id="rep" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(repo)}"></div><p class="err" id="ge" role="alert"></p><div class="row-btns"><button class="go" id="join">Connect</button></div></form></section>`}<p style="margin-top:30px"><a class="alt" href="#ledger">Back to the ledger</a></p></div>`;
  if ($('#now')) $('#now').onclick = async () => { $('#syncsay').textContent = 'Looking at GitHub.'; const ok = await sync(); if (here.v !== 'sync') return; if (!ok && !passing(G.woe)) { draw(); $('#syncsay').tabIndex = -1; $('#syncsay').focus(); } else $('#syncsay').innerHTML = syncSay(); };
  if ($('#stop')) $('#stop').onclick = () => ask(`<h2>Stop syncing here?</h2><p>This device forgets the token. The bottles stay on it, and GitHub and your other devices keep theirs.</p><div class="row-btns"><button class="go" id="yes">Stop syncing</button><button class="alt" data-x>Keep syncing</button></div>`, d => $('#yes', d).onclick = () => { d.close(); clearTimeout(soon); G = {}; keepG(); tellNav(); draw(); toast('This device keeps its own copy from now on.'); $('h1', view).tabIndex = -1; $('h1', view).focus(); });
  const f = $('#gf'); if (!f) return; const err = m => { $('#ge').textContent = m; if (m) { $('#tok').setAttribute('aria-invalid', 'true'); $('#join').textContent = 'Connect'; } else $('#tok').removeAttribute('aria-invalid'); return false; };
  $('#show').onclick = () => { const t = $('#tok'), s = t.type === 'password'; t.type = s ? 'text' : 'password'; $('#show').textContent = s ? 'Hide' : 'Show'; $('#show').setAttribute('aria-pressed', s); };
  $('#rep').onchange = () => { const r = $('#rep').value.trim(); if (/^[\w.-]+\/[\w.-]+$/.test(r)) $('#mk').href = tokenLink(r); };
  let busy = false; f.onsubmit = async e => {
    e.preventDefault(); if (busy) return; const token = $('#tok').value.trim(), r = $('#rep').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''); err('');
    if (!token) { $('#tok').focus(); return err('Paste the token first.'); } if (!/^[\w.-]+\/[\w.-]+$/.test(r)) { $('#rep').focus(); return err(`Write the repository as owner/name, like ${HOME}.`); }
    if (/^gh[a-z]_/.test(token)) return err('That is a classic token, which opens every repository you have. Make a fine-grained one with the button above: it starts with github_pat_.');
    if (!/^github_pat_\w{20,}$/.test(token)) return err('That does not look like a whole token. It starts with github_pat_ and is about 90 characters long.');
    busy = true; $('#join').textContent = 'Connecting'; const g = { repo: r, token };
    try {
      const about = await hub('', {}, g).catch(x => { throw x.kind === 'gone' ? woe('repo') : x; }); if (!about.private) return err('That repository is public: anyone could read your notes and see your photos. Use a private one.');
      const was = G, n = all().length; G = { sent: [], drop: [], ...(was.repo === r ? was : {}), ...g }; delete G.woe; if (!await sync()) { const k = G.woe; G = was; keepG(); tellNav(); return err(WOES[k] || WOES.busy); }
      play('clink'); const m = all().length; toast(m > n ? `Connected. ${plural(m - n, 'bottle')} came in.` : `Connected. ${plural(m, 'bottle')} in step.`); location.hash = '#ledger';
    } catch (x) { if (!x.kind) throw x; err(WOES[x.kind] || WOES.busy); } finally { busy = false; }
  };
}
