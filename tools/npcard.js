// Homepage card for Name That Punchline: run inside punchline.html (fonts loaded), saves .preview/punchline-card.png (480x768).
(async () => {
  await document.fonts.load('40px "Luckiest Guy"'); await document.fonts.load('800 20px Nunito');
  const W = 480, H = 768, S = 2, c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const x = c.getContext('2d'); x.scale(S, S);
  // brick wall
  x.fillStyle = '#6a3123'; x.fillRect(0, 0, W, H);
  for (let r = 0; r * 34 < H; r++) for (let k = -1; k * 68 < W + 68; k++) {
    const bx = k * 68 + (r % 2 ? 34 : 0), by = r * 34, sh = 0.85 + ((r * 7 + k * 13) % 5) * 0.05;
    x.fillStyle = `rgb(${122 * sh | 0},${59 * sh | 0},${44 * sh | 0})`; x.fillRect(bx + 3, by + 3, 65, 31);
  }
  x.fillStyle = 'rgba(14,8,6,.55)'; x.fillRect(0, 0, W, H);
  const sp = x.createRadialGradient(240, 250, 10, 240, 250, 300); sp.addColorStop(0, 'rgba(255,236,170,.45)'); sp.addColorStop(1, 'rgba(255,236,170,0)');
  x.fillStyle = sp; x.fillRect(0, 0, W, H);
  // curtain valance
  const cg = x.createLinearGradient(0, 0, 0, 70); cg.addColorStop(0, '#c21f36'); cg.addColorStop(1, '#8c1022'); x.fillStyle = cg; x.fillRect(0, 0, W, 70);
  for (let i = 0; i < W; i += 40) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 3, 70); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i + 20, 0, 3, 70); }
  x.fillStyle = '#e0b04a'; x.fillRect(0, 70, W, 6);
  // speech bubble with setup
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
  x.lineWidth = 4; x.strokeStyle = '#1b1020';
  rr(40, 108, 400, 120, 24); x.fillStyle = '#fff'; x.fill(); x.stroke();
  x.beginPath(); x.moveTo(225, 226); x.lineTo(240, 250); x.lineTo(258, 226); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.fillRect(222, 220, 40, 8);
  x.fillStyle = '#1e130c'; x.font = '800 25px Nunito'; x.textAlign = 'center';
  x.fillText('A horse walks into a bar.', 240, 155); x.fillText('The bartender asks:', 240, 190);
  // microphone
  x.save(); x.translate(240, 268);
  x.fillStyle = '#222'; x.fillRect(-4, 34, 8, 60);
  const mg = x.createLinearGradient(-20, 0, 20, 0); mg.addColorStop(0, '#666'); mg.addColorStop(.4, '#eee'); mg.addColorStop(1, '#555');
  x.fillStyle = mg; x.beginPath(); x.ellipse(0, 12, 20, 26, 0, 0, 7); x.fill(); x.strokeStyle = '#1b1020'; x.lineWidth = 3; x.stroke();
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; for (let i = -12; i <= 12; i += 6) { x.beginPath(); x.moveTo(i, -6); x.lineTo(i, 32); x.stroke(); }
  x.restore();
  // punchline chips
  const chips = [['"Why the long face?"', '#2fbf71', '#fff', -4], ['A-salted.', '#fff8e7', '#2a1810', 3], ['"I\'m a frayed knot."', '#fff8e7', '#2a1810', -2], ['Rustling.', '#c8213a', '#fff', 4]];
  const pos = [[240, 388], [120, 340], [360, 340], [380, 440]];
  x.font = '800 20px Nunito';
  chips.forEach(([t, bg, fg, rot], i) => {
    const [cx, cy] = pos[i], w = x.measureText(t).width + 28;
    x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180);
    x.fillStyle = 'rgba(0,0,0,.4)'; rr(-w / 2, -18 + 4, w, 38, 9); x.fill();
    x.fillStyle = bg; rr(-w / 2, -18, w, 38, 9); x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#1b1020'; x.stroke();
    x.fillStyle = fg; x.textBaseline = 'middle'; x.fillText(t, 0, 2); x.restore();
  });
  const b = await new Promise(r => c.toBlob(r, 'image/png'));
  const out = document.createElement('canvas'); out.width = W; out.height = H; out.getContext('2d').drawImage(c, 0, 0, W, H);
  const b2 = await new Promise(r => out.toBlob(r, 'image/png'));
  await fetch('/__save?name=punchline-card.png', {method: 'POST', body: b2});
  const img = new Image(); img.src = URL.createObjectURL(b2); img.id = 'npcardimg'; img.style.cssText = 'position:fixed;left:0;top:0;z-index:999;width:480px'; document.body.append(img);
  return 'saved';
})();
