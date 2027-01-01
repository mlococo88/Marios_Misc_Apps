// Wee Dram: the guest menu. #guests, a tab of its own in the bar, is Mario's side: a code to scan, and what is on the menu. #menu=... is what a guest sees on their own phone.
// Everything a guest needs is in the link itself, so nothing is stored anywhere and no server is asked. Prices, notes, photos and the sleeping bottles never go into it.
'use strict';

/* ---------- QR code (ISO/IEC 18004): bytes, level M, or L when it gets long; versions 1 to 30 ---------- */
const QR_EC = { M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28], L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30] }; // check bytes in each block
const QR_BLOCKS = { M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29], L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15] };
const qrRoom = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n >> 3; }; // bytes that fit, check bytes included
function qr(text) { // gives rows of true (dark) and false, or null when the text is too long
  const data = new TextEncoder().encode(text); let v, lv;
  find: for (lv of ['M', 'L']) for (v = 1; v <= 30; v++) if (data.length * 8 + 4 + (v < 10 ? 8 : 16) <= (qrRoom(v) - QR_EC[lv][v] * QR_BLOCKS[lv][v]) * 8 && (lv === 'L' || v <= 22)) break find;
  if (v > 30) return null;
  const room = qrRoom(v), ec = QR_EC[lv][v], nb = QR_BLOCKS[lv][v], most = room - ec * nb, bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  put(4, 4); put(data.length, v < 10 ? 8 : 16); for (const b of data) put(b, 8); put(0, Math.min(4, most * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const bytes = []; for (let i = 0; i < bits.length; i += 8) bytes.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0)); for (let p = 0xec; bytes.length < most; p ^= 0xfd) bytes.push(p);
  // Reed and Solomon's check bytes
  const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >> 7) * 0x11d; z ^= (b >> i & 1) * a; } return z; }, gen = Array(ec).fill(0); gen[ec - 1] = 1; for (let i = 0, r = 1; i < ec; i++, r = mul(r, 2)) for (let j = 0; j < ec; j++) { gen[j] = mul(gen[j], r); if (j + 1 < ec) gen[j] ^= gen[j + 1]; }
  const check = d => { const r = Array(ec).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); gen.forEach((g, i) => r[i] ^= mul(g, f)); } return r; };
  const short = nb - room % nb, len = Math.floor(room / nb) - ec, blocks = []; for (let i = 0, k = 0; i < nb; i++) { const d = bytes.slice(k, k += len + (i >= short ? 1 : 0)); blocks.push([d, check(d)]); }
  const all_ = []; for (let i = 0; i <= len; i++) for (const [d] of blocks) if (i < d.length) all_.push(d[i]); for (let i = 0; i < ec; i++) for (const [, c] of blocks) all_.push(c[i]);
  // the fixed parts
  const N = 17 + 4 * v, M = Array.from({ length: N }, () => Array(N).fill(false)), fix = Array.from({ length: N }, () => Array(N).fill(false)), set = (x, y, d) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = !!d; fix[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  if (v > 1) { const a = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, at = [6, ...Array.from({ length: a - 1 }, (_, i) => N - 7 - step * (a - 2 - i))]; at.forEach((cx, i) => at.forEach((cy, j) => { if ((i === 0 && j === 0) || (i === 0 && j === a - 1) || (i === a - 1 && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  const format = mask => { const d = (lv === 'L' ? 1 : 0) << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (d << 10 | r) ^ 0x5412, on = i => b >> i & 1; for (let i = 0; i <= 5; i++) set(8, i, on(i)); set(8, 7, on(6)); set(8, 8, on(7)); set(7, 8, on(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, on(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, on(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, on(i)); set(8, N - 8, 1); };
  format(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1f25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, b >> i & 1); set(c, a, b >> i & 1); } }
  let k = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let t = 0; t < N; t++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? N - 1 - t : t; if (!fix[y][x] && k < all_.length * 8) { M[y][x] = !!(all_[k >> 3] >> 7 - (k & 7) & 1); k++; } } }
  // of the eight masks, the one that scanners read best
  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2], flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fix[y][x] && MASKS[m](x, y) === 0) M[y][x] = !M[y][x]; };
  const bad = () => { let s = 0, dark = 0; for (const turn of [0, 1]) for (let y = 0; y < N; y++) { let run_ = 0, was = null, row = ''; for (let x = 0; x < N; x++) { const c = turn ? M[x][y] : M[y][x]; row += +c; if (!turn) { dark += c; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; } if (c === was) { run_++; if (run_ === 5) s += 3; else if (run_ > 5) s++; } else { was = c; run_ = 1; } } for (let i = -1; (i = row.indexOf('1011101', i + 1)) >= 0;) if ('0000' === row.slice(i - 4, i) || '0000' === row.slice(i + 7, i + 11)) s += 40; } return s + Math.floor(Math.abs(dark * 20 / (N * N) - 10)) * 10; };
  let best_ = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); format(m); const s = bad(); if (s < low) { low = s; best_ = m; } flip(m); } flip(best_); format(best_); return M;
}
const qrSVG = (M, what) => { const n = M.length + 8; let d = ''; M.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } }); return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(what)}" shape-rendering="crispEdges"><path d="M0 0h${n}v${n}H0z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; };

