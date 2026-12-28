// Makes the homepage card pictures of the eight group games (NAME-card.webp) from the scenes in js/group/art.js: node tools/group/cards.js [folder] (needs Playwright; loads the fonts from Google)
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '../..'), OUT = process.argv[2] || ROOT;
const LOW = {werewolf: '#0f1129', bingo: '#c98a00', dontsayit: '#8f130c', charades: '#3a1030', surveysays: '#7a2414', categories: '#14594d', neverhaveiever: '#a13e17', wouldyourather: '#1c3f86'};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 720, height: 960}});
  await p.setContent('<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Archivo+Black&family=Limelight&family=Anton&family=Gochi+Hand&family=Chango&family=Passion+One:wght@700&family=Fredoka:wght@700&display=swap" rel="stylesheet"><style>body{margin:0}svg{display:block;width:720px;height:540px}</style><div id="g"></div>', {waitUntil: 'networkidle'});
  for (const f of ['party/art', 'group/art']) await p.addScriptTag({path: path.join(ROOT, 'js/' + f + '.js')});
  await p.evaluate(() => Promise.all(['Lilita One', 'Archivo Black', 'Limelight', 'Anton', 'Gochi Hand', 'Chango', 'Passion One', '700 20px Fredoka'].map(f => document.fonts.load(/px/.test(f) ? f : `20px "${f}"`))));
  for (const [k, c] of Object.entries(LOW)){
    await p.evaluate(([k, c]) => { document.body.style.background = c; document.getElementById('g').innerHTML = GKA[k](); }, [k, c]); await p.waitForTimeout(60); const png = (await p.screenshot()).toString('base64');
    const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 720; c.height = 960; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .84); }, png);
    fs.writeFileSync(path.join(OUT, k + '-card.webp'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
