(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
await document.fonts.load('40px "Special Elite"'); await document.fonts.load('800 60px Fraunces');
const {ICON, CATS} = GT;
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
// background
let g = x.createRadialGradient(480, 380, 60, 480, 500, 1100); g.addColorStop(0, '#24386c'); g.addColorStop(.6, '#142046'); g.addColorStop(1, '#0c1430');
x.fillStyle = g; x.fillRect(0, 0, W, H);
// faint world map
x.save(); x.translate(-260, 60); x.scale(1.45, 1.45); x.strokeStyle = 'rgba(227,193,111,.16)'; x.lineWidth = 1 / 1.45;
WORLD_MAP.f.forEach(f => { if (f[2]) x.stroke(new Path2D(f[2])); }); x.restore();
// passport cover, behind, tilted
x.save(); x.translate(690, 330); x.rotate(.16);
x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 30; x.shadowOffsetY = 16;
g = x.createLinearGradient(-200, -280, 200, 280); g.addColorStop(0, '#2c4384'); g.addColorStop(1, '#162350');
x.fillStyle = g; x.beginPath(); x.roundRect(-210, -290, 420, 580, 26); x.fill(); x.shadowColor = 'transparent';
x.strokeStyle = 'rgba(227,193,111,.6)'; x.setLineDash([9, 7]); x.lineWidth = 3; x.beginPath(); x.roundRect(-192, -272, 384, 544, 18); x.stroke(); x.setLineDash([]);
const globe = await img(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><g fill="none" stroke="#e3c16f" stroke-width="2.4"><circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="17" ry="40"/><ellipse cx="50" cy="50" rx="32" ry="40"/><path d="M10 50h80M15 30h70M15 70h70M50 10v80"/></g><path d="M50 2 55 12H45z M50 98 45 88h10z" fill="#e3c16f"/></svg>`);
x.drawImage(globe, -95, -170, 190, 190);
x.fillStyle = '#e3c16f'; x.textAlign = 'center'; x.font = '26px "Special Elite"'; x.fillText('P A S S P O R T', 0, -205);
x.restore();
// open page, front, tilted the other way
x.save(); x.translate(400, 420); x.rotate(-.09);
x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 36; x.shadowOffsetY = 18;
g = x.createLinearGradient(0, -300, 0, 300); g.addColorStop(0, '#f8f1de'); g.addColorStop(1, '#ecdfbd');
x.fillStyle = g; x.beginPath(); x.roundRect(-330, -300, 660, 600, 14); x.fill(); x.shadowColor = 'transparent';
x.save(); x.clip();
x.lineWidth = 1.4;
for (let yy = -300; yy < 320; yy += 26){ x.strokeStyle = 'rgba(115,167,160,.22)'; x.beginPath(); for (let xx = -330; xx <= 330; xx += 6) x.lineTo(xx, yy + Math.sin(xx / 22) * 7); x.stroke(); }
x.restore();
x.fillStyle = '#1d2a4a'; x.globalAlpha = .55; x.font = '22px "Special Elite"'; x.textAlign = 'left'; x.fillText('VISAS · ENTRIES · STAMPS', -300, -258); x.globalAlpha = 1;
// stamps
async function stamp(cx, cy, r, cat, label, rot){
  const c = CATS[cat], oc = document.createElement('canvas'); oc.width = oc.height = r * 2 + 20; const s = oc.getContext('2d');
  s.translate(r + 10, r + 10); s.strokeStyle = s.fillStyle = c.ink;
  s.lineWidth = r * .075; s.beginPath(); s.arc(0, 0, r * .95, 0, 7); s.stroke();
  s.lineWidth = r * .028; s.beginPath(); s.arc(0, 0, r * .8, 0, 7); s.stroke();
  s.setLineDash([r * .035, r * .05]); s.beginPath(); s.arc(0, 0, r * .46, 0, 7); s.stroke(); s.setLineDash([]);
  const arc = (t, rad, top, fs) => { s.font = fs + 'px "Special Elite"'; s.textAlign = 'center'; s.textBaseline = 'middle';
    const chars = [...t], step = (fs * .78) / rad, tot = step * (chars.length - 1);
    chars.forEach((ch, i) => { const a = top ? -Math.PI / 2 - tot / 2 + i * step : Math.PI / 2 + tot / 2 - i * step; s.save(); s.rotate(a + (top ? Math.PI / 2 : -Math.PI / 2)); s.translate(0, top ? -rad : rad); s.fillText(ch, 0, 0); s.restore(); }); };
  arc(c.name.toUpperCase(), r * .63, true, r * .2); arc(label, r * .63, false, r * .17);
  s.font = r * .16 + 'px serif'; s.textAlign = 'center'; s.fillText('★', -r * .63, r * .05); s.fillText('★', r * .63, r * .05);
  const ic = await img(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${r}" height="${r}" style="color:${c.ink}">${ICON[cat].replace(/#fff/g, '#f4ecd6')}</svg>`);
  s.drawImage(ic, -r * .3, -r * .3, r * .6, r * .6);
  s.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < r * 9; i++){ s.globalAlpha = Math.random() * .7; s.beginPath(); s.arc((Math.random() - .5) * r * 2.1, (Math.random() - .5) * r * 2.1, Math.random() * r * .035 + .5, 0, 7); s.fill(); }
  x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = .9; x.drawImage(oc, -r - 10, -r - 10); x.restore();
}
await stamp(-170, -120, 120, 'M', '+200 POINTS', -.25);
await stamp(110, -150, 105, 'W', '+185 POINTS', .2);
await stamp(-150, 130, 105, 'K', '+195 POINTS', .12);
await stamp(150, 105, 125, 'G', '+190 POINTS', -.15);
x.restore();
// little plane with a dotted trail
x.save(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; x.setLineDash([2, 16]); x.lineCap = 'round';
x.beginPath(); x.moveTo(60, 820); x.bezierCurveTo(240, 760, 330, 900, 520, 800); x.stroke(); x.setLineDash([]);
x.translate(560, 784); x.rotate(-.35); x.fillStyle = '#fff'; x.font = '90px "Segoe UI Symbol", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 10; x.fillText('✈', 0, 0); x.restore();
const out = await new Promise(r => cv.toBlob(r, 'image/png'));
await fetch('/__save?name=geotrivia-card.png', {method: 'POST', body: out});
return 'saved';
})();
