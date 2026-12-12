/* Renders flipside-card.png (480x768 at 2x): close-up of the board's top-left corner with a disc mid-flip.
   Run inside flipside.html: const s=document.createElement('script'); s.src='tools/fscard.js?'+Date.now(); document.head.appendChild(s); */
(async () => {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536;
  const g = c.getContext('2d'), F = 62, S = 180;
  // wood frame
  let gr = g.createLinearGradient(0, 0, 960, 1536); gr.addColorStop(0, '#8a5530'); gr.addColorStop(.55, '#5c331a'); gr.addColorStop(1, '#3e2110');
  g.fillStyle = gr; g.fillRect(0, 0, 960, 1536);
  for (let x = -1600; x < 960; x += 14){ g.strokeStyle = `rgba(255,220,170,${.03 + (x % 5 === 0 ? .03 : 0)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 190, 1536); g.stroke(); }
  g.fillStyle = 'rgba(255,220,180,.35)'; g.fillRect(0, 0, 960, 3);
  // felt
  g.save(); g.beginPath(); g.rect(F, F, 960, 1536); g.clip();
  gr = g.createRadialGradient(480, 600, 0, 480, 600, 1100); gr.addColorStop(0, '#24894f'); gr.addColorStop(.7, '#16673a'); gr.addColorStop(1, '#11512d');
  g.fillStyle = gr; g.fillRect(F, F, 960, 1536);
  gr = g.createRadialGradient(300, 300, 0, 300, 300, 700); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(F, F, 960, 1536);
  g.strokeStyle = 'rgba(0,30,10,.6)'; g.lineWidth = 2;
  for (let i = 0; i <= 9; i++){ g.beginPath(); g.moveTo(F + i * S, F); g.lineTo(F + i * S, 1536); g.stroke(); g.beginPath(); g.moveTo(F, F + i * S); g.lineTo(960, F + i * S); g.stroke(); }
  g.fillStyle = '#0c3e21'; g.beginPath(); g.arc(F + 2 * S, F + 2 * S, 9, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.strokeRect(F, F, 960, 1536);
  g.restore();
  // labels
  g.fillStyle = 'rgba(255,226,190,.75)'; g.font = '800 30px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  'abcde'.split('').forEach((l, i) => g.fillText(l, F + i * S + S / 2, F / 2 + 2));
  for (let i = 0; i < 8; i++) g.fillText(i + 1, F / 2, F + i * S + S / 2 + 2);
  const R = S * .41;
  function disc(col, row, color, squash, lift){
    const x = F + col * S + S / 2, y = F + row * S + S / 2 - (lift || 0);
    g.save(); g.fillStyle = `rgba(0,0,0,${lift ? .3 : .5})`; g.filter = `blur(${lift ? 14 : 6}px)`;
    g.beginPath(); g.ellipse(x + 2, y + 10 + (lift || 0) * 1.1, R * (squash || 1) * (lift ? 1.05 : 1), R, 0, 0, 7); g.fill(); g.restore();
    const sq = squash || 1, rr = R * (lift ? 1.12 : 1);
    if (squash){   // the disc's edge while turning
      g.fillStyle = '#3c3a36'; g.beginPath(); g.ellipse(x + rr * .1, y, rr * sq + 6, rr, 0, 0, 7); g.fill();
    }
    g.save(); g.translate(x, y); g.scale(sq, 1);
    const rg = g.createRadialGradient(-rr * .32, -rr * .44, 0, 0, 0, rr);
    if (color === 'b'){ rg.addColorStop(0, '#8a8a8a'); rg.addColorStop(.3, '#2a2a2a'); rg.addColorStop(.62, '#0b0b0b'); rg.addColorStop(1, '#000'); }
    else { rg.addColorStop(0, '#fff'); rg.addColorStop(.3, '#f6f3ec'); rg.addColorStop(.62, '#ddd8cd'); rg.addColorStop(1, '#a8a296'); }
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill();
    g.strokeStyle = color === 'b' ? 'rgba(0,0,0,.8)' : 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke();
    g.restore();
  }
  function dot(col, row, c, r, a){ g.save(); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(F + col * S + S / 2, F + row * S + S / 2, r, 0, 7); g.fill(); g.restore(); }
  const L = [['b', 'b', 'w', '', ''], ['b', 'w', 'w', 'w', ''], ['w', 'b', 'F', 'b', ''], ['b', 'w', 'b', 'b', 'w'], ['', '', 'w', 'b', ''], ['', '', '', 'w', '']];
  L.forEach((r, y) => r.forEach((v, x) => { if (v === 'b' || v === 'w') disc(x, y, v); }));
  [[4, 0], [4, 1], [0, 4], [1, 4], [4, 2]].forEach(([x, y]) => dot(x, y, '#071c10', 16, .55));
  disc(2, 2, 'w', .32, 26);
  dot(3, 2, '#ff5a4a', 12, 1);
  await fetch('/__save?name=flipside-card.png', {method: 'POST', body: await new Promise(r => c.toBlob(r))});
  window.FSCARD = 'saved';
})();
