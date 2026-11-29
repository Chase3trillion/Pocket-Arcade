const $ = id => document.getElementById(id);
const grid = $('mg'), faces = ['🐙','🚀','🍕','🎲','🦊','🌵','🎸','🍩'];
let first, lock, moves, found;

function start(){
  const deck = [...faces, ...faces].sort(() => Math.random() - .5);
  grid.innerHTML = ''; moves = found = 0; first = null; lock = false;
  $('mm').textContent = 0; $('mmsg').textContent = '';
  deck.forEach(f => {
    const c = document.createElement('button');
    c.className = 'card'; c.dataset.f = f; c.setAttribute('aria-label', 'Hidden card');
    c.onclick = () => flip(c); grid.appendChild(c);
  });
}

function flip(c){
  if (lock || c.classList.contains('up')) return;
  c.classList.add('up'); c.textContent = c.dataset.f; c.setAttribute('aria-label', c.dataset.f);
  if (!first){ first = c; return; }
  moves++; $('mm').textContent = moves;
  if (first.dataset.f === c.dataset.f){
    first.classList.add('done'); c.classList.add('done'); first = null;
    if (++found === faces.length) $('mmsg').textContent = `You cleared the board in ${moves} moves!`;
  } else {
    lock = true; const a = first; first = null;
    setTimeout(() => {
      [a, c].forEach(x => { x.classList.remove('up'); x.textContent = ''; x.setAttribute('aria-label', 'Hidden card'); });
      lock = false;
    }, 800);
  }
}

$('mnew').onclick = start;
start();
