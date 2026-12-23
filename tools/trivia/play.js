/* Plays every quiz on the page to the end, once all right and once all wrong (timers sped up). Eval in the page; saved scores are put back. */
(async () => {
  const keep = ['tqBest', 'tqMode', 'tqGaunt', 'paDaily'].map(k => [k, localStorage.getItem(k)]), st = window.setTimeout, bad = [], zz = ms => new Promise(r => st(r, ms)); window.setTimeout = (f, t) => st(f, (t || 0) / 60);
  window.onerror = m => bad.push('error ' + m); TQ.mode = 'c'; let n = 0; const ids = Object.keys(TQ.Q).slice(...(window.PLAY || [0]));
  for (const id of ids) for (const right of [1, 0]){ const q = TQ.Q[id]; TQ.begin(q); const R = TQ.R; let g = 0;
    while (!R.over && g++ < 700){ if (R.hold){ if (R.go) R.go(); else await zz(4); continue; }
      const x = R.L[R.i], k = q.kind;
      if (k === 'mc' || k === 'pairs'){ const B = [...document.querySelectorAll('.tq-opts button')], ok = q.board ? B.findIndex(b => b.textContent === x.a) : x.opts.findIndex(o => o.ok), no = B.findIndex((b, i) => i !== ok && !b.disabled && !(x.opts[i] && x.opts[i].ok && !q.board)); (B[right ? ok : no] || B[ok]).click(); }
      else if (k === 'sort') document.querySelectorAll('.tq-bins button')[right ? x.b : (x.b + 1) % q.bins.length].click();
      else if (k === 'order'){ if (R.s >= R.N){ await zz(10); continue; } const w = R.sorted[right ? R.s : R.N - 1]; [...document.querySelectorAll('.tq-otiles button')].find(b => R.L[+b.dataset.i] === w).click(); }
      else if (k === 'map'){ const c = right ? x.c : [...document.querySelectorAll('.tq-map [data-c]')].find(e => e.dataset.c !== x.c && !/ok|missed/.test(e.getAttribute('class') || '')); const e = right ? document.querySelector(`.tq-map [data-c="${c}"]`) : c || document.querySelector(`.tq-map [data-c="${x.c}"]`); if (!e){ bad.push(id + ' no shape for ' + x.c); break; } e.dispatchEvent(new MouseEvent('click', {bubbles: true})); }
      else if (k === 'list'){ if (!right){ TQ.finish(); break; } const I = document.querySelector('#tqin'), t = R.L.find(y => !y.got); I.value = t.t; I.oninput(); if (!t.got) await zz(20); if (!t.got && !R.over){ bad.push(id + ' would not take ' + t.t); break; } } }
    if (!R.over) await zz(40); if (!R.over) bad.push(id + ' never ended'); else if (right && R.s !== R.N) bad.push(`${id} all right gave ${R.s}/${R.N}`); else if (!document.querySelector('.tq-res')) bad.push(id + ' no results'); n++; }
  window.setTimeout = st; TQ.R.over = true; for (const [k, v] of keep) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return {played: n, bad: [...new Set(bad)]};
})()
