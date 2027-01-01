// Wee Dram, second look: Peat and char. Charred oak, wool, real landscapes, glass that looks like glass.
// Smoke is data: the smokier the whiskies on a shelf (or in one bottle), the thicker it hangs.

// the regions' yarns again, in the colors of wool dyed with plants
const WOOL = { islay: '#3f7f7d', speyside: '#cf9a3a', highland: '#8b5a93', island: '#5a86b4', campbeltown: '#b5503c', lowland: '#7d9651', blend: '#7f82a6', ireland: '#58a07a', america: '#c8753a', world: '#ba6f79' };
const yarn = r => CHAR ? WOOL[r] : REGIONS[r].yarn;

// Library of Congress, Photochrom Prints Collection, about 1890 to 1900; no known restrictions on publication
const photo = r => `<div class="scene" aria-hidden="true"><img class="ph" src="scenes/${r}.webp" alt="" loading="lazy" decoding="async"><i class="smk"></i><i class="smk two"></i><i class="veil"></i></div>`;
const charPanel = (r, bs) => `;--smk:${(bs.reduce((s, b) => s + b.smoke, 0) / bs.length / 5).toFixed(2)};--strip:url(${cloth({ [r]: 1 }).url});--stripsize:${cloth({ [r]: 1 }).size}px`;

/* ---------- light on glass, paper and metal ---------- */
const charDefs = () => {
  const g = (id, stops, v) => `<linearGradient id="${id}"${v ? ' x2="0" y2="1"' : ''}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  return g('k-body', [[0, '#050302', .8], [.07, '#050302', .42], [.2, '#050302', .05], [.34, '#fff', .1], [.5, '#050302', 0], [.74, '#050302', .12], [.93, '#050302', .55], [1, '#050302', .85]])
    + g('k-rim', [[0, '#fff', .55], [.035, '#fff', .12], [.07, '#fff', 0], [.95, '#fff', 0], [.985, '#fff', .16], [1, '#fff', .4]])
    + g('k-paper', [[0, '#0c0603', .72], [.13, '#0c0603', .26], [.3, '#fff', .1], [.45, '#0c0603', 0], [.72, '#0c0603', .16], [1, '#0c0603', .78]])
    + g('k-shine', [[0, '#fff', .75], [.35, '#fff', .3], [.6, '#fff', .04], [1, '#fff', .28]])
    + g('k-cap', [[0, '#000', .7], [.16, '#000', .2], [.28, '#fff', .42], [.4, '#fff', .05], [.7, '#000', .25], [1, '#000', .75]])
    + g('k-glow', [[.34, '#ffb648', 0], [.47, '#ffc873', .5], [.54, '#ffc873', .34], [.66, '#ffb648', 0]])
    + g('k-base', [[0, '#ffca7a', 0], [.8, '#ffca7a', 0], [1, '#ffd999', .5]], 1)
    + g('k-box', [[0, '#fff', .1], [.5, '#000', .05], [1, '#000', .34]])
    + `<radialGradient id="k-shadow"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
};
const GLASS_REAL = { clear: ['#d5dfdb', .16], green: ['#1b5b33', .86], olive: ['#5d6326', .8], brown: ['#4a2512', .84], black: ['#0c0b0e', .96], aqua: ['#3f9c92', 1], cream: ['#d8cdb6', 1] };

