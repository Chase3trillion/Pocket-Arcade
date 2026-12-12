(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const tex = async (src, X, Y, w, h, r, fit) => { const i = await img(src); x.save(); rr(X, Y, w, h, r); x.clip();
  if (fit) x.drawImage(i, X, Y, w, h); else { x.fillStyle = x.createPattern(i, 'repeat'); x.translate(X, Y); x.fillRect(0, 0, w, h); } x.restore(); };
const bevel = (X, Y, w, h, r, lt, dk, s) => { x.save(); rr(X, Y, w, h, r); x.clip();
  x.lineWidth = s; x.strokeStyle = lt; rr(X + s/2, Y + s/2 + 1, w - s, h, r); x.stroke();
  x.strokeStyle = dk; rr(X - 1, Y - s, w + 2, h + s/2 - 1, r); x.stroke(); x.restore(); };
// background: dark wood
await tex(TEX.floor, 0, 0, W, H, 0);
x.fillStyle = 'rgba(10,4,0,.55)'; x.fillRect(0, 0, W, H);
const g0 = x.createRadialGradient(W/2, 420, 50, W/2, 420, 700); g0.addColorStop(0, 'rgba(255,200,120,.18)'); g0.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(0, 0, W, H);
// tray
const TX = 60, TY = 40, TS = 840, P = 46, C = (TS - 2*P) / 6;
x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 50; x.shadowOffsetY = 24; rr(TX, TY, TS, TS, 34); x.fillStyle = '#3b200d'; x.fill(); x.restore();
await tex(TEX.frame, TX, TY, TS, TS, 34, true);
bevel(TX, TY, TS, TS, 34, 'rgba(255,238,205,.7)', 'rgba(60,28,8,.6)', 8);
x.lineWidth = 4; x.strokeStyle = '#3b200d'; rr(TX, TY, TS, TS, 34); x.stroke();
await tex(TEX.floor, TX + P, TY + P, TS - 2*P, TS - 2*P, 10, true);
x.save(); rr(TX + P, TY + P, TS - 2*P, TS - 2*P, 10); x.clip();
x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(TX, TY, TS, TS);
x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2;
for (let k = 1; k < 6; k++){ x.beginPath(); x.moveTo(TX + P + k*C, TY + P); x.lineTo(TX + P + k*C, TY + TS - P); x.moveTo(TX + P, TY + P + k*C); x.lineTo(TX + TS - P, TY + P + k*C); x.stroke(); }
x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.lineWidth = 20; x.strokeStyle = 'rgba(0,0,0,.6)'; rr(TX + P - 10, TY + P - 10, TS - 2*P + 20, TS - 2*P + 20, 16); x.stroke();
x.restore();
// exit gap
x.fillStyle = '#2a170a'; x.fillRect(TX + TS - P - 2, TY + P + 2*C + 6, P + 4, C - 12);
// blocks: [r, c, len, horizontal, shade]  (red key block = shade -1)
const B = [[2, 1, 2, 1, -1], [0, 0, 3, 0, 1], [0, 1, 2, 1, 5], [0, 4, 2, 0, 3], [1, 3, 3, 0, 0], [3, 0, 2, 1, 6], [4, 0, 2, 0, 2], [5, 1, 3, 1, 7], [3, 4, 2, 1, 4], [4, 5, 2, 0, 5], [0, 5, 2, 0, 6], [4, 2, 1, 1, 3]].filter(b => b[2] > 1);
const ins = 7, rad = 16;
for (const [r, c, len, h, s] of B){
  const X = TX + P + c*C + ins, Y = TY + P + r*C + ins, w = (h ? len : 1) * C - 2*ins, hh = (h ? 1 : len) * C - 2*ins;
  x.save(); x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 16; x.shadowOffsetY = 9; rr(X, Y, w, hh, rad); x.fillStyle = '#2a1508'; x.fill(); x.restore();
  const src = s < 0 ? TEX.key : TEX[h ? 'h' : 'v'][s][(r + c) % 2];
  await tex(src, X, Y, w, hh, rad, true);
  x.save(); rr(X, Y, w, hh, rad); x.clip();
  const gg = x.createLinearGradient(0, Y, 0, Y + hh); gg.addColorStop(0, s < 0 ? 'rgba(255,225,215,.45)' : 'rgba(255,244,222,.28)'); gg.addColorStop(.4, 'rgba(255,244,222,0)'); gg.addColorStop(1, 'rgba(40,18,4,.18)');
  x.fillStyle = gg; x.fillRect(X, Y, w, hh); x.restore();
  bevel(X, Y, w, hh, rad, s < 0 ? 'rgba(255,210,200,.8)' : 'rgba(255,240,212,.7)', s < 0 ? 'rgba(90,0,0,.6)' : 'rgba(60,28,8,.55)', 7);
  x.lineWidth = 2; x.strokeStyle = 'rgba(45,20,5,.6)'; rr(X, Y, w, hh, rad); x.stroke();
}
// arrows showing the way out
x.fillStyle = 'rgba(255,90,74,.9)';
for (let k = 0; k < 3; k++){ const ax = TX + TS - P + 6 + k*12, ay = TY + P + 2.5*C; x.beginPath(); x.moveTo(ax, ay - 10); x.lineTo(ax + 9, ay); x.lineTo(ax, ay + 10); x.fill(); }
const out = await new Promise(r => cv.toBlob(r, 'image/jpeg', .88));
await fetch('/__save?name=gridlock-card.jpg', {method: 'POST', body: out});
return 'saved';
})();
