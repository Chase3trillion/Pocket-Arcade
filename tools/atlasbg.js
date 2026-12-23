/* Draws img/atlas-bg.webp, the antique world map behind the homepage's Geography section (sections.css).
   Run in any local page after loading js/world-map.js: await atlasBg() saves .preview/atlas-bg.webp; copy it to img/. */
async function atlasBg(){
  const W = 1920, H = 1100, S = 2.25, OX = W / 2 - 509 * S, OY = 590 - 268 * S, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), INK = '#4a3218'; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  g.fillStyle = '#e9d9b1'; g.fillRect(0, 0, W, H);
  // compass lines fanning out from two points, a rose on the first
  const rose = [[205, 830], [1690, 300]]; g.lineWidth = 1; g.strokeStyle = 'rgba(110,72,30,.17)';
  rose.forEach(p => { for (let i = 0; i < 32; i++){ const a = i / 32 * Math.PI * 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(a) * 2400, p[1] + Math.sin(a) * 2400); g.stroke(); } });
  // grid of latitude and longitude, same projection as the map
  const pt = (lo, la) => { const p = la * Math.PI / 180, q = p * p, l = lo * Math.PI / 180; return [W / 2 + 185 * S * l * (.8707 - .131979 * q - .013791 * q * q + .003971 * q ** 5 - .001529 * q ** 6), 590 - 185 * S * p * (1.007226 + .015085 * q - .044475 * q ** 3 + .028874 * q ** 4 - .005916 * q ** 5)]; };
  g.strokeStyle = 'rgba(80,50,20,.3)';
  for (let lo = -180; lo <= 180; lo += 15){ g.beginPath(); for (let la = -88; la <= 88; la += 4) g.lineTo(...pt(lo, la)); g.stroke(); }
  for (let la = -75; la <= 75; la += 15){ g.beginPath(); g.lineWidth = la ? 1 : 2.4; for (let lo = -180; lo <= 180; lo += 5) g.lineTo(...pt(lo, la)); g.stroke(); }
  // land: engraved shore lines, then hand-tinted countries
  const P = WORLD_MAP.f.map(f => [new Path2D(f[2]), f]); g.save(); g.translate(OX, OY); g.scale(S, S); g.lineJoin = 'round';
  [[13, 'rgba(74,50,24,.10)'], [11.8, '#e6d5ab'], [9, 'rgba(74,50,24,.2)'], [7.9, '#e3d1a5'], [5.4, 'rgba(74,50,24,.36)'], [4.4, '#dfcb9c'], [1.5, INK]].forEach(l => { g.lineWidth = l[0]; g.strokeStyle = l[1]; P.forEach(p => g.stroke(p[0])); });
  const T = ['#d9a58c', '#c3c08a', '#e3c477', '#b9c3a6', '#dcb896', '#cbb58d'];
  P.forEach((p, i) => { const t = T[(i * 5 + 2) % 6]; g.fillStyle = '#efe0ba'; g.fill(p[0]); g.save(); g.clip(p[0]); g.globalAlpha = .4; g.fillStyle = t; g.fill(p[0]); g.globalAlpha = .75; g.lineWidth = 5; g.strokeStyle = t; g.stroke(p[0]); g.restore(); });
  g.lineWidth = .42; g.strokeStyle = INK; P.forEach(p => g.stroke(p[0])); g.restore();
  // compass roses
  rose.slice(0, 1).forEach(p => { g.save(); g.translate(p[0], p[1]); g.strokeStyle = INK; g.fillStyle = '#e9d9b1'; g.beginPath(); g.arc(0, 0, 88, 0, 7); g.fill(); g.lineWidth = 2; g.stroke(); g.lineWidth = 1; [82, 54].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
    for (let i = 0; i < 72; i++){ g.save(); g.rotate(i * Math.PI / 36); g.beginPath(); g.moveTo(0, -82); g.lineTo(0, -88); g.stroke(); g.restore(); }
    [[8, 58, .39], [4, 78, 0], [4, 104, 0]].forEach((k, j) => { for (let i = 0; i < k[0]; i++){ g.save(); g.rotate(i * Math.PI * 2 / k[0] + (j == 0 ? Math.PI / 8 : j == 1 ? Math.PI / 4 : 0)); [[-1, j == 2 ? '#9c3a26' : INK], [1, '#f3e6c4']].forEach(s => { g.fillStyle = s[1]; g.beginPath(); g.moveTo(0, 0); g.lineTo(s[0] * 13, -17); g.lineTo(0, -k[1]); g.closePath(); g.fill(); g.stroke(); }); g.restore(); } });
    g.fillStyle = INK; g.font = '700 26px "IM Fell English",Georgia,serif'; g.textAlign = 'center'; g.fillText('N', 0, -111); g.restore(); });
  // ocean names
  g.fillStyle = 'rgba(74,50,24,.78)'; g.textAlign = 'center'; g.font = 'italic 34px "IM Fell English",Georgia,serif';
  [['The Pacific', 215, 560], ['Ocean', 215, 602], ['Southern Ocean', 960, 1062], ["The Indian", 1500, 760], ["Ocean", 1500, 802], ["The Atlantic", 745, 330], ["Ocean", 745, 372]].forEach(t => g.fillText(t[0], t[1], t[2]));
  // age: stains, fold lines, brown edges, paper grain
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 26; i++){ const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 260, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(176,124,58,' + (.05 + rnd() * .11) + ')'); q.addColorStop(1, 'rgba(176,124,58,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  [.25, .75].forEach(k => { const x = W * k, q = g.createLinearGradient(x - 26, 0, x + 26, 0); q.addColorStop(0, 'rgba(120,80,30,0)'); q.addColorStop(.5, 'rgba(120,80,30,.22)'); q.addColorStop(.53, 'rgba(120,80,30,.04)'); q.addColorStop(1, 'rgba(120,80,30,0)'); g.fillStyle = q; g.fillRect(x - 26, 0, 52, H); });
  const v = g.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1150); v.addColorStop(0, 'rgba(120,76,28,0)'); v.addColorStop(1, 'rgba(120,76,28,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  const d = g.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4){ const n = (rnd() - .5) * 11; a[i] += n; a[i + 1] += n; a[i + 2] += n; } g.putImageData(d, 0, 0);
  const b = await new Promise(r => c.toBlob(r, 'image/webp', .62)); await fetch('/__save?name=atlas-bg.webp', {method: 'POST', body: b}); return Math.round(b.size / 1024) + ' KB';
}
