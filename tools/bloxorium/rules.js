/* Loads the game's own rules (the block between @@RULES-START and @@RULES-END in js/bloxorium.js)
   so the level tools always use exactly the same physics as the game. */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../../js/bloxorium.js'), 'utf8');
const a = src.indexOf('/* @@RULES-START'), b = src.indexOf('/* @@RULES-END');
if (a < 0 || b < 0) throw new Error('rules markers not found in js/bloxorium.js');
const body = src.slice(a, b);
const R = new Function(body + '\nreturn {K, K3, compile, initial, move, solve, stKey, bridgeBits, groundTop, vox, bottoms, LEN};')();
/* the current LEVELS array from the game */
R.gameLevels = () => new Function(src.slice(0, src.indexOf('];') + 2) + '\nreturn LEVELS;')();
module.exports = R;
