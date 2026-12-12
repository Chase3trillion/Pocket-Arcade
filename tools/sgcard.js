// Suguru homepage card (960x1536). Run inside suguru.html (fonts loaded): eval(await fetch('/tools/sgcard.js').then(r=>r.text()))
(async () => {
  await document.fonts.load('800 80px "Shippori Mincho B1"'); await document.fonts.load('700 80px "Zen Maru Gothic"');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  // indigo with seigaiha waves
  x.fillStyle = '#1b2244'; x.fillRect(0, 0, W, H);
  const R = 60;
  for (let row = -1; row < H / (R / 2) + 2; row++){
    const y = row * R / 2, off = (row % 2) * R;
    for (let cx = -R * 2 + off; cx < W + R * 2; cx += R * 2){
      for (let k = 0; k < 4; k++){
        const r = R * (1 - k * 0.24);
        x.beginPath(); x.arc(cx, y + R, r, Math.PI, 0);
        x.fillStyle = k % 2 ? '#1b2244' : '#1b2244'; x.fill();
        x.lineWidth = 5; x.strokeStyle = '#273163'; x.stroke();
      }
    }
  }
  // glow behind the board
  const gl = x.createRadialGradient(480, 330, 40, 480, 400, 520); gl.addColorStop(0, 'rgba(255,214,160,.28)'); gl.addColorStop(1, 'rgba(255,214,160,0)');
  x.fillStyle = gl; x.fillRect(0, 0, W, H);
  // the board: 5x5 puzzle (regions + numbers, a few shown)
  const regs = '1115501245022440224400333';
  const P5 = sgParse(5, regs), g5 = new Int8Array(25);
  const rec = () => { const cc = sgCands(P5, g5); let b = -1; for (let i = 0; i < 25; i++) if (!g5[i]){ if (!cc[i]) return false; if (b < 0 || sgPop(cc[i]) < sgPop(cc[b])) b = i; } if (b < 0) return true; for (const v of sgList(cc[b])){ g5[b] = v; if (rec()) return true; } g5[b] = 0; return false; };
  if (!rec()) throw 'no solution';
  const mask = 'x.x.x' + '.x..x' + 'x.x..' + '..x.x' + 'x.x.x';
  const show = Array.from(g5, (v, i) => mask[i] === 'x' ? String(v) : ' ').join('');
  const cols = {0: '#f8d8ae', 1: '#f6c9d0', 2: '#c3ddf1', 3: '#cfe4b4', 4: '#ddd0ee', 5: '#f2e7a4'};
  x.save();
  x.translate(480, 345); x.rotate(-0.07);
  const S = 530, c = S / 5;
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
  x.fillStyle = '#f5eddc'; x.fillRect(-S / 2 - 26, -S / 2 - 26, S + 52, S + 52);
  x.shadowColor = 'transparent';
  // paper fibres
  for (let i = 0; i < 900; i++){ x.strokeStyle = `rgba(140,110,60,${Math.random() * .12})`; x.lineWidth = Math.random() * 1.4; const px = -S / 2 - 26 + Math.random() * (S + 52), py = -S / 2 - 26 + Math.random() * (S + 52); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.random() * 30 - 15, py + Math.random() * 4 - 2); x.stroke(); }
  x.translate(-S / 2, -S / 2);
  for (let i = 0; i < 25; i++){ x.fillStyle = cols[regs[i]]; x.globalAlpha = .85; x.fillRect(i % 5 * c, (i / 5 | 0) * c, c, c); }
  x.globalAlpha = 1;
  x.lineCap = 'round';
  for (let y = 0; y < 5; y++) for (let xx = 0; xx < 5; xx++){
    const i = y * 5 + xx;
    if (xx < 4){ const th = regs[i] !== regs[i + 1]; x.setLineDash(th ? [] : [8, 7]); x.lineWidth = th ? 9 : 2; x.strokeStyle = th ? '#1f1b2d' : 'rgba(31,27,45,.3)'; x.beginPath(); x.moveTo((xx + 1) * c, y * c); x.lineTo((xx + 1) * c, (y + 1) * c); x.stroke(); }
    if (y < 4){ const th = regs[i] !== regs[i + 5]; x.setLineDash(th ? [] : [8, 7]); x.lineWidth = th ? 9 : 2; x.strokeStyle = th ? '#1f1b2d' : 'rgba(31,27,45,.3)'; x.beginPath(); x.moveTo(xx * c, (y + 1) * c); x.lineTo((xx + 1) * c, (y + 1) * c); x.stroke(); }
  }
  x.setLineDash([]); x.lineWidth = 14; x.strokeStyle = '#1f1b2d'; x.strokeRect(0, 0, S, S);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < 25; i++){
    if (show[i] === ' ') continue;
    const given = (i * 7) % 3 !== 0;
    x.font = given ? '800 66px "Shippori Mincho B1"' : '700 62px "Zen Maru Gothic"';
    x.fillStyle = given ? '#1f1b2d' : '#2a4a9e';
    x.fillText(show[i], i % 5 * c + c / 2, (i / 5 | 0) * c + c / 2 + 4);
  }
  // selected square with a vermilion ring
  x.lineWidth = 7; x.strokeStyle = '#d9473a'; x.strokeRect(1 * c + 5, 2 * c + 5, c - 10, c - 10);
  x.restore();
  // red seal
  x.save(); x.translate(730, 590); x.rotate(-0.22);
  x.shadowColor = 'rgba(80,10,5,.5)'; x.shadowBlur = 16; x.shadowOffsetY = 6;
  const sg = x.createRadialGradient(-25, -30, 10, 0, 0, 120); sg.addColorStop(0, '#ea5b48'); sg.addColorStop(1, '#b02a20');
  x.fillStyle = sg; x.beginPath(); x.arc(0, 0, 100, 0, Math.PI * 2); x.fill();
  x.shadowColor = 'transparent';
  x.strokeStyle = '#fff3e2'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 85, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#fff3e2'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 30px "Shippori Mincho B1"'; x.fillText('SOLVED', 0, -8);
  x.font = '700 25px "Zen Maru Gothic"'; x.fillText('1 · 2 · 3', 0, 34);
  x.restore();
  // sakura petals
  const petal = (px, py, s, r) => { x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s);
    const pg = x.createLinearGradient(-14, -10, 14, 10); pg.addColorStop(0, '#ffdbe3'); pg.addColorStop(1, '#f190a8');
    x.fillStyle = pg; x.beginPath(); x.moveTo(0, -16); x.bezierCurveTo(16, -14, 18, 8, 0, 16); x.bezierCurveTo(-18, 8, -16, -14, 0, -16); x.fill();
    x.strokeStyle = 'rgba(190,60,90,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -12); x.lineTo(0, 10); x.stroke(); x.restore(); };
  [[130, 110, 1.4, .5], [820, 70, 1.1, -.8], [880, 300, 1.6, 2.1], [90, 520, 1.2, 1.2], [170, 760, 1.5, -.4], [860, 820, 1.0, .9], [600, 40, .9, 1.7], [330, 820, 1.1, 2.6], [40, 300, .9, -1.4]].forEach(p => petal(...p));
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .88));
  await fetch('/__save?name=suguru-card.jpg', {method: 'POST', body: blob});
  window.SGCARD = cv.toDataURL('image/png').length;
})();
