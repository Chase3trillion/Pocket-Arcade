// Homepage card for What Comes Next?: run inside nextnum.html. Draws number tiles on a canvas and saves .preview/nextnum-card.png (copy it to the repo root).
(async () => {
  await document.fonts.load('800 80px "Baloo 2"');
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d');
  const F = (s, w) => `${w || 800} ${s}px "Baloo 2", sans-serif`;
  g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, 960, 1536);
  g.fillStyle = 'rgba(28,20,16,.07)'; g.font = F(300); g.textAlign = 'left';
  ['1 1 2 3 5', '4 9 16 25', '2 6 12'].forEach((t, i) => g.fillText(t, [-60, -200, -20][i], 980 + i * 270));
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const rows = [[['2', '6', '12', '20'], '30', 150, -3], [['1', '1', '2', '3', '5'], '?', 470, 2]];
  rows.forEach(([nums, last, y, rot]) => {
    g.save(); g.translate(480, y + 110); g.rotate(rot * Math.PI / 180); g.translate(-480, -(y + 110));
    const all = [...nums, last], gap = 18, w = (880 - gap * (all.length - 1)) / all.length;
    all.forEach((t, i) => {
      const x = 40 + i * (w + gap), q = i === all.length - 1;
      if (!q || last !== '?'){ g.fillStyle = 'rgba(0,0,0,.2)'; rr(x, y + 12, w, 200, 26); g.fill(); }
      if (q && last === '?'){ g.strokeStyle = '#1c1410'; g.lineWidth = 9; rr(x + 4, y + 4, w - 8, 192, 24); g.stroke(); }
      else { g.fillStyle = q ? '#119a5b' : '#fff4e6'; rr(x, y, w, 200, 26); g.fill(); }
      g.fillStyle = q && last !== '?' ? '#fff' : '#1c1410'; g.textAlign = 'center';
      g.font = F(t.length > 1 ? 104 : 120); g.fillText(t, x + w / 2, y + 140);
    });
    g.restore();
  });
  // timer bar on top
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 960, 22); g.fillStyle = '#fff4e6'; g.fillRect(0, 0, 610, 22);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  await fetch('/__save?name=nextnum-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
