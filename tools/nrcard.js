// Homepage card for Neon Rally: run inside rally.html (fonts loaded). Saves tools/rally-card.png
(async () => {
  await document.fonts.load('40px "Russo One"'); await document.fonts.load('900 40px Orbitron');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = '#060a1c'; x.fillRect(0, 0, W, H);
  const fx = 60, fy = 40, fw = 840, fh = 820;
  let g = x.createRadialGradient(W / 2, 420, 0, W / 2, 420, 700); g.addColorStop(0, '#16205a'); g.addColorStop(1, '#070b20');
  x.fillStyle = g; x.beginPath(); x.roundRect(fx, fy, fw, fh, 30); x.fill();
  x.save(); x.clip();
  x.strokeStyle = 'rgba(120,140,255,.09)'; x.lineWidth = 2; x.beginPath();
  for (let i = fx + 70; i < fx + fw; i += 70){ x.moveTo(i, fy); x.lineTo(i, fy + fh); }
  for (let j = fy + 70; j < fy + fh; j += 70){ x.moveTo(fx, j); x.lineTo(fx + fw, j); }
  x.stroke();
  // centre line + circle
  x.setLineDash([22, 26]); x.strokeStyle = 'rgba(200,210,255,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(fx, 450); x.lineTo(fx + fw, 450); x.stroke(); x.setLineDash([]);
  x.beginPath(); x.arc(W / 2, 450, 90, 0, 7); x.stroke();
  // scores
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '210px "Russo One"';
  x.fillStyle = 'rgba(255,59,212,.2)'; x.fillText('6', W / 2, 255);
  x.fillStyle = 'rgba(54,242,255,.2)'; x.fillText('7', W / 2, 650);
  x.restore();
  // border
  x.save(); x.shadowColor = '#7f8cff'; x.shadowBlur = 30; x.strokeStyle = '#8f9bff'; x.lineWidth = 6; x.beginPath(); x.roundRect(fx, fy, fw, fh, 30); x.stroke(); x.restore();
  // paddles
  const pad = (cx, cy, col) => { x.save(); x.shadowColor = col; x.shadowBlur = 40; const gg = x.createLinearGradient(0, cy - 16, 0, cy + 16); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, col); gg.addColorStop(1, col); x.fillStyle = gg; x.beginPath(); x.roundRect(cx - 105, cy - 16, 210, 32, 16); x.fill(); x.restore(); };
  pad(330, 120, '#ff3bd4');
  // curved trail from top paddle to ball
  x.save(); x.globalCompositeOperation = 'lighter';
  const pts = []; for (let i = 0; i <= 40; i++){ const t = i / 40; pts.push([330 + 60 * t + 260 * t * t, 150 + 400 * t]); }
  pts.forEach((p, i) => { const f = i / pts.length; x.fillStyle = `rgba(255,${Math.round(120 + 100 * f)},${Math.round(230 - 100 * f)},${.08 + f * .3})`; x.beginPath(); x.arc(p[0], p[1], 6 + 16 * f, 0, 7); x.fill(); });
  x.restore();
  // ball
  const [bx, by] = pts[pts.length - 1];
  x.save(); x.shadowColor = '#ffb347'; x.shadowBlur = 60; x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, 26, 0, 7); x.fill(); x.fillStyle = 'rgba(255,179,71,.55)'; x.beginPath(); x.arc(bx, by, 18, 0, 7); x.fill(); x.restore();
  // sparks at the ball
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++){ const a = Math.random() * 7, d = 40 + Math.random() * 90; x.fillStyle = `rgba(255,${150 + Math.random() * 100 | 0},90,${.3 + Math.random() * .6})`; x.beginPath(); x.arc(bx + Math.cos(a) * d, by + Math.sin(a) * d, 3 + Math.random() * 5, 0, 7); x.fill(); }
  x.restore();
  pad(690, 810, '#36f2ff');
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  await fetch('/__save?name=rally-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
