/* The quiz player behind the six "Trivia Quizzes + Games" pages (movie-, history-, geography-, music-, sports- and science-quizzes.html).
   A page sets TQ_PAGE, loads its data files (which call TQ.add), then calls TQ.go().
   Kinds of quiz: mc (questions with choices), pairs (prompt -> answer; choices are the other answers), list (type them all),
   order (click oldest to newest...), sort (this or that), map (click the place). See the notes in CLAUDE.md for the line formats. */
window.TQ = (() => {
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const PAGES = {movies: ['Movies', 'movie-quizzes'], history: ['History', 'history-quizzes'], geography: ['Geography', 'geography-quizzes'], music: ['Music', 'music-quizzes'], sports: ['Sports', 'sports-quizzes'], science: ['Science', 'science-quizzes']};
  const RANKS = {movies: ['Walked out early', 'Popcorn seller', 'Extra', 'Supporting role', 'Leading role', 'Best in show!'], history: ['Slept through class', 'Museum visitor', 'Tour guide', 'Archivist', 'Professor', 'You were there!'], geography: ['Lost at the airport', 'Tourist', 'Backpacker', 'Navigator', 'Explorer', 'Human atlas!'], music: ['Tone deaf', 'Busker', 'Opening act', 'Headliner', 'Platinum artist', 'Hall of Famer!'], sports: ['Benchwarmer', 'Rookie', 'Starter', 'All-Star', 'MVP', 'Greatest of all time!'], science: ['Blew up the lab', 'Lab assistant', 'Student', 'Researcher', 'Professor', 'Nobel winner!']};
  const Q = {}, SEC = [], P = () => window.TQ_PAGE;
  let BEST = LS('tqBest') || {}, mode = LS('tqMode') || 'c', timed = LS('tqTimed') !== false, muted = !!LS('tqMute'), R = null, rnd = Math.random;
  const pick = n => Math.floor(rnd() * n), shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lines = s => s.trim().split('\n').map(l => { const p = l.trim().split('|'); let note = ''; if (p.length > 1 && p[p.length - 1][0] === '!') note = p.pop().slice(1); return {p, note}; });

  /* ---------- adding quizzes ---------- */
  function add(section, blurb, list){ SEC.push({name: section, blurb, ids: list.map(q => q.id), grid: list.grid}); for (const q of list){ q.section = section; Q[q.id] = q; prep(q); } }
  function prep(q){
    const L = typeof q.data === 'string' ? lines(q.data) : null; q.kind = q.kind || 'mc';
    if (q.kind === 'mc' && L) q.qs = L.map(({p, note}) => ({q: p[0], a: p[1], w: p.slice(2), note}));
    if (q.kind === 'pairs' && L) q.pairs = L.map(({p, note}) => ({q: p[0], a: p[1], note}));
    if (q.kind === 'order' && L) q.items = L.map(({p}) => ({t: p[0], v: +p[1], l: p[2] === undefined ? p[1] : p[2]}));
    if (q.kind === 'sort' && L) q.items = L.map(({p, note}) => ({t: p[0], b: +p[1], note}));
    if (q.kind === 'list' && L) q.items = L.map(({p}) => { const n = p[p.length - 1].split(';'); return {l: p.length > 1 ? p[0] : '', t: n[0], k: n.map(norm), s: n}; });
    q.n = q.n || (q.kind === 'order' ? Math.min(10, q.items.length) : q.kind === 'sort' ? Math.min(20, q.items.length) : q.kind === 'list' ? q.items.length : q.kind === 'mc' ? (q.qs ? Math.min(15, q.qs.length) : 10) : q.kind === 'pairs' ? Math.min(15, q.pairs.length) : 0);
  }
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, '').replace(/^(the|a|an) /, '').replace(/\bsaint\b/g, 'st').replace(/\s+/g, '').trim();

  /* ---------- turning any quiz into questions with choices ---------- */
  function fromPairs(q, e, k){ const seen = new Set([e.a]), w = []; for (const o of shuffle(q.pairs)){ if (w.length >= k - 1) break; if (seen.has(o.a) || (e.ok || []).includes(o.a)) continue; if (q.near && e.g !== undefined && o.g !== undefined && Math.abs(o.g - e.g) > q.near) continue; seen.add(o.a); w.push(o.a); }
    if (w.length < k - 1) for (const o of shuffle(q.pairs)){ if (w.length >= k - 1) break; if (!seen.has(o.a)){ seen.add(o.a); w.push(o.a); } }
    return {q: e.q, ask: q.ask, a: e.a, w, note: e.note, from: q}; }
  function questions(q, n){
    let L; if (q.make) L = q.make(rnd, {shuffle, pick}); else if (q.kind === 'pairs') L = shuffle(q.pairs).map(e => fromPairs(q, e, q.k || 4)); else L = shuffle(q.qs);
    if (n) L = L.slice(0, n);
    return L.map(x => ({...x, ask: x.ask || q.ask, opts: x.opts || shuffle([{t: x.a, ok: 1}, ...x.w.map(t => ({t}))])})); }
  const mixable = () => Object.values(Q).filter(q => (q.kind === 'mc' || q.kind === 'pairs') && !q.nomix);
  function mixed(n){ const M = shuffle(mixable()), out = [], used = new Set(); let i = 0, guard = 0; while (out.length < n && guard++ < n * 6){ const q = M[i++ % M.length]; const e = questions(q, 0); const x = e[pick(e.length)], key = q.id + (x.q || '') + x.a; if (used.has(key)) continue; used.add(key); out.push({...x, src: q.name}); } return out; }

  /* ---------- sound ---------- */
  let AC; const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} return AC; };
  function note(f, t, d, v, type){ const c = ac(); if (!c || muted) return; const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .008); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g).connect(c.destination); o.start(T); o.stop(T + d + .02); return o; }
  const sfx = {ok(){ const s = R && R.streak || 0, b = 1 + Math.min(s, 10) * .04; note(660 * b, 0, .14, .13); note(990 * b, .07, .22, .12); }, no(){ note(196, 0, .18, .1, 'square'); note(147, .12, .28, .1, 'square'); }, tick(){ note(1250, 0, .03, .04, 'square'); }, tap(){ note(520, 0, .05, .06); }, win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .1, .45, .12)); }, end(){ [392, 494, 587].forEach((f, i) => note(f, i * .12, .4, .1)); }};
  let tuneNodes = [], tuneT = 0;
  const pitch = n => { const m = n.match(/^([A-G])([#b]?)(\d)$/); return 440 * Math.pow(2, ({C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2}[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12) / 12); };
  function stopTune(){ tuneNodes.forEach(o => { try { o.stop(); } catch (e) {} }); tuneNodes = []; clearTimeout(tuneT); const r = $('.tq-rec'); if (r) r.classList.remove('spin'); }
  function playTune(s){ stopTune(); const [bpm, ...N] = s.trim().split(/\s+/), b = 60 / +bpm, was = muted; muted = false; let t = .05; for (const x of N){ const [n, d] = x.split(':'), L = (+d || 1) * b; if (n !== 'R'){ const f = pitch(n); tuneNodes.push(note(f, t, Math.max(.25, L * 1.25), .2), note(f * 2, t, Math.max(.2, L * .8), .05, 'sine')); } t += L; } muted = was; tuneNodes = tuneNodes.filter(Boolean); const r = $('.tq-rec'); if (r) r.classList.add('spin'); tuneT = setTimeout(() => { const r = $('.tq-rec'); if (r) r.classList.remove('spin'); }, t * 1000); }

  /* ---------- the front page of a subject ---------- */
  const medal = b => !b ? 0 : b.p >= 100 ? 3 : b.p >= 80 ? 2 : b.p >= 60 ? 1 : 0, MED = ['', 'Bronze', 'Silver', 'Gold'];
  const KIND = {mc: 'Multiple choice', pairs: 'Match it', list: 'Type them all', order: 'Put in order', sort: 'This or that', map: 'Click the map'};
  const kindName = q => q.kn || KIND[q.kind], count = q => q.kind === 'map' ? q.places().length : q.make && q.count ? q.count : q.n;
  const badge = id => { const b = BEST[id], m = medal(b); return `<span class="tq-med m${m}${b && b.x ? ' flawless' : ''}" title="${b ? `Best: ${b.s}/${b.n}` : 'Not played yet'}">${b ? (m === 3 ? '★' : b.p + '%') : ''}</span>`; };
  function hub(){
    stop(); R = null; document.title = P().title; const ids = Object.keys(Q), c = [0, 0, 0, 0]; ids.forEach(i => c[medal(BEST[i])]++); const d = PA.today('tq-' + P().id), g = LS('tqGaunt') || {};
    $('#tq').innerHTML = `<div class="tq-hero"><div class="tq-sign"><p>${esc(P().kicker)}</p><h2>${P().head}</h2><p>${esc(P().sub)}</p></div>
      <div class="tq-specials"><a href="#daily" class="tq-sp"><b>Daily Ten</b><span>${d.best == null ? 'Ten questions, same for everyone today' : `Today: ${d.best}/10. Next in ${PA.untilNext()}`}</span></a><a href="#gauntlet" class="tq-sp"><b>The Gauntlet</b><span>${g[P().id] ? `Your record: ${g[P().id]}` : 'Every quiz mixed together. Three misses and you\u2019re out'}</span></a></div>
      <div class="tq-prog"><div class="tq-barr"><i style="width:${(c[1] + c[2] + c[3]) / ids.length * 100}%"></i></div><span><b>${ids.length}</b> quizzes</span><span class="tq-c g">${c[3]} gold</span><span class="tq-c s">${c[2]} silver</span><span class="tq-c b">${c[1]} bronze</span></div></div>
      ${SEC.map(s => `<section class="tq-sec"><h3>${esc(s.name)}</h3>${s.blurb ? `<p class="tq-secp">${esc(s.blurb)}</p>` : ''}${s.grid ? matrix(s) : `<div class="tq-grid">${s.ids.map(tile).join('')}</div>`}</section>`).join('')}
      ${P().more ? `<section class="tq-sec"><h3>More ${esc(subj())} games on ThinkLab</h3><div class="tq-more">${P().more.map(m => `<a href="${m[0]}.html"><b>${esc(m[1])}</b><span>${esc(m[2])}</span></a>`).join('')}</div></section>` : ''}`;
    if (hub.y){ window.scrollTo(0, hub.y); } }
  const tile = id => { const q = Q[id]; return `<a class="tq-tile" href="#${id}" style="--h:${q.hue === undefined ? hash(id) % 360 : q.hue}"><span class="tq-g${q.g && q.g.length > 3 ? ' sm' : ''}">${q.thumb ? q.thumb : q.pic ? `<img src="img/tq/${q.pic}.webp" alt="" loading="lazy">` : esc(q.g || '?')}</span><span class="tq-tt"><b>${esc(q.name)}</b><small>${count(q)} · ${esc(kindName(q))}</small></span>${badge(id)}</a>`; };
  function matrix(s){ const G = s.grid; return `<div class="tq-mx" style="--cols:${G.cols.length}"><span></span>${G.cols.map(c => `<span class="tq-mc">${c}</span>`).join('')}${G.rows.map((r, i) => `<span class="tq-mr">${esc(r)}</span>` + G.cols.map((c, j) => { const id = G.ids[i][j]; return id ? `<a class="tq-cell" href="#${id}" aria-label="${esc(Q[id].name)}">${badge(id)}<em>${c}</em></a>` : '<span></span>'; }).join('')).join('')}</div>`; }
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  /* ---------- start card ---------- */
  function open(id){
    stop(); if (location.hash !== '#' + id) return void (location.hash = id);
    const sp = id === 'daily' ? {id, name: 'Daily Ten: ' + PAGES[P().id][0], desc: 'Ten questions from all over the page. Everyone gets the same ten today.', kind: 'mc', n: 10, daily: 1} : id === 'gauntlet' ? {id, name: 'The Gauntlet: ' + PAGES[P().id][0], desc: 'Questions from every quiz on this page, one after another. Three misses and it\u2019s over. How far can you get?', kind: 'mc', n: 1e9, gaunt: 1} : Q[id];
    if (!sp) return void (location.hash = ''); document.title = sp.name + ' | ThinkLab Arcade'; const b = BEST[id], list = sp.kind === 'list';
    $('#tq').innerHTML = `<div class="tq-start"><p class="tq-k">${esc(sp.section || PAGES[P().id][0] + ' quizzes')}</p><h2>${esc(sp.name)}</h2><p class="tq-desc">${esc(sp.desc || defDesc(sp))}</p>
      ${sp.daily || sp.gaunt || list ? '' : `<div class="tq-modes" role="group" aria-label="How to play it"><button type="button" data-m="c"><b>Classic</b><span>${sp.kind === 'order' ? 'Three lives' : 'Play every question'}</span></button><button type="button" data-m="m"><b>One Miss</b><span>One wrong click ends it</span></button></div>`}
      ${list || sp.daily ? '' : `<label class="tq-tog"><input type="checkbox" id="tqtimed" ${timed ? 'checked' : ''}> Timer on</label>`}
      ${b ? `<p class="tq-bestl">${badge(id)} Your best: <b>${b.s}/${b.n}</b> in ${clock(b.t)}${b.x ? ', and you\u2019ve done it with no misses' : ''}</p>` : ''}
      <div class="tq-btns"><button type="button" class="tq-go" id="tqgo">Start</button><a class="tq-alt" href="#">All ${esc(subj())} quizzes</a></div></div>`;
    const sync = () => document.querySelectorAll('.tq-modes button').forEach(x => { x.classList.toggle('on', x.dataset.m === mode); x.setAttribute('aria-pressed', x.dataset.m === mode); }); sync();
    document.querySelectorAll('.tq-modes button').forEach(x => x.onclick = () => { mode = x.dataset.m; LS('tqMode', mode); sfx.tap(); sync(); });
    const tg = $('#tqtimed'); if (tg) tg.onchange = () => { timed = tg.checked; LS('tqTimed', timed); };
    $('#tqgo').onclick = () => begin(sp); $('#tqgo').focus({preventScroll: true}); window.scrollTo(0, 0); R = {ready: sp}; }
  const defDesc = q => ({mc: 'Pick the right answer. Medals at 60%, 80% and 100%.', pairs: 'Pick the right match. Medals at 60%, 80% and 100%.', list: 'Type every one you can think of before the clock runs out. No need to press Enter.', order: `Click them in order, ${q.from || 'first'} to ${q.to || 'last'}.`, sort: 'Fast ones: which pile does each belong in?', map: 'Click each place on the map when its name comes up.'}[q.kind]);
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ---------- playing ---------- */
  const subj = () => ({movies: 'movie'}[P().id] || P().id);
  function stop(){ stopTune(); document.body.classList.remove('tq-on'); if (R){ clearInterval(R.iv); clearTimeout(R.to); R.over = true; } }
  function begin(q){
    stop(); ac(); rnd = q.daily ? PA.rng(PA.seed('tq-' + P().id)) : Math.random; const one = mode === 'm' && !q.daily && !q.gaunt && q.kind !== 'list';
    document.body.classList.add('tq-on'); R = {q, one, i: 0, s: 0, streak: 0, top: 0, miss: [], log: [], t: 0, left: 0, lives: q.gaunt ? 3 : q.kind === 'order' && !one ? 3 : 0, over: false};
    if (q.kind === 'mc' || q.kind === 'pairs') R.L = q.daily ? mixed(10) : q.gaunt ? mixed(12) : questions(q, q.make && q.count ? q.count : q.n);
    if (q.kind === 'sort'){ R.L = balanced(q); } if (q.kind === 'map') R.L = shuffle(q.places()); if (q.kind === 'order') R.L = pickOrder(q); if (q.kind === 'list') R.L = q.items.map(x => ({...x}));
    rnd = Math.random; R.N = q.gaunt ? 1e9 : R.L.length;
    $('#tq').innerHTML = `<div class="tq-play k-${q.kind}"><div class="tq-hud"><button type="button" class="tq-x" id="tqx" aria-label="Stop and go back">✕</button><b class="tq-nm">${esc(q.name)}</b><span class="tq-lives" id="tqlives"></span><span class="tq-sc"><small>Score</small><b id="tqs">0</b></span><span class="tq-sc"><small>${q.kind === 'list' ? 'Left' : 'Time'}</small><b id="tqt">0:00</b></span></div><div class="tq-pips" id="tqpips"></div><div class="tq-tb" id="tqtb"><i></i></div><div class="tq-stage" id="tqst"></div></div>`;
    $('#tqx').onclick = () => { if (q.kind === 'list' ? R.s : R.i) finish(true); else location.hash = ''; };
    pips(); lives(); let last = performance.now();
    R.iv = setInterval(() => { const n = performance.now(), dt = Math.min(1, (n - last) / 1000); last = n; if (R.over || document.hidden) return; if (!R.hold) R.t += dt; tickClock(dt); }, 100);
    window.scrollTo(0, 0); ({mc: ask, pairs: ask, sort: askSort, map: startMap, order: startOrder, list: startList}[q.kind])(); }
  const balanced = q => { const by = q.bins.map((_, b) => shuffle(q.items.filter(x => x.b === b))), out = []; let i = 0; while (out.length < q.n && by.some(l => l.length)){ const l = by[i++ % by.length]; if (l.length) out.push(l.pop()); } return shuffle(out); };
  function pickOrder(q){ const seen = new Set(), L = []; for (const x of shuffle(q.items)){ if (L.length >= q.n) break; if (seen.has(x.v)) continue; if (q.gap && L.some(y => Math.abs(y.v - x.v) < q.gap)) continue; seen.add(x.v); L.push(x); } return L; }
  function lives(){ const e = $('#tqlives'); if (!e) return; e.innerHTML = R.one ? '<em>One Miss</em>' : R.q.gaunt || R.q.kind === 'order' ? [0, 1, 2].map(i => `<i class="${i < R.lives ? '' : 'off'}">♥</i>`).join('') : ''; }
  function pips(){ const e = $('#tqpips'); if (!e) return; if (R.N > 40 || R.q.kind === 'list' || R.q.kind === 'order'){ const p = R.N > 1e6 ? 0 : (R.q.kind === 'list' || R.q.kind === 'order' ? R.s : R.i) / R.N * 100; e.innerHTML = R.N > 1e6 ? '' : `<u><i style="width:${p}%"></i></u>`; } else e.innerHTML = Array.from({length: R.N}, (_, i) => `<i class="${R.log[i] === 1 ? 'ok' : R.log[i] === 0 ? 'no' : i === R.i ? 'cur' : ''}"></i>`).join(''); const s = $('#tqs'); if (s) s.textContent = R.N > 1e6 ? R.s : `${R.s}/${R.N}`; }
  function tickClock(dt){ const e = $('#tqt'); if (!e) return; if (R.q.kind === 'list'){ R.left -= dt; e.textContent = clock(Math.max(0, Math.ceil(R.left))); e.classList.toggle('low', R.left < 15); if (R.left <= 0) finish(); return; }
    e.textContent = clock(R.t); if (R.limit && !R.hold){ R.left -= dt; const f = Math.max(0, R.left / R.limit), b = $('#tqtb i'); b.style.width = f * 100 + '%'; $('#tqtb').classList.toggle('low', R.left < 4); const w = Math.ceil(R.left); if (w <= 3 && w !== R.lw && w > 0) sfx.tick(); R.lw = w; if (R.left <= 0) R.timeout(); } }
  function setLimit(s){ const on = timed || R.q.daily; R.limit = on ? s : 0; R.left = s; R.hold = false; R.lw = 0; $('#tqtb').classList.toggle('off', !on); }
  /* right or wrong: score it, then go on */
  function mark(ok, m){ R.hold = true; R.log.push(ok ? 1 : 0); if (ok){ R.s++; R.streak++; R.top = Math.max(R.top, R.streak); sfx.ok(); } else { R.streak = 0; R.miss.push(m); if (R.q.gaunt) R.lives--; sfx.no(); lives(); } R.i++; pips(); }
  const over = ok => R.i >= R.N || (!ok && R.one) || (R.q.gaunt && R.lives <= 0);
  function onward(ok, next, wait){ const me = R; R.go = () => { if (me !== R || me.over || !me.go) return; me.go = null; clearTimeout(me.to); if (over(ok)) finish(); else next(); }; R.to = setTimeout(R.go, wait); }

  const promptHTML = x => { const img = x.q && x.q[0] === '@' ? x.q.slice(1).split('~')[0] : x.img, txt = x.q && x.q[0] === '@' ? (x.q.split('~')[1] || '') : x.q || ''; return (x.src && !x.ask ? `<p class="tq-ask">${esc(x.src)}</p>` : '') + (x.ask ? `<p class="tq-ask">${esc(x.ask)}</p>` : '') + (x.html || '') + (img ? `<div class="tq-img"><img src="img/tq/${img}.webp" alt="Guess this picture"></div>` : '') + (x.tune ? '<button type="button" class="tq-recb" id="tqtune" aria-label="Play the tune again"><span class="tq-rec"><i></i></span><b>Play it again</b></button>' : '') + (txt ? `<p class="tq-q${txt.length > 110 ? ' long' : txt.length < 26 ? ' big' : ''}">${esc(txt)}</p>` : ''); };
  function ask(){
    stopTune(); if (R.q.gaunt && R.i >= R.L.length - 2){ const have = new Set(R.L.map(x => (x.q || '') + x.a)); R.L.push(...mixed(12).filter(x => !have.has((x.q || '') + x.a))); if (R.i >= R.L.length) R.L.push(...mixed(6)); }
    const x = R.L[R.i], board = R.q.board; let O = x.opts;
    if (board){ R.B = R.B || shuffle([...new Set(R.L.map(y => y.a))]).sort((a, b) => a.localeCompare(b)); O = R.B.map(t => ({t, ok: t === x.a ? 1 : 0, used: (R.used || {})[t]})); }
    const n = O.length, long = O.some(o => o.t.length > 26 || o.s);
    $('#tqst').innerHTML = `<div class="tq-card">${promptHTML(x)}</div><div class="tq-opts n${n} ${board ? 'board' : n > 6 ? 'many' : ''} ${long ? 'long' : ''}">${O.map((o, i) => `<button type="button" data-i="${i}" ${o.used ? 'class="used" disabled' : ''}>${n <= 9 && !board ? `<kbd>${i + 1}</kbd>` : ''}<span>${esc(o.t)}${o.s ? `<small>${esc(o.s)}</small>` : ''}</span></button>`).join('')}</div><div class="tq-note" id="tqnote"></div>`;
    const B = [...document.querySelectorAll('.tq-opts button')]; R.keys = B; if (x.tune){ playTune(x.tune); $('#tqtune').onclick = () => playTune(x.tune); }
    const done = i => { if (R.hold) return; const ok = i >= 0 && !!O[i].ok; B.forEach((b, j) => { b.disabled = true; if (O[j].ok) b.classList.add('ok'); else if (j === i) b.classList.add('no'); else b.classList.add('dim'); });
      const right = O.filter(o => o.ok).map(o => o.t).join(' and '); mark(ok, {q: x, right, you: i >= 0 ? O[i].t : 'Out of time'}); if (ok && board) (R.used = R.used || {})[x.a] = 1; if (ok) pop(B[i]);
      const nt = x.note || (!ok && n > 6 ? `It was ${right}.` : i < 0 ? `Out of time. It was ${right}.` : ''); if (nt || !ok) $('#tqnote').innerHTML = `<span>${esc(nt)}</span><button type="button" id="tqnx">Next</button>`; const nx = $('#tqnx'); if (nx) nx.onclick = () => R.go && R.go();
      onward(ok, ask, ok ? (x.note ? 1900 : 750) : 3200); };
    B.forEach((b, i) => b.onclick = () => done(i)); R.timeout = () => done(-1); setLimit(R.q.secs || (x.tune ? 30 : board ? 40 : n > 6 ? 30 : 20)); R.pressN = i => B[i] && !B[i].disabled && done(i); }
  function pop(el){ if (!el || !el.getBoundingClientRect) return; const r = el.getBoundingClientRect(); if (R.streak >= 3){ const d = document.createElement('div'); d.className = 'tq-pop'; d.textContent = R.streak + ' in a row'; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 900); } }

  function askSort(){ const x = R.L[R.i], q = R.q; $('#tqst').innerHTML = `<div class="tq-card sort">${q.ask ? `<p class="tq-ask">${esc(q.ask)}</p>` : ''}<p class="tq-q ${x.t.length < 26 ? 'big' : ''}">${esc(x.t)}</p></div><div class="tq-bins n${q.bins.length}">${q.bins.map((b, i) => `<button type="button" style="--b:${i}"><kbd>${i + 1}</kbd>${esc(b)}</button>`).join('')}</div><div class="tq-note" id="tqnote"></div>`;
    const B = [...document.querySelectorAll('.tq-bins button')]; const done = i => { if (R.hold) return; const ok = i === x.b; B.forEach((b, j) => { b.disabled = true; if (j === x.b) b.classList.add('ok'); else if (j === i) b.classList.add('no'); }); mark(ok, {q: {q: x.t}, right: q.bins[x.b], you: i >= 0 ? q.bins[i] : 'Out of time'}); if (ok) pop(B[i]); $('.tq-card').classList.add(ok ? 'fly' : 'shake'); if (x.note && !ok) $('#tqnote').innerHTML = `<span>${esc(x.note)}</span>`; onward(ok, askSort, ok ? 420 : x.note ? 2600 : 1300); };
    B.forEach((b, i) => b.onclick = () => done(i)); R.timeout = () => done(-1); R.pressN = done; setLimit(q.secs || 8); }

  function startOrder(){ const q = R.q; R.sorted = R.L.slice().sort((a, b) => q.down ? b.v - a.v : a.v - b.v); R.L = shuffle(R.L);
    $('#tqst').innerHTML = `<p class="tq-ask big">Click them in order: <b>${esc(q.from || 'first')}</b> to <b>${esc(q.to || 'last')}</b></p><ol class="tq-row" id="tqrow">${R.sorted.map((_, i) => `<li><i>${i + 1}</i></li>`).join('')}</ol><div class="tq-otiles">${R.L.map((x, i) => `<button type="button" data-i="${i}">${esc(x.t)}</button>`).join('')}</div><div class="tq-note" id="tqnote"></div>`;
    const B = [...document.querySelectorAll('.tq-otiles button')]; R.limit = 0; $('#tqtb').classList.add('off');
    const put = (x, cls) => { const li = $('#tqrow').children[R.s - 1]; li.className = cls; li.innerHTML = `<b>${esc(x.t)}</b><small>${esc(x.l)}</small>`; };
    B.forEach(b => b.onclick = () => { if (R.over || b.disabled || R.hold) return; const x = R.L[+b.dataset.i], w = R.sorted[R.s]; if (x === w || x.v === w.v){ R.s++; R.streak++; sfx.ok(); b.disabled = true; b.classList.add('gone'); put(x, 'in'); $('#tqnote').textContent = ''; pop(b); pips(); if (R.s >= R.N) R.to = setTimeout(finish, 900); }
      else { R.streak = 0; R.lives--; R.bad = (R.bad || 0) + 1; R.miss.push({q: {q: 'Number ' + (R.s + 1)}, right: `${w.t} (${w.l})`, you: x.t}); sfx.no(); lives(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); const sa = q.saylate || 'comes later'; $('#tqnote').textContent = `${x.t} ${sa}.`; if (R.one || R.lives <= 0){ R.hold = true; B.forEach(c => { if (R.L[+c.dataset.i] === w) c.classList.add('was'); }); R.to = setTimeout(finish, 1800); } } }); R.pressN = null; }

  function startMap(){ const q = R.q, D = q.draw(); $('#tqst').innerHTML = `<p class="tq-ask big tq-find">Find: <b id="tqwho"></b></p><div class="tq-map ${q.blank ? 'blank' : ''}" id="tqmap"><svg viewBox="${D.box.join(' ')}" preserveAspectRatio="xMidYMid meet">${D.paths}</svg></div><div class="tq-note" id="tqnote"></div>`;
    const svg = $('#tqmap svg'); const next = () => { const x = R.L[R.i]; $('#tqwho').textContent = x.name; $('#tqnote').textContent = ''; svg.querySelectorAll('.hit-no').forEach(e => e.classList.remove('hit-no')); setLimit(q.secs || 12); };
    const show = (c, k) => svg.querySelectorAll(`[data-c="${c}"]`).forEach(e => { e.classList.remove('ok', 'missed'); e.classList.add(k); });
    const done = c => { if (R.hold || R.over) return; const x = R.L[R.i], ok = c === x.c; if (!ok && c && svg.querySelector(`[data-c="${c}"].ok,[data-c="${c}"].missed`)) return; show(x.c, ok ? 'ok' : 'missed'); if (!ok && c) svg.querySelectorAll(`[data-c="${c}"]`).forEach(e => e.classList.add('hit-no')); mark(ok, {q: {q: x.name}, right: x.name, you: c ? (q.places().find(p => p.c === c) || {}).name || 'somewhere else' : 'Out of time'}); if (!ok) $('#tqnote').textContent = c ? `That was ${(q.places().find(p => p.c === c) || {name: 'somewhere else'}).name}.` : 'Out of time.'; onward(ok, next, ok ? 300 : 1500); };
    svg.addEventListener('click', e => { const t = e.target.closest('[data-c]'); if (t) done(t.dataset.c); }); R.timeout = () => done(''); R.pressN = null; next(); }

  function startList(){ const q = R.q, L = R.L; R.left = R.total = q.mins ? q.mins * 60 : Math.max(60, Math.ceil(L.length * 5 / 30) * 30); R.limit = 0; $('#tqtb').classList.add('off');
    $('#tqst').innerHTML = `<div class="tq-entry"><input id="tqin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(q.ph || 'Start typing')}" aria-label="Your answer"><button type="button" id="tqgive">Give up</button></div><div class="tq-note" id="tqnote"></div><ul class="tq-slots ${L.length > 60 ? 'tiny' : ''} ${q.cls || ''}">${L.map(x => `<li>${x.l ? `<i>${esc(x.l)}</i>` : ''}<b></b></li>`).join('')}</ul>`;
    const I = $('#tqin'), li = [...document.querySelectorAll('.tq-slots li')]; let hold = 0; I.focus();
    const take = v => { const h = []; L.forEach((x, i) => { if (!x.got && x.k.includes(v)) h.push(i); }); if (!h.length) return false; const pickd = q.multi ? h : [h[0]]; pickd.forEach(i => { L[i].got = 1; R.s++; li[i].className = 'in'; li[i].querySelector('b').textContent = L[i].t; }); li[pickd[0]].scrollIntoView({block: 'nearest', behavior: 'smooth'}); R.streak++; sfx.ok(); I.value = ''; $('#tqnote').textContent = ''; pips(); if (R.s >= R.N) finish(); return true; };
    /* misspellings count too (js/typo.js); names from the other lists on the page are never taken as a typo */
    const mine = new Set(L.flatMap(x => x.k)), avoid = Object.values(Q).filter(o => o.kind === "list" && o.id !== q.id).flatMap(o => o.items.flatMap(x => x.s.filter((_, i) => !mine.has(x.k[i]))));
    const T = TYPO.make(L.map(x => x.s), {avoid}), near = () => { const v = norm(I.value), i = L.findIndex(x => !x.got && x.k.includes(v)); if (i >= 0) return {i, why: "exact", auto: true, v}; const r = T.find(I.value, i => !!L[i].got); if (r.i >= 0 && r.why !== "have") r.v = L[r.i].k[0]; return r; };
    const claim = r => { if (r.why === "exact") return take(r.v); const x = L[r.i], keep = x.k[0]; return take(q.multi ? keep : (x.k.push("#" + r.i), "#" + r.i)); };
    I.oninput = () => { clearTimeout(hold); const v = norm(I.value); if (!v || R.over) return; const r = near(); if (r.i < 0 || r.why === "have") return;
      if (r.why === "exact" && !L.some(x => !x.got && x.k.some(k => k !== v && k.startsWith(v)) && !x.k.includes(v))) return claim(r);
      hold = setTimeout(() => { if (norm(I.value) !== v || R.over) return; if (r.auto) claim(r); else $("#tqnote").textContent = "Press Enter if that\x27s your answer."; }, TYPO.WAIT); };
    I.onkeydown = e => { if (e.key === "Enter"){ clearTimeout(hold); if (!norm(I.value) || R.over) return; const r = near(); if (r.i >= 0 && r.why !== "have") return claim(r); $("#tqnote").textContent = r.why === "have" ? `You already have ${L[r.i].t}.` : r.why === "close" ? "So close! That could be two of them. Check the spelling." : "Not on the list."; I.classList.remove("shake"); void I.offsetWidth; I.classList.add("shake"); I.select(); } };
    const g = $('#tqgive'); let sure = 0; g.onclick = () => { if (sure) return finish(); sure = 1; g.textContent = 'Sure?'; setTimeout(() => { sure = 0; g.textContent = 'Give up'; }, 2500); I.focus(); }; R.pressN = null; }

  /* ---------- results ---------- */
  function finish(quit){
    if (R.over) return; R.over = true; document.body.classList.remove('tq-on'); clearInterval(R.iv); clearTimeout(R.to); stopTune(); const q = R.q, n = R.N > 1e6 ? 0 : R.N, p = n ? Math.floor(R.s / n * 100) : 0, clean = !R.miss.length && !quit; let isNew = false, sub = '', t = q.kind === 'list' ? R.total - Math.max(0, R.left) : R.t;
    if (q.gaunt){ const g = LS('tqGaunt') || {}, old = g[P().id] || 0; if (R.s > old){ g[P().id] = R.s; LS('tqGaunt', g); isNew = true; } sub = isNew ? 'New record!' : `Your record is ${old}`; }
    else if (q.daily){ const r = PA.record('tq-' + P().id, R.s); sub = r.tries === 1 ? 'Your first go counts most. Come back tomorrow for ten new ones.' : `Best today: ${r.best}/10`; }
    else { const b = BEST[q.id]; let nb = b; if (!b || p > b.p || (p === b.p && t < b.t)){ nb = {p, s: R.s, n, t: Math.round(t), x: b && b.x}; isNew = !!b || p >= 60; } if (R.one && clean && p === 100) nb.x = 1; BEST[q.id] = nb; LS('tqBest', BEST); sub = isNew && b ? 'New best!' : b && nb === b ? `Your best is ${b.s}/${b.n}` : ''; }
    const m = q.gaunt ? 0 : medal({p}), rk = RANKS[P().id][q.gaunt ? Math.min(5, Math.floor(R.s / 6)) : p >= 100 ? 5 : p >= 80 ? 4 : p >= 60 ? 3 : p >= 40 ? 2 : p >= 20 ? 1 : 0], nx = nextOf(q); (m === 3 ? sfx.win : sfx.end)();
    const missList = q.kind === 'list' ? R.L.filter(x => !x.got) : [];
    const html = `<div class="tq-res"><div class="tq-medal m${m}"><span>${n ? `${R.s}<small>/${n}</small>` : R.s}</span></div><h2>${esc(rk)}</h2><p class="tq-ressub">${m ? MED[m] + ' medal. ' : ''}${esc(sub)}</p>
      <div class="tq-stats"><span><small>Time</small><b>${clock(t)}</b></span>${n ? `<span><small>Score</small><b>${p}%</b></span>` : ''}${q.kind === 'list' ? '' : `<span><small>Best run</small><b>${R.top || R.streak}</b></span>`}</div>
      <div class="tq-btns">${q.daily ? '' : `<button type="button" class="tq-go" id="tqagain">${m === 3 ? 'Play again' : 'Try again'}</button>`}${nx ? `<a class="tq-go alt" href="#${nx.id}">Next: ${esc(nx.name)}</a>` : ''}<a class="tq-alt" href="#">All ${esc(subj())} quizzes</a></div>
      ${m < 3 && n && !q.daily ? `<p class="tq-nudge">${m === 2 ? `${n - R.s} away from gold.` : `${Math.ceil(n * (m ? .8 : .6)) - R.s} more for ${m ? 'silver' : 'bronze'}.`}</p>` : m === 3 && !R.one && q.kind !== 'list' && !q.daily ? '<p class="tq-nudge">Perfect. Now try it on One Miss.</p>' : ''}
      <div class="dc-brag" id="tqbrag" hidden></div>
      ${R.miss.length ? `<h3>What you missed</h3><ul class="tq-rev">${R.miss.slice(0, 60).map(x => { const im = x.q.q && x.q.q[0] === '@' ? x.q.q.slice(1).split('~')[0] : x.q.img, tx = im ? '' : x.q.tune ? 'The tune' : x.q.q || x.q.ask || ''; return `<li>${im ? `<img src="img/tq/${im}.webp" alt="">` : ''}<span>${tx ? `<em>${esc(tx)}</em>` : ''}<b>${esc(x.right)}</b><s>${esc(x.you)}</s></span></li>`; }).join('')}</ul>` : ''}
      ${missList.length ? `<h3>The ones you missed</h3><ul class="tq-ml">${missList.map(x => `<li>${x.l ? `<i>${esc(x.l)}</i> ` : ''}${esc(x.t)}</li>`).join('')}</ul>` : ''}</div>`;
    $('#tq').innerHTML = html; const ag = $('#tqagain'); if (ag) ag.onclick = () => begin(q); R.ready = q.daily ? null : q; window.scrollTo(0, 0); if (m === 3) confetti();
    PA.brag($('#tqbrag'), q.gaunt ? `I lasted ${R.s} questions in ${q.name} on ThinkLab Arcade. Beat that.` : `I got ${R.s}/${n} on "${q.name}" on ThinkLab Arcade${m === 3 ? '. Perfect score!' : '. Can you beat it?'}`, PAGES[P().id][1] + '.html#' + q.id); }
  function nextOf(q){ const s = SEC.find(s => s.ids.includes(q.id)); if (!s) return null; let ids = s.ids; const i = ids.indexOf(q.id), L = ids.slice(i + 1).concat(SEC.slice(SEC.indexOf(s) + 1).flatMap(x => x.ids), ids.slice(0, i)); const id = L.find(k => medal(BEST[k]) < 3) || L[0]; return Q[id]; }
  function confetti(){ if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c = document.createElement('canvas'); c.className = 'tq-conf'; document.body.appendChild(c); const W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d'), col = getComputedStyle(document.body).getPropertyValue('--conf').split(','), A = Array.from({length: 130}, () => ({x: W / 2 + (Math.random() - .5) * 240, y: H * .34, vx: (Math.random() - .5) * 15, vy: -Math.random() * 14 - 3, r: Math.random() * 6, s: 5 + Math.random() * 7, c: col[Math.floor(Math.random() * col.length)]})); let k = 0; (function f(){ g.clearRect(0, 0, W, H); for (const a of A){ a.vy += .38; a.vx *= .985; a.x += a.vx; a.y += a.vy; a.r += .15; g.save(); g.translate(a.x, a.y); g.rotate(a.r); g.fillStyle = a.c; g.fillRect(-a.s / 2, -a.s / 2 * Math.cos(a.r * 2), a.s, a.s * Math.cos(a.r * 2)); g.restore(); } if (++k < 150) requestAnimationFrame(f); else c.remove(); })(); }

  /* ---------- page ---------- */
  function route(){ const h = decodeURIComponent(location.hash.slice(1)); if (!R && h && !hub.y) hub.y = window.scrollY; if (h) open(h); else { hub(); hub.y = 0; } }
  function go(){
    const me = P().id; document.body.classList.add('tq-' + me); $('#tqnav').innerHTML = Object.entries(PAGES).map(([k, v]) => `<a href="${v[1]}.html" class="${k === me ? 'on' : ''}"${k === me ? ' aria-current="page"' : ''}>${v[0]}</a>`).join('');
    const s = $('#tqsound'), sy = () => s.textContent = 'Sound: ' + (muted ? 'off' : 'on'); sy(); s.onclick = () => { muted = !muted; LS('tqMute', muted); sy(); if (!muted) sfx.tap(); s.blur(); };
    addEventListener('hashchange', route); $('#tqnav').addEventListener('click', e => { const a = e.target.closest('a.on'); if (a){ e.preventDefault(); location.hash = ''; } });
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || !R) return; if (e.key === 'Escape' && location.hash){ if (R.q && !R.over) $('#tqx').click(); else location.hash = ''; return; } if (e.target.tagName === 'INPUT') return; if (R.over || !R.q) return; if (/^[1-9]$/.test(e.key) && R.pressN && !R.hold){ e.preventDefault(); R.pressN(+e.key - 1); } else if ((e.key === 'Enter' || e.key === ' ') && R.go && R.hold && R.q.kind !== 'order'){ e.preventDefault(); R.go(); } });
    route(); }
  return {add, go, norm, Q, SEC, PAGES, begin, questions, mixed, get R(){ return R; }, finish, set timed(v){ timed = v; }, set mode(v){ mode = v; }, playTune, stopTune};
})();
