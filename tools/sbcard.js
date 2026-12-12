// Homepage card for Spelling Bee: run inside spelling.html (fonts loaded). Saves tools/spelling-card.png
(async () => {
  await document.fonts.load('900 40px "Playfair Display"'); await document.fonts.load('600 40px "Lora"');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0f14'); g.addColorStop(.5, '#1c0a10'); g.addColorStop(.5, '#3a2414'); g.addColorStop(.6, '#5b3a1f'); g.addColorStop(1, '#3a2414');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // spotlight
  let r = x.createRadialGradient(W / 2, 470, 10, W / 2, 470, 430); r.addColorStop(0, 'rgba(255,226,160,.38)'); r.addColorStop(1, 'rgba(255,226,160,0)');
  x.fillStyle = r; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,236,190,.08)'; x.beginPath(); x.moveTo(W / 2 - 40, 120); x.lineTo(W / 2 + 40, 120); x.lineTo(W / 2 + 300, 900); x.lineTo(W / 2 - 300, 900); x.fill();
  // curtains
  const curtain = (x0, w, flip) => {
    for (let i = 0; i < w; i += 1){
      const t = (i % 40) / 40, v = Math.sin(t * Math.PI * 2);
      const c = Math.round(120 + v * 60);
      x.fillStyle = `rgb(${c + 40},${Math.round(c * .12)},${Math.round(c * .2)})`;
      const xx = flip ? x0 + w - i : x0 + i;
      const end = H * (.62 + .3 * Math.pow(i / w, 2));
      x.fillRect(xx, 0, 1.2, end);
    }
  };
  curtain(0, 150, false); curtain(W - 150, 150, true);
  // valance
  for (let i = 0; i < W; i++){ const v = Math.sin(i / 70 * Math.PI * 2); const c = Math.round(150 + v * 45); x.fillStyle = `rgb(${c + 30},${Math.round(c * .14)},${Math.round(c * .22)})`; x.fillRect(i, 0, 1.2, 110); }
  x.fillStyle = '#d6ae55'; x.fillRect(0, 106, W, 10);
  for (let i = 10; i < W; i += 28){ x.beginPath(); x.arc(i, 122, 8, 0, Math.PI * 2); x.fill(); }
  // title
  x.textAlign = 'center'; x.fillStyle = '#f6ead2'; x.font = '900 92px "Playfair Display"';
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 14; x.fillText('Spelling Bee', W / 2, 250); x.shadowBlur = 0;
  // speaker button + ring
  const cx = W / 2, cy = 470;
  x.lineWidth = 22; x.strokeStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(cx, cy, 150, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = '#f1c75b'; x.shadowColor = 'rgba(241,199,91,.8)'; x.shadowBlur = 24; x.lineCap = 'round';
  x.beginPath(); x.arc(cx, cy, 150, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * .68); x.stroke(); x.shadowBlur = 0;
  r = x.createRadialGradient(cx - 40, cy - 45, 10, cx, cy, 125); r.addColorStop(0, '#fff4c9'); r.addColorStop(.45, '#e7bb52'); r.addColorStop(1, '#a8771f');
  x.fillStyle = r; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 30; x.shadowOffsetY = 14;
  x.beginPath(); x.arc(cx, cy, 118, 0, Math.PI * 2); x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.save(); x.translate(cx - 62, cy - 62); x.scale(2.6, 2.6); x.fillStyle = '#3a1a0e'; x.strokeStyle = '#3a1a0e'; x.lineWidth = 3.5; x.lineCap = 'round';
  x.fill(new Path2D('M8 18h8l11-9v30l-11-9H8z')); x.stroke(new Path2D('M32 17c3 2 4 4.5 4 7s-1 5-4 7')); x.stroke(new Path2D('M36.5 11.5c5 3.5 7 8 7 12.5s-2 9-7 12.5')); x.restore();
  // bee
  const bee = (bx, by, s, rot) => {
    x.save(); x.translate(bx, by); x.rotate(rot); x.scale(s, s);
    x.fillStyle = 'rgba(220,240,255,.8)'; x.strokeStyle = '#9ab'; x.lineWidth = .8;
    x.beginPath(); x.ellipse(15, 8, 7, 6, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(24, 7, 6, 5.5, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#f6c431'; x.strokeStyle = '#2a1a08'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(20, 19, 13, 10, 0, 0, 7); x.fill(); x.stroke();
    x.save(); x.beginPath(); x.ellipse(20, 19, 13, 10, 0, 0, 7); x.clip(); x.lineWidth = 3.2; x.beginPath(); x.moveTo(15, 5); x.lineTo(15, 32); x.moveTo(21, 5); x.lineTo(21, 32); x.moveTo(27, 5); x.lineTo(27, 32); x.stroke(); x.restore();
    x.fillStyle = '#2a1a08'; x.beginPath(); x.arc(30, 16, 1.8, 0, 7); x.fill();
    x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(7, 19); x.lineTo(2, 19); x.stroke();
    x.restore();
  };
  bee(650, 300, 4.2, -.15);
  x.strokeStyle = 'rgba(246,234,210,.4)'; x.lineWidth = 4; x.setLineDash([2, 14]); x.lineCap = 'round';
  x.beginPath(); x.moveTo(640, 380); x.bezierCurveTo(560, 420, 700, 470, 600, 360); x.stroke(); x.setLineDash([]);
  // typing box
  const bx = 190, by = 660, bw = 580, bh = 110;
  x.fillStyle = '#fbf6e8'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 24; x.shadowOffsetY = 10;
  x.beginPath(); x.roundRect(bx, by, bw, bh, 14); x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.strokeStyle = '#f1c75b'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#2a120a'; x.font = '600 66px "Lora"'; x.letterSpacing = '8px'; x.fillText('spell', W / 2 - 6, by + 78); x.letterSpacing = '0px';
  const tw = x.measureText('spell').width; x.fillRect(W / 2 + 92, by + 24, 4, 64);
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  await fetch('/__save?name=spelling-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
