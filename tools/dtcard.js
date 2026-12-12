// Country Detective homepage card (960x1536). Run inside detective.html.
(async () => {
  await document.fonts.load('700 40px "Oswald"'); await document.fonts.load('40px "Special Elite"'); await document.fonts.load('40px "Kalam"');
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  // cork
  x.fillStyle = '#b07f52'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++){ const v = Math.random(); x.fillStyle = v < .5 ? `rgba(70,38,12,${Math.random() * .35})` : `rgba(230,190,140,${Math.random() * .25})`; const s = 1 + Math.random() * 3; x.fillRect(Math.random() * W, Math.random() * 820, s, s); }
  const vg = x.createRadialGradient(480, 360, 120, 480, 380, 720); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,12,2,.65)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  const img = code => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code]); });
  const cards = [
    {cx: 210, cy: 170, r: -.06, code: 'br', name: 'BRAZIL', clue: 'C1 and D4 border\neach other.'},
    {cx: 500, cy: 140, r: .05, code: 'jp', name: 'JAPAN', clue: 'All of Column 5 are\nisland countries.'},
    {cx: 780, cy: 200, r: -.04, code: null},
    {cx: 250, cy: 470, r: .04, code: null},
    {cx: 540, cy: 450, r: -.05, code: 'eg', name: 'EGYPT', clue: 'B3 borders the\nCaspian Sea.'},
    {cx: 800, cy: 500, r: .07, code: 'fr', name: 'FRANCE', clue: 'Each row is a\ndifferent continent.'},
    {cx: 380, cy: 720, r: -.03, code: null}];
  const pins = ['#d8342c', '#2f6fd6', '#e0a821', '#2f9a55', '#d8342c', '#2f6fd6', '#e0a821'];
  const cw = 240, ch = 180;
  for (const c of cards) c.im = c.code ? await img(c.code) : null;
  const pinPos = c => [c.cx + Math.sin(c.r) * (-ch / 2 + 6), c.cy - ch / 2 + 6];
  // red strings between pins
  const links = [[0, 4], [4, 5], [1, 4], [4, 6], [0, 3], [5, 2]];
  x.lineCap = 'round';
  for (const [a, b] of links){
    const [x0, y0] = pinPos(cards[a]), [x1, y1] = pinPos(cards[b]);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.hypot(x1 - x0, y1 - y0) * .12;
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(x0 + 3, y0 + 5); x.quadraticCurveTo(mx + 3, my + 5, x1 + 3, y1 + 5); x.stroke();
    x.strokeStyle = '#c8201b'; x.lineWidth = 5; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx, my, x1, y1); x.stroke();
  }
  // cards
  cards.forEach((c, k) => {
    x.save(); x.translate(c.cx, c.cy); x.rotate(c.r);
    x.shadowColor = 'rgba(30,12,2,.55)'; x.shadowBlur = 18; x.shadowOffsetX = 5; x.shadowOffsetY = 10;
    x.fillStyle = c.code ? '#fbf6e8' : '#efe4c8'; x.fillRect(-cw / 2, -ch / 2, cw, ch);
    x.shadowColor = 'transparent';
    x.strokeStyle = 'rgba(200,48,42,.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-cw / 2, -ch / 2 + 30); x.lineTo(cw / 2, -ch / 2 + 30); x.stroke();
    x.strokeStyle = 'rgba(70,110,170,.22)'; x.lineWidth = 1.5; for (let yy = -ch / 2 + 54; yy < ch / 2; yy += 24){ x.beginPath(); x.moveTo(-cw / 2, yy); x.lineTo(cw / 2, yy); x.stroke(); }
    if (c.code){
      x.drawImage(c.im, -cw / 2 + 16, -ch / 2 + 40, 60, 42); x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeRect(-cw / 2 + 16, -ch / 2 + 40, 60, 42);
      x.fillStyle = '#23262e'; x.font = '700 30px "Oswald"'; x.textBaseline = 'middle'; x.fillText(c.name, -cw / 2 + 88, -ch / 2 + 62);
      x.fillStyle = '#1f3b7a'; x.font = '24px "Kalam"'; x.textAlign = 'center';
      c.clue.split('\n').forEach((l, i) => x.fillText(l, 0, 28 + i * 28));
      x.textAlign = 'left';
    } else {
      x.fillStyle = 'rgba(35,38,46,.3)'; x.font = '110px "Special Elite"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, 14); x.textAlign = 'left';
    }
    x.restore();
  });
  // pins
  cards.forEach((c, k) => {
    const [px, py] = pinPos(c);
    x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(px + 4, py + 6, 15, 0, Math.PI * 2); x.fill();
    const g = x.createRadialGradient(px - 5, py - 6, 2, px, py, 16); g.addColorStop(0, '#fff'); g.addColorStop(.25, pins[k]); g.addColorStop(1, 'rgba(0,0,0,.6)');
    x.fillStyle = pins[k]; x.beginPath(); x.arc(px, py, 15, 0, Math.PI * 2); x.fill(); x.fillStyle = g; x.fill();
  });
  // magnifying glass over the mystery card at the bottom
  const gx = 390, gy = 700, R = 115;
  x.save(); x.translate(gx, gy); x.rotate(-.6);
  x.fillStyle = '#4a2a14'; x.beginPath(); x.roundRect(R - 10, -24, 220, 48, 22); x.fill();
  x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.roundRect(R, -20, 200, 12, 6); x.fill();
  x.restore();
  x.save(); x.beginPath(); x.arc(gx, gy, R, 0, Math.PI * 2); x.clip();
  x.fillStyle = 'rgba(210,235,255,.18)'; x.fillRect(gx - R, gy - R, R * 2, R * 2);
  const lg = x.createLinearGradient(gx - R, gy - R, gx + R, gy + R); lg.addColorStop(0, 'rgba(255,255,255,.45)'); lg.addColorStop(.35, 'rgba(255,255,255,0)'); x.fillStyle = lg; x.fillRect(gx - R, gy - R, R * 2, R * 2);
  x.restore();
  x.lineWidth = 18; x.strokeStyle = '#c9a24a'; x.beginPath(); x.arc(gx, gy, R, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 4; x.strokeStyle = '#f5dc8f'; x.beginPath(); x.arc(gx, gy, R - 7, Math.PI * 1.1, Math.PI * 1.6); x.stroke();
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .88));
  await fetch('/__save?name=detective-card.jpg', {method: 'POST', body: blob});
  window.DTCARD = 1;
})();
