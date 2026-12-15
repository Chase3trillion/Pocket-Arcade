/* Name A Country homepage card (480x768). Load inside namecountry.html, then screenshot #nccard-scene
   (e.g. Playwright: page.locator('#nccard-scene').screenshot({path: 'namecountry-card.png'})). */
(function(){
  
  const flag = c => 'data:image/svg+xml;utf8,' + encodeURIComponent(FLAG_SVG[c]);
  const rows = [['A', ['ar', 'au', 'at']], ['B', ['br', 'be']], ['C', ['ca', 'cn', 'cl']]];
  const tiles = 'ATOZ'.split('').map((ch, i) => `<div class="nc-tile" style="width:78px;height:96px">${ch === 'T' || ch === 'O' ? '' : ''}<b style="font-size:76px">${ch}</b></div>`);
  const d = document.createElement('div'); d.id = 'nccard-scene';
  d.style.cssText = 'position:fixed;left:0;top:0;width:480px;height:768px;z-index:999;overflow:hidden;background:radial-gradient(circle at 50% 20%,#2a2d35,#121317 70%);font-family:Share Tech Mono,monospace';
  d.innerHTML = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.02) 0 2px,transparent 2px 4px)"></div>
  <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-top:22px;color:#ffc933;font:400 30px 'Bebas Neue';letter-spacing:.2em">
    <span class="nc-plane" style="width:34px;height:34px;font-size:20px">✈</span> DEPARTURES</div>
  <div style="display:flex;justify-content:center;gap:8px;margin-top:14px">
    ${tiles[0]}<div style="width:14px"></div>${['T','O'].map(ch => `<div class="nc-tile" style="width:58px;height:96px"><b style="font-size:62px">${ch}</b></div>`).join('')}<div style="width:14px"></div>${tiles[3]}</div>
  <div style="padding:16px 30px 0">${[['A','ar','ARGENTINA'],['B','br','BRAZIL']].map(([L, c, n]) => `
    <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
      <div class="nc-tile" style="width:38px;height:44px;flex:none"><b style="font-size:34px">${L}</b></div>
      <div class="nc-slot on" style="flex:1;height:44px;margin:0;gap:10px;padding:0 10px"><div class="nc-flag" style="width:32px;height:22px"><img src="${flag(c)}"></div><div class="nc-name" style="font-size:22px">${[...n].map(ch => `<i class="set">${ch}</i>`).join('')}</div>
      <span style="color:#5dff92;font-size:20px">✓</span></div>
    </div>`).join('')}
  </div>`;
  document.body.appendChild(d);
})();
