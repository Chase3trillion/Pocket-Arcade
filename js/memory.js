const $ = id => document.getElementById(id);
const grid = $('mg');

/* simple flat symbols, drawn here so they look the same on every computer.
   The owner asked for no animals, food, rainbow or gift box, and nothing in the puffy 3D emoji style */
const S = (c, body) => `<svg viewBox="0 0 100 100" fill="${c}">${body}</svg>`;
const ICONS = {
  star:     S('#f5b400', '<polygon points="50,6 61.8,35.8 93,37 69,57.2 77,88 50,71 23,88 31,57.2 7,37 38.2,35.8" stroke="#f5b400" stroke-width="4" stroke-linejoin="round"/>'),
  heart:    S('#e03131', '<path d="M50 90C20 68 7 52 7 34C7 19 18 9 31 9C40 9 47 14 50 22C53 14 60 9 69 9C82 9 93 19 93 34C93 52 80 68 50 90Z"/>'),
  divide:   S('#1c7ed6', '<circle cx="50" cy="20" r="10"/><rect x="8" y="43" width="84" height="14" rx="7"/><circle cx="50" cy="80" r="10"/>'),
  dice:     S('#7048e8', '<rect x="8" y="8" width="84" height="84" rx="18"/><g fill="#fff"><circle cx="29" cy="29" r="8"/><circle cx="71" cy="29" r="8"/><circle cx="50" cy="50" r="8"/><circle cx="29" cy="71" r="8"/><circle cx="71" cy="71" r="8"/></g>'),
  plus:     S('#0ca678', '<rect x="40" y="8" width="20" height="84" rx="8"/><rect x="8" y="40" width="84" height="20" rx="8"/>'),
  moon:     S('#364fc7', '<path d="M45.8 10.2A40 40 0 1 0 87.5 63.8A34 34 0 0 1 45.8 10.2Z"/>'),
  sun:      S('#fd7e14', '<circle cx="50" cy="50" r="21"/>' + [0,45,90,135,180,225,270,315].map(a => `<rect x="45" y="3" width="10" height="17" rx="5" transform="rotate(${a} 50 50)"/>`).join('')),
  bolt:     S('#fab005', '<polygon points="60,4 18,58 46,58 36,96 82,40 54,40" stroke="#fab005" stroke-width="4" stroke-linejoin="round"/>'),
  note:     S('#c2255c', '<ellipse cx="28" cy="76" rx="15" ry="11" transform="rotate(-20 28 76)"/><ellipse cx="74" cy="66" rx="15" ry="11" transform="rotate(-20 74 66)"/><rect x="35" y="22" width="8" height="54"/><rect x="81" y="12" width="8" height="54"/><polygon points="35,20 89,8 89,24 35,36"/>'),
  key:      S('#e0a100', '<circle cx="27" cy="50" r="16" fill="none" stroke="#e0a100" stroke-width="11"/><rect x="41" y="44" width="52" height="12" rx="3"/><rect x="71" y="52" width="9" height="17" rx="2"/><rect x="84" y="52" width="9" height="21" rx="2"/>'),
  umbrella: S('#e64980', '<path d="M50 50V80A9 9 0 0 1 32 80" fill="none" stroke="#495057" stroke-width="7" stroke-linecap="round"/><path d="M6 52A44 44 0 0 1 94 52Z"/><rect x="47" y="2" width="6" height="8" rx="3"/>'),
  anchor:   S('#1864ab', '<g fill="none" stroke="#1864ab" stroke-width="8" stroke-linecap="round"><circle cx="50" cy="15" r="9"/><path d="M50 24V89M32 37H68M15 60C18 80 34 89 50 89C66 89 82 80 85 60"/></g><polygon points="5,64 15,48 25,64"/><polygon points="75,64 85,48 95,64"/>'),
  house:    S('#d9480f', '<polygon points="50,8 94,48 81,48 81,90 19,90 19,48 6,48" stroke="#d9480f" stroke-width="4" stroke-linejoin="round"/><rect x="41" y="60" width="18" height="30" rx="2" fill="#fff"/>'),
  check:    S('#2b8a3e', '<path d="M14 54L39 79L86 22" fill="none" stroke="#2b8a3e" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>'),
  cloud:    S('#4dabf7', '<circle cx="32" cy="60" r="20"/><circle cx="55" cy="45" r="27"/><circle cx="76" cy="62" r="17"/><rect x="32" y="58" width="44" height="21"/>'),
  snow:     S('#339af0', '<g fill="none" stroke="#339af0" stroke-width="8" stroke-linecap="round">' + [0,60,120].map(a => `<path transform="rotate(${a} 50 50)" d="M50 7V93M38 14L50 26L62 14M38 86L50 74L62 86"/>`).join('') + '</g>'),
  bulb:     S('#fcc419', '<circle cx="50" cy="40" r="30"/><rect x="36" y="62" width="28" height="12" fill="#fcc419"/><rect x="36" y="76" width="28" height="7" rx="3" fill="#868e96"/><rect x="40" y="85" width="20" height="8" rx="4" fill="#868e96"/>'),
  arrow:    S('#12b886', '<polygon points="8,38 52,38 52,14 94,50 52,86 52,62 8,62" stroke="#12b886" stroke-width="4" stroke-linejoin="round"/>'),
  spade:    S('#212529', '<path d="M50 6C40 26 10 40 10 61C10 75 22 83 34 81C42 80 46 75 48 71L42 94H58L52 71C54 75 58 80 66 81C78 83 90 75 90 61C90 40 60 26 50 6Z"/>'),
  club:     S('#212529', '<circle cx="50" cy="28" r="18"/><circle cx="29" cy="59" r="18"/><circle cx="71" cy="59" r="18"/><circle cx="50" cy="52" r="12"/><polygon points="46,56 54,56 60,94 40,94"/>'),
  diamond:  S('#e03131', '<polygon points="50,5 86,50 50,95 14,50"/>'),
  crown:    S('#f59f00', '<polygon points="10,78 12,26 32,52 50,16 68,52 88,26 90,78" stroke="#f59f00" stroke-width="4" stroke-linejoin="round"/><rect x="10" y="78" width="80" height="13" rx="3"/>'),
  clock:    S('#495057', '<circle cx="50" cy="50" r="40" fill="#fff" stroke="#495057" stroke-width="8"/><path d="M50 50V24M50 50L68 60" stroke="#495057" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="6"/>'),
  smile:    S('#fcc419', '<circle cx="50" cy="50" r="43"/><circle cx="35" cy="40" r="6" fill="#343a40"/><circle cx="65" cy="40" r="6" fill="#343a40"/><path d="M30 58Q50 80 70 58" fill="none" stroke="#343a40" stroke-width="7" stroke-linecap="round"/>'),
  flag:     S('#f03e3e', '<rect x="14" y="6" width="8" height="88" rx="3" fill="#495057"/><path d="M22 12H86L72 32L86 52H22Z"/>'),
  mail:     S('#4263eb', '<rect x="8" y="22" width="84" height="56" rx="8"/><path d="M15 29L50 56L85 29" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
  lock:     S('#5c7cfa', '<path d="M31 46V32A19 19 0 0 1 69 32V46" fill="none" stroke="#868e96" stroke-width="10"/><rect x="18" y="44" width="64" height="48" rx="9"/><circle cx="50" cy="63" r="7" fill="#fff"/><rect x="47" y="65" width="6" height="14" rx="3" fill="#fff"/>'),
  question: S('#7048e8', '<path d="M31 34A19 19 0 1 1 58 51C52 55 50 58 50 66" fill="none" stroke="#7048e8" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="85" r="8"/>'),
  search:   S('#343a40', '<circle cx="41" cy="41" r="27" fill="#d0ebff" stroke="#343a40" stroke-width="10"/><path d="M61 61L88 88" stroke="#343a40" stroke-width="14" stroke-linecap="round"/>'),
  drop:     S('#228be6', '<path d="M50 6C50 6 18 46 18 64A32 32 0 0 0 82 64C82 46 50 6 50 6Z"/>'),
  triangle: S('#20c997', '<polygon points="50,12 90,84 10,84" stroke="#20c997" stroke-width="10" stroke-linejoin="round"/>')
};
const POOL = Object.keys(ICONS);

/* levels: columns x rows. Each level has more cards than the last */
const LEVELS = [[4, 3], [4, 4], [5, 4], [6, 4], [6, 5], [6, 6]];
const PAR = n => Math.round(n * 2.5);   // seconds: finish under this for a speed bonus
const BONUS = 20;                      // speed bonus points for every second under par
let lvl = 0, pairs, first, lock, moves, found, score, streak, t0, tick, peek = [], best = {};
try { best = JSON.parse(localStorage.getItem('memoryBestScore') || '{}'); lvl = Math.min(LEVELS.length - 1, +localStorage.getItem('memoryLevel') || 0); } catch (e) {}

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const secs = () => t0 ? Math.floor((performance.now() - t0) / 1000) : 0;

function levelButtons(){
  $('mlv').innerHTML = '';
  LEVELS.forEach(([c, r], i) => {
    const b = document.createElement('button');
    b.className = 'btn lv' + (i === lvl ? ' on' : ''); b.textContent = i + 1;
    b.title = `Level ${i + 1}: ${c * r} cards`; b.setAttribute('aria-label', b.title);
    b.onclick = () => { lvl = i; start(); };
    $('mlv').appendChild(b);
  });
}

function start(){
  peek.forEach(clearTimeout); peek = []; clearInterval(tick); t0 = 0;
  const [cols, rows] = LEVELS[lvl], n = cols * rows; pairs = n / 2;
  const faces = [...POOL].sort(() => Math.random() - .5).slice(0, pairs);
  const deck = [...faces, ...faces].sort(() => Math.random() - .5);
  grid.innerHTML = ''; grid.style.setProperty('--cols', cols);
  moves = found = score = streak = 0; first = null; lock = true;
  $('mm').textContent = 0; $('msc').textContent = 0; $('mt').textContent = '0:00'; $('mnext').hidden = true;
  $('mlvl').textContent = `${lvl + 1}/${LEVELS.length}`; $('mbest').textContent = best[lvl] || '-';
  $('mpar').innerHTML = `Finish in under <strong>${clock(PAR(n))}</strong> for a speed bonus`;
  combo(0);
  try { localStorage.setItem('memoryLevel', lvl); } catch (e) {}
  levelButtons();
  deck.forEach(f => {
    const c = document.createElement('button');
    c.className = 'card'; c.dataset.f = f; c.setAttribute('aria-label', 'Hidden card');
    c.innerHTML = `<span class="in" aria-hidden="true"><span class="back"></span><span class="front">${ICONS[f]}</span></span>`;
    c.onclick = () => flip(c); grid.appendChild(c);
  });
  /* the sneak peek: every card turns up for a very short moment, then the clock starts */
  const cards = [...grid.children], look = 900 + n * 25;
  $('mmsg').textContent = 'Quick, take a peek!'; peek.push(setTimeout(() => SFX('deal'), 250));
  peek.push(setTimeout(() => cards.forEach(c => c.classList.add('up')), 250));
  peek.push(setTimeout(() => cards.forEach(c => c.classList.remove('up')), 250 + 300 + look));
  peek.push(setTimeout(() => {
    lock = false; $('mmsg').textContent = ''; t0 = performance.now();
    tick = setInterval(() => $('mt').textContent = clock(secs()), 250);
  }, 250 + 300 + look + 300));
}

function combo(k){
  const el = $('mcombo');
  if (k < 2){ el.classList.remove('show'); return; }
  el.textContent = `Combo x${k}!`;
  el.classList.remove('show', 'bump'); void el.offsetWidth; el.classList.add('show', 'bump');
}

function float(card, text){                               // "+150" rises out of the matched card and fades
  const f = document.createElement('span');
  f.className = 'mfloat'; f.textContent = text; card.appendChild(f);
  setTimeout(() => f.remove(), 1000);
}

function flip(c){
  if (lock || c.classList.contains('up')) return;
  c.classList.add('up'); SFX('flip'); c.setAttribute('aria-label', c.dataset.f);
  if (!first){ first = c; return; }
  moves++; $('mm').textContent = moves;
  if (first.dataset.f === c.dataset.f){
    const a = first; first = null;
    streak++; const pts = 100 + 50 * (streak - 1);            // matches in a row are worth more and more
    score += pts; $('msc').textContent = score;
    setTimeout(() => { SFX('pair'); a.classList.add('done'); c.classList.add('done'); float(c, '+' + pts); combo(streak); }, 250);
    if (++found === pairs) win();
  } else {
    lock = true; const a = first; first = null;
    streak = 0; combo(0);
    setTimeout(() => { a.classList.add('miss'); c.classList.add('miss'); }, 350);   // a quick shake, then both turn back over
    setTimeout(() => {
      SFX('back'); [a, c].forEach(x => { x.classList.remove('up', 'miss'); x.setAttribute('aria-label', 'Hidden card'); });
      lock = false;
    }, 900);
  }
}

function win(){
  clearInterval(tick);
  const t = secs(), par = PAR(pairs * 2), bonus = Math.max(0, par - t) * BONUS;
  $('mt').textContent = clock(t);
  score += bonus;
  setTimeout(() => {
    SFX('win'); $('msc').textContent = score;
    const isBest = !best[lvl] || score > best[lvl];
    if (isBest){ best[lvl] = score; try { localStorage.setItem('memoryBestScore', JSON.stringify(best)); } catch (e) {} $('mbest').textContent = score; }
    $('mmsg').textContent = `Level ${lvl + 1} cleared in ${clock(t)} and ${moves} moves. ` +
      (bonus ? `Speed bonus +${bonus}! ` : '') + `Score ${score}` + (isBest ? ', a new best!' : '');
    $('mnext').hidden = lvl === LEVELS.length - 1;
  }, 700);
}

$('mnew').onclick = start;
$('mnext').onclick = () => { lvl++; start(); };
start();
