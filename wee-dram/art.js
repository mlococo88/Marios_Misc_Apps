// Wee Dram: everything that is drawn. Bottles, boxes, the glass, the cows, the landscapes and the tartan.

/* ---------- bottles ---------- */
// Half outlines on a 100 x 260 board, center line at x = 50: L = line, Q and C = curves, first number is the distance from the center.
// top = mouth, cap = half width of the mouth, label = [y1, y2, half width], full = how high a new bottle is filled
const SHAPES = {
  round:    { top: 24, cap: 8,  d: [[8,24],['L',8,74],['C',8,94,29,92,29,120],['L',29,246],['Q',29,254,21,254]], label: [142,228,29], full: 60 },
  bulge:    { top: 24, cap: 8,  d: [[8,24],['L',8,34],['C',14.5,46,14.5,62,9,76],['C',9,92,30,92,30,122],['L',30,246],['Q',30,254,22,254]], label: [142,228,30], full: 56 },
  broad:    { top: 24, cap: 8,  d: [[8,24],['L',8,34],['C',13.5,46,12.5,58,9,72],['C',10,92,34,92,34,122],['L',28,246],['Q',27,254,19,254]], label: [146,226,34], full: 58 },
  curvy:    { top: 24, cap: 8,  d: [[8,24],['L',8,48],['C',8,84,30,94,30,132],['C',30,164,25,172,27,206],['L',30,240],['Q',31,254,23,254]], label: [140,206,30], full: 66 },
  stout:    { top: 44, cap: 10, d: [[10,44],['L',10,84],['C',10,102,37,100,37,130],['L',37,242],['Q',37,254,27,254]], label: [150,230,37], full: 78 },
  square:   { top: 34, cap: 9,  d: [[9,34],['L',9,76],['L',12,84],['L',27,91],['L',32,100],['L',30,248],['L',26,254]], label: [122,234,32], full: 76 },
  flask:    { top: 40, cap: 9,  d: [[9,40],['L',9,88],['C',10,106,42,102,42,136],['L',36,238],['Q',35,254,25,254]], label: [154,224,42], full: 84 },
  pulteney: { top: 24, cap: 8,  d: [[8,24],['L',8,36],['C',18,42,18,64,9.5,71],['L',9.5,74],['C',17,79,17,90,11,95],['C',13,108,33,110,33,136],['L',33,244],['Q',33,254,25,254]], label: [148,226,33], full: 52 },
  cone:     { top: 44, cap: 9,  d: [[9,44],['L',9,104],['C',11,124,41,222,43,238],['Q',44,254,32,254]], label: [184,226,36], full: 112 },
  crock:    { top: 58, cap: 9,  d: [[9,58],['L',10,94],['C',14,108,42,112,43,154],['C',44,196,35,240,31,250],['Q',30,254,24,254]], label: [160,218,43], full: 90 },
  tall:     { top: 24, cap: 8,  d: [[8,24],['L',8,72],['C',8,88,27,86,27,106],['L',27,248],['Q',27,254,21,254]], label: [138,226,27], full: 62 },
  dumpy:    { top: 50, cap: 11, d: [[11,50],['L',11,88],['C',12,100,35,98,35,122],['L',35,242],['Q',35,254,26,254]], label: [142,230,35], full: 82 },
};
// see = how much of the whisky shows through the glass
const GLASS = {
  clear: { c: '#e8f1f1', see: 1 }, green: { c: '#2c8a4b', see: .5 }, olive: { c: '#8a8f3c', see: .62 }, brown: { c: '#6b3a22', see: .55 },
  black: { c: '#23232b', see: .16 }, aqua: { c: '#63c3b8', see: 0 }, cream: { c: '#efe9da', see: 0 },
};
const WHISKY = ['#f5da85', '#f0c052', '#e6a02f', '#d17d1e', '#aa5310', '#7c2f0d'];

for (const s of Object.values(SHAPES)) {
  // the path: down the right side, up the left
  let [x, y] = s.d[0], p = `M${50 + x} ${y}`; const back = [], poly = [[x, y]];
  for (const [t, ...a] of s.d.slice(1)) {
    const x0 = x, y0 = y; x = a.at(-2); y = a.at(-1);
    p += t + a.map((v, i) => i % 2 ? v : 50 + v).join(' ');
    const ctl = []; for (let i = a.length - 4; i >= 0; i -= 2) ctl.push(50 - a[i], a[i + 1]);
    back.unshift(t + [...ctl, 50 - x0, y0].join(' '));
    for (let k = 1; k <= 12; k++) { const u = k / 12, v = 1 - u, q = [x0, y0, ...a], b = i => t === 'L' ? v * q[i] + u * q[i + 2] : t === 'Q' ? v*v*q[i] + 2*v*u*q[i+2] + u*u*q[i+4] : v*v*v*q[i] + 3*v*v*u*q[i+2] + 3*v*u*u*q[i+4] + u*u*u*q[i+6]; poly.push([b(0), b(1)]); }
  }
  s.path = p + `L${50 - x} ${y}` + back.join('') + 'Z';
  // half width at a height, and how much a bottle filled to each height holds
  s.w = yy => { for (let i = 1; i < poly.length; i++) if (yy <= poly[i][1]) { const [a, b] = [poly[i - 1], poly[i]]; return b[1] === a[1] ? b[0] : a[0] + (b[0] - a[0]) * (yy - a[1]) / (b[1] - a[1]); } return 0; };
  s.pts = []; s.vol = 0;
  for (let yy = s.top + 1; yy < 254; yy += 6) { const w = s.w(yy); for (let xx = -w + 1; xx < w; xx += 5) { const m = Math.sqrt(Math.max(0, w * w - xx * xx)); s.pts.push([50 + xx, yy, m]); if (yy >= s.full) s.vol += m; } }
}
// where the whisky's surface is, in a bottle that leans by deg degrees and is f full (0 to 1). Distance along "down".
function surfaceAt(pts, vol, f, deg) {
  const r = deg * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
  const q = pts.map(([x, y, m]) => [x * s + y * c, m]).sort((a, b) => b[0] - a[0]);
  let left = f * vol; if (left <= 0) return q[0][0] + 4;
  for (const [h, m] of q) { left -= m; if (left <= 0) return h; }
  return q.at(-1)[0];
}
const levelCache = {};
const levelY = (shape, f) => levelCache[shape + Math.round(f * 50)] ??= surfaceAt(SHAPES[shape].pts, SHAPES[shape].vol, Math.round(f * 50) / 50, 0);

