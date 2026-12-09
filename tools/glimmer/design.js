/* The 30 Journey levels, before tuning. tune.js plays each one many times with a simulated player and sets
   the number of moves and the 2- and 3-star scores, then writes js/glimmer-levels.js.
   Layout: '.' gem, ' ' no cell, 'd'/'D' dust (1/2 layers), 'r'/'R' rock (1/2 hits), 'c' chained gem, 'e' chained gem on dust.
   Colours: 0 ruby, 1 sapphire, 2 emerald, 3 topaz, 4 amethyst, 5 aquamarine.
   pass: how often the simulated player should win with the moves given (the difficulty curve). */
const F = '........';
module.exports = [
  /* ---- Crystal Caves: learn to match, then dust ---- */
  {name: 'First sparkle', colors: 5, goals: {collect: {0: 12}}, layout: [F, F, F, F, F, F, F, F], pass: .99},
  {name: 'Blue and gold', colors: 5, goals: {collect: {1: 18, 3: 18}}, layout: [F, F, F, F, F, F, F, F], pass: .96},
  {name: 'The gem window', colors: 5, goals: {score: 4000}, layout: [' ...... ', F, F, F, F, F, F, ' ...... '], pass: .93},
  {name: 'Dusty floor', colors: 5, goals: {dust: true}, layout: [F, F, '..dddd..', '..dddd..', '..dddd..', '..dddd..', F, F], pass: .9},
  {name: 'Crossroads', colors: 5, goals: {collect: {2: 24, 4: 24}}, layout: ['  ....  ', '  ....  ', F, F, F, F, '  ....  ', '  ....  '], pass: .86},
  {name: 'Dust ring', colors: 5, goals: {dust: true}, layout: [F, '.dddddd.', '.d....d.', '.d....d.', '.d....d.', '.d....d.', '.dddddd.', F], pass: .82},
  {name: 'Deep dust', colors: 5, goals: {dust: true, collect: {0: 15}}, layout: [F, F, F, '..DDDD..', '..DDDD..', F, F, F], pass: .78},
  {name: 'Hourglass', colors: 5, goals: {score: 5000}, layout: [F, ' ...... ', '  ....  ', '   ..   ', '  ....  ', ' ...... ', F, F], pass: .74},
  {name: 'The cave floor', colors: 5, goals: {dust: true, collect: {4: 20}}, layout: [F, F, F, F, 'dddddddd', 'dddddddd', 'dddddddd', F], pass: .7},
  {name: 'Crystal heart', colors: 5, goals: {dust: true}, layout: [' DD  DD ', 'DDDDDDDD', 'DDdddDDD', '.DDddDD.', '..DDDD..', '...DD...', F, F], pass: .64},
  /* ---- Ember Vein: rocks (break them with a match next to them, or a special) ---- */
  {name: 'Loose rocks', colors: 5, goals: {rocks: true}, layout: ['r..rr..r', F, F, '..r..r..', '...rr...', F, F, 'r......r'], pass: .92},
  {name: 'Rubble', colors: 5, goals: {rocks: true, collect: {1: 20}}, layout: [F, 'r......r', F, '..rrrr..', F, F, 'r......r', F], pass: .86},
  {name: 'Hard rock', colors: 5, goals: {rocks: true}, layout: ['RR....RR', F, F, F, F, F, F, F], pass: .82},
  {name: 'Dust and stone', colors: 5, goals: {rocks: true, dust: true}, layout: [F, '.r....r.', '..rrrr..', '.rddddr.', '.rddddr.', '..rrrr..', '.r....r.', F], pass: .78},
  {name: 'Six colours', colors: 6, goals: {collect: {0: 20, 2: 20}}, layout: [F, F, F, F, F, F, F, F], pass: .74},
  {name: 'The narrows', colors: 5, goals: {rocks: true, collect: {2: 18}}, layout: ['.. .. ..', '.. .. ..', 'r.Rr.R.r', F, F, '.r.RR.r.', F, 'r.r..r.r'], pass: .72},
  {name: 'Deep seam', colors: 5, goals: {dust: true, collect: {3: 25}}, layout: [F, F, F, F, 'DDDDDDDD', 'DDDDDDDD', F, F], pass: .68},
  {name: 'Cave-in', colors: 6, goals: {rocks: true, dust: true, collect: {4: 15}}, layout: ['rRrRrRrR', F, F, F, F, 'dddddddd', 'dddddddd', F], pass: .64},
  {name: 'Ember rush', colors: 6, goals: {score: 6000}, layout: [' ...... ', F, F, F, F, F, F, ' ...... '], pass: .6},
  {name: 'The forge', colors: 6, goals: {rocks: true, dust: true}, layout: ['.R.RR.R.', '.DDDDDD.', 'RDDDDDDR', '.DDDDDD.', '.DDDDDD.', 'RDDDDDDR', '.DDDDDD.', '.R.RR.R.'], pass: .56},
  /* ---- Deep Glimmer: chained gems (match them, or hit them with a special, to break the chain) ---- */
  {name: 'Chained', colors: 5, goals: {chains: true}, layout: [F, F, F, 'cccccccc', F, F, F, F], pass: .9},
  {name: 'Locked treasure', colors: 5, goals: {chains: true, collect: {2: 20}}, layout: [F, '.cc..cc.', '.cc..cc.', F, F, '.cc..cc.', '.cc..cc.', F], pass: .84},
  {name: 'Buried chains', colors: 5, goals: {chains: true, dust: true}, layout: [F, F, 'eeeeeeee', 'dddddddd', 'dddddddd', 'eeeeeeee', F, F], pass: .78},
  {name: 'Rock and chain', colors: 5, goals: {chains: true, rocks: true}, layout: ['r.r..r.r', F, 'cc....cc', 'cc.rr.cc', 'cc.rr.cc', 'cc....cc', F, F], pass: .74},
  {name: 'The glimmer gate', colors: 5, goals: {chains: true, dust: true}, layout: ['  .cc.  ', ' ..cc.. ', '........', 'ccdeedcc', 'ccdeedcc', '........', ' ..cc.. ', '  .cc.  '], pass: .7},
  {name: 'Gem hoard', colors: 6, goals: {collect: {1: 30, 4: 30, 5: 30}}, layout: [F, F, F, F, F, F, F, F], pass: .66},
  {name: 'Iron vault', colors: 5, goals: {chains: true, rocks: true}, layout: ['r......r', '..cccc..', '..c..c..', F, F, '..c..c..', '..cccc..', 'R.r..r.R'], pass: .62},
  {name: 'Bedrock', colors: 5, goals: {dust: true}, layout: [' dddddd ', 'dddddddd', 'dd.DD.dd', 'dD....Dd', 'dD....Dd', 'dd.DD.dd', 'dddddddd', ' dddddd '], pass: .58},
  {name: 'Everything at once', colors: 6, goals: {chains: true, rocks: true, dust: true}, layout: ['r..rr..r', '.e....e.', '..dddd..', 'r.dDDd.r', 'r.dDDd.r', '..dddd..', '.e....e.', 'r..rr..r'], pass: .55},
  {name: 'The Glimmer Heart', colors: 5, goals: {chains: true, rocks: true, dust: true, collect: {0: 16}}, layout: ['r..  ..r', '.c.ee.c.', '........', ' .dDDd. ', ' .dDDd. ', '........', '.c....c.', 'R..  ..R'], pass: .5}
];
