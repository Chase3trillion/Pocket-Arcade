/* Homepage card for Legion of Arrows. Load in legionofarrows.html, then: await loaCard()  -> a 720 x 1152 canvas (a tall slice of the real game).
   Save it as legionofarrows-card.webp in the repo root. */
window.loaCard = async () => {
  const B = LOA, k = 2.4, cv = document.getElementById('loacv'), old = [cv.width, cv.height]; B.setQuiet(true); B.start(17); const S = B.S; B.setMode('card'); B.setClock(1.32);
  S.w = 3; S.card = 1; S.sayT = 0; S.t = 1.32; S.dist = 1010; const y = 540 - B.VEH.elephant; Object.assign(S.me, {x: 470, y, fy: y, ang: 24, wob: 0, drawing: true, pw: .9, inv: 0});
  S.pl = [{k: 'tower', x: 655, y: 385, w: 150, h: 14}]; S.foes = [{type: 'archer', x: 690, y: 385, sc: 1, face: -1, hp: 1, draw: .85, ang: 6, ph: 0, sx: 1}];
  const d = B.rag(B.pose({x: 700, y: 300, sc: 1, face: -1, arms: 'cheer', ang: 0, sx: 1}), 1, 0, 0, {n: 3, face: -1, helm: 1}), c = d.P[2], a = .85; d.P.forEach(p => { const x = p.x - c.x, y = p.y - c.y; p.x = 700 + x * Math.cos(a) - y * Math.sin(a); p.y = 292 + x * Math.sin(a) + y * Math.cos(a); }); d.P[8].x += 16; d.P[10].x -= 14;
  d.ar = [{b: [1, 2], a: -1.75, t: .45, len: 42}]; S.rags = [d];
  S.arrows = [{x: 610, y: 316, vx: 500, vy: -150, len: 40, mine: 1, tr: [520, 352, 532, 347, 544, 342, 556, 337, 568, 332, 580, 327, 592, 322, 604, 318]}];
  cv.width = 1280 * k; cv.height = 640 * k; B.resize(k); await new Promise(r => setTimeout(r, 80)); B.draw(.0001);
  const o = document.createElement('canvas'); o.width = 720; o.height = 1152; const g = o.getContext('2d'), X = 385, Y = 215, W = 415, z = 720 / W; g.fillStyle = '#120c0c'; g.fillRect(0, 0, 720, 1152); g.imageSmoothingQuality = 'high'; g.drawImage(cv, X * k, Y * k, W * k, (640 - Y) * k, 0, 0, 720, (640 - Y) * z);
  cv.width = old[0]; cv.height = old[1]; B.resize(old[0] / 1280); B.setQuiet(false); B.menu(); return o;
};
