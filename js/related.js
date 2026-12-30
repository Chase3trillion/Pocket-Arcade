/* "If you like X, you might also like..." – shown under every game.
   GAMES: page -> [name, card picture, accent colour, the 4 most related pages (hand-picked, best first)].
   New game? Add a line here, and add it to a few other games' lists. */
(function(){
var cs = document.currentScript, vs = document.createElement('script'); vs.src = cs && cs.src ? cs.src.replace(/related\.js.*$/, 'visits.js') : 'js/visits.js'; document.head.appendChild(vs); // counts visits, see visits.js
/* Games played with keys: Space and the arrows must never scroll the page away from under the player (found Dec 2026: Space in Snake jumped
   the page 600 pixels). Only while the game is on screen, and never while typing or on a button or link. Runs after the game's own keys. */
var KEYGAMES = ' 2048 snake impossible marauders bricks rally coreball colourgate stickbridge zigzag perfectstop terd sodajet scribble chase quickdraw stackfall scavenger asteroidz bombit skyshield pacific sokoban minotaur glimmer reaction speedtests aim wobblywaiter dropfour sliding ';
if (KEYGAMES.indexOf(' ' + (location.pathname.split('/').pop() || '').replace('.html', '') + ' ') >= 0) addEventListener('keydown', function(e){
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !/^( |ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key)) return;
  if (e.target.closest && e.target.closest('input,textarea,select,button,a,summary,[contenteditable]')) return;
  if (scrollY < 260) e.preventDefault();
});
/* A game calls TL_DONE() when today's daily puzzle is finished: ticks it off on the homepage and keeps the "days in a row" count (js/today.js). */
window.TL_DONE = function(g){ try {
  var k = function(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, n = new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1), t = JSON.parse(localStorage.tlDays || '{}');
  if (t.d !== k(n)) t = {d: k(n), g: [], s: t.d === k(y) ? (t.s || 0) + 1 : 1, b: t.b || 0};
  g = g || (location.pathname.split('/').pop() || '').replace('.html', ''); if (t.g.indexOf(g) < 0) t.g.push(g); t.b = Math.max(t.b || 0, t.s); localStorage.tlDays = JSON.stringify(t);
} catch (e) {} };
var GAMES = {
  'reaction':      ['Reaction Time Test', 'reaction-card.svg', '#4dffa0', ['speedtests', 'aim', 'quickdraw', 'cogni-test']],
  'snake':         ['Snake', 'snake-card.png', '#5eead4', ['scavenger', 'bricks', 'marauders', 'zigzag']],
  'typing':        ['Typing Speed Test', 'typing-card.svg', '#7cc4ff', ['spelling', 'speedtests', 'wordless', 'mathtest']],
  'sokoban':       ['Sokoban', 'sokoban-card.webp', '#c59bff', ['bloxorium', 'gridlock', 'sliding', 'pipes']],
  'bloxorium':     ['Bloxorium', 'bloxorium-card.webp?v=2', '#5eead4', ['sokoban', 'gridlock', 'minotaur', 'sliding']],
  'pacific':       ['1945', 'pacific-card.webp', '#ffc93a', ['motomania', 'skyshield', 'marauders', 'asteroidz']],
  'chickenarmy':   ['Chicken Army', 'chickenarmy-card.webp', '#d8201c', ['hitthenumber', 'scribble', 'chase', 'legionofarrows']],
  'party':         ['Party Games', 'partygames-card.webp', '#ffd23f', ['whoami', 'surveysays', 'headbands', 'werewolf']],
  'whoami': ['Who am I?', 'whoami-card.webp', '#ffcf5a', ['werewolf', 'party', 'headbands', 'neverhaveiever']],
  'werewolf': ['Werewolf', 'werewolf-card.webp', '#8f9bff', ['party', 'whoami', 'dontsayit', 'detective']],
  'bingo': ['Bingo', 'bingo-card.webp', '#ffd23f', ['categories', 'surveysays', 'party', 'solitaire']],
  'dontsayit': ["Don't Say It!", 'dontsayit-card.webp', '#ffd400', ['charades', 'headbands', 'categories', 'surveysays']],
  'charades': ['Charades', 'charades-card.webp', '#ff8f7a', ['headbands', 'dontsayit', 'party', 'movies']],
  'surveysays': ['Survey Says', 'surveysays-card.webp', '#ff9a3d', ['categories', 'party', 'classictrivia', 'bingo']],
  'categories': ['Categories', 'categories-card.webp', '#5fe0c6', ['dontsayit', 'wordless', 'boggle', 'surveysays']],
  'neverhaveiever': ['Never Have I Ever', 'neverhaveiever-card.webp', '#ffa070', ['wouldyourather', 'party', 'charades', 'whoami']],
  'dontpressthebutton': ['Don\'t Press the Button', 'dontpressthebutton-card.webp', '#ff6a5e', ['wobblywaiter', 'realorfake', 'terd', 'impossible']],
  'wobblywaiter':  ['Wobbly Waiter', 'wobblywaiter-card.webp', '#f0c96a', ['dontpressthebutton', 'realorfake', 'terd', 'impossible']],
  'realorfake':    ['Real or Fake?', 'realorfake-card.webp', '#ffcf1f', ['dontpressthebutton', 'wobblywaiter', 'punchline', 'classictrivia']],
  'wouldyourather': ['Would You Rather', 'wouldyourather-card.webp', '#8fc0ff', ['neverhaveiever', 'party', 'surveysays', 'whoami']],
  'legionofarrows':   ['Legion of Arrows', 'legionofarrows-card.webp', '#c4281e', ['stickmanofgod', 'chickenarmy', 'quickdraw', 'skyshield']],
  'skyshield':     ['Skyshield', 'skyshield-card.webp', '#5ff3ff', ['pacific', 'chrono', 'stickmanofgod', 'apocalypseyesterday']],
  'terd':          ['Crappy Terd', 'terd-card.webp', '#c98a52', ['dontpressthebutton', 'wobblywaiter', 'scribble', 'chase']],
  'coreball':      ['Coreball', 'coreball-card.png', '#f2f7f5', ['perfectstop', 'colourgate', 'impossible', 'zigzag']],
  'bricks':        ['Brick Blitz', 'bricks-card.webp', '#3ec7ff', ['rally', 'marauders', 'asteroidz', 'bombit']],
  'looseends':     ['Loose Ends', 'looseends-card.webp', '#ff5a4a', ['gridlock', 'masyu', 'pipes', 'bloxorium']],
  'gridlock':      ['Gridlock', 'gridlock-card.webp', '#ffc531', ['looseends', 'sokoban', 'bloxorium', 'sliding']],
  'tower':         ['Tower Puzzle', 'tower-card.png', '#3a9ad9', ['gridlock', 'sokoban', 'sliding', 'minotaur']],
  'sudoku':        ['Sudoku', 'sudoku-card.svg', '#ffd23f', ['killersudoku', 'suguru', 'kakuro', 'mathcrossword']],
  'kakuro':        ['Kakuro', 'kakuro-card.webp', '#ffd23f', ['killersudoku', 'mathcrossword', 'sudoku', 'masyu']],
  'killersudoku':  ['Killer Sudoku', 'killersudoku-card.webp', '#e0607a', ['sudoku', 'kakuro', 'suguru', 'mathcrossword']],
  'masyu':         ['Masyu', 'masyu-card.webp?v=2', '#4fd0d2', ['looseends', 'bridges', 'pipes', 'suguru']],
  'starbattle':    ['Star Battle', 'starbattle-card.webp', '#ffd85a', ['suguru', 'mortarlogic', 'findthecriminals', 'minesweeper']],
  'mortarlogic':   ['Mortar Logic', 'mortarlogic-card.webp', '#f08a3c', ['battle-brigade', 'starbattle', 'bridges', 'minesweeper']],
  'bridges':       ['Bridges (Hashi)', 'bridges-card.webp', '#ff8a70', ['masyu', 'pipes', 'starbattle', 'mortarlogic']],
  'findthecriminals': ['Find the Criminals', 'findthecriminals-card.webp', '#ff8470', ['starbattle', 'suguru', 'minesweeper', 'groupsoffour']],
  'suguru':        ['Suguru', 'suguru-card.webp', '#e8604f', ['sudoku', 'killersudoku', 'kakuro', 'starbattle']],
  'marauders':     ['Space Marauders', 'marauders-card.svg', '#2bff60', ['pacific', 'skyshield', 'asteroidz', 'scavenger']],
  'scavenger':     ['Star Scavenger', 'scavenger-card.webp', '#3ee0ff', ['snake', 'marauders', 'asteroidz', 'pacific']],
  'asteroidz':     ['Asteroidz', 'asteroidz-card.webp', '#2aa3ff', ['marauders', 'pacific', 'skyshield', 'scavenger']],
  'boggle':        ['Word Grid', 'boggle-card.svg', '#43d9bd', ['wordless', 'rarewords', 'anagram', 'wordsmith']],
  'wordless':      ['Wordless', 'wordless-card.webp', '#3fb877', ['hangman', 'anagram', 'vault', 'boggle']],
  'hangman':       ['Hangman', 'hangman-card.webp', '#e9e4cf', ['wordless', 'spelling', 'headbands', 'punchline']],
  'anagram':       ['Anagrams', 'anagram-card.webp', '#d8ad55', ['boggle', 'rarewords', 'wordless', 'wordsmith']],
  'crossword':     ['Crossword', 'crossword-card.webp', '#f7d64a', ['wordless', 'anagram', 'cryptoquote', 'mathcrossword']],
  'cryptoquote':   ['Cryptoquote', 'cryptoquote-card.webp', '#f0ab31', ['crossword', 'hangman', 'vault', 'wordless']],
  'riddles':       ['Clever Riddles', 'riddles-card.webp', '#ffdf80', ['rhymeriddles', 'cryptoquote', 'gettingwarmer', 'crossword']],
  'gettingwarmer': ['Getting Warmer', 'gettingwarmer-card.webp', '#f8b05e', ['closestsynonym', 'riddles', 'wordless', 'rarewords']],
  'rarewords':     ['Rare Words', 'rarewords-card.webp', '#e8c778', ['boggle', 'anagram', 'gettingwarmer', 'spelling']],
  'closestsynonym': ['Closest Synonym', 'closestsynonym-card.webp', '#8fb0ff', ['gettingwarmer', 'rhymeriddles', 'rarewords', 'crossword']],
  'rhymeriddles':  ['Rhyme Riddles', 'rhymeriddles-card.webp', '#ff8a73', ['riddles', 'groupsoffour', 'closestsynonym', 'gettingwarmer']],
  'groupsoffour':  ['Groups of Four', 'groupsoffour-card.webp', '#f6c945', ['rhymeriddles', 'closestsynonym', 'wordless', 'crossword']],
  'wordsmith':     ['Wordsmith', 'wordsmith-card.webp', '#dcc084', ['boggle', 'crossword', 'anagram', 'wordless']],
  'spelling':      ['Spelling Bee', 'spelling-card.webp', '#f1c75b', ['hangman', 'typing', 'verbal', 'wordless']],
  'flags':         ['Flags of the World Test', 'flags-card.webp', '#7cc4ff', ['stateflags', 'capitals', 'namecountry', 'findcountry']],
  'stateflags':    ['US State Flags Test', 'stateflags-card.webp', '#ff8a9a', ['findstate', 'flags', 'findcountry', 'capitals']],
  'findstate':     ['Find the U.S. States', 'findstate-card.webp', '#ff8a9a', ['stateflags', 'findcountry', 'flags', 'detective']],
  'capitals':      ['Capitals of the World Test', 'capitals-card.webp', '#ff9b8c', ['flags', 'namecountry', 'findcountry', 'geotrivia']],
  'findcountry':   ['Find the Country Test', 'findcountry-card.webp', '#f3d28b', ['findstate', 'flags', 'capitals', 'detective']],
  'geotrivia':     ['World Geography Trivia', 'geotrivia-card.webp', '#e3c16f', ['geography-quizzes', 'capitals', 'flags', 'ballpark']],
  'detective':     ['Country Detective', 'detective-card.webp', '#ff8a7a', ['findcountry', 'flags', 'capitals', 'namecountry']],
  'namecountry':   ['Name A Country', 'namecountry-card.webp', '#ffc933', ['flags', 'capitals', 'findcountry', 'detective']],
  'chimp':         ['Chimp Test', 'iq-card.svg', '#ffd23f', ['pattern', 'sequence', 'numbers', 'memory']],
  'pattern':       ['Pattern Memory', 'pattern-card.webp', '#5eead4', ['sequence', 'nback', 'chimp', 'memory']],
  'sequence':      ['Sequence Memory', 'sequence-card.webp', '#ffe680', ['pattern', 'nback', 'chimp', 'verbal']],
  'nback':         ['Dual N-Back', 'nback-card.png', '#3a7bd5', ['sequence', 'matrix', 'pattern', 'numbers']],
  'matrix':        ['Pattern Matrix IQ Test', 'matrix-card.svg', '#ff5a3c', ['nextnum', 'nback', 'pattern', 'cogni-test']],
  'nextnum':       ['What Comes Next?', 'nextnum-card.webp', '#ff7a1a', ['hitthenumber', 'mathtest', 'matrix', 'numbers']],
  'cogni-test':    ['Cogni-test', 'cogni-test-card.webp', '#74dcff', ['ballpark', 'perfectstop', 'pattern', 'reaction']],
  'verbal':        ['Verbal Memory', 'verbal-card.webp', '#7cc4ff', ['numbers', 'sequence', 'spelling', 'chimp']],
  'numbers':       ['Number Memory', 'numbers-card.webp', '#c59bff', ['chimp', 'verbal', 'nback', 'mathtest']],
  'stroop':        ['The Stroop Experiment', 'stroop-card.webp', '#b86bff', ['reaction', 'mathtest', 'chimp', 'cogni-test']],
  'mathcrossword': ['Math Crossword', 'mathcrossword-card.webp', '#f59aa6', ['kakuro', 'hitthenumber', 'killersudoku', 'crossword']],
  'hitthenumber':  ['Hit the Number', 'hitthenumber-card.webp', '#ffc93c', ['mathcrossword', 'mathtest', 'nextnum', '2048']],
  'mathtest':      ['The Mental Math Test', 'mathtest-card.webp', '#5eead4', ['hitthenumber', 'mathcrossword', 'nextnum', 'numbers']],
  'memory':        ['Memory Match', 'memory-card.svg', '#ff6b8b', ['pattern', 'chimp', 'solitaire', 'sequence']],
  '2048':          ['2048', '2048-card.svg', '#edc22e', ['sudoku', 'sliding', 'stackfall', 'glimmer']],
  'sliding':       ['Sliding Puzzle', 'sliding-card.webp', '#7cc4ff', ['gridlock', '2048', 'tower', 'sokoban']],
  'minesweeper':   ['Minesweeper', 'minesweeper-card.svg', '#ffa133', ['sudoku', 'suguru', 'battle-brigade', 'vault']],
  'dropfour':      ['Four in a Row', 'dropfour-card.webp', '#ff7b86', ['tictactoe', 'flipside', 'go', 'chess-bots']],
  'tictactoe':     ['Tic-Tac-Toe', 'tictactoe-card.webp', '#ffd23f', ['dropfour', 'flipside', 'battle-brigade', 'chess-bots']],
  'speedtests':    ['Speed Tests', 'clickspeed-card.svg', '#ff6b8b', ['reaction', 'aim', 'ebonykeys', 'typing']],
  'solitaire':     ['Solitaire', 'solitaire-card.webp', '#3a93ff', ['memory', 'minesweeper', 'sudoku', 'chess']],
  'chess':         ['Chess Puzzles', 'chess-card.webp', '#e0bd78', ['chess-bots', 'go', 'flipside', 'minotaur']],
  'chess-bots':    ['Chess vs Bots', 'chess-bots-card.webp', '#ffd34a', ['chess', 'go', 'flipside', 'dropfour']],
  'aim':           ['Aim Trainer', 'aim-card.webp', '#ff5468', ['reaction', 'speedtests', 'quickdraw', 'asteroidz']],
  'quickdraw':     ['Quick Draw', 'quickdraw-card.webp', '#ffcf5a', ['reaction', 'aim', 'rally', 'perfectstop']],
  'perfectstop':   ['Perfect Stop', 'perfectstop-card.webp', '#7df9ff', ['coreball', 'ebonykeys', 'reaction', 'cogni-test']],
  'colourgate':    ['Colour Gate', 'colourgate-card.webp', '#ffc93c', ['coreball', 'terd', 'impossible', 'perfectstop']],
  'stickbridge':   ['Stick Bridge', 'stickbridge-card.jpg', '#ffd23f', ['zigzag', 'terd', 'scribble', 'perfectstop']],
  'zigzag':        ['Zig Zag', 'zigzag-card.jpg', '#ffb347', ['colourgate', 'stickbridge', 'impossible', 'perfectstop']],
  'ebonykeys':     ['Only Hit The Black Keys', 'ebonykeys-card.webp', '#d8b25a', ['perfectstop', 'reaction', 'typing', 'music-quizzes']],
  'headbands':     ['Headbands', 'headbands-card.webp', '#ffd23f', ['charades', 'dontsayit', 'whoami', 'party']],
  'punchline':     ['Name That Punchline', 'punchline-card.webp', '#ffcf4a', ['realorfake', 'dontpressthebutton', 'party', 'headbands']],
  'pipes':         ['The Plumbers Puzzle', 'pipes-card.webp?v=2', '#3db2ff', ['gridlock', 'sokoban', 'stackfall', 'minesweeper']],
  'battle-brigade':['Battle-Brigade', 'battle-brigade-card.webp', '#d2b464', ['minesweeper', 'vault', 'chess-bots', 'dropfour']],
  'flipside':      ['Reversi', 'flipside-card.webp', '#7fd99b', ['go', 'chess-bots', 'dropfour', 'tictactoe']],
  'stackfall':     ['Stackfall', 'stackfall-card.webp', '#9b7bff', ['2048', 'glimmer', 'bricks', 'pipes']],
  'glimmer':       ['Glimmer Mine', 'glimmer-card.webp', '#b05cff', ['stackfall', '2048', 'memory', 'bricks']],
  'go':            ['Go', 'go-card.webp', '#e8b866', ['flipside', 'chess-bots', 'chess', 'dropfour']],
  'rally':         ['Neon Rally', 'rally-card.webp', '#36f2ff', ['motomania', 'bricks', 'quickdraw', 'aim']],
  'minotaur':      ['Minotaur’s Lair', 'minotaur-card.webp', '#d0453a', ['bloxorium', 'sokoban', 'tower', 'bombit']],
  'scribble':      ['Duck n\' Dash', 'duckndash-card.png', '#ff9a5c', ['chase', 'zigzag', 'terd', 'sodajet']],
  'chase':         ['Chase n\' Race', 'chase-card.png', '#5fd4c4', ['scribble', 'impossible', 'terd', 'zigzag']],
  'sodajet':       ['Soda Jet', 'sodajet-card.webp', '#ff5f7e', ['scribble', 'terd', 'pacific', 'chase']],
  'stickmanofgod':    ['Stickman of God', 'stickmanofgod-card.webp', '#d0342c', ['legionofarrows', 'chrono', 'apocalypseyesterday', 'scribble']],
  'vault':         ['Vault Cracker', 'vault-card.webp', '#e3b84c', ['wordless', 'battle-brigade', 'minesweeper', 'suguru']],
  'movie-quizzes': ['Movie Quizzes', 'movie-quizzes-card.webp', '#f3bd3a', ['movies', 'music-quizzes', 'history-quizzes', 'classictrivia']],
  'history-quizzes': ['History Quizzes', 'history-quizzes-card.webp', '#d9b15c', ['geography-quizzes', 'movie-quizzes', 'classictrivia', 'ballpark']],
  'geography-quizzes': ['Geography Quizzes', 'geography-quizzes-card.webp', '#ff7a4d', ['findcountry', 'flags', 'geotrivia', 'history-quizzes']],
  'music-quizzes': ['Music Quizzes', 'music-quizzes-card.webp', '#ff9a3c', ['movie-quizzes', 'ebonykeys', 'classictrivia', 'sports-quizzes']],
  'sports-quizzes': ['Sports Quizzes', 'sports-quizzes-card.webp', '#ffd34d', ['music-quizzes', 'classictrivia', 'history-quizzes', 'ballpark']],
  'science-quizzes': ['Science Quizzes', 'science-quizzes-card.webp', '#5eead4', ['geography-quizzes', 'mathtest', 'ballpark', 'history-quizzes']],
  'classictrivia': ['Classic Trivia', 'classictrivia-card.webp', '#ffd23f', ['movie-quizzes', 'history-quizzes', 'geotrivia', 'party']],
  'movies':        ['Movie Marathon', 'movies-card.webp', '#ffcf4a', ['movie-quizzes', 'headbands', 'geotrivia', 'hangman']],
  'ballpark':      ['Ballpark', 'ballpark-card.webp', '#ffc24a', ['classictrivia', 'geotrivia', 'science-quizzes', 'nextnum']],
  'impossible':    ['This. Game. Is. Impossible.', 'impossible-card.webp', '#ffb000', ['wobblywaiter', 'coreball', 'terd', 'colourgate']],
  'motomania':     ['MotoMania', 'motomania-card.webp', '#ffb21f', ['bombit', 'rally', 'pacific', 'asteroidz']],
  'apocalypseyesterday': ['Apocalypse Yesterday', 'apocalypseyesterday-card.webp', '#ff5a3c', ['stickmanofgod', 'chrono', 'skyshield', 'bombit']],
  'bombit':     ['Bomb-it', 'bombit-card.webp', '#ffd23a', ['motomania', 'minotaur', 'bricks', 'battle-brigade']],
  'chrono':        ['AI Overlord', 'chrono-card.webp', '#38e8ff', ['stickmanofgod', 'apocalypseyesterday', 'skyshield', 'asteroidz']]
};
window.TL_GAMES = GAMES;   // the profile page needs the names and pictures
var page = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, '');
var me = GAMES[page], main = document.querySelector('main');
if (!me || !main) return;