/* ---------- the link ----------
   #menu=<p or c for the look><name of the bar>.<bottles of the catalog>.<the others>
   A bottle of the catalog: two characters for its line there, one for how many flavor words follow (and whether it is a favorite), then one for each word. The others come packed like a shelf sent as a link. */
const MENUTAGS = 5, sameAsCatalog = (b, i) => { const c = fromCatalog(CATALOG[i]); return ['maker', 'expr', 'age', 'abv', 'region', 'smoke', 'rich'].every(k => b[k] === c[k]); };
const onMenu = () => oneOfEach(shelf().filter(b => b.opened)).sort(byName), barName = () => S.bar || 'Mario’s bar', favorite = b => b.coos >= 4 || champions()[0]?.b === b;
async function menuCode(list, name) {
  const odd = []; let code = ''; for (const b of list) { const i = CATALOG.findIndex(c => c.maker === b.maker && c.expr === b.expr), tags = b.tags.slice(0, MENUTAGS), fav = favorite(b); if (i < 0 || !sameAsCatalog(b, i)) { odd.push([b.maker, b.expr, b.age, b.abv, b.dist, b.region, b.smoke, b.rich, b.color, b.look, tags, +fav]); continue; } code += i.toString(36).padStart(2, 0) + (tags.length * 2 + fav).toString(36) + tags.map(t => TAGS.indexOf(t).toString(36)).join(''); }
  return `${CHAR ? 'c' : 'p'}${b64(new TextEncoder().encode(name))}.${code}${odd.length ? '.' + await pack(odd) : ''}`;
}
async function menuFrom(code) { // throws when it cannot be read; whatever comes in is cleaned like any other record
  const [head, cat, odd] = code.split('.'), name = new TextDecoder().decode(Uint8Array.from(atob(head.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))), list = [];
  for (let i = 0; i < cat.length;) { const c = CATALOG[parseInt(cat.slice(i, i + 2), 36)], f = parseInt(cat[i + 2], 36), n = f >> 1; if (!c || !(f >= 0)) throw 0; list.push({ ...fromCatalog(c), tags: [...cat.slice(i + 3, i + 3 + n)].map(t => TAGS[parseInt(t, 36)]).filter(Boolean), fav: !!(f & 1) }); i += 3 + n; }
  if (odd) for (const [maker, expr, age, abv, dist, region, smoke, rich, color, look, tags, fav] of (await unpack(odd)).slice(0, 200)) list.push({ ...clean({ maker, expr, age, abv, dist, region, smoke, rich, color, look, tags }), fav: !!fav });
  if (!list.length) throw 0; return { char: head[0] === 'c', name: str(name, 30), list: list.map((b, i) => ({ ...b, id: 'm' + i, opened: 1 })).sort(byName) };
}

