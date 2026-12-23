/* Championship finals (winner, loser, year) and Grammy nominees from Wikipedia's list pages. Run after awards.js in a local page: await CHAMPS.run() */
window.CHAMPS = (() => {
  const G = OSC.grid, C = c => OSC.clean(c).replace(/\s*[\(\[].*$/, '').replace(/[‡†*^]/g, '').replace(/ ?\/ .*$/, '').trim();
  const rows = (d, re, min) => { const t = [...d.querySelectorAll('table.wikitable')].filter(t => t.rows.length >= min && re.test(t.rows[0].textContent)); return t.flatMap(x => { const h = [...x.rows[0].cells].map(c => c.textContent.trim()); return G(x).slice(1).map(g => ({g, h})); }); };
  const col = (h, re) => h.findIndex(x => re.test(x));
  async function finals(page, re, min, w, l, yf){ const d = await OSC.get(page), o = []; for (const {g, h} of rows(d, re, min)){ const wi = typeof w === 'number' ? w : col(h, w), li = typeof l === 'number' ? l : col(h, l); if (!g[wi] || !g[li] || wi < 0 || li < 0 || g[wi].c === g[li].c) continue; const y = yf(g); if (!y) continue; o.push([y, C(g[wi].c), C(g[li].c), OSC.clean(g[wi].c), OSC.clean(g[li].c)]); } return o; }
  const yr = i => g => { const m = g[i] && g[i].c.textContent.match(/(18|19|20)\d\d/); return m && +m[0]; };
  async function grammy(page){ const d = await OSC.get(page), o = {}; for (const {g, h} of rows(d, /^\s*Year/, 6)){ const a = col(h, /^(Album|Record)/), b = col(h, /^Artist/); if (a < 0 || b < 0 || !g[a] || !g[b]) continue; const y = yr(0)(g); if (!y || g[a].c === g[0].c) continue; const st = c => (c.getAttribute('style') || '') + (c.parentNode.getAttribute('style') || '') + (c.getAttribute('bgcolor') || '') + (c.parentNode.getAttribute('bgcolor') || ''); const L = o[y] = o[y] || []; L.push([OSC.clean(g[a].c).replace(/^"|"$/g, ''), OSC.clean(g[b].c), /FAEB86/i.test(st(g[a].c)), g[a].top]); } return o; }
  return {finals, grammy, yr, C};
})();
