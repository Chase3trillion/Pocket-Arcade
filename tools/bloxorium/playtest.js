/* Plays every level of bloxorium.html in a real (headless) browser, using the shortest solution,
   through the game's own controls, and checks that each one ends with the level-complete box and no errors.
   Usage: node playtest.js [first level] [last level]   (levels counted from 1; screenshots go to /tmp/bx-shots) */
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const PORT = process.env.PORT || '8765';                                   // give each run its own PORT to test parts side by side
const R = require('./rules'), {spawn} = require('child_process');
(async () => {
  const levels = R.gameLevels(), from = (+process.argv[2] || 1) - 1, to = (+process.argv[3] || levels.length) - 1;
  const shots = '/tmp/bx-shots'; fs.mkdirSync(shots, {recursive: true});
  const srv = spawn('python3', ['-m', 'http.server', PORT, '--bind', '127.0.0.1'], {cwd: path.resolve(__dirname, '../..'), stdio: 'ignore'});
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch(), page = await browser.newPage({viewport: {width: 1100, height: 900}});
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://127.0.0.1:${PORT}/bloxorium.html`);
  await page.evaluate(() => { localStorage.clear(); for (let i = 0; i < LEVELS.length; i++) DONE.add(i); });
  let bad = 0;
  for (let n = from; n <= to; n++){
    const sol = R.solve(R.compile(levels[n]));
    await page.evaluate(n => { window.BLOX_SPEED = 0.05; load(n); }, n);
    await page.screenshot({path: `${shots}/${String(n + 1).padStart(3, '0')}.png`});
    for (const [who, d] of sol.path){
      await page.evaluate(([who, d]) => { ctl = who; act(d); }, [who, d]);
      await page.waitForFunction(() => !anim, null, {timeout: 10000});
    }
    await page.waitForTimeout(50);
    const r = await page.evaluate(() => ({status, box: !document.getElementById('bwin').hidden, moves, min: LEVELS[lvl].min}));
    const ok = r.status === 'won' && r.box && r.moves === r.min;
    if (!ok){ bad++; console.log(`level ${Math.floor(n / 10) + 1}-${n % 10 + 1}: NOT OK`, r); }
  }
  console.log(`${to - from + 1 - bad} of ${to - from + 1} levels solved in the browser; errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  await browser.close(); srv.kill();
  process.exit(bad || errors.length ? 1 : 0);
})();