function charBottle(b, opt = {}) {
  const L = lookOf(b), s = SHAPES[L.shape], see = GLASS[L.glass].see, [gc, ga] = GLASS_REAL[L.glass], f = fillOf(b), y = levelY(L.shape, f), col = WHISKY[b.color] || WHISKY[2], [y1, y2, hw] = s.label, m = s.top, w = s.cap;
  const wet = opt.lq ? `<path class="lq" fill="${col}"/>` : f > 0 ? `<g${f < 1 ? ` class="liq" data-y="${y.toFixed(1)}"` : ''}><rect x="-60" y="${y.toFixed(1)}" width="220" height="300" fill="${col}"/><rect x="-60" y="${y.toFixed(1)}" width="220" height="300" fill="url(#k-glow)"/><rect x="-60" y="${(y - .6).toFixed(1)}" width="220" height="2" fill="#ffe9bd" opacity=".75"/></g>` : '';
  const edge = (a, d) => `M${50 - hw - 1} ${y1 + a}Q50 ${y1 + a + 5} ${50 + hw + 1} ${y1 + a}V${y2 - a}Q50 ${y2 - a + 5} ${50 - hw - 1} ${y2 - a}Z`;
  const pic = labelShot(b, L, opt.big) || printed(b), label = pic ? `${pic}<path d="${s.path}" fill="url(#k-body)" opacity=".5"/>` : `${bareLabel(L) ? '' : `<path d="${edge(0)}" fill="${L.bg}"/><path d="${edge(0)}" fill="#4a2c10" opacity=".16"/><path d="${edge(3.5)}" fill="none" stroke="${L.ink}" stroke-width=".8" opacity=".6"/>`}${labelText(b, L)}${bareLabel(L) ? '' : `<path d="${edge(0)}" fill="url(#k-paper)"/>`}`;
  const cap = capArt(b, L).replace('</g>', L.shape === 'crock' ? '</g>' : !b.opened ? `<path d="M${50 - w - 1.6} ${m - 14}q0-3 3-3h${w * 2 - 2.8}q3 0 3 3V${m + 20}h-${w * 2 + 3.2}z" fill="url(#k-cap)"/></g>` : `<rect x="${50 - w - 3}" y="${m - 16}" width="${w * 2 + 6}" height="15" rx="2.5" fill="url(#k-cap)"/><rect x="${50 - w + 1.5}" y="${m - 3}" width="${w * 2 - 3}" height="15" fill="url(#k-cap)" opacity=".7"/></g>`);
  return `<ellipse cx="54" cy="254" rx="${hw + 14}" ry="6" fill="url(#k-shadow)"/><g clip-path="url(#c-${L.shape})"><path d="${s.path}" fill="${gc}" fill-opacity="${see ? ga * (see === 1 ? 1 : .8) : ga}"/>${see ? wet : ''}${see && see < 1 ? `<path d="${s.path}" fill="${gc}" fill-opacity="${1 - see}"/>` : ''}${f > .02 && see ? `<path d="${s.path}" fill="url(#k-base)"/>` : ''}<path d="${s.path}" fill="url(#k-body)"/>${label}<path d="${s.path}" transform="translate(50 0) scale(.74 1) translate(-58 0)" fill="none" stroke="url(#k-shine)" stroke-width="5" opacity=".3"/><path d="${s.path}" transform="translate(50 0) scale(.8 1) translate(-55 0)" fill="none" stroke="url(#k-shine)" stroke-width="1.3" opacity=".8"/><path d="M0 247Q50 253 100 247V260H0z" fill="#fff" opacity=".1"/></g><path d="${s.path}" fill="none" stroke="url(#k-rim)" stroke-width="1.6"/>${opt.nocap ? '' : cap}`;
}
const drawnBoxChar = b => drawnBox(b).replace(/<\/g>$/, '<path d="M20 26h52v228H20z" fill="#2a1608" opacity=".12"/><path d="M20 26h52v228H20z" fill="url(#k-box)"/><path d="M72 26l10-7v228l-10 7z" fill="#000" opacity=".3"/><path d="M71.6 26v228" stroke="#fff" stroke-width=".7" opacity=".35"/></g>');
const charBox = (b, big) => `<ellipse cx="54" cy="254" rx="${realBox(b) || mine(b, 'mybox') ? 48 : 42}" ry="6" fill="url(#k-shadow)"/>${boxShot(b, big) || drawnBoxChar(b)}`;
const charGlass = () => `<path d="${DRAM.path}" fill="url(#k-body)" opacity=".55"/><path d="M13 4C14 17 21 28 21 44C21 54 16 61 10 65" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>`;

/* ---------- wool: every thread drawn round, over two and under two ---------- */
const clothCache = {};
function cloth(counts) {
  const key = JSON.stringify(counts); if (clothCache[key]) return clothCache[key];
  const list = Object.entries(counts).filter(([, n]) => n), total = list.reduce((a, [, n]) => a + n, 0) || 1, half = [], G = '#1d1814';
  const put = (c, n) => { for (let i = 0; i < n; i++) half.push(c); };
  if (list.length === 1) { put('#cdbf9f', 2); put(G, 6); put(WOOL[list[0][0]], 12); put(G, 3); put(WOOL[list[0][0]], 3); put(G, 8); }
  else { put('#cdbf9f', 2); put(G, 8); for (const [r, n] of list) { put(WOOL[r], Math.max(2, Math.round(n / total * 64))); put(G, 4); } put(G, 6); }
  const sett = [...half, ...half.slice().reverse()]; while (sett.length % 4) sett.push(G);
  const n = sett.length, K = 4, N = n * K, cv = document.createElement('canvas'); cv.width = cv.height = N;
  let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rgb = sett.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), slubX = sett.map(() => .86 + rnd() * .26), slubY = sett.map(() => .8 + rnd() * .26), round = [.62, 1.06, .98, .7];
  const cx = cv.getContext('2d'), im = cx.createImageData(N, N), d = im.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = x >> 2, j = y >> 2, up = (i + j) % 4 < 2, c = up ? rgb[i] : rgb[j], k = (y * N + x) * 4, v = (up ? round[x & 3] * slubX[i] : round[y & 3] * slubY[j] * .84) * (.9 + rnd() * .2);
    d[k] = c[0] * v; d[k + 1] = c[1] * v; d[k + 2] = c[2] * v; d[k + 3] = 255;
  }
  cx.putImageData(im, 0, 0);
  return clothCache[key] = { url: cv.toDataURL('image/jpeg', .82), warp: warpOnly(sett), size: n * 2 };
}
