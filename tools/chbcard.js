// AI Overlord: Bio-Insurrection homepage card (chrono-card.png, 480x768).
// usage (Node + Playwright, from the repo folder): node tools/chbcard.js
// Pure black. Bottom right in front: AXIOM's red eye (our own glowing lens). Behind it Kade (real body code
// through CHB.heroPic) stands over it and holds the P-9 pistol point blank to the top of it, like an executioner.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../chrono.html')); await p.waitForTimeout(600);
  const url = await p.evaluate(() => {
    const S = 2, W = 480 * S, H = 768 * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    // Kade first (on his own canvas) so the eye can be put right at his pistol's muzzle
    const AIM = .85, K = 3.6 * S, hero = document.createElement('canvas'); hero.width = W; hero.height = H;
    const hp = CHB.heroPic(hero, 4, AIM, 'pistol', K, 200 * S, 340 * S);
    const dir = [Math.cos(AIM), Math.sin(AIM)], muz = [hp.hand[0] + dir[0] * 15 * K, hp.hand[1] + dir[1] * 15 * K];
    const R = 72 * S, ex = muz[0] + dir[0] * R * .93, ey = muz[1] + dir[1] * R * .93;
    let gr = x.createRadialGradient(ex, ey, R * .6, ex, ey, R * 3.1); gr.addColorStop(0, 'rgba(150,0,0,.3)'); gr.addColorStop(.45, 'rgba(70,0,0,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    // red rim light on the hero's right side (the side facing the eye)
    const rim = document.createElement('canvas'); rim.width = W; rim.height = H; const r = rim.getContext('2d');
    r.drawImage(hero, 0, 0); r.globalCompositeOperation = 'source-atop';
    const rg = r.createLinearGradient(130 * S, 0, 300 * S, 0); rg.addColorStop(0, 'rgba(255,30,20,0)'); rg.addColorStop(1, 'rgba(255,40,25,.28)');
    r.fillStyle = rg; r.fillRect(0, 0, W, H);
    x.drawImage(rim, 0, 0);
    // the eye: black housing, steel ring, deep red lens with rings, hot yellow centre, reflections
    x.save(); x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 40 * S;
    gr = x.createLinearGradient(ex - R, ey - R, ex + R, ey + R); gr.addColorStop(0, '#2b2f36'); gr.addColorStop(.5, '#0b0c0f'); gr.addColorStop(1, '#1a1d22');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R, 0, 7); x.fill(); x.restore();
    gr = x.createLinearGradient(ex - R, ey - R, ex + R, ey + R); gr.addColorStop(0, '#d9dde3'); gr.addColorStop(.35, '#6c727c'); gr.addColorStop(.6, '#2a2e35'); gr.addColorStop(1, '#9aa1ab');
    x.strokeStyle = gr; x.lineWidth = 7 * S; x.beginPath(); x.arc(ex, ey, R * .9, 0, 7); x.stroke();
    x.fillStyle = '#020000'; x.beginPath(); x.arc(ex, ey, R * .86, 0, 7); x.fill();
    gr = x.createRadialGradient(ex, ey, 0, ex, ey, R * .86);
    gr.addColorStop(0, '#fff6b0'); gr.addColorStop(.07, '#ffd21a'); gr.addColorStop(.12, '#ff5a00'); gr.addColorStop(.2, '#ff1200'); gr.addColorStop(.5, '#c60000'); gr.addColorStop(.8, '#4a0000'); gr.addColorStop(1, '#120000');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R * .86, 0, 7); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.28)'; for (const k of [.3, .44, .58, .72]){ x.lineWidth = 2.2 * S; x.beginPath(); x.arc(ex, ey, R * k, 0, 7); x.stroke(); }
    x.save(); x.globalCompositeOperation = 'lighter';
    gr = x.createRadialGradient(ex, ey, 0, ex, ey, R * 2.2); gr.addColorStop(0, 'rgba(255,40,0,.5)'); gr.addColorStop(.4, 'rgba(255,0,0,.12)'); gr.addColorStop(1, 'rgba(255,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R * 2.2, 0, 7); x.fill();
    // soft reflections of lights across the glass
    const blob = (bx, by, w, h, a, col) => { x.save(); x.translate(ex + bx * R, ey + by * R); x.scale(w, h); const q = x.createRadialGradient(0, 0, 0, 0, 0, R * .2); q.addColorStop(0, col + a + ')'); q.addColorStop(1, col + '0)'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, R * .2, 0, 7); x.fill(); x.restore(); };
    blob(-.3, -.42, 1.3, .55, .45, 'rgba(255,210,220,'); blob(.05, -.5, 1.1, .45, .4, 'rgba(255,190,210,'); blob(.36, -.36, .9, .5, .35, 'rgba(255,190,210,');
    blob(-.55, -.05, .6, .35, .3, 'rgba(120,200,255,'); blob(.58, -.08, .6, .35, .3, 'rgba(120,200,255,');
    x.restore();
    // pistol muzzle flash-free: just the barrel resting on the eye (drawn by heroPic); a faint glint where it touches
    const out = document.createElement('canvas'); out.width = 480; out.height = 768; const o = out.getContext('2d');
    o.imageSmoothingQuality = 'high'; o.drawImage(cv, 0, 0, 480, 768); return out.toDataURL('image/png');
  });
  fs.writeFileSync(path.resolve(__dirname, '../chrono-card.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved chrono-card.png', errs); await b.close();
})();
