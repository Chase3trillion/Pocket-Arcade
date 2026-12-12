// Homepage card for Minotaur's Lair (retro): run inside minotaur.html. Shows stage 1 with the move preview, saves tools/minotaur-card.png
(async () => {
  Object.defineProperty(window, 'devicePixelRatio', {get: () => 2, configurable: true});
  localStorage.setItem('mtHow', '1');
  MT.startLevel(0); MT.hover = [0, 1];
  await new Promise(r => setTimeout(r, 400));
  const src = document.getElementById('mtcv');
  const out = document.createElement('canvas'); out.width = 960; out.height = 1536;
  const c = out.getContext('2d');
  c.fillStyle = '#05030c'; c.fillRect(0, 0, 960, 1536);
  c.drawImage(src, 0, 0, src.width, src.height, 0, 0, 960, 960 * src.height / src.width);
  for (let y = 0; y < 960; y += 3){ c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, 960, 1); }
  const g = c.createLinearGradient(0, 700, 0, 1000); g.addColorStop(0, 'rgba(5,3,12,0)'); g.addColorStop(1, 'rgba(5,3,12,1)');
  c.fillStyle = g; c.fillRect(0, 700, 960, 836);
  const blob = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=minotaur-card.png', {method: 'POST', body: blob});
  localStorage.removeItem('mtHow');
  return 'saved';
})();
