/* Homepage card for Wordsmith. Load in wordsmith.html, then: await wwCard()  -> .preview/wordsmith-card.png (960x1536); then tools/shrinkcard.js. */
async function wwCard(){
  await document.fonts.load('60px "Libre Caslon Text"'); await document.fonts.ready;
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const g = c.getContext('2d'), Q = 104, F = '"Libre Caslon Text",Georgia,serif', R = PA.rng(5);
  g.fillStyle = '#17332a'; g.fillRect(0, 0, 960, 1536);
  g.save(); g.translate(480, 480); g.rotate(-.055); g.scale(.93, .93); g.translate(-4.5 * Q, -.5 * Q);
  const K = {T: ['#7c2c2b', '3W'], D: ['#a06a4c', '2W'], t: ['#254f74', '3L'], d: ['#5b8094', '2L'], '*': ['#a06a4c', '★'], '.': ['#234b3e', '']};
  for (let y = -8; y < 13; y++) for (let x = -4; x < 13; x++){
    const k = K[WWAI.BONUS[((y + 37) % 15) * 15 + (x + 33) % 15]]; g.fillStyle = k[0]; g.fillRect(x * Q, y * Q, Q, Q); g.strokeStyle = 'rgba(201,171,107,.42)'; g.lineWidth = 1.5; g.strokeRect(x * Q, y * Q, Q, Q);
    g.fillStyle = '#f0e4c8'; g.font = `34px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k[1], (x + .5) * Q, (y + .54) * Q);
  }
  const tile = (l, x, y, gold) => {
    const X = x * Q + 3, Y = y * Q + 3, S = Q - 6; g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 16; g.shadowOffsetY = 9; g.fillStyle = '#bda97f'; g.beginPath(); g.roundRect(X, Y, S, S, 6); g.fill(); g.restore();
    const h = g.createLinearGradient(X, Y, X + S, Y + S); h.addColorStop(0, gold ? '#fbedc2' : '#fdf9ee'); h.addColorStop(1, gold ? '#dfc27d' : '#e6dabd'); g.fillStyle = h; g.beginPath(); g.roundRect(X, Y, S, S - 5, 6); g.fill();
    g.fillStyle = '#241c15'; g.font = `66px ${F}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(l, X + S * .46, Y + S * .72); g.font = `24px ${F}`; g.textAlign = 'right'; g.fillText(WWAI.VAL[l.charCodeAt(0) - 64], X + S - 8, Y + S - 13);
  };
  [...'LEXICON'].forEach((l, i) => i !== 5 && tile(l, 1, i - 5)); [...'SCRIBE'].forEach((l, i) => i !== 3 && tile(l, 6, i - 3)); [...'WORDSMITH'].forEach((l, i) => tile(l, i, 0, 1));
  g.restore();
  const v = g.createRadialGradient(480, 520, 300, 480, 560, 980); v.addColorStop(0, 'rgba(255,225,160,.10)'); v.addColorStop(1, 'rgba(6,10,8,.78)'); g.fillStyle = v; g.fillRect(0, 0, 960, 1536);
  const b = await new Promise(r => c.toBlob(r)); await fetch('/__save?name=wordsmith-card.png', {method: 'POST', body: b}); return b.size;
}
