// Wee Dram: the back room, where the games are. app.js calls VIEWS.play; kept are the best score of each game (S.best) and the tasting nights (S.nights).
'use strict';
const pickOne = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// one of each bottle: three of the same are one answer, and an open one stands for the others
const oneOfEach = list => [...new Map([...list].sort((a, b) => !!a.opened - !!b.opened).map(b => [nameOf(b), b])).values()];
const LIMIT = 10;
function keepBest(game, v, low) { const was = S.best[game]; if (was && (low ? v >= was : v <= was)) return false; S.best[game] = v; keep(); return !!was; } // true: an earlier best was beaten
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
const BEST = { mystery: v => `Best: ${plural(v, 'question')}`, blind: v => `Best: ${plural(v, 'question')}`, mind: v => `Stumped ${times(v)}`, price: v => `Best run: ${v}`, pairs: v => `Best: ${plural(v, 'turn')}`, school: v => `Best: ${v} of 10` };
const best = g => S.best[g] ? BEST[g](S.best[g]) : '';

/* ---------- drawings ---------- */
const bagSVG = () => { const [a, b, c, d] = CHAR ? ['#9a744a', '#7b5833', '#b48d60', '#3a2715'] : ['#cf9f63', '#ab7c43', '#e2bb85', '#5d3d1a']; return `<svg class="btl" viewBox="0 0 100 260" aria-hidden="true"><path d="M43 8h14v40H43z" fill="${d}"/><path d="M43 8h5v40h-5z" fill="#fff" opacity=".25"/><path d="M38 66L30 34l9 8 6-13 6 12 8-11 4 13 8-7-9 30z" fill="${b}"/><path d="M38 66L34 42l7 8 7-14 5 14 9-9-2 25z" fill="${c}"/><path d="M37 66h26c6 18 25 26 27 48l3 136-6-3-8 7-9-5-9 5-10-5-10 5-9-5-9 4-8-6-9 7 4-140c2-22 21-30 27-48z" fill="${a}"/><path d="M37 66c-4 16-24 27-27 48l-4 140 9-7 5 4 6-122c1-24 11-44 11-63zM74 96l-9 60 12 40-9 53 9 5 10-7 6 3-3-136c0-6-3-10-6-14z" fill="${b}" opacity=".6"/><path d="M40 84l6 44-9 40 8 48M58 82l-4 30" fill="none" stroke="${c}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 62h28v7H36z" fill="${CHAR ? '#8f2f22' : '#c93a2b'}"/><path d="M61 65c12 2 13 12 9 20M61 66c7 5 6 14 1 19" fill="none" stroke="${CHAR ? '#8f2f22' : '#c93a2b'}" stroke-width="3" stroke-linecap="round"/>${CHAR ? '<path d="M37 66h26c6 18 25 26 27 48l3 136-6-3-8 7-9-5-9 5-10-5-10 5-9-5-9 4-8-6-9 7 4-140c2-22 21-30 27-48z" fill="url(#k-body)" opacity=".6"/>' : ''}<path d="M24 142l51-4 3 58-52 4z" fill="#fbf6e9"/><text x="51" y="188" font-size="52" text-anchor="middle" class="lt" fill="#2a1a0c" transform="rotate(-4 51 168)">?</text></svg>`; };
const cowSVG = () => `<svg class="cow" viewBox="-3 -1 70 62" aria-hidden="true">${COO}</svg>`;
const onLedge = html => `<div class="table">${CHAR ? photo('highland') : ''}${html}</div>`;
const top_ = (h, sub = '', k) => `${back('#play')}<div class="pagehead"><h1>${h}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${k ? howTo(k) : ''}</div>`; // k: whose rules
const inBag = (html = bagSVG(), x = -42) => `<div class="bag" style="left:calc(50% + ${x}px)">${html}</div>`; // in the middle of the ledge, or x px from it
const mini = b => bottleSVG({ ...b, boxed: false });
const shake = (el, yes) => { if (el && !calm.matches) el.animate(yes ? [{ transform: 'none' }, { transform: 'translateY(9px) rotate(1deg)' }, { transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }); };
const cheer = () => { play('harp'); navigator.vibrate?.([20, 40, 20]); };

/* ---------- the tasting note: only what the record knows, put into words ---------- */
const LOOKS_LIKE = ['Pale as straw.', 'Light gold.', 'Gold.', 'Amber.', 'Copper.', 'Dark as an old table.'];
const SMELLS = ['Not a trace of smoke on the nose.', 'A wisp of smoke, if you go looking for it.', 'A little smoke, well behaved.', 'Smoke, and not shy about it.', 'Thick smoke. Somebody has been at the bonfire.', 'Smoke you could stand a spoon in.'];
const TASTES = ['Thin and clean.', 'Light and brisk on the tongue.', 'Easygoing, neither thin nor heavy.', 'Rounded, with some weight to it.', 'Rich, and it stays a while.', 'Enormous. Nearly a pudding.'];
function lastClue(b) { const d = distOf(b), own = plainText(`${b.maker} ${b.dist || ''}`).split(' ').filter(w => w.length > 3); if (d?.fact && !own.some(w => plainText(d.fact).includes(w))) return `About where it is made: ${d.fact}`; return b.age ? `The label says ${b.age} years.` : b.abv ? `Bottled at ${b.abv}%.` : `${REGIONS[b.region].line}.`; }
const NOTES = { // after how many questions each part of the note comes
  mystery: b => [[0, TASTES[b.rich] + (b.tags.length ? ` You once wrote down ${b.tags.slice(0, 3).join(', ').toLowerCase()}.` : '')], [4, `${LOOKS_LIKE[b.color]} ${SMELLS[b.smoke]}`], [7, lastClue(b)]],
  blind: b => [[0, 'Your note is in the glass. Look at it, nose it, take a sip, then ask.'], [5, lastClue(b)]],
};

/* ---------- guess the bottle ('mystery' in the code and in what is stored), and the same game with a real pour ---------- */
const round = { mystery: null, blind: null };
function deal(kind) { const pool = oneOfEach(shelf().filter(b => kind === 'mystery' || b.opened)).sort(byName); round[kind] = { secret: pickOne(pool), pool, total: pool.length, log: [], asked: [], find: '', tab: 'where', step: kind === 'blind' ? 'hand' : 'play', over: '' }; }
function mystery(kind) {
  const enough = oneOfEach(shelf().filter(b => kind === 'mystery' || b.opened)).length; if (enough < 4) return tooFew(kind === 'blind' ? 'Blind tasting' : 'Guess the bottle', kind === 'blind' ? 'This needs four bottles that are awake.' : 'This needs four different bottles on the shelf.');
  const G = round[kind]; if (!G || !G.pool.every(b => get(b.id)) || !get(G.secret.id)) deal(kind); const g = round[kind];
  if (g.step !== 'play') return blindSetup(g);
  const Q = questions(), used = () => g.log.filter(l => !l.free).length, again = () => { deal(kind); mystery(kind); scrollTo(0, 0); $('h1', view).focus({ preventScroll: true }); };
  view.innerHTML = `<div class="picker game guess">${top_(kind === 'blind' ? 'Blind tasting' : 'Guess the bottle', '', kind)}
    ${onLedge(`<div class="bag">${bagSVG()}</div><div class="paper"></div>`)}
    <div class="heard"><p role="status"></p><button class="jump"><i class="pips" aria-hidden="true"></i><span></span></button></div>
    <section class="asking"></section><section class="left"></section></div>`;
  const bag = $('.bag'), said = $('.heard p'), asking = $('.asking'), left = $('.left'), jump = $('.jump');
  jump.onclick = () => { const at = innerWidth < 1000 && left.getBoundingClientRect().top < innerHeight * .5 ? asking : left; scrollTo({ top: Math.max(0, at.getBoundingClientRect().top + scrollY - 66), behavior: calm.matches ? 'auto' : 'smooth' }); }; // to the bottles, and back to the questions
  const row = q => `<button data-q="${q.i}">${q.q}</button>`;
  const listed = open => { // the questions of one subject: those that belong together share their first words
    const l = open.filter(q => q.g === g.tab), groups = [...new Set(l.map(q => q.stem || q))];
    return groups.map(s => s.q ? row(s) : `<div class="stem" role="group" aria-label="${esc(s.replace('…', 'blank'))}"><p>${s}</p>${l.filter(q => q.stem === s).map(q => `<button data-q="${q.i}" aria-label="${esc(q.q)}">${esc(q.opt)}</button>`).join('')}</div>`).join('');
  };
  const fill = open => { const box = $('.qs', asking), { hits, near } = findQuestions(open, g.find), typed = !!wordsOf(g.find).length; $('.tabs', asking).hidden = typed;
    $('.found', asking).textContent = !typed ? '' : !hits.length ? 'No question about that. Try another word, or clear the box and pick a subject.' : near ? 'Nothing exactly like that. These come closest:' : `${plural(hits.length, 'question')} about that.`;
    box.innerHTML = typed ? hits.slice(0, 30).map(row).join('') : listed(open); $$('[data-q]', box).forEach(x => x.onclick = () => put(Q[x.dataset.q])); };
  const paper = () => { const shown = NOTES[kind](g.secret).filter(([n]) => n <= used() || g.over), next = NOTES[kind](g.secret).find(([n]) => n > used()); $('.paper').innerHTML = shown.map(([, t]) => `<p>${esc(t)}</p>`).join('') + (next && !g.over ? `<p class="more">More after ${plural(next[0] - used(), 'more question').replace('1 more', 'one more')}.</p>` : ''); };
  const paint = text => {
    const n = used(), last = n >= LIMIT; paper();
    said.innerHTML = text || (n || g.over ? '' : `It could be any of ${g.pool.length} bottles. You have ten questions.`); $('.pips').innerHTML = Array.from({ length: LIMIT }, (_, i) => `<b class="${i < n ? 'gone' : ''}"></b>`).join('');
    $('span', jump).textContent = `${g.pool.length} left`; jump.setAttribute('aria-label', `${plural(Math.max(0, LIMIT - n), 'question')} left, ${plural(g.pool.length, 'bottle')} in the running. Go there.`); jump.hidden = !!g.over;
    if (g.over) return ending();
    const open = Q.filter(q => !g.asked.includes(q.q) && g.pool.some(b => q.f(b) !== q.f(g.pool[0]))), many = k => open.filter(q => q.g === k).length; if (!open.some(q => q.g === g.tab)) g.tab = open[0]?.g || g.tab;
    asking.innerHTML = last ? `<h2>Out of questions</h2><p>One guess left. Tap the bottle you think it is.</p>` : !open.length ? `<h2>${g.pool.length === 1 ? 'Only one is left' : 'No question splits these'}</h2><p>${g.pool.length === 1 ? 'Tap it to lift the bag.' : 'Tap the one you think it is.'}</p>`
      : `<h2>Ask about it</h2><p>${plural(open.length, 'question')} can still tell them apart. Pick a subject, or look for a word.</p><input type="search" id="ask" aria-label="Look for a question" placeholder="sherry, label, 18 years" autocomplete="off" enterkeyhint="search" value="${esc(g.find)}"><p class="found" role="status"></p>
        <fieldset class="wx tabs" aria-label="Subject">${Object.entries(GROUPS).map(([k, t]) => `<label><input type="radio" name="tab" value="${k}"${k === g.tab ? ' checked' : ''}${many(k) ? '' : ' disabled'}><span>${t}<small>${many(k) || 'none'}</small></span></label>`).join('')}</fieldset><div class="qs"></div>`;
    if ($('#ask')) { fill(open); $('#ask').oninput = e => { g.find = e.target.value; fill(open); }; $('#ask').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; }
    left.innerHTML = `<h2>${g.pool.length === 1 ? 'It must be this one' : `Still ${g.pool.length} in the running`}</h2><p>${g.pool.length === 1 ? '' : 'Tap one to guess. A wrong guess costs a question.'}</p><div class="lot">${g.pool.map(b => `<button data-g="${b.id}" aria-label="Guess ${esc(nameOf(b))}">${mini(b)}<span>${esc(nameOf(b))}</span></button>`).join('')}</div>${n ? `<details><summary>What you know so far</summary><ol class="log">${g.log.map(l => `<li>${esc(l.q)}<b>${l.a}</b></li>`).join('')}</ol></details>` : ''}`;
    $$('[name=tab]').forEach(x => x.onchange = () => { g.tab = x.value; fill(open); });
    $$('[data-g]').forEach(x => x.onclick = () => guess(get(x.dataset.g)));
  };
  let busy = false;
  const drop = (gone, then) => { const els = $$('.lot button').filter(x => gone.has(x.dataset.g)); if (calm.matches || !els.length || !els[0].animate) return then(); busy = true; const on = els.filter(x => x.getBoundingClientRect().top < innerHeight).slice(0, 40); els.forEach(x => on.includes(x) || (x.style.opacity = 0)); on.forEach((x, i) => x.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(60px) rotate(${i % 2 ? 24 : -24}deg)`, opacity: 0 }], { duration: 300, delay: i % 8 * 18, easing: 'ease-in', fill: 'both' })); setTimeout(() => { busy = false; if (left.isConnected) then(); }, 450); };
  const put = q => { if (busy) return; const a = q.f(g.secret); g.asked.push(q.q); g.find = ''; if (a == null) { g.log.push({ q: q.q, a: 'Not known', free: true }); play('tick'); paint(`${q.q} <b>The record does not say.</b> That one is free.`); return; }
    const gone = new Set(g.pool.filter(b => q.f(b) !== a).map(b => b.id)); g.pool = g.pool.filter(b => !gone.has(b.id)); g.log.push({ q: q.q, a: a ? 'Yes' : 'No' }); play(a ? 'clink' : 'tick'); shake(bag, a);
    const text = `${q.q} <b>${a ? 'Yes.' : 'No.'}</b> That rules out ${gone.size}.`; said.innerHTML = text; drop(gone, () => { paint(text); $('.tabs input:checked, .lot button')?.focus({ preventScroll: true }); }); };
  const guess = b => { if (busy) return; const spare = used() < LIMIT, sure = () => { $('#dlg').close(); if (nameOf(b) === nameOf(g.secret)) { g.over = 'won'; g.used = used() + (g.pool.length > 1 || !g.log.length ? 1 : 0); g.better = keepBest(kind, g.used, true); return paint(g.pool.length > 1 ? '<b>Yes!</b>' : '<b>That was it.</b>'); }
      shake(bag, false); play('tick'); if (!spare) { g.over = 'lost'; return paint('<b>No.</b> That was the last guess.'); }
      g.log.push({ q: `Is it ${nameOf(b)}?`, a: 'No' }); g.pool = g.pool.filter(x => x !== b); const text = `<b>No.</b> It is not ${esc(nameOf(b))}.`; said.innerHTML = text; drop(new Set([b.id]), () => paint(text)); };
    if (g.pool.length === 1) return sure();
    ask(`<div class="sure">${mini(b)}<div><h2>Is it ${esc(nameOf(b))}?</h2><p>${spare ? 'If it is not, that costs a question.' : 'This is your last guess.'}</p><div class="row-btns"><button class="go" id="yes">Lift the bag</button><button class="plain" data-x>Not yet</button></div></div></div>`, d => $('#yes', d).onclick = sure); };
  const ending = () => {
    const b = g.secret, won = g.over === 'won', still = g.shown; g.shown = true; left.innerHTML = '';
    asking.innerHTML = `<h2>${esc(nameOf(b))}</h2><p>${won ? `You had it in ${plural(g.used, 'question')}.${g.better ? ' That is your best yet.' : ''}` : 'It got away this time.'}</p><div class="row-btns"><button class="go" id="again">${kind === 'blind' ? 'Pour another' : 'Play again'}</button><a class="alt" href="#b/${b.id}">See the bottle</a></div>${kind === 'mystery' ? '<p class="swap"><a href="#play/mind">Swap places: you think of one, the cow guesses</a></p>' : ''}`;
    $('#again').onclick = again; bag.insertAdjacentHTML('afterbegin', `<div class="was">${mini(b)}</div>`); const cover = bag.lastElementChild, bare = () => { cover.remove(); bag.firstElementChild.className = ''; }; if (still) return bare();
    if (won) cheer(); else play('coo'); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); if (calm.matches) return bare(); cover.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px) scaleY(.96)', offset: .2 }, { transform: 'translateY(-300px) rotate(9deg)', opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.then(bare, () => {}); };
  paint();
}
function blindSetup(g) {
  const b = g.secret, to = s => { g.step = s; mystery('blind'); scrollTo(0, 0); $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); };
  const [h, sub, stage, buttons] = { hand: ['Blind tasting', 'A real one. You need a glass and somebody else to do the pouring.', inBag(), '<p>Hand them the phone and look the other way. They will be told which bottle to pour.</p><button class="go" id="a">I am the one pouring</button><p><a href="#play/mystery">Nobody about? Play it without the glass</a></p>'],
    peek: ['Pour this one', 'Keep it out of sight, and put the bottle back where it was.', inBag(mini(b)), `<h2>${esc(nameOf(b))}</h2><p>${REGIONS[b.region].name}${b.age ? `, ${b.age} years` : ''}${b.abv ? `, ${b.abv}%` : ''}. A small one will do.</p><button class="go" id="a">Poured. Hide it again</button><button class="alt" id="b">Cannot find it, pick another</button>`],
    back: ['Hand it back', 'The name is hidden now. Pass over the glass and the phone together.', inBag(), '<button class="go" id="a">I have the glass</button>'] }[g.step];
  view.innerHTML = `<div class="picker game">${top_(h, sub, g.step === 'hand' && 'blind')}${onLedge(stage)}<div class="steps">${buttons}</div></div>`;
  $('#a').onclick = () => to({ hand: 'peek', peek: 'back', back: 'play' }[g.step]); if ($('#b')) $('#b').onclick = () => { g.secret = pickOne(g.pool.filter(x => x !== b)); to('peek'); };
}

/* ---------- mind reader: the cow asks, you answer ---------- */
let mind = null;
function mindReader() {
  const lot = oneOfEach(shelf()); if (lot.length < 4) return tooFew('Mind reader', 'This needs four different bottles on the shelf.');
  const Q = questions().filter(q => q.ease); mind ??= { w: new Map(lot.map(b => [b.id, 1])), asked: [], n: 0, step: 'think' }; const m = mind;
  const odds = () => { const l = lot.map(b => ({ b, p: m.w.get(b.id) || 0 })), t = l.reduce((s, x) => s + x.p, 0) || 1; return l.map(x => ({ b: x.b, p: x.p / t })).sort((x, y) => y.p - x.p); };
  const nextQ = () => { const o = odds(); let top = -1, pick = null; for (const q of Q) if (!m.asked.includes(q.q)) { let y = 0, k = 0; for (const { b, p } of o) { const a = q.f(b); if (a == null) k += p; else if (a) y += p; } const s = (1 - k) * q.ease * (1 - Math.abs(2 * y / Math.max(1e-9, 1 - k) - 1)) * (m.n ? 1 : .7 + Math.random() * .3); if (s > top) { top = s; pick = q; } } return top > .02 ? pick : null; };
  const move = () => { const o = odds(); m.now = null; if (!o[0].p) { m.step = 'lost'; } else if (o[0].p > .8 || m.n >= LIMIT || !(m.now = nextQ())) { m.step = 'guess'; m.is = o[0].b; } else m.step = 'ask'; };
  const reply = a => { const q = m.now; m.asked.push(q.q); m.n++; if (a != null) for (const b of lot) { const f = q.f(b); if (f != null && f !== a) m.w.set(b.id, (m.w.get(b.id) || 0) * .06); } move(); show(true); };
  const verdict = yes => { if (yes) { m.step = 'won'; cheer(); } else { m.w.set(m.is.id, 0); m.n++; if (m.n > LIMIT) m.step = 'lost'; else move(); } if (m.step === 'lost') { S.best.mind = (S.best.mind || 0) + 1; keep(); play('coo'); } show(true); };
  const show = moved => {
    const say = { think: 'Think of a bottle on your shelf. Do not say which. I will ask up to ten questions.', ask: m.now?.q, guess: m.is ? `Is it ${esc(nameOf(m.is))}?` : '', won: 'I knew it. Moo.', lost: 'You have beaten me. I shall go and eat some grass.' }[m.step];
    const btn = { think: '<button class="go" data-do="go">I have one in mind</button>', ask: '<button class="go" data-a="1">Yes</button><button class="go" data-a="0">No</button><button class="alt" data-a="">Not sure</button>', guess: '<button class="go" data-v="1">Yes, that is it</button><button class="alt" data-v="">No</button>' }[m.step] || '<button class="go" data-do="new">Play again</button>';
    if (!moved) view.innerHTML = `<div class="picker game">${top_('Mind reader', '', 'mind')}${onLedge(`<div class="cud">${cowSVG()}</div><div class="bubble" role="status"></div>`)}<div class="steps"></div></div>`;
    $('.bubble').innerHTML = `<p>${say}</p>`; $('.cud .btl')?.remove(); if ((m.step === 'guess' || m.step === 'won') && m.is) $('.cud').insertAdjacentHTML('beforeend', mini(m.is));
    $('.steps').innerHTML = `<div class="answers">${btn}</div><p>${m.step === 'ask' ? `Question ${m.n + 1} of ten.` : m.step === 'guess' ? `A guess, after ${plural(m.n, 'question')}.` : m.step === 'lost' ? `That is ${times(S.best.mind)} you have stumped the cow.` : m.step === 'won' ? `It took ${plural(m.n, 'question')}.` : ''}</p>${['think', 'won', 'lost'].includes(m.step) ? '<p class="swap"><a href="#play/mystery">Swap places: the app hides one, you guess</a></p>' : ''}`;
    if (moved) { shake($('.cow'), m.step !== 'lost'); if (m.step !== 'won' && m.step !== 'lost') play('tick'); $('.answers button').focus({ preventScroll: true }); }
    $$('[data-a]').forEach(x => x.onclick = () => reply(x.dataset.a === '' ? null : x.dataset.a === '1')); $$('[data-v]').forEach(x => x.onclick = () => verdict(!!x.dataset.v));
    const d = $('[data-do]'); if (d) d.onclick = () => { if (d.dataset.do === 'new') { mind = null; return mindReader(); } move(); show(true); };
  };
  show();
}

/* ---------- dearer or cheaper ---------- */
let run = null;
function dearer() {
  const lot = oneOfEach(shelf()).filter(b => worth(b)); if (new Set(lot.map(worth)).size < 4) return tooFew('Dearer or cheaper', 'This needs four bottles with different prices. Prices are in the Ledger.');
  const fair = (a, b) => a !== b && Math.abs(worth(a) - worth(b)) >= Math.max(3, worth(a) * .08), next = () => { let l = lot.filter(b => fair(run.a, b) && !run.seen.includes(nameOf(b))); if (!l.length) { run.seen = []; l = lot.filter(b => fair(run.a, b)); } run.b = pickOne(l.length ? l : lot.filter(b => worth(b) !== worth(run.a))); run.seen = [...run.seen, nameOf(run.b)].slice(-12); };
  const start = () => { run = { a: pickOne(lot), n: 0, seen: [], over: false }; run.seen.push(nameOf(run.a)); next(); }; if (!run || run.busy) start();
  const side = (b, hide) => `<div class="side">${mini(b)}<div class="cost${hide ? ' hide' : ''}">${hide ? '?' : about(b)}</div><h2>${esc(nameOf(b))}</h2></div>`;
  const show = () => {
    view.innerHTML = `<div class="picker game">${top_('Dearer or cheaper', '', 'price')}<div class="duel">${side(run.a)}${side(run.b, !run.over)}</div><div class="steps"><p class="verd" role="status">${run.over ? '' : `Is the one on the right dearer or cheaper?`}</p><div class="answers"></div><p class="tallied">${run.n ? `${run.n} right in a row.` : 'Goes by the prices in your ledger.'}${best('price') ? ` ${best('price')}.` : ''}</p></div></div>`;
    const v = $('.verd'), a = $('.answers');
    if (run.over) { v.innerHTML = `<b>No.</b> It is ${about(run.b)}. ${run.n ? `You had ${run.n} in a row${run.better ? ', your best yet' : ''}.` : ''}`; a.innerHTML = '<button class="go" id="again">Play again</button>'; $('#again').onclick = () => { start(); show(); $('.answers button').focus({ preventScroll: true }); }; return; }
    a.innerHTML = '<button class="go" data-up="1">Dearer</button><button class="go" data-up="">Cheaper</button>';
    $$('[data-up]').forEach(x => x.onclick = () => { if (run.busy) return; const right = (worth(run.b) > worth(run.a)) === !!x.dataset.up, c = $('.cost.hide'); c.textContent = about(run.b); c.classList.remove('hide');
      if (!right) { play('coo'); run.over = true; run.better = run.n > 0 && keepBest('price', run.n); show(); $('#again').focus({ preventScroll: true }); return; }
      run.n++; run.busy = true; play('clink'); v.innerHTML = `<b>Yes.</b> It is ${about(run.b)}.`; const here_ = view.firstElementChild;
      setTimeout(() => { if (!here_.isConnected) { run.busy = false; return; } run.a = run.b; next(); run.busy = false; show(); if (!calm.matches) $$('.side').forEach((s, i) => s.animate([{ transform: `translateX(${i ? 60 : 100}%)`, opacity: i ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' })); $(`[data-up="${x.dataset.up}"]`).focus({ preventScroll: true }); }, 1300); });
  };
  show();
}

/* ---------- pairs ---------- */
let table = null;
function pairs() {
  const lot = [...new Map(shuffle(oneOfEach(shelf())).map(b => [b.maker, b])).values()]; if (lot.length < 8) return tooFew('Pairs', 'This needs bottles from eight different makers.');
  if (!table) table = { cards: shuffle(lot.slice(0, 8).flatMap(b => [b, b])).map(b => ({ b, up: false, done: false })), turns: 0 }; const t = table, cl = tartan(counts());
  view.innerHTML = `<div class="picker game">${top_('Pairs', '', 'pairs')}<div class="cards" style="--wool:url(${cl.url});--woolsize:${Math.round(cl.size / (CHAR ? 4 : 2.6))}px">${t.cards.map((c, i) => `<button class="card" data-i="${i}"><span class="in"><span class="bk"></span><span class="fc">${mini(c.b)}</span></span></button>`).join('')}</div><div class="steps"><p class="verd" role="status"></p></div></div>`;
  const els = $$('.card'), v = $('.verd'), face = i => { const c = t.cards[i], e = els[i]; e.classList.toggle('up', c.up || c.done); e.classList.toggle('done', c.done); e.setAttribute('aria-label', `Card ${i + 1}, ${c.up || c.done ? nameOf(c.b) : 'face down'}`); };
  const status = s => { v.innerHTML = s || (t.turns ? `${plural(t.turns, 'turn')} so far.` : best('pairs') || 'Turn over two at a time.'); };
  const finish = () => { v.innerHTML = `<b>All found in ${plural(t.turns, 'turn')}.</b>${t.better ? ' That is your best yet.' : ''} <button class="go" id="again">Play again</button>`; $('#again').onclick = () => { table = null; pairs(); scrollTo(0, 0); }; };
  t.cards.forEach((c, i) => { if (c.up && !c.done) c.up = false; face(i); }); let up = [], wait = 0; if (t.cards.every(c => c.done)) finish(); else status();
  const hide = () => { clearTimeout(wait); wait = 0; for (const i of up) { t.cards[i].up = false; face(i); } up = []; };
  els.forEach((e, i) => e.onclick = () => { const c = t.cards[i]; if (c.done || (c.up && !wait)) return; if (wait) hide(); c.up = true; face(i); up.push(i); play('tick'); if (up.length < 2) return status(`<b>${esc(nameOf(c.b))}.</b> Where is the other?`);
    t.turns++; const [p, q] = up.map(k => t.cards[k]); if (p.b !== q.b) { status(); wait = setTimeout(() => e.isConnected && hide(), 1100); return; }
    p.done = q.done = true; up.forEach(face); up = []; play('clink'); if (!t.cards.every(x => x.done)) return status(`<b>${esc(nameOf(c.b))}.</b> ${plural(t.turns, 'turn')} so far.`); t.better = keepBest('pairs', t.turns, true); cheer(); finish(); $('#again').focus(); });
}

/* ---------- whisky school ---------- */
let exam = null;
function paperOfTen() {
  const own = oneOfEach(shelf()), mine = new Set(own.map(b => b.dist)), D = DISTILLERIES, scots = D.filter(d => AREAS[d.region] || d.region === 'highland'), near = l => { const m = l.filter(d => mine.has(d.name)); return pickOne(m.length > 3 && Math.random() < .65 ? m : l); }; // more often about what he owns
  const four = (right, l, ok = () => true) => shuffle([right, ...shuffle(l.filter(x => x !== right && ok(x))).slice(0, 3)]), dn = d => d.name;
  const make = {
    region() { const d = near(scots), R = Object.keys(REGIONS).filter(r => AREAS[r] || r === 'highland'); return { q: `Where is ${d.name} made?`, o: four(d.region, R).map(r => [REGIONS[r].name, r === d.region]), why: `${d.name} is ${{ islay: 'on Islay', speyside: 'in Speyside', highland: 'in the Highlands', island: 'on one of the other islands', campbeltown: 'in Campbeltown', lowland: 'in the Lowlands' }[d.region]}.` }; },
    say() { const l = D.filter(d => d.say), d = near(l), al = l.filter(x => x.name[0] === d.name[0]), o = four(d, al.length > 3 ? al : l); return { q: `Which one is said “${d.say}”?`, o: o.map(x => [dn(x), x === d]), why: `That is ${d.name}.` }; },
    fact() { const l = D.filter(d => d.fact && !plainText(d.name).split(' ').some(w => w.length > 3 && plainText(d.fact).includes(w))), d = near(l); return { q: `Which distillery is this? “${d.fact}”`, o: four(d, D, x => x.region !== 'america' || d.region === 'america').map(x => [dn(x), x === d]), why: `That is ${d.name}.` }; },
    old() { const l = shuffle(D).filter((d, i, a) => a.findIndex(x => x.year === d.year) === i).slice(0, 4), d = l.reduce((a, b) => a.year < b.year ? a : b); return { q: 'Which of these was founded first?', o: l.map(x => [dn(x), x === d]), why: `${d.name}, in ${d.year}. ${l.filter(x => x !== d).map(x => `${x.name} ${x.year}`).join(', ')}.` }; },
    north() { const l = shuffle(scots).reduce((a, d) => a.length < 4 && a.every(x => Math.abs(x.lat - d.lat) > .15) ? [...a, d] : a, []), d = l.reduce((a, b) => a.lat > b.lat ? a : b); return { q: 'Which of these is furthest north?', o: l.map(x => [dn(x), x === d]), why: `${d.name}. The map will show you.` }; },
    smoke() { const d = pickOne(own.filter(b => b.smoke >= 3)), rest = d && own.filter(b => b.smoke <= d.smoke - 2 && b.maker !== d.maker); return rest?.length > 2 && { q: 'Which of your bottles is the smokiest?', o: four(d, rest).map(b => [nameOf(b), b === d]), why: `${nameOf(d)}, by some way.` }; },
    strong() { const d = pickOne(own.filter(b => b.abv >= 46)), rest = d && own.filter(b => b.abv && b.abv <= d.abv - 2); return rest?.length > 2 && { q: 'Which of your bottles is the strongest?', o: four(d, rest).map(b => [nameOf(b), b === d]), why: `${nameOf(d)}, at ${d.abv}%.` }; },
    asleep() { const names = new Set(shelf().filter(b => b.opened).map(nameOf)), d = pickOne(own.filter(b => !names.has(nameOf(b)))), rest = own.filter(b => names.has(nameOf(b))); return d && rest.length > 2 && { q: 'Which of your bottles is still sleeping?', o: four(d, rest).map(b => [nameOf(b), b === d]), why: `${nameOf(d)} has never been opened.` }; },
  };
  const out = [], seen = new Set(), kinds = Object.keys(make); for (let i = 0; out.length < 10 && i < 200; i++) { if (i % kinds.length === 0) kinds.sort(() => Math.random() - .5); const q = make[kinds[i % kinds.length]](); if (q && q.o.length === 4 && !seen.has(q.why)) { seen.add(q.why); out.push(q); } } return out;
}
function school() {
  exam ??= { list: paperOfTen(), i: 0, right: 0, pick: -1 }; const e = exam;
  const show = moved => {
    const q = e.list[e.i], answered = e.pick >= 0, ok = answered && q.o[e.pick][1];
    if (!q) { view.innerHTML = `<div class="picker game">${top_('Whisky school', '', 'school')}${onLedge(`<div class="cud">${cowSVG()}</div><div class="bubble"><p>${e.right === 10 ? 'Full marks. You may teach the class.' : e.right > 7 ? 'Very good. Go to the front of the class.' : e.right > 4 ? 'Not bad. More field work needed.' : 'See me after class. Bring a bottle.'}</p></div>`)}<div class="steps"><h2>${e.right} of 10</h2>${e.better ? '<p>That is your best yet.</p>' : ''}<button class="go" id="again">Ten more</button></div></div>`; $('#again').onclick = () => { exam = null; school(); scrollTo(0, 0); }; if (moved) { $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); } return; }
    view.innerHTML = `<div class="picker game">${top_('Whisky school', '', 'school')}<div class="steps test"><p>Question ${e.i + 1} of 10${e.i ? `, ${e.right} right so far` : ''}</p><h2 tabindex="-1">${esc(q.q)}</h2><div class="qs">${q.o.map(([t, r], i) => `<button data-o="${i}"${answered ? ` disabled class="${r ? 'yes' : i === e.pick ? 'no' : ''}"` : ''}>${esc(t)}${answered && (r || i === e.pick) ? `<b>${r ? 'Right' : 'No'}</b>` : ''}</button>`).join('')}</div><div class="why" role="status">${answered ? `<p><b>${ok ? 'Yes.' : 'No.'}</b> ${esc(q.why)}</p><button class="go" id="next">${e.i === 9 ? 'See the marks' : 'Next question'}</button>` : ''}</div></div></div>`;
    $$('[data-o]').forEach(x => x.onclick = () => { e.pick = +x.dataset.o; const r = q.o[e.pick][1]; if (r) e.right++; play(r ? 'clink' : 'coo'); show(); $('#next').focus({ preventScroll: true }); $('#next').scrollIntoView({ block: 'nearest' }); });
    if (answered) $('#next').onclick = () => { e.i++; e.pick = -1; if (e.i === 10) { e.better = e.right > 0 && keepBest('school', e.right); if (e.right > 7) cheer(); } show(true); scrollTo(0, 0); }; else if (moved) $('.test h2').focus({ preventScroll: true });
  };
  show();
}

/* ---------- tasting night: a few bottles, everybody scores ----------
   { id, at, blind, step: pour | taste | over, lot [{id, name}], who [names], marks {'glass-person': 0 to 10}, t = last change, gone } */
const cleanNight = n => ({ id: str(n.id, 40).replace(/[^\w-]/g, '') || uid(), at: num(n.at, 0, 9e15, 0), blind: !!n.blind, step: ['pour', 'taste', 'over'].includes(n.step) ? n.step : 'taste', lot: (Array.isArray(n.lot) ? n.lot : []).slice(0, 6).map(x => ({ id: str(x?.id, 40), name: str(x?.name, 140) })), who: (Array.isArray(n.who) ? n.who : []).slice(0, 8).map(x => str(x, 24)), marks: Object.fromEntries(Object.entries(n.marks || {}).filter(([k, v]) => /^\d-\d$/.test(k) && isFinite(v)).map(([k, v]) => [k, num(v, 0, 10, 0)])), t: num(n.t, 0, 9e15, 0), gone: !!n.gone });
const nights = () => S.nights.filter(n => !n.gone).sort((a, b) => b.at - a.at), touchNight = n => { n.t = Math.max(Date.now(), n.t + 1 || 0); if (!S.nights.includes(n)) S.nights.push(n); keep(); };
const glassOf = i => `Glass ${'ABCDEF'[i]}`, mark = v => Number.isInteger(v) ? String(v) : v.toFixed(1);
function standing(n) { // best first; a glass nobody scored comes last
  return n.lot.map((x, i) => { const l = n.who.map((w, j) => n.marks[`${i}-${j}`]).filter(v => v != null); return { ...x, i, n: l.length, avg: l.length ? l.reduce((a, b) => a + b, 0) / l.length : null }; }).sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1));
}
const winners = n => { const s = standing(n); return s.filter(x => x.avg != null && x.avg === s[0].avg); };
const pictured = x => { const b = get(x.id); return b ? mini(b) : bagSVG(); };
const toScore = n => { const k = n.lot.filter((_, i) => !n.who.some((w, j) => n.marks[`${i}-${j}`] != null)).length; return k ? `${k === 1 ? 'One glass' : `${k} glasses`} without a score so far.` : 'Every glass has a score.'; };
let nightAt = 0; // which glass is being scored
function night(id) {
  const n = id && nights().find(x => x.id === id); if (!n) return setTable(); if (n.step === 'over') return verdictOf(n); if (n.step === 'pour') return pourSheet(n);
  const g = nightAt = Math.min(nightAt, n.lot.length - 1), x = n.lot[g], called = n.blind ? glassOf(g) : esc(x.name);
  view.innerHTML = `<div class="picker game">${top_('Tasting night', '', 'night')}${onLedge(inBag(n.blind ? bagSVG() : pictured(x)))}
    <form class="asking"><fieldset class="wx tabs"><legend>Which glass?</legend>${n.lot.map((y, i) => `<label><input type="radio" name="g" value="${i}"${i === g ? ' checked' : ''}><span>${n.blind ? glassOf(i) : esc(get(y.id)?.maker || y.name)}</span></label>`).join('')}</fieldset>
    <h2 id="gl8">${called}</h2><p>Out of ten. Move the slider to give a score.</p><ul class="marks">${n.who.map((w, j) => { const v = n.marks[`${g}-${j}`]; return `<li><label for="k${j}">${esc(w)}</label><output for="k${j}">${v == null ? 'Not yet' : mark(v)}</output><input type="range" id="k${j}" min="0" max="10" step="0.5" value="${v ?? 5}" data-j="${j}"${v == null ? ' class="unset"' : ''}></li>`; }).join('')}</ul>
    <div class="row-btns">${g < n.lot.length - 1 ? '<button class="go" id="nextg">Next glass</button>' : ''}<button type="button" class="${g < n.lot.length - 1 ? 'alt' : 'go'}" id="tell">Who won?</button><button type="button" class="plain" id="mus">${jukeOn() ? 'Stop the music' : 'Music for this table'}</button></div><p class="hint" id="lft">${toScore(n)}</p></form></div>`;
  const f = $('form'); f.onsubmit = e => { e.preventDefault(); nightAt++; night(id); $('#gl8').tabIndex = -1; $('#gl8').focus({ preventScroll: true }); };
  $$('[name=g]').forEach(r => r.onchange = () => { nightAt = +r.value; night(id); $('[name=g]:checked').focus({ preventScroll: true }); });
  $$('.marks input').forEach(r => { const set = () => { r.classList.remove('unset'); r.previousElementSibling.textContent = mark(+r.value); r.setAttribute('aria-valuetext', `${mark(+r.value)} out of 10`); }; if (r.classList.contains('unset')) r.setAttribute('aria-valuetext', 'Not scored yet'); r.oninput = set; r.onclick = r.onchange = () => { set(); if (n.marks[`${g}-${r.dataset.j}`] === +r.value) return; n.marks[`${g}-${r.dataset.j}`] = +r.value; touchNight(n); $('#lft').textContent = toScore(n); }; });
  $('#mus').onclick = () => jukeOn() ? jukeStop() : jukePlay(tableMusic(n));
  $('#tell').onclick = () => { if (!Object.keys(n.marks).length) { toast('Nobody has scored anything yet.'); return; } const holes = n.lot.length * n.who.length - Object.keys(n.marks).length, end = () => { n.step = 'over'; for (const y of n.lot) { const b = get(y.id); if (b && !b.finished) { b.pours.push({ t: Date.now(), ...(n.who.length > 1 ? { w: n.who.join(', ') } : {}) }); touch(b); } } touchNight(n); location.hash === `#play/night/${n.id}` ? night(n.id) : 0; scrollTo(0, 0); cheer(); $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); };
    holes ? ask(`<h2>Show the result?</h2><p>${holes === 1 ? 'One score is' : `${holes} scores are`} still missing. After this the scores are fixed.</p><div class="row-btns"><button class="go" id="yes">Show it</button><button class="alt" data-x>Keep scoring</button></div>`, d => $('#yes', d).onclick = () => { d.close(); end(); }) : end(); };
}
function setTable() {
  const lot = shelf().filter(b => b.opened).sort(byName), past = nights(), going = past.find(n => n.step !== 'over'), done = past.filter(n => n.step === 'over'), pals = company().map(([n]) => n);
  if (lot.length < 2 && !past.length) return tooFew('Tasting night', 'This needs two bottles that are awake.');
  view.innerHTML = `<div class="picker game">${top_('Tasting night', 'Two to six bottles, up to eight people, one winner.', 'night')}
    ${going ? `<div class="asking"><p>There is one under way, with ${esc(going.who.join(', '))}.</p><div class="row-btns"><a class="go" href="#play/night/${going.id}">Carry on</a></div></div>` : ''}
    ${lot.length < 2 ? '' : `<form class="asking" novalidate><label class="t" for="who">Who is at the table?</label><input id="who" autocomplete="off" maxlength="200" placeholder="Ann, Dave, Mario" aria-describedby="ne"><fieldset class="pick6"><legend>Which bottles? <span id="cnt">None yet</span></legend><div class="lot">${lot.map(b => `<label><input type="checkbox" value="${b.id}">${mini(b)}<span>${esc(nameOf(b))}</span></label>`).join('')}</div></fieldset><label class="chk"><input type="checkbox" id="bl"> Hide the names until the end</label><p class="err" id="ne" role="alert"></p><div class="row-btns"><button class="go">Set the table</button></div></form>`}
    ${done.length ? `<div class="left"><h2>Earlier nights</h2><ul class="log">${done.map(n => `<li><span><a href="#play/night/${n.id}">${day(n.at)}</a>, with ${esc(n.who.join(', '))}</span><span>${esc(winners(n).map(x => x.name).join(' and '))}</span></li>`).join('')}</ul></div>` : ''}</div>`;
  const f = $('form'); if (!f) return; if (pals.length) $('#who').placeholder = pals.slice(0, 3).join(', ');
  const on = () => $$('.pick6 input:checked').map(x => x.value), count = () => { const k = on().length; $('#cnt').textContent = k ? `${k} of 6` : 'None yet'; $$('.pick6 input').forEach(x => x.disabled = k >= 6 && !x.checked); }; $('.pick6').onchange = count;
  f.onsubmit = e => { e.preventDefault(); const who = [...new Set(names($('#who').value))].slice(0, 8).map(x => x.slice(0, 24)), ids = on(), no = (m, el) => { $('#ne').textContent = m; el.focus(); };
    if (!who.length) return no('Write down who is there, with commas between the names.', $('#who')); if (ids.length < 2) return no('Choose at least two bottles.', $('.pick6 input'));
    const blind = $('#bl').checked, pickd = ids.map(i => get(i)).filter(Boolean).map(b => ({ id: b.id, name: nameOf(b) })), n = cleanNight({ id: uid(), at: Date.now(), blind, step: blind ? 'pour' : 'taste', lot: blind ? shuffle(pickd) : pickd, who }); touchNight(n); nightAt = 0; location.hash = '#play/night/' + n.id; };
}
function pourSheet(n) {
  view.innerHTML = `<div class="picker game">${top_('Pour in secret')}<div class="asking"><p>One person pours and keeps it to themselves. Mark the glasses with these letters:</p><ul class="log pours">${n.lot.map((x, i) => `<li><b>${glassOf(i)}</b><span>${esc(x.name)}</span></li>`).join('')}</ul><div class="row-btns"><button class="go" id="hid">All poured, hide the names</button></div></div></div>`;
  $('#hid').onclick = () => { n.step = 'taste'; touchNight(n); night(n.id); scrollTo(0, 0); $('h1', view).tabIndex = -1; $('h1', view).focus({ preventScroll: true }); };
}
function verdictOf(n) {
  const s = standing(n), w = winners(n), fav = n.who.map((p, j) => { const l = n.lot.map((x, i) => ({ x, v: n.marks[`${i}-${j}`] })).filter(y => y.v != null), top = Math.max(...l.map(y => y.v)); return l.length ? { p, f: l.filter(y => y.v === top).map(y => y.x.name), top } : null; }).filter(Boolean);
  view.innerHTML = `<div class="picker game">${top_(w.length > 1 ? 'A tie' : 'The winner', `${day(n.at)}, with ${esc(n.who.join(', '))}`)}${onLedge(w.slice(0, 3).map((x, i, a) => inBag(pictured(x), -42 + (i - (a.length - 1) / 2) * 104)).join(''))}
    <div class="asking"><h2>${esc(w.map(x => x.name).join(' and '))}</h2><ol class="rank">${s.map(x => `<li><span>${get(x.id) ? `<a href="#b/${x.id}">${esc(x.name)}</a>` : esc(x.name)}${n.blind ? `<small>${glassOf(x.i)}</small>` : ''}</span><b>${x.avg == null ? 'No score' : mark(Math.round(x.avg * 10) / 10)}</b><i style="width:${(x.avg ?? 0) * 10}%"></i></li>`).join('')}</ol>
    ${n.who.length > 1 ? `<h2>Who liked what</h2><ul class="log">${fav.map(y => `<li><span>${esc(y.p)}</span><span>${esc(y.f.join(' and '))}, ${mark(y.top)}</span></li>`).join('')}</ul>` : ''}<div class="row-btns"><a class="go" href="#play/night">Set another table</a><button class="plain" id="nrm">Remove this night</button></div></div></div>`;
  $('#nrm').onclick = () => ask('<h2>Remove this night?</h2><p>The scores go. The drams stay in the history of each bottle.</p><div class="row-btns"><button class="go" id="yes">Remove it</button><button class="alt" data-x>Keep it</button></div>', d => $('#yes', d).onclick = () => { d.close(); n.gone = true; touchNight(n); location.hash = '#play/night'; });
}

/* ---------- how to play ----------
   Each game opens its rules by itself the first time (S.taught), and has a button for them ever after. If a game changes, change its rules here too.
   goal; parts: [title or '', steps in order]; score; tips */
const RULES = {
  mystery: { goal: 'One of your bottles is hidden in the bag. Find out which before your ten questions run out.', parts: [['', [
      'Pick a subject, such as Where, Casks or Looks, then tap a question. Or type a word, such as sherry, and the app finds the questions about it.',
      'The app answers yes or no, and the bottles that do not fit fall away below. If the record does not say, the question is free.',
      'The note beside the bag says how it tastes. A second line comes after four questions, and a third after seven.',
      'When you think you know, tap that bottle and lift the bag.',
      'After ten questions you have one guess left.']]],
    score: 'The fewer questions, the better. A wrong guess counts as a question, and so does a right guess made while other bottles are still in the running. Your best is kept.',
    tips: ['Start with questions that cut the number of bottles in half, such as “Is it Scotch?”', 'You only see questions that can still tell your bottles apart, so none is wasted.', 'Tap the number at the top to jump to the bottles, and again to come back.', 'Every bottle on the shelf can be in the bag, asleep or awake. Three of the same count as one.'] },
  blind: { goal: 'Guess the bottle, with real whisky. Somebody pours you one of your open bottles in secret, and you work out which it is.', parts: [['You need a glass and one other person', [
      'Hand them the phone and look the other way. The app tells them which bottle to pour.',
      'They pour a small one, put the bottle back, tap “Poured”, and give you the glass and the phone together.',
      'Look at it, smell it and taste it. Then ask the app up to ten yes or no questions: pick a subject, or type a word. Each answer takes away the bottles that do not fit.',
      'Tap the bottle you think it is. After ten questions you have one guess left.']]],
    score: 'The fewer questions, the better. A wrong guess counts as a question. Your best is kept, separately from Guess the bottle.',
    tips: ['Only bottles that are awake take part, so the pourer never has to open a new one.', 'Stuck? After five questions the app gives you a written clue as well.'] },
  mind: { goal: 'This time you hide the bottle, in your head, and a Highland cow has to find it.', parts: [['', [
      'Think of any bottle on your shelf. Do not say which. Then tap “I have one in mind”.',
      'The cow asks up to ten questions. Answer Yes, No or Not sure.',
      'As soon as it feels sure enough, it makes a guess. Tell it whether that is right. A wrong guess costs it a question, and it carries on with what is left.']]],
    score: 'You win if the cow runs out of questions. The app counts how often you have stumped it.',
    tips: ['Not certain of the age or the strength? Look at the bottle’s page before you start.', 'One wrong answer of yours does not always throw it off.'] },
  price: { goal: 'Two of your bottles, one price tag. Say whether the other one costs more or less, and keep going as long as you can.', parts: [['', [
      'The bottle on the left shows its price. The one on the right hides it.',
      'Tap Dearer if you think the right one costs more, or Cheaper if you think it costs less.',
      'If you are right, it moves to the left and a new bottle takes its place.',
      'The first wrong answer ends the run.']]],
    score: 'One point for each right answer in a row. Your longest run is kept.',
    tips: ['The prices are those in your Ledger: what you typed in yourself, or else the usual shop price, which says “about”.', 'Two bottles that cost nearly the same are not put side by side if there is another choice.'] },
  pairs: { goal: 'Sixteen cards lie face down: eight of your bottles, two of each. Find all eight pairs.', parts: [['', [
      'Tap two cards to turn them over. That is one turn.',
      'If they show the same bottle, they stay open.',
      'If not, they turn back after a second. Remember what was where.',
      'Go on until every card is open.']]],
    score: 'The fewer turns, the better. Eight would be perfect, and pure luck. Your best is kept.',
    tips: ['In a hurry? Tap the next card, and the last two turn back at once.', 'Two can play: take turns, and go again when you find a pair.'] },
  school: { goal: 'A test of ten questions, each with four answers to choose from.', parts: [['', [
      'Read the question and tap the answer you think is right.',
      'The app shows the right one and says why.',
      'Tap “Next question”. Take your time, there is no clock.',
      'After the tenth you get your marks.']]],
    score: 'One point for each right answer. Your best out of ten is kept.',
    tips: ['You may be asked where a distillery is, how its name is said, which is the oldest or the furthest north, and which of your own bottles is the smokiest, the strongest or still asleep.', 'To study for it, look around the Map. It shows where each distillery is and when it was founded, and some have a story to tell.'] },
  roulette: { goal: 'Every bottle you own is on the wheel, with a few Highland cows between them. Spin it to choose tonight’s dram, or bet corks on where it stops.', parts: [['For a dram', [
      'Swipe the wheel sideways, or tap Spin. A harder swipe turns it for longer.',
      'The bottle under the pointer is the one to pour. Its button takes you to it, or spin again.',
      'If it stops at a cow, everybody drinks a glass of water, and whoever sits on your left picks the bottle.']], ['For corks', [
      'You start with 20 corks and have ten spins.',
      'Tap a bet to put a cork on it, such as Islay or Smoky. Tap again to add another. You can bet on several at once.',
      'Spin. If the bottle fits your bet, you are paid: “pays 4” gives you four corks for each one you put down. Corks on a bet that misses are gone.',
      'The game ends after the tenth spin, or when you have no corks left.']]],
    score: 'With corks, what you have at the end is your score, and the best is kept.',
    tips: ['The fewer bottles a bet covers, the more it pays. Every place on the wheel is as likely as the next.', 'For a dram you can leave the sleeping bottles out: tick “Only bottles that are already awake”.'] },
  night: { goal: 'A tasting with friends. Everybody gives each whisky marks out of ten, and the app works out the winner.', parts: [['Set the table', [
      'Write down who is there, with commas between the names. Up to eight people.',
      'Tap two to six bottles that are awake.',
      'To keep it fair, tick “Hide the names until the end”. One person then pours in secret from a list, and the glasses are only called A, B, C and so on.']], ['Taste and score', [
      'Everybody tastes the same glass. Move the slider beside each name to give its marks.',
      'Tap “Next glass” and do the same again.',
      'When all are done, tap “Who won?”. After that the scores are fixed.']]],
    score: 'The whisky with the highest average wins. Marks that nobody gave are left out, and equal averages are a tie. You also see who liked what best.',
    tips: ['You can stop and come back: the evening is saved, and “Carry on” picks it up again.', 'Each bottle gets a dram in its history, with the names of those who shared it.'] },
  battle: { goal: 'Your bottles meet two at a time, and you say which one you would rather drink. The last one standing is the champion.', parts: [['', [
      'Choose how many bottles take part, and tap “Start the battle”.',
      'Two bottles stand side by side. Tap the one you would rather drink. It goes through to the next round, and the other one is out.',
      'Cannot decide? Toss a coin. Tapped the wrong one? Take it back.',
      'Carry on until the final.']]],
    score: 'Every battle adds to your ranking, further down on the same page. A win against a strong bottle counts for more than one against a weak bottle. Coin tosses do not count.',
    tips: ['You can stop at any time. The battle waits on this device, and “Carry on” picks it up again.', 'Bottles that have had the fewest battles are drawn first, so in time the whole shelf gets its place.', 'The app also learns from it what you like. See Your taste, in the Ledger.', 'For two people: take turns, or argue it out.'] },
  guests: { goal: 'A bar menu of your shelf, on your guests’ own phones.', parts: [['', [
      'Show your guests this page. They point their phone’s camera at the code and tap the link that appears.',
      'They see every bottle on your shelf, first the ones they may have. Unopened bottles, and the ones you hold back, stand below and are marked as off limits. They can pick Scotch, Irish, American or elsewhere, then a region, then a taste, or type a word like “honey”.',
      'When somebody has chosen, their phone shows the name of the whisky in large letters. They hold it up, and you pour.',
      '“Flight of three” suggests three small pours, the gentlest first. Guests can swap any of them, or add their own from the list.']]],
    tips: ['There are no prices, notes or photos of yours on it. The flavor words you tapped are shown, and so is which ones are your favorites. For a month after you pull its cork here, a bottle carries the words “Just opened”.', 'Want to keep an open bottle to yourself? Untick “Open to guests” on its page, or open “Choose what guests may have” here. “Surprise me” never picks one that is off limits.', 'The code at the top of this page has the menu in it. If you open another bottle, it changes, and guests scan it again. The small code for the wall always stays the same.', 'Their phones need to be online.'] },
  pick: { goal: 'Cannot decide? Tell the app what it is like outside, and it chooses tonight’s dram from your shelf.', parts: [['', [
      'Choose the weather. Dreich is gray and wet, and gives you something smoky. Baltic is freezing, and gives you something rich. Braw is fine and sunny, and gives you something light. Any leaves it all open.',
      'Tap “Pick my dram”. The bottles roll past, and the one that stops in the middle is yours.',
      'Tap “Pour it” to go to the bottle, or “Pick again”.']]],
    tips: ['You can also shake the phone, here or on the shelf. An iPhone has to be told first that it may feel movement: see the settings at the end of the Ledger.', 'It picks from bottles that are awake. Untick that to let it choose a sleeping one too. Bottles you are saving for something are left alone.'] },
  cheers: { goal: 'A toast with two phones in place of glasses.', parts: [['', [
      'Open this page on both phones: Games, then Cheers.',
      'Each of you holds a phone like a glass. Knock them together, gently, edge to edge.',
      'Both phones clink, and each gives you a Scottish toast to say, with how to say it.']]],
    tips: ['On an iPhone, tap the glass first and allow it to feel movement.', 'Turn the sound up to hear the clink. Alone? Tap the glass.'] },
  scotland: { goal: 'A dram in company, with Scotland on the other side of the table.', parts: [['', [
      'At the top you see what time it is in Edinburgh, under the sky they have there now.',
      'Tap a place under “Look in on them” and its live camera plays in the page. Tap it again, or Stop, to end it.',
      'The Royal Mile has no live camera, so that one is a film: an evening walk while it is dark there, a sunny one while it is light.',
      'Arthur’s Seat has no lights, so at night its picture is black. The page tells you when the sun comes up there.',
      'Tap “Raise a glass”, or knock two phones together, for a clink and a toast.',
      'With a tablet, tap “Bar TV” and prop it up: the camera fills the screen, with the time there, tonight’s bottle and a glass to clink below it. The arrows change the camera.']]], tips: [] },
  jukebox: { goal: 'A record for each region, to go with what is in the glass.', parts: [['', [
      'Tap “Play it” for the record that goes with the bottle you poured last, or tap any of the others.',
      'The player sits in a corner and plays on while you use the rest of the app, one record after the other.',
      'The arrow there skips to the next record, and the square stops the music.']]], tips: ['On a tasting night, “Music for this table” picks the record that suits your bottles.'] },
};
const rulesOf = k => { const r = RULES[k]; return `<p>${r.goal}</p>${r.parts.map(([t, l]) => `${t ? `<h3>${t}</h3>` : ''}<ol class="todo">${l.map(x => `<li>${x}</li>`).join('')}</ol>`).join('')}${r.score ? `<h3>Scoring</h3><p>${r.score}</p>` : ''}${r.tips.length ? `<h3>Good to know</h3><ul class="todo">${r.tips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`; };
const howTo = k => `<button class="how" data-how="${k}"><i aria-hidden="true">?</i>How to play</button>`;
const howHere = k => `<details class="rules8"><summary>How it works</summary>${rulesOf(k)}</details>`; // in the page itself, where something plays that may not be covered
function how(k, first) {
  S.taught[k] = 1; keep();
  ask(`<h2 tabindex="-1" autofocus>How to play</h2>${rulesOf(k)}<div class="row-btns"><button class="go" data-x>${first ? 'Got it, start' : 'Back to the game'}</button></div>`, d => { d.classList.add('rules'); d.setAttribute('closedby', 'any'); });
}
document.addEventListener('click', e => { const x = e.target.closest?.('[data-how]'); if (x) how(x.dataset.how); });
function teach() { const k = $('[data-how]')?.dataset.how; if (k && !S.taught[k] && !$('#dlg').open) how(k, true); } // app.js calls it once a page is there

/* ---------- the room itself ---------- */
const tooFew = (h, why) => { view.innerHTML = `<div class="picker game">${top_(h, why)}<div class="steps"><a class="go" href="#add">Add a bottle</a></div></div>`; };
const GAMES = { mystery: () => mystery('mystery'), blind: () => mystery('blind'), mind: mindReader, price: dearer, pairs, school, battle: () => battle() };
function playRoom(a) {
  if (GAMES[a]) return GAMES[a](); if (a.startsWith('night')) return night(a.slice(6));
  finale = null; // battle.js: from here the next battle starts anew, not at the last champion
  const list = oneOfEach(shelf()), two = shuffle(list).slice(0, 2), t = tartan(counts()), card = (r, x) => `<g transform="translate(${x} 34) rotate(${r})"><rect x="-19" y="-28" width="38" height="56" rx="5" fill="#fbfaf4"/><rect x="-15" y="-24" width="30" height="48" rx="3" fill="${x < 40 ? '#c93a2b' : '#2e6fb0'}"/><path d="M-15-8h30M-15 8h30M-5-24v48M6-24v48" stroke="#f6bd27" stroke-width="2.500"/></g>`;
  const fresh_ = Date.now() < Date.UTC(2027, 1, 1) ? ' <small class="new">New</small>' : '', champ = champions()[0];
  const ways = Math.max(40, Math.floor(questions().filter(q => list.some(b => q.f(b) !== q.f(list[0]))).length / 10) * 10), last = nights().find(n => n.step === 'over'), glass = (x, c) => `<g transform="translate(${x} 0)"><clipPath id="n${x}"><path d="${DRAM.in}"/></clipPath><path clip-path="url(#n${x})" d="M-40 40H40V90H-40z" fill="${c}"/><path d="${DRAM.path}" fill="none" stroke="#dbe7e8" stroke-width="3"/></g>`;
  const flag = '<svg viewBox="0 0 100 70"><path d="M2 5h96v60H2z" fill="#1f5fa8"/><path d="M2 5l96 60M98 5L2 65" stroke="#fff" stroke-width="13"/></svg>', knock = `<svg viewBox="-64 -4 128 100"><g transform="rotate(12) translate(-6 0)">${glass(-31, WHISKY[2])}</g><g transform="rotate(-12) translate(6 0)">${glass(31, WHISKY[2])}</g></svg>`;
  const rows = [['mind', '#play/mind', 'Mind reader', 'The other way round: you think of a bottle, and a Highland cow works out which.', cowSVG()],
    ['battle', '#play/battle', `Battle of the Bottles${fresh_}`, `Two at a time, until one is the champion. ${champ ? `Last time it was ${esc(nameOf(champ.b))}.` : 'Your shelf gets a ranking out of it.'}`, rosette()],
    ['scot', '#scotland', 'Drink with Scotland', 'What time it is there, their sky, and cameras to look in on them.', flag], ['bar', '#bar', 'Bar TV', 'Prop up the tablet: a live camera, the time there and tonight’s bottle.', '<svg viewBox="0 0 100 70"><rect x="4" y="4" width="92" height="50" rx="5" fill="#0d1a20" stroke="#dbe7e8" stroke-width="3"/><path d="M8 50l22-22 14 12 18-22 30 32z" fill="#4d7f6c"/><circle cx="26" cy="18" r="6" fill="#f6bd27"/><path d="M2 64h96" stroke="#c9701a" stroke-width="7"/></svg>'],
    ['jukebox', '#jukebox', 'Pub jukebox', 'A record for each region. It plays on while you pour.', `<svg viewBox="0 0 100 100"><path d="M14 98V50a36 36 0 0 1 72 0v48z" fill="#8a5a30"/><path d="M22 98V50a28 28 0 0 1 56 0v48" fill="none" stroke="#f6bd27" stroke-width="5"/><circle cx="50" cy="56" r="20" fill="#14110f"/><circle cx="50" cy="56" r="8" fill="#c93a2b"/></svg>`],
    ['cheers', '#cheers', 'Cheers', 'Knock two phones together and they clink.', knock],
    ['night', '#play/night', 'Tasting night', `Everybody scores a few bottles. ${last ? `Last winner: ${esc(winners(last).map(x => x.name).join(' and '))}.` : 'One of them wins.'}`, `<svg viewBox="-64 -4 128 100">${glass(-34, WHISKY[1])}${glass(34, WHISKY[3])}</svg>`],
    ['pick', '#pick', 'Pick for me', 'Tell it the weather and it chooses tonight’s dram.', `<svg viewBox="-32 -4 64 100">${`<path d="${DRAM.in}" fill="${WHISKY[2]}" opacity=".0"/><clipPath id="gin"><path d="${DRAM.in}"/></clipPath><path clip-path="url(#gin)" d="M-40 40H40V90H-40z" fill="${WHISKY[2]}"/><path d="${DRAM.path}" fill="none" stroke="#dbe7e8" stroke-width="2.500"/>`}</svg>`],
    ['roulette', '#play/roulette', 'Bottle roulette', 'Spin the wheel for tonight’s dram, or bet corks on it.', `<svg viewBox="-50 -50 100 100">${['#c93a2b', '#e9a820', '#0f6b74', '#fbfaf4', '#6d4385', '#4f8a3c', '#2e6fb0', '#dd7a2c'].map((c, i) => `<path transform="rotate(${i * 45})" d="M0 0L-17.600-42.500A46 46 0 0 1 17.600-42.500Z" fill="${c}"/>`).join('')}<circle r="46" fill="none" stroke="#dbe7e8" stroke-width="4"/><circle r="12" fill="#8a5a30" stroke="#dbe7e8" stroke-width="3"/><path d="M-8-50H8L0-30z" fill="#f6bd27" stroke="#17313b" stroke-width="2"/></svg>`],
    ['price', '#play/price', 'Dearer or cheaper', 'Two bottles, one price. How long can you keep it up?', two[1] ? `<svg viewBox="0 0 100 100"><path d="M12 50L44 18H88V82H44z" fill="#fbfaf4"/><circle cx="36" cy="50" r="6" fill="#17313b"/><text x="67" y="65" font-size="42" text-anchor="middle" class="lt" fill="#17313b">$</text></svg>` : ''],
    ['pairs', '#play/pairs', 'Pairs', 'Turn the cards and find your bottles two by two.', `<svg viewBox="0 0 80 68">${card(-9, 27)}${card(8, 53)}</svg>`],
    ['school', '#play/school', 'Whisky school', 'Ten questions on distilleries, and on your own shelf.', `<svg viewBox="-36 -66 72 70">${pagoda(0, 0, 1.12, '#fbfaf4', '#c93a2b')}</svg>`]];
  view.innerHTML = `<div class="picker room"><div class="pagehead"><h1>The back room</h1><p class="sub">Games for one, or for the whole table. Each one tells you how to play it.</p></div>
    ${onLedge(inBag(two[0] ? mini(two[0]) : '', -146) + inBag() + inBag(two[1] ? mini(two[1]) : '', 62))}
    <div class="steps first"><h2>Guess the bottle${fresh_}</h2><p>The app hides one of your bottles and you work out which. You get ten questions, out of ${ways} in twelve subjects.</p><div class="row-btns"><a class="go" href="#play/mystery">Play</a><a class="alt" href="#play/blind">Blind taste a real pour</a></div>${best('mystery') || best('blind') ? `<p class="tallied">${[best('mystery'), best('blind') && `${best('blind')} with a real pour`].filter(Boolean).join('. ')}.</p>` : ''}</div>
    <ul class="games">${rows.map(([k, h, n, d, svg]) => `<li><a href="${h}">${svg.replace('<svg', '<svg aria-hidden="true"')}<span><b>${n}</b>${d}${best(k) ? `<em>${best(k)}</em>` : ''}</span></a></li>`).join('')}</ul></div>`;
}
