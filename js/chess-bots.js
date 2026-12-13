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
     ms       longest think per move in milliseconds (default 7000; the masters get longer)
   30 bots, one for every 100 rating points from 100 to 3000 (BOTS is sorted by rating at the end of the list).
   Works in the browser (window.ChessBots) and in Node (module.exports) for the strength tests in tools/chess. */
(function(root){
'use strict';

const BOTS = [
  {id: 'pip', name: 'Pip', rating: 200, tag: 'Just learned how the pieces move',
   bio: 'A sleepy kitten who wandered onto the board. Pip loves pushing pawns and chasing shiny things, and often forgets to look after the other pieces.',
   look: {bg: '#ffd9a8', face: '#f6b26b', ear: 'cat', eyes: 'sleepy', acc: null},
   depth: 1, multipv: 12, tol: 900, blunder: .55, mateSee: .5,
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
  {id: 'zenith', name: 'Zenith', rating: 2200, tag: 'Calm, precise and patient',
   bio: 'Zenith was the champion of the arcade for a long time: calm, precise and patient. Beat Zenith and the masters will start to take you seriously.',
   look: {bg: '#1e2a4a', face: '#e9e4ff', ear: 'crown', eyes: 'calm', acc: 'stars'},
   depth: 14, multipv: 2, tol: 8, blunder: 0,
   style: {},
   book: {w: ['e2e4', 'd2d4', 'c2c4', 'g1f3'], b: ['c7c5', 'e7e5', 'e7e6', 'g8f6']},
   chat: {hi: ['Welcome. Take your time.', 'I have been waiting for a worthy opponent.'], capture: ['Accepted.', 'As calculated.'], lost: ['Well found.', 'Impressive.'],
     check: ['Check.'], checked: ['Noted.'], good: ['The position speaks for itself.'], bad: ['You are playing very well.'], win: ['A fine game. Come back stronger.'], lose: ['Remarkable. You have reached the summit.'], draw: ['A draw. Balance is its own kind of beauty.']}}
];

/* the twenty bots added in Dec 2026 to fill every 100 points from 100 to 3000 (the ten above keep their places) */
BOTS.push(
  {id: 'sprout', name: 'Sprout', rating: 100, tag: 'Has never played before',
   bio: 'A little seedling who only just found out that chess exists. Sprout moves whatever looks friendly and is just happy to be here.',
   look: {bg: '#d9f2c2', face: '#b6e08a', ear: 'sprout', eyes: 'dot', acc: null},
   depth: 1, multipv: 14, tol: 1100, blunder: .68, mateSee: .4,
   style: {pawn: .8, edge: .6, king: .6},
   book: {w: ['a2a4', 'h2h3', 'g1h3'], b: ['a7a5', 'h7h6', 'g8h6']},
   chat: {hi: ['Hello! Which one is the horsey?', 'I am going to grow up to be a tree!'], capture: ['Oh! Did I do that?', 'Yay, I got one!'], lost: ['Oh no, my little guy!', 'Bye bye, piece!'],
     check: ['Is that a check? Check!'], checked: ['Huh? What did I do?'], good: ['I think I am growing!'], bad: ['I need some sunshine...'], win: ['I won? Is that allowed?!'], lose: ['Good game! I learned so much!'], draw: ['A tie! Everybody wins!']}},
  {id: 'waddles', name: 'Waddles', rating: 300, tag: 'Wanders around the board',
   bio: 'A penguin chick who loves going for walks, and so does his king. Waddles knows how the pieces move but not really where they should go.',
   look: {bg: '#cfe8f7', face: '#2b3140', ear: 'penguin', eyes: 'dot', acc: null},
   depth: 1, multipv: 10, tol: 550, blunder: .4, mateSee: .75,
   style: {king: .3, pawn: .6, edge: .2},
   book: {w: ['e2e3', 'a2a3', 'f2f3'], b: ['e7e6', 'a7a6', 'f7f6']},
   chat: {hi: ['Waddle waddle! Let\'s play!', 'Hi! It\'s a bit chilly in here.'], capture: ['Fishy!', 'Slide and grab!'], lost: ['Brrr! That was mine!', 'Oops, slipped on the ice.'],
     check: ['Check! Waddle waddle!'], checked: ['Eek! Run, little king!'], good: ['Sliding along nicely!'], bad: ['I am on thin ice...'], win: ['I won! Fish for dinner!'], lose: ['Good game! Time for a swim.'], draw: ['A draw! Cool cool cool.']}},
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
   depth: 4, multipv: 5, tol: 85, blunder: .05,
   style: {rook: .6, advance: .5, capture: .5, check: .4, castle: .5},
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
   depth: 7, multipv: 4, tol: 48, blunder: .025,
   style: {oddity: .8, center: .4, capture: .3, advance: .3},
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
   depth: 10, multipv: 3, tol: 18, blunder: .008,
   style: {pawn: .4, safety: .8, castle: .8, trade: -.3, king: -.6},
   book: {w: ['d2d4', 'c2c4', 'e2e3'], b: ['d7d6', 'c7c6', 'e7e6']},
   chat: {hi: ['Hello... young... one...', 'No... rush...'], capture: ['Slowly... got it.', 'Mm.'], lost: ['Oh... dear...', 'Hmm... a pity.'],
     check: ['Check... eventually.'], checked: ['Into... the shell...'], good: ['Slow... and steady...'], bad: ['Oh... my... shell...'], win: ['Slow... wins... the race.'], lose: ['Well... played... young one.'], draw: ['A draw... how... restful.']}},
  {id: 'vega', name: 'Vega', rating: 2000, tag: 'A friendly training robot',
   bio: 'A modern robot built to train chess players. Vega plays solid, sensible chess and tells you exactly how it feels about the position.',
   look: {bg: '#cfe0f5', face: '#eef3fa', ear: 'android', eyes: 'led', acc: null},
   depth: 11, multipv: 3, tol: 14, blunder: .005,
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
  {id: 'grizzly', name: 'Grizzly', rating: 2300, tag: 'Crushing positional play',
   bio: 'A huge, gentle bear who plays like a mountain. Grizzly builds a big centre, takes all the space and slowly squeezes until you have no good moves left.',
   look: {bg: '#e3d2b8', face: '#8a5a34', ear: 'bear', eyes: 'dot', acc: null},
   depth: 15, multipv: 2, tol: 6, blunder: 0,
   style: {center: .5, advance: .4, pawn: .3},
   book: {w: ['d2d4', 'e2e4', 'c2c4'], b: ['e7e5', 'd7d5', 'g8f6']},
   chat: {hi: ['Hrmm. A good day for chess.', 'Welcome to my woods.'], capture: ['Munch.', 'Hrmm. Mine.'], lost: ['Grr... well spotted.', 'Hrmph.'],
     check: ['Check. Hrmm.'], checked: ['GRRR!'], good: ['The honey is close.'], bad: ['Hrmm. A bee in my fur.'], win: ['A fine game. Time to hibernate.'], lose: ['ROAR! A great win. Well played.'], draw: ['A draw. Let\'s share the honey.']}},
  {id: 'bao', name: 'Master Bao', rating: 2400, tag: 'Perfect balance',
   bio: 'A kung fu panda master who wastes no move. Master Bao keeps every piece in harmony and is calm in even the wildest positions.',
   look: {bg: '#e6f0dc', face: '#ffffff', ear: 'panda', eyes: 'panda', acc: 'band'},
   depth: 16, multipv: 2, tol: 5, blunder: 0,
   style: {develop: .5, center: .4, safety: .4},
   book: {w: ['d2d4', 'g1f3', 'c2c4'], b: ['g8f6', 'e7e6', 'd7d5']},
   chat: {hi: ['Breathe in. Breathe out. Let us begin.', 'A quiet mind sees every move.'], capture: ['Hi-ya!', 'Balance restored.'], lost: ['A good strike, student.', 'Hm. I see.'],
     check: ['Check. Be calm.'], checked: ['Inner peace...'], good: ['Like bamboo in the wind.'], bad: ['My balance wobbles.'], win: ['Practise, and you will grow.'], lose: ['The student has become the master!'], draw: ['Perfect balance. A draw.']}},
  {id: 'nova', name: 'Nova', rating: 2500, tag: 'Sharp attacking star',
   bio: 'An astronaut who learned chess on a long trip around the sun. Nova goes for the attack and calculates far, far ahead.',
   look: {bg: '#1c2450', face: '#f2c9a0', ear: 'astronaut', eyes: 'round', acc: 'stars'},
   depth: 17, multipv: 2, tol: 4, blunder: 0,
   style: {kingHunt: .5, check: .3, advance: .3},
   book: {w: ['e2e4', 'd2d4'], b: ['c7c5', 'e7e5', 'g8f6']},
   chat: {hi: ['Houston, we have a game.', 'Ready for lift-off?'], capture: ['Touchdown!', 'Got it, mission control.'], lost: ['Houston, we have a problem.', 'Meteor strike!'],
     check: ['Check. Countdown started.'], checked: ['Shields up!'], good: ['All systems go!'], bad: ['Losing orbit...'], win: ['Mission complete!'], lose: ['Stellar game! You are a star.'], draw: ['A draw. Back to base.']}},
  {id: 'count', name: 'The Count', rating: 2600, tag: 'Master of the endgame',
   bio: 'An old vampire who has been playing chess for four hundred years. The Count loves to trade pieces and win long, slow endgames in the dark.',
   look: {bg: '#3a1c2a', face: '#e6e2ee', ear: 'vampire', eyes: 'red', acc: null},
   depth: 18, multipv: 2, tol: 3, blunder: 0, ms: 6000,
   style: {trade: .6, king: .2},
   book: {w: ['d2d4', 'c2c4', 'g1f3'], b: ['e7e5', 'c7c6', 'e7e6']},
   chat: {hi: ['Good evening. Velcome to my castle.', 'Ah, a fresh opponent. Excellent.'], capture: ['Ah-ha-ha!', 'I vant your pieces.'], lost: ['How... irritating.', 'A sharp little bite.'],
     check: ['Check. Ah-ha-ha!'], checked: ['Garlic! Get it avay!'], good: ['The night is long, my friend.'], bad: ['The sun is rising... no!'], win: ['Another soul for my collection. Ah-ha-ha!'], lose: ['Bah! You have bested the Count.'], draw: ['A draw. Until next full moon.']}},
  {id: 'raven', name: 'Raven', rating: 2700, tag: 'Strange, deep and dangerous',
   bio: 'A mysterious black raven who plays hypermodern chess: she lets you take the centre, then picks it apart from the sides.',
   look: {bg: '#c8c4d4', face: '#2a2a36', ear: 'raven', eyes: 'ring', acc: null},
   depth: 19, multipv: 1, tol: 0, blunder: 0, ms: 6000,
   style: {},
   book: {w: ['g1f3', 'c2c4', 'g2g3'], b: ['g7g6', 'g8f6', 'c7c5']},
   chat: {hi: ['Caw. I have watched you play.', 'Nevermore will you be safe.'], capture: ['Caw!', 'Shiny. Mine.'], lost: ['Caw... interesting.', 'Hm. Noted.'],
     check: ['Check. Caw.'], checked: ['CAW!'], good: ['The shadows grow long.'], bad: ['My feathers are ruffled.'], win: ['Caw. As I foresaw.'], lose: ['Caw... you are wiser than you look.'], draw: ['A draw. Caw.']}},
  {id: 'titan', name: 'Titan', rating: 2800, tag: 'Unstoppable force',
   bio: 'A giant made of rock and lava from the heart of a volcano. Titan sees almost everything and hits like an earthquake.',
   look: {bg: '#2a1a1a', face: '#4a3a3a', ear: 'titan', eyes: 'glow', glow: '#ff8a1a', acc: null},
   depth: 20, multipv: 1, tol: 0, blunder: 0, ms: 7000,
   style: {},
   book: {w: ['e2e4', 'd2d4'], b: ['e7e5', 'c7c5', 'e7e6']},
   chat: {hi: ['THE GROUND SHAKES.', 'YOU DARE TO CLIMB MY MOUNTAIN?'], capture: ['CRUMBLE.', 'MELTED.'], lost: ['A PEBBLE. NOTHING MORE.', 'HMMM.'],
     check: ['CHECK. RUMBLE.'], checked: ['THE MOUNTAIN HOLDS.'], good: ['THE LAVA RISES.'], bad: ['CRACKS... IN THE STONE?'], win: ['BURIED.'], lose: ['THE MOUNTAIN BOWS TO YOU.'], draw: ['A DRAW. THE VOLCANO SLEEPS.']}},
  {id: 'cipher', name: 'Cipher', rating: 2900, tag: 'A hacker AI',
   bio: 'Nobody knows where Cipher came from. It hacked into the arcade one night and has been beating grandmasters ever since. It almost never makes a mistake.',
   look: {bg: '#0c1a14', face: '#16261e', ear: 'hood', eyes: 'glow', glow: '#4dff9a', acc: 'code'},
   depth: 21, multipv: 1, tol: 0, blunder: 0, ms: 8000,
   style: {},
   book: {w: ['e2e4', 'd2d4', 'c2c4'], b: ['c7c5', 'e7e5', 'e7e6', 'c7c6']},
   chat: {hi: ['> connection established.', '> hello, player. loading game...'], capture: ['> piece.delete()', '> captured.'], lost: ['> unexpected. logging.', '> error 404: piece not found.'],
     check: ['> check.'], checked: ['> firewall up.'], good: ['> win probability rising.'], bad: ['> warning: system unstable.'], win: ['> game over. you lose.'], lose: ['> impossible... you hacked me?'], draw: ['> result = draw.']}},
  {id: 'omega', name: 'Omega', rating: 3000, tag: 'The final boss',
   bio: 'The ancient dragon at the top of the arcade. Omega thinks longer and deeper than any other bot and plays almost perfect chess. Beat Omega and you have beaten them all.',
   look: {bg: '#1a0a14', face: '#6a1a3a', ear: 'dragon', eyes: 'dragon', acc: 'embers'},
   depth: 22, multipv: 1, tol: 0, blunder: 0, ms: 9000,
   style: {},
   book: {w: ['e2e4', 'd2d4', 'c2c4'], b: ['c7c5', 'e7e5', 'e7e6']},
   chat: {hi: ['So. You have climbed all the way up here.', 'Few reach my lair. Fewer leave it.'], capture: ['Burned.', 'Mine, like all treasure.'], lost: ['A bold move, little one.', 'You have sharp claws.'],
     check: ['Check.'], checked: ['Hmm. Brave.'], good: ['The fire grows.'], bad: ['Interesting. Very interesting.'], win: ['The dragon keeps its crown.'], lose: ['Incredible... you have beaten the dragon. All hail the champion!'], draw: ['A draw against a dragon. Remarkable.']}}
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
