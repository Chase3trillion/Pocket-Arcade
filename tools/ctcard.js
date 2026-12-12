(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
await document.fonts.load('60px Bungee');
const CATS = CT.CATS;
let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1263'); g.addColorStop(.6, '#22093f'); g.addColorStop(1, '#14052a');
x.fillStyle = g; x.fillRect(0, 0, W, H);
// sunburst
x.save(); x.translate(W / 2, 380);
for (let i = 0; i < 36; i++){ x.rotate(Math.PI / 18); x.fillStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-90, -1800); x.lineTo(90, -1800); x.fill(); }
x.restore();
g = x.createRadialGradient(W / 2, 360, 20, W / 2, 360, 620); g.addColorStop(0, 'rgba(255,220,140,.35)'); g.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
// bulb frame
const bulb = (bx, by, on) => { const r = 9; const gg = x.createRadialGradient(bx - 2, by - 2, 1, bx, by, on ? 20 : 10);
  if (on){ gg.addColorStop(0, '#fffbe0'); gg.addColorStop(.35, '#ffcf3f'); gg.addColorStop(1, 'rgba(255,207,63,0)'); } else { gg.addColorStop(0, '#b38a2a'); gg.addColorStop(.6, '#7a5a18'); gg.addColorStop(1, 'rgba(0,0,0,0)'); }
  x.fillStyle = gg; x.beginPath(); x.arc(bx, by, on ? 20 : r, 0, 7); x.fill(); };
let n = 0; for (let bx = 30; bx <= W - 30; bx += 46){ bulb(bx, 30, n % 2); bulb(bx, 830, (n + 1) % 2); n++; }
n = 0; for (let by = 76; by <= 790; by += 46){ bulb(30, by, n % 2); bulb(W - 30, by, (n + 1) % 2); n++; }
// wheel
const cx = W / 2, cy = 410, R = 300;
x.save(); x.translate(cx, cy);
x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 26;
x.fillStyle = '#2a1240'; x.beginPath(); x.arc(0, 0, R + 30, 0, 7); x.fill(); x.shadowColor = 'transparent';
x.fillStyle = '#ffcf3f'; x.beginPath(); x.arc(0, 0, R + 18, 0, 7); x.fill();
x.rotate(-.35);
CATS.forEach((c, i) => {
  const a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
  x.fillStyle = c.col; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a1); x.closePath(); x.fill();
  x.strokeStyle = '#2a1240'; x.lineWidth = 6; x.stroke();
  x.save(); x.rotate((i * 60 + 30) * Math.PI / 180); x.font = '86px "Segoe UI Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.icon, 0, -195); x.restore();
});
x.shadowOffsetY = 0;
for (let i = 0; i < 24; i++){ const a = i * Math.PI / 12; const on = i % 2; x.fillStyle = on ? '#fffbe0' : '#a6781a'; if (on){ x.shadowColor = '#ffcf3f'; x.shadowBlur = 14; } x.beginPath(); x.arc((R + 9) * Math.cos(a), (R + 9) * Math.sin(a), 7.5, 0, 7); x.fill(); x.shadowBlur = 0; }
g = x.createRadialGradient(0, -R * .4, 10, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
x.rotate(.35);
// hub
x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 16; x.shadowOffsetY = 8;
x.fillStyle = '#2a1240'; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.fill(); x.shadowColor = 'transparent';
g = x.createRadialGradient(-20, -26, 6, 0, 0, 84); g.addColorStop(0, '#fff6c4'); g.addColorStop(.55, '#ffcf3f'); g.addColorStop(1, '#c48a12');
x.fillStyle = g; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill();
x.fillStyle = '#2a1240'; x.font = '50px Bungee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SPIN', 0, 4);
x.restore();
// pointer
x.save(); x.translate(cx, cy - R - 36);
x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowOffsetY = 8; x.shadowBlur = 8;
x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-46, -20); x.lineTo(46, -20); x.lineTo(0, 70); x.closePath(); x.fill(); x.shadowColor = 'transparent';
x.fillStyle = '#d6336c'; x.beginPath(); x.moveTo(-30, -10); x.lineTo(30, -10); x.lineTo(0, 50); x.closePath(); x.fill();
x.restore();
// motion arcs
x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineCap = 'round'; x.lineWidth = 8;
[[R + 62, -2.6, -2.0], [R + 62, .45, 1.05], [R + 90, -2.45, -2.15], [R + 90, .6, .9]].forEach(([r, a, b]) => { x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); });
// floating question marks
x.font = '90px Bungee'; x.textAlign = 'center';
[['?', 120, 150, -.3, '#ffd23f'], ['?', 850, 170, .3, '#20d3a8'], ['?', 115, 690, .25, '#ff5a5f'], ['?', 860, 700, -.2, '#d65cff']].forEach(([t, px, py, r, c]) => { x.save(); x.translate(px, py); x.rotate(r); x.fillStyle = '#2a1240'; x.fillText(t, 5, 6); x.fillStyle = c; x.fillText(t, 0, 0); x.restore(); });
const out = await new Promise(r => cv.toBlob(r, 'image/png'));
await fetch('/__save?name=classictrivia-card.png', {method: 'POST', body: out});
return 'saved';
})();
