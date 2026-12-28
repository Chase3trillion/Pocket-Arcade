/* Puts the lines that search engines and chat apps read (canonical address, and the title, text and picture shown when somebody shares a link)
   into the head of every page, between the "share" marks. They are made from the page's own <title> and description, so change those and run again:
   node tools/share/tags.js */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), SITE = 'https://thinklabarcade.com/';
let n = 0;
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== '404.html')){
  let h = fs.readFileSync(path.join(root, f), 'utf8').replace(/<!-- share -->[\s\S]*?<!-- \/share -->\n?/, '');
  const t = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1], d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!t || !d || /http-equiv="refresh"/.test(h)) continue;
  const g = f.replace('.html', ''), url = SITE + (g === 'index' ? '' : f), pic = `img/share/${g}.jpg`, has = fs.existsSync(path.join(root, pic));
  const q = s => s.replace(/"/g, '&quot;');
  const tags = ['<!-- share -->', /rel="canonical"/.test(h) ? '' : `<link rel="canonical" href="${url}">`, `<meta property="og:site_name" content="ThinkLab Arcade">`, `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${q(t.replace(/ \| ThinkLab Arcade$/, ''))}">`, `<meta property="og:description" content="${d}">`, `<meta property="og:url" content="${url}">`,
    has ? `<meta property="og:image" content="${SITE}${pic}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`,
    '<!-- /share -->'].filter(Boolean).join('\n') + '\n';
  const out = h.replace(/(<meta name="description"[^>]*>\n?)/, (m) => m.replace(/\n?$/, '\n') + tags);
  fs.writeFileSync(path.join(root, f), out); n++;
}
console.log(n + ' pages');
