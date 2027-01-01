// Wee Dram: the real labels, cut out of Mario's own video of the shelf. The pictures are in labels/, a small one (-s) for the shelf and a large one for the bottle's own page.
// A bottle finds its label by its name, in small letters with dashes. No picture: it gets the drawn label (art.js).

// height against width, width as a share of the bottle, and the gap under it as a share of the bottle's width (left out: it sits in the middle of the place for the label)
const REAL_LABELS = {
  'ben-nevis-macdonald-s-traditional': [1.53, 0.96, 0.5],
  'glenturret-12-2022-release': [2.23, 0.83, 0.51],
  'lagavulin-offerman-edition': [1.91, 0.99, 0.21],
  'midleton-very-rare-2015': [1.29, 0.97],
  'whistlepig-the-boss-hog-xi': [0.95, 0.9, 0.19],
  'ballechin-10': [1.21, 0.97, 0.44],
  'scapa-skiren': [1.44, 0.97, 0.71],
  'ailsa-bay-sweet-smoke-1-2': [2.17, 0.97, 0.75],
  'talisker-port-ruighe': [1.66, 0.98, 0.68],
  'talisker-storm': [1.68, 0.98, 0.61],
  'glenmorangie-lasanta': [1.18, 0.98, 0.5],
  'old-pulteney-huddart': [1.01, 0.97, 0.22],
  'glenfarclas-12': [1.1, 0.98, 0.28],
  'old-pulteney-12': [1.01, 0.97, 0.29],
  'aberfeldy-12': [0.835, 0.926, 0.351],
  'glen-moray-elgin-classic': [1.36, 1, 0.25],
  'glen-moray-port-cask-finish': [1.39, 1, 0.25],
  'glen-moray-chardonnay-cask-finish': [1.44, 1, 0.21],
  'ancnoc-12': [2.7, 0.84, 0.46],
  'ancnoc-peter-arkle': [2.61, 0.85, 0.43],
  'ancnoc-blas': [2.64, 0.87, 0.55],
  'singleton-luscious-nectar': [1.3, 0.98, 0.51],
  'singleton-glendullan-18': [1.22, 0.97, 0.49],
  'caol-ila-moch': [1.11, 0.97, 0.5],
  'kilchoman-loch-gorm': [1.42, 0.97, 0.18],
  'ardbeg-8-for-discussion': [1.29, 0.97, 0.15],
  'laphroaig-cairdeas-cask-favourites': [1.72, 0.97, 0.26],
  'laphroaig-lore': [1.62, 0.97, 0.27],
  'ardnamurchan-ad': [0.65, 0.96, 0.36],
  'signatory-caol-ila-2010': [1.66, 0.97, 0.33],
  'caol-ila-natural-cask-strength': [1.14, 0.97, 0.49],
  'lagavulin-distillers-edition': [0.953, 0.839, 0.205],
  'bruichladdich-rock-ndaal-01-1': [1.31, 0.99, 0.21],
  'ardnamurchan-miniature-set': [0.43, 0.97],
  'ardbeg-ten': [1.44, 0.97, 0.44],
  'ledaig-10': [0.51, 0.97, 0.53],
  'glenlivet-nadurra-peated-cask': [1.49, 0.95, 0.53],
  'torabhaig-legacy-series-2017': [1.5, 0.95, 0.68],
  'laphroaig-select': [1.66, 0.97, 0.33],
  'laphroaig-four-oak': [1.67, 0.97, 0.32],
  'bunnahabhain-eirigh-na-greine': [1.92, 0.84, 0.12],
  'bunnahabhain-abhainn-araig': [1.34, 0.95, 0.31],
  'elijah-craig-small-batch': [1.77, 0.74, 0.19],
  'ryan-wood-wheat-whiskey': [1.91, 0.88],
  'booker-s-boston-batch-2020-02': [1.203, 0.813, 0.268],
  'first-call-rye': [1.08, 0.9, 0.31],
  'element-whisky': [1.28, 0.8, 0.34],
  'black-eagle-bourbon': [2.35, 0.86, 0.47],
  'glendalough-double-barrel': [1.52, 0.94, 0.54],
  'teeling-single-malt': [1.64, 0.97, 0.32],
  'kilbrin-irish-whiskey': [1.64, 0.93, 0.52],
  'green-spot-pot-still': [1.65, 0.97, 0.51],
  'jameson-cold-brew': [1.68, 0.97, 0.68],
  'bothan-sherry-expression': [1.25, 0.98, 0.3],
  'connemara-peated': [0.92, 0.98, 0.37],
  'tullamore-dew-crock': [0.93, 0.7, 0.15],
  'gentleman-jack-tennessee-whiskey': [1.48, 0.88, 0.25],
  'cu-bocan-signature': [2.07, 0.92, 0.42],
  'bellevoye-triple-malt': [2.35, 0.8, 0.27],
  'chivas-regal-mizunara': [1.15, 0.98, 0.26],
  'penderyn-legend': [2.21, 0.97, 0.71],
  'dewar-s-15-the-monarch': [2.13, 0.92, 0.37],
  'bushmills-prohibition-recipe': [2.94, 0.87, 0.67],
  'amrut-fusion': [2.03, 0.95, 0.49],
  'yamazaki-12': [1.19, 0.97, 0.67],
  'remy-martin-vsop-cognac': [1.12, 0.97, 0.13],
  'talisker-skye': [1.48, 0.97],
  'johnnie-walker-black-label-princes-street-edition': [1.16, 0.97],
  'glencadam-the-re-awakening': [2.13, 0.97],
  'jameson-crested': [1.46, 0.97],
  'glenmorangie-astar-2017': [1.59, 0.97],
  'spey-chairman-s-choice': [1.09, 0.97],
  'auchentoshan-blood-oak': [1.47, 0.97],
  'lagavulin-offerman-charred-oak': [1.77, 0.97],
  'talisker-distillers-edition': [1.72, 0.97],
  'glengoyne-spirit-of-time-first-fill': [1.22, 0.97],
  'old-particular-caol-ila': [1.46, 0.97],
  'johnnie-walker-blue-label': [1.31, 0.97],
  'the-sassenach-blended-scotch': [1.84, 0.97],
  'dalmore-king-alexander-iii': [1.74, 0.97],
  'smws-4-393-fireworks-on-orkney': [1.153, 0.84, 0.488],
  'macallan-estate': [1.965, 0.97],
  'macallan-edition-no-6': [1.794, 0.954, 0.6],
  'macallan-edition-no-5': [1.813, 0.911, 0.6],
  'crown-royal-xr': [1.101, 0.367, 0.267],
  'crown-royal-crown-royal': [0.868, 0.97],
  'midleton-very-rare-2019': [1.421, 0.866, 0.419],
  'midleton-very-rare-2013': [0.985, 0.97],
  'singleton-glen-ord': [1.113, 0.912, 0.87],
  'caol-ila-25': [1.176, 0.972, 0.776],
  'jameson-distillery-edition': [2.13, 0.945, 0.497],
  'glenfiddich-21-gran-reserva': [1.64, 0.97],
  'glenmorangie-signet': [1.545, 0.97],
  'dalmore-18': [1.712, 0.97],
  'glengoyne-white-oak': [1.12, 0.791, 0.785],
  'lagavulin-11-sweet-peat': [0.82, 0.915, 0.207],
  'balvenie-12-the-1931-collection': [1.232, 0.869, 0.235],
  'glenfiddich-16-aston-martin-f1': [3.019, 0.97],
  'balvenie-16-french-oak': [2.57, 0.97],
  'glenlivet-25-xxv': [0.328, 0.97],
  'scapa-16': [0.797, 0.76, 0.216],
  'glenfiddich-14-bourbon-barrel-reserve': [1.007, 0.906, 0.424],
  'glenfiddich-vat-01-perpetual-collection': [1.808, 0.97],
  'tullibardine-artisan': [1.217, 0.923, 0.922],
  'singleton-glendullan-12': [1.275, 0.959, 0.435],
  'glenmorangie-lasanta-15': [1.47, 0.946, 0.771],
  'ardbeg-dolce': [0.669, 0.97],
  'laphroaig-11-oloroso-sherry-finish': [1.975, 0.939, 0.287],
  'berkshire-bourbon': [1.392, 0.694, 0.133],
  'cathedral-ledge-wheated-bourbon': [2.14, 0.912, 0.39],
  'jameson-limited-edition-design': [1.9, 0.868, 0.541],
  'lagavulin-16': [0.803, 0.716, 0.102],
};
// the fronts of boxes and tubes: height against width, color of the side, color of the top, and 1 for a tube
const REAL_BOXES = {
  'talisker-skye': [2.96, '5871a3', '687bb5'],
  'johnnie-walker-black-label-princes-street-edition': [3.18, '4d453a', '6d6151'],
  'glencadam-the-re-awakening': [3.53, '8f7b51', 'ae9975', 1],
  'jameson-crested': [3.78, 'ada79a', 'c5bfad'],
  'glenmorangie-astar-2017': [2.82, 'cfae75', 'ddc18b'],
  'spey-chairman-s-choice': [2.58, 'cf6d10', 'c5abb7'],
  'auchentoshan-blood-oak': [2.52, '4d3135', 'a65d56'],
  'lagavulin-offerman-charred-oak': [3.55, '7b6f5a', '6e6964'],
  'lagavulin-offerman-edition': [3.48, '48484c', '585b64'],
  'talisker-distillers-edition': [3.08, '505d7d', '67687b'],
  'midleton-very-rare-2015': [2.39, 'a08253', 'cbb69a'],
  'glengoyne-spirit-of-time-first-fill': [3.54, 'ba9b45', 'cda943'],
  'old-particular-caol-ila': [3.87, '74726b', 'cecaca', 1],
  'johnnie-walker-blue-label': [2.21, '4f5766', '667b99'],
  'the-sassenach-blended-scotch': [2.58, '3b3a39', '3c3d3d'],
  'dalmore-king-alexander-iii': [2.28, '4e4f53', '70737e'],
  'ardbeg-dolce': [2.903, '857a6e', '899d92'],
  'glenfiddich-vat-01-perpetual-collection': [3.591, '63392b', 'd38d3c', 1],
};

