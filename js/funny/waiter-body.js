/* Wobbly Waiter: the body. A small ragdoll (no page needed, so tools/funny/walk.js can test it in Node).
   Metres and seconds, y points down, the floor is y = 0. A limb hangs straight down at angle 0; positive angles swing its lower end backwards (to the left).
   Keys as in QWOP: Q and W swing the thighs apart one way or the other, O and P bend one knee and straighten the other. */
(function(root){
'use strict';
const G = 9.8, H = 1 / 240, IT = 14;
const LEN = {torso: .60, thigh: .46, shin: .46, up: .27, fore: .27};
const rot = (b, x, y) => { const c = Math.cos(b.a), s = Math.sin(b.a); return [x * c - y * s, x * s + y * c]; };

function Body(opt){
  const o = Object.assign({help: 0, hipSpeed: 3.6, kneeSpeed: 4.4, hipT: 330, kneeT: 230, mu: 1.15}, opt);
  const B = {}, J = [];
  const seg = (n, x, y, a, len, m, pts) => { B[n] = {n, x, y, a, vx: 0, vy: 0, w: 0, len, im: 1 / m, ii: 1 / (m * (len * len / 12 + .012)), pts: pts || []}; };
  // (x, y) is the middle of a limb
  const hipY = -(LEN.thigh + LEN.shin + .07) + .012;
  seg('torso', 0, hipY - LEN.torso / 2, .0, LEN.torso, 34, [[0, -LEN.torso / 2 - .30, 'head'], [.10, -LEN.torso / 2 - .2, 'head'], [-.1, -LEN.torso / 2, 'back'], [-.09, LEN.torso / 2, 'bum']]);
  const leg = (s, a, k) => {
    const kx = -Math.sin(a) * LEN.thigh, ky = hipY + Math.cos(a) * LEN.thigh;
    seg('thigh' + s, kx / 2, (hipY + ky) / 2, a, LEN.thigh, 9, [[0, LEN.thigh / 2, 'knee']]);
    seg('shin' + s, kx - Math.sin(a + k) * LEN.shin / 2, ky + Math.cos(a + k) * LEN.shin / 2, a + k, LEN.shin, 6, [[-.07, LEN.shin / 2 + .07, 'foot'], [.19, LEN.shin / 2 + .07, 'foot']]);
  };
  leg('R', -.16, .12); leg('L', .10, .10);
  const sy = hipY - LEN.torso + .07;
  seg('upF', .1, sy + .1, -.75, LEN.up, 2.2); seg('foreF', .28, sy + .1, -2.2, LEN.fore, 1.6, [[0, LEN.fore / 2, 'hand']]);
  seg('upB', 0, sy + LEN.up / 2, .3, LEN.up, 2.2); seg('foreB', 0, sy + LEN.up * 1.5, -.3, LEN.fore, 1.6, [[0, LEN.fore / 2, 'hand']]);
  const joint = (a, ax, ay, b, bx, by, lo, hi, tq, spring) => J.push({a: B[a], b: B[b], la: [ax, ay], lb: [bx, by], lo, hi, tq, spring, sp: 0, off: 0, px: 0, py: 0, pm: 0, pl: 0});
  const T = LEN.torso / 2, h = n => LEN[n] / 2;
  joint('torso', 0, T, 'thighR', 0, -h('thigh'), -1.75, .75, o.hipT); joint('torso', 0, T, 'thighL', 0, -h('thigh'), -1.75, .75, o.hipT);
  joint('thighR', 0, h('thigh'), 'shinR', 0, -h('shin'), .03, 2.2, o.kneeT); joint('thighL', 0, h('thigh'), 'shinL', 0, -h('shin'), .03, 2.2, o.kneeT);
  joint('torso', .02, -T + .07, 'upF', 0, -h('up'), -2.6, 1.2, 55, -.62); joint('upF', 0, h('up'), 'foreF', 0, -h('fore'), -2.4, .05, 40, -1.95);
  joint('torso', -.02, -T + .07, 'upB', 0, -h('up'), -3, 1.6, 2.5, .5); joint('upB', 0, h('up'), 'foreB', 0, -h('fore'), -2.2, .05, 1.2, -.5);
  const list = Object.values(B); const [hR, hL, kR, kL] = J;
  const S = {B, J, t: 0, keys: {q: 0, w: 0, o: 0, p: 0}, down: null, hit: 0, feet: {R: 0, L: 0}, opt: o, floor: 0};

  function step(){
    const k = S.keys, hs = (k.q ? 1 : 0) - (k.w ? 1 : 0), ks = (k.o ? 1 : 0) - (k.p ? 1 : 0), slack = S.down ? 0 : 1;
    // Q: right thigh forward, left thigh back. W: the other way. O: right knee bends, left straightens. P: the other way.
    hR.sp = -hs * o.hipSpeed; hL.sp = hs * o.hipSpeed; kR.sp = ks * o.kneeSpeed; kL.sp = -ks * o.kneeSpeed;
    for (const b of list) b.vy += G * H;
    if (o.help && slack){ const b = B.torso, f = Math.max(-1, Math.min(1, (-b.a + .05) * 2.2 - b.w * .38)); b.w += f * o.help * b.ii * H; }
    for (const j of J){
      const ra = rot(j.a, j.la[0], j.la[1]), rb = rot(j.b, j.lb[0], j.lb[1]); j.ra = ra; j.rb = rb;
      j.ex = j.b.x + rb[0] - j.a.x - ra[0]; j.ey = j.b.y + rb[1] - j.a.y - ra[1];
      const im = j.a.im + j.b.im, ia = j.a.ii, ib = j.b.ii;
      const k11 = im + ia * ra[1] * ra[1] + ib * rb[1] * rb[1], k12 = -ia * ra[0] * ra[1] - ib * rb[0] * rb[1], k22 = im + ia * ra[0] * ra[0] + ib * rb[0] * rb[0], d = 1 / (k11 * k22 - k12 * k12);
      j.K = [k22 * d, -k12 * d, k11 * d]; j.mi = 1 / (ia + ib); j.pm = 0; j.pl = 0; j.ang = j.b.a - j.a.a;
      j.want = j.spring === undefined ? j.sp : Math.max(-7, Math.min(7, (j.spring - (j === J[4] ? j.b.a : j.ang)) * 13));
      j.max = j.tq * H * (slack || .12);
      apply(j, j.px, j.py);
    }
    const C = []; S.feet.R = S.feet.L = 0;
    for (const b of list) for (const p of b.pts){
      const r = rot(b, p[0], p[1]), dep = b.y + r[1]; if (dep < -.004) continue;
      if (p[2] === 'foot') S.feet[b.n.slice(-1)] = 1; else if ((p[2] === 'head' || p[2] === 'back' || p[2] === 'bum') && !S.down){ S.down = p[2]; S.hit = b.vy; }
      C.push({b, r, dep, pn: 0, pt: 0, mn: 1 / (b.im + b.ii * r[0] * r[0]), mt: 1 / (b.im + b.ii * r[1] * r[1]), mu: p[2] === 'foot' ? o.mu : .6});
    }
    for (let i = 0; i < IT; i++){
      for (const j of J){
        let d = (j.want - (j.b.w - j.a.w)) * j.mi, old = j.pm; j.pm = Math.max(-j.max, Math.min(j.max, old + d)); d = j.pm - old; j.b.w += d * j.b.ii; j.a.w -= d * j.a.ii;
        const lo = j.ang - j.lo, hi = j.hi - j.ang;
        if (lo < .02){ let e = (Math.max(0, -lo) * 30 - (j.b.w - j.a.w)) * j.mi; const o2 = j.pl; j.pl = Math.max(0, o2 + e); e = j.pl - o2; j.b.w += e * j.b.ii; j.a.w -= e * j.a.ii; }
        else if (hi < .02){ let e = (-Math.max(0, -hi) * 30 - (j.b.w - j.a.w)) * j.mi; const o2 = j.pl; j.pl = Math.min(0, o2 + e); e = j.pl - o2; j.b.w += e * j.b.ii; j.a.w -= e * j.a.ii; }
        const dx = -(j.b.vx - j.b.w * j.rb[1] - j.a.vx + j.a.w * j.ra[1]) - j.ex * 36, dy = -(j.b.vy + j.b.w * j.rb[0] - j.a.vy - j.a.w * j.ra[0]) - j.ey * 36;
        const px = j.K[0] * dx + j.K[1] * dy, py = j.K[1] * dx + j.K[2] * dy; j.px += px; j.py += py; apply(j, px, py);
      }
      for (const c of C){
        const b = c.b; let vn = b.vy + b.w * c.r[0], d = -(vn + Math.max(0, c.dep - .003) * 34) * c.mn, old = c.pn; c.pn = Math.min(0, old + d); d = c.pn - old; b.vy += d * b.im; b.w += d * c.r[0] * b.ii;
        const vt = b.vx - b.w * c.r[1] - S.floor; let f = -vt * c.mt; const m = -c.pn * c.mu; old = c.pt; c.pt = Math.max(-m, Math.min(m, old + f)); f = c.pt - old; b.vx += f * b.im; b.w -= f * c.r[1] * b.ii;
      }
    }
    for (const b of list){ b.x += b.vx * H; b.y += b.vy * H; b.a += b.w * H; b.w *= .9994; }
    S.t += H;
  }
  function apply(j, px, py){
    j.b.vx += px * j.b.im; j.b.vy += py * j.b.im; j.b.w += (j.rb[0] * py - j.rb[1] * px) * j.b.ii;
    j.a.vx -= px * j.a.im; j.a.vy -= py * j.a.im; j.a.w -= (j.ra[0] * py - j.ra[1] * px) * j.a.ii;
  }
  S.step = step;
  S.run = dt => { const n = Math.max(1, Math.round(dt / H)); for (let i = 0; i < n; i++) step(); };
  S.end = (n, top) => { const b = B[n], r = rot(b, 0, top ? -b.len / 2 : b.len / 2); return [b.x + r[0], b.y + r[1]]; };
  S.push = (vx, vy) => { B.torso.vx += vx; B.torso.vy += vy || 0; };
  return S;
}

/* The tray: things piled on top of each other. Each one slides on the one below when the tray is jerked or tilted too much. */
function Stack(items){
  const S = {items: items.map(i => Object.assign({o: 0, v: 0, on: true}, i)), px: null, py: 0, vx: 0, vy: 0, tilt: 0, ax: 0, fallen: []};
  S.step = (x, y, tilt, dt) => {
    S.fallen = []; if (S.px === null){ S.px = x; S.py = y; return; }
    const vx = (x - S.px) / dt, vy = (y - S.py) / dt, k = Math.min(1, dt * 9); let ax = (vx - S.vx) / dt; S.vx = vx; S.vy = vy; S.px = x; S.py = y;
    S.ax += (Math.max(-30, Math.min(30, ax)) - S.ax) * k; S.tilt += (tilt - S.tilt) * Math.min(1, dt * 10);
    let force = -S.ax * .8 - Math.sin(S.tilt) * -G, below = S.wide || .23;
    let sum = 0;
    for (let i = 0; i < S.items.length; i++){
      const it = S.items[i], grip = it.grip * 1.4 * G; 
      if (Math.abs(it.v) < .01 && Math.abs(force) < grip) it.v = 0; else { const f = force - Math.sign(it.v || force) * grip * .75; it.v += f * dt; it.v *= 1 - 2 * dt; }
      it.o += it.v * dt; force = force * 1.06; sum += it.o;
      if (Math.abs(it.o) > below * .8){ const out = S.items.splice(i); let o = sum - it.o; for (const f of out){ o += f.o; f.fx = o; f.v += vx; S.fallen.push(f); } break; }
      below = it.w;
    }
  };
  return S;
}
root.WAITER = {Body, Stack, LEN, H};
if (typeof module !== 'undefined') module.exports = root.WAITER;
})(typeof window !== 'undefined' ? window : globalThis);
