// Homepage card for Scribble Sprint: run inside scribble.html. Freezes a hand-made scene and saves tools/scribble-card.png
(async () => {
  Object.defineProperty(window, 'devicePixelRatio', {get: () => 3, configurable: true});
  window.dispatchEvent(new Event('resize'));
  SCR.start(); SCR.dist = 30 * 40; SCR.mode = 'frozen';
  const s = SCR.state, c = s.cam;
  s.plats.length = 0; s.obs.length = 0; s.coins.length = 0; s.pups.length = 0;
  s.plats.push({x: c - 400, w: 1400, y: 300});
  s.obs.push({type: 'spider', x: c + 372, w: 34, h: 0, top: -20, bottom: 300 - 34, seed: 1.6});
  for (let k = 0; k < 4; k++) s.coins.push({x: c + 300 + k * 34, y: 130 - Math.sin((k + .5) / 4 * Math.PI) * 24});
  const P = SCR.P; P.y = 300; P.vy = 0; P.ground = true; P.duck = 0; P.phase = 1.1; P.inv = 0; P.sq = 1;
  SCR.E.lv = 2; SCR.E.x = 40; SCR.E.y = 150; SCR.say('AAAAH!', 99);
  document.getElementById('scrover').classList.remove('on');
  SCR.draw();
  const src = document.getElementById('scrcv'), k = src.width / 960;
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  g.drawImage(src, 80 * k, 0, 330 * k, 528 * k, 0, 0, 960, 1536);
  const f = g.createLinearGradient(0, 900, 0, 1300); f.addColorStop(0, 'rgba(11,44,112,0)'); f.addColorStop(1, 'rgba(11,44,112,1)');
  g.fillStyle = f; g.fillRect(0, 900, 960, 636);
  const blob = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=scribble-card.png', {method: 'POST', body: blob});
  SCR.E.y = 0;
  return 'saved';
})();