// a full bottle sleeps, an open one is always drawn the same, an empty one is with the angels: the drawing shows the state, not a measured level
const fillOf = b => b.finished ? 0 : b.opened ? .86 : 1;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lookOf = b => { const [shape, glass, bg, ink, cap] = (b.look || '').split(' '); const hex = (h, d) => '#' + (/^[0-9a-f]{6}$/i.test(h || '') ? h : d);
  return { shape: SHAPES[shape] ? shape : 'round', glass: GLASS[glass] ? glass : 'clear', bg: hex(bg, 'f3eee2'), ink: hex(ink, '2a2a2a'), cap: hex(cap, '2a2a2a') }; };
const fitText = (t, max, w) => Math.min(max, w / Math.max(1, t.length) / .61);
// the big thing on the label: the age, or the shortest telling word of the name
function bigWord(b) { const no = /\bNo\. ?\d+|^\d+\.\d+$/.exec(b.expr || ''); if (no) return no[0]; if (b.age) return String(b.age); const w = String(b.expr || '').split(/\s+/).filter(x => x && !/^(the|of|and|na|very)$/i.test(x)); return w[0] || ''; }

function labelText(b, L) {
  const [y1, y2, hw] = SHAPES[L.shape].label, h = y2 - y1, w = hw * 2, big = bigWord(b);
  const words = String(b.maker || '').split(' '), lines = words.length > 1 && b.maker.length > 8 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [String(b.maker || '')];
  const ms = Math.min(...lines.map(t => fitText(t, 13, w - 9))), bs = fitText(big, 34, w - 12);
  let y = y1 + 6 + ms, t = '';
  for (const l of lines) { t += `<text x="50" y="${y}" font-size="${ms}">${esc(l)}</text>`; y += ms * .95; }
  const by = Math.min(y2 - 9, y + bs * .62 + (h - (y - y1) - bs * .7) * .32);
  if (big) t += `<text x="50" y="${by}" font-size="${bs}">${esc(big)}</text>`;
  return `<g fill="${L.ink}" text-anchor="middle" class="lt">${t}</g>`;
}
const bareLabel = L => L.glass === 'aqua' || L.shape === 'cone'; // printed on the glass, no paper
function labelArt(b, L) {
  const [y1, y2, hw] = SHAPES[L.shape].label, h = y2 - y1, w = hw * 2;
  return `<g clip-path="url(#c-${L.shape})">${bareLabel(L) ? '' : `<rect x="${50 - hw - 2}" y="${y1}" width="${w + 4}" height="${h}" fill="${L.bg}"/><rect x="${50 - hw - 2}" y="${y2 - 5}" width="${w + 4}" height="2.2" fill="${L.ink}"/>`}${labelText(b, L)}</g>`;
}
function capArt(b, L) {
  const s = SHAPES[L.shape], m = s.top, w = s.cap;
  if (L.shape === 'crock') return `<g class="cork"><path d="M${50 - 6} ${m + 4}V${m - 8}h12V${m + 4}zM${50 - 17} ${m - 6}h34l-4 8h-26z" fill="${L.cap}"/><circle cx="50" cy="${m - 16}" r="10" fill="${L.cap}"/></g><path d="M62 ${m + 14}c26-10 40 14 24 44" fill="none" stroke="${L.cap}" stroke-width="7" stroke-linecap="round"/>`;
  if (!b.opened) return `<g class="cork"><path d="M${50 - w - 1.6} ${m - 14}q0-3 3-3h${w * 2 - 2.8}q3 0 3 3V${m + 20}h-${w * 2 + 3.2}z" fill="${L.cap}"/><path d="M${50 - w - 1.6} ${m + 1}h${w * 2 + 3.2}v2h-${w * 2 + 3.2}z" fill="#fff" opacity=".35"/><rect x="${50 - w + 1}" y="${m - 14}" width="3" height="31" fill="#fff" opacity=".28"/></g>`;
  return `<g class="cork"><rect x="${50 - w + 1.5}" y="${m - 3}" width="${w * 2 - 3}" height="15" fill="#d7a766"/><rect x="${50 - w - 3}" y="${m - 16}" width="${w * 2 + 6}" height="15" rx="2.5" fill="${L.cap}"/><rect x="${50 - w - 1}" y="${m - 14}" width="3" height="11" fill="#fff" opacity=".28"/></g>`;
}
// the inside of a bottle drawing; lq: replaces the still whisky with a path the pouring code moves
function bottleArt(b, opt = {}) {
  if (CHAR) return charBottle(b, opt);
  const L = lookOf(b), s = SHAPES[L.shape], g = GLASS[L.glass], f = fillOf(b), y = levelY(L.shape, f), col = WHISKY[b.color] || WHISKY[2], real = labelShot(b, L, opt.big) || printed(b);
  const wet = opt.lq ? `<path class="lq" fill="${col}"/>` : f > 0 ? `<rect${f < 1 ? ` class="liq" data-y="${y.toFixed(1)}"` : ''} x="-60" y="${y.toFixed(1)}" width="220" height="300" fill="${col}"/>` : '';
  return `<g clip-path="url(#c-${L.shape})"><path d="${s.path}" fill="${g.see === 1 ? '#fff' : g.c}" fill-opacity="${g.see === 1 ? .42 : g.see ? .72 : 1}"/>${g.see ? wet : ''}${g.see && g.see < 1 ? `<path d="${s.path}" fill="${g.c}" fill-opacity="${1 - g.see}"/>` : ''}<path d="${s.path}" transform="translate(${s.label[2] * 1.5} 0)" fill="#0d1c24" opacity=".13"/></g>${real ? '' : labelArt(b, L)}<g clip-path="url(#c-${L.shape})"><path d="${s.path}" transform="translate(50 0) scale(.72 1) translate(-59 0)" fill="none" stroke="#fff" stroke-width="4.5" opacity="${g.see === 1 ? .6 : .32}"/></g>${real}<path d="${s.path}" fill="none" stroke="${g.see === 1 ? '#6f8f97' : '#0d1c24'}" stroke-opacity="${g.see === 1 ? .75 : .35}" stroke-width="1.6"/>${opt.nocap ? '' : capArt(b, L)}`;
}
const boxArt = (b, large) => CHAR ? charBox(b, large) : boxShot(b, large) || drawnBox(b);
function drawnBox(b) {
  const L = lookOf(b), n = String(b.maker || ''), fs = Math.min(30, 176 / Math.max(1, n.length) / .6), big = bigWord(b);
  return `<g class="box"><path d="M20 26h52v228H20z" fill="${L.bg}"/><path d="M72 26l10-7v228l-10 7z" fill="${L.bg}"/><path d="M72 26l10-7v228l-10 7z" fill="#0d1c24" opacity=".28"/><path d="M20 26l10-7h52l-10 7z" fill="${L.bg}"/><path d="M20 26l10-7h52l-10 7z" fill="#fff" opacity=".3"/><path d="M20 246h52v3H20zM20 32h52v2H20z" fill="${L.ink}"/><g fill="${L.ink}" class="lt"><text transform="translate(${46 + fs * .34} 205) rotate(-90)" font-size="${fs}">${esc(n)}</text><text x="46" y="${big.length > 3 ? 230 : 236}" font-size="${fitText(big, 24, 44)}" text-anchor="middle">${esc(big)}</text></g></g>`;
}
const bottleSVG = (b, big) => `<svg class="btl" viewBox="0 0 100 260" aria-hidden="true">${b.boxed ? boxArt(b, big) : bottleArt(b, { big })}</svg>`;
const bottleClips = () => Object.entries(SHAPES).map(([k, s]) => `<clipPath id="c-${k}"><path d="${s.path}"/></clipPath>`).join('');

