// AI Overlord: Bio-Insurrection homepage card (chrono-card.png, 480x768).
// usage (Node + Playwright, from the repo folder): node tools/chbcard.js
// Owner's design (Dec 2026): pure black; AXIOM's red eye (our own glowing lens) big in the bottom-right foreground;
// close up behind it Kade in the Resurrection Frame armour, turned three-quarters toward us, leaning in and pointing
// the P-9 pistol down at the eye point blank, like an executioner (pose from the owner's film-still reference).
// The pistol is drawn in front of the eye, big and in plain view. Painted by hand here (the game only draws Kade
// from the side), in the game's colours.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs');
const HX = +(process.env.HX || 236), HY = +(process.env.HY || 254);   // the gun fist
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<canvas id="c" width="960" height="1536"></canvas>');
  const url = await p.evaluate(([HX, HY]) => {
    const cv = document.getElementById('c'), x = cv.getContext('2d');
    const A = {hi: '#a9b6c8', armor: '#2b3242', mid: '#1b202b', dark: '#10131a', joint: '#030407', suit: '#0c0f15', glow: '#5dffc0'};
    const E = {x: 372, y: 372, r: 90};        // the eye
    const H = [HX, HY];                         // the fist holding the gun
    const layer = () => { const c = document.createElement('canvas'); c.width = 960; c.height = 1536; const L = c.getContext('2d'); L.scale(2, 2); return [c, L]; };
    const kit = L => {
      const PL = pts => { L.beginPath(); L.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) L.lineTo(pts[i][0], pts[i][1]); L.closePath(); };
      const ling = (x0, y0, x1, y1, stops) => { const g = L.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
      const pl = (pts, g0, cols) => { PL(pts); L.fillStyle = ling(g0[0], g0[1], g0[2], g0[3], cols || [A.hi, A.armor, A.mid]); L.fill(); L.lineJoin = 'round'; L.lineWidth = 2.2; L.strokeStyle = A.joint; L.stroke(); };
      const sm = (pts, w) => { L.save(); L.shadowColor = A.glow; L.shadowBlur = 10; L.strokeStyle = A.glow; L.lineWidth = w || 1.6; L.lineCap = 'round'; L.beginPath(); L.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) L.lineTo(pts[i][0], pts[i][1]); L.stroke(); L.restore(); };
      const limb = (a, bb, wa, wb, col) => { const dx = bb[0] - a[0], dy = bb[1] - a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, t = Math.atan2(ny, nx);
        L.beginPath(); L.moveTo(a[0] + nx * wa, a[1] + ny * wa); L.lineTo(bb[0] + nx * wb, bb[1] + ny * wb); L.arc(bb[0], bb[1], wb, t, t + Math.PI, true); L.lineTo(a[0] - nx * wa, a[1] - ny * wa); L.arc(a[0], a[1], wa, t + Math.PI, t, true); L.closePath();
        L.fillStyle = col || A.suit; L.fill(); L.lineWidth = 2; L.strokeStyle = A.joint; L.stroke(); };
      return {PL, ling, pl, sm, limb};
    };
    const redLight = (L, k) => { L.globalCompositeOperation = 'source-atop'; const rl = L.createRadialGradient(E.x, E.y, E.r * .8, E.x, E.y, 330); rl.addColorStop(0, 'rgba(255,40,20,' + .55 * k + ')'); rl.addColorStop(.5, 'rgba(255,20,10,' + .16 * k + ')'); rl.addColorStop(1, 'rgba(255,0,0,0)'); L.fillStyle = rl; L.fillRect(0, 0, 480, 768); L.globalCompositeOperation = 'source-over'; };

    // ================= Kade's body (behind the eye) =================
    const [hc, L] = layer(); const {PL, ling, pl, sm, limb} = kit(L);
    // back blades
    pl([[64, 214], [22, 120], [40, 116], [92, 196]], [22, 120, 92, 214], [A.mid, A.dark]);
    pl([[278, 196], [318, 104], [334, 112], [300, 214]], [318, 104, 300, 214], [A.mid, A.dark]);
    sm([[34, 124], [74, 200]], 1.2); sm([[326, 112], [292, 200]], 1.2);
    // torso, three-quarters toward us, leaning in
    PL([[70, 236], [300, 222], [292, 470], [96, 470]]); L.fillStyle = ling(70, 230, 300, 470, [A.suit, '#07090d']); L.fill();
    pl([[96, 238], [196, 250], [288, 232], [278, 330], [236, 372], [190, 380], [138, 366], [104, 330]], [96, 238, 288, 380], [A.hi, A.armor, A.mid, A.dark]);
    sm([[196, 254], [196, 300], [168, 340]]); sm([[196, 300], [230, 336]]); sm([[118, 262], [160, 300]], 1.2); sm([[270, 252], [236, 292]], 1.2);
    L.save(); L.shadowColor = A.glow; L.shadowBlur = 18; L.fillStyle = A.glow; PL([[196, 288], [206, 300], [196, 312], [186, 300]]); L.fill(); L.restore();
    pl([[112, 392], [184, 402], [270, 388], [266, 470], [116, 470]], [112, 392, 270, 470], [A.armor, A.mid, A.dark]);
    sm([[124, 410], [182, 420], [258, 406]], 1.2);
    // far arm hanging down
    limb([96, 268], [70, 360], 24, 19); limb([70, 360], [80, 448], 19, 15);
    pl([[52, 330], [92, 330], [96, 392], [58, 396]], [52, 330, 96, 396], [A.armor, A.mid, A.dark]); sm([[60, 344], [86, 344]], 1.2);
    pl([[46, 236], [86, 206], [130, 218], [128, 266], [92, 292], [52, 280]], [46, 206, 130, 292]); sm([[58, 262], [92, 278], [120, 256]], 1.4);
    // neck
    limb([186, 236], [190, 196], 26, 22, A.suit);
    // helmet, turned toward the eye and tilted down
    L.save(); L.translate(186, 140); L.rotate(.2);
    L.strokeStyle = A.joint; L.lineWidth = 4; L.beginPath(); L.moveTo(-40, -50); L.lineTo(-62, -108); L.moveTo(-26, -60); L.lineTo(-36, -122); L.stroke();
    L.save(); L.shadowColor = A.glow; L.shadowBlur = 12; L.fillStyle = A.glow; L.beginPath(); L.arc(-62, -108, 5, 0, 7); L.fill(); L.beginPath(); L.arc(-36, -122, 5, 0, 7); L.fill(); L.restore();
    L.fillStyle = A.joint; PL([[-58, -14], [-98, -40], [-60, 4]]); L.fill(); PL([[58, -20], [94, -50], [62, 0]]); L.fill();
    L.beginPath(); L.ellipse(0, 0, 66, 72, 0, 0, 7); const sg = L.createRadialGradient(-22, -34, 4, 0, 0, 76); sg.addColorStop(0, A.hi); sg.addColorStop(.42, A.armor); sg.addColorStop(1, A.dark); L.fillStyle = sg; L.fill(); L.lineWidth = 3; L.strokeStyle = A.joint; L.stroke();
    L.strokeStyle = 'rgba(0,0,0,.5)'; L.lineWidth = 3; L.beginPath(); L.moveTo(6, -70); L.quadraticCurveTo(10, -40, 8, -14); L.stroke();
    L.beginPath(); L.moveTo(-62, -8); L.quadraticCurveTo(0, -24, 62, -12); L.lineTo(56, 22); L.quadraticCurveTo(0, 32, -56, 20); L.closePath(); L.fillStyle = A.joint; L.fill();
    L.beginPath(); L.moveTo(-56, -4); L.quadraticCurveTo(0, -18, 56, -8); L.lineTo(51, 17); L.quadraticCurveTo(0, 26, -51, 15); L.closePath();
    const vg = L.createLinearGradient(0, -18, 0, 26); vg.addColorStop(0, '#d8fff0'); vg.addColorStop(.35, A.glow); vg.addColorStop(1, '#0e6b52');
    L.save(); L.shadowColor = A.glow; L.shadowBlur = 26; L.fillStyle = vg; L.fill(); L.restore();
    L.strokeStyle = 'rgba(255,255,255,.75)'; L.lineWidth = 2; L.beginPath(); L.moveTo(-40, 2); L.quadraticCurveTo(0, -6, 40, 0); L.stroke();
    L.fillStyle = 'rgba(255,255,255,.6)'; L.beginPath(); L.ellipse(-24, -4, 14, 3.5, -.12, 0, 7); L.fill();
    L.beginPath(); L.moveTo(-46, 26); L.quadraticCurveTo(0, 40, 46, 26); L.lineTo(34, 60); L.quadraticCurveTo(0, 74, -34, 60); L.closePath();
    L.fillStyle = ling(-46, 26, 46, 70, [A.armor, A.mid, A.dark]); L.fill(); L.lineWidth = 2.5; L.strokeStyle = A.joint; L.stroke();
    L.fillStyle = A.joint; for (let i = -2; i <= 2; i++){ L.beginPath(); L.roundRect(i * 11 - 3, 42, 6, 16, 3); L.fill(); }
    L.save(); L.shadowColor = A.glow; L.shadowBlur = 8; L.strokeStyle = A.glow; L.lineWidth = 1.4; L.beginPath(); L.moveTo(-36, 34); L.quadraticCurveTo(0, 46, 36, 34); L.stroke(); L.restore();
    L.restore();
    // gun arm: shoulder pad and upper arm reaching toward the fist
    const el = [H[0] + 58, H[1] - 40];
    limb([272, 250], el, 27, 23);
    pl([[262, 210], [312, 202], [336, 234], [326, 286], [290, 298], [262, 270]], [262, 202, 336, 298]); sm([[272, 268], [304, 282], [326, 252]], 1.4);
    redLight(L, 1);
    L.globalCompositeOperation = 'destination-out'; L.fillStyle = ling(0, 390, 0, 510, ['rgba(0,0,0,0)', 'rgba(0,0,0,1)']); L.fillRect(0, 390, 480, 378); L.globalCompositeOperation = 'source-over';

    // ================= the gun hand + P-9 pistol (in FRONT of the eye, in plain view) =================
    const [gc, G] = layer(); const k2 = kit(G);
    const tgt = [E.x - 2, E.y + 4];                          // aimed into the eye, just above its centre
    const dx = tgt[0] - H[0], dy = tgt[1] - H[1], an = Math.atan2(dy, dx);
    const glen = Math.hypot(dx, dy) - E.r * .42;              // muzzle pressed onto the lens, inside the rim
    // forearm from the bent elbow (out to the side, like the reference) down to the fist
    k2.limb([H[0] + 58, H[1] - 40], H, 21, 17, A.suit);
    { const ax = H[0] + 58, ay = H[1] - 40, ux = (H[0] - ax), uy = (H[1] - ay), d = Math.hypot(ux, uy), nx = -uy / d * 19, ny = ux / d * 19;
      k2.pl([[ax + ux * .12 + nx, ay + uy * .12 + ny], [ax + ux * .78 + nx * .9, ay + uy * .78 + ny * .9], [ax + ux * .78 - nx * .9, ay + uy * .78 - ny * .9], [ax + ux * .12 - nx, ay + uy * .12 - ny]], [ax - 20, ay - 20, H[0] + 20, H[1] + 20], [A.hi, A.armor, A.mid]);
      k2.sm([[ax + ux * .2, ay + uy * .2], [ax + ux * .7, ay + uy * .7]], 1.6);
      G.beginPath(); G.arc(ax, ay, 17, 0, 7); G.fillStyle = k2.ling(ax - 17, ay - 17, ax + 17, ay + 17, [A.hi, A.armor, A.dark]); G.fill(); G.lineWidth = 2.2; G.strokeStyle = A.joint; G.stroke(); }   // elbow guard
    G.save(); G.translate(H[0], H[1]); G.rotate(an);
    const sl = G.createLinearGradient(0, -24, 0, 2); sl.addColorStop(0, '#eef2f6'); sl.addColorStop(.3, '#a7b1bd'); sl.addColorStop(1, '#3c434d');
    const gun = () => {   // pistol seen from the side: slide on top, frame, trigger guard, grip under the fist
      G.beginPath(); G.roundRect(-14, -24, glen + 14, 26, 6);                                   // slide
      G.moveTo(-14, 0); G.lineTo(glen * .55, 0); G.lineTo(glen * .55, 12); G.lineTo(-6, 12); G.closePath();   // frame
      G.moveTo(-10, 4); G.lineTo(14, 4); G.lineTo(2, 62); G.lineTo(-26, 58); G.closePath();       // grip
    };
    G.save(); G.shadowColor = 'rgba(0,0,0,.9)'; G.shadowBlur = 16; G.shadowOffsetY = 7; G.lineJoin = 'round'; G.lineWidth = 6; G.strokeStyle = A.joint; gun(); G.stroke(); G.restore();
    G.fillStyle = G.createLinearGradient(-26, 0, 14, 0); G.fillStyle.addColorStop(0, '#3b434e'); G.fillStyle.addColorStop(1, '#7a8492'); G.beginPath(); G.moveTo(-10, 4); G.lineTo(14, 4); G.lineTo(2, 62); G.lineTo(-26, 58); G.closePath(); G.fill();
    G.fillStyle = '#262b33'; G.beginPath(); G.moveTo(-14, 0); G.lineTo(glen * .55, 0); G.lineTo(glen * .55, 12); G.lineTo(-6, 12); G.closePath(); G.fill();
    G.lineWidth = 4; G.strokeStyle = '#1b1f25'; G.beginPath(); G.moveTo(16, 12); G.quadraticCurveTo(24, 30, 44, 14); G.stroke();   // trigger guard
    G.fillStyle = '#0b0d10'; G.fillRect(22, 10, 4, 12);   // trigger
    G.fillStyle = sl; G.beginPath(); G.roundRect(-14, -24, glen + 14, 26, 6); G.fill();
    G.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 7; i++) G.fillRect(-8 + i * 5, -21, 2.4, 19);   // serrations
    G.fillStyle = 'rgba(255,255,255,.85)'; G.fillRect(28, -23, glen - 40, 2.4);                           // top highlight
    G.fillStyle = 'rgba(0,0,0,.35)'; G.fillRect(28, -6, glen - 40, 3);                                    // ejection line
    G.fillStyle = '#14171c'; G.fillRect(glen - 18, -30, 7, 7); G.fillRect(-10, -30, 9, 7);               // sights
    G.fillStyle = '#14171c'; G.beginPath(); G.roundRect(glen - 8, -22, 10, 22, 3); G.fill();             // muzzle
    G.fillStyle = '#000'; G.beginPath(); G.arc(glen - 2, -11, 4.5, 0, 7); G.fill();
    G.save(); G.shadowColor = A.glow; G.shadowBlur = 10; G.fillStyle = A.glow; G.fillRect(glen * .34, -12, glen * .46, 3); G.restore();
    G.fillStyle = '#1d2229'; G.font = 'bold 11px monospace'; G.fillText('P-9', 30, -10);
    G.restore();
    // armoured fist wrapped round the grip
    G.beginPath(); G.ellipse(H[0], H[1], 20, 17, an, 0, 7); G.fillStyle = k2.ling(H[0] - 20, H[1] - 20, H[0] + 20, H[1] + 20, [A.hi, A.armor, A.dark]); G.fill(); G.lineWidth = 2.2; G.strokeStyle = A.joint; G.stroke();
    G.save(); G.translate(H[0], H[1]); G.rotate(an); G.strokeStyle = A.joint; G.lineWidth = 1.8; for (let i = -1; i <= 1; i++){ G.beginPath(); G.moveTo(-6 + i * 9, -16); G.lineTo(-2 + i * 9, 17); G.stroke(); } G.restore();
    redLight(G, .55);

    // ================= compose =================
    x.fillStyle = '#000'; x.fillRect(0, 0, 960, 1536);
    x.scale(2, 2);
    let gr = x.createRadialGradient(E.x, E.y, E.r * .6, E.x, E.y, E.r * 3.2); gr.addColorStop(0, 'rgba(150,0,0,.34)'); gr.addColorStop(.45, 'rgba(70,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 480, 768);
    x.drawImage(hc, 0, 0, 480, 768);
    const ex = E.x, ey = E.y, R = E.r;
    x.save(); x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = 30;
    gr = x.createLinearGradient(ex - R, ey - R, ex + R, ey + R); gr.addColorStop(0, '#2b2f36'); gr.addColorStop(.5, '#0b0c0f'); gr.addColorStop(1, '#1a1d22');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R, 0, 7); x.fill(); x.restore();
    gr = x.createLinearGradient(ex - R, ey - R, ex + R, ey + R); gr.addColorStop(0, '#d9dde3'); gr.addColorStop(.35, '#6c727c'); gr.addColorStop(.6, '#2a2e35'); gr.addColorStop(1, '#9aa1ab');
    x.strokeStyle = gr; x.lineWidth = 7; x.beginPath(); x.arc(ex, ey, R * .9, 0, 7); x.stroke();
    x.fillStyle = '#020000'; x.beginPath(); x.arc(ex, ey, R * .86, 0, 7); x.fill();
    gr = x.createRadialGradient(ex, ey, 0, ex, ey, R * .86);
    gr.addColorStop(0, '#fff6b0'); gr.addColorStop(.07, '#ffd21a'); gr.addColorStop(.12, '#ff5a00'); gr.addColorStop(.2, '#ff1200'); gr.addColorStop(.5, '#c60000'); gr.addColorStop(.8, '#4a0000'); gr.addColorStop(1, '#120000');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R * .86, 0, 7); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.28)'; for (const k of [.3, .44, .58, .72]){ x.lineWidth = 2.2; x.beginPath(); x.arc(ex, ey, R * k, 0, 7); x.stroke(); }
    x.save(); x.globalCompositeOperation = 'lighter';
    gr = x.createRadialGradient(ex, ey, 0, ex, ey, R * 2.2); gr.addColorStop(0, 'rgba(255,40,0,.5)'); gr.addColorStop(.4, 'rgba(255,0,0,.12)'); gr.addColorStop(1, 'rgba(255,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(ex, ey, R * 2.2, 0, 7); x.fill();
    const blob = (bx, by, w, h, a, col) => { x.save(); x.translate(ex + bx * R, ey + by * R); x.scale(w, h); const q = x.createRadialGradient(0, 0, 0, 0, 0, R * .2); q.addColorStop(0, col + a + ')'); q.addColorStop(1, col + '0)'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, R * .2, 0, 7); x.fill(); x.restore(); };
    blob(-.3, -.42, 1.3, .55, .45, 'rgba(255,210,220,'); blob(.05, -.5, 1.1, .45, .4, 'rgba(255,190,210,'); blob(.36, -.36, .9, .5, .35, 'rgba(255,190,210,');
    blob(-.55, -.05, .6, .35, .3, 'rgba(120,200,255,'); blob(.58, -.08, .6, .35, .3, 'rgba(120,200,255,');
    x.restore();
    x.drawImage(gc, 0, 0, 480, 768);
    const out = document.createElement('canvas'); out.width = 480; out.height = 768; const o = out.getContext('2d');
    o.fillStyle = '#000'; o.fillRect(0, 0, 480, 768); o.imageSmoothingQuality = 'high'; o.drawImage(cv, 34, 4, 480 * .86, 768 * .86); return out.toDataURL('image/png');   // whole scene a bit smaller so the eye sits above the card's title
  }, [HX, HY]);
  fs.writeFileSync(path.resolve(__dirname, '../chrono-card.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved chrono-card.png', errs); await b.close();
})();
