/* Checks that a chess puzzle has exactly ONE right answer at every move the player makes. Run inside chess.html on the local server.
     await PZC.start(8);  const r = await PZC.check({FEN, Moves, Rating})   -> '' when fine, else the reason it fails
   1. Exact, by trying every legal move with the game's own rules: a mating last move must be the only mate; no mate may be on the board when the answer is something else;
      in a mate in two only the answer may force mate in two.
   2. Stockfish (js/stockfish) scores the two best moves: the answer must be its first choice and the second must be clearly worse and not winning.
   PZC.run(rows, need, name) checks a whole list in parallel and stops a rating band once it has enough. */
window.PZC = (() => {
  const win = c => 2 / (1 + Math.exp(-.00368 * c)) - 1;
  const exactSrc = src => src.slice(src.indexOf("const FILES ="), src.indexOf('const isMate =')) + `
    const isMate = st => inCheck(st, st.w) && !pseudo(st).some(m => !inCheck(play(st, m).st, st.w));
    const mates1 = (st, one) => { const o = []; for (const m of pseudo(st)){ const n = play(st, m).st; if (!attacked(n.b, kingSq(n.b, n.w), !n.w) || inCheck(n, st.w)) continue; if (isMate(n)){ o.push(uci(m)); if (one) break; } } return o; };
    const mates2 = st => legal(st).filter(m => { const n = play(st, m).st, rs = legal(n); return rs.length && rs.every(r => mates1(play(n, r).st, true).length); }).map(uci);
    const toFen = st => { let s = ''; for (let r = 0; r < 8; r++){ let e = 0; for (let f = 0; f < 8; f++){ const c = st.b[r * 8 + f]; if (!c) e++; else { if (e) s += e; e = 0; s += c; } } if (e) s += e; if (r < 7) s += '/'; } return s + ' ' + (st.w ? 'w' : 'b') + ' ' + (st.cas || '-') + ' ' + (st.ep >= 0 ? sqName(st.ep) : '-') + ' 0 1'; };
    onmessage = e => { const p = e.data, mv = p.Moves.trim().split(' '); let st = parseFEN(p.FEN), bad = '', ask = [];
      if (mv.length < 2 || mv.length % 2) bad = 'length';
      const line = []; for (const u of mv){ if (bad) break; const m = fromUci(st, u); if (!m){ bad = 'illegal'; break; } line.push(st); st = play(st, m).st; }
      const ends = !bad && isMate(st);
      for (let k = 1; k < mv.length && !bad; k += 2){ const s = line[k], m1 = mates1(s), last = k === mv.length - 1;
        if (last && ends){ if (m1.length !== 1) bad = 'several mates in 1'; continue; }
        if (m1.length){ bad = 'missed mate in 1'; break; }
        if (ends && k === mv.length - 3){ if (mates2(s).length !== 1){ bad = 'several mates in 2'; break; } }
        if (legal(s).length > 1) ask.push([toFen(s), mv[k]]); }
      postMessage({bad, ask}); };`;
  let lanes = [];
  const ask = (w, msg) => new Promise(r => { w.onmessage = e => r(e.data); w.postMessage(msg); });
  function sf(w, fen, nodes){ return new Promise(r => { const pv = {}; w.onmessage = e => { const l = e.data, m = /multipv (\d) score (cp|mate) (-?\d+)( lowerbound| upperbound)?.* pv (\S+)/.exec(l);
    if (m && !m[4]) pv[m[1]] = {u: m[5], c: m[2] === 'cp' ? +m[3] : +m[3] > 0 ? 10000 : -10000}; else if (l.startsWith('bestmove')) r(pv); };
    w.postMessage('position fen ' + fen); w.postMessage('go nodes ' + nodes); }); }
  async function lane(src){ const x = new Worker(URL.createObjectURL(new Blob([src]))), w = new Worker('js/stockfish/stockfish.wasm.js');
    await new Promise(r => { w.onmessage = e => { if (e.data === 'readyok') r(); }; ['uci', 'setoption name MultiPV value 2', 'setoption name Hash value 16', 'isready'].forEach(c => w.postMessage(c)); }); return {x, w}; }
  async function start(n){ if (lanes.length) return; const src = exactSrc(await (await fetch('js/chess.js?' + Date.now())).text()); lanes = await Promise.all(Array.from({length: n}, () => lane(src))); }
  const judge = (pv, u) => { const a = pv[1], b = pv[2]; if (!a) return 'engine'; if (a.u !== u) return 'another move is better'; if (b && !(win(a.c) - win(b.c) >= .5 && win(b.c) <= .4) && !(a.c >= 170 && b.c <= 30)) return 'a second move is about as good'; return ''; };
  async function check(p, L = lanes[0]){
    const e = await ask(L.x, p); if (e.bad || api.exactOnly) return e.bad; const base = +p.Rating > 1900 ? 90000 : 35000;
    for (const [fen, u] of e.ask){ let v = judge(await sf(L.w, fen, base), u); if (v && v[0] === 'a' && +p.Rating > 1500) v = judge(await sf(L.w, fen, base * 6), u); if (v) return v; }
    return '';
  }
  const R = {};
  async function run(rows, need, name){          // need(band) = how many to keep in that 50-point band
    Object.assign(R, {total: rows.length, done: 0, ok: [], why: {}, bands: {}, t: Date.now(), fin: false}); let i = 0;
    await Promise.all(lanes.map(async L => { while (i < rows.length && !R.stop){ const p = rows[i++], b = Math.floor(p.Rating / 50) * 50; R.done++; if (need && (R.bands[b] || 0) >= need(b)) continue;
      const v = await check(p, L); if (v) R.why[v] = (R.why[v] || 0) + 1; else if (!need || (R.bands[b] || 0) < need(b)){ R.ok.push(p); R.bands[b] = (R.bands[b] || 0) + 1; } } }));
    R.secs = Math.round((Date.now() - R.t) / 1000); if (name) await fetch('/__save?name=' + name, {method: 'POST', body: R.ok.map(p => [p.FEN, p.Moves, p.Rating, p.Id || ''].join(',')).join('\n')}); R.fin = true; return R;
  }
  const api = {start, check, run, R, exactOnly: false}; return api;
})();
