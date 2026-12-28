// Makes the homepage card picture partygames-card.webp: node tools/party/card.js (needs Playwright)
// Owner's idea: a bunch of arms holding up phones in front of a TV with a prompt on it, so people see how the game works.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '../..'), K = '#23152b';
const S = `stroke="${K}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
// one arm: x of the shoulder at the bottom, phone centre, tilt, skin, sleeve, screen colour, answer (one or two lines)
const arm = (x0, x, y, rot, skin, sleeve, col, lines, side = 1) => {
  const bx = x + side * 34, by = y + 60, mx = (bx + x0) / 2 + side * 14, my = 560;
  const limb = (w, c) => `<path d="M${x0} 990Q${mx} ${my} ${bx} ${by}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return limb(72, K) + limb(58, skin) + `<path d="M${x0} 1010Q${x0 + (mx - x0) * .55} 800 ${x0 + (mx - x0) * .8} 690" fill="none" stroke="${K}" stroke-width="104"/><path d="M${x0} 1010Q${x0 + (mx - x0) * .55} 800 ${x0 + (mx - x0) * .8} 697" fill="none" stroke="${sleeve}" stroke-width="90"/>`
    + `<g transform="translate(${x} ${y}) rotate(${rot}) scale(.86)">` + [-1, 0, 1].map(i => `<rect x="${side > 0 ? 62 : -124}" y="${i * 27 - 8}" width="62" height="27" rx="13" fill="${skin}" ${S}/>`).join('')
    + `<ellipse cx="${side * 36}" cy="62" rx="52" ry="34" fill="${skin}" ${S}/><rect x="-106" y="-62" width="212" height="124" rx="19" fill="${K}"/><rect x="-94" y="-51" width="188" height="102" rx="10" fill="${col}"/>`
    + `<text x="${-side * 5}" y="${15}" font-size="45" text-anchor="middle" fill="${K}">${lines[0]}</text>`
    + `<path d="M${side * 74} 84Q${side * 92} 40 ${side * 72} 26Q${side * 52} 22 ${side * 46} 46Q${side * 40} 62 ${side * 28} 74Z" fill="${skin}" ${S}/></g>`; };
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" width="720" height="960" font-family="'Bowlby One'">
<rect width="720" height="960" fill="#0f5560"/><circle cx="360" cy="170" r="430" fill="#1d7a80"/><circle cx="360" cy="170" r="310" fill="#35a09c" opacity=".55"/>
${[...Array(26)].map((_, i) => `<rect x="${(i * 137) % 720}" y="${(i * 83) % 420}" width="14" height="22" rx="3" transform="rotate(${i * 47} ${(i * 137) % 720} ${(i * 83) % 420})" fill="${['#ffd23f', '#ff7a59', '#7ff0d2', '#ff9ec4'][i % 4]}"/>`).join('')}
<rect x="60" y="12" width="600" height="186" rx="24" fill="${K}"/><rect x="76" y="28" width="568" height="154" rx="11" fill="#ffd23f"/><path d="M360 105L76 28H200ZM360 105L380 28H530ZM360 105L644 60V150ZM360 105L76 110V182ZM360 105L300 182H440Z" fill="#ffdf73"/>
<g text-anchor="middle" fill="${K}" font-size="52"><text x="360" y="92">Worst thing your</text><text x="360" y="152">pilot could say?</text></g>
${arm(196, 236, 246, -6, '#8d5836', '#ff9ec4', '#7ff0d2', ['Oops!'], -1)}${arm(530, 486, 246, 6, '#f6c9a0', '#ffd23f', '#ff9ec4', ['Uh-oh'])}
${arm(60, 134, 366, -9, '#ffe0c7', '#7b5bd6', '#fff6e0', ['Day 1!'], -1)}${arm(362, 360, 372, 2, '#5f3a27', '#ff7a59', '#ffd23f', ['Help?'])}${arm(664, 588, 366, 9, '#e2a877', '#4fc3e8', '#b8f07a', ['Bye!'])}
</svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 720, height: 960}});
  await p.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bowlby+One&display=swap"><style>body{margin:0}</style>' + svg); await p.evaluate(() => document.fonts.load('40px "Bowlby One"')); await p.waitForTimeout(400);
  const png = (await p.screenshot()).toString('base64');
  const url = await p.evaluate(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 720; c.height = 960; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .88); }, png);
  fs.writeFileSync(path.join(ROOT, 'partygames-card.webp'), Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
