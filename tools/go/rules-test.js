/* Cross-checks the Go rules in js/go-engine.js against @sabaki/go-board, an independent, well-tested implementation.
   Plays thousands of random games on 9x9, 13x13 and 19x19. At every turn it tries a random point in both and checks
   that they agree on legality (occupied, suicide, ko), on the resulting board and on the capture counts.
   Also checks scoring, eyes and a few hand-made positions.  Run: node rules-test.js */
const E = require('../../js/go-engine.js'), Board = require('@sabaki/go-board');
let fails = 0; const ok = (c, m) => { if (!c){ fails++; console.log('FAIL ' + m); } return c; };

function toSign(pos){ const N = pos.N, W = N + 2, m = []; for (let y = 0; y < N; y++){ const r = []; for (let x = 0; x < N; x++){ const v = pos.board[(y + 1) * W + x + 1]; r.push(v === 1 ? 1 : v === 2 ? -1 : 0); } m.push(r); } return m; }
const same = (a, b) => a.every((r, y) => r.every((v, x) => v === b[y][x]));

let moves = 0, illegal = {occupied: 0, ko: 0, suicide: 0}, games = 0;
for (const N of [9, 13, 19]){
  const G = N === 19 ? 150 : 600;
  for (let gi = 0; gi < G; gi++){
    let pos = new E.Position(N), sb = Board.fromDimensions(N); games++;
    for (let t = 0; t < N * N * 3 && pos.passes < 2; t++){
      /* try a few random points; prefer legal ones so the games get long and full of captures */
      let played = false;
      for (let k = 0; k < 6 && !played; k++){
        const x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N), c = (y + 1) * (N + 2) + x + 1;
        const sign = pos.toPlay === 1 ? 1 : -1;
        let sOk = true, sNext = null, why = '';
        try { sNext = sb.makeMove(sign, [x, y], {preventSuicide: true, preventOverwrite: true, preventKo: true}); }
        catch (e){ sOk = false; why = /Overwrite/.test(e.message) ? 'occupied' : /Ko/.test(e.message) ? 'ko' : 'suicide'; }
        const next = pos.move(c);
        if (!ok((next !== null) === sOk, `N${N} game ${gi} move ${t}: legality differs at ${x},${y} (engine ${next !== null}, sabaki ${sOk} ${why})`)) break;
        if (!sOk){ illegal[why]++; continue; }
        moves++;
        if (!ok(same(toSign(next), sNext.signMap), `N${N} game ${gi} move ${t}: boards differ after ${x},${y}`)) { gi = G; break; }
        ok(next.caps[1] === sNext.getCaptures(1) && next.caps[2] === sNext.getCaptures(-1), `captures differ N${N} game ${gi}`);
        pos = next; sb = sNext; played = true;
      }
      if (!played){ pos = pos.pass(); sb = sb.clone(); sb._koInfo = {sign: 0, vertex: [-1, -1]}; }
    }
  }
}
console.log(`random games: ${games}, legal moves compared: ${moves}, illegal tries agreed: occupied ${illegal.occupied}, ko ${illegal.ko}, suicide ${illegal.suicide}`);
ok(illegal.ko > 3 && illegal.suicide > 50, 'the random games exercised ko and suicide');

