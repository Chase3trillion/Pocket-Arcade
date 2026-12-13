/* Bot-vs-bot games in Node, to check that each bot is stronger than the one before it.
   node match.js <botA> <botB> <games> [seed]   (colours alternate; prints one line per game and a total) */
const {Chess} = require('../../js/chess-lib.js');
const CB = require('../../js/chess-bots.js');
const {engine} = require('./sf.js');
const [A, B, N = '10', SEED = '1'] = process.argv.slice(2);
const bot = id => CB.BOTS.find(b => b.id === id) || CB.BOTS[+id - 1];
const ba = bot(A), bb = bot(B);
function rng(s){ return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
(async () => {
  const e = engine(); let sa = 0;
  for (let g = 0; g < +N; g++){
    const rnd = rng(+SEED * 1000 + g), white = g % 2 ? bb : ba, black = g % 2 ? ba : bb;
    const ch = new Chess(); let res = null, lop = 0, reason = '';
    e.send('ucinewgame');
    while (!res){
      if (ch.isGameOver()){
        if (ch.isCheckmate()){ res = ch.turn() === 'w' ? '0-1' : '1-0'; reason = 'mate'; }
        else { res = '1/2'; reason = ch.isStalemate() ? 'stalemate' : ch.isThreefoldRepetition() ? 'repetition' : ch.isInsufficientMaterial() ? 'material' : '50-move'; }
        break;
      }
      if (ch.history().length >= 400){ res = '1/2'; reason = 'long'; break; }
      const b = ch.turn() === 'w' ? white : black;
      const cands = await e.search(ch.fen(), b.depth, b.multipv, b.ms || 7000);
      /* adjudicate: the side to move sees itself lost by 15+ pawns several times in a row */
      const sc = cands.length ? CB.cpOf(cands[0]) : 0;
      lop = sc < -1500 ? lop + 1 : 0;
      if (lop >= 3){ res = ch.turn() === 'w' ? '0-1' : '1-0'; reason = 'adjudicated'; break; }
      const pick = CB.choose(ch, b, cands, rnd);
      const mv = ch.move({from: pick.uci.slice(0, 2), to: pick.uci.slice(2, 4), promotion: pick.uci[4]});
      if (!mv) throw new Error('illegal ' + pick.uci + ' in ' + ch.fen());
    }
    const aw = res === '1/2' ? .5 : (res === '1-0') === (white === ba) ? 1 : 0;
    sa += aw;
    console.log(`game ${g + 1}: ${white.name} vs ${black.name} ${res} (${reason}, ${ch.history().length} ply)`);
  }
  console.log(`TOTAL ${ba.name} ${sa} - ${+N - sa} ${bb.name}`);
  process.exit(0);
})();
