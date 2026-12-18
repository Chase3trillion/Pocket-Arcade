// Homepage card for Ballpark: run inside ballpark.html (fonts loaded); saves .preview/ballpark-card.png (480x768).
// Night stadium: light towers, a green scoreboard with "MORE OR LESS?", two panels (Everest vs K2) and a guess line.
(async () => {
  await document.fonts.load('40px Graduate'); await document.fonts.load('800 40px "Barlow Condensed"');
  const W = 480, H = 768, S = 2, cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const c = cv.getContext('2d'); c.scale(S, S);
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  // sky
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070d24'); g.addColorStop(.45, '#16264a'); g.addColorStop(.62, '#1d3b4a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++){ c.fillStyle = `rgba(255,255,255,${.2 + Math.random() * .5})`; c.fillRect(Math.random() * W, Math.random() * 260, 1.5, 1.5); }
  // stands
  c.fillStyle = '#0d1733'; c.beginPath(); c.moveTo(0, 470); c.lineTo(0, 400); c.quadraticCurveTo(240, 350, 480, 400); c.lineTo(480, 470); c.fill();
  for (let r = 0; r < 6; r++) for (let i = 0; i < 40; i++){ c.fillStyle = ['#2a3a66', '#3b4c7d', '#c8102e55', '#ffc24a44'][(i * 7 + r * 3) % 4]; c.fillRect(i * 12 + (r % 2) * 6, 400 + r * 11 - Math.sin(i / 40 * Math.PI) * 30 + r * 2, 8, 6); }
  // light towers + glow
  for (const x of [52, 428]){
    const gl = c.createRadialGradient(x, 70, 4, x, 70, 230); gl.addColorStop(0, 'rgba(255,250,220,.75)'); gl.addColorStop(.25, 'rgba(255,250,220,.18)'); gl.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = gl; c.fillRect(0, 0, W, 420);
    c.fillStyle = '#2a3350'; c.fillRect(x - 3, 80, 6, 340);
    c.fillStyle = '#d9dbe6'; rr(x - 30, 44, 60, 40, 4); c.fill();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++){ c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x - 20 + i * 13.3, 54 + j * 11, 4.4, 0, 7); c.fill(); }
  }
  // field
  for (let i = 0; i < 9; i++){ c.fillStyle = i % 2 ? '#237848' : '#1d6b3e'; c.beginPath(); c.moveTo(i * 60 - 40, H); c.lineTo(i * 60 + 20, H); c.lineTo(240 + (i * 60 - 220) * .45, 470); c.lineTo(240 + (i * 60 - 280) * .45, 470); c.fill(); }
  c.fillStyle = '#b8783f'; c.fillRect(0, 466, W, 10);
  // scoreboard
  const bx = 34, by = 92, bw = 412, bh = 330;
  c.fillStyle = '#0b2a20'; rr(bx + 2, by + 10, bw, bh, 18); c.fill();
  g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#15503a'); g.addColorStop(1, '#0e3a2a'); c.fillStyle = g; rr(bx, by, bw, bh, 18); c.fill();
  c.strokeStyle = '#f3ead2'; c.lineWidth = 6; rr(bx, by, bw, bh, 18); c.stroke();
  c.fillStyle = '#2a3350'; c.fillRect(150, by + bh + 8, 14, 60); c.fillRect(316, by + bh + 8, 14, 60);
  for (const [x, y] of [[bx + 14, by + 14], [bx + bw - 14, by + 14], [bx + 14, by + bh - 14], [bx + bw - 14, by + bh - 14]]){ c.fillStyle = '#c9c1a6'; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); }
  c.textAlign = 'center';
  c.font = '30px Graduate'; c.fillStyle = '#ffc24a'; c.shadowColor = 'rgba(255,194,74,.7)'; c.shadowBlur = 14; c.fillText('MORE OR LESS?', 240, by + 50); c.shadowBlur = 0;
  // two panels
  const panel = (x, emo, name, val, win) => {
    c.fillStyle = '#07160f'; rr(x, by + 72, 160, 160, 12); c.fill();
    c.strokeStyle = win ? '#4ade80' : '#f3ead2'; c.lineWidth = 3; if (win){ c.shadowColor = '#4ade80'; c.shadowBlur = 16; } rr(x, by + 72, 160, 160, 12); c.stroke(); c.shadowBlur = 0;
    c.font = '50px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillText(emo, x + 80, by + 132);
    c.font = '700 22px "Barlow Condensed"'; c.fillStyle = '#fff6d8'; c.fillText(name, x + 80, by + 166);
    c.fillStyle = '#030b07'; rr(x + 16, by + 180, 128, 40, 7); c.fill();
    c.font = '800 30px "Barlow Condensed"'; c.fillStyle = '#ffc24a'; c.shadowColor = 'rgba(255,194,74,.8)'; c.shadowBlur = 12; c.fillText(val, x + 80, by + 211); c.shadowBlur = 0;
  };
  panel(bx + 22, '🏔️', 'Mount Everest', '8,849 m', true);
  panel(bx + bw - 182, '🏔️', 'K2', '? ? ?', false);
  c.save(); c.translate(240, by + 152); c.rotate(Math.PI / 4); c.fillStyle = '#b9b2a0'; c.fillRect(-21, -17, 42, 42); c.fillStyle = '#fff'; c.fillRect(-21, -21, 42, 42); c.restore();
  c.font = '15px Graduate'; c.fillStyle = '#c8102e'; c.fillText('OR', 240, by + 158);
  // guess meter
  g = c.createLinearGradient(bx + 30, 0, bx + bw - 30, 0);
  [['#4b1f1b', 0], ['#6b5418', .3], ['#1f6b3d', .46], ['#2fa65a', .5], ['#1f6b3d', .54], ['#6b5418', .7], ['#4b1f1b', 1]].forEach(([col, k]) => g.addColorStop(k, col));
  c.fillStyle = g; rr(bx + 30, by + 262, bw - 60, 34, 6); c.fill();
  c.fillStyle = '#4ade80'; c.shadowColor = '#4ade80'; c.shadowBlur = 10; c.fillRect(239, by + 254, 4, 50);
  c.fillStyle = '#ffc24a'; c.shadowColor = '#ffc24a'; c.fillRect(268, by + 254, 4, 50); c.shadowBlur = 0;
  c.font = '800 14px "Barlow Condensed"'; c.fillStyle = '#05301a'; c.fillStyle = '#4ade80'; rr(216, by + 237, 50, 16, 4); c.fill(); c.fillStyle = '#05301a'; c.fillText('ANSWER', 241, by + 249);
  c.fillStyle = '#ffc24a'; rr(254, by + 305, 32, 16, 4); c.fill(); c.fillStyle = '#2a1d00'; c.fillText('YOU', 270, by + 317);
  // baseball
  c.save(); c.translate(408, 470); c.rotate(-.4);
  c.fillStyle = '#fbf7ec'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 12; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#d23a3a'; c.lineWidth = 2.5; for (const s of [-1, 1]){ c.beginPath(); c.arc(s * 46, 0, 32, Math.PI - .75, Math.PI + .75); if (s < 0){ c.beginPath(); c.arc(-46, 0, 32, -.75, .75); } c.stroke(); }
  c.restore();
  const b = await new Promise(r => cv.toBlob(r, 'image/png'));
  await fetch('/__save?name=ballpark-card.png', {method: 'POST', body: b});
  return 'saved';
})();
