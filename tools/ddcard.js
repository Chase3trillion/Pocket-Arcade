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
  x.fillRect(150, GY - 70, 54, 70);              // block he's jumping
  x.fillRect(362, -10, 82, GY - 70 + 10);        // hanging bar ahead
  // the man (scale 2.4), mid-jump
  const k = 2.4, mx = 178, feet = GY - 190;
  const L = (px, py, a, w, l) => { x.save(); x.translate(mx + px * k, feet + py * k); x.rotate(a); x.fillRect(-w * k / 2, 0, w * k, l * k); x.restore(); };
  const top = -66, hip = -24;
  L(0, hip, -1.2, 9, 14); L(12, hip + 5, .25, 9, 13); L(-2, hip, .55, 9, 22);
  x.fillRect(mx - 8 * k, feet + (top + 19) * k, 16 * k, 25 * k);
  x.fillRect(mx - 9 * k, feet + top * k, 18 * k, 16 * k);
  L(0, top + 21, -2.3, 7, 19); L(0, top + 21, 1.9, 7, 19);
  // dust where he took off
  x.fillStyle = '#c9592a'; [[96, 8], [80, 6], [112, 5], [66, 4]].forEach(([a, s], i) => x.fillRect(a, GY - 6 - i * 5, s, s));
  const out = await new Promise(r => c.toBlob(r, 'image/png'));
  const sm = document.createElement('canvas'); sm.width = W; sm.height = H; const img = await createImageBitmap(out); sm.getContext('2d').drawImage(img, 0, 0, W, H);
  const b = await new Promise(r => sm.toBlob(r, 'image/png'));
  await fetch('/__save?name=duckndash-card.png', {method: 'POST', body: b});
  return 'saved';
})();
