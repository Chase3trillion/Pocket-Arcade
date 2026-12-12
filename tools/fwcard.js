(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
const x = cv.getContext('2d');
const load = code => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG[code]); });
await document.fonts.load('800 60px "Baloo 2"');
// ocean background with globe lines
let g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, '#1d5590'); g.addColorStop(.5, '#123762'); g.addColorStop(1, '#0b2546');
x.fillStyle = g; x.fillRect(0, 0, W, H);
g = x.createRadialGradient(W / 2, 420, 40, W / 2, 420, 620); g.addColorStop(0, 'rgba(124,196,255,.35)'); g.addColorStop(1, 'rgba(124,196,255,0)');
x.fillStyle = g; x.fillRect(0, 0, W, H);
x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 3;
for (let r = 120; r < 900; r += 120){ x.beginPath(); x.ellipse(W / 2, 430, r * .62, r, 0, 0, 7); x.stroke(); }
for (let y = 40; y < H; y += 120){ x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
function flag(img, cx, cy, w, rot, ring){
  const h = w * .75; x.save(); x.translate(cx, cy); x.rotate(rot);
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 16); x.fill();
  x.shadowColor = 'transparent';
  x.save(); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 9); x.clip(); x.drawImage(img, -w / 2, -h / 2, w, h);
  const s = x.createLinearGradient(-w / 2, 0, w / 2, 0);
  [[0, 'rgba(0,0,0,.1)'], [.25, 'rgba(255,255,255,.2)'], [.45, 'rgba(0,0,0,.08)'], [.68, 'rgba(255,255,255,.16)'], [1, 'rgba(0,0,0,.12)']].forEach(a => s.addColorStop(a[0], a[1]));
  x.fillStyle = s; x.fillRect(-w / 2, -h / 2, w, h); x.restore();
  if (ring){ x.strokeStyle = ring; x.lineWidth = 12; x.beginPath(); x.roundRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 18); x.stroke(); }
  x.restore();
}
x.save(); x.translate(W / 2, 0); x.scale(.72, .72); x.translate(-W / 2, 0);
const [jp, ca, br, za, kr, mx] = await Promise.all(['jp', 'ca', 'br', 'za', 'kr', 'mx'].map(load));
flag(jp, 60, 215, 290, -.2); flag(za, 905, 200, 290, .18);
flag(kr, 50, 610, 270, .14); flag(mx, 910, 600, 270, -.16);
flag(br, W / 2, 380, 500, -.03, '#4ade80');
// answer box
x.save(); x.translate(W / 2, 700);
x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowOffsetY = 10; x.shadowBlur = 0;
x.fillStyle = '#f4faff'; x.beginPath(); x.roundRect(-260, -52, 520, 104, 26); x.fill();
x.shadowColor = 'transparent'; x.strokeStyle = '#4ade80'; x.lineWidth = 8; x.stroke();
x.fillStyle = '#0b2546'; x.font = '800 62px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Brazil ✓', 0, 6);
x.restore();
x.restore();
const out = await new Promise(r => cv.toBlob(r, 'image/png'));
await fetch('/__save?name=flags-card.png', {method: 'POST', body: out});
const prev = document.createElement('img'); prev.src = URL.createObjectURL(out); prev.style.cssText = 'position:fixed;left:0;top:0;width:300px;z-index:99;border:2px solid red'; document.body.append(prev);
return 'saved';
})();
