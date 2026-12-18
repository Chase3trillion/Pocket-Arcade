// Homepage card for Soda Jet: run inside sodajet.html; saves .preview/sodajet-card.png (480x768).
// Freezes a hand-placed scene in the real game (kid fizzing up between zappers, a rocket coming, a line of caps)
// and crops a tall slice of the canvas around the kid.
(async () => {
  const S = SJ.S; SJ.manual = true; SJ.reset(7); S.st = 'play'; S.card = true; SJ.hold(true);
  S.objs = []; S.mis = []; S.las = []; S.evs = []; S.nextX = 1e9; S.X = 3000; S.t = 3.3;
  const p = S.p; p.y = 190; p.ground = false; p.tilt = -.12; p.vy = -400;
  S.objs.push({k: 'z', x: S.X + 330, y: 250, x2: S.X + 330, y2: 425});
  S.objs.push({k: 'z', x: S.X + 120, y: 52, x2: S.X + 170, y2: 110});
  for (let i = 0; i < 4; i++) S.objs.push({k: 'c', x: S.X + 255 + i * 30, y: 150});
  S.mis.push({st: 'fly', t: 0, y: 92, x: 320, track: 0, off: 0});
  S.fx = [];
  for (let i = 0; i < 40; i++) S.fx.push({x: 196 + (Math.random() - .5) * 10, y: 214 + Math.random() * 70, vx: 0, vy: 0, t: .3 + Math.random() * .2, c: Math.random() < .5 ? '#ffffff' : '#bff3ff', b: 1, s: 2 + Math.random() * 3.5});
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const cv = document.getElementById('sjcv'), k = cv.width / 960;
  const out = document.createElement('canvas'); out.width = 480; out.height = 768;
  const o = out.getContext('2d'); o.imageSmoothingQuality = 'high';
  o.drawImage(cv, 60 * k, 0, 300 * k, 480 * k, 0, 0, 480, 768);
  const b = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=sodajet-card.png', {method: 'POST', body: b});
  S.card = false; SJ.manual = false; SJ.hold(false); SJ.reset(); S.st = 'menu';
  return 'saved';
})();
