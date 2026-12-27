/* Homepage card for Bow & Error. Load in bowanderror.html, then: await bneCard()  -> a 720 x 1152 canvas (a tall slice of the real game).
   Save it as bowanderror-card.webp in the repo root. */
window.bneCard = async () => {
  const B = BNE, k = 2.4, cv = document.getElementById('bnecv'), old = [cv.width, cv.height]; B.setQuiet(true); B.start(17); const S = B.S; B.setMode('card'); B.setClock(1.32);
  S.w = 0; S.card = 1; S.sayT = 0; S.t = 1.32; S.dist = 640; Object.assign(S.me, {x: 455, y: 540 - 74 - 4, ang: 38, wob: 0, drawing: true, pw: .9, inv: 0});
  S.pl = [{k: 'tower', x: 640, y: 398, w: 150, h: 14}]; S.foes = [{type: 'archer', x: 665, y: 398, sc: 1, face: -1, hp: 1, draw: .85, ang: 6, ph: 0, sx: 1}];
  const d = B.rag(B.pose({x: 700, y: 300, sc: 1, face: -1, arms: 'cheer', ang: 0, sx: 1}), 1, 0, 0, {c: '#2f7df0'}), c = d.P[2], a = .85; d.P.forEach(p => { const x = p.x - c.x, y = p.y - c.y; p.x = 772 + x * Math.cos(a) - y * Math.sin(a); p.y = 292 + x * Math.sin(a) + y * Math.cos(a); }); d.P[8].x += 16; d.P[10].x -= 14;
  d.ar = [{b: [1, 2], a: -1.75, t: .45, len: 42}]; S.rags = [d];
  S.arrows = [{x: 560, y: 330, vx: 500, vy: -190, len: 40, mine: 1, tr: [470, 392, 482, 382, 494, 373, 506, 364, 518, 356, 530, 348, 542, 340, 556, 332]}]; S.texts = [{s: 'OOF!', x: 748, y: 236, c: '#ffe27a', z: 34, t: .3, life: 9}];
  cv.width = 1280 * k; cv.height = 640 * k; B.resize(k); await new Promise(r => setTimeout(r, 80)); B.draw(.0001);
  const o = document.createElement('canvas'); o.width = 720; o.height = 1152; const g = o.getContext('2d'), X = 396, Y = 196, W = 430, z = 720 / W; g.fillStyle = '#573620'; g.fillRect(0, 0, 720, 1152); g.imageSmoothingQuality = 'high'; g.drawImage(cv, X * k, Y * k, W * k, (640 - Y) * k, 0, 0, 720, (640 - Y) * z);
  cv.width = old[0]; cv.height = old[1]; B.resize(old[0] / 1280); B.setQuiet(false); B.menu(); return o;
};