const labelKey = b => `${b.maker || ''} ${b.expr || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const realLabel = b => REAL_LABELS[labelKey(b)], realBox = b => REAL_BOXES[labelKey(b)];
const pict = (href, x, y, w, h, more = '') => `<image class="lab"${more} href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>`;
const shot = (k, big, box, x, y, w, h) => pict(`labels/${k}${box ? '-box' : ''}${big ? '' : '-s'}.webp`, x, y, w, h, ` data-k="${k}"${box ? ' data-box="1"' : ''}`);
const shoulder = s => { const [y1, , hw] = s.label; let top = s.top; while (top < y1 && s.w(top) < hw * .96) top += 2; return top - 6; }; // no label goes higher than this

// the label where it sits on the real bottle, made smaller if the drawn bottle has less room
function realShot(b, L, big) {
  const p = realLabel(b); if (!p) return '';
  const s = SHAPES[L.shape], [y1, y2, hw] = s.label, top = shoulder(s), foot = Math.max(9, p[2] == null ? 254 - (y1 + y2) / 2 - hw * p[1] * p[0] : 2 * hw * p[2]); let w = 2 * s.w(Math.max(top + 6, 254 - foot - hw * p[1] * p[0])) * p[1], h = w * p[0]; const k = Math.min(1, (254 - foot - top) / h); w *= k; h *= k;
  return `<g clip-path="url(#c-${L.shape})">${shot(labelKey(b), big, 0, 50 - w / 2, 254 - foot - h, w, h)}</g>`;
}
// printed in gold on the glass, as on the real one; the video only shows it half hidden, so this one is drawn
const printed = b => labelKey(b) !== '1792-full-proof' ? '' : `<g fill="none" stroke="#e3bb62" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="2.6" transform="translate(50 186) scale(.84) translate(-57 -186)" d="M25 169V196M33 169H47L38 196M67 177a7.500 8 0 1 0-15 0a7.500 8 0 1 0 15 0C67 187 62 196 57 203M73.500 175a7.200 6.500 0 0 1 14 1.500C87 183 78 190 73 196H88"/><path stroke-width=".7" d="M32 150H68M32 161.500H68M44 212q3-3.500 6-1t6-1"/></g><g fill="#e3bb62" text-anchor="middle" class="lt"><text x="50" y="158.300" font-size="6.500">Full Proof</text><text x="50" y="226" font-size="4">Kentucky straight</text><text x="50" y="231" font-size="4">bourbon whiskey</text></g>`;

function boxShape([ratio, sideCol, topCol, tube], pic) { // pic draws the front, at the place it is given
  const r = ratio * 1.1, w = Math.max(54, Math.min(74, 228 / r)), h = Math.min(228, w * r), x = 50 - (w + (tube ? 0 : 10)) / 2, y = 254 - h, X = x + w, front = pic(x, y, w, h);
  if (tube) return `<g class="box"><ellipse cx="50" cy="${(y + 1).toFixed(1)}" rx="${(w / 2).toFixed(1)}" ry="${(w * .055).toFixed(1)}" fill="#${topCol}"/>${front}${CHAR ? `<path d="M${x.toFixed(1)} ${(y + 1).toFixed(1)}h${w.toFixed(1)}V253H${x.toFixed(1)}z" fill="url(#k-body)" opacity=".5"/>` : ''}</g>`;
  const side = `M${X.toFixed(1)} ${y.toFixed(1)}l10-7v${h.toFixed(1)}l-10 7z`, lid = `M${x.toFixed(1)} ${y.toFixed(1)}l10-7h${w.toFixed(1)}l-10 7z`;
  return `<g class="box"><path d="${side}" fill="#${sideCol}"/><path d="${side}" fill="#0d1c24" opacity="${CHAR ? .55 : .36}"/><path d="${lid}" fill="#${topCol}"/><path d="${lid}" fill="#fff" opacity="${CHAR ? .06 : .22}"/>${front}${CHAR ? `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}V254H${x.toFixed(1)}z" fill="url(#k-box)"/><path d="M${(X - .3).toFixed(1)} ${y.toFixed(1)}V254" stroke="#fff" stroke-width=".6" opacity=".3"/>` : ''}</g>`;
}

// a picture that does not arrive: this bottle goes back to its drawn label
addEventListener('error', e => {
  const t = e.target; if (!t.matches?.('image.lab[data-k]') || !t.isConnected) return; const k = t.dataset.k, box = t.dataset.box; (box ? REAL_BOXES : REAL_LABELS)[k] = null;
  const b = [...S.bottles, ...CATALOG].find(x => labelKey(x) === k); if (!b) return; if (box) t.closest('.box').outerHTML = boxArt(b); else t.parentNode.outerHTML = labelArt(b, lookOf(b));
}, true);

/* ---------- his own labels, cut out of a photo he took ----------
   On a bottle: mylab { p: the name of the picture, r: height against width, w: width as a share of the bottle, y: how high it sits, 0 at the foot and 1 at the shoulder, of: the photo it came from, q: where it was in there }
                mybox { p, r, of, q, c: color of the side, t: color of the top, tube }, the same for the front of a box or tube
   q: the four corners from the top left round to the bottom left, x and y as shares of the photo, then how far the middle of the top edge and of the bottom edge hang below the straight line.
   Two bottles of the same name wear the same label. His own goes before the one from the video, and that before the drawn one.
   The pictures are kept and sent with the photos (sync.js), never in this public repository. A device that does not have one yet shows the old label until it comes. */
const twins = b => S.bottles.filter(x => !x.gone && x.maker === b.maker && x.expr === b.expr), mine = (b, k) => b[k] || S.bottles.find(x => x[k] && !x.gone && x.maker === b.maker && x.expr === b.expr)?.[k];
const cuts = new Map(); let bringing = Promise.resolve(); // by name: [small, large] to draw with, 0 while it is on its way, null when this device cannot get it
const wears = (name, big, html, old) => { const c = cuts.get(name); if (c) return html.replace('cut:', c[+!!big]); if (c === undefined) bring(name); return `<g data-own="${name}" data-new="${esc(html.replace('cut:', `cut:${+!!big}`))}">${old}</g>`; };
function bring(name) { // one after the other: a tablet has little room for pictures
  if (cuts.has(name)) return; cuts.set(name, 0);
  bringing = bringing.then(() => fileOf(name)).then(p => p ? sizes(p) : null).catch(() => null).then(c => { cuts.set(name, c); if (!c) return;
    $$(`[data-own="${name}"]`).forEach(g => { const h = g.dataset.new.replace(/cut:(\d)/, (_, i) => c[i]); g.outerHTML = g.closest('.panel:not(.on)') ? h.replace(' href="', ' data-h="') : h; }); });
}
function bringAll() { for (const [n, c] of cuts) if (c === null) cuts.delete(n); for (const b of S.bottles) if (!b.gone) for (const k of ['mylab', 'mybox']) if (b[k]) bring(b[k].p); } // at the start, and after each round with GitHub for what was not there before
async function sizes(p) { const im = await createImageBitmap(p), c = document.createElement('canvas'); c.width = Math.min(150, im.width); c.height = Math.max(1, Math.round(im.height * c.width / im.width)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); im.close(); const s = await new Promise(f => c.toBlob(f, 'image/jpeg', .85)); return [s || p, p].map(x => URL.createObjectURL(x)); }

function seat(L, { r, w: share, y: high }) { // where on the drawn bottle it goes
  const s = SHAPES[L.shape], room = 245 - shoulder(s); let w = 2 * s.label[2] * share; for (let i = 0; i < 3; i++) { const h = Math.min(room, w * r); w = 2 * s.w(245 - (room - h) * high - h / 2) * share; }
  const h = Math.min(room, w * r); w = h / r; return [50 - w / 2, 245 - (room - h) * high - h, w, h];
}
function labelShot(b, L, big) {
  const m = mine(b, 'mylab'); if (!m) return realShot(b, L, big);
  return wears(m.p, big, `<g clip-path="url(#c-${L.shape})">${pict('cut:', ...seat(L, m))}</g>`, realShot(b, L, big) || printed(b) || labelArt(b, L));
}
function boxShot(b, big) {
  const p = realBox(b), old = p ? boxShape(p, (...at) => shot(labelKey(b), big, 1, ...at)) : '', m = mine(b, 'mybox'); if (!m) return old;
  return wears(m.p, big, boxShape([Math.max(1.8, m.r), m.c, m.t, m.tube], (...at) => pict('cut:', ...at)), old || (CHAR ? drawnBoxChar(b) : drawnBox(b)));
}
// taking it off again, and what happens to it when the bottle goes
function undress(b, k) { for (const x of twins(b)) if (x[k]) { const n = x[k].p; delete x[k]; touch(x); dropFile(n); } }
function handOver(b) { for (const k of ['mylab', 'mybox']) { const m = b[k]; if (!m) continue; delete b[k]; const t = twins(b).find(x => x !== b && !x[k]); if (t) { t[k] = m; touch(t); } else dropFile(m.p); } }

/* the cut itself: what lies between the four corners, laid flat, W wide */
function straighten(src, q, W) {
  const iw = src.width, ih = src.height, P = [0, 2, 4, 6].map(i => [q[i] * iw, q[i + 1] * ih]), d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  const w = (d(0, 1) + d(3, 2)) / 2, h = (d(0, 3) + d(1, 2)) / 2; let H = Math.round(W * h / w); if (H > W * 4) { W = Math.round(W * W * 4 / H); H = Math.round(W * h / w); } H = Math.max(8, H);
  // only the part that is needed, and not finer than it is needed
  const X = P.map(p => p[0]), Y = P.map(p => p[1]), hang = [q[8] * ih, q[9] * ih], x0 = Math.max(0, Math.min(...X) - 2), x1 = Math.min(iw, Math.max(...X) + 2), y0 = Math.max(0, Math.min(...Y, Y[0] + hang[0], Y[1] + hang[0]) - 2), y1 = Math.min(ih, Math.max(...Y, Y[2] + hang[1], Y[3] + hang[1]) + 2);
  const k = Math.min(1, 1.3 * W / w), cv = document.createElement('canvas'), cw = cv.width = Math.max(2, Math.ceil((x1 - x0) * k)), ch = cv.height = Math.max(2, Math.ceil((y1 - y0) * k)), cx = cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingQuality = 'high'; cx.drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, cw, ch); const S0 = cx.getImageData(0, 0, cw, ch).data;
  const [a, b, c, e] = P.map(([x, y]) => [(x - x0) * k, (y - y0) * k]), dx1 = b[0] - c[0], dx2 = e[0] - c[0], sx = a[0] - b[0] + c[0] - e[0], dy1 = b[1] - c[1], dy2 = e[1] - c[1], sy = a[1] - b[1] + c[1] - e[1], det = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (sx * dy2 - dx2 * sy) / det, m = (dx1 * sy - sx * dy1) / det;
  const ax = b[0] - a[0] + g * b[0], bx = e[0] - a[0] + m * e[0], ay = b[1] - a[1] + g * b[1], by = e[1] - a[1] + m * e[1], out = document.createElement('canvas'); out.width = W; out.height = H; const ox = out.getContext('2d'), D = ox.createImageData(W, H), T = D.data;
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
    const u = (i + .5) / W, v = (j + .5) / H, z = g * u + m * v + 1, px = Math.max(0, Math.min(cw - 1.001, (ax * u + bx * v + a[0]) / z - .5)), py = Math.max(0, Math.min(ch - 1.001, (ay * u + by * v + a[1]) / z + 4 * u * (1 - u) * ((1 - v) * hang[0] + v * hang[1]) * k - .5)), xi = px | 0, yi = py | 0, fx = px - xi, fy = py - yi, n = (yi * cw + xi) * 4, n2 = n + cw * 4;
    for (let t = 0; t < 3; t++) T[o + t] = (S0[n + t] * (1 - fx) + S0[n + 4 + t] * fx) * (1 - fy) + (S0[n2 + t] * (1 - fx) + S0[n2 + 4 + t] * fx) * fy; T[o + 3] = 255;
  }
  ox.putImageData(D, 0, 0); return out;
}
function edgeColors(c) { // of a box: its side is painted like the right edge of the front, its top like the upper edge
  const x = c.getContext('2d'), mean = (...r) => { const d = x.getImageData(...r).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let t = 0; t < 3; t++) s[t] += d[i + t]; return s.map(v => Math.round(v / (d.length / 4)).toString(16).padStart(2, 0)).join(''); };
  return { c: mean(Math.floor(c.width * .92), 0, Math.ceil(c.width * .08), c.height), t: mean(0, 0, c.width, Math.ceil(c.height * .05)) };
}

/* ---------- the page where he does it: #label/<id> ---------- */
const GRIPS = ['Top left corner', 'Top right corner', 'Bottom right corner', 'Bottom left corner', 'Middle of the top edge', 'Middle of the bottom edge'];
const pickFile = (t, cls = 'alt') => `<label class="${cls} file">${t}<input type="file" accept="image/*"></label>`;
let asTaken = null; // { of, file }: the photo as the camera gave it, sharper than the copy that is kept
const takes = (el, b, then) => { const i = $('input[type=file]', el); i.onchange = async () => { const f = i.files[0]; if (!f) return; try { await newPhoto(b, f); } catch { toast('That picture could not be used. Try another one.'); return; } then(); }; };
function labelPage(id) {
  const b = get(id); if (!b) return VIEWS.b(id); const top = `<h1>Use your photo as the label</h1>`, shut = `<a class="plain" style="display:inline-flex;align-items:center" href="#b/${b.id}">Cancel</a>`, again = () => { if (here.v === 'label' && here.a === id) labelPage(id); };
  const ask4 = why => { view.innerHTML = `<div class="page pad">${top}<p class="sub">${why}</p><div class="row-btns" style="margin-top:20px">${pickFile('Take or choose a photo', 'go')}${shut}</div></div>`; takes(view, b, again); };
  if (!b.photo) return ask4(`Take a picture of ${esc(nameOf(b))}, straight from the front and with the label in good light. Then you mark where the label is.`);
  view.innerHTML = `<div class="page pad">${top}<p class="sub" role="status">Fetching the photo.</p></div>`; const was = view.firstElementChild, name = b.photo;
  const file = asTaken?.of === name ? Promise.resolve(asTaken.file) : fileOf(name);
  file.then(p => { if (!p) throw 0; return onCanvas(p, 2000); }).then(src => { if (was.isConnected && b.photo === name) workbench(b, src, top, shut, again); }, () => { if (was.isConnected) ask4(G.token ? 'The photo has not arrived from the other device yet. Wait a little, or take a new one.' : 'The photo of this bottle is on another device. Take a new one here.'); });
}
function workbench(b, src, top, shut, again) {
  const L = lookOf(b), W = src.width, H = src.height, start = { mylab: [.28, .36, .72, .36, .72, .7, .28, .7, 0, 0], mybox: [.2, .1, .8, .1, .8, .9, .2, .9, 0, 0] }, Q = {}; let kind = b.boxed ? mine(b, 'mybox')?.tube || REAL_BOXES[labelKey(b)]?.[3] ? 'tube' : 'mybox' : 'mylab', due = 0, last = null;
  const key = () => kind === 'mylab' ? 'mylab' : 'mybox', q = () => Q[key()]; for (const k in start) { const m = mine(b, k); Q[k] = m?.q && m.of === b.photo ? [...m.q] : start[k]; }
  // how wide and how high: as it is now, else as the label from the video sits, else in the middle of the place for a label
  const now = mine(b, 'mylab'), real = realLabel(b), s = SHAPES[L.shape], room = 245 - shoulder(s), wide = Math.round(100 * Math.max(.3, Math.min(1, now?.w ?? real?.[1] ?? .96))); let high = now?.y ?? null;
  const guess = r => { const h = Math.min(room, 2 * s.label[2] * wide / 100 * r), foot = real?.[2] != null ? 2 * s.label[2] * real[2] : 254 - (s.label[0] + s.label[1]) / 2 - h / 2; return room - h < 1 ? 0 : unit((foot - 9) / (room - h)); };
  view.innerHTML = `<div class="page pad cutting">${top}<p class="sub">Drag the four corners onto the corners of the ${b.boxed ? 'front you want' : 'label'}, or tap the photo where a corner should go. The bottle shows you the result.</p>
  <form class="f" novalidate><div class="preview closer" style="${skyOf(b.region)}">${sceneSVG(b.region)}<div></div></div>
  ${b.boxed ? `<fieldset class="wx tabs"><legend>What is in the photo?</legend>${[['mybox', 'The box'], ['tube', 'The tube'], ['mylab', 'The bottle']].map(([k, n]) => `<label><input type="radio" name="kind" value="${k}"${k === kind ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>` : ''}
  <div class="cutter" style="--a:${(W / H).toFixed(4)}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="shade8"/><path class="rim"/></svg>${GRIPS.map((n, i) => `<button type="button" class="grip${i > 3 ? ' mid' : ''}" aria-label="${n}. Use the arrow keys to move it."></button>`).join('')}<canvas class="loupe" width="264" height="264" hidden></canvas></div>
  <p class="hint">If the top or bottom edge looks curved in the photo, pull the dot in its middle until the line follows it.</p><p class="hid" role="status"></p>
  <div class="h on8"><label class="t" for="lw">Width</label><input id="lw" type="range" min="30" max="100" value="${wide}"></div><div class="h on8"><label class="t" for="ly">Height on the bottle</label><input id="ly" type="range" min="0" max="100" value="${Math.round((high ?? 0) * 100)}"></div>
  <p class="hint unboxed" hidden>You see it once the bottle is out of its box.</p>
  <div class="row-btns"><button class="go" id="put">Put it on</button>${pickFile('Another photo')}${shut}</div>${['mylab', 'mybox'].map(k => mine(b, k) ? `<button type="button" class="plain old8" data-off="${k}">Go back to ${(k === 'mylab' ? realLabel(b) : realBox(b)) ? 'the one from the shelf video' : `the drawn ${k === 'mylab' ? 'label' : 'box'}`}</button>` : '').join('')}</form></div>`;
  const box = $('.cutter'), grips = $$('.grip'), loupe = $('.loupe'), glass = loupe.getContext('2d'), stage = $('.closer').lastChild, lw = $('#lw'), ly = $('#ly'); box.prepend(src);
  const at = i => i < 4 ? [q()[i * 2], q()[i * 2 + 1]] : i === 4 ? [(q()[0] + q()[2]) / 2, (q()[1] + q()[3]) / 2 + q()[8]] : [(q()[6] + q()[4]) / 2, (q()[7] + q()[5]) / 2 + q()[9]];
  const line = () => { const p = i => at(i).map((v, t) => (v * (t ? H : W)).toFixed(1)).join(' '), bow = (a, c, t) => { const [x, y] = [(at(a)[0] + at(c)[0]) / 2 * W, ((at(a)[1] + at(c)[1]) / 2 + 2 * q()[t]) * H]; return `Q${x.toFixed(1)} ${y.toFixed(1)} ${p(c)}`; }; return `M${p(0)}${bow(0, 1, 8)}L${p(2)}${bow(2, 3, 9)}Z`; };
  const cut = w => { const c = straighten(src, q(), w), r = c.height / c.width; if (kind === 'mylab' && high == null) ly.value = Math.round(guess(r) * 100); return [c, kind === 'mylab' ? { r, w: lw.value / 100, y: high ?? guess(r) } : { r, ...edgeColors(c), tube: kind === 'tube' }]; };
  const show = () => { due = 0; if (!box.isConnected) return; const [c, m] = cut(240), u = c.toDataURL('image/jpeg', .85); cuts.set('try', [u, u]); stage.innerHTML = bottleSVG({ ...b, boxed: kind !== 'mylab', [key()]: { ...m, p: 'try' } }, true); };
  const place = () => { grips.forEach((g, i) => { const [x, y] = at(i); g.style.left = x * 100 + '%'; g.style.top = y * 100 + '%'; }); const d = line(); $('.rim').setAttribute('d', d); $('.shade8').setAttribute('d', `M0 0H${W}V${H}H0Z${d}`); due ||= setTimeout(show, 60); };
  const move = (i, x, y) => { const c = q(), lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), G8 = .03; x = lim(x, 0, 1); y = lim(y, 0, 1);
    if (i > 3) { const [a, e] = i === 4 ? [1, 3] : [7, 5]; c[i + 4] = lim(y - (c[a] + c[e]) / 2, -.15, .15); }
    else { c[i * 2] = i === 0 || i === 3 ? Math.min(x, c[i === 0 ? 2 : 4] - G8) : Math.max(x, c[i === 1 ? 0 : 6] + G8); c[i * 2 + 1] = i < 2 ? Math.min(y, c[i === 0 ? 7 : 5] - G8) : Math.max(y, c[i === 3 ? 1 : 3] + G8); } place(); };
  const look = i => { const [x, y] = at(i), n = 53 * W / box.clientWidth; loupe.hidden = false; loupe.className = `loupe ${x > .5 ? 'l' : 'r'} ${y > .45 ? 't' : 'b'}`; glass.fillStyle = '#0d1a20'; glass.fillRect(0, 0, 264, 264); glass.drawImage(src, x * W - n / 2, y * H - n / 2, n, n, 0, 0, 264, 264); glass.strokeStyle = '#f6bd27'; glass.lineWidth = 4; glass.beginPath(); glass.moveTo(132, 92); glass.lineTo(132, 172); glass.moveTo(92, 132); glass.lineTo(172, 132); glass.stroke(); }; // 2.5 times as large, where the finger does not cover it
  let said; const told = i => { clearTimeout(said); said = setTimeout(() => { if (box.isConnected) $('.cutting .hid').textContent = `${GRIPS[i]} moved.`; }, 500); };
  grips.forEach((g, i) => { let off = null;
    g.onpointerdown = e => { if (e.button) return; const r = box.getBoundingClientRect(), [x, y] = at(i); off = [e.clientX - r.left - x * r.width, e.clientY - r.top - y * r.height]; g.setPointerCapture(e.pointerId); g.classList.add('held'); look(i); };
    g.onpointermove = e => { if (!off || !g.hasPointerCapture(e.pointerId)) return; const r = box.getBoundingClientRect(); move(i, (e.clientX - r.left - off[0]) / r.width, (e.clientY - r.top - off[1]) / r.height); look(i); };
    g.onlostpointercapture = () => { off = null; g.classList.remove('held'); loupe.hidden = true; told(i); };
    g.onkeydown = e => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return; e.preventDefault(); const [x, y] = at(i), n = e.shiftKey ? .02 : .004; move(i, x + v[0] * n, y + v[1] * n); look(i); told(i); }; g.onblur = () => { loupe.hidden = true; };
  });
  src.onclick = $('.cutter svg').onclick = e => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, near = [0, 1, 2, 3].map(i => [Math.hypot((at(i)[0] - x) * W, (at(i)[1] - y) * H), i]).sort((a, c) => a[0] - c[0])[0][1]; move(near, x, y); told(near); };
  lw.oninput = () => place(); ly.oninput = () => { high = ly.value / 100; place(); };
  const mode = () => { $('.closer').classList.toggle('whole', kind !== 'mylab'); $$('.on8').forEach(x => x.hidden = kind !== 'mylab'); $('.unboxed').hidden = !(b.boxed && kind === 'mylab'); $('#put').textContent = `Put it on the ${kind === 'mylab' ? 'bottle' : kind === 'tube' ? 'tube' : 'box'}`; $$('.old8').forEach(x => x.hidden = x.dataset.off !== key()); place(); };
  $$('[name=kind]').forEach(x => x.onchange = () => { kind = x.value; mode(); }); takes($('form'), b, again); mode();
  $$('.old8').forEach(x => x.onclick = () => { undress(b, x.dataset.off); toast('The old one is back.'); location.replace('#b/' + b.id); });
  $('form').onsubmit = async e => { e.preventDefault(); if (last) return; last = true; const k = key(), [c, m] = cut(420), n = `${b.id}-${Date.now().toString(36)}-${k === 'mylab' ? 'l' : 'b'}.jpg`;
    try { const p = await new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(0), 'image/jpeg', .88)); await album.put(n, p); cuts.set(n, await sizes(p)); } catch { last = null; toast('This browser would not save the picture. Check that it is not in private mode or out of space.'); return; }
    const old = twins(b).filter(x => x[k]).map(x => x[k].p); for (const x of twins(b)) if (x !== b && x[k]) { delete x[k]; touch(x); } b[k] = { p: n, ...m, of: b.photo, q: q().map(v => +v.toFixed(4)) }; touch(b); old.forEach(dropFile);
    play('clink'); const t = twins(b).length, what = { mylab: 'label', tube: 'tube', mybox: 'box' }[kind]; toast(t > 1 ? `Your ${what} is on all ${t} of them.` : `Your ${what} is on.`); location.replace('#b/' + b.id); };
}