/* ---------- Mario's side ---------- */
function guestsPage() {
  const open = onMenu(), head = say => `<div class="pagehead"><h1>Guest menu</h1><p class="sub">${say}</p></div>`;
  if (!open.length) { view.innerHTML = `<div class="picker host">${head('This needs at least one bottle that is awake.')}<div class="steps"><a class="go" href="#shelf">Go to the shelf</a></div></div>`; return; }
  view.innerHTML = `<div class="picker host">${head('Friends scan the code with their phone’s camera and see what is open. No app, no prices.')}
    <div class="code8"></div>
    <div class="steps host8"><p role="status" class="far8"></p><div class="row-btns mid8"><button class="go" id="share8">Send the link</button><a class="alt" id="see8">See it as a guest</a></div>
    <div class="f name8"><div><label class="t" for="bar">Name at the top</label><input id="bar" maxlength="30" autocomplete="off" enterkeyhint="done" value="${esc(barName())}"></div></div>
    <details class="which8"><summary>Choose what is on it</summary><p>Dearest first. Untick a bottle to keep it to yourself. Sleeping bottles are never on the menu.</p><div class="list8">${open.slice().sort((a, b) => (worth(b) || 0) - (worth(a) || 0)).map(b => `<label class="chk"><input type="checkbox" value="${b.id}"${b.hush ? '' : ' checked'}><span>${esc(nameOf(b))}</span><small>${worth(b) ? about(b) : ''}</small></label>`).join('')}</div></details>${howHere('guests')}</div></div>`;
  let url = ''; const make = async () => {
    const list = onMenu().filter(b => !b.hush), box = $('.code8'); $('.far8').textContent = list.length ? `${plural(list.length, 'bottle')} on the menu${list.length < open.length ? `, ${open.length - list.length} kept to yourself` : ''}.` : 'Nothing is on the menu. Tick at least one bottle below.'; $('#share8').disabled = !list.length; $('#see8').hidden = !list.length; if (!list.length) { url = ''; box.innerHTML = ''; return; }
    const u = location.href.split('#')[0] + '#menu=' + await menuCode(list, barName()); if (!box.isConnected) return; url = u; const M = qr(url); $('#see8').href = '#' + url.split('#')[1]; box.innerHTML = M ? `<div class="card9">${qrSVG(M, 'Code that opens the guest menu')}<p>${esc(barName())}</p></div>` : '<p class="sub">These are too many for one code. Send the link, or take a few off the menu.</p>'; };
  make(); $('#bar').onchange = e => { S.bar = str(e.target.value.trim(), 30); e.target.value = barName(); keep(); make(); }; $('#bar').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $$('.list8 input').forEach(x => x.onchange = () => { const b = get(x.value); for (const t of shelf().filter(y => nameOf(y) === nameOf(b))) { if (x.checked) delete t.hush; else t.hush = true; touch(t); } make(); });
  $('#share8').onclick = async () => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: barName(), url }); else { await navigator.clipboard.writeText(url); toast('Link copied.'); } } catch (e) { if (e.name !== 'AbortError') ask(`<h2>The link to the menu</h2><p>Copy all of this and send it.</p><textarea readonly>${esc(url)}</textarea><div class="row-btns"><button class="go" data-x>Done</button></div>`, d => $('textarea', d).select()); } };
}

