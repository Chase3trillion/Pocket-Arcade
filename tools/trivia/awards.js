/* Pulls every Oscar nominee for the five award quizzes from Wikipedia's list pages (facts only) and packs them into .preview/oscars-gen.js (copy to js/trivia-oscars.js).
   Run in any local page: await OSC.run().  Format: OSCARS[award][film year] = [[winner index(es), names..., ]...]; see pack(). */
window.OSC = (() => {
  const get = async p => { const r = await (await fetch('https://en.wikipedia.org/w/api.php?action=parse&prop=text&format=json&formatversion=2&redirects=1&origin=*&page=' + encodeURIComponent(p))).json(); return new DOMParser().parseFromString(r.parse.text, 'text/html'); };
  const PG = {picture: 'Academy Award for Best Picture', actor: 'Academy Award for Best Actor', actress: 'Academy Award for Best Actress', director: 'Academy Award for Best Director', cine: 'Academy Award for Best Cinematography'};
  const clean = c => { const d = c.cloneNode(true); d.querySelectorAll('sup,style,.reference,small').forEach(x => x.remove()); d.querySelectorAll('br,li').forEach(x => x.after(' / ')); return d.textContent.replace(/[‡†*§]|\[\w+\]/g, '').replace(/\s+/g, ' ').replace(/( \/ )+$/,'').replace(/ \/ ?$/, '').trim(); };
  const gold = c => /FAEB86/i.test((c.getAttribute('style') || '') + (c.getAttribute('bgcolor') || '') + (c.parentNode.getAttribute('style') || '') + (c.parentNode.getAttribute('bgcolor') || ''));
  function grid(t){ const G = []; [...t.rows].forEach((r, y) => { G[y] = G[y] || []; let x = 0; for (const c of r.cells){ while (G[y][x]) x++; for (let i = 0; i < (c.rowSpan || 1); i++) for (let j = 0; j < (c.colSpan || 1); j++){ (G[y + i] = G[y + i] || [])[x + j] = {c, top: i === 0}; } x += c.colSpan || 1; } }); return G; }
  async function award(id){
    const d = await get(PG[id]), out = {};
    for (const t of d.querySelectorAll('table.wikitable')){
      const G = grid(t), h = [...t.rows[0].cells].map(c => c.textContent.trim()); if (!/^Year/.test(h[0]) || h.length < 3 || /Finalists|Winner/i.test(h.join())) continue;
      const fc = h.findIndex(x => /^Film/.test(x)), nc = id === 'picture' ? fc : h.findIndex(x => /^(Actor|Actress|Director|Nominees)/.test(x)); if (fc < 0 || nc < 0) continue;
      for (const g of G.slice(1)){ if (!g[0] || !g[fc] || !g[nc]) continue; const y = clean(g[0].c), m = y.match(/^(\d{4})(\/\d+)?/); if (!m) { (out._odd = out._odd || []).push(y.slice(0, 40)); continue; }
        const f = clean(g[fc].c), n = clean(g[nc].c); if (!f || g[fc].c === g[0].c) continue;
        const k = m[1] + (m[2] || ''), kind = /colou?r/i.test(y) && !/black/i.test(y) ? 'c' : /black/i.test(y) ? 'b' : ''; const L = out[k] = out[k] || [];
        L.push({n, f, w: gold(g[fc].c) || gold(g[nc].c), kind, y}); } }
    return out; }
  /* one line per year: "year|*winner~film|nominee~film|..." (cinematography: year + b or c when black-and-white and colour films had separate awards) */
  async function run(){ const R = {}; for (const id in PG){ const A = await award(id), o = []; for (const y of Object.keys(A).filter(k => k !== "_odd").sort()){ let kind = "", S = {}; for (const e of A[y]){ if (/^Black-and-White$/i.test(e.f)){ kind = "b"; continue; } if (/^Colou?r$/i.test(e.f)){ kind = "c"; continue; } (S[kind] = S[kind] || []).push(e); }
      for (const k in S){ const seen = new Map(); for (const e of S[k]){ const a = id === "picture" || id === "cine" ? e.f : e.n, b = id === "picture" ? "" : id === "cine" ? e.n : e.f, q = seen.get(a); if (q){ if (b && !q.b.includes(b)) q.b += " \u002f " + b; q.w = q.w || e.w; } else seen.set(a, {a, b, w: e.w}); }
        o.push(y.replace(/\/.*/, "") + k + "|" + [...seen.values()].map(e => (e.w ? "*" : "") + e.a + (e.b ? "~" + e.b : "")).join("|")); } } R[id] = o; }
    return R; }
  return {get, clean, grid, award, run, PG};
})();