/* ---------- the tasting glass ---------- */
const DRAM = { path: 'M-15 0C-16 14-25 26-25 44C-25 62-13 70-7 73L-7 80C-9 86-18 86-18 92H18C18 86 9 86 7 80L7 73C13 70 25 62 25 44C25 26 16 14 15 0Z', in: 'M-13.4 1C-14.5 15-23.2 27-23.2 44C-23.2 61-10 69 0 69C10 69 23.2 61 23.2 44C23.2 27 14.5 15 13.4 1Z', pts: [], vol: 0 };
for (let y = 2; y < 69; y += 2) { const w = y < 44 ? 13.4 + 9.8 * Math.sin(y / 44 * Math.PI / 2) ** 1.4 : 23.2 * Math.sqrt(Math.max(0, 1 - ((y - 44) / 25) ** 2)); for (let x = -w + .5; x < w; x += 3) { const m = Math.sqrt(Math.max(0, w * w - x * x)); DRAM.pts.push([x, y, m]); DRAM.vol += m; } }

/* ---------- Highland cow ---------- */
const COO = `<g><path d="M14 20C2 20-2 10 1 2c3 8 8 10 17 9zM50 20c12 0 16-10 13-18-3 8-8 10-17 9z" fill="#f3e6c8"/><path d="M13 22c-8-2-12 3-13 7 5 3 11 2 15-1zM51 22c8-2 12 3 13 7-5 3-11 2-15-1z" fill="#b4551d"/><path d="M15 16C18 6 46 6 49 16c5 12-1 32-7 37-5 4-15 4-20 0-6-5-12-25-7-37z" fill="#cf6a26"/><ellipse cx="32" cy="45" rx="13" ry="9.5" fill="#f0b7a2"/><circle cx="27" cy="44" r="2" fill="#7a3320"/><circle cx="37" cy="44" r="2" fill="#7a3320"/><path class="fringe" d="M14 15C20 3 44 3 50 15c1 8 0 14-3 19-1-5-3-8-4-10 0 5-1 10-4 13-1-6-2-9-3-12-1 6-2 11-5 14-2-5-3-9-3-13-2 4-3 8-6 11-2-4-2-8-2-12-2 3-3 6-4 9-3-6-4-13-2-19z" fill="#e88a3c"/></g>`;

