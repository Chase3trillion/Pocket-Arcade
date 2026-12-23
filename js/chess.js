/* Chess Puzzles: Apocalypse Mode (3 misses) and Puzzle Race (3:33, 5 misses). Puzzles get harder as you solve them. */
(() => {
const $ = id => document.getElementById(id);

/* ================= chess rules ================= */
/* squares 0..63: 0 = a8, 7 = h8, 56 = a1, 63 = h1. Pieces are FEN letters, white in capitals. */
const FILES = 'abcdefgh';
const sqName = i => FILES[i & 7] + (8 - (i >> 3));
const sqOf = s => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
const isWhite = ch => ch !== '' && ch === ch.toUpperCase();
function parseFEN(fen){
  const [pos, turn, cas, ep] = fen.split(' '), b = Array(64).fill('');
  let i = 0; for (const ch of pos){ if (ch === '/') continue; if (ch >= '1' && ch <= '8') i += +ch; else b[i++] = ch; }
  return {b, w: turn === 'w', cas: cas === '-' ? '' : cas, ep: ep && ep !== '-' ? sqOf(ep) : -1};
}
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const RO = [[-1, 0], [1, 0], [0, -1], [0, 1]], BI = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const at = (b, r, f) => r >= 0 && r < 8 && f >= 0 && f < 8 ? b[r * 8 + f] : null;
/* is square sq attacked by the given side? */
function attacked(b, sq, byWhite){
  const r = sq >> 3, f = sq & 7, own = ch => ch && isWhite(ch) === byWhite, low = ch => ch.toLowerCase();
  const pr = byWhite ? r + 1 : r - 1;                                   // white pawns attack upward (toward row 0)
  for (const df of [-1, 1]){ const ch = at(b, pr, f + df); if (ch && own(ch) && low(ch) === 'p') return true; }
  for (const [dr, df] of KN){ const ch = at(b, r + dr, f + df); if (ch && own(ch) && low(ch) === 'n') return true; }
  for (const [dr, df] of KG){ const ch = at(b, r + dr, f + df); if (ch && own(ch) && low(ch) === 'k') return true; }
  for (const [dirs, kinds] of [[RO, 'rq'], [BI, 'bq']]) for (const [dr, df] of dirs){
    let rr = r + dr, ff = f + df;
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8){ const ch = b[rr * 8 + ff]; if (ch){ if (own(ch) && kinds.includes(low(ch))) return true; break; } rr += dr; ff += df; }
  }
  return false;
}
const kingSq = (b, white) => b.indexOf(white ? 'K' : 'k');
const inCheck = (st, white) => attacked(st.b, kingSq(st.b, white), !white);
function pseudo(st){
  const out = [], b = st.b, w = st.w, add = (from, to, promo) => out.push({from, to, promo});
  for (let i = 0; i < 64; i++){
    const ch = b[i]; if (!ch || isWhite(ch) !== w) continue;
    const r = i >> 3, f = i & 7, t = ch.toLowerCase();
    const free = (rr, ff) => at(b, rr, ff) === '', enemy = (rr, ff) => { const c = at(b, rr, ff); return c && isWhite(c) !== w; };
    if (t === 'p'){
      const dr = w ? -1 : 1, start = w ? 6 : 1, last = w ? 0 : 7;
      const push = (to) => { if ((to >> 3) === last) for (const p of 'qrbn') add(i, to, p); else add(i, to); };
      if (free(r + dr, f)){ push((r + dr) * 8 + f); if (r === start && free(r + 2 * dr, f)) add(i, (r + 2 * dr) * 8 + f); }
      for (const df of [-1, 1]){ const to = (r + dr) * 8 + f + df; if (f + df < 0 || f + df > 7) continue; if (enemy(r + dr, f + df)) push(to); else if (to === st.ep) add(i, to); }
    } else if (t === 'n' || t === 'k'){
      for (const [dr, df] of t === 'n' ? KN : KG){ const c = at(b, r + dr, f + df); if (c === '' || (c && isWhite(c) !== w)) add(i, (r + dr) * 8 + f + df); }
      if (t === 'k'){
        const home = w ? 60 : 4, K = w ? 'K' : 'k', Q = w ? 'Q' : 'q';
        if (i === home && !attacked(b, home, !w)){
          if (st.cas.includes(K) && !b[home + 1] && !b[home + 2] && b[home + 3] === (w ? 'R' : 'r') && !attacked(b, home + 1, !w) && !attacked(b, home + 2, !w)) add(i, home + 2);
          if (st.cas.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (w ? 'R' : 'r') && !attacked(b, home - 1, !w) && !attacked(b, home - 2, !w)) add(i, home - 2);
        }
      }
    } else {
      const dirs = t === 'r' ? RO : t === 'b' ? BI : RO.concat(BI);
      for (const [dr, df] of dirs){
        let rr = r + dr, ff = f + df;
        while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8){ const c = b[rr * 8 + ff]; if (c === ''){ add(i, rr * 8 + ff); } else { if (isWhite(c) !== w) add(i, rr * 8 + ff); break; } rr += dr; ff += df; }
      }
    }
  }
  return out;
}
/* play a move: a new position, plus what happened (for the animation) */
function play(st, m){
  const b = st.b.slice(), ch = b[m.from], t = ch.toLowerCase(), w = st.w, fx = {cap: b[m.to] !== '', rook: null, epCap: -1};
  b[m.to] = m.promo ? (w ? m.promo.toUpperCase() : m.promo) : ch; b[m.from] = '';
  if (t === 'p' && m.to === st.ep){ fx.epCap = m.to + (w ? 8 : -8); b[fx.epCap] = ''; fx.cap = true; }
  if (t === 'k' && Math.abs(m.to - m.from) === 2){ const rf = m.to > m.from ? m.from + 3 : m.from - 4, rt = m.to > m.from ? m.from + 1 : m.from - 1; b[rt] = b[rf]; b[rf] = ''; fx.rook = [rf, rt]; }
  let cas = st.cas;
  if (t === 'k') cas = cas.replace(w ? /[KQ]/g : /[kq]/g, '');
  const corner = {63: 'K', 56: 'Q', 7: 'k', 0: 'q'};
  for (const s of [m.from, m.to]) if (corner[s]) cas = cas.replace(corner[s], '');
  const ep = t === 'p' && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1;
  return {st: {b, w: !w, cas, ep}, fx};
}
const legal = st => pseudo(st).filter(m => !inCheck(play(st, m).st, st.w));
const uci = m => sqName(m.from) + sqName(m.to) + (m.promo || '');
const fromUci = (st, u) => legal(st).find(m => uci(m) === u);
const isMate = st => inCheck(st, st.w) && legal(st).length === 0;

