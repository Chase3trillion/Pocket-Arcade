// Homepage card for Chase n' Race: run on any local page (e.g. chase.html); saves .preview/chase-card.png (480x768).
// Flat teal scene: the round guy running for the door while the floor in front of him drops away and a spike pops up.
(async () => {
  const W = 480, H = 768, S = 2, c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const x = c.getContext('2d'); x.scale(S, S);
  const SKY = '#5fd4c4', FAR = '#4cc2b2', GR = "#2a9d8f", INK = "#141414", GY = 318;
  x.fillStyle = SKY; x.fillRect(0, 0, W, H);
  x.fillStyle = FAR; [[0, 120, 100], [130, 200, 80], [250, 100, 70], [360, 170, 120]].forEach(([a, h, w]) => x.fillRect(a, GY - h, w, h));
  // ground with a hole that just opened (the trap block is falling away)
  const HOLE0 = 214, HOLE1 = 290;
  x.fillStyle = GR; x.fillRect(0, GY, HOLE0, H - GY); x.fillRect(HOLE1, GY, W - HOLE1, H - GY);
  x.fillStyle = '#21857a'; x.fillRect(0, GY, HOLE0, 5); x.fillRect(HOLE1, GY, W - HOLE1, 5);
  // falling trap block, tilted
  x.save(); x.translate((HOLE0 + HOLE1) / 2, GY + 70); x.rotate(.18); x.fillStyle = GR; x.fillRect(-38, -24, 76, 48); x.fillStyle = '#21857a'; x.fillRect(-38, -24, 76, 5); x.restore();
  // spikes at the bottom of the pit (deep under the title)
  x.fillStyle = INK; for (let i = 0; i < 3; i++){ x.beginPath(); x.moveTo(HOLE0 + 4 + i * 24, H); x.lineTo(HOLE0 + 16 + i * 24, H - 36); x.lineTo(HOLE0 + 28 + i * 24, H); x.fill(); }
  // a spike popping out of the floor past the hole
  x.beginPath(); x.moveTo(318, GY); x.lineTo(333, GY - 34); x.lineTo(348, GY); x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)'; [[312, GY - 46, 6], [348, GY - 42, 5], [330, GY - 56, 4]].forEach(([a, b, s]) => x.fillRect(a, b, s, s));
  // the door (game style): ink arch with a pale inside and a knob
  const dx = 396, dw = 44, dh = 74;
  x.fillStyle = INK; x.beginPath(); x.roundRect(dx - 5, GY - dh - 5, dw + 10, dh + 5, [22, 22, 0, 0]); x.fill();
  x.fillStyle = '#7cddd0'; x.beginPath(); x.roundRect(dx, GY - dh, dw, dh, [18, 18, 0, 0]); x.fill();
  x.fillStyle = INK; x.beginPath(); x.arc(dx + dw - 10, GY - dh * .42, 3.4, 0, 7); x.fill();
  // speed lines
  x.fillStyle = 'rgba(255,255,255,.4)'; [[18, 170, 90], [40, 215, 60], [8, 258, 80]].forEach(([a, y, w]) => x.fillRect(a, y, w, 3));
  // the man (scale 2.3), running hard right toward the edge, arms flung
  const k = 2.3, mx = 160, feet = GY;
  x.strokeStyle = x.fillStyle = INK; x.lineCap = x.lineJoin = 'round';
  const seg = (x1, y1, x2, y2, w) => { x.lineWidth = w * k; x.beginPath(); x.moveTo(mx + x1 * k, feet + y1 * k); x.lineTo(mx + x2 * k, feet + y2 * k); x.stroke(); };
  const limb2 = (px, py, a, b, l, w) => { const kx = px + Math.sin(a) * l, ky = py + Math.cos(a) * l; seg(px, py, kx, ky, w); seg(kx, ky, kx + Math.sin(b) * l, ky + Math.cos(b) * l, w); };
  limb2(0, -26, .7, -.3, 12.5, 5.5); limb2(0, -26, -.55, -1.6, 12.5, 5.5);
  limb2(2, -43, 2.1, 2.6, 9.5, 4.5); limb2(2, -43, -2.2, -2.9, 9.5, 4.5);
  seg(0, -26, 2.5, -45, 7);
  x.beginPath(); x.arc(mx + 4 * k, feet - 56 * k, 9.5 * k, 0, 7); x.fill();
  // "!?" over his head
  x.font = '900 46px Bungee, sans-serif'; x.textAlign = 'center'; x.fillText('!?', mx + 14, feet - 172);
  // dust behind
  x.fillStyle = '#21857a'; [[100, 8], [84, 6], [118, 5], [70, 4]].forEach(([a, s], i) => x.fillRect(a, GY - 6 - i * 5, s, s));
  const out = await new Promise(r => c.toBlob(r, 'image/png'));
  const sm = document.createElement('canvas'); sm.width = W; sm.height = H; const img = await createImageBitmap(out); sm.getContext('2d').drawImage(img, 0, 0, W, H);
  const b = await new Promise(r => sm.toBlob(r, 'image/png'));
  await fetch('/__save?name=chase-card.png', {method: 'POST', body: b});
  return 'saved';
})();
