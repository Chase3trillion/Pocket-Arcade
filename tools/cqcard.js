(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
await document.fonts.load('800 60px Fraunces'); await document.fonts.load('800 40px "Baloo 2"');
let g = x.createRadialGradient(W / 2, 450, 60, W / 2, 600, 1000); g.addColorStop(0, '#fbf3df'); g.addColorStop(.6, '#efe1bd'); g.addColorStop(1, '#d9c08c');
x.fillStyle = g; x.fillRect(0, 0, W, H);
x.strokeStyle = 'rgba(29,42,74,.09)'; x.lineWidth = 2;
for (let i = 0; i < W; i += 96){ x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
for (let i = 0; i < H; i += 96){ x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
// compass rose
x.save(); x.translate(790, 140); x.rotate(.2); x.globalAlpha = .16; x.fillStyle = '#1d2a4a';
for (let k = 0; k < 4; k++){ x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -120); x.lineTo(16, -16); x.lineTo(0, 0); x.lineTo(-16, -16); x.fill(); }
x.beginPath(); x.arc(0, 0, 56, 0, 7); x.lineWidth = 4; x.strokeStyle = '#1d2a4a'; x.stroke(); x.restore();
x.save(); x.translate(W * .1, 10); x.scale(.8, .8);
// question card
const cx = W / 2, top = 96, cw = 700, ch = 470;
x.save(); x.shadowColor = 'rgba(90,60,10,.35)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = '#fffaf0';
x.beginPath(); x.roundRect(cx - cw / 2, top, cw, ch, 14); x.fill(); x.restore();
x.strokeStyle = 'rgba(29,42,74,.4)'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - cw / 2, top, cw, ch, 14); x.stroke();
// pin
x.save(); x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 8; x.shadowOffsetY = 4;
const pg = x.createRadialGradient(cx - 10, top - 56, 3, cx, top - 46, 34); pg.addColorStop(0, "#ff8a7a"); pg.addColorStop(.6, "#c0392b"); pg.addColorStop(1, "#8e2318");
x.fillStyle = pg; x.beginPath(); x.moveTo(cx, top + 14); x.lineTo(cx - 24, top - 30); x.arc(cx, top - 46, 30, Math.PI * .82, Math.PI * 2.18); x.closePath(); x.fill(); x.restore();
x.fillStyle = "#fffaf0"; x.beginPath(); x.arc(cx, top - 46, 11, 0, 7); x.fill();
// flag
const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG.jp); });
x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.fillStyle = '#fff'; x.fillRect(cx - 124, top + 46, 248, 186); x.restore();
x.drawImage(img, cx - 120, top + 50, 240, 180);
x.textAlign = 'center'; x.fillStyle = '#5a6688'; x.font = '800 30px "Baloo 2"'; x.fillText('WHAT IS THE CAPITAL OF', cx, top + 300);
x.fillStyle = '#1d2a4a'; x.font = '800 96px Fraunces'; x.fillText('Japan?', cx, top + 400);
// answer
x.save(); x.translate(cx, 650); x.shadowColor = 'rgba(29,42,74,.35)'; x.shadowOffsetY = 10; x.fillStyle = '#fff';
x.beginPath(); x.roundRect(-250, -54, 500, 108, 24); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = '#2e8b57'; x.lineWidth = 8; x.stroke();
x.fillStyle = '#22744a'; x.font = '800 66px "Baloo 2"'; x.textBaseline = 'middle'; x.fillText('Tokyo ✓', 0, 6); x.restore();
x.save(); x.translate(800, 570); x.rotate(.12); x.fillStyle = '#22744a'; x.font = '800 70px Fraunces'; x.textAlign = 'center'; x.fillText('+10', 0, 0); x.restore();
x.restore();
const out = await new Promise(r => cv.toBlob(r, 'image/png'));
await fetch('/__save?name=capitals-card.png', {method: 'POST', body: out});
return 'saved';
})();
