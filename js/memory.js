const $ = id => document.getElementById(id);
const grid = $('mg');
/* only symbols that are recognisable at a glance (no doughnut, octopus or fox: the owner found them hard to identify) */
const POOL = ['⭐','❤️','🍎','🚗','🏠','🌙','⚽','🎈','🐶','🐱','🍌','🔑','⏰','🎁','🚀','🍕','🎲','🎸',
              '✈️','🌈','🐟','🍓','⚓','🔔','☂️','🏀','🐸','🦋','👑','💡','❄️','🌳','🌻','🌵'];
/* levels: columns x rows. Each level has more cards than the last */
const LEVELS = [[4, 3], [4, 4], [5, 4], [6, 4], [6, 5], [6, 6]];
let lvl = 0, pairs, first, lock, moves, found, best = {};
try { best = JSON.parse(localStorage.getItem('memoryBest') || '{}'); lvl = Math.min(LEVELS.length - 1, +localStorage.getItem('memoryLevel') || 0); } catch (e) {}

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
  const [cols, rows] = LEVELS[lvl]; pairs = cols * rows / 2;
  const faces = [...POOL].sort(() => Math.random() - .5).slice(0, pairs);
  const deck = [...faces, ...faces].sort(() => Math.random() - .5);
  grid.innerHTML = ''; grid.style.setProperty('--cols', cols);
  moves = found = 0; first = null; lock = false;
  $('mm').textContent = 0; $('mmsg').textContent = ''; $('mnext').hidden = true;
  $('mlvl').textContent = `${lvl + 1}/${LEVELS.length}`; $('mbest').textContent = best[lvl] || '-';
  try { localStorage.setItem('memoryLevel', lvl); } catch (e) {}
  levelButtons();
  deck.forEach(f => {
    const c = document.createElement('button');
    c.className = 'card'; c.dataset.f = f; c.setAttribute('aria-label', 'Hidden card');
    c.innerHTML = `<span class="in" aria-hidden="true"><span class="back"></span><span class="front">${f}</span></span>`;
    c.onclick = () => flip(c); grid.appendChild(c);
  });
}

function flip(c){
  if (lock || c.classList.contains('up')) return;
  c.classList.add('up'); c.setAttribute('aria-label', c.dataset.f);
  if (!first){ first = c; return; }
  moves++; $('mm').textContent = moves;
  if (first.dataset.f === c.dataset.f){
    const a = first; first = null;
    setTimeout(() => { a.classList.add('done'); c.classList.add('done'); }, 250);   // a little pop once the second card has turned
    if (++found === pairs) win();
  } else {
    lock = true; const a = first; first = null;
    setTimeout(() => { a.classList.add('miss'); c.classList.add('miss'); }, 350);   // a quick shake, then both turn back over
    setTimeout(() => {
      [a, c].forEach(x => { x.classList.remove('up', 'miss'); x.setAttribute('aria-label', 'Hidden card'); });
      lock = false;
    }, 900);
  }
}

function win(){
  const isBest = !best[lvl] || moves < best[lvl];
  if (isBest){ best[lvl] = moves; try { localStorage.setItem('memoryBest', JSON.stringify(best)); } catch (e) {} $('mbest').textContent = moves; }
  $('mmsg').textContent = `You cleared level ${lvl + 1} in ${moves} moves!` + (isBest ? ' New best!' : '');
  $('mnext').hidden = lvl === LEVELS.length - 1;
}

$('mnew').onclick = start;
$('mnext').onclick = () => { lvl++; start(); };
start();
