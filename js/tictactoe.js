const $ = id => document.getElementById(id);
const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let b, turn, over, solo = true;

const win = s => {
  for (const [x,y,z] of L) if (s[x] && s[x] === s[y] && s[x] === s[z]) return s[x];
  return s.includes('') ? null : 'draw';
};

// The computer plays O. A higher score is better for O.
function minimax(s, p){
  const w = win(s);
  if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0;
  let best = p === 'O' ? -2 : 2;
  for (let i = 0; i < 9; i++) if (!s[i]){
    s[i] = p; const v = minimax(s, p === 'O' ? 'X' : 'O'); s[i] = '';
    best = p === 'O' ? Math.max(best, v) : Math.min(best, v);
  }
  return best;
}

function bestMove(){
  let bi = -1, bv = -2;
  for (let i = 0; i < 9; i++) if (!b[i]){
    b[i] = 'O'; const v = minimax(b, 'X'); b[i] = '';
    if (v > bv){ bv = v; bi = i; }
  }
  return bi;
}

function start(){ b = Array(9).fill(''); turn = 'X'; over = false; render(); }

function render(){
  $('tg').innerHTML = '';
  b.forEach((v, i) => {
    const c = document.createElement('button');
    c.className = 'cell ' + v; c.textContent = v;
    c.setAttribute('aria-label', `Square ${i+1}` + (v ? ', ' + v : ''));
    c.onclick = () => play(i); $('tg').appendChild(c);
  });
  const w = win(b);
  $('tm').textContent = w
    ? (w === 'draw' ? "It's a draw." : (solo && w === 'O' ? 'The computer wins.' : w + ' wins!'))
    : (solo && turn === 'O' ? 'Computer is thinking…' : turn + "'s turn");
}

function put(i){
  b[i] = turn;
  if (win(b)) over = true; else turn = turn === 'X' ? 'O' : 'X';
  render();
}

function play(i){
  if (over || b[i] || (solo && turn === 'O')) return;
  put(i);
  if (!over && solo) setTimeout(() => {
    if (over || turn !== 'O') return;
    const free = b.map((v, k) => v ? -1 : k).filter(k => k >= 0);
    // 1 in 4 moves is random, so the computer can be beaten
    put(Math.random() < .25 ? free[Math.random()*free.length|0] : bestMove());
  }, 350);
}

$('tnew').onclick = start;
$('tmode').onclick = () => {
  solo = !solo;
  $('tmode').textContent = 'Playing: ' + (solo ? 'Computer' : 'Friend');
  start();
};
start();
