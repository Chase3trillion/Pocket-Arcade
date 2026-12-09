/* Plays games to measure the Go levels: our levels against each other, or against GNU Go (a well-known reference engine;
   install with `apt-get install gnugo`). GNU Go also scores every finished game (final_score, Chinese rules), so the
   results don't depend on our own dead-stone guessing.
   Usage: node match.js <A> <B> <games> [size]   where A/B are a level 1-10 or gnu0..gnu10 (GNU Go at that --level)
   Colours alternate. Prints one JSON line: wins for A and B, average moves, average seconds per move for each side. */
const {spawn} = require('child_process');
const E = require('../../js/go-engine.js');
const GNU = process.env.GNUGO || '/usr/games/gnugo';

class Gtp {
  constructor(level, N){
    this.p = spawn(GNU, ['--mode', 'gtp', '--level', String(level), '--chinese-rules', '--komi', '7.5', '--boardsize', String(N), '--seed', String(1 + Math.floor(Math.random() * 1e6))]);
    this.buf = ''; this.q = [];
    this.p.stdout.on('data', d => { this.buf += d; let i; while ((i = this.buf.indexOf('\n\n')) >= 0){ const r = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 2); const f = this.q.shift(); if (f) f(r); } });
  }
  cmd(s){ return new Promise(res => { this.q.push(r => res(r.replace(/^[=?]\s*/, ''))); this.p.stdin.write(s + '\n'); }); }
  close(){ this.p.stdin.end(); this.p.kill(); }
}
const COLS = 'ABCDEFGHJKLMNOPQRST';
const toGtp = (c, N) => { if (c < 0) return 'pass'; const W = N + 2, y = Math.floor(c / W) - 1, x = c % W - 1; return COLS[x] + (N - y); };
const fromGtp = (s, N) => { s = s.toUpperCase(); if (s === 'PASS') return -1; const x = COLS.indexOf(s[0]), y = N - parseInt(s.slice(1)); return (y + 1) * (N + 2) + x + 1; };

async function game(black, white, N){
  let pos = new E.Position(N, 7.5);
  const scorer = new Gtp(0, N); await scorer.cmd('clear_board');
  const side = {}, time = {1: 0, 2: 0}, cnt = {1: 0, 2: 0};
  for (const [col, who] of [[1, black], [2, white]]) if (/^gnu/.test(who)){ side[col] = new Gtp(+who.slice(3), N); await side[col].cmd('clear_board'); }
  let result = null;
  while (pos.passes < 2 && pos.n < N * N * 3){
    const col = pos.toPlay, who = col === 1 ? black : white, t0 = Date.now();
    let mv;
    if (side[col]){ const r = await side[col].cmd('genmove ' + (col === 1 ? 'b' : 'w')); if (r.toLowerCase() === 'resign'){ result = col === 1 ? 'W' : 'B'; break; } mv = fromGtp(r, N); }
    else { const r = E.genmove(pos, +who); if (r.resign){ result = col === 1 ? 'W' : 'B'; break; } mv = r.move; }
    time[col] += Date.now() - t0; cnt[col]++;
    const next = mv < 0 ? pos.pass() : pos.move(mv);
    if (!next) throw new Error(`illegal move ${toGtp(mv, N)} by ${who}`);
    pos = next;
    const g = toGtp(mv, N), c = col === 1 ? 'b' : 'w';
    await scorer.cmd(`play ${c} ${g}`);
    for (const oc of [1, 2]) if (side[oc] && oc !== col) await side[oc].cmd(`play ${c} ${g}`);
  }
  let score = null;
  if (!result){ score = await scorer.cmd('final_score'); result = score[0] === 'B' ? 'B' : score[0] === 'W' ? 'W' : 'draw'; }
  scorer.close(); for (const s of Object.values(side)) s.close();
  return {result, score, moves: pos.n, ms: {1: time[1] / Math.max(1, cnt[1]), 2: time[2] / Math.max(1, cnt[2])}};
}

(async () => {
  const [A, B, G, size] = process.argv.slice(2), N = +(size || 9), games = +G;
  let wa = 0, wb = 0, moves = 0, msA = 0, msB = 0;
  for (let i = 0; i < games; i++){
    const aBlack = i % 2 === 0;
    const r = await game(aBlack ? A : B, aBlack ? B : A, N);
    const aWon = r.result === (aBlack ? 'B' : 'W');
    if (r.result !== 'draw'){ if (aWon) wa++; else wb++; }
    moves += r.moves; msA += r.ms[aBlack ? 1 : 2]; msB += r.ms[aBlack ? 2 : 1];
    if (process.env.VERBOSE) console.error(`${aBlack ? A : B} (B) vs ${aBlack ? B : A} (W): ${r.result} ${r.score || 'resign'} in ${r.moves}`);
  }
  console.log(JSON.stringify({A, B, N, games, winsA: wa, winsB: wb, avgMoves: Math.round(moves / games), msA: Math.round(msA / games), msB: Math.round(msB / games)}));
})();
