/* Draws the homepage card for Find the U.S. States (findstate-card.png). Run: node tools/fucard.js (needs Node + Playwright). */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({args: ['--allow-file-access-from-files']}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'findstate.html'));
  await p.waitForTimeout(800);
  const url = await p.evaluate(async () => {
    const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    await document.fonts.load('800 60px "Baloo 2"');
    let g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, '#24397a'); g.addColorStop(.5, '#16285a'); g.addColorStop(1, '#0e1b40');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.1)';
    for (let y = 15; y < H; y += 60) for (let xx = 15; xx < W; xx += 60){ x.beginPath(); x.arc(xx, y, 3, 0, 7); x.fill(); }
    // the map: the middle of the country, Colorado found
    const PAL = ['#f3d28b', '#a8d8a0', '#f2b4a6', '#c7b7e8', '#f6e6a0', '#e8c4a0', '#f7c6de'];
    const VB = [130, 110, 560, 345];   // x, y, w, h in map units
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="880" viewBox="${VB.join(' ')}"><rect x="0" y="0" width="975" height="610" fill="#f3eee0"/>`;
    US_MAP.f.forEach(f => { svg += `<path d="${f[2]}" fill="${f[0] === 'co' ? '#2fbf71' : f[0] === 'ut' ? '#ef6a5b' : f[0] ? PAL[f[7] || 0] : '#d9d6cc'}" stroke="${f[0] === 'co' ? '#0b5e33' : '#3d4652'}" stroke-width="${f[0] === 'co' ? 2.4 : .9}" stroke-linejoin="round"/>`; });
    svg += '</svg>';
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const MX = 60, MY = 230, MW = 840, MH = MW * VB[3] / VB[2];
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 16;
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(MX - 10, MY - 10, MW + 20, MH + 20, 22); x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(MX, MY, MW, MH, 14); x.clip(); x.drawImage(img, MX, MY, MW, MH); x.restore();
    const at = (u, v) => [MX + (u - VB[0]) / VB[2] * MW, MY + (v - VB[1]) / VB[3] * MH];
    const lab = (code, text, stroke) => { const f = US_MAP.f.find(q => q[0] === code), [px, py] = at(f[3], f[4]);
      x.font = '800 40px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = stroke; x.strokeText(text, px, py); x.fillStyle = '#fff'; x.fillText(text, px, py);
      return [px, py]; };
    lab('ut', 'Utah', '#8a1f14');
    const [cx, cy] = lab('co', 'Colorado', '#0b5e33');
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, 120, 0, 7); x.stroke();
    // the FIND bar with the flag
    const flag = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'img/stateflags/co.webp'; });
    const BX = 150, BY = 60, BW = 660, BH = 120;
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowOffsetY = 10;
    x.fillStyle = '#fffdf5'; x.beginPath(); x.roundRect(BX, BY, BW, BH, 26); x.fill(); x.restore();
    x.fillStyle = '#b22234'; x.beginPath(); x.roundRect(BX + 22, BY + 36, 110, 48, 12); x.fill();
    x.fillStyle = '#fff'; x.font = '800 28px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FIND', BX + 77, BY + 62);
    x.drawImage(flag, BX + 152, BY + 22, 114, 76);
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(BX + 152, BY + 22, 114, 76);
    x.fillStyle = '#1d3340'; x.font = '800 62px "Baloo 2"'; x.textAlign = 'left'; x.fillText('Colorado', BX + 290, BY + 66);
    [0, 1, 2].forEach(i => { x.fillStyle = i ? '#2e9e6a' : '#d6d0c0'; x.beginPath(); x.arc(BX + 590 + i * 28, BY + 62, 10, 0, 7); x.fill(); });
    return cv.toDataURL('image/png');
  });
  const out = path.join(ROOT, 'findstate-card.png');
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})();
