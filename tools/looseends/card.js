// Homepage card and link picture for Loose Ends. Open looseends.html in the preview, load core.js and this file, then: await leCard(seed)
// Saves .preview/looseends-card.webp (720x1152) and .preview/looseends.jpg (1200x630, goes to img/share/). A real one-answer board, drawn by the game itself, one line still loose.
window.leCard = async (seed = 7) => {
  const old = LEG.G, R = LE.rng(seed); let b, t = 0; do b = LE.make(5, 8, 7, R, 3000); while (t++ < 60 && (!b || LE.twist(b) < .5 || b.paths.filter(p => p.some(c => c < 20)).length < 5 || b.paths.some(p => p.length < 4)));
  const n = 40, G = { w: 5, h: 8, n, K: b.paths.length, sol: b.paths, end: new Int8Array(n).fill(-1), lines: b.paths.map(p => p.slice()), wave: 0 }; b.paths.forEach((p, k) => G.end[p[0]] = G.end[p[p.length - 1]] = k);
  let k = 0, bv = -1; G.sol.forEach((p, i) => { const v = p.filter(c => c < 22).length; if (v > bv) { bv = v; k = i; } }); G.lines[k] = G.sol[k].slice(0, Math.ceil(G.sol[k].length * .55));
  const c = document.createElement('canvas'); c.width = 720; c.height = 1152; LEG.G = G; LEG.paint(c.getContext('2d'), 144, 900); LEG.G = old;
  const save = async (c, name, type, q) => { const b = await new Promise(r => c.toBlob(r, type, q)); await fetch('/__save?name=' + name, { method: 'POST', body: b }); return name + ' ' + Math.round(b.size / 1024) + ' KB'; };
  const s = document.createElement('canvas'); s.width = 1200; s.height = 630; const g = s.getContext('2d'); g.fillStyle = '#0f2a3a'; g.fillRect(0, 0, 1200, 630); g.filter = 'blur(34px) brightness(.4) saturate(1.2)'; g.drawImage(c, -60, -500, 1320, 2112); g.filter = 'none';
  await document.fonts.load('800 98px "Baloo 2"'); g.fillStyle = '#f2f7f5'; g.textBaseline = 'middle'; g.font = '800 98px "Baloo 2",sans-serif'; g.fillText('Loose Ends', 70, 235); g.font = '700 32px "Baloo 2",sans-serif'; g.fillText('Play free in your browser', 74, 325);
  const L = new Image(); L.src = 'logo.svg'; await L.decode(); g.drawImage(L, 70, 385, 76, 76); g.font = '800 34px "Baloo 2",sans-serif'; g.fillText('thinklabarcade.com', 164, 426);
  g.save(); g.translate(935, 315); g.rotate(3 * Math.PI / 180); g.fillStyle = '#ff5a4a'; g.beginPath(); g.roundRect(-163, -248, 350, 520, 28); g.fill(); g.beginPath(); g.roundRect(-175, -260, 350, 520, 28); g.fillStyle = '#f2f7f5'; g.fill(); g.beginPath(); g.roundRect(-168, -253, 336, 506, 22); g.clip(); g.drawImage(c, -168, -253, 336, 537.6); g.restore();
  return [await save(c, 'looseends-card.webp', 'image/webp', .86), await save(s, 'looseends.jpg', 'image/jpeg', .8), b.paths.length + ' colours'];
};
