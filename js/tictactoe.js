/* Tic-Tac-Toe on squared paper. You are X. Three computer levels (the last one never loses) or two players; the loser starts the next game. Scores are kept per level. */
const $ = id => document.getElementById(id);
const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const LV = {easy: ['Easy', .75], medium: ['Medium', .3], hard: ['Never loses', 0], friend: ['2 players', 0]};   // the number: how often the computer just picks any square
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, put_ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let lv = LV[get('ttLv', '')] ? get('ttLv', '') : 'medium', score = get('ttScore', {}), first = 'X', b, turn, over, fresh = -1, tick = 0, run = 0;
const solo = () => lv !== 'friend', sc = () => score[lv] = score[lv] || {X: 0, O: 0, D: 0};
const lineOf = s => L.find(([x, y, z]) => s[x] && s[x] === s[y] && s[x] === s[z]), win = s => { const l = lineOf(s); return l ? s[l[0]] : s.includes('') ? null : 'draw'; };

/* score for O, sooner wins and later losses first */
function minimax(s, p, d){
  const w = win(s); if (w) return w === 'O' ? 10 - d : w === 'X' ? d - 10 : 0;
  let best = p === 'O' ? -99 : 99;
  for (let i = 0; i < 9; i++) if (!s[i]){ s[i] = p; const v = minimax(s, p === 'O' ? 'X' : 'O', d + 1); s[i] = ''; best = p === 'O' ? Math.max(best, v) : Math.min(best, v); }
  return best;
}
const free = () => b.map((v, k) => v ? -1 : k).filter(k => k >= 0), any = a => a[Math.random() * a.length | 0];
function bestMove(){
  let top = -99, l = [];
  for (const i of free()){ b[i] = 'O'; const v = minimax(b, 'X', 1); b[i] = ''; if (v > top){ top = v; l = [i]; } else if (v === top) l.push(i); }
  return any(l);
}

/* hand-drawn marks: every square has its own small wobble */
const wob = (i, k) => (Math.sin(i * 12.9 + k * 78.2) * 43758.5 % 1) * 5;
function mark(i, v){
  const x = i % 3 * 100, y = (i / 3 | 0) * 100, w = k => wob(i + 1, k), c = i === fresh ? 'new' : '';
  if (v === 'X') return `<path pathLength="1" class="${c}" stroke="#d8342c" stroke-width="9" d="M${x + 24 + w(1)} ${y + 24 + w(2)}Q${x + 52 + w(3)} ${y + 47 + w(4)} ${x + 77 + w(5)} ${y + 77 + w(6)}"/><path pathLength="1" class="${c} b" stroke="#d8342c" stroke-width="9" d="M${x + 77 + w(7)} ${y + 23 + w(8)}Q${x + 48 + w(9)} ${y + 53 + w(10)} ${x + 23 + w(11)} ${y + 78 + w(12)}"/>`;
  return `<path pathLength="1" class="${c}" stroke="#2560c4" stroke-width="9" d="M${x + 56 + w(1)} ${y + 21}C${x + 28 + w(2)} ${y + 16} ${x + 17} ${y + 40 + w(3)} ${x + 22} ${y + 58}C${x + 28} ${y + 86 + w(4)} ${x + 66} ${y + 86} ${x + 77} ${y + 60 + w(5)}C${x + 86} ${y + 34} ${x + 68} ${y + 18} ${x + 48} ${y + 22}"/>`;
}
const GRID = ['M100 6Q97 150 101 294', 'M200 5Q204 140 199 295', 'M5 101Q150 97 295 100', 'M6 199Q140 204 294 200'].map(d => `<path stroke="#33363d" stroke-width="5" d="${d}"/>`).join('');
function render(){
  const w = win(b), l = lineOf(b), mid = i => [i % 3 * 100 + 50, (i / 3 | 0) * 100 + 50]; let end = '';
  if (l){ const [a, z] = [mid(l[0]), mid(l[2])], n = Math.hypot(z[0] - a[0], z[1] - a[1]), dx = (z[0] - a[0]) / n * 34, dy = (z[1] - a[1]) / n * 34; end = `<path pathLength="1" class="line new" stroke="#1d7a3c" stroke-width="8" d="M${a[0] - dx} ${a[1] - dy}L${z[0] + dx} ${z[1] + dy}"/>`; }
  $('tsvg').innerHTML = GRID + b.map((v, i) => v ? mark(i, v) : '').join('') + end; fresh = -1;
  [...$('tg').children].forEach((c, i) => { c.classList.toggle('free', !b[i] && !over && !(solo() && turn === 'O')); c.setAttribute('aria-label', `Square ${i + 1}` + (b[i] ? ', ' + b[i] : '')); });
  $('tm').textContent = w === 'draw' ? any(['A draw. Of course.', 'Nobody wins. Again!', 'A draw. Go again?']) : w ? solo() ? w === 'X' ? run > 1 ? `You win! That's ${run} in a row.` : 'You win!' : 'The computer wins.' : w + ' wins!' : solo() ? turn === 'O' ? 'Computer is thinking…' : 'Your turn' : turn + "'s turn";
  const s = sc(); $('tsx').textContent = s.X; $('tso').textContent = s.O; $('tsd').textContent = s.D; $('tnx').textContent = solo() ? 'You' : 'X'; $('tno').textContent = solo() ? 'Computer' : 'O';
  $('tnew').textContent = over ? 'Next game' : 'Start over';
}
function put(i){
  if (turn === 'X'){ SFX('x1'); SFX('x2', {d: .17}); } else SFX('o');
  b[i] = turn; fresh = i; const w = win(b); if (w && w !== 'draw'){ SFX('line', {d: .34}); if (!solo() || w === 'X') SFX('win', {d: .8}); }
  if (w){ over = true; sc()[w === 'draw' ? 'D' : w]++; put_('ttScore', score); run = w === 'X' ? run + 1 : w === 'O' ? 0 : run; first = w === 'draw' ? first === 'X' ? 'O' : 'X' : w === 'X' ? 'O' : 'X'; }
  else turn = turn === 'X' ? 'O' : 'X';
  render(); think();
}
function think(){ if (over || !solo() || turn !== 'O') return; const t = ++tick; setTimeout(() => { if (t === tick && !over) put(Math.random() < LV[lv][1] ? any(free()) : bestMove()); }, 480); }
function play(i){ if (over){ SFX('page'); return start(); } if (b[i] || solo() && turn === 'O') return; put(i); }
function start(){ tick++; b = Array(9).fill(''); turn = first; over = false; render(); think(); }
function level(k){ lv = k; put_('ttLv', k); first = 'X'; run = 0; [...$('tlvl').children].forEach(x => x.classList.toggle('on', x.dataset.k === k)); start(); }
$('tg').innerHTML = '<button type="button"></button>'.repeat(9); [...$('tg').children].forEach((c, i) => c.onclick = () => play(i));
$('tlvl').innerHTML = Object.keys(LV).map(k => `<button type="button" data-k="${k}">${LV[k][0]}</button>`).join(''); $('tlvl').onclick = e => { const k = e.target.dataset.k; if (k) level(k); };
$('tnew').onclick = () => { SFX('page'); start(); };
addEventListener('keydown', e => { if (/^[1-9]$/.test(e.key)) play([6, 7, 8, 3, 4, 5, 0, 1, 2][e.key - 1]); else if (e.key.toLowerCase() === 'n') start(); });   // the number keys lie like the squares
level(lv);