/* ---------- what a guest sees ---------- */
const VISITOR = /^#menu=/.test(location.hash); // the page was opened with a menu: a guest's phone. Nothing is stored there, and Mario's shelf is not loaded (app.js)
const SORTS = { all: ['Everything', () => true], easy: ['New to whisky? Start here', b => b.smoke <= 1 && b.rich <= 3 && (b.abv || 40) <= 46], light: ['Light and fresh', b => b.smoke < 3 && b.rich <= 2], sweet: ['Sweet and rich', b => b.smoke < 3 && b.rich >= 3], smoky: ['Smoky', b => b.smoke >= 3] };
const strength = b => !b.abv ? '' : b.abv < 44 ? `${b.abv}%, gentle` : b.abv < 50 ? `${b.abv}%, some warmth` : `${b.abv}%, strong: try a drop of water`;
const fromWhere = b => `${REGIONS[b.region].name}${['islay', 'speyside', 'highland', 'island', 'campbeltown', 'lowland'].includes(b.region) ? ', Scotland' : ''}${b.age ? `, ${b.age} years old` : ''}`;
let menuOf = { code: '', m: null }, sortBy = 'all';
function guestPage(code) {
  if (menuOf.code !== code) { view.innerHTML = '<div class="page pad"><p>Fetching the menu.</p></div>'; menuFrom(code).then(m => { menuOf = { code, m }; sortBy = 'all'; if (VISITOR) { S.look = m.char ? 'char' : 'poster'; setLook(); } if (here.v === 'menu' && here.a === code) { draw(); scrollTo(0, 0); } }, () => { view.innerHTML = '<div class="page pad"><h1>This menu could not be read</h1><p class="sub">The link may have been cut short. Scan the code again, or ask your host for a new one.</p></div>'; }); return; }
  const { name, list } = menuOf.m, c = Object.fromEntries(Object.keys(REGIONS).map(r => [r, list.filter(b => b.region === r).length])), t = tartan(c), many = k => list.filter(SORTS[k][1]).length; document.title = name;
  view.innerHTML = `<div class="menu8"><header class="mast"${CHAR ? '' : ` style="background-image:url(${t.url});background-size:${t.size}px;image-rendering:pixelated"`}><div class="patch"><h1>${esc(name)}</h1><p>${plural(list.length, 'whisky').replace('whiskys', 'whiskies')} open tonight</p></div></header>
    <div class="kinds"><fieldset class="wx"><legend class="hid">What do you fancy?</legend>${Object.entries(SORTS).filter(([k]) => many(k)).map(([k, [n]]) => `<label><input type="radio" name="sort" value="${k}"${k === sortBy ? ' checked' : ''}><span>${n}<small>${many(k)}</small></span></label>`).join('')}</fieldset></div>
    <ul class="pours"></ul><div class="any8"><button class="go" id="any">Surprise me</button>${VISITOR ? '' : '<a class="alt" href="#guests">Close the menu</a>'}</div></div>`;
  const row = b => `<li><button data-m="${b.id}">${mini(b)}<span><b>${esc(nameOf(b))}</b>${b.fav ? '<em>A favorite of the house</em>' : ''}<i>${fromWhere(b)}</i>${b.tags.length ? `<i>The host finds ${b.tags.join(', ').toLowerCase()}</i>` : `<i>${SMELLS[b.smoke]}</i>`}</span></button></li>`;
  const fill = () => { $('.pours').innerHTML = list.filter(SORTS[sortBy][1]).sort((a, b) => b.fav - a.fav).map(row).join(''); $$('[data-m]').forEach(x => x.onclick = () => look(list.find(b => b.id === x.dataset.m))); };
  const look = b => ask(`<div class="sure">${mini(b)}<div><h2>${esc(nameOf(b))}</h2><p>${fromWhere(b)}</p></div></div><p>${SMELLS[b.smoke]} ${TASTES[b.rich]}</p>${b.tags.length ? `<p>The host finds ${b.tags.join(', ').toLowerCase()} in it.</p>` : ''}${b.abv ? `<p>${strength(b)}.</p>` : ''}${distOf(b)?.fact ? `<p>${esc(distOf(b).fact)}</p>` : ''}<div class="row-btns"><button class="go" id="want">I’ll have this one</button><button class="alt" data-x>Keep looking</button></div>`, d => $('#want', d).onclick = () => order(b));
  const order = b => { ask(`<p class="one8">One</p><h2>${esc(nameOf(b))}</h2><p class="one8">please</p>${mini(b)}<p>Show this to your host.</p><div class="row-btns mid8"><button class="alt" data-x>Back to the menu</button></div>`, d => { d.classList.add('order8'); }); navigator.vibrate?.(20); if (!calm.matches) $('.order8 .btl')?.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(-10px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
  fill(); $$('[name=sort]').forEach(x => x.onchange = () => { sortBy = x.value; fill(); const k = $('.kinds'); if (k.getBoundingClientRect().top <= 1) scrollTo({ top: k.nextElementSibling.offsetTop - k.offsetHeight, behavior: 'auto' }); });
  $('#any').onclick = () => look(pickOne(list.filter(SORTS[sortBy][1])));
}
