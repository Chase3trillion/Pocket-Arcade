const $ = id => document.getElementById(id);
const cv = $('sc'), cx = cv.getContext('2d'), N = 20, S = cv.width / N;
let body, dir, next, food, score, timer, state = 'idle', best = 0;

try { best = +localStorage.getItem('snakeBest') || 0 } catch (e) {}
$('sb').textContent = best;

function place(){
  do { food = {x: Math.random()*N|0, y: Math.random()*N|0} }
  while (body.some(b => b.x === food.x && b.y === food.y));
}

function reset(){
  clearInterval(timer);
  body = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  dir = next = {x:1,y:0}; score = 0; state = 'idle';
  $('ss').textContent = 0; place(); draw('Press a direction to start');
}

function draw(msg){
  cx.fillStyle = '#000'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.fillStyle = '#ff0000'; cx.beginPath();
  cx.arc(food.x*S + S/2, food.y*S + S/2, S/2.6, 0, 7); cx.fill();
  body.forEach((b, i) => {
    cx.fillStyle = i ? '#39ff14' : '#ffff00';
    cx.fillRect(b.x*S + 1, b.y*S + 1, S - 2, S - 2);
  });
  if (msg){
    const lines = msg.split('\n'), lh = 40, top = cv.height/2 - lines.length*lh/2 - 12;
    cx.fillStyle = 'rgba(0,0,0,.8)'; cx.fillRect(0, top, cv.width, lines.length*lh + 24);
    cx.fillStyle = '#f2f7f5'; cx.font = '700 30px "Baloo 2", sans-serif'; cx.textAlign = 'center';
    lines.forEach((l, i) => cx.fillText(l, cv.width/2, top + 12 + lh*(i + .75)));
  }
}

function tick(){
  dir = next;
  const h = {x: body[0].x + dir.x, y: body[0].y + dir.y};
  if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some(b => b.x === h.x && b.y === h.y)) return over();
  body.unshift(h);
  if (h.x === food.x && h.y === food.y){ score++; $('ss').textContent = score; place(); }
  else body.pop();
  draw();
}

function over(){
  clearInterval(timer); state = 'over';
  if (score > best){
    best = score; $('sb').textContent = best;
    try { localStorage.setItem('snakeBest', best) } catch (e) {}
  }
  draw('Game over.\nPress a direction to retry');
}

function turn(dx, dy){
  if (state === 'over') reset();
  if (state === 'idle'){ state = 'play'; timer = setInterval(tick, 100); }
  if (dx === -dir.x && dy === -dir.y) return;   // can't reverse into yourself
  next = {x: dx, y: dy};
}

const keys = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
document.addEventListener('keydown', e => {
  if (!keys[e.key]) return;
  e.preventDefault(); turn(...keys[e.key]);
});
document.querySelectorAll('.pad button').forEach(b =>
  b.onclick = () => turn(...b.dataset.d.split(',').map(Number)));

let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  Math.abs(dx) > Math.abs(dy) ? turn(dx > 0 ? 1 : -1, 0) : turn(0, dy > 0 ? 1 : -1);
});

reset();
