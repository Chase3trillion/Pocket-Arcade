// Suguru puzzle generator. Run inside a local page after eval-ing sgcore.js:
//   SGG.make(n, lvTarget, count) -> array of "regions|givens|solution"
var SGG = (() => {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function partition(n){
    const N = n * n, reg = new Int16Array(N).fill(-1); let k = 0;
    const orth = i => { const x = i % n, y = (i / n) | 0, a = []; if (x > 0) a.push(i - 1); if (x < n - 1) a.push(i + 1); if (y > 0) a.push(i - n); if (y < n - 1) a.push(i + n); return a; };
    const free = i => orth(i).filter(j => reg[j] < 0).length;
    for (;;){
      const open = []; for (let i = 0; i < N; i++) if (reg[i] < 0) open.push(i);
      if (!open.length) break;
      // start where there's the least room, so no lonely squares are left
      let mn = 9; for (const i of open) mn = Math.min(mn, free(i));
      const starts = open.filter(i => free(i) === mn);
      const s = starts[Math.random() * starts.length | 0];
      const r = Math.random();
      const target = r < .5 ? 5 : r < .8 ? 4 : r < .93 ? 3 : r < .98 ? 2 : 1;
      const cells = [s]; reg[s] = k;
      while (cells.length < target){
        const fr = []; for (const c of cells) for (const j of orth(c)) if (reg[j] < 0 && !fr.includes(j)) fr.push(j);
        if (!fr.length) break;
        let m2 = 9; for (const j of fr) m2 = Math.min(m2, free(j));
        const pick = Math.random() < .7 ? fr.filter(j => free(j) === m2) : fr;
        const j = pick[Math.random() * pick.length | 0];
        reg[j] = k; cells.push(j);
      }
      k++;
    }
    // too many tiny regions makes dull puzzles
    const cnt = {}; for (let i = 0; i < N; i++) cnt[reg[i]] = (cnt[reg[i]] || 0) + 1;
    const sizes = Object.values(cnt);
    if (sizes.filter(s => s === 1).length > 1 || sizes.filter(s => s <= 2).length > n / 3) return null;
    let s = ''; for (let i = 0; i < N; i++) s += SGA[reg[i]];
    return s;
  }
  function fill(P){
    const g = new Int8Array(P.N); let nodes = 0;
    const rec = () => {
      if (++nodes > 20000) return false;
      const c = sgCands(P, g);
      let best = -1, bc = 9;
      for (let i = 0; i < P.N; i++) if (!g[i]){ const p = sgPop(c[i]); if (p < bc){ bc = p; best = i; if (!p) return false; } }
      if (best < 0) return true;
      for (const v of shuffle(sgList(c[best]))){ g[best] = v; if (rec()) return true; }
      g[best] = 0; return false;
    };
    return rec() ? g : null;
  }
  function one(n, lv){
    for (let tries = 0; tries < 400; tries++){
      const rs = partition(n); if (!rs) continue;
      const P = sgParse(n, rs);
      const sol = fill(P); if (!sol) continue;
      const giv = Int8Array.from(sol);
      for (const i of shuffle([...Array(P.N).keys()])){
        const keep = giv[i]; giv[i] = 0;
        if (!sgLogic(P, giv, lv).ok) giv[i] = keep;
      }
      const res = sgLogic(P, giv, lv);
      if (!res.ok || res.lv !== lv) continue;
      if (lv >= 2 && res.uses[lv] < (lv === 3 ? 2 : 2)) continue;
      const clues = giv.filter(v => v).length;
      return {s: rs + '|' + Array.from(giv).join('') + '|' + Array.from(sol).join(''), clues, uses: res.uses.slice(), steps: res.steps};
    }
    return null;
  }
  function make(n, lv, count){
    const out = [], seen = new Set();
    while (out.length < count){ const p = one(n, lv); if (p && !seen.has(p.s)){ seen.add(p.s); out.push(p); } }
    // easiest first: more clues and fewer hard steps come earlier
    out.forEach(p => p.score = p.uses[2] * 2 + p.uses[3] * 5 - p.clues);
    out.sort((a, b) => a.score - b.score);
    return out;
  }
  return {partition, fill, one, make};
})();
