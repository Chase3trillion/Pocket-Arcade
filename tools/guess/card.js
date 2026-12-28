// Makes the homepage card picture guessmyperson-card.webp: node tools/guess/card.js (needs Playwright; draws with js/guess/)
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '../..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 720, height: 960}});
  await p.setContent('<style>body{margin:0;background:#e4513d}#g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:20px;background:#b93727;height:920px;align-content:start}#g div{border:6px solid #1f2340;border-radius:20px;overflow:hidden;height:206px}#g svg{display:block;width:92%;margin:12px auto 0}#g .d{background:#8f2c20 repeating-linear-gradient(45deg,#0000 0 16px,#fff2 16px 32px);display:grid;place-items:center;font:700 120px/1 "Arial Black",sans-serif;color:#ffcf5a}</style><div id="g"></div>');
  for (const f of ['faces', 'themes']) await p.addScriptTag({path: path.join(ROOT, 'js/guess/' + f + '.js')});
  await p.evaluate(() => { document.getElementById('g').innerHTML = [['people', 8, '#a9dff0'], ['monsters', 3, '#ffd98a'], ['people', 14, '#f7b9c4'], ['people', 20, '#bfe3a8'], 0, ['people', 0, '#a9dff0'], ['monsters', 0, '#f7b9c4'], ['people', 11, '#ffd98a'], ['people', 3, '#bfe3a8']].map(a => a ? `<div style="background:${a[2]}">${GMF.face(GMT.find(t => t.id === a[0]).who[a[1]].s)}</div>` : '<div class="d">?</div>').join(''); });
  const png = (await p.screenshot()).toString('base64');
  const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 720; c.height = 960; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86); }, png);
  fs.writeFileSync(path.join(ROOT, 'guessmyperson-card.webp'), Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
