/* Renders aim-card.png (480x768 at 2x) from the game's own drawing code. Run inside aim.html:
   const s = document.createElement('script'); s.src = 'tools/aimcard.js?' + Date.now(); document.head.appendChild(s); */
(async () => {
  const w = 480, h = 768, d = 2, c = document.createElement('canvas'); c.width = w * d; c.height = h * d;
  const g = c.getContext('2d');
  g.drawImage(AIM.makeBG(w, h, d), 0, 0);
  g.scale(d, d);
  // targets (subject in the top half)
  AIM.drawTarget(g, 92, 92, 30);
  AIM.drawTarget(g, 392, 170, 24, .9);
  AIM.drawTarget(g, 120, 330, 20);
  AIM.drawTarget(g, 400, 360, 14);
  // the big one being aimed at
  const X = 250, Y = 215, R = 64;
  AIM.drawTarget(g, X, Y, R);
  // a target bursting
  const bx = 360, by = 78;
  g.strokeStyle = 'rgba(255,246,240,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 34, 0, 7); g.stroke();
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 18; i++){
    const a = i / 18 * 6.283 + rnd() * .3, r = 26 + rnd() * 30, s = 3 + rnd() * 4;
    g.save(); g.translate(bx + Math.cos(a) * r, by + Math.sin(a) * r); g.rotate(rnd() * 6); g.globalAlpha = .9 - r / 90;
    g.fillStyle = i % 2 ? '#ff3d55' : '#fff6f0'; g.fillRect(-s / 2, -s / 3, s, s * .6); g.restore();
  }
  g.font = '800 22px "Baloo 2","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#06131c';
  g.strokeText('287 ms', bx, by - 44); g.fillStyle = '#ffd23f'; g.fillText('287 ms', bx, by - 44);
  // big crosshair on the main target
  g.save(); g.translate(X + 6, Y + 4); g.scale(2, 2); AIM.drawCross(g, 0, 0, 0); g.restore();
  // hearts
  const blob = await new Promise(r => c.toBlob(r));
  await fetch('/__save?name=aim-card.png', {method: 'POST', body: blob});
  window.AIMCARD = 'saved';
})();
