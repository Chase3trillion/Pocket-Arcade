importScripts('core.js?' + Math.random());
// jobs: [w, h, colours, ms to spend on making it harder, stop when this hard]
onmessage = ev => { const { jobs, seed, ms, o, up } = ev.data, R = LE.rng(seed), t0 = Date.now(); if (up) { for (let b of up) { const id = b.id; b = LE.climb(b, R, ms, b.top); b.wander = LE.wander(b); b.twist = LE.twist(b); b.id = id; postMessage({ b }); } postMessage({ done: 1 }); return; } let i = seed % jobs.length;
  while (Date.now() - t0 < ms) { const [w, h, k, cl = 0, top = 400] = jobs[i++ % jobs.length], t1 = Date.now(); let b = LE.make(w, h, k, R, Math.min(w > 10 ? 25000 : 8000, ms - (t1 - t0)), o); if (!b) { postMessage({ fail: [w, h, k] }); continue; }
    b = LE.climb(b, R, cl, top * (.5 + R() * .5)); b.wander = LE.wander(b); b.twist = LE.twist(b); b.ms = Date.now() - t1; postMessage({ b }); }
  postMessage({ done: 1, st: LE.make.stats }); };
