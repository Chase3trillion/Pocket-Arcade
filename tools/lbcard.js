// Homepage card for The Labyrinth: run inside labyrinth.html. Sets up a hand-made scene in the real game and saves tools/labyrinth-card.png
(async () => {
  Object.defineProperty(window, 'devicePixelRatio', {get: () => 2, configurable: true});
  const lv = LB.buildLevel(4, 1);
  const rows = [
    '#########',
    '#...#...#',
    '#.#.#.#E#',
    '#.#a..#.#',
    '#.#####.#',
    '#...1...#',
    '###.#.#A#',
    '#.....#.#',
    '#.###.#.#',
    '#...#...#',
    '#########'];
  lv.g = rows.map(r => r.split(''));
  lv.sx = 3; lv.sy = 5; lv.mx = 1; lv.my = 7; lv.ex = 7; lv.ey = 2; lv.min = 0;
  localStorage.setItem('lbIntro', JSON.stringify({0: 1, 1: 1, 2: 1, 3: 1, 4: 1}));
  LB.startLevel(4, 1);
  window.dispatchEvent(new Event('resize'));
  document.getElementById('lbtip').style.display = 'none';
  await new Promise(r => setTimeout(r, 900));
  const src = document.getElementById('lbcv');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = '#1a110a'; x.fillRect(0, 0, W, H);
  const s = W / src.width, h = src.height * s;
  x.drawImage(src, 0, 0, W, h);
  // dark edges
  const g = x.createLinearGradient(0, h - 200, 0, h); g.addColorStop(0, 'rgba(26,17,10,0)'); g.addColorStop(1, 'rgba(26,17,10,1)');
  x.fillStyle = g; x.fillRect(0, h - 200, W, 200);
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  await fetch('/__save?name=labyrinth-card.png', {method: 'POST', body: blob});
  localStorage.removeItem('lbIntro');
  return 'saved ' + src.width + 'x' + src.height;
})();
