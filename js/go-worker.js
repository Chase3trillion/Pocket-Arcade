/* Runs the Go engine off the main thread so the page stays smooth while the computer thinks.
   Messages in:  {id, cmd: 'genmove', N, komi, moves, level}  or  {id, cmd: 'score', N, komi, moves}
   (moves: the whole game so far as board points, -1 for a pass; the position is rebuilt by replaying them)
   Messages out: {id, move, resign, winrate}  or  {id, dead: [points]} */
importScripts('go-engine.js');
const E = self.GoEngine;
function rebuild(N, komi, moves){
  let p = new E.Position(N, komi);
  for (const m of moves){ const q = m < 0 ? p.pass() : p.move(m); if (!q) throw new Error('bad move in record'); p = q; }
  return p;
}
self.onmessage = e => {
  const d = e.data;
  try {
    const pos = rebuild(d.N, d.komi, d.moves);
    if (d.cmd === 'genmove'){ const r = E.genmove(pos, d.level); self.postMessage({id: d.id, move: r.move, resign: r.resign, winrate: r.winrate}); }
    else if (d.cmd === 'score'){ const own = E.ownership(pos, d.N <= 9 ? 400 : d.N <= 13 ? 250 : 150); self.postMessage({id: d.id, dead: [...E.guessDead(pos, own)]}); }
  } catch (err){ self.postMessage({id: d.id, error: String(err && err.message || err)}); }
};
