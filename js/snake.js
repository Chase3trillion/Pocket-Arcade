const $ = id => document.getElementById(id);
const cv = $('sc'), cx = cv.getContext('2d'), N = 20, S = cv.width / N, STEP = 100;   // the snake moves one square every 100 ms
const FRAME = 1000 / 20;                                                               // the picture is redrawn 20 times a second
let daily = false, rand = Math.random;
let overAt = 0, body, prev, dir, queue, food, score, state = 'idle', best = 0, acc = 0, last = 0, lastDraw = -1e9, msg = '';

try { best = +localStorage.getItem('snakeBest') || 0 } catch (e) {}
$('sb').textContent = best;

function place(){
  do { food = {x: rand()*N|0, y: rand()*N|0} }
  while (body.some(b => b.x === food.x && b.y === food.y));
}

function reset(){
  body = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
  prev = body.map(b => ({...b}));
  dir = {x:1,y:0}; queue = []; score = 0; state = 'idle'; acc = 0;
  rand = daily ? PA.rng(PA.seed('snake')) : Math.random;          // daily challenge: the same food spots for everyone today
  $('ss').textContent = 0; place(); msg = (daily ? 'Daily challenge #' + PA.day() + '\n' : '') + 'Press a direction to start';
}

/* drawn 20 times a second. The snake steps square by square with no sliding: the owner tried gliding
   (whole body, then just head and tail) and preferred crisp steps with clean gaps between squares.
   A flashing head was tried and removed too: the head stays solid yellow */
function draw(t){
  cx.fillStyle = '#000'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.fillStyle = '#ff0000'; cx.beginPath();
  cx.arc(food.x*S + S/2, food.y*S + S/2, S/2.6, 0, 7); cx.fill();
  body.forEach((b, i) => {                                          // every square sits exactly on the grid: the head pops into the next square, the tail square just disappears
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
  if (queue.length) dir = queue.shift();                       // take the next turn the player pressed, one per square
  const h = {x: body[0].x + dir.x, y: body[0].y + dir.y};
  if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.slice(0, -1).some(b => b.x === h.x && b.y === h.y)) return over();
  prev = body.map(b => ({...b}));
  body.unshift(h);
  if (h.x === food.x && h.y === food.y){ score++; $('ss').textContent = score; SFX('eat'); place(); prev.push({...body[body.length - 1]}); }
  else body.pop();
}

function over(){
  SFX('crash'); state = 'over'; overAt = performance.now(); prev = body.map(b => ({...b}));
  if (score > best){
    best = score; $('sb').textContent = best;
    try { localStorage.setItem('snakeBest', best) } catch (e) {}
  }
  let line;
  if (daily){
    const r = PA.record('snake', score);
    msg = "Game over. Today's best: " + r.best + '\nPress a direction to retry';
    line = '🐍 Snake daily #' + PA.day() + ': I scored ' + score + '. Same food spots for everyone today. Beat that!';
  } else {
    msg = 'Game over.\nPress a direction to retry';
    line = '🐍 Snake: I scored ' + score + (score === best && score > 0 ? ' (my best!)' : '') + '. Beat that!';
  }
  PA.brag($('snbrag'), line, 'snake.html');
}

function setMode(d){
  daily = d; $('snnorm').classList.toggle('on', !d); $('sndaily').classList.toggle('on', d);
  $('snnorm').blur(); $('sndaily').blur(); PA.unbrag($('snbrag')); reset();
}
$('snnorm').onclick = () => setMode(false);
$('sndaily').onclick = () => setMode(true);
$('sndaily').textContent = 'Daily challenge #' + PA.day();

function loop(now){
  const dt = Math.min(now - last, 250); last = now;            // if the tab was in the background, don't jump ahead
  if (state === 'play'){
    acc += dt;
    while (acc >= STEP && state === 'play'){ acc -= STEP; tick(); }
  }
  if (now - lastDraw >= FRAME - 2){ lastDraw = now; draw(state === 'play' ? acc / STEP : 1); }   // redraw 20 times a second
  requestAnimationFrame(loop);
}

/* quick presses are queued and played in order, one per square, so up-then-left works even when pressed almost together.
   Each press is checked against the last queued direction (not the current one), so it isn't wrongly thrown away as a reversal. */
function turn(dx, dy){
  if (state === 'over'){ if (performance.now() - overAt < 450) return; reset(); }   // a turn pressed just as you crash must not wipe the score away
  if (state === 'idle'){ state = 'play'; msg = ''; acc = 0; }
  const ref = queue.length ? queue[queue.length - 1] : dir;
  if ((dx === ref.x && dy === ref.y) || (dx === -ref.x && dy === -ref.y)) return;   // same way, or straight back into yourself
  if (queue.length < 3) queue.push({x: dx, y: dy});
}

const keys = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
document.addEventListener('keydown', e => {
  const k = keys[e.key] || keys[e.key.toLowerCase()];
  if (!k) return;
  e.preventDefault();
  if (e.repeat) return;                                         // holding a key down doesn't flood the queue
  turn(...k);
});
document.querySelectorAll('.pad button').forEach(b =>
  b.onclick = () => turn(...b.dataset.d.split(',').map(Number)));

/* the snake turns while the finger is still moving (not when it lets go), and one long stroke can make several turns */
let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, {passive: true});
cv.addEventListener('touchmove', e => {
  e.preventDefault();
  const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  Math.abs(dx) > Math.abs(dy) ? turn(dx > 0 ? 1 : -1, 0) : turn(0, dy > 0 ? 1 : -1);
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
}, {passive: false});

reset(); requestAnimationFrame(t => { last = t; loop(t); });
