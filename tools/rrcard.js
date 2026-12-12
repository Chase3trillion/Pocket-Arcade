// Homepage card for Rooftop Rush: run inside runner.html. Freezes a hand-made sunset scene and saves tools/runner-card.png
(async () => {
  Object.defineProperty(window, 'devicePixelRatio', {get: () => 3, configurable: true});
  window.dispatchEvent(new Event('resize'));
  RR.start(); RR.dist = 880 * 40; RR.mode = 'frozen';
  const s = RR.state, c = s.cam;
  s.roofs.length = 0; s.obs.length = 0; s.coins.length = 0; s.pups.length = 0;
  s.roofs.push({x: c - 300, w: 440, y: 300}, {x: c + 320, w: 700, y: 322});
  s.obs.push({type: 'drone', x: c + 352, w: 56, h: 22, top: 322 - 64, bob: 0});
  for (let k = 0; k < 5; k++){ const t = (k + 1) / 6; s.coins.push({x: c + 150 + 170 * t, y: 175 - Math.sin(t * Math.PI) * 50, got: false}); }
  
  const P = RR.P; P.y = 222; P.vy = -300; P.ground = false; P.jumps = 2; P.flip = 0; P.phase = 1; P.sq = 1;
  document.getElementById('rrover').classList.remove('on');
  RR.draw();
  const src = document.getElementById('rrcv'), k = src.width / 960;
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const g = out.getContext('2d');
  g.drawImage(src, 75 * k, 10 * k, 330 * k, 528 * k, 0, 0, 960, 1536);
  const f = g.createLinearGradient(0, 900, 0, 1300); f.addColorStop(0, 'rgba(19,34,58,0)'); f.addColorStop(1, 'rgba(19,34,58,1)');
  g.fillStyle = f; g.fillRect(0, 900, 960, 636);
  const blob = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=runner-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
