/* "If you like X, you might also like..." – shown under every game.
   GAMES: page -> [name, card picture, accent colour, the 4 most related pages (hand-picked, best first)].
   New game? Add a line here, and add it to a few other games' lists. */
(function(){
var GAMES = {
  'reaction':      ['Reaction Time Test', 'reaction-card.svg', '#4dffa0', ['speedtests', 'aim', 'quickdraw', 'perfectstop']],
  'snake':         ['Snake', 'snake-card.png', '#5eead4', ['scavenger', 'bricks', 'marauders', 'zigzag']],
  'typing':        ['Typing Speed Test', 'typing-card.svg', '#7cc4ff', ['spelling', 'speedtests', 'wordless', 'mathtest']],
  'sokoban':       ['Sokoban', 'sokoban-card.png', '#c59bff', ['bloxorium', 'gridlock', 'sliding', 'pipes']],
  'bloxorium':     ['Bloxorium', 'bloxorium-card.png', '#5eead4', ['sokoban', 'gridlock', 'minotaur', 'sliding']],
  'pacific':       ['1945', 'pacific-card.png', '#ffc93a', ['motomania', 'skyshield', 'marauders', 'asteroidz']],
  'skyshield':     ['Skyshield', 'skyshield-card.png', '#5ff3ff', ['pacific', 'chrono', 'stickmanofgod', 'asteroidz']],
  'terd':          ['Crappy Terd', 'terd-card.png', '#c98a52', ['colourgate', 'scribble', 'sodajet', 'chase']],
  'coreball':      ['Coreball', 'coreball-card.png', '#f2f7f5', ['perfectstop', 'colourgate', 'impossible', 'zigzag']],
  'bricks':        ['Brick Blitz', 'bricks-card.png', '#3ec7ff', ['rally', 'marauders', 'asteroidz', 'snake']],
  'gridlock':      ['Gridlock', 'gridlock-card.jpg', '#ffc531', ['sokoban', 'bloxorium', 'tower', 'sliding']],
  'tower':         ['Tower Puzzle', 'tower-card.png', '#3a9ad9', ['gridlock', 'sokoban', 'sliding', 'minotaur']],
  'sudoku':        ['Sudoku', 'sudoku-card.svg', '#ffd23f', ['suguru', 'minesweeper', '2048', 'crossword']],
  'suguru':        ['Suguru', 'suguru-card.jpg', '#e8604f', ['sudoku', 'minesweeper', 'vault', '2048']],
  'marauders':     ['Space Marauders', 'marauders-card.svg', '#2bff60', ['pacific', 'skyshield', 'asteroidz', 'scavenger']],
  'scavenger':     ['Star Scavenger', 'scavenger-card.png', '#3ee0ff', ['snake', 'marauders', 'asteroidz', 'pacific']],
  'asteroidz':     ['Asteroidz', 'asteroidz-card.png', '#2aa3ff', ['marauders', 'pacific', 'skyshield', 'scavenger']],
  'boggle':        ['Boggle', 'boggle-card.svg', '#43d9bd', ['wordless', 'anagram', 'crossword', 'hangman']],
  'wordless':      ['Wordless', 'wordless-card.png', '#3fb877', ['hangman', 'anagram', 'vault', 'boggle']],
  'hangman':       ['Hangman', 'hangman-card.png', '#e9e4cf', ['wordless', 'spelling', 'headbands', 'punchline']],
  'anagram':       ['Anagrams', 'anagram-card.png', '#d8ad55', ['boggle', 'wordless', 'crossword', 'spelling']],
  'crossword':     ['Crossword', 'crossword-card.png', '#f7d64a', ['wordless', 'anagram', 'hangman', 'sudoku']],
  'spelling':      ['Spelling Bee', 'spelling-card.png', '#f1c75b', ['hangman', 'typing', 'verbal', 'wordless']],
  'flags':         ['Flags of the World Test', 'flags-card.png', '#7cc4ff', ['stateflags', 'capitals', 'namecountry', 'findcountry']],
  'stateflags':    ['US State Flags Test', 'stateflags-card.png', '#ff8a9a', ['findstate', 'flags', 'findcountry', 'capitals']],
  'findstate':     ['Find the U.S. States', 'findstate-card.png', '#ff8a9a', ['stateflags', 'findcountry', 'flags', 'detective']],
  'capitals':      ['Capitals of the World Test', 'capitals-card.png', '#ff9b8c', ['flags', 'namecountry', 'findcountry', 'geotrivia']],
  'findcountry':   ['Find the Country Test', 'findcountry-card.png', '#f3d28b', ['findstate', 'flags', 'capitals', 'detective']],
  'geotrivia':     ['World Geography Trivia', 'geotrivia-card.png', '#e3c16f', ['classictrivia', 'capitals', 'flags', 'ballpark']],
  'detective':     ['Country Detective', 'detective-card.jpg', '#ff8a7a', ['findcountry', 'flags', 'capitals', 'namecountry']],
  'namecountry':   ['Name A Country', 'namecountry-card.png', '#ffc933', ['flags', 'capitals', 'findcountry', 'detective']],
  'chimp':         ['Chimp Test', 'iq-card.svg', '#ffd23f', ['pattern', 'sequence', 'numbers', 'memory']],
  'pattern':       ['Pattern Memory', 'pattern-card.png', '#5eead4', ['sequence', 'nback', 'chimp', 'memory']],
  'sequence':      ['Sequence Memory', 'sequence-card.png', '#ffe680', ['pattern', 'nback', 'chimp', 'verbal']],
  'nback':         ['Dual N-Back', 'nback-card.png', '#3a7bd5', ['sequence', 'matrix', 'pattern', 'numbers']],
  'matrix':        ['Pattern Matrix IQ Test', 'matrix-card.svg', '#ff5a3c', ['nextnum', 'nback', 'pattern', 'mathtest']],
  'nextnum':       ['What Comes Next?', 'nextnum-card.png', '#ff7a1a', ['mathtest', 'matrix', 'numbers', 'nback']],
  'verbal':        ['Verbal Memory', 'verbal-card.png', '#7cc4ff', ['numbers', 'sequence', 'spelling', 'chimp']],
  'numbers':       ['Number Memory', 'numbers-card.png', '#c59bff', ['chimp', 'verbal', 'nback', 'mathtest']],
  'stroop':        ['The Stroop Experiment', 'stroop-card.png', '#b86bff', ['reaction', 'mathtest', 'chimp', 'perfectstop']],
  'mathtest':      ['The Mental Math Test', 'mathtest-card.png', '#5eead4', ['nextnum', 'numbers', 'stroop', '2048']],
  'memory':        ['Memory Match', 'memory-card.svg', '#ff6b8b', ['pattern', 'chimp', 'solitaire', 'sequence']],
  '2048':          ['2048', '2048-card.svg', '#edc22e', ['sudoku', 'sliding', 'stackfall', 'glimmer']],
  'sliding':       ['Sliding Puzzle', 'sliding-card.jpg', '#7cc4ff', ['gridlock', '2048', 'tower', 'sokoban']],
  'minesweeper':   ['Mineswiffer', 'minesweeper-card.svg', '#ffa133', ['sudoku', 'suguru', 'battle-brigade', 'vault']],
  'dropfour':      ['Kinect-4', 'dropfour-card.png', '#ff7b86', ['tictactoe', 'flipside', 'go', 'chess-bots']],
  'tictactoe':     ['Tic-Tac-Toe', '', '#ffd23f', ['dropfour', 'flipside', 'battle-brigade', 'chess-bots']],
  'speedtests':    ['Speed Tests', 'clickspeed-card.svg', '#ff6b8b', ['reaction', 'aim', 'ebonykeys', 'typing']],
  'solitaire':     ['Solitaire', 'solitaire-card.png', '#3a93ff', ['memory', 'minesweeper', 'sudoku', 'chess']],
  'chess':         ['Chess Puzzles', 'chess-card.png', '#e0bd78', ['chess-bots', 'go', 'flipside', 'minotaur']],
  'chess-bots':    ['Chess vs Bots', 'chess-bots-card.png', '#ffd34a', ['chess', 'go', 'flipside', 'dropfour']],
  'aim':           ['Aim Trainer', 'aim-card.png', '#ff5468', ['reaction', 'speedtests', 'quickdraw', 'asteroidz']],
  'quickdraw':     ['Quick Draw', 'quickdraw-card.jpg', '#ffcf5a', ['reaction', 'aim', 'rally', 'perfectstop']],
  'perfectstop':   ['Perfect Stop', 'perfectstop-card.jpg', '#7df9ff', ['coreball', 'ebonykeys', 'reaction', 'colourgate']],
  'colourgate':    ['Colour Gate', 'colourgate-card.jpg', '#ffc93c', ['coreball', 'terd', 'impossible', 'perfectstop']],
  'stickbridge':   ['Stick Bridge', 'stickbridge-card.jpg', '#ffd23f', ['zigzag', 'terd', 'scribble', 'perfectstop']],
  'zigzag':        ['Zig Zag', 'zigzag-card.jpg', '#ffb347', ['colourgate', 'stickbridge', 'impossible', 'perfectstop']],
  'ebonykeys':     ['Only Hit The Black Keys', 'ebonykeys-card.png', '#d8b25a', ['perfectstop', 'reaction', 'typing', 'speedtests']],
  'headbands':     ['Headbands', 'headbands-card.png', '#ffd23f', ['punchline', 'classictrivia', 'movies', 'hangman']],
  'punchline':     ['Name That Punchline', 'punchline-card.png', '#ffcf4a', ['headbands', 'classictrivia', 'hangman', 'movies']],
  'pipes':         ['Pipe Panic', 'pipes-card.png', '#7dd63a', ['gridlock', 'sokoban', 'stackfall', 'minesweeper']],
  'battle-brigade':['Battle-Brigade', 'battle-brigade-card.png', '#d2b464', ['minesweeper', 'vault', 'chess-bots', 'dropfour']],
  'flipside':      ['Othello (Reversi)', 'flipside-card.png', '#7fd99b', ['go', 'chess-bots', 'dropfour', 'tictactoe']],
  'stackfall':     ['Stackfall', 'stackfall-card.png', '#9b7bff', ['2048', 'glimmer', 'bricks', 'pipes']],
  'glimmer':       ['Glimmer Mine', 'glimmer-card.png', '#b05cff', ['stackfall', '2048', 'memory', 'bricks']],
  'go':            ['Go', 'go-card.png', '#e8b866', ['flipside', 'chess-bots', 'chess', 'dropfour']],
  'rally':         ['Neon Rally', 'rally-card.png', '#36f2ff', ['motomania', 'bricks', 'quickdraw', 'aim']],
  'minotaur':      ['Minotaur’s Lair', 'minotaur-card.png', '#d0453a', ['bloxorium', 'sokoban', 'tower', 'gridlock']],
  'scribble':      ['Duck n\' Dash', 'duckndash-card.png', '#ff9a5c', ['chase', 'zigzag', 'terd', 'sodajet']],
  'chase':         ['Chase n\' Race', 'chase-card.png', '#5fd4c4', ['scribble', 'impossible', 'terd', 'zigzag']],
  'sodajet':       ['Soda Jet', 'sodajet-card.png', '#ff5f7e', ['scribble', 'terd', 'pacific', 'chase']],
  'stickmanofgod':    ['Stickman of God', 'stickmanofgod-card.png', '#d0342c', ['chrono', 'pacific', 'scribble', 'skyshield']],
  'vault':         ['Vault Cracker', 'vault-card.png', '#e3b84c', ['wordless', 'battle-brigade', 'minesweeper', 'suguru']],
  'classictrivia': ['Classic Trivia', 'classictrivia-card.png', '#ffd23f', ['movies', 'headbands', 'geotrivia', 'ballpark']],
  'movies':        ['Movie Marathon', 'movies-card.jpg', '#ffcf4a', ['classictrivia', 'headbands', 'geotrivia', 'hangman']],
  'ballpark':      ['Ballpark', 'ballpark-card.png', '#ffc24a', ['classictrivia', 'geotrivia', 'movies', 'nextnum']],
  'impossible':    ['This. Game. Is. Impossible.', 'impossible-card.png', '#ffb000', ['coreball', 'terd', 'colourgate', 'chase']],
  'motomania':     ['MotoMania', 'motomania-card.png', '#ffb21f', ['rally', 'pacific', 'asteroidz', 'scribble']],
  'chrono':        ['AI Overlord', 'chrono-card.png', '#38e8ff', ['stickmanofgod', 'pacific', 'skyshield', 'asteroidz']]
};
var page = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, '');
var me = GAMES[page], main = document.querySelector('main');
if (!me || !main) return;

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
})();
