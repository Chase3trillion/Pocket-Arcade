(async () => {
const W = 960, H = 1536, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
await document.fonts.load('800 50px "Baloo 2"');
const PAL = ['#f3d28b', '#a8d8a0', '#f2b4a6', '#c7b7e8', '#f6e6a0', '#e8c4a0', '#f7c6de'];
const it = WORLD_MAP.f.find(f => f[0] === 'it');
const vw = 150, vh = vw * 1536 / 960, vx = it[3] - vw / 2, vy = it[4] - vh * .28;
let paths = '';
WORLD_MAP.f.forEach(f => { if (!f[2]) return; const fill = f[0] === 'it' ? '#2fbf71' : f[0] ? PAL[f[7] || 0] : '#d9d6cc'; paths += `<path d="${f[2]}" fill="${fill}" stroke="${f[0] === 'it' ? '#0b5e33' : '#4a5560'}" stroke-width="${f[0] === 'it' ? .55 : .25}" stroke-linejoin="round"/>`; });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${W}" height="${H}"><defs><radialGradient id="s" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#bfe6f2"/><stop offset=".7" stop-color="#8ccbe0"/><stop offset="1" stop-color="#74b8d0"/></radialGradient>
<pattern id="w" width="${26 * vw / W}" height="${14 * vw / W}" patternUnits="userSpaceOnUse"><path d="M0 ${9 * vw / W}q${6.5 * vw / W} ${-5 * vw / W} ${13 * vw / W} 0t${13 * vw / W} 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="${vw / W}"/></pattern></defs>
<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#s)"/><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#w)"/>${paths}
<circle cx="${it[3]}" cy="${it[4]}" r="9" fill="none" stroke="#fff" stroke-width=".9" opacity=".9"/><circle cx="${it[3]}" cy="${it[4]}" r="15" fill="none" stroke="#fff" stroke-width=".6" opacity=".55"/><circle cx="${it[3]}" cy="${it[4]}" r="21" fill="none" stroke="#fff" stroke-width=".4" opacity=".3"/></svg>`;
const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
x.drawImage(img, 0, 0, W, H);
const px = W / vw, ix = (it[3] - vx) * px, iy = (it[4] - vy) * px;
// "FIND" chip
const flag = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVG.it); });
x.save(); x.translate(W / 2, 110); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowOffsetY = 8; x.fillStyle = '#fffdf5';
x.beginPath(); x.roundRect(-300, -62, 600, 124, 26); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 6; x.strokeStyle = '#13212b'; x.stroke();
x.fillStyle = '#d9534f'; x.beginPath(); x.roundRect(-272, -28, 118, 56, 14); x.fill();
x.fillStyle = '#fff'; x.font = '800 32px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FIND', -213, 3);
x.drawImage(flag, -128, -36, 96, 72); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(-128, -36, 96, 72);
x.fillStyle = '#1d3340'; x.font = '800 64px "Baloo 2"'; x.textAlign = 'left'; x.fillText('Italy', -12, 6);
x.fillStyle = '#2e9e6a'; [0, 1, 2].forEach(k => { x.beginPath(); x.arc(178 + k * 36, 2, 12, 0, 7); x.fill(); });
x.restore();
// label + check
x.save(); x.font = '800 54px "Baloo 2"'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#0b5e33'; x.strokeText('Italy ✓', ix + 40, iy + 150); x.fillStyle = '#fff'; x.fillText('Italy ✓', ix + 40, iy + 150); x.restore();
// mouse pointer
x.save(); x.translate(ix + 60, iy + 10); x.scale(2.6, 2.6); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 22); x.lineTo(5.5, 17); x.lineTo(9.5, 26); x.lineTo(13, 24.5); x.lineTo(9, 16); x.lineTo(16, 16); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.stroke(); x.restore();
const out = await new Promise(r => cv.toBlob(r, 'image/png'));
await fetch('/__save?name=findcountry-card.png', {method: 'POST', body: out});
return 'saved ' + Math.round(ix) + ',' + Math.round(iy);
})();
