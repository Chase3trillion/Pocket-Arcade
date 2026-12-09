/* Chess Bots: the ten computer opponents and how each one picks its move.
   Stockfish (js/stockfish/) does the searching: for every move it returns several good candidate moves with scores
   ("MultiPV"). Each bot then chooses among them in its own way:
     depth    how far Stockfish looks ahead
     multipv  how many candidate moves it considers
     tol      how many centipawns (hundredths of a pawn) worse than the best a move may be and still be considered
     blunder  the chance it skips the search and plays a move that just "looks nice" to it
     style    what it likes: captures, checks, castling, pushing pawns, a favourite piece, getting near your king...
     book     favourite opening moves it plays when it can
   Works in the browser (window.ChessBots) and in Node (module.exports) for the strength tests in tools/chess. */
(function(root){
'use strict';

const BOTS = [
  {id: 'pip', name: 'Pip', rating: 250, tag: 'Just learned how the pieces move',
   bio: 'A sleepy kitten who wandered onto the board. Pip loves pushing pawns and chasing shiny things, and often forgets to look after the other pieces.',
   look: {bg: '#ffd9a8', face: '#f6b26b', ear: 'cat', eyes: 'sleepy', acc: null},
   depth: 1, multipv: 12, tol: 900, blunder: .55,
   style: {pawn: 1.2, capture: .6, edge: .4, king: .5, center: -.2},
   book: {w: ['a2a3', 'h2h4', 'e2e4'], b: ['a7a6', 'h7h5', 'e7e5']},
   chat: {hi: ['Mew! Is it my turn yet?', 'I like the little pieces. They go forward!'], capture: ['Ooh, mine now!', 'Got one!'], lost: ['Hey! I was using that!', 'Where did my piece go?'],
     check: ['Boop! Check!'], checked: ['Eek!'], good: ['Purr...'], bad: ['This is harder than chasing string.'], win: ['I won?! Mew mew!'], lose: ['Good game! Can I nap now?'], draw: ['A tie! We both get treats.']}},
  {id: 'bubbles', name: 'Bubbles', rating: 400, tag: 'Grabs everything it can',
   bio: 'A goldfish with a big appetite and a three-second memory. If a piece can be captured, Bubbles will try to eat it, even when it is a trap.',
   look: {bg: '#a8e1ff', face: '#ff9a3c', ear: 'fin', eyes: 'round', acc: 'bubbles'},
   depth: 1, multipv: 10, tol: 600, blunder: .35,
   style: {capture: 2.2, check: .5, queen: .6, center: .2},
   book: {w: ['e2e4', 'd2d4'], b: ['e7e5', 'd7d5']},
   chat: {hi: ['Blub! Snacks on the board?', 'Hi! I am Bubbles. I am hungry.'], capture: ['Nom nom nom!', 'Tasty!', 'Gulp!'], lost: ['Hey, that was my snack!', 'Blub...'],
     check: ['Splash! Check!'], checked: ['Glub glub!'], good: ['Swimming along nicely!'], bad: ['Uh oh. Bubbles in trouble.'], win: ['I win! Fish food for everyone!'], lose: ['Blub. Good game!'], draw: ['A draw? I forget what that means.']}},
  {id: 'clank', name: 'Sir Clank', rating: 600, tag: 'A rusty robot knight',
   bio: 'An old tin knight who believes horses are the noblest piece of all. Sir Clank gallops his knights out early and is very polite about it.',
   look: {bg: '#c9d2dc', face: '#9aa6b2', ear: 'helmet', eyes: 'visor', acc: 'plume'},
   depth: 2, multipv: 8, tol: 280, blunder: .2,
   style: {knight: 1.4, develop: .9, capture: .5, check: .4},
   book: {w: ['g1f3', 'b1c3'], b: ['g8f6', 'b8c6']},
   chat: {hi: ['Greetings! May the noblest steed win. Clank.', 'Sir Clank, at your service!'], capture: ['Have at thee!', 'A fine catch, by my rivets!'], lost: ['A worthy blow! Clank.', 'Most unfortunate.'],
     check: ['Check, good sir!'], checked: ['Defend the king! Clank clank!'], good: ['The charge goes well!'], bad: ['My armour is getting rusty...'], win: ['Victory! A toast to thee, worthy foe.'], lose: ['I yield with honour. Well fought!'], draw: ['An honourable draw.']}},
  {id: 'granny', name: 'Granny Rook', rating: 800, tag: 'Safe, steady and sweet',
   bio: 'Granny has played chess on her porch for sixty years. She castles early, keeps her pawns tidy and is very happy to trade pieces.',
   look: {bg: '#e8d7f1', face: '#f2c9a0', ear: 'bun', eyes: 'glasses', acc: null},
   depth: 3, multipv: 7, tol: 160, blunder: .12,
   style: {castle: 2.5, trade: 1, pawn: .4, king: -1, queen: -.4},
   book: {w: ['d2d4', 'e2e3'], b: ['d7d5', 'e7e6']},
   chat: {hi: ['Hello, dear. Would you like a cookie before we start?', 'Let us have a nice calm game.'], capture: ['Oh, I will just tidy that away, dear.', 'Swap? How lovely.'], lost: ['Oh my!', 'Well, aren\'t you clever.'],
     check: ['Check, sweetie.'], checked: ['Goodness me!'], good: ['Slow and steady, dear.'], bad: ['My knitting is in a tangle.'], win: ['Good game, dear! Have another cookie.'], lose: ['Well done, sweetheart! You beat Granny!'], draw: ['A draw. Shall we have tea?']}},
  {id: 'blaze', name: 'Blaze', rating: 1000, tag: 'All attack, all the time',
   bio: 'Blaze is a fire sprite who never sits still. Checks, captures and charges at your king. Defence? Never heard of it.',
   look: {bg: '#ffc2a6', face: '#ff6a3d', ear: 'flame', eyes: 'angry', acc: null},
   depth: 4, multipv: 6, tol: 130, blunder: .08,
   style: {check: 1.6, capture: .9, kingHunt: 1.4, advance: .5, castle: -.6},
   book: {w: ['e2e4', 'f2f4'], b: ['e7e5', 'f7f5']},
   chat: {hi: ['Let\'s light this board up!', 'Ready to burn? Ha!'], capture: ['Torched it!', 'Boom!'], lost: ['Grr, just a scratch!', 'Whatever! I\'m still attacking!'],
     check: ['Check! Feel the heat!', 'CHECK!'], checked: ['Hey! That\'s my job!'], good: ['Your king is getting toasty!'], bad: ['Ugh, I\'m running out of fuel.'], win: ['Burned to a crisp! Ha!'], lose: ['Fine. You win. My flame will be back!'], draw: ['A draw? Lukewarm.']}},
  {id: 'hoot', name: 'Professor Hoot', rating: 1200, tag: 'Plays by the book',
   bio: 'An owl who has read every chess book in the forest. Centre first, develop your pieces, castle, then think. Very proper.',
   look: {bg: '#d8c3a5', face: '#a07850', ear: 'owl', eyes: 'owl', acc: 'cap'},
   depth: 5, multipv: 5, tol: 80, blunder: .05,
   style: {center: 1.1, develop: 1.2, castle: 1.2, queen: -.6, edge: -.6},
   book: {w: ['e2e4', 'd2d4', 'g1f3', 'f1c4', 'b1c3'], b: ['e7e5', 'd7d5', 'b8c6', 'g8f6', 'f8c5']},
   chat: {hi: ['Hoo! Shall we begin with the classics?', 'Remember: control the centre!'], capture: ['As the textbook predicts.', 'Hoo, a fine exchange.'], lost: ['Hmm, that was not in chapter three.', 'Interesting...'],
     check: ['Check. Page 42.'], checked: ['A sharp move! Hoo.'], good: ['Textbook position, hoo hoo.'], bad: ['I may need to consult my notes.'], win: ['Class dismissed! Study your openings.'], lose: ['Excellent play! Top marks.'], draw: ['A theoretical draw. Fascinating.']}},
  {id: 'fork', name: 'Captain Fork', rating: 1400, tag: 'A pirate who loves tricks',
   bio: 'Captain Fork sails the sixty-four squares hunting for treasure. His favourite trick: one knight attacking two of your pieces at once.',
   look: {bg: '#bfe3d0', face: '#d9a574', ear: 'hat', eyes: 'patch', acc: null},
   depth: 7, multipv: 5, tol: 55, blunder: .03,
   style: {knight: .6, capture: .6, check: .6, forky: 1.6},
   book: {w: ['e2e4', 'g1f3', 'f1c4'], b: ['e7e5', 'b8c6', 'g8f6']},
   chat: {hi: ['Arr! Prepare to be boarded!', 'Ahoy! Guard yer treasure, matey.'], capture: ['Plunder!', 'Into the treasure chest with ye!'], lost: ['Blast! Man overboard!', 'Arr, a lucky shot.'],
     check: ['Check, ye scallywag!'], checked: ['Batten down the hatches!'], good: ['Smooth sailing, har har!'], bad: ['We be taking on water...'], win: ['The treasure be mine! Arr!'], lose: ['Ye sail well, matey. Well played!'], draw: ['A draw. We split the gold.']}},
  {id: 'mirage', name: 'Mirage', rating: 1600, tag: 'Weird openings, sneaky traps',
   bio: 'A desert magician who loves strange openings and messy positions. Nothing is quite what it seems on Mirage\'s side of the board.',
   look: {bg: '#f3e2a9', face: '#7c5cbf', ear: 'turban', eyes: 'sly', acc: null},
   depth: 8, multipv: 4, tol: 40, blunder: .02,
   style: {edge: .5, advance: .4, check: .4, center: -.3, oddity: 1},
   book: {w: ['b2b3', 'g2g3', 'b1c3'], b: ['b7b6', 'g7g6', 'a7a6']},
   chat: {hi: ['Now you see me... now you don\'t.', 'Shall I show you a little trick?'], capture: ['Abracadabra!', 'And... it\'s gone!'], lost: ['Ah, you saw through that one.', 'Hmm. Clever.'],
     check: ['Check. Surprised?'], checked: ['An illusion!'], good: ['Watch closely now...'], bad: ['The magic is fading...'], win: ['And for my final trick... checkmate!'], lose: ['Bravo! You saw through every illusion.'], draw: ['A draw. How mysterious.']}},
  {id: 'wall', name: 'Iron Wall', rating: 1800, tag: 'Almost impossible to break',
   bio: 'A stone golem who builds fortresses. Iron Wall keeps every piece protected, waits for your mistake and then grinds you down in the endgame.',
   look: {bg: '#c7c7c7', face: '#8a8f99', ear: 'stone', eyes: 'square', acc: null},
   depth: 10, multipv: 3, tol: 22, blunder: .01,
   style: {castle: 1, trade: .6, king: -.8, pawn: .3, safety: 1},
   book: {w: ['d2d4', 'c2c4', 'g1f3'], b: ['e7e6', 'd7d5', 'c7c6']},
   chat: {hi: ['...', 'WALL. STRONG.'], capture: ['CRUNCH.', 'REMOVED.'], lost: ['A CRACK. NO MATTER.', '...hm.'],
     check: ['CHECK.'], checked: ['WALL HOLDS.'], good: ['SLOWLY. SURELY.'], bad: ['WALL... CRUMBLING?'], win: ['WALL STANDS. YOU FALL.'], lose: ['WALL... BROKEN. RESPECT.'], draw: ['STALEMATE OF STONE.']}},
  {id: 'zenith', name: 'Zenith', rating: 2200, tag: 'The final boss',
   bio: 'Zenith is the champion of the arcade: calm, precise and patient. Beat Zenith and you have beaten the best bot here.',
   look: {bg: '#1e2a4a', face: '#e9e4ff', ear: 'crown', eyes: 'calm', acc: 'stars'},
   depth: 14, multipv: 2, tol: 8, blunder: 0,
   style: {},
   book: {w: ['e2e4', 'd2d4', 'c2c4', 'g1f3'], b: ['c7c5', 'e7e5', 'e7e6', 'g8f6']},
   chat: {hi: ['Welcome. Take your time.', 'I have been waiting for a worthy opponent.'], capture: ['Accepted.', 'As calculated.'], lost: ['Well found.', 'Impressive.'],
     check: ['Check.'], checked: ['Noted.'], good: ['The position speaks for itself.'], bad: ['You are playing very well.'], win: ['A fine game. Come back stronger.'], lose: ['Remarkable. You have reached the summit.'], draw: ['A draw. Balance is its own kind of beauty.']}}
];

const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
const sqXY = s => [s.charCodeAt(0) - 97, s.charCodeAt(1) - 49];

/* how much a bot likes a move for its looks (not its strength). m is a chess.js verbose move, chess the position before it */
function styleScore(m, chess, bot, ply){
  const s = bot.style, me = m.color, [tx, ty] = sqXY(m.to), [fx, fy] = sqXY(m.from);
  let v = 0;
  const cap = m.captured ? VAL[m.captured] : 0;
  if (cap) v += (s.capture || 0) * (.5 + cap / 4);
  if (/[+#]/.test(m.san)) v += s.check || 0;
  if (/[kq]/.test(m.flags)) v += s.castle || 0;
  if (m.promotion) v += 2;
  if (m.piece === 'p') v += (s.pawn || 0) * .6;
  if (m.piece === 'n') v += s.knight || 0;
  if (m.piece === 'q') v += (s.queen || 0) * (ply < 16 ? 1 : .4);
  if (m.piece === 'k' && !/[kq]/.test(m.flags)) v += s.king || 0;
  if (tx >= 3 && tx <= 4 && ty >= 3 && ty <= 4) v += (s.center || 0);
  else if (tx >= 2 && tx <= 5 && ty >= 2 && ty <= 5) v += (s.center || 0) * .4;
  if (tx === 0 || tx === 7) v += s.edge || 0;
  const home = me === 'w' ? 0 : 7, fwd = me === 'w' ? ty - fy : fy - ty;
  if ((m.piece === 'n' || m.piece === 'b') && fy === home && ply < 24) v += s.develop || 0;
  if (fwd > 0) v += (s.advance || 0) * Math.min(fwd, 3) / 3;
  if (s.trade && cap && cap >= VAL[m.piece] && m.piece !== 'p') v += s.trade;
  if (s.kingHunt || s.forky || s.safety){
    const board = chess.board(); let ek = null;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++){ const q = board[r][f]; if (q && q.type === 'k' && q.color !== me) ek = [f, 7 - r]; }
    if (ek && s.kingHunt){ const d0 = Math.max(Math.abs(fx - ek[0]), Math.abs(fy - ek[1])), d1 = Math.max(Math.abs(tx - ek[0]), Math.abs(ty - ek[1])); v += s.kingHunt * (d0 - d1) / 3; }
    if (s.forky || s.safety){
      chess.move(m);
      if (s.forky){        /* does the moved piece now attack two or more valuable pieces? */
        const after = chess.board(); let hit = 0;
        const fen = chess.fen().split(' '); fen[1] = me; fen[3] = '-';
        try { const probe = new chess.constructor(fen.join(' ')); for (const mm of probe.moves({square: m.to, verbose: true})) if (mm.captured && VAL[mm.captured] >= 3 || mm.captured === 'k') hit++; } catch (e) {}
        void after; if (hit >= 2) v += s.forky;
      }
      if (s.safety){        /* fewer of its own pieces left hanging (attacked by the opponent) */
        let hang = 0; const b2 = chess.board();
        for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++){ const q = b2[r][f]; if (q && q.color === me && q.type !== 'k' && q.type !== 'p'){ const sq = 'abcdefgh'[f] + (8 - r); if (chess.isAttacked(sq, me === 'w' ? 'b' : 'w') && !chess.isAttacked(sq, me)) hang++; } }
        v -= s.safety * hang;
      }
      chess.undo();
    }
  }
  if (s.oddity) v += s.oddity * (((tx * 7 + ty * 3 + fx) % 5) / 4 - .5);   // a fixed "taste" for unusual squares
  return v;
}

/* turn an engine score into centipawns from the bot's side (mate is worth a lot, sooner mate more) */
const cpOf = c => c.mate != null ? (c.mate > 0 ? 100000 - c.mate * 100 : -100000 - c.mate * 100) : c.cp;

/* choose the bot's move.
   chess: a chess.js game at the bot's turn; cands: [{uci, cp | mate}] from Stockfish (best first, bot's point of view);
   rnd: a random function; returns {uci, why} */
function choose(chess, bot, cands, rnd){
  const ply = chess.history().length, legal = chess.moves({verbose: true});
  if (!legal.length) return null;
  const byUci = new Map(legal.map(m => [m.from + m.to + (m.promotion || ''), m]));
  /* never miss a mate in one, never ignore a forced mate: every bot sees those (except Pip, sometimes) */
  const mate1 = cands.find(c => c.mate === 1);
  if (mate1 && byUci.has(mate1.uci) && (bot.id !== 'pip' || rnd() < .5)) return {uci: mate1.uci, why: 'mate'};
  /* favourite openings */
  if (ply < 8 && bot.book){
    const side = chess.turn(), opts = bot.book[side].filter(u => byUci.has(u));
    const best = cands.length ? cpOf(cands[0]) : 0;
    const safe = opts.filter(u => { const c = cands.find(c => c.uci === u); return c ? cpOf(c) >= best - Math.max(60, bot.tol) : ply < 4 || bot.tol >= 150; });
    if (safe.length && rnd() < .8) return {uci: safe[Math.floor(rnd() * safe.length)], why: 'book'};
  }
  /* a careless moment: a move that just looks nice */
  if (rnd() < bot.blunder){
    const scored = legal.map(m => ({m, v: styleScore(m, chess, bot, ply) + rnd() * 2.5}));
    scored.sort((a, b) => b.v - a.v);
    const m = scored[0].m;
    return {uci: m.from + m.to + (m.promotion || ''), why: 'whim'};
  }
  /* the normal case: among the good-enough engine moves, the one that suits the bot best */
  const ok = cands.filter(c => byUci.has(c.uci));
  if (!ok.length){ const m = legal[Math.floor(rnd() * legal.length)]; return {uci: m.from + m.to + (m.promotion || ''), why: 'fallback'}; }
  const best = cpOf(ok[0]);
  const pool = ok.filter(c => cpOf(c) >= best - bot.tol);
  let pick = pool[0], pv = -Infinity;
  for (const c of pool){
    const v = (cpOf(c) - best) / Math.max(30, bot.tol) * 2 + styleScore(byUci.get(c.uci), chess, bot, ply) + rnd() * 1.2;
    if (v > pv){ pv = v; pick = c; }
  }
  return {uci: pick.uci, why: pick === ok[0] ? 'best' : 'style'};
}

/* which chat line fits what just happened. ev: 'hi' | 'capture' | 'lost' | 'check' | 'checked' | 'good' | 'bad' | 'win' | 'lose' | 'draw' */
function say(bot, ev, rnd){ const l = bot.chat[ev]; return l && l.length ? l[Math.floor((rnd || Math.random)() * l.length)] : ''; }

/* read one Stockfish "info ... multipv k score cp x ... pv m ..." line; returns {depth, k, cp|mate, uci} or null */
function parseInfo(line){
  if (!/^info .*\bmultipv \d+ .*\bpv /.test(line) || /\b(lowerbound|upperbound)\b/.test(line)) return null;
  const g = re => { const m = line.match(re); return m ? m[1] : null; };
  const out = {depth: +g(/\bdepth (\d+)/), k: +g(/\bmultipv (\d+)/), uci: g(/\bpv (\S+)/)};
  const cp = g(/\bscore cp (-?\d+)/), mate = g(/\bscore mate (-?\d+)/);
  if (cp != null) out.cp = +cp; else if (mate != null) out.mate = +mate; else return null;
  return out;
}

/* candidate lines from one search: one entry per move (the deepest, then lowest-numbered line wins), best first */
function tidy(lines){
  const by = new Map();
  for (const l of lines.slice().sort((a, b) => b.depth - a.depth || a.k - b.k)) if (!by.has(l.uci)) by.set(l.uci, l);
  return [...by.values()].sort((a, b) => cpOf(b) - cpOf(a));
}

const API = {BOTS, choose, styleScore, say, cpOf, parseInfo, tidy};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ChessBots = API;
})(typeof window !== 'undefined' ? window : this);