/* hand-made positions (rows top to bottom, B/W/.) */
function setup(rows, toPlay){
  const N = rows.length, p = new E.Position(N, 7.5), W = N + 2;
  rows.forEach((r, y) => [...r].forEach((ch, x) => { p.board[(y + 1) * W + x + 1] = ch === 'B' ? 1 : ch === 'W' ? 2 : 0; }));
  p.toPlay = toPlay || 1; p.n = 10; p.last = W + 1 + N * W - W; return p;
}
const at = (p, x, y) => (y + 1) * (p.N + 2) + x + 1;
{ /* ko: Black takes, White may not retake at once, may after a move elsewhere */
  const p2 = setup(['.BW......', 'BW.W.....', '.BW......', '.........', '.........', '.........', '.........', '.........', '.........'], 1);
  const take = p2.move(at(p2, 2, 1)); ok(take && take.board[at(p2, 1, 1)] === 0, 'black captures one stone in a ko');
  ok(take.move(at(p2, 1, 1)) === null, 'white cannot retake the ko at once');
  const later = take.move(at(p2, 8, 8)).move(at(p2, 8, 7));
  ok(later.move(at(p2, 1, 1)) !== null, 'white can retake after a move elsewhere');
}
{ /* suicide is illegal, but a move that captures is not suicide */
  const p = setup(['.B.......', 'B........', '.........', '.........', '.........', '.........', '.........', '.........', '.........'], 2);
  ok(p.move(at(p, 0, 0)) === null, 'single-stone suicide in the corner is illegal');
  const q = setup(['WB.......', 'B........', '.........', '.........', '.........', '.........', '.........', '.........', '.........'], 2);
  ok(q.move(at(q, 2, 0)) !== null, 'white may play next to own stone in atari');
  const r = setup(['.BW......', 'BW.......', 'W........', '.........', '.........', '.........', '.........', '.........', '.........'], 2);
  const rr = r.move(at(r, 0, 0)); ok(rr && rr.board[at(r, 1, 0)] === 0 && rr.board[at(r, 0, 1)] === 0, 'filling the last liberty is fine when it captures');
}
{ /* area scoring: a simple split board, komi 7.5 */
  const rows = []; for (let y = 0; y < 9; y++) rows.push('....BW...');
  const p = setup(rows, 1); const s = p.score().score;
  ok(s === 45 - 36 - 7.5, 'area score: black 5 columns, white 4, komi 7.5 → ' + s);
  /* dead stones removed: a lone white stone in black's area */
  const rows2 = rows.slice(); rows2[4] = '.W..BW...';
  const p2 = setup(rows2, 1); const dead = new Set([at(p2, 1, 4)]);
  ok(p2.score(dead).score === s, 'a dead stone is removed and its point counts for the owner');
}
{ /* eyes */
  const p = setup(['.B.......', 'B.B......', '.B.......', '.........', '.........', '.........', '.........', '.........', '.........'], 1);
  ok(E.isEye(p, at(p, 1, 1)) === 1, 'a real eye is seen');
  ok(E.isEye(p, at(p, 0, 0)) === 1, 'a corner eye is seen');
}
{ /* the AI captures a stone in atari, and saves its own */
  E.setSeed(7);
  const p = setup(['.........', '.........', '...BB....', '..BWWB...', '...B.....', '.........', '.........', '.........', '.........'], 1);
  const r = E.genmove(p, 9); ok(r.move === at(p, 4, 4), 'level 9 captures two stones in atari (played ' + r.move + ')');
  const q = setup(['.........', '.........', '...WW....', '..WBBW...', '...W.....', '....B....', '.........', '.........', '.........'], 1);
  ok(E.fixAtari(q, at(q, 3, 3), false, true, false)[1].includes(at(q, 4, 4)), 'atari reader finds the escape that connects out');
  const r2 = E.genmove(q, 9); ok(r2.move === at(q, 4, 4), 'level 9 saves its two stones from atari (played ' + r2.move + ')');
  const lq = setup(['.........', '.........', '...WW....', '..WBBW...', '...W.....', '.........', '.........', '.........', '.........'], 1);
  ok(E.fixAtari(lq, at(lq, 3, 3), false, true, false)[1].length === 0, 'atari reader sees that running out is a working ladder');
}
{ /* the end of a game: pass back when ahead and nothing is left; take a neutral point when behind */
  const rows = []; for (let y = 0; y < 9; y++) rows.push('.....BW..');
  const p = setup(rows, 1); p.n = 60; p.last = -1;
  const r = E.genmove(p, 5); ok(r.move === -1 && !r.resign, 'passes back at the end of a won game');
  const rows2 = []; for (let y = 0; y < 9; y++) rows2.push('....BW...');
  rows2[0] = '...B.W...';
  const q = setup(rows2, 1); q.n = 60; q.last = -1; q.komi = 8.5;
  const r2 = E.genmove(q, 5); ok(r2.move === at(q, 4, 0), 'when behind by half a point, fills the last neutral point (played ' + r2.move + ')');
}
console.log(fails ? fails + ' failed' : 'all rules checks passed');
process.exit(fails ? 1 : 0);
