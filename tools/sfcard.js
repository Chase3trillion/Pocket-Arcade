/* Draws the homepage card for the US State Flags Test (stateflags-card.png).
   Run: node tools/sfcard.js (needs Node + Playwright). It opens stateflags.html, paints the card in the page and saves the PNG. */
const {chromium} = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({args: ['--allow-file-access-from-files']}), p = await b.newPage();
  await p.goto('file://' + path.join(ROOT, 'stateflags.html'));
  await p.waitForTimeout(800);
  const url = await p.evaluate(async () => {
    const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const load = code => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'img/stateflags/' + code + '.webp'; });
    await document.fonts.load('800 60px "Baloo 2"');
    let g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, '#24397a'); g.addColorStop(.5, '#16285a'); g.addColorStop(1, '#0e1b40');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 120){ x.fillStyle = 'rgba(178,34,52,.16)'; x.fillRect(0, y + 60, W, 60); }   // faint stripes
    x.fillStyle = 'rgba(255,255,255,.14)';
    for (let y = 20; y < H; y += 48) for (let xx = (y / 48 % 2) * 24 + 12; xx < W; xx += 48){ x.beginPath(); x.arc(xx, y, 2.6, 0, 7); x.fill(); }
    g = x.createRadialGradient(W / 2, 420, 40, W / 2, 420, 620); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    function flag(img, cx, cy, w, rot, ring){
      const h = w * img.height / img.width; x.save(); x.translate(cx, cy); x.rotate(rot);
      x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 16); x.fill();
      x.shadowColor = 'transparent';
      x.save(); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 9); x.clip(); x.drawImage(img, -w / 2, -h / 2, w, h);
      const s = x.createLinearGradient(-w / 2, 0, w / 2, 0);
      [[0, 'rgba(0,0,0,.1)'], [.25, 'rgba(255,255,255,.18)'], [.45, 'rgba(0,0,0,.08)'], [.68, 'rgba(255,255,255,.14)'], [1, 'rgba(0,0,0,.12)']].forEach(a => s.addColorStop(a[0], a[1]));
      x.fillStyle = s; x.fillRect(-w / 2, -h / 2, w, h); x.restore();
      if (ring){ x.strokeStyle = ring; x.lineWidth = 12; x.beginPath(); x.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 18); x.stroke(); }
      x.restore();
    }
    x.save(); x.translate(W / 2, 0); x.scale(.72, .72); x.translate(-W / 2, 0);
    const [tx, az, nm, ak, md, ca, co] = await Promise.all(['tx', 'az', 'nm', 'ak', 'md', 'ca', 'co'].map(load));
    flag(az, 60, 200, 290, -.2); flag(nm, 905, 190, 290, .18);
    flag(md, 40, 610, 270, .14); flag(ca, 915, 600, 270, -.16);
    flag(co, W / 2, 380, 500, -.03, '#4ade80');
    x.save(); x.translate(W / 2, 715);
    x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowOffsetY = 10;
    x.fillStyle = '#f4faff'; x.beginPath(); x.roundRect(-270, -52, 540, 104, 26); x.fill();
    x.shadowColor = 'transparent'; x.strokeStyle = '#4ade80'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#0b2546'; x.font = '800 62px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Colorado ✓', 0, 6);
    x.restore();
    x.restore();
    return cv.toDataURL('image/png');
  });
  fs.writeFileSync(path.join(ROOT, 'stateflags-card.png'), Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})();
