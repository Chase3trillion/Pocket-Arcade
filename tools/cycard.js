/* Draws cryptoquote-card.png (960x1536): coded telegram on a cipher machine with lit lamps. Run inside cryptoquote.html: await cyCard()
   Saves .preview/cryptoquote-card.png; copy it to the repo root, then make the webp with tools/shrinkcard.js. */
window.cyCard = async () => {
  await Promise.all(['400 60px "Special Elite"', '500 60px Oswald', '700 60px Oswald'].map(f => document.fonts.load(f)));
  const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  g.fillStyle = lin(0, 0, 0, H, '#3a3f42', '#16181a'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++){ g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 0, 7); g.fill(); }
  // paper
  g.save(); g.translate(480, 330); g.rotate(-.028); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
  g.fillStyle = lin(0, -290, 0, 290, '#f8f1de', '#e8dcba'); g.fillRect(-425, -285, 850, 560); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(90,70,30,.07)'; for (let y = -260; y < 270; y += 44) g.fillRect(-425, y, 850, 2);
  const code = {C: 'X', R: 'K', A: 'V', K: 'G', T: 'N', H: 'R', E: 'W', S: 'Y', O: 'Q', D: 'Z'}, show = new Set('CRTHEO');
  const row = (text, y, u, hot) => {
    const w = [...text].reduce((s, c) => s + (c === ' ' ? u * .6 : u), 0); let x = -w / 2;
    [...text].forEach((ch, i) => {
      if (ch === ' '){ x += u * .6; return; }
      const on = show.has(ch);
      if (ch === hot){ g.fillStyle = '#f2b32f'; g.beginPath(); g.roundRect(x + 2, y - u * 1.02, u - 4, u * 1.62, 8); g.fill(); }
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (on){ g.fillStyle = '#163f7d'; g.font = `400 ${u * .95}px "Special Elite"`; g.fillText(ch, x + u / 2, y - 6); }
      g.fillStyle = '#4b422d'; g.fillRect(x + 6, y, u - 12, 5);
      g.fillStyle = ch === hot ? '#3b2f10' : '#7a6d4e'; g.font = `400 ${u * .48}px "Special Elite"`; g.fillText(code[ch], x + u / 2, y + u * .48);
      x += u;
    });
  };
  row('CRACK', -120, 118, 'A'); row('THE', 55, 118, ''); row('CODE', 230, 118, 'A');
  g.restore();
  // lamps
  const lit = new Set('CRTHEO');
  const lamp = (ch, x, y, r) => {
    const on = lit.has(ch);
    if (on){ const q = g.createRadialGradient(x, y, r * .5, x, y, r * 2); q.addColorStop(0, 'rgba(255,190,70,.6)'); q.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2, 0, 7); g.fill(); }
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = lin(x - r, y - r, x + r, y + r, '#dfe2e3', '#6a6e70'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
    const q = g.createRadialGradient(x - r * .2, y - r * .3, 2, x, y, r * .88);
    (on ? ['#fff3c4', '#f5b437', '#c67f12'] : ['#474c50', '#222527', '#0f1011']).forEach((c, i) => q.addColorStop([0, .7, 1][i], c));
    g.fillStyle = q; g.beginPath(); g.arc(x, y, r * .86, 0, 7); g.fill();
    g.fillStyle = on ? '#3a2502' : '#efe9d8'; g.font = `500 ${r * .95}px Oswald`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x, y + 4);
  };
  [['QWERTYUIOP', 720], ['ASDFGHJKL', 818], ['ZXCVBNM', 916]].forEach(([r, y]) => [...r].forEach((c, i) => lamp(c, 480 + (i - (r.length - 1) / 2) * 94, y, 41)));
  const b = await new Promise(r => cv.toBlob(r, 'image/png')); await fetch('/__save?name=cryptoquote-card.png', {method: 'POST', body: b}); return b.size;
};
