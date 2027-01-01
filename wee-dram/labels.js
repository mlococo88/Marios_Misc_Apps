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
  'aberfeldy-12': [0.85, 0.97, 0.4],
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
  'lagavulin-distillers-edition': [0.86, 0.97, 0.27],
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
  'booker-s-boston-batch-2020-02': [1.05, 0.95, 0.17],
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
};

const labelKey = b => `${b.maker || ''} ${b.expr || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const realLabel = b => REAL_LABELS[labelKey(b)], realBox = b => REAL_BOXES[labelKey(b)];
const shot = (k, big, box, x, y, w, h) => `<image class="lab" data-k="${k}"${box ? ' data-box="1"' : ''} href="labels/${k}${box ? '-box' : ''}${big ? '' : '-s'}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"/>`;

// the label where it sits on the real bottle, made smaller if the drawn bottle has less room
function labelShot(b, L, big) {
  const p = realLabel(b); if (!p) return '';
  const s = SHAPES[L.shape], [y1, y2, hw] = s.label; let top = s.top; while (top < y1 && s.w(top) < hw * .96) top += 2; // the shoulder
  top -= 6; const foot = Math.max(9, p[2] == null ? 254 - (y1 + y2) / 2 - hw * p[1] * p[0] : 2 * hw * p[2]); let w = 2 * s.w(Math.max(top + 6, 254 - foot - hw * p[1] * p[0])) * p[1], h = w * p[0]; const k = Math.min(1, (254 - foot - top) / h); w *= k; h *= k;
  return `<g clip-path="url(#c-${L.shape})">${shot(labelKey(b), big, 0, 50 - w / 2, 254 - foot - h, w, h)}</g>`;
}
// printed in gold on the glass, as on the real one; the video only shows it half hidden, so this one is drawn
const printed = b => labelKey(b) !== '1792-full-proof' ? '' : `<g fill="none" stroke="#e3bb62" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="2.6" transform="translate(50 186) scale(.84) translate(-57 -186)" d="M25 169V196M33 169H47L38 196M67 177a7.500 8 0 1 0-15 0a7.500 8 0 1 0 15 0C67 187 62 196 57 203M73.500 175a7.200 6.500 0 0 1 14 1.500C87 183 78 190 73 196H88"/><path stroke-width=".7" d="M32 150H68M32 161.500H68M44 212q3-3.500 6-1t6-1"/></g><g fill="#e3bb62" text-anchor="middle" class="lt"><text x="50" y="158.300" font-size="6.500">Full Proof</text><text x="50" y="226" font-size="4">Kentucky straight</text><text x="50" y="231" font-size="4">bourbon whiskey</text></g>`;

function boxShot(b, big) {
  const p = realBox(b); if (!p) return '';
  const r = p[0] * 1.1, w = Math.max(54, Math.min(74, 228 / r)), h = Math.min(228, w * r), x = 50 - (w + (p[3] ? 0 : 10)) / 2, y = 254 - h, X = x + w, pic = shot(labelKey(b), big, 1, x, y, w, h);
  if (p[3]) return `<g class="box"><ellipse cx="50" cy="${(y + 1).toFixed(1)}" rx="${(w / 2).toFixed(1)}" ry="${(w * .055).toFixed(1)}" fill="#${p[2]}"/>${pic}${CHAR ? `<path d="M${x.toFixed(1)} ${(y + 1).toFixed(1)}h${w.toFixed(1)}V253H${x.toFixed(1)}z" fill="url(#k-body)" opacity=".5"/>` : ''}</g>`;
  const side = `M${X.toFixed(1)} ${y.toFixed(1)}l10-7v${h.toFixed(1)}l-10 7z`, lid = `M${x.toFixed(1)} ${y.toFixed(1)}l10-7h${w.toFixed(1)}l-10 7z`;
  return `<g class="box"><path d="${side}" fill="#${p[1]}"/><path d="${side}" fill="#0d1c24" opacity="${CHAR ? .55 : .36}"/><path d="${lid}" fill="#${p[2]}"/><path d="${lid}" fill="#fff" opacity="${CHAR ? .06 : .22}"/>${pic}${CHAR ? `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}V254H${x.toFixed(1)}z" fill="url(#k-box)"/><path d="M${(X - .3).toFixed(1)} ${y.toFixed(1)}V254" stroke="#fff" stroke-width=".6" opacity=".3"/>` : ''}</g>`;
}

// a picture that does not arrive: this bottle goes back to its drawn label
addEventListener('error', e => {
  const t = e.target; if (!t.matches?.('image.lab') || !t.isConnected) return; const k = t.dataset.k, box = t.dataset.box; (box ? REAL_BOXES : REAL_LABELS)[k] = null;
  const b = [...S.bottles, ...CATALOG].find(x => labelKey(x) === k); if (!b) return; if (box) t.closest('.box').outerHTML = boxArt(b); else t.parentNode.outerHTML = labelArt(b, lookOf(b));
}, true);