/* The last games opened, for "Keep playing" on the homepage (js/today.js). Kept only in this browser. */
try { var rl = JSON.parse(localStorage.tlRecent || '[]').filter(function(x){ return x[0] !== page; }); rl.unshift([page, me[0], me[1], me[2]]); localStorage.tlRecent = JSON.stringify(rl.slice(0, 12)); } catch (e) {}

var esc = function(s){ return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
var sec = document.createElement('section');
sec.className = 'rec';
sec.setAttribute('aria-label', 'More games you might like');
var html = '<h2 class="rec-h">If you like <b>' + esc(me[0]) + '</b>, you might also like…</h2><div class="rec-row">';
me[3].forEach(function(p){
  var g = GAMES[p]; if (!g) return;
  var pic = g[1] ? 'background-image:url(' + g[1] + ')' : '';
  html += '<a class="rec-card" href="' + p + '.html" style="--c:' + g[2] + '">' +
    '<span class="rec-pic' + (g[1] ? '' : ' rec-ttt') + '" style="' + pic + '">' + (g[1] ? '' : '✕ ◯') + '</span>' +
    '<span class="rec-name">' + esc(g[0]) + '</span><span class="rec-go">Play ▸</span></a>';
});
html += '</div><a class="rec-all" href="index.html">See all games</a>';
sec.innerHTML = html;
main.appendChild(sec);
/* comments under the game (js/comments.js), loaded once the game itself is ready */
var cm = function(){ setTimeout(function(){ var s = document.createElement('script'); s.src = vs.src.replace(/visits\.js.*$/, 'comments.js'); document.head.appendChild(s); }, 600); };
if (document.readyState === 'complete') cm(); else addEventListener('load', cm);
})();
