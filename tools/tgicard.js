/* Homepage card for This. Game. Is. Impossible. Run inside impossible.html (local preview):
   it freezes level 2 (the spinner) with the player squeezing past an arm next to a gem, crops the real game canvas
   into a 480x768 portrait card with a fail counter on top, and saves .preview/impossible-card.png (copy it to the repo root). */
(async () => {
  Object.defineProperty(window, 'devicePixelRatio', {get: () => 3, configurable: true});
  window.dispatchEvent(new Event('resize'));
  await new Promise(r => setTimeout(r, 200));
  TGI.play(1);
  TGI.set(h => { h.setLt(52); const p = h.pl(); p.x = 9.6 * 40; p.y = 6.15 * 40; p.dx = -1; p.dy = 1; h.got()[2] = true; h.setMode('shot'); });
  await new Promise(r => setTimeout(r, 150));
  const cv = document.getElementById('tgicv'), PR = cv.width / 960;
  const out = document.createElement('canvas'); out.width = 480; out.height = 768; const g = out.getContext('2d');
  g.fillStyle = '#0e1122'; g.fillRect(0, 0, 480, 768);
  const sx = 6.6 * 40, sy = 56 + 60, sw = 330, sh = 528;               // portrait crop around the spinner
  g.imageSmoothingQuality = 'high';
  g.drawImage(cv, sx * PR, sy * PR, sw * PR, sh * PR, 0, 0, 480, 768);
  const fade = g.createLinearGradient(0, 768 * .36, 0, 768 * .6); fade.addColorStop(0, 'rgba(14,17,34,0)'); fade.addColorStop(1, 'rgba(14,17,34,1)');
  g.fillStyle = fade; g.fillRect(0, 768 * .36, 480, 768 * .64);   // dark under the title text on the homepage
  // the fail counter, big, top left
  g.fillStyle = 'rgba(14,17,34,.88)'; g.beginPath(); g.roundRect(18, 16, 180, 92, 12); g.fill();
  g.strokeStyle = '#ffb000'; g.lineWidth = 3; g.stroke();
  g.font = '700 15px "Space Mono", monospace'; g.fillStyle = '#8d96c4'; g.textBaseline = 'middle'; g.fillText('FAILS', 34, 34);
  g.font = '42px "Anton", Impact, sans-serif'; g.fillStyle = '#ff2e5c'; g.fillText('1,337', 34, 76);
  const blob = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=impossible-card.png', {method: 'POST', body: blob});
  window.TGI_CARD = out.toDataURL();
  console.log('card saved');
})();
