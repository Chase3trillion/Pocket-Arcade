/* What the player's best scores are, for every game: read straight from what each game already keeps in this browser. Used by js/me.js and the profile page.
   TL_SCORES[page](J, N) -> a list of [id, label, value (or null), how to show it, lower is better?], the most important one first.
   How to show it: '' = points, 's' = seconds as a clock, 'ms', 'm' = metres, '%', '/50' = out of 50, anything else = a word after the number.
   New game, or a game that keeps its best under a new name? Change its line here. The id must never change: other players are compared by it.
   Games with nothing to compare (party and group games) have no line; they still count in "games played" and "time played". */
(function(){
var J = function(k){ try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
var N = function(k){ try { var v = parseFloat(localStorage.getItem(k)); return isFinite(v) && v > 0 ? v : null; } catch (e) { return null; } };
var len = function(o){ return Object.keys(o || {}).length || null; };
var vals = function(o){ return Object.keys(o || {}).map(function(k){ return o[k]; }); };
var sum = function(a){ return a.reduce(function(s, x){ return s + (+x || 0); }, 0) || null; };
var top = function(a){ a = a.filter(function(x){ return typeof x === 'number' && isFinite(x); }); return a.length ? Math.max.apply(null, a) : null; };
var at = function(o, k, f){ return o && o[k] != null ? (f ? o[k][f] : o[k]) : null; };
var cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
var one = function(key, label, fmt, lo){ return function(){ return [['best', label, N(key), fmt || '', lo]]; }; };
/* one line per difficulty */
var each = function(ks, f){ return ks.map(f); };
var EMH = ['easy', 'medium', 'hard'], EMHX = EMH.concat('expert');
/* puzzles in numbered packs: done[level][number] = [seconds, ...] or seconds */
var packs = function(key, lv, i){ var d = J(key); return [['solved', 'Puzzles solved', sum(vals(d).map(function(x){ return len(x) || 0; })), 'solved']].concat(lv.map(function(k){ var t = vals(d[k]).map(function(x){ return +(x && typeof x === 'object' ? x[i || 0] : x); }).filter(function(x){ return x > 0; }); return ['t-' + k, cap(k) + ', fastest', t.length ? Math.min.apply(null, t) : null, 's', 1]; })); };
var clears = function(key, n, word){ return ['levels', word || 'Levels cleared', len(J(key)), '/' + n]; };
/* name-the-place quizzes: best[region] = {score, max} */
var REG = {W: 'Whole world', E: 'Europe', A: 'Asia', F: 'Africa', M: 'The Americas', O: 'Oceania'}, STA = {A: 'All 50 states', N: 'Northeast', M: 'Midwest', S: 'South', W: 'West'};
var places = function(key, regs, id, word, max, star){ var b = J(key); return Object.keys(regs).map(function(r){ var x = b[r + (star ? '*' : '')]; return [id + r + (star ? '*' : ''), word + regs[r] + (star && regs !== STA ? ', every one' : ''), x ? x.score : null, max && !star ? '/' + max : x && x.max ? '/' + x.max : 'right']; }); };
var QZ = {
  science: 'elements=Every Element|elements-20=The First 20 Elements|symbols=Element Symbols|symbols-back=What’s Its Symbol?|element-or-not=Element or Made Up?|element-uses=Guess the Element|planets-order=Planets From the Sun|planets-size=Planets by Size|space-pics=Worlds by Picture|space=Space Quiz|animals=Weird Animals by Picture|mammal-not=Mammal, Bird, Reptile or Fish?|fastest=Fastest Animals in Order|body-3=Three-Letter Body Parts|body=The Human Body|myths=Science Fact or Myth?|dino-med=Dinosaur or Medicine?|temps=Coldest to Hottest|science-mix=General Science',
  history: 'presidents=US Presidents|pres-pics=Presidents by Picture|pres-order=Presidents in Order|pres-order-late=Presidents in Order: Since 1900|pres-which=Which President?|pres-or-not=President or Not?|moments=History in One Photo|faces=Faces of History|colonies=The 13 Original Colonies|wonders=Seven Wonders of the Ancient World|henry-wives=The Wives of Henry VIII|pms=UK Prime Ministers Since 1940|monarchs=Kings and Queens of England|said-it=Who Said It?|ancient=The Ancient World|ww2=The Second World War|decades=Name the Decade|first-people=First Person to...|countries-then=What Is It Called Now?',
  geography: 'countries=Countries of the World|states=US States|landmarks=Landmarks: Where in the World?|landmark-names=Name the Landmark|shapes=Countries by Shape|neighbours=Countries by Neighbours|us-capitals=US State Capitals|capital-or-not=Capital or Imposter?|continents=Which Continent?|landlocked=Coast or No Coast?|rivers=Rivers and Their Cities|geo-facts=Superlatives of the Earth',
  music: 'artists-pics=Music Legends by Picture|instruments=Name the Instrument|swift-order=Taylor Swift Albums in Order|beatles-order=Beatles Albums in Order|swift-or-not=Taylor Swift or Not?|beatles-stones=Beatles or Stones?|kpop=K-pop: Boys or Girls?|composer=Who Composed It?|music-terms=Music Class',
  movies: 'bp-order=Best Picture Winners in Order|bp-or-not=Best Picture, or Snubbed?|oscar-lore=Oscar Records and Oddities|scenes=Movies by Scene|scenes-2=Movies by Scene II: Film Buff|posters=Posters Without the Title|mini-posters=Minimalist Posters|emoji-movies=Emoji Movies|badly=Movies Explained Badly|taglines=Movies by Tagline|classics-order=Movie History in Order|pixar-dreamworks=Pixar or DreamWorks?|marvel-dc=Marvel or DC?|wars-trek=Star Wars or Star Trek?|potter-ring=Hogwarts or Middle-earth?|numbers=The Missing Number',
  sports: 'big4=NFL, NBA, MLB or NHL?|nick-city=Whose Team Is It?|worldcup=World Cup Winners|olympic-cities=Olympic Host Cities|olympic-order=Summer Olympics in Order|worldcup-hosts=World Cup Hosts in Order|athletes=Athletes by Picture|sports-numbers=Sports by the Numbers|trophies=Trophies and Tournaments|f1=Formula 1 Champions|nfl-teams=NFL Teams|nba-teams=NBA Teams|mlb-teams=MLB Teams|nhl-teams=NHL Teams'
};
var quiz = function(id){ return function(){ var b = J('tqBest'), l = QZ[id].split('|').map(function(x){ return x.split('='); }), d = l.filter(function(x){ return b[x[0]]; });
  var g = J('tqGaunt')[id]; return [['done', 'Quizzes finished', d.length || null, '/' + l.length], ['perfect', 'Perfect scores', d.filter(function(x){ return b[x[0]].p >= 100; }).length || null, 'perfect'], ['run', 'Longest run in the endless mix', g || null, 'in a row']].concat(l.map(function(x){ return [x[0], x[1], at(b, x[0], 'p'), '%']; })); }; };
var wins = function(key, map, f){ var s = J(key), k = Object.keys(map); return [['wins', 'Wins against the computer', sum(k.map(function(x){ return s[x] ? f(s[x]) : 0; })), 'wins']].concat(k.map(function(x){ return ['w-' + x, map[x] + ', wins', s[x] ? f(s[x]) || null : null, 'wins']; })); };
var TRACK = {sunshine: 'Sunshine Circuit', soko: 'Soko-Man’s Warehouse', blox: 'Bloxorium Skyway', beach: '1945 Beach Assault', marauders: 'Marauder Invasion', asteroidz: 'Asteroidz Belt', neon: 'Skyshield Grid', memory: 'Memory Lane', terd: 'Crappy Canyon', sog: 'Devil’s Playground', dash: 'Duck n’ Dash', cards: 'House of Cards', soda: 'Soda Jet Factory', chess: 'Checkmate Castle', hive: 'Axiom’s Hive', carnival: 'Carnival of Screams', clock: 'Clockwork Heart', kraken: 'Kraken’s Deep', dragon: 'Dragonfire Peak', yeti: 'Yeti Glacier'};
var G = {
  '2048': one('best2048', 'Best score'),
  aim: function(){ var b = J('aimBest'); return [['surv', 'Survival, targets hit', b.surv || null, 'hits'], ['classic', 'Average time per target', b.classic || null, 'ms', 1]]; },
  anagram: function(){ var b = J('anBest'); return [['score', 'Best score', b.score || null, ''], ['rounds', 'Rounds in that game', b.rounds || null, 'rounds']]; },
  apocalypseyesterday: function(){ var b = J('ayBest'), l = b.list || []; return [['score', 'Best score', top(l.map(function(x){ return x.s; })), ''], ['round', 'Highest round', top(l.map(function(x){ return x.r; })), 'rounds'], ['kills', 'Most zombies in one run', top(l.map(function(x){ return x.k; })), 'zombies'], ['out', 'Times escaped', b.out || null, 'times']]; },
  asteroidz: one('azHigh', 'High score'),
  ballpark: function(){ var b = J('bpBest'); return [['mix', 'Full game', b.mix || null, '/2000'], ['big', 'How Many?', b.big || null, '/1000'], ['size', 'Real Size', b.size || null, '/1000'], ['map', 'On the Map', b.map || null, '/1000'], ['crowd', 'The Crowd', b.crowd || null, '/1000'], ['streak', 'Longest streak', b.streak || null, 'in a row'], ['play', 'Classic', b.play || null, '/2000']]; },
  'battle-brigade': function(){ var b = J('bsBest'), r = {cadet: 'Cadet', ensign: 'Ensign', lieut: 'Lieutenant', captain: 'Captain', admiral: 'Admiral'}; return [['ranks', 'Ranks beaten', len(J('bsDone')), '/5']].concat(Object.keys(r).map(function(k){ return ['s-' + k, r[k] + ', fewest shots', b[k] || null, 'shots', 1]; })); },
  bloxorium: function(){ return [clears('bxDone10', 144), ['streak', 'Daily puzzles solved', len(J('bxDays')), 'days']]; },
  boggle: function(){ var b = J('boggleBests'), n = {4: 'Standard board', 5: 'Big board', 6: 'Super board', 7: 'Mega board'}; if (!b[4]) b[4] = N('boggleBest'); return Object.keys(n).map(function(k){ return ['b' + k, n[k], b[k] || null, '']; }); },
  bombit: function(){ var s = J('fzStory'); return [['score', 'High score', s.hi || null, ''], ['stage', 'Stages cleared', s.done ? 30 : s.open || null, '/30']]; },
  bricks: one('bbBest', 'High score'),
  capitals: function(){ return [].concat(places('cqBestMC', REG, 'mc', '', 15), places('cqBest', REG, 'ex', 'Expert: ', 15), places('cqBestMC', REG, 'mc', '', 0, 1), places('cqBest', REG, 'ex', 'Expert: ', 0, 1)); },
  chase: function(){ return [['levels', 'Levels cleared', len(J('crDone')) || N('crReached'), '/30']]; },
  chess: function(){ var b = J('chessBest'); return [['race', 'Puzzle race, solved', b.race || null, 'solved'], ['apoc', 'Three misses, solved', b.apoc || null, 'solved']]; },
  'chess-bots': function(){ var r = J('chessBotsRec'), v = vals(r); return [['beaten', 'Bots beaten', v.filter(function(x){ return x.w > 0; }).length || null, '/20'], ['wins', 'Games won', sum(v.map(function(x){ return x.w; })), 'wins']]; },
  chickenarmy: function(){ var s = J('cpStars'); return [['stars', 'Stars collected', sum(vals(s)), 'stars'], ['levels', 'Levels beaten', vals(s).filter(function(x){ return x > 0; }).length || null, 'levels'], ['march', 'Longest march', N('cpMarch'), 'farms']]; },
  chimp: function(){ var b = J('chimpBest'); return [['classic', 'Most numbers remembered', b.classic || null, 'numbers'], ['timed', 'Timed levels', b.timed || null, '/12']]; },
  chrono: function(){ var s = J('chbSave'), m = J('chbMedals'); return [['levels', 'Levels beaten', len(s.best), '/12'], ['stars', 'Stars collected', sum(vals(s.stars)), '/36'], ['medals', 'Medals', len(m.got), 'medals']]; },
  classictrivia: function(){ var b = J('ctBest'); return [['spin', 'Spin the Wheel, best score', at(b, 'spin', 'score'), ''], ['cat', 'Best score in one subject', top(Object.keys(b).filter(function(k){ return k !== 'spin'; }).map(function(k){ return b[k].score; })), '']]; },
  colourgate: function(){ var r = N('cgReached'); return [['levels', 'Levels cleared', r > 1 ? r - 1 : null, 'levels']]; },
  coreball: function(){ var r = N('cbReached'); return [['level', 'Level reached', r > 1 ? r : null, '/50']]; },
  crossword: function(){ var b = J('cwBest'), d = J('cwDailyStats'), s = {reg: 'Standard', 'afternoon-reg': 'The Reader', 'evening-reg': 'The Wordsmith', 'midnight-reg': 'The Word Wizard'}; return [['solved', 'Daily crosswords solved', d.solved || null, 'solved'], ['streak', 'Longest daily streak', d.max || null, 'days']].concat(Object.keys(s).map(function(k){ return ['t-' + k, s[k] + ', fastest', b[k] || null, 's', 1]; })); },
  cryptoquote: function(){ var b = J('cyBest'), s = J('cyStats'); return [['solved', 'Quotes cracked', s.solved || null, 'cracked'], ['streak', 'Longest daily streak', s.max || null, 'days']].concat(each(EMHX, function(k){ return ['t-' + k, cap(k) + ', fastest', b[k] || null, 's', 1]; })); },
  detective: function(){ return packs('dtDone2', []).map(function(x){ x[1] = 'Cases solved'; return x; }); },
  dontpressthebutton: function(){ return [['n', 'Times you pressed it', J('dbSave').n || null, 'presses']]; },
  dropfour: function(){ return wins('dfScore', {cpu0: 'Easy', cpu1: 'Medium', cpu2: 'Hard', cpu3: 'Expert'}, function(x){ return x[0]; }); },
  ebonykeys: function(){ var b = J('ekBest'); return [['arcade', 'Arcade, keys hit', b.arcade || null, 'keys'], ['zen', 'Zen, keys hit', b.zen || null, 'keys'], ['classic', 'Classic, fastest', b.classic || null, 'sec', 1]]; },
  findcountry: function(){ return places('wmBest', REG, 'r', ''); },
  findstate: function(){ var b = J('fuBest'); return Object.keys(STA).map(function(r){ var x = b[r] || b[r + '*']; return ['r' + r, STA[r], x ? x.score : null, x && x.max ? '/' + x.max : 'right']; }); },
  flags: function(){ return [].concat(places('fwBestMC', REG, 'mc', '', 15), places('fwBest', REG, 'ex', 'Expert: ', 15), places('fwBestMC', REG, 'mc', '', 0, 1), places('fwBest', REG, 'ex', 'Expert: ', 0, 1)); },
  flipside: function(){ return wins('fsScore', {novice: 'Novice', apprentice: 'Apprentice', strategist: 'Strategist', master: 'Master'}, function(x){ return x.w; }); },
  geotrivia: function(){ var b = J('gtBest'), n = {x: 'Around the World', e: 'Easy', m: 'Medium', h: 'Hard'}; return Object.keys(n).map(function(k){ return [k, n[k], at(b, k, 'score'), '']; }); },
  glimmer: function(){ var b = J('gmBest'), s = J('gmStars'); return [['rush', 'Rush, best score', b.rush || null, ''], ['zen', 'Zen, best score', b.zen || null, ''], ['levels', 'Levels cleared', len(s), '/30'], ['stars', 'Stars collected', sum(vals(s)), '/90']]; },
  go: function(){ var v = J('goRecord'); return [['wins', 'Games won', sum(vals(v).map(function(x){ return x.w; })), 'wins']].concat([9, 13, 19].map(function(n){ return ['w' + n, n + ' by ' + n + ' board, wins', sum(Object.keys(v).filter(function(k){ return k.indexOf(n + '-') === 0; }).map(function(k){ return v[k].w; })), 'wins']; })); },
  looseends: function(){ var d = J('leDone'); return [clears('leDone', 150, 'Boards solved'), ['stars', 'Perfect boards', vals(d).filter(function(x){ return x[1]; }).length || null, 'perfect']]; },
  gridlock: function(){ return [clears('gridBest2', 250, 'Puzzles solved')]; },
  hangman: function(){ var s = J('hmStats'); return [['wins', 'Words saved', sum(vals(s).map(function(x){ return x.w; })), 'words']].concat(each(EMH, function(k){ return ['s-' + k, cap(k) + ', longest streak', at(s, k, 'b') || null, 'in a row']; })); },
  hitthenumber: function(){ return [['race', 'Race, best score', N('hnBest'), ''], ['hits', 'Numbers hit', sum(vals(J('hnStats')).map(function(x){ return x.hit; })), 'hit']]; },
  impossible: function(){ var r = N('tgiReached'), b = J('tgiBest'); return [['level', 'Level reached', r ? r + 1 : null, '/15'], ['fails', 'Fewest fails in a full run', b.fails != null ? b.fails : null, 'fails', 1]]; },
  kakuro: function(){ return packs('kakuroDone', EMHX); },
  killersudoku: function(){ return packs('killersudokuDone', EMHX); },
  legionofarrows: function(){ var b = J('loaBest'), s = J('loaStars'); return [['score', 'Last Legion, best score', b.score || null, ''], ['wave', 'Last Legion, best wave', b.wave || null, 'waves'], ['stars', 'Stars collected', sum(vals(s)), '/60'], ['levels', 'Battles won', len(s), '/20']]; },
  marauders: one('marHigh', 'High score'),
  masyu: function(){ return packs('masyuDone', EMHX); },
  starbattle: function(){ return packs('starbattleDone', EMHX); },
  mortarlogic: function(){ return packs('mortarlogicDone', EMHX); },
  bridges: function(){ return packs('bridgesDone', EMHX); },
  mathcrossword: function(){ return packs('mxDone', EMHX, 1); },
  mathtest: function(){ var b = J('mmBest'), o = []; ['sprint', 'survival'].forEach(function(m){ EMH.concat('genius').forEach(function(l){ o.push([m + '-' + l, cap(m) + ', ' + l, top(Object.keys(b).filter(function(k){ return k.indexOf(m + '|' + l + '|') === 0; }).map(function(k){ return b[k]; })), m === 'sprint' ? '' : 'solved']); }); }); return o; },
  matrix: one('pxBest', 'Best result', 'IQ points'),
  memory: function(){ var b = J('memoryBestScore'); return ['4 by 3', '4 by 4', '5 by 4', '6 by 4', '6 by 5', '6 by 6'].map(function(n, i){ return ['b' + i, n + ' cards', b[i] || null, '']; }).reverse(); },
  minesweeper: function(){ var b = J('mineBest'), k = Object.keys(b).map(Number).filter(function(x){ return x > 0; }); return [['level', 'Hardest board cleared', top(k), 'level']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function(n){ return ['t' + n, 'Level ' + n + ', fastest', b[n] || null, 's', 1]; })); },
  minotaur: function(){ var s = J('mtStars'); return [['levels', 'Mazes escaped', len(s), '/12'], ['stars', 'Stars collected', sum(vals(s)), '/36']]; },
  motomania: function(){ var c = J('moCups'), w = 0; vals(c).forEach(function(x){ vals(x).forEach(function(y){ if (y && y.p === 1) w++; }); }); return [['cups', 'Cups won', w || null, 'cups']].concat(Object.keys(TRACK).map(function(k){ return ['t-' + k, TRACK[k] + ', best time', N('moBest2_' + k), 'lap', 1]; })); },
  movies: function(){ var b = J('mvBest'), n = {pixar: 'Pixar Movies', mcu: 'Marvel Cinematic Universe', disney: 'Disney Animated Movies', bestpic: 'Best Picture Winners', bond: 'James Bond Films', starwars: 'Star Wars Movies', wizard: 'Wizarding World', fast: 'Fast & Furious', nolan: 'Christopher Nolan Films', jurassic: 'Jurassic Park & World', middle: 'Middle-earth Movies', spidey: 'Spider-Man Movies'}; return [['total', 'Movies named', sum(vals(b).map(function(x){ return x.score; })), 'movies']].concat(Object.keys(n).map(function(k){ return [k, n[k], at(b, k, 'score'), 'named']; })); },
  namecountry: function(){ return [['pts', 'Countries named', J('ncBest2').pts || null, 'named']]; },
  nback: one('nbBest', 'Highest N passed', '-back'),
  'cogni-test': function(){ var b = J('ebBest'), e = b.ev || {}, n = {count: 'Particle Count', half: 'Bisection', time: 'Time Sense', colour: 'Colour Recall', angle: 'Beam Angle', motion: 'Hidden Motion', pitch: 'Pitch Match', balance: 'Centre of Mass', fill: 'Fill Level', place: 'Position Recall', area: 'Equal Area', pulse: 'Internal Rhythm'}; return [['five', 'Best five tests', b.five || null, '/500'], ['all', 'Full Assessment', b.all || null, '/1200']].concat(Object.keys(n).map(function(k){ return ['e-' + k, n[k], e[k] == null ? null : e[k], '/100']; })); },
  nextnum: function(){ var b = J('wnBest'); return [['sprint', 'Sprint, best score', b.sprint || null, ''], ['survival', 'Survival, solved', b.survival || null, 'solved']]; },
  numbers: one('nmBest', 'Longest number', 'digits'),
  pacific: one('pa-high', 'High score'),
  pattern: one('pmBest', 'Best level', 'levels'),
  perfectstop: one('psBest', 'Best score'),
  pipes: function(){ var s = J('plStars2'); return [['levels', 'Levels cleared', len(s), '/100'], ['stars', 'Stars collected', sum(vals(s)), '/300']]; },
  punchline: function(){ var b = J('npBest'); return [['total', 'Punchlines you got right', sum(vals(b).map(function(x){ return x.score; })), '/280']]; },
  quickdraw: function(){ return [['best', 'Fastest draw', N('qdBest'), 'ms', 1], ['wins', 'Duels won', sum(vals(J('qdWins'))), 'wins']]; },
  rally: function(){ return [['rally', 'Longest rally', N('nrRally'), 'hits']].concat(wins('nrStats', {easy: 'Easy', medium: 'Medium', hard: 'Hard', insane: 'Insane'}, function(x){ return x.w; })); },
  reaction: function(){ return [['react', 'Fastest average', J('spdBest').react || null, 'ms', 1]]; },
  realorfake: function(){ var b = J('rfBest'); return [['three', 'Three strikes, best run', top(Object.keys(b).filter(function(k){ return !k.indexOf('three'); }).map(function(k){ return b[k]; })), 'right'], ['ten', 'Ten questions', top(Object.keys(b).filter(function(k){ return !k.indexOf('ten'); }).map(function(k){ return b[k]; })), '/10']]; },
  scavenger: function(){ return [['score', 'High score', N('ssHigh'), ''], ['level', 'Level reached', N('ssReached'), '/33']]; },
  scribble: function(){ return [['best', 'Farthest climb', N('ddBest'), 'm']]; },
  sequence: one('sqBest', 'Best level', 'levels'),
  skyshield: function(){ return [['score', 'High score', N('skyBest'), ''], ['wave', 'Best wave', N('skyBestWave'), 'waves']]; },
  sliding: function(){ return [['levels', 'Pictures finished', N('slideDone'), 'pictures']]; },
  snake: one('snakeBest', 'Best score'),
  sodajet: function(){ return [['best', 'Longest flight', N('sjBest'), 'm']]; },
  sokoban: function(){ return [clears('sokobanDone3', 144)]; },
  solitaire: function(){ var s = J('solStats'), a = s.d1 || {}, b = s.d3 || {}; return [['score', 'Best score', top([a.bestScore || 0, b.bestScore || 0]) || null, ''], ['won', 'Games won', (a.won || 0) + (b.won || 0) || null, 'wins'], ['t1', 'Draw 1, fastest win', a.best || null, 's', 1], ['t3', 'Draw 3, fastest win', b.best || null, 's', 1]]; },
  speedtests: function(){ var b = J('spdBest'), o = []; ['click', 'space'].forEach(function(m){ [10, 5, 1, 15, 30, 60, 100].forEach(function(d){ o.push([m + d, (m === 'click' ? 'Clicks' : 'Space bar presses') + ' in ' + d + (d === 1 ? ' second' : ' seconds'), b[m + d] || null, m === 'click' ? 'clicks' : 'presses']); }); }); return o; },
  spelling: function(){ var b = J('sbBest'); return ['hard', 'medium', 'easy'].map(function(k){ return [k, cap(k) + ', best score', at(b, k, 'score') || null, '']; }); },
  stackfall: function(){ return [['marathon', 'Marathon, best score', N('sfBestMarathon'), ''], ['blitz', 'Blitz, best score', N('sfBestBlitz'), ''], ['sprint', 'Sprint, 40 rows', N('sfBestSprint'), 'lap', 1]]; },
  stateflags: function(){ return [].concat(places('sfBestMC', STA, 'mc', '', 0, 1), places('sfBest', STA, 'ex', 'Expert: ', 0, 1)); },
  stickbridge: one('stbBest', 'Best score'),
  stickmanofgod: function(){ var b = J('sogBest'); return [['score', 'Best score', b.score || null, ''], ['wave', 'Best wave', b.wave || null, 'waves']]; },
  stroop: function(){ var b = J('sxBest'); return ['hard', 'medium', 'easy'].map(function(k){ return [k, cap(k) + ', best score', b[k] > 0 ? b[k] : null, '']; }); },
  sudoku: function(){ var b = J('sudokuBest'); return ['hard', 'medium', 'easy'].map(function(k){ return ['t-' + k, cap(k) + ', fastest', b[k] || null, 's', 1]; }); },
  suguru: function(){ return packs('sgDone', EMHX.concat('master')); },
  terd: one('terdBest', 'Best score'),
  tictactoe: function(){ return wins('ttScore', {easy: 'Easy', medium: 'Medium', hard: 'Never loses'}, function(x){ return x.X; }); },
  tower: function(){ var b = J('thBest'); return [['discs', 'Tallest tower moved', top(Object.keys(b).map(Number)), 'discs']].concat([3, 4, 5, 6, 7, 8, 9, 10].map(function(n){ return ['m' + n, n + ' discs, fewest moves', at(b, n, 'm'), 'moves', 1]; })); },
  typing: function(){ var b = J('typing60Best'); return [['wpm', 'Words per minute', b.wpm || null, 'WPM'], ['cpm', 'Letters per minute', b.cpm || null, 'CPM']]; },
  vault: function(){ var s = J('vcStats'); return [['won', 'Vaults cracked', sum(vals(s).map(function(x){ return x.w; })), 'cracked'], ['streak', 'Longest streak', top(vals(s).map(function(x){ return x.bstr || 0; })) || null, 'in a row']].concat(Object.keys(s).filter(function(k){ return /^[a-z]+$/.test(k); }).map(function(k){ return ['g-' + k, cap(k) + ', fewest guesses', s[k].best || null, 'guesses', 1]; })); },
  verbal: one('vmBest', 'Words remembered', 'words'),
  wobblywaiter: function(){ var b = J('wwBest'); return [['hard', 'Dad’s shoes', at(b, 'hard', 'd') || null, 'm'], ['normal', 'Work shoes', at(b, 'normal', 'd') || null, 'm'], ['easy', 'Sensible shoes', at(b, 'easy', 'd') || null, 'm']]; },
  wordless: function(){ var s = J('wlStats'), v = vals(s), f = null; v.forEach(function(x){ (x.dist || []).some(function(n, i){ if (n > 0){ f = f == null ? i + 1 : Math.min(f, i + 1); return true; } }); }); return [['won', 'Words found', sum(v.map(function(x){ return x.won; })), 'words'], ['streak', 'Longest streak', top(v.map(function(x){ return x.max || 0; })) || null, 'in a row'], ['guess', 'Fewest guesses', f, 'guesses', 1]]; },
  gettingwarmer: function(){ var s = J('gwStats'), o = [s.daily, s.free].filter(Boolean), b = o.map(function(x){ return x.best; }).filter(Boolean); return [['best', 'Fewest guesses', b.length ? Math.min.apply(null, b) : null, 'guesses', 1], ['won', 'Words found', sum(o.map(function(x){ return x.won; })), 'found']]; },
  riddles: function(){ var d = J('rdDone'), n = 0, k; for (k in d) if (d[k] < 3) n++; return [['solved', 'Riddles solved', n || null, ''], ['days', 'Most days in a row', J('rdDay').best || null, '']]; },
  rarewords: function(){ var b = J('rwBest'); return [['daily', 'Best daily board', b.daily || null, ''], ['free', 'Best random board', b.free || null, '']]; },
  findthecriminals: function(){ var s = J('fcStats'), n = J('fcNum'), k = 0; for (var i in n) if (n[i] && n[i].end) k++; return [['num', 'Numbered cases solved', k || null, ' of 30'], ['run', 'Daily cases solved in a row', s.max || null, '']]; },
  groupsoffour: function(){ var s = J('gfStats'), n = J('gfNum'), k = 0; for (var i in n) if (n[i] && n[i].end === 'won') k++; return [['num', 'Numbered puzzles solved', k || null, ' of 20'], ['run', 'Daily puzzles solved in a row', s.max || null, '']]; },
  rhymeriddles: function(){ var b = J('rrBest'); return [['daily', 'Best daily five', b.daily || null, ''], ['clock', 'Most solved in two minutes', b.clock || null, '']]; },
  closestsynonym: function(){ var b = J('csBest'); return [['daily', 'Best daily five', b.daily || null, ''], ['free', 'Best endless five', b.free || null, '']]; },
  wordsmith: function(){ var v = vals(J('wwrRec')); return [['hi', 'Highest score in a game', top(v.map(function(x){ return x.hi || 0; })) || null, ''], ['wins', 'Games won', sum(v.map(function(x){ return x.w; })), 'wins'], ['foes', 'Opponents beaten', v.filter(function(x){ return x.w > 0; }).length || null, 'beaten']]; },
  zigzag: one('zzBest', 'Best score')
};
Object.keys(QZ).forEach(function(k){ G[(k === 'movies' ? 'movie' : k) + '-quizzes'] = quiz(k); });
window.TL_SCORES = G;
/* 1234.5 and 's' -> "20:34" */
window.TL_SHOW = function(v, f){
  var num = function(x){ x = Math.round(x * 100) / 100; return x.toLocaleString('en-US'); }, p = function(x){ return (x < 10 ? '0' : '') + x; };
  if (f === 's'){ v = Math.round(v); return (v >= 3600 ? Math.floor(v / 3600) + ':' + p(Math.floor(v / 60) % 60) : Math.floor(v / 60)) + ':' + p(v % 60); }
  if (f === 'lap'){ var m = Math.floor(v / 60), s = v - m * 60; return m + ':' + (s < 9.995 ? '0' : '') + s.toFixed(2); }
  if (f === '%') return Math.round(v) + '%'; if (!f) return num(v); if (f.charAt(0) === '/') return num(v) + ' / ' + f.slice(1); if (f === '-back') return v + '-back'; if (f === 'level') return 'Level ' + v;
  if (v === 1) f = {wins: 'win', words: 'word', levels: 'level', days: 'day', rounds: 'round', cups: 'cup', stars: 'star', waves: 'wave', farms: 'farm', medals: 'medal', presses: 'press', times: 'time', zombies: 'zombie', fails: 'fail', hits: 'hit', keys: 'key', pictures: 'picture', movies: 'movie', guesses: 'guess'}[f] || f;
  return num(v) + ' ' + f;
};
})();