/* ================= puzzles ================= */
/* Puzzles live in js/chess-pz/NNNN.js, one file per 50 rating points, loaded only when a run gets near that rating (made by tools/lichess/build.js).
   Each line is "FEN,moves,rating" (Lichess format: the first move is the opponent's). A player's seen puzzles are kept in localStorage chessSeen,
   so none comes back until every puzzle of that strength has been played. */
const B0 = 400, B1 = 2850, BSTEP = 50, BANDS = {}, WAIT = {};
const bandOf = r => Math.max(B0, Math.min(B1, Math.floor(r / BSTEP) * BSTEP));
window.CHESS_PZ = (b, txt) => { BANDS[b] = txt.trim().split('\n').map(l => { const [fen, moves, rating] = l.split(','); return {fen, moves: moves.split(' '), rating: +rating}; }); };
function loadBand(b){
  if (BANDS[b]) return Promise.resolve(true);
  return WAIT[b] = WAIT[b] || new Promise(done => { const s = document.createElement('script'); s.src = 'js/chess-pz/' + String(b).padStart(4, '0') + '.js?v=1'; s.onload = () => done(!!BANDS[b]); s.onerror = () => { delete WAIT[b]; s.remove(); done(false); }; document.head.appendChild(s); });
}
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
let SEEN = {}; try { SEEN = JSON.parse(localStorage.getItem('chessSeen')) || {}; } catch (e) {}
const wasSeen = (b, i) => !!(B64.indexOf((SEEN[b] || '')[Math.floor(i / 6)] || 'A') >> (i % 6) & 1);
function setSeen(b, i){
  const s = (SEEN[b] || '').split(''), k = Math.floor(i / 6); while (s.length <= k) s.push('A');
  s[k] = B64[B64.indexOf(s[k]) | 1 << (i % 6)]; SEEN[b] = s.join(''); try { localStorage.setItem('chessSeen', JSON.stringify(SEEN)); } catch (e) {}
}
const MODES = {
  apoc: {name: 'Apocalypse Mode', lives: 3, time: 0, start: 500, step: 60},
  race: {name: 'Puzzle Race', lives: 5, time: 213, start: 500, step: 45}
};
function pickPuzzle(target, used){
  let b = bandOf(target);
  if (!BANDS[b]) b = Object.keys(BANDS).map(Number).sort((x, y) => Math.abs(x - b) - Math.abs(y - b))[0];   // could not load (offline): the nearest strength we have
  if (b === undefined) return null;
  const L = BANDS[b]; let free = []; for (let i = 0; i < L.length; i++) if (!wasSeen(b, i)) free.push(i);
  if (!free.length){ SEEN[b] = ''; free = L.map((_, i) => i).filter(i => !used.has(b + ':' + i)); }              // played every one: start this strength over
  if (!free.length) return null;
  const i = free[Math.floor(Math.random() * free.length)]; used.add(b + ':' + i); setSeen(b, i); return L[i];
}
/* fetch the strengths the next few puzzles will need */
function loadAhead(M, solved, n){ for (let k = 1; k <= n; k++) loadBand(bandOf(M.start + M.step * (solved + k))); }
loadBand(500);

