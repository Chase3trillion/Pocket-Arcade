/* Homepage card (720 x 1152) and shared-link picture (1200 x 630). Load in riddles.html, then await riddleCard(): saves riddles-card.webp and riddles-share.jpg in .preview (copy to the root and to img/share/riddles.jpg). */
window.riddleCard = async preview => {
  await Promise.all([document.fonts.load('60px "Young Serif"'), document.fonts.load('600 40px "Hanken Grotesk"')]); const out = [], L = [['A river has one', 'and never ', 'sleeps', '.'], ['Flowers have one', 'and never ', 'lie down', '.']];
  for (const [W, H, wide, type, file] of [[720, 1152, 0, 'image/webp', '-card.webp'], [1200, 630, 1, 'image/jpeg', '-share.jpg']]){
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#25102f'; g.fillRect(0, 0, W, H);
    const x = wide ? 560 : 50, s = wide ? 50 : 57; let y = wide ? 170 : 112;
    L.forEach(([a, b, u, d]) => { g.strokeStyle = '#7d6189'; g.fillStyle = '#ffdf80'; g.beginPath(); g.arc(x + 20, y - s * .3, 20, 0, 7); g.fill(); g.strokeStyle = '#25102f'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 11, y - s * .3); g.lineTo(x + 18, y - s * .3 + 8); g.lineTo(x + 30, y - s * .3 - 8); g.stroke();
      const X = x + 62; g.font = `${s}px "Young Serif"`; g.fillStyle = '#f7edd2'; g.fillText(a, X, y); g.fillText(b, X, y + s * 1.2); const w = g.measureText(b).width; g.fillStyle = '#ffdf80'; g.fillText(u, X + w, y + s * 1.2); g.fillStyle = '#f7edd2'; g.fillText(d, X + w + g.measureText(u).width, y + s * 1.2); y += s * 2.85; });
    y -= wide ? 0 : 8; g.fillStyle = '#ffdf80'; g.font = `${wide ? 84 : 112}px "Young Serif"`; g.fillText('What is it?', wide ? x + 62 : x, y + (wide ? 30 : 48));
    if (wide){ g.fillStyle = '#f7edd2'; g.font = '104px "Young Serif"'; g.fillText('Clever', 60, 280); g.fillText('Riddles', 60, 388); g.fillStyle = '#c3aecb'; g.font = '500 31px "Hanken Grotesk"'; g.fillText('Every line fits the answer', 62, 450); }
    if (preview){ const i = document.createElement('img'); i.src = c.toDataURL(); i.style.cssText = `position:fixed;z-index:9999;top:0;left:${wide ? 460 : 0}px;height:${wide ? 400 : 700}px`; document.body.append(i); }
    const b = await new Promise(r => c.toBlob(r, type, .88)); await fetch('/__save?name=riddles' + file, {method: 'POST', body: b}); out.push(file + ' ' + (b.size >> 10) + ' KB'); } return out;
};
