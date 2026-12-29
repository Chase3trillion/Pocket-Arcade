/* Homepage card of The Plumbers Puzzle, taken from the real game: node tools/ppcard.js URL-of-pipes.html out.png (needs Playwright); then make it a webp 720 wide.
   Top: water from the valve has reached three tanks; below that the pipes still lie the wrong way. */
const {chromium} = require('playwright'); (async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1500, height: 1100}, deviceScaleFactor: 2}); await p.goto(process.argv[2]); await p.waitForTimeout(900);
  // openings: up 1, right 2, down 4, left 8; 4 across, 7 down
  const rows = [[4, 6, 8, 4], [7, 13, 6, 9], [1, 3, 9, 4], [6, 5, 4, 9], [12, 11, 3, 5], [5, 2, 14, 6], [3, 10, 9, 1]];
  const url = await p.evaluate(async rows => { PH.phone = true; PH.tall = () => true; PP.hook(h => { h.freeze(true); h.board({w: 4, h: 7, cells: rows.flat().map(m => ({m, a: 0, pin: false, dep: -1, p: 0, v: 0})), valve: {x: 1, y: 1}, turned: false, spare: 0}); PP.state.B.cells.forEach(c => { c.p = c.dep >= 0 ? 80 : 0; }); }); await new Promise(r => setTimeout(r, 400));
    const {cv, C, OX, OY, dpr} = PP.hook(h => h), o = document.createElement('canvas'); o.width = 1440; o.height = 2304; const sw = 4.14 * C * dpr; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, (OX - .07 * C) * dpr, (OY - .07 * C) * dpr, sw, sw * 1.6, 0, 0, 1440, 2304); return o.toDataURL('image/png'); }, rows);
  require('fs').writeFileSync(process.argv[3], Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();