/* ---------- landscapes, on a 400 x 260 board that runs on far to both sides ---------- */
const ridge = (f, base = 700, x0 = -900, x1 = 1300, step = 20) => { let d = `M${x0} ${base}`; for (let x = x0; x <= x1; x += step) d += `L${x} ${f(x).toFixed(1)}`; return d + `L${x1} ${base}Z`; };
const soft = (y, a, k, p = 0) => x => y + a * Math.sin(x / k + p) + a * .5 * Math.sin(x / (k * .43) + p * 2.1);
const poly = (pts, base = 700) => `M${pts[0][0]} ${base}L${pts.map(p => p.join(' ')).join('L')}L${pts.at(-1)[0]} ${base}Z`;
const each = (a, f) => a.map(f).join('');
const waves = (y, c, w = 2, o = .7) => `<path d="${each([0, 1, 2, 3, 4], r => each(Array.from({ length: 18 }, (_, i) => i), i => `M${-880 + i * 124 + r * 47} ${y + r * 13}q9-5 18 0t18 0`))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const cloud = (x, y, s, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="drift" d="M0 0h70a13 13 0 0 0-2-26 20 20 0 0 0-38-6 14 14 0 0 0-20 10A11 11 0 0 0 0 0z" fill="${c}"/></g>`;
const pine = (x, y, h, c = '#1f5a45') => `<path d="M${x} ${y - h}l${h * .24} ${h * .42}h-${h * .1}l${h * .2} ${h * .46}h-${h * .68}l${h * .2}-${h * .46}h-${h * .1}z" fill="${c}"/>`;
const pagoda = (x, y, s, wall, roof) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0v-30h44V0z" fill="${wall}"/><path d="M-27-29L-7-54H7L27-29z" fill="${roof}"/><path d="M-6-53h12v-7H-6z" fill="${wall}"/><path d="M-13-59q10-3 11-13h4q1 10 11 13z" fill="${roof}"/></g>`;
const gable = (x, y, w, h, wall, roof) => `<path d="M${x} ${y}v-${h}h${w}v${h}z" fill="${wall}"/><path d="M${x - 3} ${y - h}l6-${w > 60 ? 15 : 12}h${w - 6}l6 ${w > 60 ? 15 : 12}z" fill="${roof}"/>`;
const smoke = (x, y, c = '#fff') => `<g transform="translate(${x} ${y})" fill="${c}"><circle class="puff" r="6"/><circle class="puff p2" r="6"/><circle class="puff p3" r="6"/></g>`;
const sheep = (x, y, s = 1, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><g class="crit hop" data-crit="sheep"><path d="M-8 0v8M8 0v8M-4 1v8M4 1v8" stroke="#26313a" stroke-width="2.4"/><path d="M-14-4a6 6 0 0 1 4-9 7 7 0 0 1 12-3 7 7 0 0 1 11 5 6 6 0 0 1 0 10 8 8 0 0 1-12 3 8 8 0 0 1-11-1 6 6 0 0 1-4-5z" fill="#fbf8ee"/><ellipse cx="16" cy="-7" rx="5.5" ry="4.4" fill="#26313a"/></g></g>`;
const boat = (x, y, s, hull) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path d="M-30-10H34l-9 14h-46z" fill="${hull}"/><path d="M-30-10H34l-2 4h-59z" fill="#fff"/><path d="M-6-10v-14h20v14z" fill="#f6f1e2"/><path d="M-2-21h5v6h-5zM6-21h5v6H6z" fill="#2f5d73"/><path d="M-16-10v-34M-16-42l18 18" stroke="#3a2a20" stroke-width="2" fill="none"/></g></g>`;

const SCENES = {
  islay: { sky: '#f8dca6', low: '#f3b98a', ground: '#4f8f57', far: () => `<circle class="sun" cx="86" cy="70" r="26" fill="#fff3cf"/><path d="${poly([[-900,170],[-400,150],[-60,150],[20,142],[70,92],[96,84],[124,104],[150,128],[182,88],[206,78],[232,96],[262,130],[300,146],[380,152],[700,156],[1300,168]])}" fill="#7f86b4"/><path d="M70 92L96 84L124 104L112 104L100 98L88 104L80 98ZM182 88L206 78L232 96L220 98L208 92L196 98Z" fill="#a9adcf"/>`,
    mid: () => `<rect x="-900" y="150" width="2200" height="600" fill="#1c858d"/>${waves(162, '#8fd6d0')}${boat(-150, 176, 1, '#c93a2b')}${boat(620, 172, .9, '#2b3357')}<g transform="translate(70 178)"><g class="crit dive" data-crit="seal"><path d="M-16 10C-15-10-8-16 0-16S15-10 16 10z" fill="#4a5a68"/><circle cx="-5" cy="-6" r="2" fill="#10262e"/><circle cx="5" cy="-6" r="2" fill="#10262e"/><path d="M-3-1h6l-3 3z" fill="#10262e"/><path d="M4 2l12-2M4 4l11 3M-4 2l-12-2M-4 4l-11 3" stroke="#dfe8ea" stroke-width="1"/></g><path d="M-26 9q13-5 26 0t26 0v5h-52z" fill="#1c858d"/></g>`,
    near: () => `<path d="${ridge(soft(186, 4, 90))}" fill="#4f8f57"/><path d="M178 192h232v9H178z" fill="#3e7549"/>${smoke(236, 82, '#fff8e8')}<path d="M229 138V92h14v46z" fill="#b8573a"/><path d="M190 192v-54h208v54z" fill="#fdfbf4"/><path d="M184 139l12-17h196l12 17z" fill="#39434f"/><g transform="translate(362 152)">${pagoda(0, 0, 1, '#fdfbf4', '#39434f')}</g><path d="M190 182h208v10H190z" fill="#22303a"/><text x="294" y="173" text-anchor="middle" font-size="24" fill="#1d2329" class="lt" letter-spacing="1">UISGE BEATHA</text><path d="M-60 194v-26h70v26zM520 194v-30h96v30z" fill="#fdfbf4"/><path d="M-64 168l9-13h60l9 13zM515 164l10-15h86l10 15z" fill="#39434f"/>` },
  island: { sky: '#a8d6ee', low: '#d9ecec', ground: '#3f7f86', far: () => `${cloud(20, 58, .8)}${cloud(-300, 70, 1.1)}${cloud(560, 60, 1)}<path d="${poly([[-900,160],[-700,120],[-560,150],[-380,110],[-250,140],[-120,96],[-70,118],[-20,70],[6,90],[30,58],[52,84],[78,48],[98,76],[118,60],[146,102],[176,84],[214,128],[262,142],[420,152],[640,118],[720,140],[860,104],[1300,160]])}" fill="#51688a"/><path d="M-20 70L6 90L-6 100L-18 92L-30 98ZM30 58L52 84L40 92L28 82L18 90ZM78 48L98 76L88 88L76 76L62 84ZM118 60L146 102L128 96L116 86L106 92Z" fill="#7b91b0"/>`,
    mid: () => `<rect x="-900" y="148" width="2200" height="600" fill="#2b79ad"/>${waves(160, '#a9dbee')}<g transform="translate(300 160)"><path class="beam" d="M0-82L-230-116V-52Z" fill="#fff2b0" opacity=".55"/><path d="M-46 22C-40 0-24-8-14-10H16C28-8 42 4 52 22z" fill="#3a4656"/><g class="crit" data-crit="light"><path d="M-13-8l4-62H9l4 62z" fill="#fff"/><path d="M-11-24l1-15H10l1 15zM-9.6-54l1-15H8.600l1 15z" fill="#d8402f"/><path d="M-9-88H9v18H-9z" fill="#ffe27a"/><path d="M-12-72h24v4h-24zM-11-88q11-14 22 0z" fill="#27323e"/></g></g>`,
    near: () => `<path d="${poly([[-900,196],[-300,190],[-60,186],[10,192],[60,178],[110,184],[150,200],[240,214],[420,206],[700,190],[1300,196]])}" fill="#3f7f86"/>${each([[74, 176, 1], [104, 180, -1], [560, 192, 1], [-180, 186, 1]], ([x, y, f]) => `<g transform="translate(${x} ${y}) scale(${f * 1.15} 1.15)"><g class="crit hop" data-crit="puffin"><path d="M-9 0C-12-16-8-28 1-28S12-14 8 0z" fill="#20262e"/><path d="M-3-1C-6-12-3-19 4-19S11-10 7-1z" fill="#fff"/><circle cx="4" cy="-22" r="5" fill="#fff"/><path d="M8-25q9 0 8 6-5 1-9-1z" fill="#f07a2a"/><circle cx="4.500" cy="-22.500" r="1.400" fill="#20262e"/><path d="M-3 0v3M3 0v3" stroke="#f07a2a" stroke-width="2.500"/></g></g>`)}` },
  highland: { sky: '#f0c9d3', low: '#f7e3c4', ground: '#5d8a4a', far: () => `<path d="${poly([[-900,150],[-600,80],[-420,130],[-240,60],[-80,120],[40,52],[96,24],[150,58],[210,100],[290,56],[360,96],[470,130],[620,64],[800,124],[1000,70],[1300,150]])}" fill="#a58cbf"/><path d="M96 24L150 58L132 64L118 54L104 66L88 50L70 58L62 40ZM290 56L322 74L306 78L292 70L276 78L264 68Z" fill="#fff"/><path d="${ridge(soft(118, 13, 120, 1))}" fill="#7d5f9c"/>`,
    mid: () => `<rect x="-900" y="142" width="2200" height="600" fill="#5a93b5"/>${waves(156, '#b7dbe8')}<g transform="translate(120 170)"><g class="crit nessie" data-crit="nessie"><path d="M-66 14q12-26 26 0zM-34 14q14-32 30 0z" fill="#2f7f5c"/><path d="M6 14C10-22 2-34 14-42C24-49 38-44 40-36C41-31 34-29 27-30C22-24 30-8 26 14z" fill="#2f7f5c"/><circle cx="25" cy="-39" r="2.600" fill="#fff"/><circle cx="26" cy="-39" r="1.300" fill="#10262e"/><path d="M10-39l-4-7 8 3z" fill="#2f7f5c"/></g><path d="M-76 12q12-6 24 0t24 0 24 0 24 0 24 0V60H-76z" fill="#5a93b5"/></g><g transform="translate(-44 152)" fill="#6b6478"><path d="M0 0v-34h7v6h6v-6h7v6h6v-6h8V0zM40 0v-14l10-6v20z"/><path d="M12 0v-12a5 5 0 0 1 10 0V0z" fill="#3b3548"/></g>`,
    near: () => `<path d="${ridge(soft(196, 7, 110, 2.4))}" fill="#5d8a4a"/><g fill="#a5549a">${each(Array.from({ length: 60 }, (_, i) => i), i => `<circle cx="${-880 + i * 37 + (i * 53 % 19)}" cy="${204 + (i * 29 % 16)}" r="${4 + i % 4}"/>`)}</g><g transform="translate(300 196)"><g class="crit coo" data-crit="coo"><path d="M-46-14C-50-40-34-50-4-50S42-48 44-22L42 2H32L30-8H-26L-28 2H-40z" fill="#cf6a26"/><path d="M-46-20C-40-12-38-2-40 0c4-3 6-6 8-10 1 5 1 8 0 11 6-4 9-8 11-12 1 4 2 8 1 11 6-3 9-7 12-11 1 4 1 7 0 10 6-2 10-6 13-10 2 4 2 7 2 10 6-3 9-7 11-11 2 4 3 7 3 10 5-4 8-10 10-18 4-20-8-30-32-30S-48-40-46-20z" fill="#e0792f"/><path d="M42-34q14 4 10 26" stroke="#b4551d" stroke-width="4" fill="none"/><g transform="translate(-72 -66) scale(.86)">${COO}</g></g></g>${each([[-230, 192], [560, 200], [700, 194]], ([x, y]) => sheep(x, y, 1.1))}` },
  speyside: { sky: '#bfe4ec', low: '#fbeec6', ground: '#d99a24', far: () => `${cloud(250, 52, .9)}${cloud(-260, 56, 1.2)}${cloud(620, 60, 1)}<path d="${ridge(soft(116, 16, 150, .4))}" fill="#8db7a0"/><path d="${ridge(soft(134, 9, 90, 2))}" fill="#5f9b74"/>`,
    mid: () => `<path d="${ridge(soft(152, 4, 130, 1))}" fill="#a9b94e"/>${each([[-20, 156, 46], [0, 160, 58], [22, 158, 44], [380, 158, 52], [402, 160, 40], [-300, 158, 50], [-270, 160, 40], [640, 158, 56], [670, 160, 44], [-520, 160, 52], [860, 160, 50]], a => pine(...a))}<g transform="translate(150 164)">${gable(-14, 0, 62, 28, '#cfc3ae', '#5a5f6e')}${pagoda(66, 0, 1.05, '#cfc3ae', '#454b5c')}${pagoda(110, 0, 1.05, '#cfc3ae', '#454b5c')}${gable(128, 0, 48, 24, '#cfc3ae', '#5a5f6e')}<path d="M-4-18h8v9h-8zM12-18h8v9h-8zM28-18h8v9h-8zM60-18h12v18H60zM104-18h12v18h-12z" fill="#7a3b2a"/></g>${smoke(221, 86)}`,
    near: () => `<path d="${ridge(soft(178, 3, 120, 2))}" fill="#eab63a"/><path d="M60 176C120 180 40 196 120 206C230 220 60 240 40 700H420C300 240 330 216 230 204C150 194 200 182 128 175z" fill="#4c9cc0"/><path d="M96 186q10-3 20 0M126 204q14-4 28 0M150 222q16-4 32 0" stroke="#c4e6f0" stroke-width="2.500" fill="none" stroke-linecap="round"/><g transform="translate(146 206)"><g class="crit leap" data-crit="salmon"><path d="M-20 0C-12-13 8-13 18-3L28-11 26 9 16 3C6 11-12 10-20 0z" fill="#e8806a"/><path d="M-20 0C-12-13 8-13 18-3 6-6-8-5-20 0z" fill="#8a93a5"/><circle cx="-12" cy="-2.500" r="1.700" fill="#10262e"/></g></g><g stroke="#b9791a" stroke-width="2" stroke-linecap="round" fill="none">${each(Array.from({ length: 90 }, (_, i) => -890 + i * 24 + i * 7 % 9).filter(x => x < 40 || x > 250), x => `<path d="M${x} 206v-15M${x} 197l-4-5M${x} 197l4-5M${x} 192l-3-5M${x} 192l3-5"/>`)}</g>` },
  campbeltown: { sky: '#fbe2a4', low: '#fcd0b0', ground: '#7a5a4a', far: () => `<path d="${ridge(soft(116, 14, 130, 2.6))}" fill="#8fae7a"/>${cloud(40, 54, .8, '#fff6e0')}`,
    mid: () => `<path d="${ridge(() => 158)}" fill="#6f7f74"/>${each([-3, -2, -1, 0, 1, 2, 3], r => each([['#f4f0e4', 40, 44], ['#e9a0a8', 34, 54], ['#f6d36a', 42, 40], ['#8cc0d8', 36, 50], ['#fff8ea', 44, 46], ['#d8644a', 34, 58], ['#b8d0a0', 40, 42]], ([c, w, h], i) => { const x = r * 288 + [0, 42, 78, 122, 160, 206, 242][i]; return gable(x, 158, w, h, c, '#4a4f5e') + `<path d="M${x + w - 10} ${158 - h - 10}v-10h7v10z" fill="#8a4a3a"/><path class="lit" d="M${x + 7} ${166 - h}h8v10h-8zM${x + w - 15} ${166 - h}h8v10h-8zM${x + 7} ${186 - h}h8v10h-8z" fill="#33566b"/>`; }))}`,
    near: () => `<rect x="-900" y="158" width="2200" height="600" fill="#2f6f86"/><path d="M-900 158h2200v7h-2200z" fill="#7d8078"/>${waves(174, '#a7d2d8')}${boat(90, 184, 1.1, '#1f5f8a')}${boat(300, 192, 1.2, '#c93a2b')}${boat(560, 184, 1, '#2f7a4a')}${boat(-160, 188, 1.1, '#d98a1f')}<path d="M196 72q8-8 16 0 8-8 16 0M256 92q6-6 12 0 6-6 12 0" stroke="#33444f" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="${ridge(() => 226)}" fill="#7a5a4a"/>` },
  lowland: { sky: '#d5e8f2', low: '#f2efcf', ground: '#5c9a45', far: () => `${cloud(300, 48, .8)}${cloud(-200, 52, 1)}<path d="${ridge(soft(138, 8, 140, 1))}" fill="#a4c28c"/>`,
    // the Forth Bridge: three cantilevers, two suspended spans, one train
    mid: () => { const tw = c => `<path d="M${c - 74} 124L${c - 11} 52L${c + 11} 52L${c + 74} 124M${c - 74} 126L${c - 13} 162H${c + 13}L${c + 74} 126M${c - 11} 52L${c - 13} 162M${c + 11} 52L${c + 13} 162M${c - 11} 70L${c - 42} 144M${c + 11} 70L${c + 42} 144M${c - 12} 150L${c - 42} 88M${c + 12} 150L${c + 42} 88M${c - 42} 88L${c - 60} 134M${c + 42} 88L${c + 60} 134M${c - 11} 52L${c + 12} 108M${c + 11} 52L${c - 12} 108M${c - 12} 108L${c + 13} 162M${c + 12} 108L${c - 13} 162"/>`; return `<rect x="-900" y="150" width="2200" height="600" fill="#6fa9bf"/>${waves(160, '#cfe6ea')}<g class="crit" data-crit="train"><g class="train" fill="#26313a"><rect x="0" y="112" width="26" height="11" rx="2"/><rect x="4" y="105" width="9" height="8"/><rect x="29" y="111" width="22" height="12" rx="1.500" fill="#c93a2b"/><rect x="54" y="111" width="22" height="12" rx="1.500" fill="#c93a2b"/><rect x="79" y="111" width="22" height="12" rx="1.500" fill="#c93a2b"/><g fill="#fff">${smoke(19, 100)}</g></g></g><g fill="none" stroke="#c4402f" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round">${tw(28)}${tw(200)}${tw(372)}<path d="M102 124H126M274 124H298M102 134H126M274 134H298" stroke-width="3"/></g><path d="M-900 122H1300v5H-900z" fill="#a83426"/><g fill="#a89f94">${each([28, 200, 372], c => `<path d="M${c - 19} 162h12v14h-12zM${c + 7} 162h12v14h-12z"/>`)}${each(Array.from({ length: 24 }, (_, i) => i), i => `<path d="M${-70 - i * 36} 127h7v45h-7zM${463 + i * 36} 127h7v45h-7z"/>`)}</g>`; },
    near: () => `<path d="${ridge(soft(198, 6, 120, .5))}" fill="#5c9a45"/><path d="M-900 214q300-14 600 0t600 0 600 0 500 0" stroke="#3f7a35" stroke-width="5" fill="none"/>${sheep(54, 196, 1.15)}${sheep(330, 194, 1.25, -1)}${sheep(-140, 196, 1.1)}${sheep(560, 200, 1.2, -1)}` },
  blend: { sky: '#cbc4e6', low: '#f4d2c4', ground: '#4a4a63', far: () => `<circle class="sun" cx="330" cy="58" r="20" fill="#fff0d0"/><path d="${ridge(soft(136, 10, 120, 3))}" fill="#a79fc4"/>`,
    mid: () => `<path d="M-40 260L-10 176L24 150L44 118L78 108L150 104L212 110L236 134L258 150L300 176L340 260z" fill="#5b5468"/><path d="M24 150L44 118L78 108L70 132L50 142L44 160zM150 104L212 110L236 134L214 140L200 122L170 120z" fill="#756d86"/><g fill="#8b8298"><path d="M62 108V80h26v-8h6v-6h6v6h6v-6h6v6h6v36zM112 106V52h5v5h6v-5h6v5h6v-5h5v54zM134 106V74h42v-7h6v5h6v-5h6v5h6v-5h6v41z"/></g><path d="M62 80l13-12 13 12zM140 74l18-14 18 14z" fill="#4e485c"/><g class="lit" fill="#3a3548"><path d="M70 88h5v8h-5zM98 84h5v8h-5zM121 66h6v9h-6zM121 84h6v9h-6zM148 84h5v8h-5zM162 84h5v8h-5zM188 84h5v8h-5z"/></g><path d="M126 52V30" stroke="#3a3548" stroke-width="2"/><g class="flag"><path d="M127 30h22v14h-22z" fill="#2563a8"/><path d="M127 30l22 14M149 30l-22 14" stroke="#fff" stroke-width="2.600"/></g>`,
    near: () => `${each([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], r => each([['#7a6f80', 46, 74], ['#8f7f86', 40, 60], ['#6a6276', 50, 84], ['#857a90', 38, 66]], ([c, w, h], i) => { const x = r * 176 + [0, 46, 86, 136][i], y = 226; const hh = h * (x > 0 && x < 300 ? .62 : .95); return `<path d="M${x} ${y}v-${hh}l8-12h${w - 16}l8 12v${hh}z" fill="${c}"/><path d="M${x} ${y - hh}l8-12h${w - 16}l8 12z" fill="#3f3a4e"/><path d="M${x + 12} ${y - hh - 10}v-12h12v12z" fill="#4e485c"/><path class="lit" d="${each([0, 1, 2], k => `M${x + 8} ${y - hh + 8 + k * 17}h7v9h-7zM${x + w - 15} ${y - hh + 8 + k * 17}h7v9h-7z`)}" fill="#33304a"/>` + (i === 2 && r % 2 === 0 ? smoke(x + 18, y - hh - 24, '#e8e2f0') : ''); }))}<path d="${ridge(() => 226)}" fill="#4a4a63"/>` },
  ireland: { sky: '#c4e6ea', low: '#eef4d4', ground: '#3f9a4f', far: () => `<g fill="none" stroke-width="7" opacity=".85"><path d="M130 190a130 130 0 0 1 260 0" stroke="#e2574c"/><path d="M137 190a123 123 0 0 1 246 0" stroke="#f3a83a"/><path d="M144 190a116 116 0 0 1 232 0" stroke="#f7dc5a"/><path d="M151 190a109 109 0 0 1 218 0" stroke="#59b36a"/><path d="M158 190a102 102 0 0 1 204 0" stroke="#4c8fd0"/></g>${cloud(10, 60, .9)}<path d="${ridge(soft(134, 12, 130, .2))}" fill="#7cbf8a"/>`,
    mid: () => `<path d="${ridge(soft(156, 7, 110, 1.6))}" fill="#58ad5e"/><path d="M-200 160l90 40M-60 152l-60 60M80 152l40 50M230 162l-40 50M330 152l70 50M480 160l-50 40M620 150l60 60" stroke="#3c8a48" stroke-width="4" stroke-linecap="round"/><g transform="translate(66 164)"><path d="M-12 0l3-86H9l3 86z" fill="#a3a196"/><path d="M-12-86h24L0-110z" fill="#7a786e"/><path d="M-3-70h6v10h-6zM-3-30h6v12h-6z" fill="#4a493f"/></g>`,
    near: () => `<path d="${ridge(soft(190, 5, 100, 3))}" fill="#3f9a4f"/><g transform="translate(236 192)"><path d="M0 0v-30h96V0z" fill="#fdfcf5"/><path d="M-7-28Q0-54 14-56H82Q96-54 103-28 48-36-7-28z" fill="#d9b25a"/><path d="M42 0v-22h14V0z" fill="#c8322b"/><path d="M42-11h14" stroke="#7a1f1a" stroke-width="1.500"/><path class="lit" d="M14-22h14v11H14zM70-22h14v11H70z" fill="#2f5d73"/><path d="M74-56v-10h11v12z" fill="#e9e4d4"/></g>${smoke(316, 122)}${sheep(150, 196, 1.15)}${sheep(-90, 192, 1.1)}${sheep(520, 194, 1.2, -1)}` },
  america: { sky: '#fbc98c', low: '#fbe3b4', ground: '#5f9a5c', far: () => `<circle class="sun" cx="92" cy="96" r="34" fill="#fff0c4"/><path d="${ridge(soft(130, 9, 150, 1.4))}" fill="#c98a5c"/><path d="${ridge(soft(146, 6, 100, .3))}" fill="#7f9a62"/>`,
    mid: () => `<g transform="translate(196 170)"><path d="M0 0v-76l22-26h110l22 26V0z" fill="#33302f"/><path d="M-6-74l25-30h116l25 30z" fill="#8c8f94"/><path class="lit" d="${each([0, 1, 2, 3], r => each([0, 1, 2, 3, 4, 5, 6], c => `M${12 + c * 20} ${-64 + r * 16}h9v8h-9z`))}" fill="#d8b98a"/></g><g transform="translate(58 170)"><path d="M-16 0l6-62M16 0l-6-62M-14-20h28M-12-42h24M-14-20l26-22M14-20l-26-22" stroke="#5a5f66" stroke-width="3"/><path d="M-20-62h40v-30h-40z" fill="#c9d0d4"/><path d="M-23-92h46L0-108z" fill="#a4442f"/><text x="0" y="-72" text-anchor="middle" font-size="13" class="lt" fill="#a4442f">RYE</text></g>`,
    near: () => `<path d="${ridge(soft(186, 4, 140, 1))}" fill="#5f9a5c"/><path d="M-900 184H1300M-900 194H1300" stroke="#fffdf4" stroke-width="3.500"/><path d="${each(Array.from({ length: 62 }, (_, i) => i), i => `M${-890 + i * 36} 178v24`)}" stroke="#fffdf4" stroke-width="4"/><g transform="translate(132 190)"><g class="crit hop" data-crit="horse"><path d="M-26-26C-14-34 10-32 18-34L30-56l10 4 8 10-3 5-11-3-6 16C27-10 22-10 20 0h-6l-2-13H-14L-17 0h-6l-2-14C-30-20-30-24-26-26z" fill="#7a3f22"/><path d="M18-34L30-58l-7 2-9 20zM-27-26q-10 6-7 20l5 2q-2-12 5-18z" fill="#3a1f12"/></g></g>` },
  world: { sky: '#f7cdbd', low: '#fbe6c0', ground: '#2f7f94', far: () => `<circle class="sun" cx="90" cy="84" r="30" fill="#e2574c"/><path d="M160 152L238 62Q256 50 274 62L352 152z" fill="#7a86b8"/><path d="M212 92L238 62Q256 50 274 62L300 92 286 88 274 98 258 88 242 98 228 88z" fill="#fff"/><path d="${ridge(soft(146, 5, 90, 1))}" fill="#a7a3c4"/>`,
    mid: () => `<rect x="-900" y="150" width="2200" height="600" fill="#2f7f94"/>${waves(162, '#a5dada')}<g transform="translate(130 178)"><g class="crit bob" data-crit="ship"><path d="M-74-14H84L70 12h-128z" fill="#22303c"/><path d="M-70-4h150l-3 5H-68z" fill="#c93a2b"/><path d="M-50-14v-16h104v16zM-34-30v-11h70v11z" fill="#fdf8ea"/><path class="lit" d="M-42-25h6v6h-6zM-28-25h6v6h-6zM-14-25h6v6h-6zM0-25h6v6H0zM14-25h6v6h-6zM28-25h6v6h-6zM42-25h6v6h-6z" fill="#2f5d73"/><path d="M-24-41l3-27H-7l3 27zM8-41l3-27h14l3 27z" fill="#d8402f"/><path d="M-21.300-65l.600-5h14l.600 5zM10.700-65l.600-5h14l.600 5z" fill="#22303c"/><g transform="translate(-14 -76)">${smoke(0, 0)}</g></g></g>`,
    near: () => `<g transform="translate(330 92)"><g class="bob"><path d="M-26 0a26 27 0 1 1 52 0C26 14 8 24 7 32H-7C-8 24-26 14-26 0z" fill="#f3b63a"/><path d="M-9-25.500C-15-10-14 12-5 32H5C14 12 15-10 9-25.500a26 26 0 0 0-18 0z" fill="#2b3357"/><path d="M-6 36h12v9H-6z" fill="#7a4a24"/></g></g><path d="${ridge(soft(208, 3, 60))}" fill="#276d80"/>` },
};
// At dusk and at night the landscapes are drawn in darker colors. Not with a CSS filter: that made the browser keep every part of every landscape as a picture of its own, and tablets ran out of memory in the evening.
const EVENING = { dusk: [.8, .95], night: [.52, .85] };
function byNight(svg) {
  const e = EVENING[document.body.dataset.time]; if (!e) return svg;
  return svg.replace(/<[^>]*class="lit"[^>]*>|(fill|stroke)="#([0-9a-f]{6}|[0-9a-f]{3})"/g, (all, what, hex) => { if (!what) return all; const c = (hex.length === 3 ? [...hex].map(x => x + x).join('') : hex).match(/../g).map(x => parseInt(x, 16)), l = .213 * c[0] + .715 * c[1] + .072 * c[2]; return `${what}="#${c.map(v => Math.max(0, Math.min(255, Math.round((l + (v - l) * e[1]) * e[0]))).toString(16).padStart(2, 0)).join('')}"`; });
}
const sceneSVG = r => { if (CHAR) return photo(r); const s = SCENES[r]; return `<svg class="scene" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g class="stars" fill="#fff">${each(Array.from({ length: 40 }, (_, i) => i), i => `<circle cx="${-560 + i * 41 % 1520 + i * 17 % 23}" cy="${-50 + i * 37 % 130}" r="${.7 + i % 3 * .5}"/>`)}</g>${byNight(`<g class="far">${s.far()}</g><g class="mid">${s.mid()}</g><g class="near">${s.near()}</g>`)}</svg>`; };

/* ---------- the tartan: each region's stripe is as wide as its share of the shelf ---------- */
// just the lengthwise threads, strung on the loom
function warpOnly(sett) { const cv = document.createElement('canvas'); cv.width = sett.length * 2; cv.height = 1; const cx = cv.getContext('2d'); sett.forEach((c, i) => { cx.fillStyle = c; cx.fillRect(i * 2, 0, 1, 1); }); return cv.toDataURL(); }
let CHAR = false; // the second look, Peat and char: see char.js
function tartan(counts, thread = 3) {
  if (CHAR) return cloth(counts);
  const total = Object.values(counts).reduce((a, b) => a + b, 0), GROUND = '#17313b', half = [];
  const put = (c, n) => { for (let i = 0; i < n; i++) half.push(c); };
  put('#f3efe2', 2); put(GROUND, 8);
  for (const [r, n] of Object.entries(counts)) if (n) { put(REGIONS[r].yarn, Math.max(2, Math.round(n / total * 64))); put(GROUND, 4); }
  put(GROUND, 6);
  const sett = [...half, ...half.slice().reverse()]; while (sett.length % 4) sett.push(GROUND);
  const n = sett.length, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const cx = cv.getContext('2d'), im = cx.createImageData(n, n), rgb = sett.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const over = (x + y) % 4 < 2, c = over ? rgb[x] : rgb[y], k = (y * n + x) * 4, m = over ? 1 : .86; im.data[k] = c[0] * m; im.data[k + 1] = c[1] * m; im.data[k + 2] = c[2] * m; im.data[k + 3] = 255; }
  cx.putImageData(im, 0, 0);
  return { url: cv.toDataURL(), warp: warpOnly(sett), size: n * thread };
}
