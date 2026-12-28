// Makes the homepage card picture partygames-card.webp: node tools/party/card.js (needs Playwright; draws with js/party/art.js)
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '../..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 720, height: 960}});
  await p.setContent('<style>body{margin:0;background:#0a3a40}#h{position:absolute;left:-300px;top:-190px;width:1320px}#h svg{width:100%;display:block}.pg-dark{opacity:0}.g{position:absolute}.g svg{width:100%;overflow:visible}</style><div id="h"></div><div id="g"></div>');
  await p.addScriptTag({path: path.join(ROOT, 'js/party/art.js')});
  await p.evaluate(() => { document.getElementById('h').innerHTML = PGA.house(['fake', 'trivia', 'faker', 'joke']); document.getElementById('g').innerHTML = [[1, 'win', 150, 176, 150], [7, 'wow', 424, 176, 150], [0, 'win', 14, 240, 200], [9, 'win', 506, 240, 200], [5, 'win', 240, 206, 240]].map(([k, m, x, y, w]) => `<div class="g" style="left:${x}px;top:${y}px;width:${w}px">${PGA.face(k, m)}</div>`).join(''); });
  const png = (await p.screenshot()).toString('base64');
  const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 720; c.height = 960; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86); }, png);
  fs.writeFileSync(path.join(ROOT, 'partygames-card.webp'), Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
