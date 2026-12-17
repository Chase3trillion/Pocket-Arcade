// Homepage card for Duck n' Dash: run inside scribble.html; saves .preview/duckndash-card.png (480x768).
// Flat orange scene: the blocky man mid-jump over a black block, a bar hanging ahead, the next block waiting.
(async () => {
  const W = 480, H = 768, S = 2, c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const x = c.getContext('2d'); x.scale(S, S);
  const SKY = '#ff9a5c', FAR = '#f6844a', MID = '#e8723c', GR = '#d9622b', INK = '#141414', GY = 470;
  x.fillStyle = SKY; x.fillRect(0, 0, W, H);
  x.fillStyle = FAR; [[0, 210, 90], [120, 150, 70], [300, 230, 120], [410, 180, 80]].forEach(([a, h, w]) => x.fillRect(a, GY - h, w, h));
  x.fillStyle = MID; [[40, 330, 110], [350, 290, 130]].forEach(([a, h, w]) => x.fillRect(a, GY - h, w, h));
  x.fillStyle = GR; x.fillRect(0, GY, W, H - GY);
  x.fillStyle = '#b8521f'; x.fillRect(0, GY, W, 6); for (let i = -20; i < W; i += 110) x.fillRect(i, GY + 34, 44, 6);
  // speed lines
  x.fillStyle = 'rgba(255,255,255,.35)'; [[20, 150, 120], [260, 120, 90], [60, 260, 70]].forEach(([a, y, w]) => x.fillRect(a, y, w, 3));
  // obstacles
  x.fillStyle = INK;
  for (let i = 0; i < 3; i++){ x.beginPath(); x.moveTo(132 + i * 26, GY); x.lineTo(145 + i * 26, GY - 46); x.lineTo(158 + i * 26, GY); x.fill(); }   // spikes he is jumping
  // floating drone ahead at head height (the duck obstacle), with a rotor on top and teeth underneath
  x.beginPath(); x.roundRect(352, GY - 200, 100, 84, 12); x.fill();
  for (let i = 0; i < 6; i++){ x.beginPath(); x.moveTo(358 + i * 14.67, GY - 117); x.lineTo(365.3 + i * 14.67, GY - 100); x.lineTo(372.7 + i * 14.67, GY - 117); x.fill(); }
  x.fillRect(398, GY - 222, 8, 22); x.fillRect(352, GY - 228, 100, 7);
  x.fillStyle = '#ff9a5c'; x.beginPath(); x.arc(372, GY - 172, 7, 0, 7); x.fill(); x.fillStyle = '#141414';
  // the man (scale 2.4), mid-jump: round head, rounded limbs (same shapes as the game)
  const k = 2.4, mx = 178, feet = GY - 200;
  x.strokeStyle = x.fillStyle = INK; x.lineCap = x.lineJoin = "round";
  const seg = (x1, y1, x2, y2, w) => { x.lineWidth = w * k; x.beginPath(); x.moveTo(mx + x1 * k, feet + y1 * k); x.lineTo(mx + x2 * k, feet + y2 * k); x.stroke(); };
  const limb2 = (px, py, a, b, l, w) => { const kx = px + Math.sin(a) * l, ky = py + Math.cos(a) * l; seg(px, py, kx, ky, w); seg(kx, ky, kx + Math.sin(b) * l, ky + Math.cos(b) * l, w); };
  limb2(0, -26, .95, -.5, 12, 5.5); limb2(0, -26, -.2, -1.2, 12, 5.5);
  limb2(1, -43, 1.7, 2.3, 9.5, 4.5); limb2(1, -43, -1.5, -1, 9.5, 4.5);
  seg(0, -26, 1, -45, 7);
  x.beginPath(); x.arc(mx + 2 * k, feet - 56 * k, 9.5 * k, 0, 7); x.fill();
  // dust where he took off
  x.fillStyle = '#c9592a'; [[96, 8], [80, 6], [112, 5], [66, 4]].forEach(([a, s], i) => x.fillRect(a, GY - 6 - i * 5, s, s));
  const out = await new Promise(r => c.toBlob(r, 'image/png'));
  const sm = document.createElement('canvas'); sm.width = W; sm.height = H; const img = await createImageBitmap(out); sm.getContext('2d').drawImage(img, 0, 0, W, H);
  const b = await new Promise(r => sm.toBlob(r, 'image/png'));
  await fetch('/__save?name=duckndash-card.png', {method: 'POST', body: b});
  return 'saved';
})();
