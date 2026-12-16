/* MotoMania homepage card (480x768). Run inside motomania.html (it needs the game's MOTO hook and MOTO3D):
   a frame of Sunshine Circuit as the background, then three drivers in big 3D karts racing toward you, Hector drifting with
   orange sparks in front. Returns a PNG data URL (window.MOCARD()). Saved as motomania-card.png in the repo root. */
window.MOCARD = function(){
  const M = MOTO, W = 480, H = 768;
  // 1. background: the start straight of Sunshine Circuit, no karts near the camera
  M.paused = true; M.ATT = true; M.loadTrack(0); M.show(null);
  const L = M.TK.line, n = L.length, K = M.K(), j = Math.round(n * .94);
  for (const k of M.karts()){ k.x = -9999; k.y = -9999; }
  const p = L[j], q = L[(j + 2) % n]; K.x = p[0]; K.y = p[1]; K.a = Math.atan2(q[1] - p[1], q[0] - p[0]); K.vx = K.vy = 0;
  for (let i = 0; i < 30; i++) M.step(1 / 120);
  for (const k of M.karts()) if (k !== K){ k.x = -9999; k.y = -9999; }
  K.x = -9999; K.y = -9999; M.render();
  const src = document.getElementById('mocv'), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cw = 540 * W / H; g.imageSmoothingQuality = 'high'; g.drawImage(src, (960 - cw) / 2, 0, cw, 540, 0, 0, W, H);
  // warm late-afternoon light and a soft dark bottom (the card's text sits there)
  const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,190,120,.08)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,6,30,.55)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
  // 2. big 3D karts
  const BIG = MOTO3D.make({w: 480, h: 470, s: 13, base: 420, pitch: .3});
  const look = nm => M.DRIVERS.find(d => d[0] === nm);
  const kart = (nm, yaw, wheel, x, y, sc, glow) => { const d = look(nm), im = BIG(d[1], d[2], d[5])(yaw, wheel, .4, .8, {glow});
    // a soft shadow under it
    const sg = g.createRadialGradient(x, y - 6 * sc, 0, x, y - 6 * sc, 150 * sc); sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, y - 6 * sc); g.scale(1, .3); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 150 * sc, 0, 7); g.fill(); g.restore();
    g.drawImage(im, x - 240 * sc, y - 420 * sc, 480 * sc, 470 * sc); };
  const sparks = (x, y, sc, dir) => { g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++){ const a = Math.random() * Math.PI - Math.PI / 2 + dir * .6, r = Math.random() * 70 * sc, px = x + Math.cos(a) * r * dir, py = y - Math.abs(Math.sin(a)) * r * .7, s2 = (2 + Math.random() * 5) * sc;
      const sg = g.createRadialGradient(px, py, 0, px, py, s2 * 2.2); sg.addColorStop(0, 'rgba(255,250,210,1)'); sg.addColorStop(.35, 'rgba(255,170,50,.9)'); sg.addColorStop(1, 'rgba(255,90,0,0)');
      g.fillStyle = sg; g.beginPath(); g.arc(px, py, s2 * 2.2, 0, 7); g.fill(); }
    g.restore(); };
  kart('C-TERD', Math.PI + .5, -.3, 365, 215, .38, 0);
  kart('SOKO-MAN', Math.PI - .45, .3, 108, 232, .45, 0);
  sparks(175, 348, .9, -1); sparks(312, 353, .9, 1);
  kart('HECTOR', Math.PI + .35, -.45, 245, 382, .85, .5);
  return c.toDataURL('image/png');
};
