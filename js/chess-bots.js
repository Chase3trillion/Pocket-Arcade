/* Chess Bots: the ten computer opponents and how each one picks its move.
   Stockfish (js/stockfish/) does the searching: for every move it returns several good candidate moves with scores
   ("MultiPV"). Each bot then chooses among them in its own way:
     depth    how far Stockfish looks ahead
     multipv  how many candidate moves it considers
     tol      how many centipawns (hundredths of a pawn) worse than the best a move may be and still be considered
     blunder  the chance it skips the search and plays a move that just "looks nice" to it
     style    what it likes: captures, checks, castling, pushing pawns, a favourite piece, getting near your king...
     book     favourite opening moves it plays when it can
     mateSee  (beginners only) the chance it notices a mate in one
     ms       longest think per move in milliseconds (default 7000; not used at the moment)
   20 bots, one for every 100 rating points from 300 to 2200 (BOTS is sorted by rating at the end of the list).
   Works in the browser (window.ChessBots) and in Node (module.exports) for the strength tests in tools/chess. */
(function(root){
'use strict';

const BOTS = [
  {id: 'pip', name: 'Pip', rating: 300, tag: 'Just learned how the pieces move',
   bio: 'A sleepy kitten who wandered onto the board. Pip loves pushing pawns and chasing shiny things, and often forgets to look after the other pieces.',
   look: {bg: '#ffd9a8', face: '#f6b26b', ear: 'cat', eyes: 'sleepy', acc: null},
   depth: 1, multipv: 12, tol: 900, blunder: .55, mateSee: .5,
   style: {pawn: 1.2, capture: .6, edge: .4, king: .5, center: -.2},
   book: {w: ['a2a3', 'h2h4', 'e2e4'], b: ['a7a6', 'h7h5', 'e7e5']},
   chat: {hi: ['Mew! Is it my turn yet?', 'I like the little pieces. They go forward!'], capture: ['Ooh, mine now!', 'Got one!'], lost: ['Hey! I was using that!', 'Where did my piece go?'],
     check: ['Boop! Check!'], checked: ['Eek!'], good: ['Purr...'], bad: ['This is harder than chasing string.'], win: ['I won?! Mew mew!'], lose: ['Good game! Can I nap now?'], draw: ['A tie! We both get treats.']}},
  {id: 'bubbles', name: 'Gelster', rating: 400, tag: 'Takes every piece he can',
   bio: 'Gelster turns up in his favourite grey hoodie, straight from a day at the lake, and plays fast. If a piece can be taken, he takes it, even when it is clearly a trap. Never trust a free piece against Gelster... unless you are Gelster.',
   look: {bg: '#7fb6ea', face: '#f0c4a4', ear: 'gelster', eyes: 'gelster', acc: null},
   depth: 1, multipv: 10, tol: 600, blunder: .35,
   style: {capture: 2.2, check: .5, queen: .6, center: .2},
   book: {w: ['e2e4', 'd2d4'], b: ['e7e5', 'd7d5']},
   chat: {hi: ['Alright, let\'s do this.', 'Hey. Ready when you are.'], capture: ['Mine.', 'Free piece? Don\'t mind if I do.', 'Yoink.'], lost: ['Wait, what?', 'Okay... didn\'t see that.'],
     check: ['Check. Your move.'], checked: ['Whoa, hold on.'], good: ['This is going pretty well.'], bad: ['Hmm. Not my best game.'], win: ['GG. Easy... well, kind of.'], lose: ['GG, you got me. Rematch?'], draw: ['A draw. I\'ll take it.']}},
  {id: 'clank', name: 'Sir Clank', rating: 600, tag: 'A rusty robot knight',
   bio: 'An old tin knight who believes horses are the noblest piece of all. Sir Clank gallops his knights out early and is very polite about it.',
   look: {bg: '#c9d2dc', face: '#9aa6b2', ear: 'helmet', eyes: 'visor', acc: 'plume'},
   depth: 2, multipv: 8, tol: 280, blunder: .2,
   style: {knight: 1.4, develop: .9, capture: .5, check: .4},
   book: {w: ['g1f3', 'b1c3'], b: ['g8f6', 'b8c6']},
   chat: {hi: ['Greetings! May the noblest steed win. Clank.', 'Sir Clank, at your service!'], capture: ['Have at thee!', 'A fine catch, by my rivets!'], lost: ['A worthy blow! Clank.', 'Most unfortunate.'],
     check: ['Check, good sir!'], checked: ['Defend the king! Clank clank!'], good: ['The charge goes well!'], bad: ['My armour is getting rusty...'], win: ['Victory! A toast to thee, worthy foe.'], lose: ['I yield with honour. Well fought!'], draw: ['An honourable draw.']}},
  {id: 'granny', name: 'Coupanye', rating: 800, tag: 'Wild anime sage warrior',
   bio: 'A legendary wandering sage with a wild white mane, who trained on a mountain for years and now challenges anyone to a duel. Coupanye shouts a lot, but plays carefully: castle early, build a fortress, trade pieces, then strike when the moment is right.',
   look: {bg: '#9fd2ea', face: '#f2c9a0', ear: 'sage', eyes: 'sage', acc: null},
   depth: 3, multipv: 7, tol: 160, blunder: .12,
   style: {castle: 2.5, trade: 1, pawn: .4, king: -1, queen: -.4},
   book: {w: ['d2d4', 'e2e3'], b: ['d7d5', 'e7e6']},
   chat: {hi: ['So... you dare to challenge Coupanye?', 'This board will be our battlefield. Prepare yourself!'], capture: ['Too slow!', 'Hmph. Weak.', 'Is that all you have?'], lost: ['Impossible!', 'You... you\'re stronger than I thought.'],
     check: ['Check! Feel my true power!', 'CHECK! Nowhere to run!'], checked: ['Tch! Not bad...'], good: ['Heh. Everything is going according to plan.', 'My power is rising!'], bad: ['No... this isn\'t over yet!', 'I must... unlock my final form!'], win: ['You were never a match for Coupanye. Train harder!'], lose: ['Defeated... But I will return, stronger than ever!'], draw: ['A worthy rival. We will meet again.']}},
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

/* the ten bots added in Dec 2026 to fill every 100 points from 300 to 2200 (the ten above keep their places) */
BOTS.push(
  {id: 'biscuit', name: 'Biscuit', rating: 500, tag: 'Chases everything',
   bio: 'An excitable puppy who brings the queen out on move two and chases your pieces all over the board. Sometimes forgets to look behind.',
   look: {bg: '#fbe3c0', face: '#e3b27a', ear: 'dog', eyes: 'round', acc: null},
   depth: 2, multipv: 9, tol: 400, blunder: .27,
   style: {queen: 1.4, capture: 1.2, check: .6, advance: .4},
   book: {w: ['e2e4', 'd1h5', 'd1f3'], b: ['e7e5', 'd8h4', 'd8f6']},
   chat: {hi: ['Woof! Wanna play? Wanna play?!', 'Hi hi hi! I am Biscuit!'], capture: ['Fetch!', 'Got it! Good boy me!'], lost: ['Whimper...', 'Hey, that was my favourite!'],
     check: ['Woof! Check!'], checked: ['Grr! Leave my king alone!'], good: ['Tail wagging!'], bad: ['I think I chewed the wrong piece.'], win: ['I won! Belly rubs please!'], lose: ['Good game! Can we play again? Again?'], draw: ['A draw! Treats for both of us!']}},
  {id: 'bramble', name: 'Bramble', rating: 700, tag: 'Prickly pawn walls',
   bio: 'A shy hedgehog who curls up behind a wall of pawns and pokes anything that comes close. Hard to get at, but rarely goes on the attack.',
   look: {bg: '#e8dcc4', face: '#e8c9a0', ear: 'hedgehog', eyes: 'dot', acc: null},
   depth: 2, multipv: 7, tol: 210, blunder: .16,
   style: {pawn: .9, castle: 1.2, king: -.8, safety: .6, queen: -.4},
   book: {w: ['d2d3', 'e2e3', 'c2c3'], b: ['d7d6', 'e7e6', 'c7c6']},
   chat: {hi: ['Oh! Um, hello. Please be gentle.', 'I will just stay over here, if that is okay.'], capture: ['Poke!', 'Prickle prickle!'], lost: ['Ouch!', 'I should have curled up.'],
     check: ['Um... check?'], checked: ['Curl up! Curl up!'], good: ['Safe and snug.'], bad: ['My spikes are drooping...'], win: ['Oh my. I won? Thank you!'], lose: ['Good game. You were very brave.'], draw: ['A draw. That is cosy.']}},
  {id: 'tango', name: 'Tango', rating: 900, tag: 'Loud, flashy, loves checks',
   bio: 'A parrot who repeats every chess move he has ever seen. Tango squawks check at every chance, whether it helps or not.',
   look: {bg: '#c8f0e4', face: '#e8423a', ear: 'parrot', eyes: 'ring', acc: null},
   depth: 3, multipv: 6, tol: 120, blunder: .08,
   style: {check: 1, capture: .7, queen: .5, center: .3},
   book: {w: ['e2e4', 'f1c4', 'd1f3'], b: ['e7e5', 'f8c5', 'b8c6']},
   chat: {hi: ['SQUAWK! Pretty move, pretty move!', 'Tango wants a cracker! And your king!'], capture: ['SQUAWK! Mine!', 'Polly took a piece!'], lost: ['Rawk! Rude!', 'Bad bird! Bad bird!'],
     check: ['CHECK! CHECK! SQUAWK!', 'Check, check, check!'], checked: ['Rawk! Help!'], good: ['Pretty position! Pretty!'], bad: ['Tango is in a flap...'], win: ['Winner winner! SQUAWK!'], lose: ['Good game! Good game! Rawk.'], draw: ['Draw! Draw! Draw!']}},
  {id: 'dusty', name: 'Sheriff Dusty', rating: 1100, tag: 'Rooks ride out early',
   bio: 'The sheriff of a dusty chess town out west. Dusty likes open files and rooks riding into your camp, and he never backs down from a duel.',
   look: {bg: '#f3d9a6', face: '#d9a574', ear: 'cowboy', eyes: 'squint', acc: null},
   depth: 4, multipv: 5, tol: 95, blunder: .06,
   style: {rook: .8, advance: .5, capture: .5, check: .4, castle: .5},
   book: {w: ['e2e4', 'd2d4', 'g1f3'], b: ['e7e5', 'd7d5', 'g8f6']},
   chat: {hi: ['Howdy, partner. This board ain\'t big enough for both of us.', 'Draw... your first move, that is.'], capture: ['Yee-haw!', 'Rounded that one up.'], lost: ['Well, I\'ll be.', 'Dagnabbit!'],
     check: ['Hands up! Check.'], checked: ['Whoa there!'], good: ['Ridin\' high, partner.'], bad: ['Things are gettin\' dusty...'], win: ['Justice is served. Yee-haw!'], lose: ['Fastest moves in the west. Well played.'], draw: ['A standoff. Fair enough.']}},
  {id: 'nyx', name: 'Nyx', rating: 1300, tag: 'Sneaky long diagonals',
   bio: 'A night bat who sees in the dark. Nyx loves bishops, swooping down long diagonals from far away when you least expect it.',
   look: {bg: '#cbc3ea', face: '#6a5a9a', ear: 'bat', eyes: 'glow', glow: '#ffd34a', acc: null},
   depth: 6, multipv: 5, tol: 65, blunder: .04,
   style: {bishop: 1.1, develop: .7, edge: -.3, check: .3},
   book: {w: ['g2g3', 'b2b3', 'f1g2'], b: ['g7g6', 'b7b6', 'f8g7']},
   chat: {hi: ['Eee! Lights off, please.', 'I can see your moves in the dark.'], capture: ['Swoop!', 'Snatched in the night!'], lost: ['Eee! Too bright!', 'A clever trap.'],
     check: ['Check, from the shadows.'], checked: ['Eee!'], good: ['The night is young.'], bad: ['Dawn is coming...'], win: ['Night falls on your king.'], lose: ['Good game. Back to my cave.'], draw: ['A draw at dusk.']}},
  {id: 'ziggy', name: 'Ziggy', rating: 1500, tag: 'Changes plans all the time',
   bio: 'A chameleon who changes colour and plans every few moves. One moment Ziggy is attacking, the next defending, and you never quite know which.',
   look: {bg: '#f7e6a8', face: '#7cc86a', ear: 'chameleon', eyes: 'turret', acc: null},
   depth: 7, multipv: 4, tol: 40, blunder: .02,
   style: {oddity: .4, center: .4, capture: .3, advance: .3},
   book: {w: ['c2c4', 'g1f3', 'e2e4'], b: ['c7c5', 'g8f6', 'e7e6']},
   chat: {hi: ['Hello! Or am I over here?', 'Which colour am I today?'], capture: ['Zap!', 'Tongue-tastic!'], lost: ['You spotted me!', 'Hmm, wrong colour.'],
     check: ['Check! Surprise!'], checked: ['Quick, blend in!'], good: ['Feeling green and mean!'], bad: ['Turning a bit grey...'], win: ['Ha! You never saw me coming.'], lose: ['Well played! You saw right through me.'], draw: ['A draw. Every colour at once!']}},
  {id: 'duchess', name: 'Duchess', rating: 1700, tag: 'Elegant gambits',
   bio: 'A very elegant fox who gives away a pawn in the opening just to get her pieces out faster. Accept her gifts at your own risk.',
   look: {bg: '#f5d7c4', face: '#e8843a', ear: 'fox', eyes: 'sly', acc: 'tiara'},
   depth: 9, multipv: 3, tol: 30, blunder: .015,
   style: {develop: .9, kingHunt: .6, advance: .3, check: .3},
   book: {w: ['e2e4', 'f2f4', 'd2d4', 'c2c4'], b: ['e7e5', 'd7d5', 'f7f5']},
   chat: {hi: ['Charmed, darling. Do take a pawn.', 'Shall we make this game beautiful?'], capture: ['How delightful.', 'Thank you, darling.'], lost: ['A small price, darling.', 'Rather rude.'],
     check: ['Check, my dear.'], checked: ['How dreadful!'], good: ['Everything is going to plan.'], bad: ['This is most unladylike.'], win: ['A pleasure, darling. Do come again.'], lose: ['Splendid! You have excellent taste.'], draw: ['A draw. How very civilised.']}},
  {id: 'shelly', name: 'Shelly', rating: 1900, tag: 'Slow, closed and patient',
   bio: 'An ancient tortoise who has never been in a hurry. Shelly keeps the position closed, shuffles her pieces into perfect spots and waits for you to crack.',
   look: {bg: '#d6e6c0', face: '#9bbf6a', ear: 'tortoise', eyes: 'lidded', acc: null},
   depth: 10, multipv: 3, tol: 12, blunder: .004,
   style: {pawn: .3, safety: .6, castle: .6, king: -.3},
   book: {w: ['d2d4', 'c2c4', 'e2e3'], b: ['d7d6', 'c7c6', 'e7e6']},
   chat: {hi: ['Hello... young... one...', 'No... rush...'], capture: ['Slowly... got it.', 'Mm.'], lost: ['Oh... dear...', 'Hmm... a pity.'],
     check: ['Check... eventually.'], checked: ['Into... the shell...'], good: ['Slow... and steady...'], bad: ['Oh... my... shell...'], win: ['Slow... wins... the race.'], lose: ['Well... played... young one.'], draw: ['A draw... how... restful.']}},
  {id: 'vega', name: 'Vega', rating: 2000, tag: 'A friendly training robot',
   bio: 'A modern robot built to train chess players. Vega plays solid, sensible chess and tells you exactly how it feels about the position.',
   look: {bg: '#cfe0f5', face: '#eef3fa', ear: 'android', eyes: 'led', acc: null},
   depth: 11, multipv: 3, tol: 12, blunder: .004,
   style: {center: .5, develop: .6, castle: .6},
   book: {w: ['e2e4', 'd2d4', 'c2c4', 'g1f3'], b: ['e7e5', 'c7c5', 'e7e6', 'd7d5']},
   chat: {hi: ['Hello, human. Training mode: on.', 'Systems ready. Have fun!'], capture: ['Material +1. Beep.', 'Piece collected.'], lost: ['Recalculating...', 'Unexpected input.'],
     check: ['Check. Beep boop.'], checked: ['Warning: king in danger.'], good: ['Win chance rising. Beep!'], bad: ['Error... error...'], win: ['Training complete. Try again?'], lose: ['Upgrade detected: you. Well played!'], draw: ['Result: draw. Balanced.']}},
  {id: 'viper', name: 'Madame Viper', rating: 2100, tag: 'Deadly tactics',
   bio: 'A snake who waits very quietly, then strikes. Madame Viper sees tactics two moves before you do and loves a sharp, tricky game.',
   look: {bg: '#d2ecc8', face: '#4caa5a', ear: 'snake', eyes: 'slit', acc: null},
   depth: 12, multipv: 2, tol: 11, blunder: .002,
   style: {capture: .4, check: .4, forky: 1, kingHunt: .4},
   book: {w: ['e2e4', 'g1f3', 'f1c4'], b: ['c7c5', 'e7e5', 'g8f6']},
   chat: {hi: ['Sssso, you want to play?', 'Come closer, little one...'], capture: ['Sssnap!', 'Delicioussss.'], lost: ['Hisss!', 'Ssssneaky.'],
     check: ['Check. Ssssss.'], checked: ['Hiss!'], good: ['Coiling tighter...'], bad: ['Sssomething is wrong...'], win: ['Ssssqueezed. Better luck next time.'], lose: ['Impresssive. Very impresssive.'], draw: ['A draw. Ssssuch a ssssshame.']}},

);
BOTS.sort((a, b) => a.rating - b.rating);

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
  if (m.piece === 'b') v += s.bishop || 0;
  if (m.piece === 'r') v += (s.rook || 0) * (ply < 40 ? 1 : .5);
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
  if (mate1 && byUci.has(mate1.uci) && (bot.mateSee == null || rnd() < bot.mateSee)) return {uci: mate1.uci, why: 'mate'};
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
