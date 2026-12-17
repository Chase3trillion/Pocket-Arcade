// Tower Puzzle homepage card: node tools/thcard.js (needs Playwright).
// Opens tower.html?card (a 600x960 scene: 5 discs part-way, the red disc lifted) and saves tower-card.png (480x768).
const {chromium} = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({args: ['--allow-file-access-from-files']});
  const p = await b.newPage({viewport: {width: 1300, height: 1000}});
  await p.goto('file://' + path.resolve(__dirname, '../tower.html') + '?card');
  await p.waitForTimeout(1500);
  const url = await p.evaluate(() => {
    const src = document.getElementById('thcv'), c = document.createElement('canvas');
    c.width = 480; c.height = 768; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(src, 0, 0, 480, 768); return c.toDataURL('image/png');
  });
  fs.writeFileSync(path.resolve(__dirname, '../tower-card.png'), Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})();
