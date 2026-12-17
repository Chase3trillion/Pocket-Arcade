// Homepage card for Headbands: run inside headbands.html. Draws a head with a phone on its forehead showing a word, saves .preview/headbands-card.png.
(async () => {
  await document.fonts.load('400 80px "Bowlby One"'); await document.fonts.load('800 80px "Baloo 2"');
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  let bg = g.createRadialGradient(480, 420, 50, 480, 600, 1100); bg.addColorStop(0, '#6a32b8'); bg.addColorStop(.5, '#34156a'); bg.addColorStop(1, '#1a0838');
  g.fillStyle = bg; g.fillRect(0, 0, 960, 1536);
  // rays
  g.save(); g.translate(480, 470); g.globalAlpha = .07; g.fillStyle = '#fff';
  for (let i = 0; i < 18; i++){ g.rotate(Math.PI / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1400); g.lineTo(90, -1400); g.fill(); }
  g.restore();
  // confetti
  const cols = ['#ff4f8b', '#ffd23f', '#14b8c4', '#2fbf71', '#fff'];
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++){ g.save(); g.translate(rnd() * 960, rnd() * 900); g.rotate(rnd() * 6); g.fillStyle = cols[i % 5]; g.globalAlpha = .85; g.fillRect(-9, -4, 18, 8); g.restore(); }
  // head (back of the guesser's view: a big cartoon head)
  const hx = 480, hy = 690;
  g.fillStyle = '#f2b48a'; g.beginPath(); g.ellipse(hx, hy, 250, 290, 0, 0, Math.PI * 2); g.fill();
  { const sh = g.createRadialGradient(hx - 80, hy - 60, 40, hx, hy, 300); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(120,50,20,.18)'); g.fillStyle = sh; g.beginPath(); g.ellipse(hx, hy, 250, 290, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f2b48a'; g.beginPath(); g.ellipse(hx - 250, hy + 40, 40, 70, 0, 0, 7); g.ellipse(hx + 250, hy + 40, 40, 70, 0, 0, 7); g.fill();

  // eyes looking up, open mouth (thinking hard)
  g.fillStyle = '#fff'; [[-90], [90]].forEach(([dx]) => { g.beginPath(); g.ellipse(hx + dx, hy + 60, 46, 54, 0, 0, 7); g.fill(); });
  g.fillStyle = '#2a1a10'; [[-90], [90]].forEach(([dx]) => { g.beginPath(); g.arc(hx + dx + 6, hy + 34, 22, 0, 7); g.fill(); });
  g.strokeStyle = '#2a1a10'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(hx - 130, hy - 10); g.quadraticCurveTo(hx - 90, hy - 30, hx - 50, hy - 14); g.stroke();
  g.beginPath(); g.moveTo(hx + 50, hy - 14); g.quadraticCurveTo(hx + 90, hy - 30, hx + 130, hy - 10); g.stroke();
  g.fillStyle = '#7a2230'; g.beginPath(); g.ellipse(hx, hy + 185, 46, 36, 0, 0, 7); g.fill();
  // headband
  g.save(); g.beginPath(); g.ellipse(hx, hy, 252, 292, 0, 0, Math.PI * 2); g.clip();
  const by = hy - 175; g.fillStyle = '#3b2314'; g.fillRect(hx - 260, hy - 300, 520, 140);
  for (let x = hx - 260, i = 0; x < hx + 260; x += 44, i++){ g.fillStyle = ['#ff4f8b', '#ffd23f', '#14b8c4'][i % 3]; g.fillRect(x, by, 44, 70); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(hx - 260, by + 54, 520, 16); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(hx - 260, by, 520, 10);
  g.restore();
  // phone on the forehead (landscape), slightly tilted
  g.save(); g.translate(hx, 300); g.rotate(-.06);
  const PW = 640, PH = 330;
  g.fillStyle = 'rgba(0,0,0,.25)'; rr(-PW / 2 + 8, -PH / 2 + 14, PW, PH, 46); g.fill();
  g.fillStyle = '#16121c'; rr(-PW / 2, -PH / 2, PW, PH, 46); g.fill();
  g.fillStyle = '#2fbf71'; rr(-PW / 2 + 22, -PH / 2 + 22, PW - 44, PH - 44, 28); g.fill();
  g.save(); rr(-PW / 2 + 22, -PH / 2 + 22, PW - 44, PH - 44, 28); g.clip();
  g.globalAlpha = .1; g.fillStyle = '#fff'; for (let x = -PW; x < PW; x += 56){ g.beginPath(); g.moveTo(x, -PH); g.lineTo(x + 28, -PH); g.lineTo(x + 28 + PH * 2, PH); g.lineTo(x + PH * 2, PH); g.fill(); }
  g.globalAlpha = 1; g.restore();
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(-110, -PH / 2 + 38, 96, 46, 23); g.fill(); rr(14, -PH / 2 + 38, 96, 46, 23); g.fill();
  g.fillStyle = '#fff'; g.font = '400 30px "Bowlby One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('42', -62, -PH / 2 + 62); g.fillText('✓ 7', 62, -PH / 2 + 62);
  g.font = '800 128px "Baloo 2"'; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillText('Penguin', 0, 52); g.fillStyle = '#fff'; g.fillText('Penguin', 0, 44);
  g.restore();
  // hands holding the phone
  g.fillStyle = '#f2b48a'; g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 4;
  [[150, 330, .3], [810, 290, -.3]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); rr(-44, -70, 88, 150, 40); g.fill(); g.stroke(); g.restore(); });
  // tilt arrows
  const arrow = (x, y, up, col, label) => {
    g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = '#1a0838'; g.lineWidth = 8;
    g.beginPath(); const s = up ? -1 : 1;
    g.moveTo(-34, -40 * s); g.lineTo(34, -40 * s); g.lineTo(34, 10 * s); g.lineTo(66, 10 * s); g.lineTo(0, 80 * s); g.lineTo(-66, 10 * s); g.lineTo(-34, 10 * s); g.closePath(); g.stroke(); g.fill();
    g.fillStyle = '#fff'; g.font = '400 30px "Bowlby One"'; g.textAlign = 'center'; g.fillText(label, 0, up ? 140 : -76);
    g.restore();
  };
  arrow(110, 640, false, '#2fbf71', 'GOT IT'); arrow(850, 660, true, '#ff8a1f', 'PASS');
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  await fetch('/__save?name=headbands-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
