/* The picture shown when somebody shares a link: img/share/NAME.jpg, 1200 x 630, made from the game's card picture, its name and the logo.
   node tools/share/pictures.js [name ...]   then   node tools/share/tags.js */
const fs = require('fs'), path = require('path'), {chromium} = require('playwright'), root = path.join(__dirname, '../..');
const src = fs.readFileSync(path.join(root, 'js/related.js'), 'utf8'), i = src.indexOf('var GAMES = {'), GAMES = new Function(src.slice(i, src.indexOf('\n};', i) + 3) + ' return GAMES;')();
const uri = (f, t) => `data:${t};base64,` + fs.readFileSync(path.join(root, f)).toString('base64');
const pic = f => uri(f.split('?')[0], /\.svg/.test(f) ? 'image/svg+xml' : /\.png/.test(f) ? 'image/png' : /\.jpg/.test(f) ? 'image/jpeg' : 'image/webp'), logo = uri('logo.svg', 'image/svg+xml');
/* the site's lettering (Baloo 2, SIL Open Font License), from the npm package @fontsource/baloo-2; without it a plain font is used:  FONT=path/baloo-2-latin-800-normal.woff2 node ... */
const font = process.env.FONT ? `@font-face{font-family:B8;src:url(data:font/woff2;base64,${fs.readFileSync(process.env.FONT).toString('base64')})}` : '';
const only = process.argv.slice(2), jobs = Object.keys(GAMES).map(k => ({k, name: GAMES[k][0], c: GAMES[k][2], pics: [GAMES[k][1]]}));
jobs.push({k: 'index', name: '100+ free games', sub: 'No download, no sign-up. Pick one and play.', c: '#ffd23f', pics: ['sokoban-card.webp', 'bloxorium-card.webp', 'solitaire-card.webp']});
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: 630}});
  for (const j of jobs.filter(j => !only.length || only.includes(j.k))){
    const ps = j.pics.filter(Boolean).filter(f => fs.existsSync(path.join(root, f.split('?')[0]))).map(pic); if (!ps.length){ console.log('no card picture:', j.k); continue; }
    const size = j.name.length > 24 ? 66 : j.name.length > 15 ? 80 : 98;
    await p.setContent(`<style>${font}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0f2a3a;color:#f2f7f5;font-family:B8,"Baloo 2","Trebuchet MS",sans-serif;position:relative}
      .bg{position:absolute;inset:-60px;background:url(${ps[0]}) center/cover;filter:blur(34px) brightness(.42) saturate(1.2)}
      .t{position:absolute;left:70px;top:0;bottom:0;width:${j.k === 'index' ? 500 : 640}px;display:flex;flex-direction:column;justify-content:center;gap:20px}
      h1{font-size:${size}px;line-height:1;font-weight:800;text-shadow:0 5px 0 rgba(0,0,0,.35)}.s{font-size:32px;line-height:1.25;font-weight:700;opacity:.95}
      .l{display:flex;align-items:center;gap:16px;font-size:34px;font-weight:800;margin-top:14px}.l img{width:76px;height:76px}
      .c{position:absolute;width:350px;height:520px;right:90px;top:55px;border-radius:28px;border:7px solid #f2f7f5;background:center top/cover;box-shadow:12px 12px 0 ${j.c},0 30px 60px rgba(0,0,0,.5);transform:rotate(3deg)}
      .n3{width:270px;height:410px;top:112px}</style><div class="bg"></div><div class="t"><h1></h1><div class="s"></div><div class="l"><img src="${logo}">thinklabarcade.com</div></div>` +
      ps.map((u, n) => `<div class="c ${ps.length > 1 ? 'n3' : ''}" style="background-image:url(${u});${ps.length > 1 ? `right:${330 - n * 135}px;transform:rotate(${-7 + n * 7}deg)` : ''}"></div>`).join(''));
    await p.evaluate(([n, s]) => { document.querySelector('h1').textContent = n; document.querySelector('.s').textContent = s; }, [j.name, j.sub || 'Play free in your browser']);
    await p.waitForTimeout(60); await p.screenshot({path: path.join(root, 'img/share', j.k + '.jpg'), type: 'jpeg', quality: 76});
  }
  await b.close(); console.log('done');
})();
