// Homepage card for Vault Cracker: run inside vault.html. Builds an SVG scene from the game's own gems + wheel, saves tools/vault-card.png
(async () => {
  const defs = document.querySelector('svg[aria-hidden] defs').innerHTML;
  const wheel = document.querySelector('#vcwheel svg').innerHTML.replace('id="vcspin"', 'transform="rotate(-18 80 80)"');
  const gem = (i, x, y, s) => `<use href="#vcs${i}" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  const hole = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hole)"/>`;
  const led = (x, y, c) => c ? `<circle cx="${x}" cy="${y}" r="9" fill="${c}" filter="url(#glow)"/><circle cx="${x - 2}" cy="${y - 2}" r="3" fill="#fff" opacity=".8"/>` : `<circle cx="${x}" cy="${y}" r="8" fill="#2a2f35"/>`;
  let rows = '';
  const R = [[[0, 0, 4, 4], ['#38ff7a', '#ffb020', null, null]], [[4, 0, 3, 2], ['#38ff7a', '#38ff7a', '#38ff7a', '#38ff7a']]];
  R.forEach(([g, l], r) => {
    const y = 290 + r * 64;
    rows += `<rect x="40" y="${y - 29}" width="400" height="58" rx="14" fill="${r === 1 ? 'rgba(255,210,63,.18)' : 'rgba(255,255,255,.03)'}" ${r === 1 ? 'stroke="#ffd23f" stroke-width="2.5"' : ''}/>`;
    g.forEach((c, k) => { rows += hole(92 + k * 62, y, 25) + gem(c, 92 + k * 62 - 22, y - 22, 44); });
    l.forEach((c, k) => { rows += led(352 + (k % 2) * 28, y - 13 + Math.floor(k / 2) * 26, c); });
  });
  let brush = '';
  for (let x = 0; x < 480; x += 3) brush += `<line x1="${x}" y1="0" x2="${x}" y2="768" stroke="${x % 6 ? '#000' : '#fff'}" stroke-opacity=".04"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="960" height="1536" viewBox="0 0 480 768"><defs>${defs}
    <linearGradient id="door" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#c3cad3"/><stop offset=".4" stop-color="#7d8792"/><stop offset=".65" stop-color="#9aa4af"/><stop offset="1" stop-color="#4f5862"/></linearGradient>
    <radialGradient id="hole" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#0b0d10"/><stop offset=".75" stop-color="#1e2328"/><stop offset="1" stop-color="#3a414a"/></radialGradient>
    <radialGradient id="shine" cx=".3" cy="0" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gold" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="sh" x="-.2" y="-.2" width="1.4" height="1.4"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-opacity=".55"/></filter></defs>
    <rect width="480" height="768" fill="url(#door)"/>${brush}<rect width="480" height="768" fill="url(#shine)"/>
    <rect x="10" y="10" width="460" height="748" rx="18" fill="none" stroke="#4b535c" stroke-width="4"/><rect x="15" y="15" width="450" height="738" rx="15" fill="none" stroke="#c5ccd4" stroke-width="2" opacity=".6"/>
    ${[[30, 30], [450, 30], [30, 738], [450, 738]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#7c8590"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="2.5" fill="#eef2f5"/>`).join('')}
    <circle cx="240" cy="125" r="125" fill="url(#gold)"/>
    <g transform="translate(142 27) scale(1.225)" filter="url(#sh)">${wheel}</g>
    <rect x="28" y="248" width="424" height="148" rx="18" fill="#1d2126" stroke="#0e1013" stroke-width="2"/>
    ${rows}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = 960; c.height = 1536;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, 960, 1536);
  const f = g.createLinearGradient(0, 800, 0, 1080); f.addColorStop(0, 'rgba(20,23,28,0)'); f.addColorStop(1, 'rgba(20,23,28,1)');
  g.fillStyle = f; g.fillRect(0, 800, 960, 736);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  await fetch('/__save?name=vault-card.png', {method: 'POST', body: blob});
  return 'saved';
})();