/* ================= sound ================= */
let muted = localStorage.getItem('chessMute') === '1', AC = null;
function ac(){ if (muted) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
function knock(vol, f0){                       // a wooden "clack" for a piece being set down
  const a = ac(); if (!a) return; const t = a.currentTime, n = a.createBufferSource(), buf = a.createBuffer(1, a.sampleRate * .06, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
  const bp = a.createBiquadFilter(), g = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = f0; bp.Q.value = 3; g.gain.value = vol;
  n.buffer = buf; n.connect(bp).connect(g).connect(a.destination); n.start(t);
}
function tone(f, len, type, vol, delay = 0, slide = 1){
  const a = ac(); if (!a) return; const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .05);
}
const sfx = {
  move: () => knock(.9, 1800), cap: () => { knock(1.2, 1100); knock(.6, 2600); },
  good: () => [784, 1047, 1319].forEach((f, i) => tone(f, .22, 'sine', .08, i * .07)),
  bad: () => { tone(220, .35, 'triangle', .1, 0, .7); tone(165, .4, 'triangle', .08, .08, .7); },
  over: () => [523, 440, 349, 262].forEach((f, i) => tone(f, .35, 'triangle', .07, i * .14)),
  start: () => [392, 523, 659].forEach((f, i) => tone(f, .18, 'sine', .07, i * .08))
};
function setSound(){ $('czsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('czsound').onclick = e => { muted = !muted; localStorage.setItem('chessMute', muted ? '1' : '0'); setSound(); e.currentTarget.blur(); };

/* ================= the board ================= */
const board = $('czboard');
let flip = false;                     // true: black at the bottom
const sqEls = [], pieceEls = new Map();
for (let i = 0; i < 64; i++){ const d = document.createElement('div'); d.className = 'cz-sq'; board.appendChild(d); sqEls.push(d); }
const fx = document.createElement('div'); fx.className = 'cz-fxlayer'; board.appendChild(fx);
const view = i => flip ? 63 - i : i;                 // board square -> screen cell
function cellXY(i){ const v = view(i); return [(v & 7) * 12.5, (v >> 3) * 12.5]; }
function layoutSquares(){
  for (let i = 0; i < 64; i++){
    const el = sqEls[view(i)], r = i >> 3, f = i & 7;
    el.className = 'cz-sq ' + ((r + f) % 2 ? 'dk' : 'lt'); el.dataset.sq = i; el.innerHTML = '';
    const vr = view(i) >> 3, vf = view(i) & 7;
    if (vf === 0) el.insertAdjacentHTML('beforeend', `<span class="cz-rk">${8 - r}</span>`);
    if (vr === 7) el.insertAdjacentHTML('beforeend', `<span class="cz-fl">${FILES[f]}</span>`);
  }
}
function placePiece(el, i){ const [x, y] = cellXY(i); el.style.transform = `translate(${x * 8}%, ${y * 8}%)`; el.dataset.sq = i; }
function drawPosition(st){
  pieceEls.forEach(el => el.remove()); pieceEls.clear();
  st.b.forEach((ch, i) => { if (!ch) return; const el = document.createElement('div'); el.className = 'cz-pc'; el.style.backgroundImage = CHESS_PIECES.url(ch); el.dataset.p = ch; placePiece(el, i); board.appendChild(el); pieceEls.set(i, el); });
}
/* animate a move on screen (the position itself is already updated) */
function animateMove(m, eff, newSt){
  const el = pieceEls.get(m.from); if (!el) return drawPosition(newSt);
  const victim = pieceEls.get(eff.epCap >= 0 ? eff.epCap : m.to);
  if (victim && victim !== el){ victim.classList.add('gone'); setTimeout(() => victim.remove(), 220); }
  pieceEls.delete(m.from); if (eff.epCap >= 0) pieceEls.delete(eff.epCap); pieceEls.set(m.to, el);
  el.classList.add('moving'); placePiece(el, m.to); setTimeout(() => el.classList.remove('moving'), 260);
  if (m.promo) setTimeout(() => { el.style.backgroundImage = CHESS_PIECES.url(newSt.b[m.to]); }, 200);
  if (eff.rook){ const rk = pieceEls.get(eff.rook[0]); if (rk){ pieceEls.delete(eff.rook[0]); pieceEls.set(eff.rook[1], rk); rk.classList.add('moving'); placePiece(rk, eff.rook[1]); setTimeout(() => rk.classList.remove('moving'), 260); } }
  (eff.cap ? sfx.cap : sfx.move)();
}
function mark(cls, sqs){ sqEls.forEach(e => e.classList.remove(cls)); sqs.forEach(i => sqEls[view(i)].classList.add(cls)); }
function showDots(moves){
  sqEls.forEach(e => { e.classList.remove('dot', 'ring'); });
  moves.forEach(m => sqEls[view(m.to)].classList.add(pos.b[m.to] ? 'ring' : 'dot'));
}
/* puzzle solved: the last square glows faint green and a green check in a circle pops up in its corner */
function solvedMark(i){
  sqEls[view(i)].classList.add('won');
  const [x, y] = cellXY(i), d = document.createElement('div');
  d.className = 'cz-check'; d.style.left = x + '%'; d.style.top = y + '%';
  d.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d="M6.5 12.5l3.6 3.6 7.4-8"/></svg>';
  fx.appendChild(d);
}
function clearSolved(){ sqEls.forEach(e => e.classList.remove('won')); fx.querySelectorAll('.cz-check').forEach(e => e.remove()); }
function flash(i, cls){ const [x, y] = cellXY(i); const d = document.createElement('div'); d.className = 'cz-flash ' + cls; d.style.left = x + '%'; d.style.top = y + '%'; fx.appendChild(d); setTimeout(() => d.remove(), 900); }

/* ================= game state ================= */
let mode = null, G = null, pos = null, pz = null, step = 0, busy = true, sel = -1, timer = 0;
const best = (() => { try { return JSON.parse(localStorage.getItem('chessBest') || '{}'); } catch (e) { return {}; } })();
/* the info panel beside the board */
const DIFF = r => r < 800 ? 'Beginner' : r < 1200 ? 'Easy' : r < 1600 ? 'Club player' : r < 2000 ? 'Strong' : r < 2400 ? 'Expert' : 'Master';
function setStats(){
  $('czstreak').textContent = G && mode ? G.streak : '–';
  $('czhard').textContent = G && mode && G.topRating ? G.topRating : '–';
  $('czbest').textContent = mode ? (best[mode] || 0) : '–';
}
function drawRun(){
  $('czrun').innerHTML = G && mode ? G.hist.map((v, i) => `<i class="${v ? '' : 'x'}${i === G.hist.length - 1 ? ' new' : ''}" title="Puzzle ${i + 1}: ${v ? 'solved' : 'missed'}"></i>`).join('') : '';
}
function setPuzzleInfo(){
  if (!pz){ ['czpnum', 'czrating', 'czturn', 'czfind'].forEach(id => $(id).textContent = '–'); $('czdiff').textContent = ''; $('czdiffbar').style.width = '100%'; return; }
  $('czpnum').textContent = '#' + (G.solved + G.miss + 1);
  $('czrating').textContent = pz.rating; $('czdiff').textContent = DIFF(pz.rating);
  $('czdiffbar').style.width = (100 - Math.max(3, Math.min(100, (pz.rating - 400) / 2600 * 100))) + '%';
  $('czturn').textContent = '…'; $('czfind').textContent = Math.floor(pz.moves.length / 2);
}
function showMenu(){
  mode = null; clearInterval(timer); busy = true;
  $('czmenu').hidden = false; $('czover').hidden = true;
  $('czbesta').textContent = best.apoc ? 'Best: ' + best.apoc + ' solved' : '';
  $('czbestr').textContent = best.race ? 'Best: ' + best.race + ' solved' : '';
  $('czmode').textContent = 'Chess Puzzles'; $('czmodesub').textContent = 'Pick a game on the board.'; $('czclock').textContent = ''; $('czclock').hidden = true; $('czscore').textContent = '0';
  $('czstrikes').innerHTML = ''; $('czmsg').textContent = ''; pz = null; setPuzzleInfo(); setStats(); drawRun();
  flip = false; clearSolved(); layoutSquares(); pos = parseFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); drawPosition(pos);
  mark('last', []); mark('chk', []); showDots([]);
}
function begin(m){
  ac(); sfx.start();
  mode = m; const M = MODES[m];
  G = {solved: 0, miss: 0, used: new Set(), t0: performance.now(), left: M.time, topRating: 0, streak: 0, hist: []};
  $('czmenu').hidden = true; $('czover').hidden = true; $('czmode').textContent = M.name;
  drawStrikes(); $('czscore').textContent = '0'; setStats(); drawRun();
  $('czmodesub').textContent = m === 'apoc' ? 'No clock. Three misses and it’s over.' : '3:33 on the clock. Five misses and you’re out.';
  $('czclock').hidden = !M.time;
  clearInterval(timer);
  if (M.time){ G.end = performance.now() + M.time * 1000; tick(); timer = setInterval(tick, 200); } else $('czclock').textContent = '';
  nextPuzzle();
}
function tick(){
  const left = Math.max(0, Math.ceil((G.end - performance.now()) / 1000));
  $('czclock').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  $('czclock').classList.toggle('low', left <= 30);
  if (left <= 0) gameOver('Time!');
}
function drawStrikes(){
  const M = MODES[mode]; let h = '';
  for (let i = 0; i < M.lives; i++) h += `<span class="cz-x${i < G.miss ? ' on' : ''}">✕</span>`;
  $('czstrikes').innerHTML = h;
}
async function nextPuzzle(){
  const M = MODES[mode], run = G, target = M.start + M.step * G.solved; busy = true;
  if (!BANDS[bandOf(target)]){ $('czmsg').textContent = 'Setting up the board…'; const t = performance.now(); await loadBand(bandOf(target)); if (G !== run || !mode) return; if (M.time) G.end += performance.now() - t; }   // waiting never costs race time
  loadAhead(M, G.solved, 3);
  pz = pickPuzzle(target, G.used);
  if (!pz){ $('czmsg').textContent = 'The puzzles could not be loaded. Check your connection, then try again.'; clearInterval(timer); return; }
  pos = parseFEN(pz.fen); step = 0; sel = -1;
  flip = pos.w;                                        // the opponent moves first, so you play the other colour
  clearSolved(); layoutSquares(); drawPosition(pos); mark('last', []); mark('chk', []); showDots([]);
  setPuzzleInfo();
  $('czmsg').textContent = ''; busy = true;
  setTimeout(() => { if (!mode || G !== run) return; opponentMove(); }, 500);
}
function doMove(m){
  const r = play(pos, m); animateMove(m, r.fx, r.st); pos = r.st;
  mark('last', [m.from, m.to]);
  mark('chk', inCheck(pos, pos.w) ? [kingSq(pos.b, pos.w)] : []);
}
function opponentMove(){
  const m = fromUci(pos, pz.moves[step]); if (!m){ console.warn('bad puzzle', pz); nextPuzzle(); return; }
  doMove(m); step++;
  busy = false;
  $('czmsg').innerHTML = `Your move: <b>${pos.w ? 'White' : 'Black'}</b> to play`; $('czturn').textContent = pos.w ? 'White' : 'Black';
}
function playerMove(m){
  busy = true; sel = -1; showDots([]); mark('sel', []);
  const want = pz.moves[step], u = uci(m), after = play(pos, m).st;
  const right = u === want || (isMate(after));          // every puzzle has one answer (tools/lichess/check.js); a mate would still count
  doMove(m);
  if (right){
    step++;
    if (step >= pz.moves.length || isMate(pos)){ solved(m.to); return; }
    opponentMove();                                    // right move: the computer answers straight away (owner asked)
  } else missed(m, want);
}
function solved(sq){ const run = G;
  G.solved++; G.topRating = Math.max(G.topRating, pz.rating); G.streak++; G.hist.push(1); setStats(); drawRun();
  $('czscore').textContent = G.solved; $('czscore').parentNode.classList.remove('bump'); void $('czscore').offsetWidth; $('czscore').parentNode.classList.add('bump');
  solvedMark(sq); sfx.good(); $('czmsg').innerHTML = '<b class="cz-good">Correct!</b>';
  setTimeout(() => { if (mode && G === run) nextPuzzle(); }, 450); // short pause, then the next puzzle (owner asked for quicker)
}
function missed(m, want){ const run = G;
  G.miss++; G.streak = 0; G.hist.push(0); setStats(); drawRun(); drawStrikes(); sfx.bad(); flash(m.to, 'bad');
  board.classList.remove('shake'); void board.offsetWidth; board.classList.add('shake');
  $('czmsg').innerHTML = '<b class="cz-bad">Not the right move.</b>';
  const back = pos;
  setTimeout(() => {                                   // take the wrong move back and show the right one
    if (!mode || G !== run) return;
    const prev = parseFEN(pz.fen); let st = prev;
    for (let k = 0; k < step; k++){ st = play(st, fromUci(st, pz.moves[k])).st; }
    pos = st; drawPosition(pos); mark('last', []); mark('chk', inCheck(pos, pos.w) ? [kingSq(pos.b, pos.w)] : []);
    const good = fromUci(pos, want);
    setTimeout(() => {
      if (!mode || G !== run) return;
      if (good){ doMove(good); flash(good.to, 'show'); $('czmsg').innerHTML = 'The answer was <b>' + sqName(good.from) + ' → ' + sqName(good.to) + '</b>'; }
      if (G.miss >= MODES[mode].lives) setTimeout(() => gameOver(mode === 'apoc' ? 'The end of the world' : 'Too many misses'), 1300);
      else setTimeout(() => { if (mode && G === run) nextPuzzle(); }, 1700);
    }, 350);
  }, 750);
}
function gameOver(title){
  if (!mode || $('czover').hidden === false) return;
  clearInterval(timer); busy = true; sfx.over();
  const k = mode, isBest = G.solved > (best[k] || 0);
  if (isBest){ best[k] = G.solved; try { localStorage.setItem('chessBest', JSON.stringify(best)); } catch (e) {} }
  setStats(); $('czovert').textContent = title;
  $('czres').innerHTML = `<li>Puzzles solved <b>${G.solved}</b></li><li>Hardest solved <b>${G.topRating || '–'}</b></li>` +
    (k === 'race' ? `<li>Time used <b>${fmt(Math.min(213, (performance.now() - G.t0) / 1000))}</b></li>` : '') +
    `<li>Best ${isBest && G.solved ? '<span class="cz-new">New best!</span>' : ''} <b>${best[k] || 0}</b></li>`;
  $('czover').hidden = false; G.lastMode = k;
  const btns = $('czover').querySelectorAll('button'); btns.forEach(b => b.disabled = true); setTimeout(() => btns.forEach(b => b.disabled = false), 700);
}
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
$('czapoc').onclick = () => begin('apoc');
$('czrace').onclick = () => begin('race');
$('czagain').onclick = () => begin(G.lastMode || 'apoc');
$('czmenubtn').onclick = showMenu;

/* ================= moving pieces: drag, or click then click ================= */
const sqAt = (x, y) => { const r = board.getBoundingClientRect(); const c = Math.floor((x - r.left) / r.width * 8), rw = Math.floor((y - r.top) / r.height * 8); if (c < 0 || c > 7 || rw < 0 || rw > 7) return -1; return flip ? 63 - (rw * 8 + c) : rw * 8 + c; };
const mine = i => pos && pos.b[i] && isWhite(pos.b[i]) === pos.w;
let drag = null;
function select(i){ sel = i; mark('sel', i >= 0 ? [i] : []); showDots(i >= 0 ? legal(pos).filter(m => m.from === i) : []); }
function tryMove(from, to){
  const ms = legal(pos).filter(m => m.from === from && m.to === to); if (!ms.length) return false;
  if (ms.length > 1 && ms[0].promo){ askPromo(ms, to); return true; }
  playerMove(ms[0]); return true;
}
function askPromo(ms, to){
  const p = $('czpromo'), [x, y] = cellXY(to), w = pos.w; busy = true;
  p.innerHTML = ''; p.style.left = x + '%'; p.style.top = (y > 40 ? y - 37.5 : y) + '%'; p.hidden = false;
  const order = y > 40 ? 'nbrq' : 'qrbn';
  for (const k of order){ const b = document.createElement('button'); b.style.backgroundImage = CHESS_PIECES.url(w ? k.toUpperCase() : k); b.setAttribute('aria-label', {q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight'}[k]);
    b.onclick = () => { p.hidden = true; busy = false; playerMove(ms.find(m => m.promo === k)); }; p.appendChild(b); }
}
board.addEventListener('pointerdown', e => {
  if (busy || !mode) return;
  const i = sqAt(e.clientX, e.clientY); if (i < 0) return;
  if (sel >= 0 && sel !== i && !mine(i)){ if (tryMove(sel, i)) return; select(-1); return; }
  if (!mine(i)){ select(-1); return; }
  e.preventDefault(); const was = sel === i; select(i);
  const el = pieceEls.get(i); if (!el) return;
  drag = {i, el, x0: e.clientX, y0: e.clientY, moved: false, was}; board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag.moved = true; drag.el.classList.add('drag');
  const r = board.getBoundingClientRect(), [x, y] = cellXY(drag.i);
  drag.el.style.transform = `translate(calc(${x * 8}% + ${dx / (r.width / 8) * 100}%), calc(${y * 8}% + ${dy / (r.height / 8) * 100}%)) scale(1.12)`;
});
board.addEventListener('pointerup', e => {
  if (!drag) return; const d = drag; drag = null; d.el.classList.remove('drag');
  const to = sqAt(e.clientX, e.clientY);
  if (d.moved){ if (to >= 0 && to !== d.i && tryMove(d.i, to)) return; placePiece(d.el, d.i); }
  else if (d.was) select(-1);                         // clicking the chosen piece again hides its moves (owner asked)
});

/* ================= sizing ================= */
function size(){                                       // board as big as the screen allows; info boxes left, info panel right
  const vw = document.documentElement.clientWidth, L = $('czlayout');
  const top = L.getBoundingClientRect().top + window.scrollY, H = (window.innerHeight - top - 46) / 1.056;
  const SIDE = 250, GAP = 24, PAD = 40, zOf = s => Math.max(1, Math.min(1.35, s / 600));
  const fit = (side, z) => Math.min(H, (vw - PAD - 2 * Math.max(side, 280 * z) - 2 * GAP) / 1.056);   // board centred: room for the wider column on both sides
  let cls = '', s = fit(SIDE, 1.35); s = fit(SIDE, zOf(s));          // panel width depends on the board size
  if (s < 440){ s = fit(0, 1.35); s = fit(0, zOf(s)); cls = 'stack-side'; }
  if (s < 360){ s = Math.min(640, (vw - 24) / 1.056); cls = 'stack-side stack-all'; }
  s = Math.max(256, Math.floor(s / 8) * 8);
  L.style.setProperty('--bs', s + 'px'); $('czwrap').style.setProperty('--bs', s + 'px');
  L.className = 'cz-layout ' + cls;
  // the info panel grows with the board (up to 1.35x) and is as tall as the board's frame (taller only if its text needs it)
  const info = $('czinfo'), all = cls.includes('stack-all'), z = all ? 1 : zOf(s);
  info.style.zoom = z; info.style.height = all ? '' : 'auto'; info.style.minHeight = all ? '' : (s * 1.056 / z) + 'px';
}window.addEventListener('resize', size);
setSound(); size(); showMenu();
window.CZ = {parseFEN, drawPosition, legal, play, uci, fromUci, isMate, BANDS, loadBand, pickPuzzle, MODES, get state(){ return {mode, G, pos, pz, step, busy}; }, begin, playerMove};
})();
