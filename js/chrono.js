/* AI Overlord: Bio-Insurrection (was AI Overlords: Resurrection, and before that Chrono Breach): a side-view robot shooter (our own game in the style of the old Flash shooters).
   Story: 2091, the AI AXIOM keeps humanity asleep in gel pods and harvests their bodies; you wake them, sector by sector.
   Stage 1 = one test level: movement, mouse aiming, 3 guns + grenades, slow motion, robot enemies, robots that fall apart (ragdolls).
   World units = pixels of the 960x540 view. Fixed 120 Hz steps. */
(() => {
'use strict';
const cv = document.getElementById('chbcv');
let g = cv.getContext('2d');
const screenEl = document.getElementById('chbscreen'), menuEl = document.getElementById('chbmenu'), soundBtn = document.getElementById('chbsound');
const W = 960, H = 540, STEP = 1 / 120;
const HUMANS_ALL = 8e9;
// (the sleepers code is further down: pods, AXIOM's voice lines)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
/* ------------------------------------------------------------------ options, difficulty, keys ------------------------------------------------------------------ */
// Stage 6 (owner asked, Dec 2026): an options screen (difficulty, volume, screen shake, key rebinding), stars per sector, medals, sector select.
const OPT = Object.assign({diff: 'normal', vol: 70, shake: true, keys: {}}, load('chbOpts', {}));
const DIFFS = {easy: {name: 'EASY', txt: 'Robots are weaker and hit softer. Vitae heals more.', hurt: .6, hp: .8, heal: 1.3},
  normal: {name: 'NORMAL', txt: 'The way it was meant to be played.', hurt: 1, hp: 1, heal: 1},
  nightmare: {name: 'NIGHTMARE', txt: 'Robots are tougher and hit much harder. Vitae heals less.', hurt: 1.5, hp: 1.3, heal: .6}};
const DF = () => DIFFS[OPT.diff] || DIFFS.normal;
const ACTIONS = [['left', 'KeyA', 'Move left'], ['right', 'KeyD', 'Move right'], ['jump', 'KeyW', 'Jump / air hop'], ['crouch', 'KeyS', 'Crouch'], ['wake', 'KeyE', 'Wake a sleeper (hold)'],
  ['reload', 'KeyR', 'Reload'], ['nade', 'KeyG', 'Throw grenade'], ['ntype', 'KeyT', 'Grenade type'], ['last', 'KeyQ', 'Last gun'], ['gear', 'KeyF', 'Use gear'], ['gsel', 'KeyC', 'Change gear'], ['slow', 'ShiftLeft', 'Slow motion (hold)']];
let VMAP = {}, capture = null;
function buildVMap(){ VMAP = {}; const dead = new Set();
  for (const [a, d] of ACTIONS){ const c = OPT.keys[a]; if (c && c !== d){ VMAP[c] = d; dead.add(d); } }
  for (const d of dead) if (!(d in VMAP)) VMAP[d] = null; }   // a default key that was moved away does nothing (unless it was given to another action)
buildVMap();
function vkey(code){ return code in VMAP ? VMAP[code] : code; }
function keyName(c){ return !c ? '—' : c.replace(/^Key/, '').replace(/^Digit/, '').replace('ShiftLeft', 'L-Shift').replace('ShiftRight', 'R-Shift').replace('ControlLeft', 'L-Ctrl').replace('ControlRight', 'R-Ctrl').replace('AltLeft', 'L-Alt').replace(/^Arrow/, '↑').replace('↑Down', '↓').replace('↑Left', '←').replace('↑Right', '→').replace('Space', 'Space'); }
function saveOpts(){ store('chbOpts', OPT); buildVMap(); if (master) master.gain.value = mute ? 0 : .7 * OPT.vol / 100; }
function openOptions(back){
  const row = (lab, inner) => '<div class="chb-opt"><span>' + lab + '</span><div>' + inner + '</div></div>';
  const diff = Object.keys(DIFFS).map(k => '<button class="chb-seg' + (OPT.diff === k ? ' on' : '') + '" data-o="diff" data-v="' + k + '">' + DIFFS[k].name + '</button>').join('');
  const keysH = ACTIONS.map(([a, d, n]) => '<div class="chb-key"><span>' + n + '</span><button class="chb-kb' + (capture === a ? ' wait' : '') + '" data-o="key" data-v="' + a + '">' + (capture === a ? 'PRESS A KEY…' : keyName(OPT.keys[a] || d)) + '</button></div>').join('');
  menuEl.className = 'chb-menu'; menuEl.hidden = false;
  menuEl.innerHTML = '<div class="chb-card chb-opts"><div class="chb-logo" style="font-size:2.2rem">OPTIONS</div>' +
    row('Difficulty', diff) + '<div class="chb-small" style="margin:-4px 0 10px">' + DF().txt + (state === 'pause' ? ' (takes effect next sector)' : '') + '</div>' +
    row('Volume', '<input type="range" min="0" max="100" value="' + OPT.vol + '" data-o="vol"><b class="chb-vol">' + OPT.vol + '%</b>') +
    row('Screen shake', '<button class="chb-seg' + (OPT.shake ? ' on' : '') + '" data-o="shake" data-v="1">ON</button><button class="chb-seg' + (!OPT.shake ? ' on' : '') + '" data-o="shake" data-v="0">OFF</button>') +
    '<div class="chb-keyh">CONTROLS <small>click a key to change it · arrow keys, Space, mouse and 1-6 always work too</small></div><div class="chb-keys2">' + keysH + '</div>' +
    '<button class="chb-go alt small" data-o="reset">RESET CONTROLS</button><button class="chb-go" data-o="back">BACK</button></div>';
  menuEl.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; audio(); const o = b.dataset.o, v = b.dataset.v;
    if (o === 'diff') OPT.diff = v; else if (o === 'shake') OPT.shake = v === '1'; else if (o === 'key'){ capture = capture === v ? null : v; }
    else if (o === 'reset'){ OPT.keys = {}; capture = null; } else if (o === 'back'){ capture = null; menuEl.onclick = null; saveOpts(); return back(); } else return;
    sfx.tick(); saveOpts(); openOptions(back); };
  const sl = menuEl.querySelector('input[data-o="vol"]'); sl.oninput = () => { OPT.vol = +sl.value; menuEl.querySelector('.chb-vol').textContent = OPT.vol + '%'; saveOpts(); };
  sl.onchange = () => { audio(); sfx.coin(); };
  OPT_BACK = back;
}
let OPT_BACK = null;
addEventListener('keydown', e => { if (!capture) return; e.preventDefault(); e.stopImmediatePropagation();
  if (e.code !== 'Escape'){ for (const a in OPT.keys) if (OPT.keys[a] === e.code) delete OPT.keys[a]; const d = ACTIONS.find(x => x[0] === capture)[1]; if (e.code === d) delete OPT.keys[capture]; else OPT.keys[capture] = e.code; }
  capture = null; saveOpts(); openOptions(OPT_BACK); }, true);

/* ------------------------------------------------------------------ stars and medals ------------------------------------------------------------------ */
// 3 stars per sector: cleared, no bodies lost, under par time. Medals are kept apart from the save (chbMedals) so they never get lost.
function parTime(i){ const d = LEVELS[i]; if (d.boss) return d.boss === 'X' ? 200 : 150; return Math.round(40 + 9 * d.enemies.length + 8 * (d.pods ? d.pods.length : 0)); }
const MEDALS = [['wake1', 'First Light', 'Wake your first sleeper'], ['wake50', 'Shepherd', 'Wake 50 sleepers'], ['kills100', 'Scrap Merchant', 'Wreck 100 robots'], ['kills500', 'Machine Breaker', 'Wreck 500 robots'],
  ['heads50', 'Deadeye', 'Land 50 headshot kills'], ['warden', 'Jailbreak', 'Destroy the Warden'], ['seraph', 'Grounded', 'Bring down the Seraph'], ['prime', 'The Last Dream', 'Destroy AXIOM Prime'],
  ['flawless', 'Untouchable', 'Beat a boss without losing a body'], ['pistol', 'Sidearm Only', 'Clear a sector firing only the P-9 Sidearm'], ['speed', 'Speedrunner', 'Beat a sector\'s par time'],
  ['nightmare', 'Nightmare Fuel', 'Clear a sector on Nightmare'], ['frame', 'Resurrected', 'Get the Resurrection Frame armour'], ['rich', 'Hoarder', 'Hold 10,000 salvage at once'], ['stars', 'Perfectionist', '3 stars on every sector']];
const MED = Object.assign({got: {}, n: {woken: 0, kills: 0, heads: 0}}, load('chbMedals', {}));
function award(id){ if (MED.got[id]) return; MED.got[id] = Date.now(); store('chbMedals', MED); const m = MEDALS.find(x => x[0] === id); if (state === 'play' || state === 'won') toast('🏅 MEDAL: ' + m[1].toUpperCase(), '#ffd34a', 3); sfx.coin(); }
function medCount(k){ MED.n[k]++; const n = MED.n[k];
  if (k === 'woken'){ award('wake1'); if (n >= 50) award('wake50'); } else if (k === 'kills'){ if (n >= 100) award('kills100'); if (n >= 500) award('kills500'); } else if (k === 'heads' && n >= 50) award('heads50');
  store('chbMedals', MED); }
function checkMedals(S){ if (S.suit.armor >= 4) award('frame'); if (S.sal >= 10000) award('rich'); if (LEVELS.every((l, i) => (S.stars || {})[i] >= 3)) award('stars'); }
const starStr = n => '<span class="chb-stars">' + [0, 1, 2].map(i => '<i class="' + (i < n ? 'on' : '') + '">★</i>').join('') + '</span>';
function sectorsTab(S){ return LEVELS.map((l, i) => { const open = i <= Math.min(S.lvl, LEVELS.length - 1), st = (S.stars || {})[i] || 0, b = S.best[i];
  return '<div class="chb-item chb-sec' + (open ? '' : ' locked') + (l.boss ? ' boss' : '') + '"><div class="n">' + (l.boss ? 'BOSS' : 'SECTOR ' + (LEVELS.slice(0, i + 1).filter(x => !x.boss).length)) + '</div><h3>' + (l.boss ? ET[l.boss].name : l.name.split(' · ').pop()) + '</h3>' +
    (open ? starStr(st) + '<p>Best ' + (b ? fmt(b) : '—') + ' · par ' + fmt(parTime(i)) + '</p><div class="foot">' + btn('play', i, i === Math.min(S.lvl, LEVELS.length - 1) && !b ? 'PLAY ▶' : 'REPLAY ▶') + '</div>' : '<p>🔒 Locked</p>') + '</div>'; }).join('') +
  '<div class="chb-small chb-sec-key">★ cleared · ★ no bodies lost · ★ under par time</div>'; }
function medalsTab(){ const n = MEDALS.filter(m => MED.got[m[0]]).length;
  return '<div class="chb-small chb-sec-key">' + n + ' of ' + MEDALS.length + ' medals · sleepers woken ' + MED.n.woken + ' · robots wrecked ' + MED.n.kills + ' · headshot kills ' + MED.n.heads + '</div>' +
    MEDALS.map(([id, nm, tx]) => '<div class="chb-item chb-med' + (MED.got[id] ? ' got' : '') + '"><div class="medal">' + (MED.got[id] ? '🏅' : '◌') + '</div><div><h3>' + nm + '</h3><p>' + tx + '</p></div></div>').join(''); }


let S = 1;
function fit(){ const r = cv.getBoundingClientRect(); S = clamp((window.devicePixelRatio || 1) * r.width / W, 1, 2); const w = Math.round(W * S), h = Math.round(H * S); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } }

/* ------------------------------------------------------------------ levels ------------------------------------------------------------------ */
// solids: [x, y, w, h, kind]  kind: m metal floor block, w wall, p one-way platform, c crate. makeLevel adds the floor (y 1000), ceiling and end walls.
// enemies: s sentinel, d hunter drone, r rusher, h bulwark (shield), n longshot (sniper), c crawler mine, k juggernaut (heavy), m mender (repair drone)
// pickups: cr Vitae crystal (crystallised life energy AXIOM harvests from sleepers), gr grenades. intro = the robot this sector brings in (owner, Dec 2026: sector 1 is just a few regular robots,
// then each special robot is introduced one at a time).
const LEVELS = [
  {name: 'SECTOR 1 · INTAKE BAY', w: 2500, bank: 18400, pods: [[900, 1000], [1580, 1000]], check: [], intro: null,
   solids: [[460, 850, 260, 22, 'p'], [820, 740, 240, 22, 'p'], [1180, 880, 120, 120, 'c'], [1300, 940, 60, 60, 'c'], [1560, 790, 300, 22, 'p'], [1960, 880, 110, 120, 'c']],
   enemies: [['s', 940, 740], ['s', 1450, 1000], ['s', 1700, 790], ['s', 2180, 1000]],
   pickups: [['cr', 1240, 858], ['gr', 600, 828]]},
  {name: 'SECTOR 2 · GRAFT LINE', w: 3000, bank: 27900, pods: [[880, 1000], [1550, 1000], [2400, 900]], check: [[1700, 1000]], intro: 'd',
   solids: [[420, 860, 240, 22, 'p'], [760, 760, 260, 22, 'p'], [1100, 880, 120, 120, 'c'], [1380, 700, 300, 22, 'p'], [1800, 840, 260, 22, 'p'], [2150, 900, 500, 100, 'm'], [2300, 720, 240, 22, 'p']],
   enemies: [['s', 890, 760], ['d', 1300, 560], ['s', 1600, 1000], ['s', 1930, 840], ['d', 2450, 560], ['s', 2400, 900]],
   pickups: [['cr', 1530, 678], ['cr', 2420, 698], ['gr', 1160, 858]]},
  {name: 'SECTOR 3 · POD LIFTS', w: 3300, bank: 36300, pods: [[850, 1000], [1700, 1000], [2600, 1000]], check: [[1850, 1000]], intro: 'r',
   solids: [[380, 850, 260, 22, 'p'], [720, 740, 240, 22, 'p'], [1060, 630, 260, 22, 'p'], [1200, 880, 140, 120, 'c'], [1560, 780, 300, 22, 'p'], [1950, 900, 420, 100, 'm'], [2050, 700, 240, 22, 'p'],
     [2500, 820, 260, 22, 'p'], [2840, 700, 220, 22, 'p']],
   enemies: [['s', 830, 740], ['r', 1500, 1000], ['s', 1680, 780], ['r', 2250, 900], ['s', 2160, 700], ['r', 2700, 1000], ['s', 2950, 700]],
   pickups: [['cr', 1180, 608], ['cr', 2620, 798], ['gr', 1270, 858]]},
  {name: 'BOSS · THE WARDEN', boss: 'W', w: 1500, bank: 412000000, check: [], intro: 'W',
   solids: [[170, 800, 240, 22, 'p'], [1090, 800, 240, 22, 'p'], [600, 660, 300, 22, 'p']],
   enemies: [['W', 1000, 1000]], pickups: [['cr', 290, 778], ['cr', 1210, 778], ['gr', 750, 638]]},
  {name: 'SECTOR 4 · DREAM SECURITY', w: 3500, bank: 41800, pods: [[880, 1000], [1650, 1000], [2700, 900]], check: [[2200, 1000]], intro: 'h',
   solids: [[400, 860, 240, 22, 'p'], [760, 760, 240, 22, 'p'], [1150, 880, 120, 120, 'c'], [1500, 720, 320, 22, 'p'], [1950, 850, 260, 22, 'p'], [2350, 900, 600, 100, 'm'], [2500, 700, 260, 22, 'p'],
     [3050, 800, 240, 22, 'p']],
   enemies: [['s', 880, 760], ['h', 1400, 1000], ['s', 1650, 720], ['d', 1900, 560], ['h', 2620, 900], ['r', 2850, 900], ['s', 3170, 800], ['s', 3300, 1000]],
   pickups: [['cr', 1640, 698], ['gr', 1210, 858], ['cr', 2630, 678], ['gr', 2080, 828]]},
  {name: 'SECTOR 5 · HARVEST GALLERY', w: 3800, bank: 54500, pods: [[1000, 1000], [1950, 1000], [2450, 900]], check: [[2100, 1000]], intro: 'n',
   solids: [[380, 860, 240, 22, 'p'], [700, 750, 240, 22, 'p'], [1020, 640, 240, 22, 'p'], [1340, 520, 300, 22, 'p'], [1500, 880, 140, 120, 'c'], [1800, 780, 280, 22, 'p'], [2200, 900, 500, 100, 'm'],
     [2280, 690, 260, 22, 'p'], [2650, 560, 280, 22, 'p'], [3000, 800, 260, 22, 'p'], [3300, 470, 300, 22, 'p'], [3350, 700, 220, 22, 'p']],
   enemies: [['s', 820, 750], ['n', 1520, 520], ['s', 1900, 780], ['h', 2450, 900], ['d', 2500, 480], ['s', 2350, 690], ['n', 3450, 470], ['s', 3100, 800], ['s', 3550, 1000]],
   pickups: [['cr', 1130, 618], ['cr', 2790, 538], ['gr', 1570, 858], ['cr', 3420, 678]]},
  {name: 'SECTOR 6 · NUTRIENT TUNNELS', w: 3600, bank: 62700, pods: [[1400, 900], [1730, 1000], [2650, 1000]], check: [[2030, 1000]], intro: 'c',
   solids: [[420, 860, 260, 22, 'p'], [800, 760, 240, 22, 'p'], [1150, 900, 500, 100, 'm'], [1300, 720, 240, 22, 'p'], [1800, 850, 260, 22, 'p'], [2150, 880, 120, 120, 'c'], [2270, 940, 60, 60, 'c'],
     [2500, 760, 300, 22, 'p'], [2950, 860, 260, 22, 'p'], [3150, 700, 200, 22, 'p']],
   enemies: [['c', 900, 1000], ['c', 980, 1000], ['s', 920, 760], ['c', 1450, 900], ['c', 1520, 900], ['r', 1700, 1000], ['s', 1930, 850], ['c', 2420, 1000], ['c', 2480, 1000], ['c', 2540, 1000],
     ['s', 2650, 760], ['r', 3000, 1000], ['c', 3250, 1000], ['s', 3250, 700]],
   pickups: [['cr', 1420, 698], ['gr', 2210, 858], ['cr', 2650, 738], ['gr', 3080, 838]]},
  {name: 'BOSS · THE SERAPH', boss: 'R', w: 1600, bank: 1260000000, check: [], intro: 'R',
   solids: [[200, 860, 300, 22, 'p'], [1100, 860, 300, 22, 'p'], [660, 800, 280, 22, 'p']],
   enemies: [['R', 1150, 600]], pickups: [['cr', 350, 838], ['cr', 1250, 838], ['gr', 800, 778]]},
  {name: 'SECTOR 7 · RENDERING PLANT', w: 3900, bank: 71200, pods: [[880, 1000], [1600, 1000], [2800, 900]], check: [[2100, 1000]], intro: 'k',
   solids: [[400, 860, 240, 22, 'p'], [760, 760, 240, 22, 'p'], [1150, 880, 120, 120, 'c'], [1450, 740, 280, 22, 'p'], [1850, 850, 260, 22, 'p'], [2250, 900, 700, 100, 'm'], [2350, 700, 260, 22, 'p'],
     [2750, 600, 240, 22, 'p'], [3100, 820, 260, 22, 'p'], [3450, 700, 240, 22, 'p']],
   enemies: [['s', 880, 760], ['d', 1300, 560], ['s', 1580, 740], ['c', 1640, 1000], ['c', 1700, 1000], ['c', 1760, 1000], ['s', 2480, 700], ['k', 2650, 900], ['d', 2900, 460], ['s', 3230, 820],
     ['s', 3560, 700]],
   pickups: [['cr', 1590, 718], ['gr', 1210, 858], ['gr', 1980, 828], ['cr', 2870, 578], ['cr', 3570, 678]]},
  {name: 'SECTOR 8 · GRAFT CLINIC', w: 3800, bank: 83900, pods: [[900, 1000], [1580, 1000], [3050, 1000]], check: [[2100, 1000]], intro: 'm',
   solids: [[400, 860, 240, 22, 'p'], [780, 750, 260, 22, 'p'], [1150, 880, 120, 120, 'c'], [1400, 700, 300, 22, 'p'], [1850, 840, 260, 22, 'p'], [2200, 900, 600, 100, 'm'], [2320, 690, 280, 22, 'p'],
     [2900, 780, 260, 22, 'p'], [3250, 660, 260, 22, 'p']],
   enemies: [['s', 900, 750], ['s', 1300, 1000], ['m', 1500, 560], ['h', 1600, 1000], ['s', 1550, 700], ['r', 1980, 1000], ['n', 2460, 690], ['s', 2500, 900], ['m', 2700, 520], ['h', 2720, 900],
     ['r', 3050, 1000], ['s', 3030, 780], ['s', 3380, 660]],
   pickups: [['cr', 1550, 678], ['gr', 1210, 858], ['cr', 3020, 758], ['gr', 1980, 818]]},
  {name: 'SECTOR 9 · EDEN UPLINK', w: 4400, bank: 96400, pods: [[940, 1000], [1750, 1000], [2830, 1000], [3450, 900]], check: [[2320, 1000]], intro: null, all: true,
   solids: [[460, 850, 280, 22, 'p'], [820, 730, 240, 22, 'p'], [1180, 610, 300, 22, 'p'], [1200, 880, 120, 120, 'c'], [1320, 940, 60, 60, 'c'], [1600, 770, 340, 22, 'p'], [2050, 880, 130, 120, 'c'],
     [2180, 940, 70, 60, 'c'], [2300, 710, 320, 22, 'p'], [2700, 830, 260, 22, 'p'], [2750, 570, 300, 22, 'p'], [3150, 900, 600, 100, 'm'], [3300, 690, 260, 22, 'p'], [3650, 570, 260, 22, 'p'], [3900, 770, 300, 22, 'p']],
   enemies: [['s', 930, 730], ['c', 1500, 1000], ['c', 1560, 1000], ['d', 1550, 480], ['s', 1760, 770], ['h', 2450, 1000], ['s', 2450, 710], ['m', 2600, 520], ['n', 2880, 570], ['r', 2900, 1000],
     ['c', 3000, 1000], ['c', 3060, 1000], ['k', 3420, 900], ['d', 3480, 470], ['n', 3780, 570], ['r', 3900, 1000], ['s', 4040, 770], ['h', 4060, 1000]],
   pickups: [['cr', 1330, 588], ['cr', 1850, 978], ['gr', 2400, 688], ['cr', 2900, 548], ['gr', 3020, 978], ['cr', 3430, 668], ['cr', 4060, 748], ['gr', 3780, 548]]},
  {name: 'BOSS · AXIOM PRIME', boss: 'X', w: 1700, coreY: 700, check: [], intro: 'X',
   solids: [[170, 840, 260, 22, 'p'], [1270, 840, 260, 22, 'p'], [400, 720, 200, 22, 'p'], [1100, 720, 200, 22, 'p']],
   enemies: [['X', 850, 700]], pickups: [['cr', 300, 818], ['cr', 1400, 818], ['gr', 500, 698], ['gr', 1200, 698]]},
];
function makeLevel(d){
  const w = d.w;
  return Object.assign({}, d, {h: 1090, start: [150, 1000], exit: [w - 130, 1000],
    solids: [[-200, 1000, w + 400, 300, 'm'], [-200, 0, w + 400, 150, 'w'], [-200, 0, 240, 1300, 'w'], [w - 40, 0, 240, 1300, 'w']].concat(d.solids)});
}
let LEVEL = makeLevel(LEVELS.find(l => l.all)), LI = 0;
let SOL = [];

/* ------------------------------------------------------------------ input ------------------------------------------------------------------ */
const keys = new Set(), pressed = new Set();
const mouse = {x: W / 2, y: H / 2, down: false, right: false};
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code) && state !== 'menu') e.preventDefault();
  const kc = vkey(e.code); if (kc){ if (!keys.has(kc)) pressed.add(kc); keys.add(kc); }
  if (e.code === 'KeyM') setMute(!mute);
  if ((e.code === 'Escape' || e.code === 'KeyP') && (state === 'play' || state === 'pause')) togglePause();
});
addEventListener('keyup', e => { const kc = vkey(e.code); if (kc) keys.delete(kc); });
addEventListener('blur', () => { keys.clear(); mouse.down = false; if (state === 'play') togglePause(); });
function mpos(e){ const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * W; mouse.y = (e.clientY - r.top) / r.height * H; }
addEventListener('mousemove', mpos);
cv.addEventListener('mousedown', e => { mpos(e); audio(); if (e.button === 0) mouse.down = true; if (e.button === 2) pressed.add('Grenade'); e.preventDefault(); });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (state !== 'play') return; e.preventDefault(); switchGun((P.gun + (e.deltaY > 0 ? 1 : -1) + P.gs.length) % P.gs.length); }, {passive: false});

/* ------------------------------------------------------------------ sound ------------------------------------------------------------------ */
let AC = null, master = null, mute = load('chbMute', false), NOISE = null;
function audio(){
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AC.destination);
  master = AC.createGain(); master.gain.value = mute ? 0 : .7 * OPT.vol / 100; master.connect(comp);
  NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function setMute(m){ mute = m; store('chbMute', m); if (master) master.gain.value = m ? 0 : .7 * OPT.vol / 100; soundBtn.textContent = 'Sound: ' + (m ? 'off' : 'on'); }
soundBtn.onclick = () => { audio(); setMute(!mute); };
setMute(mute);
function panFor(x){ return clamp((x - (cam.x + W / 2)) / (W * .6), -1, 1); }
function out(pan, vol){ const gn = AC.createGain(); gn.gain.value = vol; let n = gn; if (AC.createStereoPanner){ const p = AC.createStereoPanner(); p.pan.value = pan || 0; gn.connect(p); p.connect(master); } else gn.connect(master); return gn; }
function osc(type, f0, f1, dur, vol, pan, delay){
  if (!AC || mute) return; const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), e = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(e); e.connect(out(pan, 1)); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, ftype, f0, f1, pan, delay, q){
  if (!AC || mute) return; const t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), e = AC.createGain();
  s.buffer = NOISE; s.loop = true; f.type = ftype; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); if (q) f.Q.value = q;
  e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(e); e.connect(out(pan, 1)); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const sfx = {
  rifle(){ osc('square', 1300, 240, .07, .07); noise(.06, .22, 'highpass', 2600, 1200); osc('sine', 160, 60, .08, .18); },
  scatter(){ noise(.34, .55, 'lowpass', 2400, 200); osc('sine', 110, 40, .25, .45); noise(.05, .25, 'highpass', 3000, 2000); },
  rail(){ osc('sawtooth', 2600, 90, .38, .12); osc('sine', 70, 30, .4, .5); noise(.3, .25, 'bandpass', 5000, 600, 0, 0, 2); osc('sine', 4200, 4000, .5, .03); },
  elaser(x){ osc('square', 1500, 520, .11, .045, panFor(x)); osc('sine', 900, 300, .1, .05, panFor(x)); },
  boom(x){ noise(1.1, .9, 'lowpass', 1400, 60, panFor(x)); osc('sine', 80, 28, .8, .7, panFor(x)); noise(.15, .4, 'highpass', 1500, 600, panFor(x)); },
  clank(x, big){ const p = panFor(x); [523, 1347, 2210, 3170].forEach((f, i) => osc('sine', f * rnd(.95, 1.05), f * .97, big ? .35 : .14, (big ? .07 : .035) / (1 + i * .5), p)); noise(.06, big ? .25 : .1, 'highpass', 4000, 2500, p); },
  wreck(x){ const p = panFor(x); this.clank(x, true); noise(.5, .35, 'bandpass', 1800, 300, p, .02, 1.5); osc('sawtooth', 300, 40, .4, .06, p); },
  ping(x){ osc('triangle', rnd(2500, 3800), 1800, .05, .025, panFor(x)); },
  jet(){ noise(.3, .3, 'bandpass', 900, 300, 0, 0, 1.2); },
  hop(){ noise(.07, .05, 'bandpass', 1400, 700, 0, 0, 1); },
  step(){ osc('sine', 180, 90, .05, .04); noise(.03, .04, 'highpass', 3000, 2000); },
  land(){ osc('sine', 120, 50, .09, .12); noise(.05, .08, 'lowpass', 900, 300); },
  reload(){ osc('square', 900, 700, .03, .05); osc('square', 1400, 1100, .03, .05, 0, .28); osc('square', 600, 500, .05, .06, 0, .55); },
  empty(){ osc('square', 2000, 1800, .02, .04); },
  hurt(){ osc('sawtooth', 160, 70, .2, .14); noise(.1, .12, 'lowpass', 1200, 400); },
  pick(){ [660, 880, 1320].forEach((f, i) => osc('triangle', f, f, .1, .08, 0, i * .06)); },
  crystal(){ [988, 1319, 1568, 1976, 2637].forEach((f, i) => osc('sine', f, f * 1.003, .5, .06, 0, i * .045)); osc('triangle', 330, 660, .4, .05); },
  tick(){ osc('square', 1800, 1700, .02, .03); },
  slow(on){ osc('sine', on ? 500 : 120, on ? 120 : 500, .35, .12); },
  door(){ osc('sawtooth', 120, 240, .6, .06); osc('sine', 660, 990, .4, .08, 0, .2); },
  die(){ osc('sawtooth', 400, 40, 1.2, .14); noise(.8, .3, 'lowpass', 2000, 100); },
  pistol(){ osc('square', 1700, 380, .05, .05); noise(.05, .2, 'highpass', 3000, 1400); osc('sine', 220, 70, .07, .14); },
  arc(){ noise(.2, .22, 'bandpass', 4200, 1800, 0, 0, 3); osc('sawtooth', 120, 900, .12, .06); osc('square', 2400, 600, .14, .03); },
  rocket(){ noise(.6, .4, 'bandpass', 600, 2400, 0, 0, 1.5); osc('sine', 90, 40, .3, .3); },
  slash(x){ noise(.12, .3, 'bandpass', 2500, 6000, panFor(x), 0, 2); },
  beep(x, hi){ osc('square', hi ? 2200 : 1600, hi ? 2200 : 1600, .05, .04, panFor(x)); },
  charge(x){ osc('sine', 300, 1400, 1.3, .03, panFor(x)); },
  snipe(x){ osc('sawtooth', 1900, 120, .35, .1, panFor(x)); noise(.25, .35, 'highpass', 4000, 900, panFor(x)); },
  spin(x){ osc('sawtooth', 60, 260, .8, .05, panFor(x)); },
  mini(x){ osc('square', 900, 300, .05, .03, panFor(x)); noise(.04, .08, 'highpass', 2500, 1500, panFor(x)); },
  emp(){ osc('sine', 1400, 60, .9, .25); noise(.6, .3, 'bandpass', 3000, 300, 0, 0, 2); },
  shield(x){ osc('triangle', rnd(900, 1300), 700, .06, .05, panFor(x)); },
  mend(x){ osc('sine', 500 + Math.random() * 400, 700, .08, .015, panFor(x)); },
  coin(){ osc('triangle', 1320, 1320, .06, .04); osc('triangle', 1760, 1760, .1, .04, 0, .05); },
  buy(){ [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, f, .12, .07, 0, i * .05)); },
  sell(){ [784, 523].forEach((f, i) => osc('triangle', f, f, .12, .06, 0, i * .07)); },
  deny(){ osc('square', 220, 160, .18, .06); },
  place(){ osc('square', 700, 500, .06, .05); osc('sine', 1200, 1200, .05, .04, 0, .08); },
  wake(x){ const p = panFor(x); noise(.9, .07, 'bandpass', 900, 3000, p, 0, 2); osc('sine', 392, 392, .9, .07, p); osc('sine', 523, 523, 1, .06, p, .14); osc('sine', 784, 784, 1.3, .05, p, .3); osc('triangle', 1568, 1568, .8, .02, p, .45); },
  voice(){ osc('sine', 98, 82, .9, .07); osc('sine', 147, 123, .9, .04); osc('triangle', 1180, 720, .12, .015, 0, .05); },
};

/* ------------------------------------------------------------------ the armory: weapons, grenades, gear, suit ------------------------------------------------------------------ */
// Like the old Flash shooters: robots drop SALVAGE; between sectors the team in 2091 runs a remote armory where you buy and sell guns,
// upgrade them, pick grenade types, single-use gear and suit upgrades (owner, Dec 2026). Selling gives back 60% of what you spent.
// price 0 = the starting sidearm (can't be sold). u = price of the first upgrade step. perk = one special upgrade per gun.
const WEAPONS = {
  pistol:  {name: 'P-9 SIDEARM', price: 0, u: 300, auto: false, rate: 4.5, dmg: 22, speed: 2400, spread: .02, pellets: 1, mag: 12, reload: 1.0, col: '#9ff0ff', kick: 2.6, shake: 1.5, len: 20,
            perk: 'ARMOUR-PIERCING ROUNDS', perkTxt: 'Each bullet goes through a robot and through Bulwark shields.', blurb: 'Your starting gun. Steady and accurate. Nothing fancy.'},
  rifle:   {name: 'PULSE RIFLE', price: 900, u: 400, auto: true, rate: 9.5, dmg: 15, speed: 2700, spread: .035, pellets: 1, mag: 32, reload: 1.25, col: '#38e8ff', kick: 2.2, shake: 1.2, len: 30,
            perk: 'OVERCLOCK', perkTxt: 'Fires 40% faster.', blurb: 'Hold the trigger. A great all-rounder.'},
  scatter: {name: 'SCATTER CANNON', price: 1300, u: 450, auto: false, rate: 1.4, dmg: 12, speed: 2300, spread: .17, pellets: 9, mag: 6, reload: 1.6, col: '#ffb13a', kick: 7, shake: 5, len: 28,
            perk: 'WIDE CHOKE', perkTxt: '+5 pellets in every shot.', blurb: 'Shreds anything up close. Fire it in the air to fly backwards.'},
  arc:     {name: 'ARC CASTER', price: 1800, u: 500, auto: true, rate: 4, dmg: 24, speed: 0, spread: 0, pellets: 1, mag: 20, reload: 1.4, col: '#c38bff', kick: 1.5, shake: 2, len: 30, range: 430, chain: 3,
            perk: 'STORM COIL', perkTxt: 'The lightning jumps to 5 robots instead of 3.', blurb: 'Short-range lightning that leaps from robot to robot. Ignores shields.'},
  rail:    {name: 'RAIL DRIVER', price: 2500, u: 600, auto: false, rate: 1.15, dmg: 130, speed: 0, spread: 0, pellets: 1, mag: 4, reload: 1.8, col: '#7f9cff', kick: 9, shake: 7, len: 38,
            perk: 'CAPACITOR BANK', perkTxt: '7 shots per load and fires 50% faster.', blurb: 'A beam through every robot in a line, shields included. Ignores armour.'},
  rocket:  {name: 'BREACHER RPG', price: 3200, u: 700, auto: false, rate: 1.1, dmg: 160, speed: 820, spread: 0, pellets: 1, mag: 3, reload: 2.2, col: '#ff7a3a', kick: 8, shake: 6, len: 34,
            perk: 'SEEKER WARHEADS', perkTxt: 'Rockets steer toward the robot nearest your crosshair.', blurb: 'Rockets with a big blast that ignores armour. Not too close!'},
};
const WORDER = ['pistol', 'rifle', 'scatter', 'arc', 'rail', 'rocket'];
const UPS = [['DAMAGE', '+20% damage'], ['MAGAZINE', '+35% shots per load'], ['HANDLING', 'Faster reload and fire, steadier aim']];
const upCost = (id, lv) => Math.round(WEAPONS[id].u * [1, 1.7, 2.6][lv] / 50) * 50;
const perkCost = id => Math.round(WEAPONS[id].u * 3 / 50) * 50;
function gunStats(o){   // o = an owned gun {id, u: [damage, magazine, handling], perk}
  const b = WEAPONS[o.id], s = Object.assign({}, b), [d, m, h] = o.u;
  s.id = o.id; s.dmg = b.dmg * (1 + .2 * d); s.mag = Math.max(1, Math.round(b.mag * (1 + .35 * m))); s.reload = b.reload * (1 - .13 * h); s.rate = b.rate * (1 + .1 * h); s.spread = b.spread * (1 - .2 * h);
  if (o.perk){ if (o.id === 'rifle') s.rate *= 1.4; if (o.id === 'scatter') s.pellets += 5; if (o.id === 'arc') s.chain = 5; if (o.id === 'rail'){ s.mag = Math.round(s.mag * 7 / 4); s.rate *= 1.5; }
    if (o.id === 'pistol') s.ap = true; if (o.id === 'rocket') s.seek = true; }
  return s;
}
const NADES = {
  frag:    {name: 'FRAG', price: 0, col: '#ffc84a', txt: 'A classic grenade with a big blast.'},
  sticky:  {name: 'STICKY', price: 700, col: '#7dff7a', txt: 'Sticks to the first robot or wall it touches, then blows up a second later.'},
  cluster: {name: 'CLUSTER', price: 1000, col: '#ff8a4a', txt: 'Bursts into 5 bomblets that scatter and explode.'},
  emp:     {name: 'EMP', price: 1100, col: '#6ad8ff', txt: 'Freezes robots for 4 seconds, knocks out shields and fries drones and crawlers. Harmless to you.'},
};
const NORDER = ['frag', 'sticky', 'cluster', 'emp'];
const NUP = {cap: {name: 'BANDOLIER', txt: 'Carry 1 more grenade', cost: [400, 700, 1000]}, blast: {name: 'HIGH YIELD', txt: '+18% blast size and damage', cost: [500, 900]}};
const GEAR = {
  claymore: {name: 'CLAYMORE', price: 250, max: 4, col: '#ff6a4a', txt: 'Put it down facing a way. The first walking robot that crosses its laser sets it off.'},
  turret:   {name: 'AUTO-TURRET', price: 650, max: 2, col: '#38e8ff', txt: 'A little gun on legs that shoots robots for 25 seconds.'},
  decoy:    {name: 'HOLO DECOY', price: 300, max: 3, col: '#7dffb0', txt: 'A hologram of you. Robots go after it instead for 8 seconds.'},
  bubble:   {name: 'TIME BUBBLE', price: 550, max: 2, col: '#9fb4ff', txt: 'Robots and their shots inside it almost stop for 7 seconds.'},
  medkit:   {name: 'VITAE SHOT', price: 400, max: 3, col: '#c9a6ff', txt: 'Gives back 50 health at once.'},
};
const GORDER = ['claymore', 'turret', 'decoy', 'bubble', 'medkit'];
const SUIT = {
  armor: {name: 'ARMOUR PLATING', txt: '+25 max health per level, and a cooler, more futuristic suit and helmet every time', cost: [600, 1100, 1700, 2400]},
  damp:  {name: 'REFLEX DAMPERS', txt: 'Robot shots do 12% less damage per level', cost: [800, 1500]},
  jet:   {name: 'JET CAPACITOR', txt: 'One more little air hop (press jump again in the air)', cost: [1600]},
  core:  {name: 'REFLEX CORE', txt: 'Slow motion lasts 40% longer and recharges faster', cost: [700, 1300]},
};
const SORDER = ['armor', 'damp', 'jet', 'core'];
function newSave(){ return {v: 4, lvl: 0, sal: 0, guns: [{id: 'pistol', u: [0, 0, 0], perk: false, spent: 0}], nade: {own: ['frag'], eq: 'frag', cap: 0, blast: 0}, gear: {}, gsel: 'claymore', suit: {armor: 0, damp: 0, jet: 0, core: 0}, best: {}, freed: {}}; }
let SAVE = load('chbSave', null), RUN = null;
if (SAVE && !SAVE.v){ const n = SAVE.lvl, b = {}; SAVE.lvl = n ? n + Math.floor((n - 1) / 3) : 0; for (const i in SAVE.best) b[+i + Math.floor(+i / 3)] = SAVE.best[i]; SAVE.best = b; SAVE.v = 4; store('chbSave', SAVE); }
if (SAVE && !SAVE.freed){ SAVE.freed = {}; for (let i = 0; i < Math.min(SAVE.lvl, LEVELS.length); i++) SAVE.freed[i] = LEVELS[i].bank || (HUMANS_ALL - LEVELS.reduce((a, l) => a + (l.bank || 0), 0)); store('chbSave', SAVE); }   // older saves: cleared sectors count as woken
const clone = o => JSON.parse(JSON.stringify(o));

/* ------------------------------------------------------------------ state ------------------------------------------------------------------ */
let hitStop = 0, tracers = [], state = 'menu', P, enemies = [], bodies = [], bullets = [], bolts = [], nades = [], parts = [], pickups = [], beams = [], toasts = [], rockets = [], arcs = [], gearObjs = [], pops = [];
let cam = {x: 0, y: 0, sx: 0, sy: 0}, shake = 0, flash = 0, slowA = 0, time = 0, levelT = 0, stats, checkpoint, doorOpen = 0, deadT = 0, hitMark = 0, earned = {kills: 0, heads: 0, pods: 0};
let worldCv = null, wg = null;   // the static level picture (walls, background panels, decals)
let farCv = null;
let LAMPS = [], WINS = [], FANS = [], SCREENS = [], VENTS = [], CABLES = [], menuMode = false;

/* ------------------------------------------------------------------ physics helpers ------------------------------------------------------------------ */
function solidAt(x, y, oneWay){ for (const s of SOL) if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h && (oneWay || s.k !== 'p')) return s; return null; }
function moveBody(b, dt){
  b.x += b.vx * dt; b.wall = 0;
  for (const s of SOL){ if (s.k === 'p') continue;
    if (b.x + b.hw > s.x && b.x - b.hw < s.x + s.w && b.y > s.y + .01 && b.y - b.h < s.y + s.h){ if (b.x < s.x + s.w / 2){ b.x = s.x - b.hw; b.wall = 1; } else { b.x = s.x + s.w + b.hw; b.wall = -1; } b.vx = 0; } }
  const py = b.y; b.y += b.vy * dt; const was = b.ground; b.ground = null;
  for (const s of SOL){
    if (!(b.x + b.hw > s.x && b.x - b.hw < s.x + s.w)) continue;
    if (s.k === 'p'){ if (b.vy >= 0 && py <= s.y + .5 && b.y >= s.y && b.dropT <= 0 && !(b.dropS === s)){ b.y = s.y; b.vy = 0; b.ground = s; } continue; }
    if (b.y > s.y && b.y - b.h < s.y + s.h){ if (b.vy >= 0 && py <= s.y + 1){ b.y = s.y; b.vy = 0; b.ground = s; } else if (b.vy < 0){ b.y = s.y + s.h + b.h; b.vy = 0; } }
  }
  if (!b.ground && was && b.vy >= 0){ // stick to the floor when walking over tiny gaps
    for (const s of SOL) if (b.x + b.hw > s.x && b.x - b.hw < s.x + s.w && Math.abs(b.y - s.y) < 3 && (s.k !== 'p' || b.dropT <= 0)){ b.y = s.y; b.ground = s; b.vy = 0; break; }
  }
}
// line of sight: no wall/crate/floor between a and b (one-way platforms don't block)
function los(ax, ay, bx, by){ const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 10); for (let i = 1; i < n; i++){ const t = i / n; if (solidAt(ax + (bx - ax) * t, ay + (by - ay) * t)) return false; } return true; }
function segDist(ax, ay, bx, by, cx, cy, dx, dy){   // shortest distance between segments AB and CD (+ parameter on AB)
  const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy, wx = ax - cx, wy = ay - cy;
  const a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy, D = a * c - b * b;
  let sN, sD = D, tN, tD = D;
  if (D < 1e-7){ sN = 0; sD = 1; tN = e; tD = c; } else { sN = b * e - c * d; tN = a * e - b * d; if (sN < 0){ sN = 0; tN = e; tD = c; } else if (sN > sD){ sN = sD; tN = e + b; tD = c; } }
  if (tN < 0){ tN = 0; if (-d < 0) sN = 0; else if (-d > a) sN = sD; else { sN = -d; sD = a; } } else if (tN > tD){ tN = tD; if (-d + b < 0) sN = 0; else if (-d + b > a) sN = sD; else { sN = -d + b; sD = a; } }
  const sc = Math.abs(sN) < 1e-7 ? 0 : sN / sD, tc = Math.abs(tN) < 1e-7 ? 0 : tN / tD;
  const px = wx + sc * ux - tc * vx, py = wy + sc * uy - tc * vy; return [Math.hypot(px, py), sc];
}
function ik(ax, ay, bx, by, l1, l2, bend){
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); d = clamp(d, 1, l1 + l2 - .01);
  const base = Math.atan2(dy, dx), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), an = base + bend * a;
  return [ax + Math.cos(an) * l1, ay + Math.sin(an) * l1];
}

/* ------------------------------------------------------------------ characters (player + sentinels share one skeleton) ------------------------------------------------------------------ */
// joints: hd head, nk neck, pv pelvis, e1/h1 back elbow/hand, e2/h2 front elbow/hand, k1/f1 back knee/foot, k2/f2 front knee/foot
const BONES = [['nk', 'hd', 'head'], ['pv', 'nk', 'torso'], ['nk', 'e1', 'uarm'], ['e1', 'h1', 'larm'], ['nk', 'e2', 'uarm'], ['e2', 'h2', 'larm'],
  ['pv', 'k1', 'thigh'], ['k1', 'f1', 'shin'], ['pv', 'k2', 'thigh'], ['k2', 'f2', 'shin']];
const RAD = {head: 10, torso: 14, uarm: 7.5, larm: 7, thigh: 8.5, shin: 7.5};   // matches the drawn armour (owner: shots must count wherever they hit)
function rawPose(c){
  const f = c.face, cr = c.crouch, J = {};
  const sp = Math.min(1, Math.abs(c.vx) / 300), ph = c.phase;
  const legLen = cr ? 22 : 33.6 - (c.ground ? sp * 2.4 : 0) - (c.landT > 0 ? c.landT * 40 : 0);
  const bob = c.ground ? Math.abs(Math.sin(ph)) * 2.2 * sp : 0;
  J.pv = [c.x - f * (cr ? 3 : 0), c.y - legLen - bob];
  const lean = clamp(c.vx * .012, -6, 6) + (cr ? f * 5 : 0) - f * c.recoil * .4;
  J.nk = [J.pv[0] + lean, J.pv[1] - 26];
  const ad = [Math.cos(c.aim), Math.sin(c.aim)];
  J.hd = [J.nk[0] + ad[0] * 2.5 + f * 1.5, J.nk[1] - 12 + ad[1] * 3];
  // legs
  for (let i = 0; i < 2; i++){
    const key = i ? '2' : '1', hipX = J.pv[0] + (i ? f * 2 : -f * 2); let fx, fy;
    if (!c.ground){ const tuck = clamp(-c.vy / 700, -.3, 1); fx = hipX + f * (i ? 7 : -5) * (1 + tuck * .3); fy = J.pv[1] + 30 - tuck * 9 + (i ? 0 : -3); }
    else if (sp > .05){ const a = ph + (i ? Math.PI : 0); fx = c.x + Math.sin(a) * 15 * sp * Math.sign(c.vx || f); fy = c.y - Math.max(0, -Math.cos(a)) * 9 * sp; }
    else { fx = c.x + (i ? f * 7 : -f * 6) + (cr ? (i ? f * 6 : -f * 8) : 0); fy = c.y; }
    J['f' + key] = [fx, fy];
    J['k' + key] = ik(hipX, J.pv[1], fx, fy, 17.6, 17.6, -f);
  }
  armPose(c, J);
  return J;
}
const STYLE_P = {hi: '#ffffff', armor: '#d9e3ea', mid: '#93a4b4', dark: '#56667a', joint: '#161c24', suit: '#2b3440', suitD: '#1f262f', glow: '#38e8ff', glow2: 'rgba(56,232,255,', visor: true};
// The player's suit gets cooler with every Armour Plating level (owner asked, Dec 2026): 5 looks, each with its own helmet (drawHelm).
const SUIT_LOOKS = [
  {name: 'SCAVENGER RIG', hi: '#d2cbb0', armor: '#8f8b72', mid: '#656551', dark: '#41432f', joint: '#14150e', suit: '#2c2e24', suitD: '#202219', glow: '#ffb347', glow2: 'rgba(255,179,71,', helm: 0},
  {name: 'PATROL PLATE', hi: '#ffffff', armor: '#d9e3ea', mid: '#93a4b4', dark: '#56667a', joint: '#161c24', suit: '#2b3440', suitD: '#1f262f', glow: '#38e8ff', glow2: 'rgba(56,232,255,', helm: 1},
  {name: 'STRIKE SHELL', hi: '#ffffff', armor: '#f1f5f8', mid: '#a9bccd', dark: '#2d4c78', joint: '#0f151c', suit: '#1b2531', suitD: '#141c26', glow: '#3cf0ff', glow2: 'rgba(60,240,255,', trim: '#2fd8ff', helm: 2},
  {name: 'VANGUARD', hi: '#9aa2ae', armor: '#4f5663', mid: '#343a45', dark: '#20252d', joint: '#07090c', suit: '#14171c', suitD: '#0e1014', glow: '#ffc84a', glow2: 'rgba(255,200,74,', trim: '#e9b847', helm: 3},
  {name: 'RESURRECTION FRAME', hi: '#a9b6c8', armor: '#2b3242', mid: '#1b202b', dark: '#10131a', joint: '#030407', suit: '#0c0f15', suitD: '#08090d', glow: '#5dffc0', glow2: 'rgba(93,255,192,', trim: '#5dffc0', neon: true, helm: 4},
];
const PSTY = SUIT_LOOKS.map((L, i) => Object.assign({}, STYLE_P, L, {visor: true, tier: i}));
function pStyle(lv){ if (lv == null){ const sv = RUN || SAVE; lv = sv && sv.suit ? sv.suit.armor : 0; } return PSTY[clamp(lv | 0, 0, PSTY.length - 1)]; }
const STYLE_E = {hi: '#808998', armor: '#525965', mid: '#3a4049', dark: '#262a32', joint: '#0a0c0f', suit: '#1c1f25', suitD: '#141619', glow: '#ff2b2b', glow2: 'rgba(255,43,43,', visor: false};
// Smooth bodies: every limb is drawn as ONE tapered shape (hip to ankle, shoulder to wrist) in the dark under-suit,
// so the joints bend like a body instead of two sticks on a hinge; armour plates, knee caps and shoulder pads sit on top.
function armPose(c, J){
  // arms: front hand holds the grip, back hand the foregrip (both on the gun)
  const f = c.face, an = c.aim + (c.aimOff || 0), ad = [Math.cos(an), Math.sin(an)], sh = [J.nk[0], J.nk[1] + 4], rc = c.recoil;
  const grip = [sh[0] + ad[0] * (17 - rc), sh[1] + ad[1] * (17 - rc) + 2], fore = [sh[0] + ad[0] * (27 - rc), sh[1] + ad[1] * (27 - rc) + 3];
  J.h2 = grip; J.e2 = ik(sh[0] + f * .5, sh[1], grip[0], grip[1], 12, 11, f);
  J.h1 = fore; J.e1 = ik(sh[0] - f * 2.5, sh[1], fore[0], fore[1], 12, 13, f);
}
// The body is eased toward its target pose every step (pelvis, chest and feet follow smoothly; knees are re-solved
// so legs never stretch), so landing, crouching, stopping and turning flow instead of snapping. Arms stay locked to the aim.
const SMK = ['pv', 'nk', 'f1', 'f2'];
function animate(c, dt){
  const T = rawPose(c);
  if (!c.sm || Math.abs(c.sm.x - c.x) > 80 || Math.abs(c.sm.y - c.y) > 80){ c.sm = {x: c.x, y: c.y}; for (const k of SMK) c.sm[k] = [T[k][0] - c.x, T[k][1] - c.y]; }
  c.sm.x = c.x; c.sm.y = c.y;
  const a = 1 - Math.exp(-dt * 26), af = 1 - Math.exp(-dt * 32);
  for (const k of SMK){ const s = c.sm[k], r = k[0] === 'f' ? af : a; s[0] += (T[k][0] - c.x - s[0]) * r; s[1] += (T[k][1] - c.y - s[1]) * r; }
  const J = {}; for (const k of SMK) J[k] = [c.x + c.sm[k][0], c.y + c.sm[k][1]];
  J.hd = [J.nk[0] + T.hd[0] - T.nk[0], J.nk[1] + T.hd[1] - T.nk[1]];
  for (let i = 0; i < 2; i++){ const key = i ? '2' : '1', hip = [J.pv[0] + (i ? c.face * 2 : -c.face * 2), J.pv[1]], fo = J['f' + key], dx = fo[0] - hip[0], dy = fo[1] - hip[1], d = Math.hypot(dx, dy);
    if (d > 35){ fo[0] = hip[0] + dx / d * 35; fo[1] = hip[1] + dy / d * 35; }
    J['k' + key] = ik(hip[0], hip[1], fo[0], fo[1], 17.6, 17.6, -c.face); }
  armPose(c, J); c.J = J;
}
function poseU(c){ if (c.J){ armPose(c, c.J); return c.J; } return rawPose(c); }
// big robots (the Juggernaut) use the same skeleton, scaled up around their feet; pose() gives world positions, poseU() the unscaled drawing pose
function pose(c){ const J = poseU(c), k = c.sc || 1; if (k === 1) return J; const o = {}; for (const n in J) o[n] = [c.x + (J[n][0] - c.x) * k, c.y + (J[n][1] - c.y) * k]; return o; }
function fillChain(pts, ws, grow, col){
  g.fillStyle = col;
  for (let i = 0; i < pts.length; i++){ g.beginPath(); g.arc(pts[i][0], pts[i][1], ws[i] / 2 + grow, 0, TAU); g.fill(); }
  for (let i = 0; i < pts.length - 1; i++){
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ra = ws[i] / 2 + grow, rb = ws[i + 1] / 2 + grow;
    g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb); g.lineTo(b[0] - nx * rb, b[1] - ny * rb); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.closePath(); g.fill();
  }
}
function softLimb(pts, ws, st, shade){ fillChain(pts, ws, 1.2, st.joint); fillChain(pts, ws, 0, shade ? st.suitD : st.suit);
  // a soft sheen down the lit side of the whole limb, one continuous line through the bend
  g.strokeStyle = 'rgba(255,255,255,' + (shade ? .05 : .1) + ')'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
  pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (ny > 0){ nx = -nx; ny = -ny; } const w = ws[i] / 2 - 1.4; i ? g.lineTo(p[0] + nx * w, p[1] + ny * w) : g.moveTo(p[0] + nx * w, p[1] + ny * w); }); g.stroke(); }
function plate(a, b, t0, t1, w0, w1, st, shade, bul){
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l; if (ny > 0){ nx = -nx; ny = -ny; }
  const Pt = (t, s) => [a[0] + dx * t + nx * s, a[1] + dy * t + ny * s], tm = (t0 + t1) / 2, wm = (w0 + w1) / 2 + (bul || 0);
  const A = Pt(t0, w0), B = Pt(t1, w1), C = Pt(t1, -w1), D = Pt(t0, -w0), M1 = Pt(tm, wm * 1.08), M2 = Pt(tm, -wm * 1.08), E1 = Pt(t1 + 4 / l, 0), E0 = Pt(t0 - 4 / l, 0);
  g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(M1[0], M1[1], B[0], B[1]); g.quadraticCurveTo(E1[0], E1[1], C[0], C[1]); g.quadraticCurveTo(M2[0], M2[1], D[0], D[1]); g.quadraticCurveTo(E0[0], E0[1], A[0], A[1]); g.closePath();
  const p1 = Pt(tm, wm), p2 = Pt(tm, -wm), gr = g.createLinearGradient(p1[0], p1[1], p2[0], p2[1]);
  gr.addColorStop(0, shade ? st.armor : st.hi); gr.addColorStop(.35, shade ? st.mid : st.armor); gr.addColorStop(1, shade ? st.dark : st.mid);
  g.fillStyle = gr; g.fill(); g.lineWidth = 1.1; g.strokeStyle = st.joint; g.stroke();
  if (st.trim && !shade){ const q0 = Pt(t0 + .12, 0), q1 = Pt(t1 - .12, 0); g.save(); if (st.neon){ g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 5; }
    g.strokeStyle = st.trim; g.globalAlpha = st.neon ? .9 : .75; g.lineWidth = .9; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); g.restore(); }
}
function cap(p, rx, ry, an, st, shade){ g.save(); g.translate(p[0], p[1]); g.rotate(an); g.fillStyle = st.joint; g.beginPath(); g.ellipse(0, 0, rx + 1.1, ry + 1.1, 0, 0, TAU); g.fill();
  const gr = g.createRadialGradient(-rx * .3, -ry * .5, .5, 0, 0, Math.max(rx, ry)); gr.addColorStop(0, shade ? st.armor : st.hi); gr.addColorStop(.5, shade ? st.mid : st.armor); gr.addColorStop(1, shade ? st.dark : st.mid);
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.restore(); }
function boot(k, f, face, st, shade){
  const x = f[0], y = f[1], up = Math.atan2(k[1] - y, k[0] - x);
  g.save(); g.translate(x, y); g.scale(face, 1);
  g.beginPath(); g.moveTo(-6, 1); g.lineTo(10, 1); g.quadraticCurveTo(11.5, -3.5, 5, -6); g.quadraticCurveTo(0, -9, -4.5, -8); g.quadraticCurveTo(-7, -4, -6, 1); g.closePath();
  g.lineWidth = 2.2; g.strokeStyle = st.joint; g.stroke(); const gr = g.createLinearGradient(0, -8, 0, 1); gr.addColorStop(0, shade ? st.mid : st.armor); gr.addColorStop(1, shade ? st.dark : st.mid); g.fillStyle = gr; g.fill();
  g.fillStyle = st.joint; g.fillRect(-6, -.6, 16.5, 1.8); g.restore();
}
function legParts(hip, k, f, face, st, shade){
  const ank = [f[0] - face * 1, f[1] - 5];
  softLimb([hip, k, ank], [12, 8.5, 6.5], st, shade);
  plate(hip, k, .1, .78, 5.6, 4.3, st, shade, 1.3);
  plate(k, ank, .14, .86, 4.3, 3.4, st, shade, .9);
  boot(k, f, face, st, shade);
  const ka = Math.atan2(ank[1] - hip[1], ank[0] - hip[0]); cap([k[0] + face * 1.6, k[1]], 2.6, 4.2, ka, st, shade);
}
function armParts(sh, e, h, st, shade){
  softLimb([sh, e, h], [9.5, 7, 6], st, shade);
  plate(sh, e, .3, .86, 3.9, 3.3, st, shade, .6);
  plate(e, h, .16, .78, 3.9, 3.1, st, shade, .8);
  cap([sh[0] + (e[0] - sh[0]) * .26, sh[1] + (e[1] - sh[1]) * .26 - .5], 5.6, 4.2, Math.atan2(e[1] - sh[1], e[0] - sh[0]), st, shade);   // shoulder pad
  g.fillStyle = st.joint; g.beginPath(); g.arc(h[0], h[1], 3.6, 0, TAU); g.fill(); g.fillStyle = shade ? st.dark : st.mid; g.beginPath(); g.arc(h[0] - .6, h[1] - .6, 2.4, 0, TAU); g.fill();
}
function drawTorso(nk, pv, f, st, glowOn, isP){
  const dx = nk[0] - pv[0], dy = nk[1] - pv[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const Pt = (s, t) => [pv[0] + ux * s + nx * t * f, pv[1] + uy * s + ny * t * f];
  // under-suit core: pelvis to neck in one piece
  softLimb([Pt(-1, 0), Pt(l * .5, .5), nk], [15, 12.5, 9], st, false);
  // abdomen bands
  for (let i = 0; i < 2; i++){ const s = l * (.2 + i * .14); const a = Pt(s, -6.2), b = Pt(s, 6.4); g.strokeStyle = st.joint; g.lineWidth = 3.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = i ? st.dark : st.mid; g.lineWidth = 2.2; g.stroke(); }
  // chest plate: one rounded shell, fuller at the front
  const poly = isP ? [Pt(l * .42, -7.5), Pt(l * .36, 8.6), Pt(l * .72, 10.8), Pt(l + 2, 8), Pt(l + 3.5, -2), Pt(l + 1, -7.8), Pt(l * .7, -9)]
                   : [Pt(l * .4, -7), Pt(l * .34, 7.5), Pt(l * .6, 11), Pt(l + 3, 9.5), Pt(l + 2, -6), Pt(l * .75, -9.5)];
  g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = st.joint; g.stroke();
  const a = Pt(l * .7, 10), b = Pt(l * .7, -9), gr = g.createLinearGradient(b[0], b[1], a[0], a[1]); gr.addColorStop(0, st.mid); gr.addColorStop(.55, st.armor); gr.addColorStop(.8, st.hi); gr.addColorStop(1, st.armor);
  g.fillStyle = gr; g.fill();
  if (isP && st.trim){ g.save(); g.clip(); if (st.neon){ g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 6; }
    g.strokeStyle = st.trim; g.lineWidth = st.tier === 3 ? 1.6 : 1.1; g.globalAlpha = .9; g.lineCap = 'round';
    const v1 = Pt(l * .9, -6), v2 = Pt(l * .62, 2.5), v3 = Pt(l * .9, 9.5); g.beginPath(); g.moveTo(v1[0], v1[1]); g.lineTo(v2[0], v2[1]); g.lineTo(v3[0], v3[1]); g.stroke();
    if (st.tier >= 3){ const w1 = Pt(l * .45, -7), w2 = Pt(l * .4, 8.5); g.beginPath(); g.moveTo(w1[0], w1[1]); g.lineTo(w2[0], w2[1]); g.stroke(); }
    if (st.neon){ const h1 = Pt(l * .52, -4), h2 = Pt(l * .52, 6); g.lineWidth = .8; g.beginPath(); g.moveTo(h1[0], h1[1]); g.lineTo(h2[0], h2[1]); g.stroke(); }
    g.restore(); if (st.tier === 3){ g.beginPath(); poly.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.strokeStyle = st.trim; g.lineWidth = .9; g.stroke(); } }
  const s1 = Pt(l * .58, -7), s2 = Pt(l * .52, 8.5); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(s1[0], s1[1]); g.quadraticCurveTo(Pt(l * .68, 0)[0], Pt(l * .68, 0)[1], s2[0], s2[1]); g.stroke();
  if (!isP){ const r1 = Pt(l * .82, 2), r2 = Pt(l * .55, 9); g.strokeStyle = glowOn ? '#ff2b2b' : '#4a1010'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(r1[0], r1[1]); g.lineTo(r2[0], r2[1]); g.stroke(); }
  if (glowOn){ const c = Pt(l * .8, 4.5); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 7); rg.addColorStop(0, st.glow2 + '.9)'); rg.addColorStop(1, st.glow2 + '0)'); g.fillStyle = rg; g.beginPath(); g.arc(c[0], c[1], 7, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c[0], c[1], 1.5, 0, TAU); g.fill(); }
  // neck
  const n0 = Pt(l + 1, 0); fillChain([n0, [nk[0] + ux * 5, nk[1] + uy * 5]], [6.5, 5.5], 1, st.joint); fillChain([n0, [nk[0] + ux * 5, nk[1] + uy * 5]], [6.5, 5.5], 0, st.suit);
}
function pelvisPlate(pv, nk, f, st){   // the belt/hip armour drawn over both thigh tops so the hips never look hinged
  const an = Math.atan2(nk[1] - pv[1], nk[0] - pv[0]) + Math.PI / 2; g.save(); g.translate(pv[0], pv[1]); g.rotate(an); g.scale(f, 1);
  g.beginPath(); g.moveTo(-8.5, -3); g.lineTo(8.5, -3.5); g.quadraticCurveTo(10.5, 3, 6, 6.5); g.lineTo(-5, 6.5); g.quadraticCurveTo(-10, 3, -8.5, -3); g.closePath();
  g.lineWidth = 2.2; g.strokeStyle = st.joint; g.stroke(); const gr = g.createLinearGradient(0, -3.5, 0, 6.5); gr.addColorStop(0, st.armor); gr.addColorStop(1, st.dark); g.fillStyle = gr; g.fill();
  g.fillStyle = st.joint; g.fillRect(-8, -3.5, 16.5, 2); g.fillStyle = st.visor ? '#ffc84a' : '#ff2b2b'; g.fillRect(-1.5, -3.2, 3, 1.4); g.restore();
}
function drawHead(hd, nk, f, st, alive, isP){
  const dx = hd[0] - nk[0], dy = hd[1] - nk[1], an = Math.atan2(dy, dx) + Math.PI / 2;
  g.save(); g.translate(hd[0], hd[1]); g.rotate(an); g.scale(f, 1);
  if (isP && st.helm !== 1 && st.helm != null) drawHelm(st, alive);
  else if (isP){
    g.fillStyle = st.joint; g.beginPath(); g.ellipse(0, 0, 9.5, 10.5, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-3, -4, 1, 0, 0, 10); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, st.armor); gr.addColorStop(1, st.mid);
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 8.3, 9.3, 0, 0, TAU); g.fill();
    g.fillStyle = st.dark; g.fillRect(-8, 3, 16, 2);                       // jaw seam
    g.fillStyle = '#0a1a22'; g.beginPath(); g.moveTo(0, -4); g.lineTo(9, -3.5); g.lineTo(9, 2.5); g.lineTo(1, 2); g.closePath(); g.fill();   // visor
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = st.glow2 + '.85)'; g.beginPath(); g.moveTo(1.5, -2.8); g.lineTo(8.6, -2.4); g.lineTo(8.6, .8); g.lineTo(2, .6); g.closePath(); g.fill(); g.shadowColor = st.glow; g.shadowBlur = 8; g.fill(); g.restore(); }
    g.fillStyle = st.mid; g.fillRect(-6, -10.5, 6, 3);                     // crest
  } else if (st.head === 'r'){
    // Rusher: narrow wedge skull swept back, a glowing V visor, two fins
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-9, 4); g.lineTo(-7, -7); g.lineTo(2, -11); g.lineTo(11, -3); g.lineTo(6, 6); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -10, 0, 6); gr.addColorStop(0, st.hi); gr.addColorStop(1, st.mid); g.fillStyle = gr; g.beginPath(); g.moveTo(-7.8, 3); g.lineTo(-6, -6); g.lineTo(2, -9.6); g.lineTo(9.6, -2.8); g.lineTo(5, 4.8); g.closePath(); g.fill();
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-6, -6); g.lineTo(-14, -12); g.lineTo(-4, -9); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-15, -3); g.lineTo(-7, -3); g.closePath(); g.fill();
    g.fillStyle = '#120505'; g.beginPath(); g.moveTo(1, -5); g.lineTo(5, -1.5); g.lineTo(9.5, -5); g.lineTo(9.5, -2.5); g.lineTo(5, 1); g.lineTo(1, -2.5); g.closePath(); g.fill();
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 10; g.strokeStyle = st.glow; g.lineWidth = 1.4; g.beginPath(); g.moveTo(2, -4); g.lineTo(5, -1); g.lineTo(9, -4); g.stroke(); g.restore(); }
  } else if (st.head === 'h'){
    // Bulwark: round riot helmet with a wide visor band
    g.fillStyle = st.joint; g.beginPath(); g.ellipse(0, -1, 10, 10.5, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-3, -5, 1, 0, -1, 10); gr.addColorStop(0, st.hi); gr.addColorStop(.6, st.armor); gr.addColorStop(1, st.mid); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -1, 8.8, 9.3, 0, 0, TAU); g.fill();
    g.fillStyle = st.joint; g.fillRect(-9, 4, 18, 3); g.fillStyle = '#120505'; g.beginPath(); g.roundRect(-1, -5, 10.5, 5, 2); g.fill();
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 8; g.fillStyle = 'rgba(255,50,50,.85)'; g.fillRect(.5, -3.8, 8.6, 2.2); g.restore(); }
    g.fillStyle = '#d6a21a'; g.fillRect(-8, -3, 3, 6);
  } else if (st.head === 'n'){
    // Longshot: slim head with a big round scope lens for an eye and an antenna dish
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-6, 6); g.lineTo(-7, -7); g.lineTo(0, -10); g.lineTo(6, -7); g.lineTo(7, 5); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -10, 0, 6); gr.addColorStop(0, st.hi); gr.addColorStop(1, st.mid); g.fillStyle = gr; g.beginPath(); g.moveTo(-5, 5); g.lineTo(-6, -6); g.lineTo(0, -8.8); g.lineTo(5, -6); g.lineTo(6, 4); g.closePath(); g.fill();
    g.fillStyle = st.joint; g.beginPath(); g.roundRect(3, -6.5, 9, 8, 2); g.fill(); g.beginPath(); g.arc(12, -2.5, 4.6, 0, TAU); g.fill(); g.fillStyle = '#200606'; g.beginPath(); g.arc(12, -2.5, 3.4, 0, TAU); g.fill();
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 12; g.fillStyle = st.glow; g.beginPath(); g.arc(12.4, -2.5, 1.9, 0, TAU); g.fill(); g.restore(); }
    g.strokeStyle = st.joint; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, -9); g.lineTo(-5, -16); g.stroke(); g.beginPath(); g.ellipse(-5, -17, 3.5, 1.3, -.3, 0, TAU); g.stroke();
  } else if (st.head === 'k'){
    // Juggernaut: low wide dome sunk between the shoulders, three eyes
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-10, 7); g.lineTo(-10, -4); g.quadraticCurveTo(-8, -11, 1, -11); g.quadraticCurveTo(10, -10, 11, -2); g.lineTo(10, 7); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -10, 0, 7); gr.addColorStop(0, st.hi); gr.addColorStop(1, st.mid); g.fillStyle = gr; g.beginPath(); g.moveTo(-8.8, 6); g.lineTo(-8.8, -3.6); g.quadraticCurveTo(-7, -9.8, 1, -9.8); g.quadraticCurveTo(8.8, -9, 9.8, -2); g.lineTo(8.8, 6); g.closePath(); g.fill();
    g.fillStyle = '#120505'; g.fillRect(-1, -5, 11, 5); g.fillStyle = '#d6a21a'; for (let i = -8; i < 9; i += 4) g.fillRect(i, 3, 2, 3);
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 10; g.fillStyle = st.glow; for (const ex of [1, 4.5, 8]) g.fillRect(ex - .9, -3.8, 1.8, 2.4); g.restore(); }
  } else {
    // AXIOM sentinel head: angular skull, single red eye slit, antenna
    g.fillStyle = st.joint; g.beginPath(); g.moveTo(-7, 6); g.lineTo(-8, -6); g.lineTo(-3, -11); g.lineTo(7, -9); g.lineTo(10, -1); g.lineTo(7, 7); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, -10, 0, 7); gr.addColorStop(0, '#6b7280'); gr.addColorStop(1, st.mid);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-6, 5); g.lineTo(-6.8, -5.4); g.lineTo(-2.6, -9.8); g.lineTo(6.2, -8); g.lineTo(8.6, -1); g.lineTo(6, 5.6); g.closePath(); g.fill();
    g.strokeStyle = st.joint; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-4, -11); g.lineTo(-6, -17); g.stroke(); g.fillStyle = alive ? st.glow : '#401010'; g.fillRect(-7, -19, 2.5, 2.5);
    g.fillStyle = '#120505'; g.fillRect(1, -4.5, 8, 3.6);
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 10; g.fillStyle = st.glow; g.fillRect(2, -3.8, 6.6, 2.2); g.restore(); }
  }
  g.restore();
}
// the player's helmets (local space: facing +x, up = -y). 0 scavenged dome with a slit and rebreather, 2 white strike helmet with a crest and wide visor,
// 3 faceted graphite helmet with swept fins, gold trim and a T visor, 4 sleek black resurrection helmet with a wraparound neon visor and blades
function drawHelm(st, alive){
  const T = st.helm, poly = (pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const shell = (path) => { path(); g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = st.joint; g.stroke(); const gr = g.createRadialGradient(-3, -5, 1, 0, -1, 12); gr.addColorStop(0, st.hi); gr.addColorStop(.45, st.armor); gr.addColorStop(1, st.mid); g.fillStyle = gr; g.fill(); };
  const lit = (path, a, blur) => { path(); g.fillStyle = '#05080a'; g.fill(); if (!alive) return; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = st.glow2 + (a || .85) + ')'; g.shadowColor = st.glow; g.shadowBlur = blur || 8; path(); g.fill(); g.restore(); };
  if (T === 0){
    shell(() => { g.beginPath(); g.ellipse(0, -.5, 8.8, 9.6, 0, 0, TAU); });
    g.fillStyle = st.dark; g.fillRect(-8.5, -5.5, 17, 2.6); g.fillStyle = st.joint; for (const x of [-6, -2, 2]) { g.beginPath(); g.arc(x, -4.2, .7, 0, TAU); g.fill(); }   // bolted brow band
    lit(() => { g.beginPath(); g.rect(2.2, -2.6, 6.8, 2); }, .7, 5);
    g.fillStyle = st.joint; g.beginPath(); g.roundRect(3, 1.5, 7, 5, 1.5); g.fill(); g.fillStyle = st.dark; g.beginPath(); g.roundRect(3.8, 2.2, 5.4, 3.6, 1); g.fill();   // rebreather
    g.strokeStyle = st.joint; g.lineWidth = .7; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(4.6 + i * 1.6, 2.6); g.lineTo(4.6 + i * 1.6, 5.4); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .6; g.beginPath(); g.moveTo(-5, 1); g.lineTo(-2, 3.5); g.moveTo(-6, -1); g.lineTo(-4.5, 2); g.stroke();   // scratches
    g.fillStyle = '#8a5a2a'; g.fillRect(-7.5, 1.5, 2, 3);
  } else if (T === 2){
    g.fillStyle = st.joint; poly([[-8.5, -4], [-6, -16.5], [-1, -15], [3, -9]]); g.fill(); g.fillStyle = st.dark; poly([[-7.4, -4.6], [-5.4, -15], [-1.6, -13.8], [2, -9]]); g.fill(); g.fillStyle = st.trim; g.fillRect(-5.6, -13.5, 1, 7);   // crest fin
    shell(() => { g.beginPath(); g.ellipse(0, -.4, 9, 9.8, 0, 0, TAU); });
    lit(() => poly([[-1.5, -5.2], [9.6, -4.8], [10, 1.2], [8, 3], [0, 2.4]]), .8, 9);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(1, -4.4, 3, 1);   // visor glint
    g.fillStyle = st.dark; for (let i = 0; i < 3; i++) g.fillRect(-8, -1 + i * 2.2, 4, 1.1);   // back vents
    g.save(); g.globalAlpha = .9; g.fillStyle = st.trim; g.fillRect(-6, -6.8, 6, 1); g.restore();
    g.fillStyle = st.dark; g.fillRect(-7, 4.5, 14, 1.8);
  } else if (T === 3){
    g.fillStyle = st.joint; poly([[-5, -8], [-17, -11], [-6, -4]]); g.fill(); poly([[-7, -2], [-16, -3.5], [-7, 1.5]]); g.fill();   // swept fins
    g.fillStyle = st.trim; poly([[-5.5, -7.2], [-14.5, -10], [-6.3, -5]]); g.fill();
    shell(() => poly([[-8, 5.5], [-9.5, -3], [-5.5, -10], [3, -11], [9.5, -6.5], [11, 0], [8.5, 5.5]]));
    g.strokeStyle = st.trim; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7.5, -6.5); g.lineTo(-3, -9.4); g.lineTo(4, -9.8); g.lineTo(9, -6); g.stroke();   // gold brow trim
    lit(() => { g.beginPath(); g.rect(1, -5, 9.6, 2.2); g.rect(4.8, -3, 2.4, 6.5); }, .95, 10);   // T visor
    g.fillStyle = st.dark; g.fillRect(-6.5, 1, 4, 1); g.fillRect(-6.5, 3, 4, 1);
  } else {
    if (alive){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = st.glow; g.shadowBlur = 8; g.fillStyle = st.glow; g.beginPath(); g.arc(-17, -12.5, 1.5, 0, TAU); g.arc(-16.5, -4.2, 1.2, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = st.joint; poly([[-6, -9], [-17.5, -13.5], [-16, -11.4], [-7, -5.5]]); g.fill(); poly([[-8, -3.5], [-17, -4.8], [-16, -3.3], [-8, -1]]); g.fill();   // back blades
    g.fillStyle = st.mid; poly([[-6.4, -8.2], [-15.5, -12.2], [-7, -6.4]]); g.fill();
    shell(() => poly([[-8.5, 4.5], [-9.6, -4], [-4.5, -10.8], [5, -10.4], [11, -4.6], [11.8, 1.6], [7.5, 6.2]]));
    lit(() => poly([[-3.4, -5.2], [10.6, -4.6], [11.4, 1.2], [-3, 1.2]]), .9, 12);
    if (alive){ const sx = -3 + ((time * 9) % 18); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(sx, -4.8, 1.2, 5.8); g.restore(); }   // scan line
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = st.glow2 + (alive ? .8 : .2) + ')'; g.lineWidth = .8; g.beginPath(); g.moveTo(-8, -2); g.lineTo(-4, -8.6); g.lineTo(4, -8.4); g.moveTo(-7.5, 3); g.lineTo(6, 4.6); g.stroke(); g.restore();
  }
}
function drawGun(id, x, y, an, f, col, spin){
  g.save(); g.translate(x, y); g.rotate(an); if (Math.cos(an) < 0) g.scale(1, -1);
  const dk = '#1c2229', md = '#3b4652', lt = '#6d7c8b';
  if (id === 'rifle'){ g.fillStyle = dk; g.fillRect(-8, -3.5, 36, 7); g.fillStyle = md; g.fillRect(-6, -2.5, 30, 4); g.fillStyle = dk; g.fillRect(-2, 2, 5, 8); g.fillRect(8, 2, 4, 6); g.fillStyle = lt; g.fillRect(2, -6, 12, 3); g.fillStyle = col; g.fillRect(14, -1.2, 10, 1.6); }
  else if (id === 'scatter'){ g.fillStyle = dk; g.fillRect(-8, -4.5, 34, 9); g.fillStyle = '#5a4630'; g.fillRect(-6, -3, 14, 6); g.fillStyle = md; g.fillRect(8, -3.5, 18, 3); g.fillRect(8, .5, 18, 3); g.fillStyle = dk; g.fillRect(-2, 3, 5, 8); g.fillStyle = col; g.fillRect(20, -1, 4, 2); }
  else if (id === 'rail'){ g.fillStyle = dk; g.fillRect(-8, -4, 44, 8); g.fillStyle = md; g.fillRect(-4, -5.5, 22, 3); g.fillStyle = lt; g.fillRect(18, -2.5, 20, 1.5); g.fillRect(18, 1, 20, 1.5); g.fillStyle = dk; g.fillRect(-2, 3, 5, 8);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col; for (let i = 0; i < 3; i++) g.fillRect(2 + i * 5, -1, 3, 2); g.restore(); }
  else if (id === 'pistol'){ g.fillStyle = dk; g.fillRect(-6, -3.2, 22, 6.4); g.fillStyle = md; g.fillRect(-4, -2.2, 18, 2.6); g.fillStyle = dk; g.fillRect(-3, 2, 5.5, 8); g.fillStyle = lt; g.fillRect(-5, -4.6, 8, 1.6); g.fillStyle = col; g.fillRect(12, -.8, 4, 1.6); }
  else if (id === 'arc'){ g.fillStyle = dk; g.fillRect(-8, -4, 22, 8); g.fillRect(12, -2, 18, 4); g.fillStyle = dk; g.fillRect(-2, 3, 5, 8); g.fillStyle = md; g.fillRect(-6, -2.6, 16, 3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col; for (let i = 0; i < 4; i++){ g.beginPath(); g.ellipse(14 + i * 4.2, 0, 1.4, 4.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(28, -1, 3, 2); g.restore(); }
  else if (id === 'rocket'){ g.fillStyle = dk; g.fillRect(-16, -5.5, 46, 11); g.fillStyle = md; g.fillRect(-14, -4, 42, 3); g.fillStyle = '#ff7a3a'; g.fillRect(22, -5.5, 3, 11); g.fillStyle = dk; g.fillRect(-2, 4, 5, 8); g.fillRect(8, 4, 4, 6);
    g.fillStyle = lt; g.fillRect(0, -8.5, 10, 3); g.fillStyle = '#0a0d10'; g.fillRect(28, -4, 3, 8); }
  else if (id === 'blade'){ g.fillStyle = '#1a1210'; g.beginPath(); g.moveTo(-4, -3); g.lineTo(6, -3.5); g.lineTo(36, 0); g.lineTo(6, 3); g.lineTo(-4, 3); g.closePath(); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineWidth = 1.2; g.shadowColor = col; g.shadowBlur = 8; g.beginPath(); g.moveTo(6, -1.8); g.lineTo(34, -.2); g.stroke(); g.restore(); }
  else if (id === 'epistol'){ g.fillStyle = '#121418'; g.fillRect(-6, -3.2, 22, 6.4); g.fillStyle = '#2c3038'; g.fillRect(-4, -2, 16, 2.5); g.fillStyle = '#121418'; g.fillRect(-3, 2, 5, 7); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff3030'; g.fillRect(11, -1, 5, 2); g.restore(); }
  else if (id === 'esniper'){ g.fillStyle = '#121418'; g.fillRect(-10, -3, 56, 6); g.fillStyle = '#2c3038'; g.fillRect(-8, -2, 30, 2.4); g.fillStyle = '#121418'; g.fillRect(-2, 2, 5, 7); g.fillRect(4, -8, 18, 5); g.fillStyle = '#300'; g.fillRect(20, -7.5, 2, 4);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff3030'; g.fillRect(40, -1, 6, 2); g.restore(); }
  else if (id === 'minigun'){ g.fillStyle = '#121418'; g.fillRect(-10, -7, 26, 14); g.fillStyle = '#2c3038'; g.fillRect(-8, -5, 22, 4); g.fillStyle = '#121418'; g.fillRect(-2, 6, 5, 7);
    const sp = spin || 0; for (let i = 0; i < 3; i++){ const o = Math.sin(sp + i * 2.09) * 3.4; g.fillStyle = Math.cos(sp + i * 2.09) > 0 ? '#4a515c' : '#1c2026'; g.fillRect(16, o - 1.3, 26, 2.6); }
    g.fillStyle = '#121418'; g.fillRect(28, -5, 3, 10); g.fillRect(40, -5, 3, 10); }
  else if (id === 'elaser'){ g.fillStyle = '#121418'; g.fillRect(-8, -3.5, 34, 7); g.fillStyle = '#2c3038'; g.fillRect(-4, -2.5, 26, 3); g.fillStyle = '#121418'; g.fillRect(-2, 2, 5, 7); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff3030'; g.fillRect(18, -1, 8, 2); g.restore(); }
  g.restore();
}
function drawChar(c, J, st, isP){
  const f = c.face, sh1 = [J.nk[0] - f * 2.5, J.nk[1] + 4], sh2 = [J.nk[0] + f * .5, J.nk[1] + 4];
  const hip1 = [J.pv[0] - f * 2, J.pv[1]], hip2 = [J.pv[0] + f * 2, J.pv[1]];
  legParts(hip1, J.k1, J.f1, f, st, true);
  armParts(sh1, J.e1, J.h1, st, true);
  if (isP){ // jetpack behind
    const dx = J.nk[0] - J.pv[0], dy = J.nk[1] - J.pv[1]; g.save(); g.translate(J.pv[0] + dx * .55 - f * 8.5, J.pv[1] + dy * .55); g.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    g.fillStyle = st.joint; g.beginPath(); g.roundRect(-6, -12, 12, 23, 4); g.fill(); const gr = g.createLinearGradient(-5, 0, 5, 0); gr.addColorStop(0, st.dark); gr.addColorStop(.5, st.mid); gr.addColorStop(1, st.dark); g.fillStyle = gr; g.beginPath(); g.roundRect(-4.8, -10.8, 9.6, 20.6, 3); g.fill();
    g.fillStyle = st.joint; g.fillRect(-3.5, 9, 7, 4); g.fillStyle = st.glow; g.fillRect(-1, -7, 2, 8);
    if (c.jetT > 0){ g.globalCompositeOperation = 'lighter'; const fl = 10 + Math.random() * 12; const gr2 = g.createLinearGradient(0, 13, 0, 13 + fl); gr2.addColorStop(0, 'rgba(180,245,255,.95)'); gr2.addColorStop(1, 'rgba(56,160,255,0)'); g.fillStyle = gr2; g.beginPath(); g.moveTo(-3.5, 13); g.lineTo(3.5, 13); g.lineTo(0, 13 + fl); g.fill(); }
    g.restore();
  }
  drawTorso(J.nk, J.pv, f, st, true, isP);
  legParts(hip2, J.k2, J.f2, f, st, false);
  pelvisPlate(J.pv, J.nk, f, st);
  drawHead(J.hd, J.nk, f, st, true, isP);
  drawGun(c.gunId, J.h2[0], J.h2[1], c.aim + (c.aimOff || 0), f, isP ? (c.gcol || '#38e8ff') : st.glow, c.spinA || 0);
  armParts(sh2, J.e2, J.h2, st, false);
}

/* ------------------------------------------------------------------ ragdolls / debris (verlet) ------------------------------------------------------------------ */
// a body = points + sticks; drawn bone by bone; robots break apart by splitting a joint point in two
function makeRagdoll(c, J, st, isP, kick){
  const names = ['hd', 'nk', 'pv', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2'], idx = {}, pts = [];
  const pvx = (c.vx || 0) * STEP, pvy = (c.vy || 0) * STEP;
  names.forEach((n, i) => { idx[n] = i; pts.push({x: J[n][0], y: J[n][1], px: J[n][0] - pvx, py: J[n][1] - pvy}); });
  const sticks = BONES.map(([a, b, t]) => ({a: idx[a], b: idx[b], t, len: Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1]), hp: t === 'torso' ? 999 : t === 'head' ? 40 : 30}));
  const braces = [{a: idx.hd, b: idx.pv, len: Math.hypot(J.hd[0] - J.pv[0], J.hd[1] - J.pv[1]), k: .25}];
  const b = {pts, sticks, braces, st, isP, face: c.face, gunId: c.gunId, t: 0, sleep: 0, idx, et: isP ? null : c.t, sc: c.sc || 1};
  if (kick) applyKick(b, kick);
  bodies.push(b); if (bodies.length > 26) bodies.splice(0, 1);
  return b;
}
function applyKick(b, k){   // k = {x, y, vx, vy, r}: push points near (x,y)
  for (const p of b.pts){ const d = Math.hypot(p.x - k.x, p.y - k.y), w = clamp(1 - d / (k.r || 40), .15, 1); p.px -= k.vx * w * STEP; p.py -= k.vy * w * STEP; }
  b.sleep = 0;
}
function sever(b, si){   // split the upper point of a stick so that limb (and what hangs off it) flies free
  const s = b.sticks[si]; if (!s || s.cut) return; s.cut = true;
  const p = b.pts[s.a], np = {x: p.x, y: p.y, px: p.px, py: p.py}; b.pts.push(np); const ni = b.pts.length - 1; (b.stubs = b.stubs || []).push([s.a, ni]); s.a = ni;
  b.braces = b.braces.filter(br => !(s.t === 'head' && (br.a === s.b || br.b === s.b)));
  const pvx = rnd(-1, 1) * 2, pvy = -rnd(1, 3); np.px -= pvx; np.py -= pvy;
  sparks(p.x, p.y, 16, 380, '#ffd27a'); oil(p.x, p.y, 10, 260); sfx.clank(p.x, true);
  b.leak = (b.leak || 0) + 1.5; b.leakAt = ni;
}
function simBody(b, dt){
  if (b.sleep > 90) return; b.t += dt;
  const gy = 1900 * dt * dt, damp = .995;
  let moved = 0;
  for (const p of b.pts){
    const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + gy;
    moved = Math.max(moved, Math.abs(vx) + Math.abs(vy));
  }
  for (let it = 0; it < 5; it++){
    for (const s of b.sticks){ const a = b.pts[s.a], c = b.pts[s.b]; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .001, df = (d - s.len) / d * .5; a.x += dx * df; a.y += dy * df; c.x -= dx * df; c.y -= dy * df; }
    for (const s of b.braces){ const a = b.pts[s.a], c = b.pts[s.b]; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .001; if (d < s.len * .7){ const df = (d - s.len * .7) / d * .5 * s.k; a.x += dx * df; a.y += dy * df; c.x -= dx * df; c.y -= dy * df; } }
    for (const p of b.pts) collidePoint(p, 3);
  }
  if (b.leak > 0 && Math.random() < .35){ const p = b.pts[b.leakAt] || b.pts[1]; oil(p.x, p.y, 1, 120); b.leak -= dt; }
  if (b.spark > 0){ b.spark -= dt; if (Math.random() < .2){ const p = b.pts[(Math.random() * b.pts.length) | 0]; sparks(p.x, p.y, 2, 200, '#ffd27a'); } }
  b.sleep = moved < .06 ? b.sleep + 1 : 0;
}
function collidePoint(p, r){
  for (const s of SOL){
    if (p.x < s.x - r || p.x > s.x + s.w + r || p.y < s.y - r || p.y > s.y + s.h + r) continue;
    if (s.k === 'p'){ if (p.py <= s.y - r + .5 && p.y > s.y - r){ p.y = s.y - r; p.px = p.x - (p.x - p.px) * .6; } continue; }
    if (p.py <= s.y - r + .5){ p.y = s.y - r; p.px = p.x - (p.x - p.px) * .6; }
    else if (p.py >= s.y + s.h + r - .5){ p.y = s.y + s.h + r; }
    else if (p.px <= s.x - r + .5){ p.x = s.x - r; p.px = p.x + (p.x - p.px) * .3; }
    else if (p.px >= s.x + s.w + r - .5){ p.x = s.x + s.w + r; p.px = p.x + (p.x - p.px) * .3; }
    else { p.y = s.y - r; }
  }
}
function drawBody(b){
  const st = b.st, k0 = b.sc || 1, P_ = k0 === 1 ? b.pts : b.pts.map(p => ({x: p.x / k0, y: p.y / k0})), pt = i => [P_[i].x, P_[i].y], done = new Set(), f = b.face;
  if (k0 !== 1){ g.save(); g.scale(k0, k0); }
  const find = (t, from) => b.sticks.find(s => s.t === t && s.a === from && !done.has(s));
  const late = [];
  // legs first, then torso + pelvis, then arms and head on top
  for (const s of b.sticks) if (s.t === 'thigh' && !done.has(s)){ done.add(s); const sh = find('shin', s.b); if (sh){ done.add(sh); legParts(pt(s.a), pt(s.b), pt(sh.b), f, st, false); } else { softLimb([pt(s.a), pt(s.b)], [12, 8.5], st, false); plate(pt(s.a), pt(s.b), .1, .8, 5.6, 4.3, st, false, 1.3); } }
  for (const s of b.sticks) if (s.t === 'shin' && !done.has(s)){ done.add(s); const k = pt(s.a), fo = pt(s.b); softLimb([k, [fo[0], fo[1] - 5]], [8.5, 6.5], st, false); plate(k, fo, .14, .8, 4.3, 3.4, st, false, .9); boot(k, fo, f, st, false); }
  const tor = b.sticks.find(s => s.t === 'torso'); if (tor){ drawTorso(pt(tor.b), pt(tor.a), f, st, false, b.isP); pelvisPlate(pt(tor.a), pt(tor.b), f, st); }
  for (const s of b.sticks) if (s.t === 'uarm' && !done.has(s)){ done.add(s); const la = find('larm', s.b); if (la){ done.add(la); armParts(pt(s.a), pt(s.b), pt(la.b), st, false); } else { softLimb([pt(s.a), pt(s.b)], [9.5, 7], st, false); plate(pt(s.a), pt(s.b), .3, .86, 3.9, 3.3, st, false, .6); } }
  for (const s of b.sticks) if (s.t === 'larm' && !done.has(s)){ done.add(s); softLimb([pt(s.a), pt(s.b)], [7, 6], st, false); plate(pt(s.a), pt(s.b), .16, .78, 3.9, 3.1, st, false, .8); }
  for (const s of b.sticks){ if (s.t === 'head') drawHead(pt(s.b), pt(s.a), f, st, false, b.isP); else if (s.t === 'gun') drawGun(s.gid, P_[s.a].x, P_[s.a].y, Math.atan2(P_[s.b].y - P_[s.a].y, P_[s.b].x - P_[s.a].x), 1, '#552222'); else if (s.t === 'shell') drawShell(P_[s.a], P_[s.b], s); }
  // torn-off wires sticking out where a limb came off
  if (b.stubs) for (const [i, j] of b.stubs) for (const k of [i, j]){ const p = P_[k]; if (!p) continue; for (let w = 0; w < 3; w++){ const an = (k * 1.7 + w * 2.1) % TAU; g.strokeStyle = ['#ff4a3a', '#ffc84a', '#8fd0ff'][w]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x + Math.cos(an) * 4, p.y + Math.sin(an) * 4, p.x + Math.cos(an + .6) * 7, p.y + Math.sin(an + .6) * 7); g.stroke(); } }
  if (k0 !== 1) g.restore();
}
function drawShell(a, c, s){ g.save(); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2); g.rotate(Math.atan2(c.y - a.y, c.x - a.x)); const l = s.len / 2 + 6;
  g.fillStyle = '#121418'; g.beginPath(); g.ellipse(0, 0, l + 1, s.w / 2 + 1, 0, 0, TAU); g.fill(); g.fillStyle = '#3d434e'; g.beginPath(); g.ellipse(0, 0, l, s.w / 2, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-l * .6, -s.w / 2 + 1, l * 1.2, 2); if (s.eye){ g.fillStyle = '#3a0a0a'; g.beginPath(); g.arc(l * .3, 0, 3, 0, TAU); g.fill(); } g.restore(); }
function debris(x, y, vx, vy, t, len, extra){
  const an = rnd(0, TAU), a = {x: x - Math.cos(an) * len / 2, y: y - Math.sin(an) * len / 2}, c = {x: x + Math.cos(an) * len / 2, y: y + Math.sin(an) * len / 2};
  const spin = rnd(-6, 6);
  a.px = a.x - (vx - Math.sin(an) * spin * len / 2) * STEP; a.py = a.y - (vy + Math.cos(an) * spin * len / 2) * STEP; c.px = c.x - (vx + Math.sin(an) * spin * len / 2) * STEP; c.py = c.y - (vy - Math.cos(an) * spin * len / 2) * STEP;
  const b = {pts: [a, c], sticks: [Object.assign({a: 0, b: 1, t, len, hp: 999}, extra || {})], braces: [], st: STYLE_E, face: 1, t: 0, sleep: 0, spark: 1};
  bodies.push(b); if (bodies.length > 40) bodies.splice(0, 1); return b;
}

/* ------------------------------------------------------------------ particles + decals ------------------------------------------------------------------ */
function sparks(x, y, n, sp, col){ for (let i = 0; i < n; i++){ const a = rnd(0, TAU), v = rnd(.2, 1) * sp; parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .2, life: rnd(.25, .6), t: 0, col: col || '#ffe08a'}); } }
function dirSparks(x, y, an, n, sp, col, spread){ for (let i = 0; i < n; i++){ const a = an + rnd(-1, 1) * (spread || .7), v = rnd(.3, 1) * sp; parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.15, .45), t: 0, col: col || '#ffe08a'}); } }
function oil(x, y, n, sp){ for (let i = 0; i < n; i++){ const a = rnd(0, TAU), v = rnd(.2, 1) * sp; parts.push({k: 'oil', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, life: 2.5, t: 0, r: rnd(1.2, 3)}); } }
function smoke(x, y, n, r, col){ for (let i = 0; i < n; i++) parts.push({k: 'smoke', x: x + rnd(-r, r) * .5, y: y + rnd(-r, r) * .5, vx: rnd(-30, 30), vy: rnd(-60, -10), life: rnd(.8, 1.6), t: 0, r: r * rnd(.4, .9), col: col || '60,64,72'}); }
function casing(x, y, an, f){ parts.push({k: 'case', x, y, vx: -f * rnd(60, 140) + Math.cos(an) * 20, vy: -rnd(150, 260), life: 1.6, t: 0, rot: 0, vr: rnd(-20, 20)}); }
function decalHole(x, y){ if (!wg) return; wg.fillStyle = 'rgba(10,12,16,.85)'; wg.beginPath(); wg.arc(x, y, 2.4, 0, TAU); wg.fill(); wg.fillStyle = 'rgba(255,200,140,.25)'; wg.beginPath(); wg.arc(x - .6, y - .6, 1, 0, TAU); wg.fill(); }
function decalOil(x, y, r){ if (!wg) return; wg.fillStyle = 'rgba(14,12,10,.55)'; wg.beginPath(); wg.ellipse(x, y, r * 1.8, r * .8, 0, 0, TAU); wg.fill(); }
function decalScorch(x, y, r){ if (!wg) return; const gr = wg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); wg.fillStyle = gr; wg.beginPath(); wg.arc(x, y, r, 0, TAU); wg.fill(); }
function updParts(dt){
  for (let i = parts.length - 1; i >= 0; i--){
    const p = parts[i]; p.t += dt; if (p.t > p.life){ parts.splice(i, 1); continue; }
    if (p.k === 'spark'){ p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = solidAt(p.x, p.y); if (s){ p.vy *= -.35; p.vx *= .6; p.y = Math.min(p.y, s.y - 1); } }
    else if (p.k === 'oil'){ p.vy += 1500 * dt; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt, s = solidAt(nx, ny, true); if (s && s.k !== 'p' || (s && p.y <= s.y)){ decalOil(nx, Math.max(s.y, Math.min(ny, s.y + s.h)), p.r); parts.splice(i, 1); continue; } p.x = nx; p.y = ny; }
    else if (p.k === 'smoke'){ p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .98; p.r += 14 * dt; }
    else if (p.k === 'case'){ p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; const s = solidAt(p.x, p.y + 2, true); if (s && p.vy > 0){ p.y = s.y - 2; p.vy *= -.35; p.vx *= .5; p.vr *= .5; if (Math.abs(p.vy) > 60) sfx.ping(p.x); } }
    else if (p.k === 'ring' || p.k === 'flash' || p.k === 'muzzle'){}
  }
  if (parts.length > 900) parts.splice(0, parts.length - 900);
}
function drawParts(top){
  for (const p of parts){
    const k = 1 - p.t / p.life;
    if (p.k === 'smoke' && !top){ g.fillStyle = 'rgba(' + p.col + ',' + (k * .35).toFixed(3) + ')'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    if (p.k === 'oil' && !top){ g.fillStyle = '#16120e'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    if (p.k === 'case' && !top){ g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#d9a640'; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
  }
  if (!top) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const p of parts){
    const k = 1 - p.t / p.life;
    if (p.k === 'spark'){ g.strokeStyle = p.col; g.globalAlpha = k; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); g.stroke(); }
    else if (p.k === 'ring'){ const r = p.r0 + (p.r1 - p.r0) * Math.pow(p.t / p.life, .5); g.globalAlpha = k * .8; g.strokeStyle = p.col; g.lineWidth = 6 * k + 1; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke(); }
    else if (p.k === 'flash'){ g.globalAlpha = k; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, p.col + '1)'); gr.addColorStop(.35, p.col + '.55)'); gr.addColorStop(1, p.col + '0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    else if (p.k === 'muzzle'){ g.globalAlpha = k; g.save(); g.translate(p.x, p.y); g.rotate(p.an); const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(p.r * .5, 0, p.r, p.r * .45, 0, 0, TAU); g.fill(); g.restore(); }
  }
  g.restore(); g.globalAlpha = 1;
}
function flashAt(x, y, r, col, life){ parts.push({k: 'flash', x, y, r, col, life: life || .12, t: 0}); }
function ring(x, y, r0, r1, col, life){ parts.push({k: 'ring', x, y, r0, r1, col, life, t: 0}); }

/* ------------------------------------------------------------------ the player ------------------------------------------------------------------ */
// Jumping (owner, Dec 2026: wanted it floatier, "zero gravity"; then: no rocket boost in the air, just a tiny extra lift each time you
// press jump again, a few times at most, no flame or animation, and more anti-gravity): low gravity, long hang time near the top,
// slow falls, a soft early release, and air hops (HOPS + Jet Capacitor) that ease the speed up a little over .12 s.
const GRAV = 1120, JUMPV = 580, HOPV = 110, HOPMIN = 200, HOPMAX = 360, HOPS = 2, FALLMAX = 700;   // ground jump ~180 px, each air hop ~55 px more
function newPlayer(x, y){
  const R = RUN, gs = R.guns.map(gunStats), mh = 100 + 25 * R.suit.armor;
  return {x, y, vx: 0, vy: 0, hw: 11, h: 68, face: 1, aim: 0, ground: null, phase: 0, recoil: 0, crouch: false, landT: 0, coyote: 0, jumpBuf: 0, jets: 0, jetsMax: HOPS + R.suit.jet, jetT: 0, hopT: 0, jetTo: 0, hop: false,
    dropT: 0, dropS: null, maxHp: mh, hp: mh, gun: 0, last: 0, gs, mags: gs.map(s => s.mag), reloadT: 0, cool: 0, nadeMax: 3 + R.nade.cap, nades: 3 + R.nade.cap,
    slow: 1, slowLock: 0, slowDur: 3.2 * (1 + .4 * R.suit.core), slowRe: 9 / (1 + .6 * R.suit.core), hurtT: 0, gunId: gs[0].id, gcol: gs[0].col, dead: false};
}
function switchGun(i){ if (!P || P.dead || i === P.gun || i < 0 || i >= P.gs.length) return; P.last = P.gun; P.gun = i; P.gunId = P.gs[i].id; P.gcol = P.gs[i].col; P.reloadT = 0; P.cool = Math.max(P.cool, .18); sfx.tick(); }
function updPlayer(dt){
  const p = P;
  if (p.dead) return;
  const left = keys.has('KeyA') || keys.has('ArrowLeft'), right = keys.has('KeyD') || keys.has('ArrowRight');
  const jumpP = pressed.has('KeyW') || pressed.has('Space') || pressed.has('ArrowUp'), jumpH = keys.has('KeyW') || keys.has('Space') || keys.has('ArrowUp');
  const down = keys.has('KeyS') || keys.has('ArrowDown');
  // aim
  const mx = mouse.x + cam.x, my = mouse.y + cam.y;
  const J0 = pose(p), sx = J0.nk[0], sy = J0.nk[1] + 4;
  p.aim = Math.atan2(my - sy, mx - sx); p.face = mx >= p.x ? 1 : -1;
  // crouch (drop through a one-way platform with S + jump)
  const wantCrouch = down && p.ground;
  if (wantCrouch && !p.crouch){ p.crouch = true; p.h = 48; }
  else if (!wantCrouch && p.crouch){ // stand up only if there is room
    let room = true; for (const s of SOL) if (s.k !== 'p' && p.x + p.hw > s.x && p.x - p.hw < s.x + s.w && p.y - 68 < s.y + s.h && p.y - 48 > s.y) room = false;
    if (room){ p.crouch = false; p.h = 68; } }
  const ax = (right ? 1 : 0) - (left ? 1 : 0), top = p.crouch ? 120 : 310;
  const acc = p.ground ? 2800 : 1700;
  if (ax) p.vx = clamp(p.vx + ax * acc * dt, -top, top); else { const fr = (p.ground ? 2600 : 320) * dt; p.vx = Math.abs(p.vx) <= fr ? 0 : p.vx - Math.sign(p.vx) * fr; }
  if (Math.abs(p.vx) > top) p.vx = Math.sign(p.vx) * Math.max(top, Math.abs(p.vx) - 2400 * dt);
  // jumping: buffer + coyote time; jet jumps in the air are a short thrust that eases in
  p.jumpBuf = jumpP ? .13 : Math.max(0, p.jumpBuf - dt); p.coyote = p.ground ? .1 : Math.max(0, p.coyote - dt);
  if (p.jumpBuf > 0){
    if (down && p.ground && p.ground.k === 'p'){ p.dropT = .25; p.dropS = p.ground; p.ground = null; p.jumpBuf = 0; p.vy = 60; }
    else if (p.coyote > 0){ p.vy = -JUMPV; p.coyote = 0; p.jumpBuf = 0; p.ground = null; p.hop = true; if (p.crouch){ p.crouch = false; p.h = 68; } sfx.step(); }
    else if (p.jets > 0 && jumpP){ p.jets--; p.jumpBuf = 0; p.hopT = .12; p.hop = false; p.jetTo = -clamp(-Math.min(0, p.vy) + HOPV, HOPMIN, HOPMAX); sfx.hop(); }   // a small extra lift, nothing more
  }
  let gy = GRAV;
  if (p.hopT > 0){ p.vy += (p.jetTo - p.vy) * (1 - Math.exp(-dt * 30)); gy *= .3; }
  else if (!p.ground){ if (Math.abs(p.vy) < 210) gy *= .38; else if (p.vy > 0) gy *= .8; if (p.hop && p.vy < 0 && !jumpH) gy *= 1.8; }   // long hang at the top, slow fall; let go early = shorter hop
  p.vy = Math.min(p.vy + gy * dt, FALLMAX);
  p.dropT -= dt; if (p.dropT <= 0) p.dropS = null;
  const wasG = !!p.ground, vyB = p.vy;
  moveBody(p, dt);
  if (p.ground){ p.jets = p.jetsMax; p.hop = false; if (!wasG){ p.landT = clamp(vyB / 3200, .02, .14); if (vyB > 450) sfx.land(); } }
  p.landT = Math.max(0, p.landT - dt); p.hopT = Math.max(0, p.hopT - dt);
  animate(p, dt);
  if (p.ground && Math.abs(p.vx) > 10){ const ph0 = p.phase; p.phase += Math.abs(p.vx) * dt * .045; if (Math.floor(ph0 / Math.PI) !== Math.floor(p.phase / Math.PI)) sfx.step(); }
  // shooting
  const gn = p.gs[p.gun];
  p.cool -= dt; p.recoil = Math.max(0, p.recoil - dt * 40);
  if (p.reloadT > 0){ p.reloadT -= dt; if (p.reloadT <= 0) p.mags[p.gun] = gn.mag; }
  if (pressed.has('KeyR') && p.reloadT <= 0 && p.mags[p.gun] < gn.mag){ p.reloadT = gn.reload; sfx.reload(); }
  for (let i = 0; i < p.gs.length; i++) if (pressed.has('Digit' + (i + 1))) switchGun(i);
  if (pressed.has('KeyQ')) switchGun(p.last);
  const trig = gn.auto ? mouse.down : (mouse.down && !p.trigHeld);
  if (trig && p.cool <= 0 && p.reloadT <= 0){
    if (p.mags[p.gun] <= 0){ sfx.empty(); p.reloadT = gn.reload; sfx.reload(); p.cool = .2; }
    else fire(p, gn);
  }
  p.trigHeld = mouse.down;
  if (pressed.has('KeyG') || pressed.has('Grenade')) throwNade();
  if (pressed.has('KeyT') && RUN.nade.own.length > 1){ const o = RUN.nade.own; RUN.nade.eq = o[(o.indexOf(RUN.nade.eq) + 1) % o.length]; toast(NADES[RUN.nade.eq].name + ' GRENADES', NADES[RUN.nade.eq].col, 1.2); sfx.tick(); }
  if (pressed.has('KeyC')) cycleGear();
  if (pressed.has('KeyF')) useGear();
  // slow motion (Shift): drains, recharges after a pause
  const wantSlow = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && p.slow > .02 && p.slowLock <= 0;
  if (wantSlow){ if (!p.slowing) sfx.slow(true); p.slowing = true; p.slow = Math.max(0, p.slow - dt / p.slowDur); if (p.slow <= 0){ p.slowLock = 1.2; } }
  else { if (p.slowing) sfx.slow(false); p.slowing = false; p.slowLock -= dt; if (p.slowLock <= -.6) p.slow = Math.min(1, p.slow + dt / p.slowRe); }
  p.hurtT = Math.max(0, p.hurtT - dt); p.healT = Math.max(0, (p.healT || 0) - dt);
  // pickups, checkpoint, exit
  for (const k of pickups) if (!k.got && Math.abs(k.x - p.x) < 26 && Math.abs(k.y - (p.y - 30)) < 44){
    if ((k.t === 'cr' || k.t === 'sh') && p.hp >= p.maxHp) continue;
    if (k.t === 'gr' && p.nades >= p.nadeMax) continue;
    k.got = true;
    if (k.t === 'cr' || k.t === 'sh'){ const n = Math.round((k.t === 'cr' ? 40 : 12) * DF().heal); p.hp = Math.min(p.maxHp, p.hp + n); toast('+' + n + ' HEALTH · VITAE', '#b98aff'); sfx.crystal(); p.healT = .6;
      for (let i = 0; i < 18; i++){ const a = rnd(0, TAU); parts.push({k: 'spark', x: k.x, y: k.y, vx: Math.cos(a) * rnd(60, 260), vy: Math.sin(a) * rnd(60, 260) - 80, life: rnd(.3, .7), t: 0, col: i % 2 ? '#c9a6ff' : '#6ff5ff'}); } ring(k.x, k.y, 6, 46, 'rgba(190,150,255,.9)', .35); }
    else { sfx.pick(); p.nades = Math.min(p.nadeMax, p.nades + 2); toast('+2 GRENADES', '#ffcf5a'); }
  }
  updPods(p, dt);
  for (const c of LEVEL.check) if (checkpoint[0] < c[0] && p.x > c[0]){ checkpoint = c.slice(); toast('CHECKPOINT', '#38e8ff'); sfx.pick(); }
  const ex = LEVEL.exit; if (Math.abs(p.x - ex[0]) < 40 && p.y > ex[1] - 80){
    const left2 = enemies.filter(e => !e.dead).length, lp = podsLeft();
    if (!left2 && !lp) win(); else if (!p.exitMsg){ p.exitMsg = 2; toast(left2 ? 'DESTROY ALL UNITS FIRST · ' + left2 + ' LEFT' : 'WAKE THE SLEEPERS FIRST · ' + lp + ' LEFT', '#ff6a6a'); }
  }
  if (p.exitMsg) p.exitMsg = Math.max(0, p.exitMsg - dt);
  if (p.y > LEVEL.h + 200) hurtPlayer(999, p.x, p.y);
}
function fire(p, gn){ if (stats && stats.guns) stats.guns.add(gn.id);
  const J = pose(p), id = gn.id, mx = J.h2[0] + Math.cos(p.aim) * gn.len, my = J.h2[1] + Math.sin(p.aim) * gn.len;
  p.mags[p.gun]--; p.cool = 1 / gn.rate; p.recoil = gn.kick; shake = Math.max(shake, gn.shake); stats.shots++;
  const fc = {scatter: 'rgba(255,190,90,', rocket: 'rgba(255,150,70,', arc: 'rgba(200,150,255,'}[id] || 'rgba(90,220,255,';
  parts.push({k: 'muzzle', x: mx, y: my, an: p.aim, r: id === 'scatter' ? 26 : id === 'rail' || id === 'rocket' ? 30 : id === 'pistol' ? 13 : 16, col: gn.col, life: .06, t: 0}); flashAt(mx, my, 60, fc, .07);
  if (id === 'pistol' || id === 'rifle' || id === 'scatter') casing(J.h2[0], J.h2[1] - 2, p.aim, p.face);
  if (sfx[id]) sfx[id](); else sfx.rifle();
  if (id === 'rail'){ railShot(mx, my, p.aim, gn); if (p.ground) p.vx -= Math.cos(p.aim) * 120; else { p.vx -= Math.cos(p.aim) * 260; p.vy -= Math.sin(p.aim) * 260; } return; }
  if (id === 'arc'){ arcShot(mx, my, p.aim, gn); return; }
  if (id === 'rocket'){ rockets.push({x: mx, y: my, vx: Math.cos(p.aim) * gn.speed + p.vx * .3, vy: Math.sin(p.aim) * gn.speed, dmg: gn.dmg, seek: gn.seek, t: 0}); smoke(mx, my, 4, 14, '150,150,150');
    if (!p.ground){ p.vx -= Math.cos(p.aim) * 160; p.vy -= Math.sin(p.aim) * 160; } return; }
  if (id === 'scatter' && !p.ground){ p.vx -= Math.cos(p.aim) * 180; p.vy -= Math.sin(p.aim) * 220; }
  const sp = gn.spread * (p.crouch ? .55 : 1) * (p.ground ? 1 : 1.3);
  for (let i = 0; i < gn.pellets; i++){ const a = p.aim + rnd(-1, 1) * sp, v = gn.speed * rnd(.92, 1.05);
    bullets.push({x: mx, y: my, px: mx, py: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: gn.dmg, col: gn.col, life: .8, id, w: id === 'scatter' ? 2 : id === 'pistol' ? 2 : 2.4, shot: stats.shots, ap: gn.ap, hits: []}); }
}
function railShot(x, y, an, gn){
  const dx = Math.cos(an), dy = Math.sin(an); let ex = x, ey = y, L = 0;
  for (; L < 2200; L += 4){ ex = x + dx * L; ey = y + dy * L; if (solidAt(ex, ey)) break; }
  beams.push({x, y, ex, ey, t: 0, life: .45});
  for (let i = 0; i < L; i += 26) parts.push({k: 'spark', x: x + dx * i + rnd(-3, 3), y: y + dy * i + rnd(-3, 3), vx: rnd(-40, 40) - dy * rnd(-80, 80), vy: rnd(-40, 40) + dx * rnd(-80, 80), life: rnd(.2, .5), t: 0, col: '#9fb4ff'});
  if (L < 2200){ decalHole(ex, ey); decalScorch(ex, ey, 10); sparks(ex, ey, 18, 420, '#bcd0ff'); flashAt(ex, ey, 50, 'rgba(120,150,255,', .15); }
  let hitAny = false;
  for (const e of enemies){ if (e.dead) continue; const h = hitTest(e, x, y, ex, ey, 2); if (h){ hitAny = true; damage(e, gn.dmg * (h.part === 'head' ? 1.5 : 1), h, dx * 900, dy * 900, true); } }
  for (const b of bodies) hitBody(b, x, y, ex, ey, 60, dx * 900, dy * 900, 3);
  if (hitAny) stats.hits++;
}
// Arc Caster: lightning finds the robot nearest the aim line, then jumps to the closest others
function arcShot(x, y, an, gn){
  let best = null, bs = 1e9;
  for (const e of enemies){ if (e.dead) continue; const c = centerOf(e), dx = c[0] - x, dy = c[1] - y, d = Math.hypot(dx, dy); if (d > gn.range) continue;
    const da = Math.abs(angDiff(Math.atan2(dy, dx), an)); if (da > .55) continue; const sc = d * (1 + da * 3); if (sc < bs && los(x, y, c[0], c[1])){ bs = sc; best = e; } }
  if (!best){ let L = 0; for (; L < 240; L += 6) if (solidAt(x + Math.cos(an) * L, y + Math.sin(an) * L)) break;
    const ex = x + Math.cos(an) * L, ey = y + Math.sin(an) * L; arcs.push({pts: zig([x, y], [ex, ey]), t: 0, life: .14}); sparks(ex, ey, 6, 200, '#d9b8ff'); return; }
  stats.hits++;
  const hit = []; let cur = best, from = [x, y];
  for (let i = 0; i < gn.chain && cur; i++){
    const c = centerOf(cur); arcs.push({pts: zig(from, c), t: 0, life: .2}); hit.push(cur); flashAt(c[0], c[1], 40, 'rgba(200,150,255,', .12);
    damage(cur, gn.dmg * (i ? .8 : 1), {part: 'torso', x: c[0], y: c[1]}, (c[0] - from[0]) * .4, -100, false);
    from = c; let nx = null, nd = 230;
    for (const e of enemies){ if (e.dead || hit.includes(e)) continue; const c2 = centerOf(e), d = Math.hypot(c2[0] - c[0], c2[1] - c[1]); if (d < nd && los(c[0], c[1], c2[0], c2[1])){ nd = d; nx = e; } }
    cur = nx;
  }
}
function zig(a, b){ const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 22)), o = []; for (let i = 0; i <= n; i++){ const t = i / n, j = i && i < n ? 11 : 0; o.push([a[0] + (b[0] - a[0]) * t + rnd(-j, j), a[1] + (b[1] - a[1]) * t + rnd(-j, j)]); } return o; }
const angDiff = (a, b) => ((a - b + Math.PI * 3) % TAU) - Math.PI;
function throwNade(){
  const p = P; if (p.nades <= 0){ sfx.empty(); return; } p.nades--;
  const J = pose(p), v = 620, ty = RUN.nade.eq;
  nades.push({x: J.h1[0], y: J.h1[1] - 4, vx: Math.cos(p.aim) * v + p.vx * .5, vy: Math.sin(p.aim) * v - 160 + Math.min(0, p.vy * .3), t: ty === 'sticky' ? 4 : 1.7, rot: 0, type: ty});
  osc('triangle', 500, 300, .08, .06);
}
function hurtPlayer(d, sx, sy){
  const p = P; if (p.dead || state !== 'play' || d <= 0) return;
  d *= DF().hurt; p.hp -= d; p.hurtT = .35; shake = Math.max(shake, 4); sfx.hurt();
  if (p.hp <= 0){
    p.dead = true; p.hp = 0; deadT = 0; stats.deaths++; say(axLine('die'), .9);
    const J = pose(p), dx = p.x - sx, dy = (p.y - 30) - sy, l = Math.hypot(dx, dy) || 1;
    makeRagdoll(p, J, pStyle(), true, {x: J.nk[0], y: J.nk[1], vx: dx / l * 420, vy: dy / l * 300 - 200, r: 40});
    sparks(J.nk[0], J.nk[1], 30, 500, '#9fefff'); sfx.die(); slowA = 1;
  }
}

/* ------------------------------------------------------------------ gear (single-use items) ------------------------------------------------------------------ */
function cycleGear(){
  const have = GORDER.filter(k => RUN.gear[k] > 0);
  if (!have.length){ toast('NO GEAR · BUY SOME IN THE ARMORY', '#ff8a6a', 1.4); sfx.deny(); return; }
  RUN.gsel = have[(have.indexOf(RUN.gsel) + 1) % have.length]; sfx.tick(); toast(GEAR[RUN.gsel].name + ' ×' + RUN.gear[RUN.gsel], GEAR[RUN.gsel].col, 1.1);
}
function useGear(){
  if (!(RUN.gear[RUN.gsel] > 0)){ const have = GORDER.filter(k => RUN.gear[k] > 0); if (!have.length){ toast('NO GEAR · BUY SOME IN THE ARMORY', '#ff8a6a', 1.4); sfx.deny(); return; } RUN.gsel = have[0]; }
  const k = RUN.gsel, p = P;
  if (k === 'medkit'){ if (p.hp >= p.maxHp){ toast('HEALTH IS ALREADY FULL', '#c9a6ff', 1.2); return; } p.hp = Math.min(p.maxHp, p.hp + 50); p.healT = .6; sfx.crystal(); toast('+50 HEALTH', '#c9a6ff'); }
  else if (k === 'claymore' || k === 'turret'){
    if (!p.ground){ toast('STAND ON SOMETHING TO PUT IT DOWN', '#ff8a6a', 1.3); sfx.deny(); return; }
    const x = clamp(p.x + p.face * (k === 'claymore' ? 22 : 28), p.ground.x + 8, p.ground.x + p.ground.w - 8);
    gearObjs.push(k === 'claymore' ? {k, x, y: p.ground.y, face: p.face, arm: .7, life: 1} : {k, x, y: p.ground.y, face: p.face, life: 25, cool: .6, aim: p.face > 0 ? 0 : Math.PI});
    sfx.place();
  }
  else if (k === 'decoy'){ const J = pose(p), cj = {}; for (const n in J) cj[n] = J[n].slice(); gearObjs.push({k, x: p.x, y: p.y, face: p.face, aim: p.aim, gunId: p.gunId, gcol: p.gcol, recoil: 0, jetT: 0, J: cj, life: 8}); sfx.place(); toast('DECOY ACTIVE', '#7dffb0', 1.2); }
  else if (k === 'bubble'){ gearObjs.push({k, x: p.x, y: p.y - 40, r: 230, life: 7}); sfx.slow(true); }
  RUN.gear[k]--;
}
function updGear(dt){
  for (let i = gearObjs.length - 1; i >= 0; i--){
    const o = gearObjs[i];
    if (o.k === 'claymore'){
      o.arm -= dt; if (o.arm > 0 || o.life <= 0) continue;
      for (const e of enemies){ if (e.dead || ET[e.t].fly) continue; const dx = e.x - o.x; if (Math.sign(dx) === o.face && Math.abs(dx) < 150 && Math.abs(e.y - o.y) < 50){
        o.life = 0; explode(o.x + o.face * 30, o.y - 18, 165, 240, {self: .3}); break; } }
    } else if (o.k === 'turret'){
      o.life -= dt; o.cool -= dt; const mx = o.x, my = o.y - 30; let best = null, bd = 720;
      for (const e of enemies){ if (e.dead) continue; const c = centerOf(e), d = Math.hypot(c[0] - mx, c[1] - my); if (d < bd && los(mx, my, c[0], c[1])){ bd = d; best = c; } }
      if (best){ const ta = Math.atan2(best[1] - my, best[0] - mx); o.aim += clamp(angDiff(ta, o.aim), -6 * dt, 6 * dt);
        if (o.cool <= 0 && Math.abs(angDiff(ta, o.aim)) < .15){ o.cool = .17; const a = o.aim + rnd(-.03, .03), x = mx + Math.cos(o.aim) * 20, y = my + Math.sin(o.aim) * 20;
          bullets.push({x, y, px: x, py: y, vx: Math.cos(a) * 2400, vy: Math.sin(a) * 2400, dmg: 10, col: '#38e8ff', life: .6, id: 'turret', w: 2, shot: -1, hits: []});
          parts.push({k: 'muzzle', x, y, an: o.aim, r: 12, col: '#38e8ff', life: .05, t: 0}); osc('square', 1500, 500, .04, .03, panFor(x)); } }
    } else o.life -= dt;
    if (o.life <= 0 && (o.k !== 'claymore' || o.arm <= 0)){ if (o.k === 'turret' || o.k === 'decoy'){ sparks(o.x, o.y - 30, 14, 260, o.k === 'turret' ? '#9fefff' : '#7dffb0'); } gearObjs.splice(i, 1); }
  }
}
// what a robot goes after: you, or a holo decoy if one is nearer (it counts as a bit nearer than it is)
function tgtOf(e){
  let best = null, bd = 1e9;
  if (!P.dead){ const c = chestOf(); best = {x: c[0], y: c[1]}; bd = Math.hypot(c[0] - e.x, c[1] - e.y); }
  for (const o of gearObjs) if (o.k === 'decoy' && o.life > 0){ const d = Math.hypot(o.x - e.x, o.y - 46 - e.y) * .55; if (d < bd){ bd = d; best = {x: o.x, y: o.y - 46, decoy: o}; } }
  return best;
}
function slowF(x, y){ for (const o of gearObjs) if (o.k === 'bubble' && o.life > 0 && Math.hypot(x - o.x, y - o.y) < o.r) return .15; return 1; }

/* ------------------------------------------------------------------ enemies ------------------------------------------------------------------ */
// Every AXIOM robot type. Walkers share the skeleton; fly = floating drones; c = the little crawler mine.
const ET = {
  s: {name: 'SENTINEL', hp: 110, loot: 50, speed: 150, near: 240, far: 520, gun: 'elaser', see: 720},
  d: {name: 'HUNTER DRONE', hp: 45, loot: 40, fly: true},
  r: {name: 'RUSHER', hp: 70, loot: 60, speed: 330, gun: 'blade', see: 800},
  h: {name: 'BULWARK', hp: 130, loot: 90, speed: 95, near: 200, far: 420, gun: 'epistol', see: 760},
  n: {name: 'LONGSHOT', hp: 85, loot: 90, speed: 70, near: 520, far: 1250, gun: 'esniper', see: 1300},
  c: {name: 'CRAWLER MINE', hp: 14, loot: 25},
  k: {name: 'JUGGERNAUT', hp: 750, loot: 280, speed: 65, near: 260, far: 480, gun: 'minigun', see: 800, sc: 1.3, armor: 10},
  m: {name: 'MENDER', hp: 70, loot: 120, fly: true},
  W: {name: 'THE WARDEN', hp: 2400, loot: 800, boss: true},
  R: {name: 'THE SERAPH', hp: 3400, loot: 1200, boss: true},
  X: {name: 'AXIOM PRIME', hp: 6000, loot: 2000, boss: true},
};
const INTEL = {
  d: 'Hunter drones fly above you and shoot down. Look up, and keep moving.',
  r: 'Rushers have no gun: they sprint at you and slash with arm blades, and they jump up to reach you. Shoot first. A Scatter Cannon or a claymore stops them cold.',
  h: 'Bulwarks carry a big shield that stops bullets from the front. Jump over them and shoot their backs, throw grenades, or bring something that goes through: Rail Driver, Arc Caster, armour-piercing pistol rounds or an EMP.',
  n: 'Longshots sit far away, aiming a long red laser. When the laser turns bright and blinks, MOVE: their shot hits hard. Hitting them spoils their aim.',
  c: 'Crawler mines scuttle along the floor in packs and blow up next to you. Shoot them from far away: their blast also wrecks the robots around them.',
  k: 'The Juggernaut: thick armour (weak guns barely scratch it) and a minigun that needs a second to spin up. Rockets, the Rail Driver, grenades and claymores ignore armour.',
  m: 'Menders are surgeon drones, grown around harvested human nerve tissue. They fly to wrecked robots and stitch them back together! Shoot the Menders first.',
  W: 'A giant armoured walker. Bullets bounce off its plating, so aim for its red eye (from a catwalk is easiest). When it charges into a wall it overheats: shoot the glowing vents on its back. Jump its floor shockwaves and get out of the red target rings.',
  R: 'A gunship. Its hull is armoured: shoot out its two engines first, then its glowing core drops into reach. Its red beam burns everything below it, except what is under a catwalk.',
  X: 'The mind of the machine. Six shield plates circle its eye: shoot through the gaps or break them. Move when its red lance blinks, get off yellow floor sections, and keep moving.',
};
function newEnemy(t, x, y){ const e = newEnemy0(t, x, y), k = DF().hp; if (k !== 1 && e.hp){ e.hp *= k; e.maxHp = e.hp; } return e; }
function newEnemy0(t, x, y){
  const cf = ET[t]; if (cf.boss) return newBoss(t, x, y);
  if (cf.fly) return {t, x, y, hx: x, hy: y, vx: 0, vy: 0, hp: cf.hp, maxHp: cf.hp, r: 16, face: -1, aim: Math.PI, cool: rnd(1, 2), alert: false, seenT: 0, bob: rnd(0, TAU), dead: false, react: 0, hitFlash: 0, stun: 0};
  if (t === 'c') return {t, x, y, vx: 0, vy: 0, hw: 9, h: 14, hp: cf.hp, maxHp: cf.hp, face: -1, ground: null, alert: false, seenT: 0, react: 0, dead: false, hitFlash: 0, stun: 0, fuse: 0, leg: rnd(0, 6), dropT: 0, jumpCd: 0};
  const e = {t, x, y, vx: 0, vy: 0, hw: 11, h: 68, hp: cf.hp, maxHp: cf.hp, face: Math.random() < .5 ? 1 : -1, aim: 0, ground: null, phase: rnd(0, 6), recoil: 0, crouch: false, landT: 0, dropT: 0,
    alert: false, react: 0, seenT: 0, cool: rnd(.5, 1.2), burst: 0, burstT: 0, patrolT: rnd(1, 3), dir: 1, gunId: cf.gun, dead: false, flinch: 0, hitFlash: 0, strafe: 0, strafeT: 0,
    sc: cf.sc || 1, armor: cf.armor || 0, stun: 0, jumpCd: 0, atkT: 0, aimOff: 0, charge: 0, spinT: 0, fireT: 0, spinA: 0, shieldHp: t === 'h' ? 260 : 0, shieldOff: 0, turnT: 0};
  if (e.sc > 1){ e.hw = 15; e.h = 88; }
  e.aim = e.face > 0 ? 0 : Math.PI; return e;
}
function chestOf(){ return [P.x, P.y - (P.crouch ? 32 : 46)]; }
function centerOf(e){ if (e.boss) return e.c; if (ET[e.t].fly) return [e.x, e.y]; if (e.t === 'c') return [e.x, e.y - 9]; return [e.x, e.y - e.h * .55]; }
function updEnemy(e, dt){
  if (e.dead) return; if (e.boss) return updBoss(e, dt);
  e.hitFlash = Math.max(0, e.hitFlash - dt);
  const T = tgtOf(e), pdead = !T, pc = T ? [T.x, T.y] : chestOf();
  if (e.stun > 0){ e.stun -= dt; if (Math.random() < dt * 20){ const c = centerOf(e); parts.push({k: 'spark', x: c[0] + rnd(-12, 12), y: c[1] + rnd(-20, 20), vx: rnd(-120, 120), vy: rnd(-160, 40), life: rnd(.1, .25), t: 0, col: '#8fe0ff'}); } }
  if (ET[e.t].fly) return e.t === 'm' ? updMender(e, dt, pc, pdead) : updDrone(e, dt, pc, pdead);
  if (e.t === 'c') return updCrawler(e, dt, pc, pdead, T);
  const cf = ET[e.t], J = pose(e), eye = [J.hd[0], J.hd[1]], dx = pc[0] - eye[0], dy = pc[1] - eye[1], d = Math.hypot(dx, dy);
  const facing = Math.sign(dx) === e.face;
  const see = !pdead && e.stun <= 0 && d < cf.see + 180 && (e.alert || (facing && d < cf.see) || d < 230) && los(eye[0], eye[1], pc[0], pc[1]);
  if (see){ if (!e.alert){ e.alert = true; e.react = rnd(.45, .7); } e.seenT = 2.5; e.last = pc.slice(); } else e.seenT -= dt;
  if (e.seenT < -6) e.alert = false;
  e.react -= dt; e.cool -= dt; e.recoil = Math.max(0, e.recoil - dt * 40); e.flinch = Math.max(0, e.flinch - dt); e.jumpCd -= dt; e.shieldOff = Math.max(0, e.shieldOff - dt);
  e.spinA += dt * (e.spinT > 0 || e.fireT > 0 ? 34 : 1.5); e.aimOff *= Math.exp(-dt * 7);
  let want = 0, chase = false;
  if (e.stun > 0){ e.burst = 0; e.charge = 0; e.spinT = 0; e.fireT = 0; e.atkT = 0; }
  else if (e.alert && e.last){
    // turn round: Bulwarks are slow to turn, so you can get behind them
    const wf = e.last[0] >= e.x ? 1 : -1;
    if (wf !== e.face){ if (e.t === 'h'){ e.turnT += dt; if (e.turnT > .9){ e.face = wf; e.turnT = 0; } } else e.face = wf; } else e.turnT = 0;
    const sh = [J.nk[0], J.nk[1] + 4 * e.sc];
    const ta = wf === e.face ? Math.atan2(e.last[1] - sh[1], e.last[0] - sh[0]) : (e.face > 0 ? 0 : Math.PI);
    const da = angDiff(ta, e.aim), turn = e.t === 'n' ? (e.charge > 1.15 ? 0 : 1.5) : e.t === 'k' ? 1.8 : 3.2;
    e.aim += clamp(da, -turn * dt, turn * dt) + Math.sin(time * 3 + e.phase) * .004;
    const dist = Math.abs(e.last[0] - e.x);
    if (e.t === 'r'){ chase = true; want = dist > 26 ? wf : 0; rusherAttack(e, dt, T, pc); }
    else {
      if (dist > cf.far) want = e.face; else if (dist < cf.near) want = -e.face;
      else { e.strafeT -= dt; if (e.strafeT <= 0){ e.strafeT = rnd(.8, 2); e.strafe = [-1, 0, 0, 1][(Math.random() * 4) | 0]; } want = e.strafe; }
      const ok = see && e.react <= 0 && e.cool <= 0;
      if (e.t === 's'){
        if (ok && e.burst <= 0 && Math.abs(da) < .14){ e.burst = 3; e.burstT = 0; }
        if (e.burst > 0){ e.burstT -= dt; if (e.burstT <= 0){ e.burst--; e.burstT = .13; enemyShot(e, J, 'bolt'); if (e.burst <= 0) e.cool = rnd(1.0, 1.7); } }
      } else if (e.t === 'h'){ if (ok && Math.abs(da) < .12){ enemyShot(e, J, 'bolt'); e.cool = rnd(1.1, 1.6); } }
      else if (e.t === 'n'){   // Longshot: aims a laser for 1.5 s (locks for the last .35 s), then one hard shot
        if (ok){ if (e.charge <= 0) sfx.charge(e.x); e.charge += dt; if (e.charge >= 1.5){ enemyShot(e, J, 'snipe'); e.charge = 0; e.cool = rnd(1.8, 2.5); } }
        else e.charge = Math.max(0, e.charge - dt * 2);
        if (e.charge > 0) want = 0;
      } else if (e.t === 'k'){   // Juggernaut: spins its minigun up, then sprays
        if (ok && e.spinT <= 0 && e.fireT <= 0){ e.spinT = .85; sfx.spin(e.x); }
        if (e.spinT > 0){ e.spinT -= dt; if (e.spinT <= 0) e.fireT = 1.8; }
        if (e.fireT > 0){ e.fireT -= dt; e.burstT -= dt; if (e.burstT <= 0){ e.burstT = 1 / 11; enemyShot(e, J, 'mini'); } if (e.fireT <= 0) e.cool = rnd(1.6, 2.3); }
        if (e.spinT > 0 || e.fireT > 0) want *= .3;
      }
    }
  } else {
    // patrol back and forth slowly
    e.patrolT -= dt; if (e.patrolT <= 0){ e.patrolT = rnd(1.5, 3.5); e.dir = Math.random() < .3 ? 0 : (Math.random() < .5 ? -1 : 1); }
    want = e.dir * .3; if (e.dir) e.face = e.dir; e.aim = lerp(e.aim, e.face > 0 ? .25 : Math.PI - .25, .05);
  }
  // don't walk off ledges or into walls (a Rusher chasing you down jumps off)
  const below = chase && e.last && e.last[1] > e.y + 30;
  if (want && e.ground){ const ax = e.x + Math.sign(want) * 18; if ((!solidAt(ax, e.y + 4, true) && !below) || solidAt(ax, e.y - 20)){
    if (chase && solidAt(ax, e.y - 20) && e.jumpCd <= 0){ e.vy = -900; e.jumpCd = 1; e.ground = null; } else { want = 0; if (!e.alert) e.dir = -e.dir; } } }
  if (chase && e.ground && e.last){   // Rushers jump up to you or drop through a catwalk to reach you
    if (e.last[1] < e.y - 70 && Math.abs(e.last[0] - e.x) < 300 && e.jumpCd <= 0){ e.vy = -980; e.jumpCd = 1.1; e.ground = null; }
    else if (e.last[1] > e.y + 60 && Math.abs(e.last[0] - e.x) < 60 && e.ground.k === 'p'){ e.dropT = .25; e.dropS = e.ground; e.ground = null; }
  }
  const top = cf.speed * (e.alert ? 1 : .45);
  e.vx = lerp(e.vx, Math.sign(want) * top * (e.atkT > 0 ? .2 : 1), Math.min(1, dt * 8));
  e.vy = Math.min(e.vy + 2150 * dt, 1500); e.dropT -= dt; if (e.dropT <= 0) e.dropS = null;
  moveBody(e, dt);
  if (e.ground && Math.abs(e.vx) > 5) e.phase += Math.abs(e.vx) * dt * .05;
  animate(e, dt);
  if (e.y > LEVEL.h + 200){ e.dead = true; checkClear(); }
}
function rusherAttack(e, dt, T, pc){
  const cx = e.x, cy = e.y - 40, d = Math.hypot(pc[0] - cx, pc[1] - cy);
  if (e.atkT > 0){ e.atkT -= dt; e.aimOff = -e.face * 1.2;
    if (e.atkT <= 0){ e.aimOff = e.face * 1.6; e.cool = .75; sfx.slash(e.x); e.vx += e.face * 260;
      for (let i = 0; i < 6; i++) parts.push({k: 'spark', x: cx + e.face * 30, y: cy + rnd(-14, 14), vx: e.face * rnd(100, 300), vy: rnd(-100, 100), life: rnd(.1, .2), t: 0, col: '#ff9a3a'});
      if (T && Math.hypot(T.x - cx, T.y - cy) < 66){ if (T.decoy){ T.decoy.life = 0; toast('DECOY DESTROYED', '#7dffb0', 1); } else { hurtPlayer(16 * dampF(), cx, cy); P.vx += e.face * 320; P.vy -= 160; } } } }
  else if (T && d < 50 && e.cool <= 0 && e.react <= 0){ e.atkT = .22; }
}
const dampF = () => 1 - .12 * (RUN ? RUN.suit.damp : 0);
function updDrone(e, dt, pc, pdead){
  e.bob += dt * 2.2;
  if (e.stun > 0){ e.vy = Math.min(e.vy + 400 * dt, 200); e.vx *= .97; const ny = e.y + e.vy * dt; if (!solidAt(e.x, ny + 16)) e.y = ny; return; }
  const dx = pc[0] - e.x, dy = pc[1] - e.y, d = Math.hypot(dx, dy);
  const see = !pdead && d < 820 && los(e.x, e.y, pc[0], pc[1]);
  if (see){ if (!e.alert){ e.alert = true; e.react = .6; } e.seenT = 3; e.last = pc.slice(); } else e.seenT -= dt;
  let tx = e.hx, ty = e.hy;
  if (e.alert && e.last){ const side = e.x < e.last[0] ? -1 : 1; tx = e.last[0] + side * 280; ty = e.last[1] - 170; e.face = side > 0 ? -1 : 1; }
  tx += Math.sin(e.bob * .7) * 40; ty += Math.sin(e.bob) * 18;
  flyTo(e, tx, ty, dt, 220);
  e.aim = Math.atan2(pc[1] - e.y, pc[0] - e.x);
  e.react -= dt; e.cool -= dt;
  if (see && e.react <= 0 && e.cool <= 0){ e.cool = rnd(1.2, 1.8); const v = 760; bolts.push({x: e.x + Math.cos(e.aim) * 18, y: e.y + Math.sin(e.aim) * 18 + 6, vx: Math.cos(e.aim) * v, vy: Math.sin(e.aim) * v, dmg: 8, life: 2.5}); sfx.elaser(e.x); flashAt(e.x + Math.cos(e.aim) * 18, e.y + Math.sin(e.aim) * 18 + 6, 30, 'rgba(255,60,60,', .1); }
}
function flyTo(e, tx, ty, dt, mx){
  e.vx = lerp(e.vx, clamp((tx - e.x) * 2, -mx, mx), dt * 2.5); e.vy = lerp(e.vy, clamp((ty - e.y) * 2, -mx, mx), dt * 2.5);
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  if (!solidAt(nx, ny) && !solidAt(nx + Math.sign(e.vx) * 18, ny) && !solidAt(nx, ny + Math.sign(e.vy) * 18)){ e.x = nx; e.y = ny; } else { e.vx *= -.5; e.vy *= -.5; }
}
// Mender: a repair drone that flies to robot wrecks and rebuilds them (and keeps away from you)
function updMender(e, dt, pc, pdead){
  e.bob += dt * 2.6; e.react -= dt; e.jobT = (e.jobT || 0) - dt;
  if (e.stun > 0){ e.beam = null; e.vy = Math.min(e.vy + 400 * dt, 200); e.vx *= .97; const ny = e.y + e.vy * dt; if (!solidAt(e.x, ny + 16)) e.y = ny; return; }
  if (e.job && (e.job.rebuilt || !bodies.includes(e.job))){ e.job = null; e.fix = 0; }
  if (!e.job && e.jobT <= 0){ e.jobT = .5; let bd = 900, best = null;
    for (const b of bodies){ if (!b.et || b.rebuilt || (b.claimed && b.claimed !== e && !b.claimed.dead)) continue; const p = b.pts[b.idx.pv]; const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < bd){ bd = d; best = b; } }
    if (best){ best.claimed = e; e.job = best; e.fix = 0; }
  }
  let tx = e.hx, ty = e.hy;
  if (e.job){ const p = e.job.pts[e.job.idx.pv]; tx = p.x; ty = p.y - 100; const d = Math.hypot(tx - e.x, ty - e.y);
    if (d < 70){ e.fix += dt; e.beam = [p.x, p.y]; if (Math.random() < dt * 8) sfx.mend(e.x); if (Math.random() < dt * 30) sparks(p.x + rnd(-14, 14), p.y + rnd(-10, 10), 1, 160, '#ffd050'); if (e.fix > 2.6) rebuild(e.job, e); }
    else e.beam = null; }
  else { e.beam = null; if (!pdead){ const side = e.x < pc[0] ? -1 : 1; tx = pc[0] + side * 440; ty = pc[1] - 210; } tx += Math.sin(e.bob * .7) * 30; ty += Math.sin(e.bob) * 14; }
  e.face = (tx > e.x) ? 1 : -1; e.aim = e.face > 0 ? 0 : Math.PI;
  flyTo(e, tx, ty, dt, 240);
}
function rebuild(b, m){
  const p = b.pts[b.idx.pv]; let y = p.y; for (let i = 0; i < 300 && !solidAt(p.x, y, true); i++) y += 2;
  const e = newEnemy(b.et, p.x, y); e.hp = e.maxHp * .6; e.alert = true; e.react = .8; e.noLoot = true; e.face = P.x > p.x ? 1 : -1;
  enemies.push(e); b.rebuilt = true; bodies.splice(bodies.indexOf(b), 1); m.job = null; m.fix = 0;
  ring(p.x, y - 40, 10, 70, 'rgba(255,210,90,.9)', .4); sparks(p.x, y - 40, 24, 360, '#ffd050'); flashAt(p.x, y - 40, 90, 'rgba(255,200,90,', .25);
  toast('A MENDER REBUILT A ' + ET[b.et].name + '!', '#ffb050', 1.8); sfx.door();
}
// Crawler mine: scuttles at you, beeps and blows up (its blast hurts robots too)
function updCrawler(e, dt, pc, pdead, T){
  e.leg += dt * (Math.abs(e.vx) * .06 + 1.5); e.jumpCd -= dt;
  const cy = e.y - 9, dx = pc[0] - e.x, d = Math.hypot(dx, pc[1] - cy);
  const see = !pdead && e.stun <= 0 && d < 720 && los(e.x, cy, pc[0], pc[1]);
  if (see){ if (!e.alert){ e.alert = true; e.react = rnd(.15, .45); } e.seenT = 3; e.last = pc.slice(); } else e.seenT -= dt;
  e.react -= dt; let want = 0;
  if (e.fuse > 0){ const f0 = e.fuse; e.fuse -= dt; if (Math.floor(f0 * 12) !== Math.floor(e.fuse * 12)) sfx.beep(e.x, true); if (e.fuse <= 0){ e.dead = true; crawlerBoom(e); checkClear(); return; } }
  else if (e.stun <= 0 && e.alert && e.last && e.react <= 0){
    const ddx = e.last[0] - e.x; want = Math.abs(ddx) > 6 ? Math.sign(ddx) : 0; if (want) e.face = want;
    if (T && d < 62){ e.fuse = .45; sfx.beep(e.x, true); }
    if (e.ground && e.jumpCd <= 0 && ((e.last[1] < e.y - 80 && Math.abs(ddx) < 240) || (want && solidAt(e.x + want * 14, e.y - 8)))){ e.vy = -820; e.jumpCd = 1; e.ground = null; }
  }
  e.vx = lerp(e.vx, want * 260 * (e.fuse > 0 ? .2 : 1), Math.min(1, dt * 10));
  e.vy = Math.min(e.vy + 2150 * dt, 1500); e.dropT -= dt; if (e.dropT <= 0) e.dropS = null;
  moveBody(e, dt);
  if (e.y > LEVEL.h + 200){ e.dead = true; checkClear(); }
}
function crawlerBoom(e){ explode(e.x, e.y - 9, 115, 85, {pdmg: 30}); debris(e.x, e.y - 8, rnd(-200, 200), -340, 'shell', 12, {w: 9, eye: true}); }
function enemyShot(e, J, kind){
  const sc = e.sc || 1, len = (kind === 'snipe' ? 46 : kind === 'mini' ? 40 : 28) * sc;
  const spr = {bolt: .045, mini: .09, snipe: 0}[kind], v = {bolt: 880, mini: 960, snipe: 2600}[kind], dmg = {bolt: 7, mini: 4, snipe: 30}[kind];
  const a = e.aim + rnd(-1, 1) * spr, x = J.h2[0] + Math.cos(e.aim) * len, y = J.h2[1] + Math.sin(e.aim) * len;
  bolts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg, life: 2.5, big: kind === 'snipe', small: kind === 'mini'});
  e.recoil = kind === 'snipe' ? 6 : 2.5;
  if (kind === 'snipe'){ sfx.snipe(e.x); flashAt(x, y, 90, 'rgba(255,60,60,', .15); } else if (kind === 'mini') sfx.mini(e.x); else sfx.elaser(e.x);
  parts.push({k: 'muzzle', x, y, an: e.aim, r: kind === 'snipe' ? 30 : 16, col: '#ff3a3a', life: .06, t: 0}); flashAt(x, y, 40, 'rgba(255,50,50,', .08);
}
function hitTest(e, ax, ay, bx, by, br){   // returns {part, x, y} of the closest hit along the segment, or null
  if (e.boss) return hitTestBoss(e, ax, ay, bx, by, br);
  if (ET[e.t].fly || e.t === 'c'){ const c = centerOf(e), r = e.t === 'c' ? 11 : e.r; const [d, s] = segDist(ax, ay, bx, by, c[0], c[1], c[0], c[1]); return d <= r + br ? {part: 'body', s, x: ax + (bx - ax) * s, y: ay + (by - ay) * s} : null; }
  const J = pose(e), k = e.sc || 1; let best = null;
  for (const [a, b, t] of BONES){ const [d, s] = segDist(ax, ay, bx, by, J[a][0], J[a][1], J[b][0], J[b][1]); const r = (t === 'head' ? RAD.head : RAD[t]) * k + br;
    if (t === 'head'){ const [d2, s2] = segDist(ax, ay, bx, by, J.hd[0], J.hd[1] - 2 * k, J.hd[0], J.hd[1] - 2 * k); if (d2 <= RAD.head * k + br && (!best || s2 < best.s)) best = {part: 'head', s: s2, x: ax + (bx - ax) * s2, y: ay + (by - ay) * s2}; continue; }
    if (d <= r && (!best || s < best.s)) best = {part: t, s, x: ax + (bx - ax) * s, y: ay + (by - ay) * s, bone: a + b}; }
  return best;
}
// a Bulwark's shield: a tall plate in front of it; returns where along a->b it is hit (only from the front)
function shieldHit(e, ax, ay, bx, by){
  if (e.t !== 'h' || e.shieldHp <= 0 || e.shieldOff > 0 || e.stun > 0 || (bx - ax) * e.face >= 0) return null;
  const sx = e.x + e.face * 15; if ((ax - sx) * (bx - sx) > 0) return null;
  const s = (sx - ax) / (bx - ax), y = ay + (by - ay) * s; return y > e.y - 74 && y < e.y - 4 ? {s, x: sx, y} : null;
}
function shieldDamage(e, d, x, y, bvx, bvy){
  e.shieldHp -= d; dirSparks(x, y, Math.atan2(-bvy, -bvx), 6, 300, '#cfe8ff'); sfx.shield(x); e.hitFlash = .04;
  if (e.shieldHp <= 0){ sparks(x, y, 26, 420, '#ffe08a'); for (let i = 0; i < 3; i++) debris(x, y - 20 + i * 20, -e.face * rnd(80, 220), -rnd(150, 350), 'shell', 22, {w: 7}); sfx.wreck(x); toast('SHIELD BROKEN!', '#ffd34a', 1.2); }
}
function damage(e, dmg, h, kvx, kvy, big){
  if (e.dead) return; if (e.boss) return bossDamage(e, dmg, h, kvx, kvy, big);
  const head = h.part === 'head'; if (head && !big) dmg *= 2.2;
  if (e.armor && !big){ dmg = Math.max(dmg * .3, dmg - e.armor); if (Math.random() < .4) dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), 4, 260, '#d0d4da'); }
  e.hp -= dmg; e.hitFlash = .08; e.alert = true; e.react = Math.min(e.react, .25); e.seenT = 2.5; if (!P.dead) e.last = chestOf();
  if (e.t === 'n') e.charge = Math.max(0, e.charge - .6);   // hitting a Longshot spoils its aim
  hitMark = .12; sfx.clank(h.x);
  dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), head ? 10 : 6, 320, '#ffe08a');
  if (!ET[e.t].fly && e.t !== 'k'){ e.flinch = .12; e.vx += kvx * .05; }
  if (e.hp <= 0) kill(e, h, kvx, kvy, dmg, head);
}
function kill(e, h, kvx, kvy, dmg, head){
  e.dead = true; stats.kills++; if (head) stats.heads++; hitStop = Math.max(hitStop, head ? .07 : .04); medCount('kills'); if (head) medCount('heads');
  if (!e.noLoot){ const v = ET[e.t].loot + (head ? 20 : 0); RUN.sal += v; earned.kills += ET[e.t].loot; if (head) earned.heads += 20; const c = centerOf(e); pops.push({x: c[0], y: c[1] - 30, txt: '+' + v, t: 0}); sfx.coin(); }
  sfx.wreck(e.x); shake = Math.max(shake, 3);
  if (ET[e.t].fly){
    if (e.job) e.job.claimed = null;
    sparks(e.x, e.y, 30, 480); smoke(e.x, e.y, 8, 22); flashAt(e.x, e.y, 90, 'rgba(255,140,60,', .2); ring(e.x, e.y, 10, 60, 'rgba(255,180,100,.9)', .3); sfx.boom(e.x);
    debris(e.x - 6, e.y, kvx * .3 - 80, kvy * .3 - 200, 'shell', 22, {w: 14, eye: true}); debris(e.x + 6, e.y, kvx * .3 + 80, kvy * .3 - 240, 'shell', 18, {w: 8});
    debris(e.x, e.y + 4, kvx * .2, -260, 'shell', 12, {w: 5});
  } else if (e.t === 'c'){ crawlerBoom(e); }
  else {
    const J = pose(e);
    const b = makeRagdoll(e, J, styleOf(e.t), false, {x: h.x, y: h.y, vx: kvx, vy: kvy - 120, r: 34 * e.sc}); b.spark = 2.5;
    oil(h.x, h.y, 14, 300); sparks(h.x, h.y, 18, 420);
    // break apart: heavier hits tear off more limbs (the head if it was a headshot)
    const cuts = [];
    if (head && dmg >= 30) cuts.push(b.sticks.findIndex(s => s.t === 'head'));
    const n = e.t === 'k' ? 3 : dmg >= 110 ? 3 : dmg >= 60 ? 2 : dmg >= 35 ? 1 : 0;
    const near = b.sticks.map((s, i) => [i, Math.hypot((b.pts[s.a].x + b.pts[s.b].x) / 2 - h.x, (b.pts[s.a].y + b.pts[s.b].y) / 2 - h.y)]).filter(([i]) => b.sticks[i].t !== 'torso').sort((a, c) => a[1] - c[1]);
    for (let i = 0; i < n && i < near.length; i++) if (Math.random() < .8) cuts.push(near[i][0]);
    cuts.forEach(i => sever(b, i));
    if (e.t === 'k'){ explode(e.x, e.y - 50, 120, 60, {safe: true}); smoke(e.x, e.y - 50, 10, 34, '50,46,44'); }
    if (e.t === 'h' && e.shieldHp > 0) debris(e.x + e.face * 15, e.y - 40, e.face * 120 + kvx * .2, -200, 'shell', 50, {w: 10});
    debris(J.h2[0], J.h2[1], e.vx + kvx * .25, -220, 'gun', 30, {gid: e.gunId});
  }
  if (e.t !== 'c' && Math.random() < .3) pickups.push({t: 'sh', x: e.x, y: (ET[e.t].fly ? e.y : e.y - 40), vx: rnd(-60, 60), vy: -260, fall: true, got: false});
  checkClear();
}
function checkClear(){
  if (doorOpen > 0 || !enemies.every(x => x.dead)) return;
  if (podsLeft()){ if (!podHint){ podHint = true; toast('ALL UNITS DOWN · WAKE THE SLEEPERS', '#7dffd0', 2.6); } return; }
  doorOpen = .001; toast(pods.length ? 'SECTOR SECURE · REACH THE EXIT' : 'ALL UNITS DESTROYED · REACH THE EXIT', '#7dffb0'); sfx.door(); }
function hitBody(b, ax, ay, bx, by, dmg, kvx, kvy, br){   // bullets push wrecks around and can tear more limbs off
  let hit = false; const k = b.sc || 1;
  for (let i = 0; i < b.sticks.length; i++){
    const s = b.sticks[i], A = b.pts[s.a], C = b.pts[s.b], [d, sc] = segDist(ax, ay, bx, by, A.x, A.y, C.x, C.y);
    if (d > (RAD[s.t] || 6) * k + br) continue;
    const hx = ax + (bx - ax) * sc, hy = ay + (by - ay) * sc;
    const kl = Math.hypot(kvx, kvy) || 1, kf = Math.min(420, 70 + dmg * 7) / kl / k;
    applyKick(b, {x: hx, y: hy, vx: kvx * kf, vy: kvy * kf - 50, r: 22 * k});
    dirSparks(hx, hy, Math.atan2(-kvy, -kvx), 4, 260);
    if (s.t !== 'torso' && s.t !== 'gun' && s.t !== 'shell'){ s.hp -= dmg; if (s.hp <= 0) sever(b, i); }
    sfx.clank(hx); hit = true; if (br < 3) return true;
  }
  return hit;
}

/* ------------------------------------------------------------------ projectiles ------------------------------------------------------------------ */
function updBullets(dt){
  for (let i = bullets.length - 1; i >= 0; i--){
    const b = bullets[i]; if (b.sx == null){ b.sx = b.x; b.sy = b.y; } b.life -= dt; b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    let done = b.life <= 0;
    // hit enemies (closest along the path); Bulwark shields block from the front unless the round is armour-piercing
    if (!done){ let best = null, be = null, shield = false;
      for (const e of enemies){ if (e.dead || b.hits.includes(e)) continue; const h = hitTest(e, b.px, b.py, b.x, b.y, b.w); if (h && (!best || h.s < best.s)){ best = h; be = e; shield = false; }
        if (!b.ap){ const sh = shieldHit(e, b.px, b.py, b.x, b.y); if (sh && (!best || sh.s < best.s)){ best = sh; be = e; shield = true; } } }
      const sh = segSolid(b.px, b.py, b.x, b.y);
      if (best && (!sh || best.s < sh.s)){
        if (shield){ shieldDamage(be, b.dmg * .5, best.x, best.y, b.vx, b.vy); done = true; }
        else { const sp = Math.hypot(b.vx, b.vy); damage(be, b.dmg, best, b.vx / sp * 520, b.vy / sp * 400, false);
          if (b.shot >= 0 && !stats.hitShots.has(b.shot)){ stats.hitShots.add(b.shot); stats.hits++; }
          if (b.ap && b.hits.length < 1){ b.hits.push(be); b.dmg *= .8; } else done = true; } }
      else { for (const bd of bodies){ if (hitBody(bd, b.px, b.py, b.x, b.y, b.dmg, b.vx, b.vy, b.w)){ done = true; break; } }
        if (!done && sh){ decalHole(sh.x, sh.y); dirSparks(sh.x, sh.y, Math.atan2(-b.vy, -b.vx), 5, 260, '#ffe9b0'); smoke(sh.x, sh.y, 1, 6, '140,140,150'); if (Math.random() < .3) sfx.ping(sh.x); done = true; } }
    }
    if (done){ tracers.push({x0: b.sx, y0: b.sy, x1: b.x, y1: b.y, col: b.col, w: b.w, t: 0}); bullets.splice(i, 1); }
  }
  for (let i = tracers.length - 1; i >= 0; i--) if ((tracers[i].t += dt) > .11) tracers.splice(i, 1);
  for (let i = bolts.length - 1; i >= 0; i--){
    const b = bolts[i], k = slowF(b.x, b.y), bd = dt * k; b.life -= bd; const px = b.x, py = b.y; b.x += b.vx * bd; b.y += b.vy * bd;
    let done = b.life <= 0;
    if (!done && !P.dead){ const ph = [P.x, P.y - P.h + 4, P.x, P.y - 6]; const [d] = segDist(px, py, b.x, b.y, ph[0], ph[1], ph[2], ph[3]); if (d < P.hw + 2){ hurtPlayer(b.dmg * dampF(), px, py); sparks(b.x, b.y, b.big ? 20 : 8, 260, '#ff8a8a'); if (b.big){ P.vx += Math.sign(b.vx) * 260; shake = Math.max(shake, 8); } done = true; } }
    if (!done){ const sh = segSolid(px, py, b.x, b.y); if (sh){ decalScorch(sh.x, sh.y, b.big ? 10 : 5); sparks(sh.x, sh.y, 6, 220, '#ff7a7a'); done = true; } }
    if (done) bolts.splice(i, 1);
  }
  for (let i = rockets.length - 1; i >= 0; i--){
    const r = rockets[i]; r.t += dt; const sp = Math.hypot(r.vx, r.vy), nsp = Math.min(1500, sp + 1400 * dt); let an = Math.atan2(r.vy, r.vx);
    if (r.seek && r.t > .12){ const mx = mouse.x + cam.x, my = mouse.y + cam.y; let tg = null, td = 520;
      for (const e of enemies){ if (e.dead) continue; const c = centerOf(e), d = Math.hypot(c[0] - mx, c[1] - my); if (d < td){ td = d; tg = c; } }
      if (tg) an += clamp(angDiff(Math.atan2(tg[1] - r.y, tg[0] - r.x), an), -4.2 * dt, 4.2 * dt); }
    r.vx = Math.cos(an) * nsp; r.vy = Math.sin(an) * nsp;
    const px = r.x, py = r.y; r.x += r.vx * dt; r.y += r.vy * dt;
    if (Math.random() < .7) parts.push({k: 'smoke', x: px, y: py, vx: rnd(-20, 20), vy: rnd(-30, 10), life: rnd(.5, .9), t: 0, r: rnd(4, 7), col: '170,170,175'});
    let hit = segSolid(px, py, r.x, r.y);
    for (const e of enemies){ if (e.dead) continue; const h = hitTest(e, px, py, r.x, r.y, 4) || shieldHit(e, px, py, r.x, r.y); if (h && (!hit || h.s < hit.s)) hit = h; }
    if (hit || r.t > 3){ const x = hit ? hit.x - Math.cos(an) * 4 : r.x, y = hit ? hit.y - Math.sin(an) * 4 : r.y; explode(x, y, 140, r.dmg, {self: .5}); rockets.splice(i, 1); }
  }
  const B = 1 + .18 * (RUN ? RUN.nade.blast : 0);
  for (let i = nades.length - 1; i >= 0; i--){
    const n = nades[i]; n.t -= dt;
    if (n.stuck){ if (n.stuck.dead){ n.stuck = null; n.vx = 0; n.vy = 0; } else { const c = centerOf(n.stuck); n.x = c[0] + n.ox; n.y = c[1] + n.oy; } }
    else if (!n.wall){
      n.vy += 1700 * dt; n.rot += n.vx * dt * .05;
      const nx = n.x + n.vx * dt, ny = n.y + n.vy * dt;
      if (n.type === 'sticky'){   // stick to the first robot or surface touched
        for (const e of enemies){ if (e.dead) continue; if (hitTest(e, n.x, n.y, nx, ny, 5)){ const c = centerOf(e); n.stuck = e; n.ox = clamp(nx - c[0], -10, 10); n.oy = clamp(ny - c[1], -16, 16); n.t = Math.min(n.t, 1.1); sfx.place(); break; } }
        if (!n.stuck && solidAt(nx, ny, n.vy > 0)){ n.wall = true; n.t = Math.min(n.t, 1.1); sfx.place(); }
        if (!n.stuck && !n.wall){ n.x = nx; n.y = ny; }
      } else {
        if (solidAt(nx, n.y)){ n.vx *= -.45; if (Math.abs(n.vx) > 60) sfx.ping(n.x); } else n.x = nx;
        const s = solidAt(n.x, ny, n.vy > 0); if (s && (s.k !== 'p' || n.y <= s.y)){ if (n.vy > 0) n.y = s.y - 1; n.vy *= -.38; n.vx *= .75; if (Math.abs(n.vy) > 80) sfx.ping(n.x); } else n.y = ny;
      }
    }
    if (n.t <= 0){ nades.splice(i, 1);
      if (n.type === 'emp') empBlast(n.x, n.y, 270 * B);
      else if (n.type === 'cluster'){ explode(n.x, n.y, 95 * B, 90 * B); for (let j = 0; j < 5; j++) nades.push({x: n.x, y: n.y - 4, vx: rnd(-380, 380), vy: rnd(-560, -240), t: rnd(.45, .9), rot: 0, type: 'bomblet'}); }
      else if (n.type === 'bomblet') explode(n.x, n.y, 90 * B, 85 * B, {pdmg: 25});
      else if (n.type === 'sticky') explode(n.x, n.y, 150 * B, 210 * B);
      else explode(n.x, n.y, 170 * B, 170 * B);
    }
  }
  for (let i = beams.length - 1; i >= 0; i--){ beams[i].t += dt; if (beams[i].t > beams[i].life) beams.splice(i, 1); }
  for (let i = arcs.length - 1; i >= 0; i--){ arcs[i].t += dt; if (arcs[i].t > arcs[i].life) arcs.splice(i, 1); }
}
function segSolid(ax, ay, bx, by){ const d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 6)); for (let i = 1; i <= n; i++){ const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; if (solidAt(x, y)) return {x, y, s: t}; } return null; }
// o: {self: share of damage you take (rockets .5), pdmg: max damage to you (45), safe: you take none}
function explode(x, y, R, dmg, o){
  o = o || {}; const small = R < 120;
  sfx.boom(x); shake = Math.max(shake, small ? 7 : 12); flash = Math.max(flash, small ? .25 : .5);
  flashAt(x, y, R * 1.4, 'rgba(255,170,70,', .3); ring(x, y, 10, R, 'rgba(255,220,150,.9)', .35); sparks(x, y, small ? 30 : 50, 700, '#ffc070'); smoke(x, y, small ? 9 : 16, 40, '70,64,60'); decalScorch(x, y, R * .5);
  for (const e of enemies){ if (e.dead || (o.noBoss && e.boss)) continue; const c = centerOf(e), d = Math.hypot(c[0] - x, c[1] - y) - (e.boss ? 50 : 0); if (d > R) continue;
    const k = 1 - d / R, dx = (c[0] - x) / (d || 1), dy = (c[1] - y) / (d || 1); damage(e, dmg * k + 10, {part: 'torso', x: c[0], y: c[1]}, dx * 900 * k + dx * 200, dy * 700 * k - 500 * k, true); }
  for (const b of bodies){ for (const p of b.pts){ const d = Math.hypot(p.x - x, p.y - y); if (d > R * 1.2) continue; const k = 1 - d / (R * 1.2), dx = (p.x - x) / (d || 1), dy = (p.y - y) / (d || 1); p.px -= dx * 900 * k * STEP; p.py -= (dy * 700 * k - 500 * k) * STEP; }
    b.sleep = 0; if (Math.random() < .5){ const i = b.sticks.findIndex(s => !s.cut && s.t !== 'torso' && s.t !== 'gun' && s.t !== 'shell'); if (i >= 0 && Math.hypot(b.pts[b.sticks[i].a].x - x, b.pts[b.sticks[i].a].y - y) < R * .7) sever(b, i); } }
  for (const g2 of gearObjs) if (g2.k === 'decoy' && Math.hypot(g2.x - x, g2.y - 40 - y) < R) g2.life = 0;
  if (!P.dead && !o.safe){ const d = Math.hypot(P.x - x, P.y - 35 - y); if (d < R * .8){ const k = 1 - d / (R * .8); hurtPlayer(Math.round((o.pdmg || 45) * k * (o.self == null ? 1 : o.self)), x, y); P.vx += (P.x - x) / (d || 1) * 500 * k; P.vy -= 400 * k; } }
}
function empBlast(x, y, R){
  sfx.emp(); flash = Math.max(flash, .3); shake = Math.max(shake, 6);
  ring(x, y, 10, R, 'rgba(120,220,255,.95)', .5); ring(x, y, 10, R * .6, 'rgba(200,240,255,.8)', .35); flashAt(x, y, R, 'rgba(90,200,255,', .3);
  for (let i = 0; i < 40; i++){ const a = rnd(0, TAU), v = rnd(200, 700); parts.push({k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.2, .5), t: 0, col: i % 2 ? '#8fe0ff' : '#ffffff'}); }
  for (const e of enemies){ if (e.dead) continue; const c = centerOf(e); if (Math.hypot(c[0] - x, c[1] - y) > R + (e.boss ? 60 : 0)) continue;
    if (e.boss){ bossEmp(e); continue; }
    if (ET[e.t].fly || e.t === 'c'){ e.stun = 4; damage(e, 75, {part: 'body', x: c[0], y: c[1]}, 0, -100, true); }
    else { e.stun = 4; if (e.t === 'h') e.shieldOff = 6; e.alert = true; } }
  for (let i = bolts.length - 1; i >= 0; i--) if (Math.hypot(bolts[i].x - x, bolts[i].y - y) < R) bolts.splice(i, 1);
}

/* ------------------------------------------------------------------ bosses ------------------------------------------------------------------ */
// Stage 4 (owner, Dec 2026): a boss arena after sectors 3, 6 and 9. A boss is one enemy (type W / R / X) so every weapon already finds it.
// e.hb = hit circles {x, y, r, part, k} rebuilt every step; k = the share of damage that spot takes (armour .3, weak spots 1.6+).
// Attacks take turns (e.act, e.actT) and every one is announced first (a glow, a warning line, a red target ring) so it can be dodged.
let haz = [], bossSlow = 0;
const BOSS_INFO = {
  W: {title: 'THE WARDEN', sub: 'KEEPER OF HIVE ONE · 412 MILLION SLEEPERS', hive: 'With the Warden gone, Hive One\'s locks fail and its gel drains away.'},
  R: {title: 'THE SERAPH', sub: 'HUNTER GUNSHIP · FLOWN BY FORTY HARVESTED MINDS', hive: 'The Seraph\'s forty stolen minds go quiet, and the Hives it guarded open.'},
  X: {title: 'AXIOM PRIME', sub: '"MOTHER" · GROWN FROM NINE MILLION HUMAN BRAINS'},
};
const theBoss = () => enemies.find(e => ET[e.t].boss);
function newBoss(t, x, y){
  const cf = ET[t];
  const e = {t, x, y, vx: 0, vy: 0, hp: cf.hp, maxHp: cf.hp, dead: false, hitFlash: 0, stun: 0, face: -1, aim: Math.PI, hb: [], c: [x, y - 120], act: null, actT: 0, cool: 1.2,
    intro: 3, phase: 1, n: 0, last: null, dying: 0, shard: .86, touchCd: 0, alert: true, react: 0, seenT: 0, hw: 60, h: 200, armor: 0, sc: 1, boss: true, tick: 0};
  if (t === 'W'){ e.hop = -760; e.vy = 0; e.leg = 0; e.crouch = 0; e.turnT = 0; e.gunGlow = 0; e.pod = 0; e.vent = 0; e.hatch = 0; e.drops = 0; e.landed = false; }
  if (t === 'R'){ e.x = LEVEL.w + 320; e.y = 560; e.tx = x; e.pods = [700, 700]; e.tilt = 0; e.bay = 0; e.tGlow = 0; e.side = 1; e.sideT = 3; e.beam = null; }
  if (t === 'X'){ e.rot = 0; e.open = 0; e.plates = Array.from({length: 6}, () => ({hp: 300, max: 300, flash: 0})); e.iris = [0, 0]; e.glow = 0; e.lance = null; e.rebuilt = false; }
  return e;
}
// the first solid surface at or below (x, y), catwalks included
function groundBelow(x, y){ for (let yy = y; yy < 1010; yy += 4){ const s = solidAt(x, yy, true); if (s) return s.y; } return 1000; }
function onFloor(){ return P.ground && P.y >= 995; }
function bossTarget(e){ const T = tgtOf(e); return T ? [T.x, T.y] : chestOf(); }
function nextAct(e, list){
  const opts = list.filter(([n, w]) => w > 0 && n !== e.last); let s = opts.reduce((a, o) => a + o[1], 0) * Math.random();
  for (const [n, w] of opts){ s -= w; if (s <= 0){ e.act = n; e.actT = 0; e.n = 0; e.last = n; return; } }
  e.act = opts[0][0]; e.actT = 0; e.n = 0; e.last = e.act;
}
function minions(){ return enemies.filter(m => !m.dead && !ET[m.t].boss).length; }
function spawnMinion(t, x, y, warp){
  const m = newEnemy(t, x, y); m.alert = true; m.react = .4; m.last = chestOf(); m.seenT = 2; m.small = true; enemies.push(m);
  if (warp){ ring(x, y - 40, 10, 90, 'rgba(120,220,255,.95)', .45); flashAt(x, y - 40, 90, 'rgba(110,200,255,', .25); for (let i = 0; i < 16; i++) parts.push({k: 'spark', x: x + rnd(-14, 14), y: y - rnd(0, 80), vx: rnd(-60, 60), vy: rnd(-260, -40), life: rnd(.3, .6), t: 0, col: '#9fe8ff'}); sfx.slow(true); }
  doorOpen = 0;
}
// a missile that falls on a red target ring
function missileAt(x, y, delay){ haz.push({k: 'msl', x, y: groundBelow(x, y), t: 1.25 + delay, life: 1.25 + delay}); }

function updBoss(e, dt){
  e.hitFlash = Math.max(0, e.hitFlash - dt); e.touchCd -= dt;
  if (e.dying > 0) return bossDying(e, dt);
  const pc = bossTarget(e), pdead = P.dead;
  if (e.stun > 0){ e.stun -= dt; if (Math.random() < dt * 30) parts.push({k: 'spark', x: e.c[0] + rnd(-60, 60), y: e.c[1] + rnd(-50, 50), vx: rnd(-160, 160), vy: rnd(-200, 60), life: rnd(.1, .3), t: 0, col: '#8fe0ff'}); }
  const f = e.hp / e.maxHp; e.phase = f > .62 ? 1 : f > .3 ? 2 : 3;
  if (e.t === 'W') updWarden(e, dt, pc, pdead);
  else if (e.t === 'R') updSeraph(e, dt, pc, pdead);
  else updPrime(e, dt, pc, pdead);
  // a little Vitae falls out every 14% of its health
  if (f < e.shard){ e.shard -= .14; pickups.push({t: 'sh', x: e.c[0], y: e.c[1], vx: rnd(-140, 140), vy: -320, fall: true, got: false}); }
}
// hazards: missiles, floor shockwaves, floor zaps (the sweeping beam and eye lance belong to their boss)
function updHaz(dt){
  for (let i = haz.length - 1; i >= 0; i--){
    const h = haz[i];
    if (h.k === 'msl'){ h.t -= dt; if (h.t <= 0){ explode(h.x, h.y - 6, 88, 60, {pdmg: 26, noBoss: true}); haz.splice(i, 1); } }
    else if (h.k === 'up'){ h.life -= dt; h.y -= 1100 * dt; if (h.life <= 0) haz.splice(i, 1); }
    else if (h.k === 'wave'){ h.life -= dt; h.x += h.dir * 660 * dt;
      if (!h.hit && !P.dead && onFloor() && Math.abs(P.x - h.x) < 26){ h.hit = true; hurtPlayer(22 * dampF(), h.x, 1000); P.vy = -460; P.vx += h.dir * 260; P.ground = null; }
      if (Math.random() < dt * 60) parts.push({k: 'spark', x: h.x + rnd(-8, 8), y: 998, vx: h.dir * rnd(40, 200), vy: rnd(-260, -60), life: rnd(.15, .35), t: 0, col: '#ffb060'});
      if (h.life <= 0 || h.x < 40 || h.x > LEVEL.w - 40) haz.splice(i, 1); }
    else if (h.k === 'zap'){ h.t += dt;
      if (h.t > h.warn && !h.hit && !P.dead && onFloor() && P.x > h.x0 && P.x < h.x1){ h.hit = true; hurtPlayer(26 * dampF(), P.x, 1000); P.vy = -520; P.ground = null; }
      if (h.t > h.warn && Math.random() < dt * 50) parts.push({k: 'spark', x: rnd(h.x0, h.x1), y: 998, vx: rnd(-80, 80), vy: rnd(-300, -80), life: rnd(.15, .3), t: 0, col: '#bfe8ff'});
      if (h.t > h.warn + .65) haz.splice(i, 1); }
  }
}
function bossDamage(e, dmg, h, kvx, kvy, big){
  if (e.dead || e.dying > 0 || e.intro > 0) return;
  let k = h.c ? h.c.k : .7;   // explosions and lightning (no hit circle) count as a glancing hit
  if (h.c && k < 1 && big) k = Math.max(k, .7);   // rail and rockets punch through armour
  if (h.c && h.c.part === 'plate'){ const pl = e.plates[h.c.i]; pl.hp -= dmg; pl.flash = .1; dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), 6, 300, '#ffd0d0'); sfx.shield(h.x);
    if (pl.hp <= 0){ explode(h.x, h.y, 70, 0, {safe: true, noBoss: true}); for (let i = 0; i < 4; i++) debris(h.x, h.y, rnd(-300, 300), rnd(-400, -100), 'shell', 20, {w: 8}); toast('SHIELD PLATE DOWN', '#ffd34a', 1.1); }
    hitMark = .12; return; }
  if (h.c && h.c.part === 'pod'){ const i = h.c.i; e.pods[i] -= dmg; if (e.pods[i] <= 0) podDown(e, i); }
  const d = dmg * k; e.hp -= d; e.hitFlash = .06; hitMark = .12;
  if (e.t === 'R' && (e.pods[0] > 0 || e.pods[1] > 0)) e.hp = Math.max(e.hp, e.maxHp * .42);   // its engines must go first
  if (k < 1){ sfx.clank(h.x); if (Math.random() < .5) dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), 4, 260, '#d0d4da'); }
  else { sfx.clank(h.x, true); dirSparks(h.x, h.y, Math.atan2(-kvy, -kvx), 9, 360, '#ffe08a'); if (Math.random() < .3) oil(h.x, h.y, 3, 200); }
  if (e.hp <= 0){ e.hp = 0; startDying(e); }
}
function podDown(e, i){
  const [x, y] = local(e, i ? 118 : -118, 18); explode(x, y, 120, 0, {safe: true, noBoss: true}); for (let j = 0; j < 6; j++) debris(x, y, rnd(-300, 300), rnd(-420, -100), 'shell', rnd(10, 26), {w: rnd(6, 12)});
  toast(e.pods[1 - i] > 0 ? 'ENGINE DOWN!' : 'BOTH ENGINES DOWN · ITS CORE IS OPEN!', '#ffd34a', 2); e.stun = .8; e.act = null; e.cool = 1.2;
}
function startDying(e){
  e.dying = 3.2; e.act = null; e.beam = null; e.lance = null; haz = []; bolts = []; bossSlow = 1.4;
  for (const m of enemies) if (!m.dead && !ET[m.t].boss){ m.noLoot = true; damage(m, 9999, {part: 'torso', x: centerOf(m)[0], y: centerOf(m)[1]}, rnd(-200, 200), -300, true); }
  toast(BOSS_INFO[e.t].title + ' IS BREAKING UP', '#ffd34a', 2.4); sfx.wreck(e.c[0]);
}
function bossDying(e, dt){
  e.dying -= dt; e.tick -= dt; shake = Math.max(shake, 4);
  if (e.t === 'R'){ e.vy += 300 * dt; e.y = Math.min(e.y + e.vy * dt, 930); e.tilt += dt * .25; buildHitR(e); }
  if (e.t === 'W'){ e.crouch = Math.min(1, e.crouch + dt * .5); buildHitW(e); }
  if (e.t === 'X'){ e.rot += dt * 3; buildHitX(e); }
  if (e.tick <= 0){ e.tick = rnd(.12, .22); const c = e.hb[Math.floor(Math.random() * e.hb.length)] || {x: e.c[0], y: e.c[1], r: 30};
    const x = c.x + rnd(-c.r, c.r), y = c.y + rnd(-c.r, c.r); flashAt(x, y, 80, 'rgba(255,150,60,', .2); sparks(x, y, 20, 520); smoke(x, y, 4, 20, '60,56,54'); sfx.boom(x); ring(x, y, 6, 60, 'rgba(255,200,120,.9)', .3); }
  if (e.dying <= 0){
    e.dead = true; const [x, y] = e.c; stats.kills++;
    explode(x, y, 260, 0, {safe: true, noBoss: true}); flash = 1; shake = 22; bossSlow = 1.6;
    for (let i = 0; i < 22; i++) debris(x + rnd(-60, 60), y + rnd(-50, 50), rnd(-700, 700), rnd(-900, -200), 'shell', rnd(10, 34), {w: rnd(6, 16), eye: i === 0});
    for (let i = 0; i < 4; i++) setTimeout(() => { if (state === 'play'){ const a = rnd(0, TAU); explode(x + Math.cos(a) * 80, y + Math.sin(a) * 60, 120, 0, {safe: true, noBoss: true}); } }, 250 + i * 220);
    const v = ET[e.t].loot; RUN.sal += v; earned.kills += v; pops.push({x, y: y - 40, txt: '+' + v, t: 0}); sfx.coin();
    toast(BOSS_INFO[e.t].title + ' DESTROYED', '#7dffb0', 3); if (AX.bossDie[e.t]) say(AX.bossDie[e.t], 1.5);
    for (let i = 0; i < 3; i++) pickups.push({t: 'sh', x, y, vx: rnd(-200, 200), vy: -360, fall: true, got: false});
    checkClear();
  }
}
function bossEmp(e){ if (e.dying > 0) return; e.stun = 1.6; e.act = null; e.beam = null; e.lance = null; e.cool = Math.max(e.cool, .8); bossDamage(e, 40, {x: e.c[0], y: e.c[1]}, 0, -100, true); }
function hitTestBoss(e, ax, ay, bx, by, br){
  if (e.dying > 0 || e.intro > 0) return null; let best = null;
  for (const c of e.hb){ const [d, s] = segDist(ax, ay, bx, by, c.x, c.y, c.x, c.y); if (d <= c.r + br && (!best || s < best.s)) best = {part: c.part, s, x: ax + (bx - ax) * s, y: ay + (by - ay) * s, c}; }
  return best;
}

/* ---------------- THE WARDEN: a two-legged security walker. Armoured all over; its red eye and (when it overheats) the vents on its back are weak. ---------------- */
function wGeo(e){
  const hipY = e.y - 150 + e.crouch * 42 + Math.min(0, e.hop);
  return {hipY, eye: [e.x + e.face * 74, hipY - 74], vent: [e.x - e.face * 82, hipY - 58], gun: [e.x + e.face * 70, hipY - 16], pod: [e.x - e.face * 56, hipY - 118]};
}
function buildHitW(e){
  const G = wGeo(e), f = e.face, hy = G.hipY; e.c = [e.x, hy - 55];
  e.hb = [{x: e.x - f * 52, y: hy - 58, r: 46, part: 'armor', k: .3}, {x: e.x + f * 6, y: hy - 62, r: 46, part: 'armor', k: .3}, {x: e.x + f * 58, y: hy - 30, r: 24, part: 'armor', k: .3},
    {x: G.eye[0], y: G.eye[1], r: 22, part: 'eye', k: 1.6}, {x: G.vent[0], y: G.vent[1], r: 20, part: 'vent', k: e.vent > 0 ? 2.6 : 1.1},
    {x: e.x - 40, y: hy + 60, r: 18, part: 'armor', k: .3}, {x: e.x + 40, y: hy + 60, r: 18, part: 'armor', k: .3}];
}
function updWarden(e, dt, pc, pdead){
  const G = wGeo(e), f = e.phase;
  e.gunGlow = Math.max(0, e.gunGlow - dt * 2); e.pod = Math.max(0, e.pod - dt * 1.5); e.hatch = Math.max(0, e.hatch - dt * 1.5);
  // entrance: it drops from the ceiling and lands with a crash
  if (e.intro > 0){ e.intro -= dt;
    if (!e.landed){ e.vy += 1500 * dt; e.hop = Math.min(0, e.hop + e.vy * dt);
      if (e.hop >= 0){ e.landed = true; e.crouch = 1; shake = 18; flash = .4; sfx.boom(e.x); smoke(e.x, 995, 20, 120, '80,76,70');
        for (const dir of [-1, 1]) haz.push({k: 'wave', x: e.x + dir * 90, dir, life: 1.2, hit: true}); } }
    else e.crouch = Math.max(0, e.crouch - dt * 1.2);
    buildHitW(e); return; }
  if (e.stun > 0){ e.crouch = lerp(e.crouch, .6, dt * 4); e.vx = 0; buildHitW(e); return; }
  // turn toward you (slowly: a chance to get behind it)
  const want = Math.sign(pc[0] - e.x) || e.face; if (want !== e.face && e.act !== 'charge'){ e.turnT += dt; if (e.turnT > (f === 3 ? .45 : .75)){ e.face = want; e.turnT = 0; } } else e.turnT = 0;
  e.aim = Math.atan2(pc[1] - G.gun[1], pc[0] - G.gun[0]); if (Math.sign(Math.cos(e.aim)) !== e.face) e.aim = e.face > 0 ? clamp(e.aim, -1.2, 1.2) : (e.aim > 0 ? Math.max(e.aim, Math.PI - 1.2) : Math.min(e.aim, -Math.PI + 1.2));
  let walk = 0;
  if (!e.act){
    e.cool -= dt; const tx = clamp(pc[0] - e.face * 360, 200, LEVEL.w - 200), dx = tx - e.x; walk = Math.abs(dx) > 30 ? Math.sign(dx) : 0;
    e.crouch = Math.max(0, e.crouch - dt * 2);
    if (e.cool <= 0 && !pdead){
      if ((e.hp < e.maxHp * .66 && e.drops === 0) || (e.hp < e.maxHp * .33 && e.drops === 1)){ e.act = 'drop'; e.actT = 0; e.drops++; }
      else nextAct(e, [['guns', 1.2], ['missiles', 1], ['stomp', onFloor() ? 1.2 : .5], ['charge', f >= 2 ? 1 : 0]]);
    }
  }
  const t = (e.actT += e.act ? dt : 0);
  if (e.act === 'guns'){ e.gunGlow = 1; if (t > .45){ const rate = f === 3 ? .075 : .1; while (e.n < (t - .45) / rate && e.n < (f === 1 ? 16 : 22)){ e.n++;
        const side = e.n % 2 ? -7 : 7, mx = G.gun[0] + Math.cos(e.aim) * 52 - Math.sin(e.aim) * side, my = G.gun[1] + Math.sin(e.aim) * 52 + Math.cos(e.aim) * side, a = e.aim + rnd(-1, 1) * .07;
        bolts.push({x: mx, y: my, vx: Math.cos(a) * 820, vy: Math.sin(a) * 820, dmg: 7, life: 2.5}); parts.push({k: 'muzzle', x: mx, y: my, an: e.aim, r: 18, col: '#ff3a3a', life: .05, t: 0}); sfx.mini(mx); }
      if (e.n >= (f === 1 ? 16 : 22)) endAct(e); } }
  else if (e.act === 'missiles'){ e.pod = 1; if (t < .1) sfx.charge(e.x); const n = f === 3 ? 9 : f === 2 ? 7 : 5;
    if (t > .7) while (e.n < (t - .7) / .13 && e.n < n){ const i = e.n++, x = i === 0 ? pc[0] : clamp(pc[0] + rnd(-260, 260), 60, LEVEL.w - 60); missileAt(x, Math.min(pc[1] + 20, 990), i * .06);
      haz.push({k: 'up', x: G.pod[0] + rnd(-20, 20), y: G.pod[1], life: .6}); smoke(G.pod[0], G.pod[1], 3, 12, '150,150,150'); sfx.rocket(); }
    if (e.n >= n && t > .7 + n * .13 + .4) endAct(e); }
  else if (e.act === 'stomp'){ const n = f === 3 ? 2 : 1, T0 = (e.n) * 1.3, lt = t - T0;
    if (lt < .7){ e.crouch = Math.min(1, lt / .5); if (Math.random() < dt * 30) parts.push({k: 'smoke', x: G.vent[0], y: G.vent[1], vx: rnd(-40, 40), vy: rnd(-160, -60), life: rnd(.5, .8), t: 0, r: rnd(6, 11), col: '210,210,220'}); }
    else if (lt < 1.25){ e.crouch = 0; const u = (lt - .7) / .55; e.hop = -Math.sin(u * Math.PI) * 140; }
    else { e.hop = 0; e.crouch = .8; e.n++; shake = 16; sfx.boom(e.x); smoke(e.x, 995, 14, 110, '80,76,70'); decalScorch(e.x, 1000, 60);
      for (const dir of [-1, 1]) haz.push({k: 'wave', x: e.x + dir * 80, dir, life: 2.2, hit: false});
      if (!P.dead && Math.abs(P.x - e.x) < 80 && P.y > G.hipY) { hurtPlayer(30 * dampF(), e.x, 1000); P.vx = Math.sign(P.x - e.x || 1) * 500; P.vy = -400; }
      if (e.n >= n) endAct(e); } }
  else if (e.act === 'charge'){
    if (t < .85){ e.crouch = .5; e.gunGlow = .5; if (t < .02) sfx.spin(e.x); }
    else { e.crouch = .3; e.vx = e.face * 600; if (Math.random() < dt * 40) smoke(e.x - e.face * 80, 990, 1, 20, '90,86,80');
      if (!P.dead && e.touchCd <= 0 && Math.abs(P.x - e.x) < 100 && P.y > G.hipY - 120){ e.touchCd = 1; hurtPlayer(32 * dampF(), e.x, P.y - 30); P.vx = e.face * 700; P.vy = -480; P.ground = null; }
      if (e.x < 170 || e.x > LEVEL.w - 170){ e.x = clamp(e.x, 170, LEVEL.w - 170); e.vx = 0; shake = 20; sfx.boom(e.x); sfx.wreck(e.x); sparks(e.x + e.face * 110, G.hipY - 40, 40, 600);
        for (let i = 0; i < 4; i++) missileAt(rnd(100, LEVEL.w - 100), 990, i * .1);   // the crash shakes junk off the ceiling
        e.act = 'vent'; e.actT = 0; toast('IT OVERHEATED · SHOOT THE VENTS!', '#ffd34a', 1.6); } } }
  else if (e.act === 'vent'){ e.vent = 1; e.crouch = .7; if (Math.random() < dt * 40) parts.push({k: 'smoke', x: G.vent[0] + rnd(-10, 10), y: G.vent[1], vx: rnd(-60, 60), vy: rnd(-200, -80), life: rnd(.4, .8), t: 0, r: rnd(6, 12), col: '230,200,180'});
    if (t > 2.6){ e.vent = 0; endAct(e); } }
  else if (e.act === 'drop'){ e.hatch = 1; e.crouch = .6;
    if (t > .6 && e.n === 0){ e.n = 1; const types = e.drops === 1 ? ['r', 'r'] : ['r', 'h']; types.forEach((ty, i) => { const m = newEnemy(ty, e.x + (i ? 30 : -30), G.hipY + 20); m.alert = true; m.last = pc.slice(); m.seenT = 2; m.vy = -200; m.vx = (i ? 1 : -1) * 220; enemies.push(m); }); sfx.door(); doorOpen = 0; }
    if (t > 1.2) endAct(e); }
  if (e.act !== 'charge'){ e.vx = lerp(e.vx, walk * (f === 3 ? 105 : f === 2 ? 90 : 72), Math.min(1, dt * 4)); }
  e.x = clamp(e.x + e.vx * dt, 150, LEVEL.w - 150); e.leg += e.vx * dt * .03;
  if (Math.abs(e.vx) > 20 && Math.floor(e.leg / Math.PI) !== Math.floor((e.leg - e.vx * dt * .03) / Math.PI)){ shake = Math.max(shake, 3); osc('sine', 70, 40, .15, .18, panFor(e.x)); }
  // bumping into it hurts a little and shoves you away
  if (!P.dead && e.act !== 'charge' && Math.abs(P.x - e.x) < 80 && P.y > G.hipY - 110 && P.y - 60 < e.y){ P.vx = Math.sign(P.x - e.x || 1) * 420; if (e.touchCd <= 0){ e.touchCd = .8; hurtPlayer(8 * dampF(), e.x, P.y - 30); } }
  buildHitW(e);
}
function endAct(e){ e.act = null; e.actT = 0; e.cool = [0, 1.5, 1.1, .75][e.phase]; }

/* ---------------- THE SERAPH: a gunship. Shoot out its two engines, then its core drops into reach. ---------------- */
function local(e, lx, ly){ const c = Math.cos(e.tilt), s = Math.sin(e.tilt); return [e.x + lx * c - ly * s, e.y + lx * s + ly * c]; }
function buildHitR(e){
  e.c = [e.x, e.y]; e.hb = [];
  for (const [lx, ly, r] of [[-82, -6, 32], [-28, -10, 36], [28, -10, 36], [82, -6, 32]]){ const [x, y] = local(e, lx, ly); e.hb.push({x, y, r, part: 'armor', k: .2}); }
  for (const i of [0, 1]){ const [x, y] = local(e, i ? 118 : -118, 18); e.hb.push(e.pods[i] > 0 ? {x, y, r: 28, part: 'pod', i, k: 1} : {x, y, r: 18, part: 'armor', k: .2}); }
  const open = e.pods[0] <= 0 && e.pods[1] <= 0, [cx, cy] = local(e, 0, 26); e.hb.push({x: cx, y: cy, r: 22, part: 'core', k: open ? 1.6 : .2});
}
function updSeraph(e, dt, pc, pdead){
  const open = e.pods[0] <= 0 && e.pods[1] <= 0, f = e.phase, hoverY = open ? 705 : 645;
  e.bay = Math.max(0, e.bay - dt * 1.5); e.tGlow = Math.max(0, e.tGlow - dt * 2);
  const [tx0, ty0] = local(e, 0, 36); e.aim = Math.atan2(pc[1] - ty0, pc[0] - tx0);
  if (e.intro > 0){ e.intro -= dt; e.x = lerp(e.x, e.tx, dt * 1.4); e.y = lerp(e.y, hoverY, dt * 2); e.tilt = -.12; buildHitR(e); return; }
  if (e.stun > 0){ e.y += 40 * dt; e.tilt = lerp(e.tilt, Math.sin(time * 9) * .12, dt * 5); buildHitR(e); return; }
  let goal = e.x;
  if (!e.act){ e.cool -= dt; e.sideT -= dt; if (e.sideT <= 0){ e.side = -e.side; e.sideT = rnd(2.5, 4); }
    goal = clamp(pc[0] + e.side * 240, 260, LEVEL.w - 260);
    if (e.cool <= 0 && !pdead) nextAct(e, [['fan', 1.2], ['sweep', 1], ['bay', minions() < (open ? 2 : 3) ? .8 : 0], ['rain', open ? 1 : 0]]); }
  const t = (e.actT += e.act ? dt : 0);
  if (e.act === 'fan'){ e.tGlow = 1; const n = f === 3 ? 5 : 3;
    if (t > .45) while (e.n < (t - .45) / .42 && e.n < n){ e.n++; const k = open ? 9 : 7, spr = open ? 1.2 : .95;
      for (let i = 0; i < k; i++){ const a = e.aim + (i / (k - 1) - .5) * spr; bolts.push({x: tx0 + Math.cos(a) * 30, y: ty0 + Math.sin(a) * 30, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, dmg: 7, life: 2.5}); }
      parts.push({k: 'muzzle', x: tx0 + Math.cos(e.aim) * 30, y: ty0 + Math.sin(e.aim) * 30, an: e.aim, r: 24, col: '#ff3a3a', life: .06, t: 0}); sfx.elaser(e.x); }
    if (e.n >= n && t > .45 + n * .42) endAct(e); }
  else if (e.act === 'sweep'){
    if (!e.beam){ const dir = pc[0] > LEVEL.w / 2 ? 1 : -1; e.beam = {x: clamp(pc[0] - dir * 330, 120, LEVEL.w - 120), dir, on: false, end: 1000}; sfx.charge(e.x); }
    const B = e.beam, dur = open ? 2.8 : 2.2;
    if (t < 1){ goal = B.x; }
    else if (t < 1 + dur){ if (!B.on){ B.on = true; osc('sawtooth', 90, 70, dur, .08, panFor(B.x)); } B.x = clamp(B.x + B.dir * (open ? 340 : 300) * dt, 60, LEVEL.w - 60); goal = B.x; e.x = lerp(e.x, B.x, dt * 6); }
    else { e.beam = null; endAct(e); }
    if (e.beam){ const [bx, by] = local(e, 0, 40); B.x0 = bx; B.y0 = by; B.end = groundBelow(B.x, by + 20);   // catwalks block the beam: hide under one!
      if (B.on){ if (Math.random() < dt * 40){ decalScorch(B.x + rnd(-6, 6), B.end, 7); parts.push({k: 'spark', x: B.x, y: B.end, vx: rnd(-200, 200), vy: rnd(-300, -60), life: rnd(.2, .4), t: 0, col: '#ff9a7a'}); }
        e.tick -= dt; if (e.tick <= 0 && !P.dead && Math.abs(P.x - B.x) < 20 && P.y > by && P.y - 60 < B.end){ e.tick = .15; hurtPlayer(9 * dampF(), B.x, P.y - 30); } } } }
  else if (e.act === 'bay'){ e.bay = 1; if (t > .6 && e.n === 0){ e.n = 1; const [bx, by] = local(e, 0, 30); const types = open ? ['d', 'd'] : ['c', 'c', 'c'];
      types.forEach((ty, i) => { const m = newEnemy(ty, bx + (i - 1) * 26, by + 20); m.alert = true; m.last = pc.slice(); m.seenT = 2; m.react = .3; if (ty === 'c'){ m.vy = 100; m.vx = (i - 1) * 120; } enemies.push(m); }); sfx.door(); doorOpen = 0; }
    if (t > 1.1) endAct(e); }
  else if (e.act === 'rain'){ e.bay = 1; const n = f === 3 ? 8 : 6; if (t > .5) while (e.n < (t - .5) / .14 && e.n < n){ const i = e.n++; missileAt(i === 0 ? pc[0] : clamp(pc[0] + rnd(-280, 280), 60, LEVEL.w - 60), Math.min(pc[1] + 20, 990), i * .05);
      const [x, y] = local(e, rnd(-60, 60), -20); haz.push({k: 'up', x, y, life: .5}); sfx.rocket(); }
    if (e.n >= n && t > .5 + n * .14 + .4) endAct(e); }
  // fly: smooth, a bit slower once the engines are gone
  const sp = open ? 230 : 190, dx = goal - e.x; e.vx = lerp(e.vx, clamp(dx * 2.5, -sp, sp), Math.min(1, dt * 3)); if (!(e.act === 'sweep' && e.beam && e.beam.on)) e.x += e.vx * dt;
  e.y = lerp(e.y, hoverY + Math.sin(time * 1.7) * 10, dt * 2); e.tilt = lerp(e.tilt, e.vx * .0007 + (open ? Math.sin(time * 3) * .05 : 0), dt * 3);
  if (open && Math.random() < dt * 14) for (const i of [0, 1]){ const [x, y] = local(e, i ? 118 : -118, 18); parts.push({k: 'smoke', x, y, vx: rnd(-30, 30), vy: rnd(-80, -20), life: rnd(.8, 1.4), t: 0, r: rnd(8, 14), col: '40,38,40'}); }
  buildHitR(e);
}

/* ---------------- AXIOM PRIME: the AI's core. Six shield plates circle it; the eye fires lances, rings of shots, calls robots and shocks the floor. ---------------- */
function buildHitX(e){
  e.c = [e.x, e.y]; e.hb = [{x: e.x, y: e.y, r: 52, part: 'core', k: e.phase === 3 ? 1.3 : 1}];
  const R = 112 * e.open + 420 * (1 - e.open);
  e.plates.forEach((pl, i) => { if (pl.hp <= 0) return; const a = e.rot + i / 6 * TAU; e.hb.push({x: e.x + Math.cos(a) * R, y: e.y + Math.sin(a) * R, r: 30, part: 'plate', i, k: 0}); });
}
function updPrime(e, dt, pc, pdead){
  const f = e.phase; e.glow = Math.max(0, e.glow - dt * 2); e.plates.forEach(p => p.flash = Math.max(0, p.flash - dt));
  e.y = LEVEL.coreY + Math.sin(time * 1.2) * 10;
  const ia = Math.atan2(pc[1] - e.y, pc[0] - e.x); e.iris = [lerp(e.iris[0], Math.cos(ia) * 20, dt * 6), lerp(e.iris[1], Math.sin(ia) * 20, dt * 6)];
  if (e.intro > 0){ e.intro -= dt; e.open = Math.min(1, e.open + dt * .5); e.rot += dt * 2; buildHitX(e); return; }
  if (f >= 2 && !e.rebuilt){ e.rebuilt = true; e.plates.forEach(p => { p.hp = p.max; }); toast('AXIOM REBUILT ITS SHIELDS', '#ff6a6a', 2); sfx.door(); }
  if (f === 3 && e.plates.some(p => p.hp > 0)){ e.plates.forEach((p, i) => { if (p.hp > 0){ p.hp = 0; const a = e.rot + i / 6 * TAU; explode(e.x + Math.cos(a) * 112, e.y + Math.sin(a) * 112, 70, 0, {safe: true, noBoss: true}); } });
    toast('ITS SHIELDS ARE GONE · FINISH IT!', '#ffd34a', 2.2); }
  if (e.stun <= 0) e.rot += dt * (f === 1 ? .55 : f === 2 ? .8 : 1.1);
  if (e.stun > 0){ buildHitX(e); return; }
  if (!e.act){ e.cool -= dt;
    if (e.cool <= 0 && !pdead) nextAct(e, [['ring', 1.1], ['lance', 1.2], ['summon', minions() < (f === 3 ? 2 : 3) ? .8 : 0], ['surge', f >= 2 ? 1.1 : 0]]); }
  const t = (e.actT += e.act ? dt : 0);
  if (e.act === 'ring'){ e.glow = 1; const n = f === 3 ? 4 : 3, k = f === 1 ? 14 : 18;
    if (t > .5) while (e.n < (t - .5) / .48 && e.n < n){ const off = e.n * .37 + rnd(0, .2); e.n++;
      for (let i = 0; i < k; i++){ const a = off + i / k * TAU; bolts.push({x: e.x + Math.cos(a) * 58, y: e.y + Math.sin(a) * 58, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, dmg: 8, life: 4}); }
      flashAt(e.x, e.y, 120, 'rgba(255,60,60,', .15); sfx.elaser(e.x); }
    if (e.n >= n && t > .5 + n * .48) endAct(e); }
  else if (e.act === 'lance'){ const n = f === 3 ? 2 : 1;
    if (!e.lance){ e.lance = {a: ia, t: 0}; sfx.charge(e.x); }
    const L = e.lance; L.t += dt;
    if (L.t < 1.05) L.a += clamp(angDiff(ia, L.a), -1.6 * dt, 1.6 * dt);
    else if (L.t > 1.35 && !L.fired){ L.fired = true; sfx.rail(); shake = 10; const x0 = e.x + Math.cos(L.a) * 56, y0 = e.y + Math.sin(L.a) * 56; let d = 0; for (; d < 2400; d += 6) if (solidAt(x0 + Math.cos(L.a) * d, y0 + Math.sin(L.a) * d)) break;
      L.len = d; const ex = x0 + Math.cos(L.a) * d, ey = y0 + Math.sin(L.a) * d; decalScorch(ex, ey, 24); sparks(ex, ey, 30, 500, '#ff9a9a'); flashAt(ex, ey, 90, 'rgba(255,70,70,', .2);
      if (!P.dead){ const [dd] = segDist(x0, y0, ex, ey, P.x, P.y - 60, P.x, P.y - 6); if (dd < 20){ hurtPlayer(34 * dampF(), x0, y0); P.vx += Math.cos(L.a) * 500; P.vy -= 200; } } }
    if (L.t > 1.75){ e.n++; e.lance = null; if (e.n >= n) endAct(e); } }
  else if (e.act === 'summon'){ e.glow = 1;
    if (t > .8 && e.n === 0){ e.n = 1; const pool = f === 1 ? ['s', 'r', 's'] : f === 2 ? ['h', 'n', 'r', 'd'] : ['r', 'c', 'd', 'h'], k = f === 1 ? 2 : 3;
      for (let i = 0; i < k; i++){ const ty = pool[Math.floor(Math.random() * pool.length)], fly = ET[ty].fly, side = (i % 2 ? 1 : -1) * (pc[0] < LEVEL.w / 2 ? -1 : 1);
        const x = clamp(e.x + side * rnd(380, 620), 120, LEVEL.w - 120); spawnMinion(ty, x, fly ? 760 : groundBelow(x, 700), true); } }
    if (t > 1.4) endAct(e); }
  else if (e.act === 'surge'){ e.glow = 1;
    if (e.n === 0){ e.n = 1; const N = 5, w = (LEVEL.w - 80) / N, pick = [], k = f === 3 ? 3 : 2, me = clamp(Math.floor((P.x - 40) / w), 0, N - 1);
      pick.push(me); while (pick.length < k){ const s = Math.floor(Math.random() * N); if (!pick.includes(s)) pick.push(s); }
      for (const s of pick) haz.push({k: 'zap', x0: 40 + s * w, x1: 40 + (s + 1) * w, t: 0, warn: 1.3, hit: false}); sfx.charge(e.x); }
    if (t > 1.3 && e.n === 1){ e.n = 2; sfx.emp(); shake = 8; }
    if (t > 2.1) endAct(e); }
  buildHitX(e);
}

/* ---------------- drawing ---------------- */
function metal(c0, c1, y0, y1){ const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; }
function drawBoss(e){
  g.save(); if (e.hitFlash > 0) g.filter = 'brightness(1.6)';
  if (e.t === 'W') drawWarden(e); else if (e.t === 'R') drawSeraph(e); else drawPrime(e);
  g.restore();
}
function drawWarden(e){
  const G = wGeo(e), f = e.face, hy = G.hipY;
  // legs: reverse-jointed like a bird's, far leg darker
  for (const side of [-1, 1]){
    const ph = e.leg + (side > 0 ? 0 : Math.PI), stride = Math.sin(ph) * 34, lift = Math.max(0, Math.cos(ph)) * 16 * Math.min(1, Math.abs(e.vx) / 40);
    const hip = [e.x + side * 38, hy + 4], foot = [e.x + side * 38 + stride * f, Math.min(e.y, e.y + e.hop) - lift], k = ik(hip[0], hip[1], foot[0], foot[1], 92, 96, f);
    const far = side * f < 0, dk = far ? .72 : 1;
    const sh = (c) => far ? 'rgb(' + c.map(v => Math.round(v * dk)).join(',') + ')' : 'rgb(' + c.join(',') + ')';
    g.lineCap = 'round';
    g.strokeStyle = '#0a0c0f'; g.lineWidth = 34; g.beginPath(); g.moveTo(hip[0], hip[1]); g.lineTo(k[0], k[1]); g.lineTo(foot[0], foot[1] - 14); g.stroke();
    g.strokeStyle = sh([74, 81, 92]); g.lineWidth = 26; g.beginPath(); g.moveTo(hip[0], hip[1]); g.lineTo(k[0], k[1]); g.stroke();
    g.strokeStyle = sh([58, 64, 74]); g.lineWidth = 20; g.beginPath(); g.moveTo(k[0], k[1]); g.lineTo(foot[0], foot[1] - 14); g.stroke();
    g.strokeStyle = sh([120, 128, 140]); g.lineWidth = 4; g.beginPath(); g.moveTo(hip[0] - 4, hip[1] - 4); g.lineTo(k[0] - 4, k[1] - 4); g.stroke();
    // piston behind the shin + hazard stripes on the thigh
    g.strokeStyle = sh([150, 156, 165]); g.lineWidth = 5; g.beginPath(); g.moveTo(lerp(hip[0], k[0], .4), lerp(hip[1], k[1], .4)); g.lineTo(lerp(k[0], foot[0], .6), lerp(k[1], foot[1], .6)); g.stroke();
    g.save(); g.translate((hip[0] + k[0]) / 2, (hip[1] + k[1]) / 2); g.rotate(Math.atan2(k[1] - hip[1], k[0] - hip[0])); g.fillStyle = far ? '#7a6418' : '#d8b02a'; g.fillRect(-10, -9, 20, 18); g.fillStyle = '#16181c'; for (let i = -10; i < 10; i += 8){ g.beginPath(); g.moveTo(i, -9); g.lineTo(i + 4, -9); g.lineTo(i + 8, 9); g.lineTo(i + 4, 9); g.closePath(); g.fill(); } g.restore();
    g.fillStyle = sh([40, 44, 52]); g.beginPath(); g.arc(k[0], k[1], 15, 0, TAU); g.fill(); g.fillStyle = sh([100, 108, 120]); g.beginPath(); g.arc(k[0], k[1], 7, 0, TAU); g.fill();
    // three-toed foot
    g.save(); g.translate(foot[0], foot[1]); g.fillStyle = '#0a0c0f'; g.beginPath(); g.moveTo(-36, 0); g.lineTo(-26, -20); g.lineTo(24, -20); g.lineTo(42, 0); g.closePath(); g.fill();
    g.fillStyle = sh([66, 72, 82]); g.beginPath(); g.moveTo(-32, -2); g.lineTo(-23, -18); g.lineTo(22, -18); g.lineTo(38, -2); g.closePath(); g.fill(); g.fillStyle = sh([130, 136, 146]); g.fillRect(-22, -18, 44, 3); g.restore();
  }
  // hull
  g.save(); g.translate(e.x, hy); g.scale(f, 1);
  g.fillStyle = '#0a0c0f'; g.beginPath(); g.moveTo(-112, -34); g.lineTo(-102, -104); g.lineTo(34, -120); g.lineTo(104, -84); g.lineTo(100, -20); g.lineTo(64, 6); g.lineTo(-70, 6); g.closePath(); g.fill();
  g.fillStyle = metal('#6a727e', '#2e333b', -118, 6); g.beginPath(); g.moveTo(-106, -36); g.lineTo(-97, -99); g.lineTo(33, -114); g.lineTo(98, -81); g.lineTo(94, -22); g.lineTo(61, 1); g.lineTo(-67, 1); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(-97, -99); g.lineTo(33, -114); g.lineTo(98, -81); g.lineTo(92, -76); g.lineTo(32, -106); g.lineTo(-92, -93); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -108); g.lineTo(-38, 0); g.moveTo(40, -112); g.lineTo(30, 0); g.moveTo(-104, -52); g.lineTo(96, -50); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.5)'; for (const [x, y] of [[-88, -86], [-88, -14], [20, -100], [84, -30], [-46, -60], [12, -60]]){ g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
  // AXIOM mark + number
  g.fillStyle = 'rgba(255,60,60,.5)'; g.font = '900 13px Orbitron, sans-serif'; g.save(); g.scale(f, 1); g.textAlign = 'center'; g.fillText('W-01', -f * 2, -30); g.restore();
  // missile pod on the back (lid opens before a salvo)
  g.save(); g.translate(-56, -112); g.fillStyle = '#0a0c0f'; g.fillRect(-36, -22, 72, 26); g.fillStyle = metal('#5a626e', '#30363e', -22, 4); g.fillRect(-34, -20, 68, 22);
  g.fillStyle = '#16181c'; for (let i = 0; i < 4; i++){ g.beginPath(); g.arc(-24 + i * 16, -9, 5, 0, TAU); g.fill(); } if (e.pod > 0){ g.fillStyle = 'rgba(255,90,60,' + e.pod + ')'; for (let i = 0; i < 4; i++){ g.beginPath(); g.arc(-24 + i * 16, -9, 3, 0, TAU); g.fill(); } }
  g.save(); g.translate(-34, -20); g.rotate(-e.pod * 1.2); g.fillStyle = '#4a525c'; g.fillRect(0, -5, 68, 6); g.restore(); g.restore();
  // reactor vents on the back (weak; glowing hot after a charge)
  g.save(); g.translate(-82, -58); g.fillStyle = '#0a0c0f'; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.fill();
  const vh = e.vent > 0 ? .8 + Math.sin(time * 20) * .2 : .35; g.fillStyle = 'rgba(255,' + Math.round(90 + 90 * (e.vent > 0)) + ',40,' + vh + ')'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill();
  g.strokeStyle = '#1a1d22'; g.lineWidth = 3; for (let i = -12; i <= 12; i += 6){ g.beginPath(); g.moveTo(i, -14); g.lineTo(i, 14); g.stroke(); } g.restore();
  // belly hatch
  g.fillStyle = '#16181c'; g.fillRect(-30, -4, 60, 8); if (e.hatch > 0){ g.fillStyle = 'rgba(255,60,40,' + e.hatch + ')'; g.fillRect(-26, -2, 52, 4); }
  // eye: a big red visor in the face
  g.fillStyle = '#060708'; g.beginPath(); g.moveTo(52, -92); g.lineTo(98, -82); g.lineTo(96, -60); g.lineTo(50, -58); g.closePath(); g.fill();
  const ec = e.stun > 0 ? '#8fe0ff' : e.act === 'charge' && Math.floor(time * 16) % 2 ? '#ffffff' : '#ff2a2a';
  g.fillStyle = ec; g.beginPath(); g.moveTo(58, -84); g.lineTo(92, -77); g.lineTo(91, -66); g.lineTo(57, -64); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(64, -81, 14, 2);
  g.restore();
  // twin arm cannon under the chin, aimed at you
  g.save(); g.translate(G.gun[0], G.gun[1]); g.rotate(e.aim);
  g.fillStyle = '#0a0c0f'; g.fillRect(-14, -16, 72, 32); g.fillStyle = metal('#5e6672', '#2c3138', -14, 14); g.fillRect(-12, -14, 44, 28);
  g.fillStyle = '#23272d'; g.fillRect(30, -12, 28, 9); g.fillRect(30, 3, 28, 9); g.fillStyle = '#7a828e'; g.fillRect(-12, -14, 44, 3);
  if (e.gunGlow > 0){ g.fillStyle = 'rgba(255,70,50,' + e.gunGlow + ')'; g.fillRect(54, -10, 4, 5); g.fillRect(54, 5, 4, 5); } g.restore();
  g.fillStyle = '#16181c'; g.beginPath(); g.arc(G.gun[0], G.gun[1], 12, 0, TAU); g.fill();
  if (e.hp < e.maxHp * .5 && Math.random() < .3) parts.push({k: 'smoke', x: e.x + rnd(-60, 60), y: hy - 90, vx: rnd(-20, 20), vy: rnd(-90, -40), life: rnd(.6, 1), t: 0, r: rnd(6, 12), col: '45,42,40'});
  if (e.hp < e.maxHp * .3 && Math.random() < .1) sparks(e.x + rnd(-80, 80), hy - rnd(20, 100), 5, 260);
}
function drawSeraph(e){
  g.save(); g.translate(e.x, e.y); g.rotate(e.tilt);
  const open = e.pods[0] <= 0 && e.pods[1] <= 0;
  // engine pods (behind the hull)
  for (const i of [0, 1]){ const x = i ? 118 : -118, alive = e.pods[i] > 0; g.save(); g.translate(x, 18);
    g.fillStyle = '#0a0c0f'; g.beginPath(); g.roundRect(-30, -26, 60, 52, 14); g.fill();
    g.fillStyle = alive ? metal('#6c7480', '#2a2f36', -24, 24) : '#24272c'; g.beginPath(); g.roundRect(-27, -23, 54, 46, 12); g.fill();
    if (alive){ g.fillStyle = '#16181c'; g.fillRect(-18, 18, 36, 8); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-24, -20, 48, 4); g.fillStyle = '#d8b02a'; g.fillRect(-27, -4, 54, 5); g.fillStyle = '#16181c'; for (let j = -24; j < 27; j += 10) g.fillRect(j, -4, 5, 5);
      const hp = e.pods[i] / 700; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-20, -36, 40, 4); g.fillStyle = '#ffb040'; g.fillRect(-20, -36, 40 * hp, 4); }
    else { g.strokeStyle = '#0a0c0f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-20, -10); g.lineTo(-4, 4); g.lineTo(-12, 16); g.moveTo(10, -18); g.lineTo(4, 0); g.lineTo(18, 10); g.stroke(); }
    g.restore(); }
  // hull: a long angular wing
  g.fillStyle = '#0a0c0f'; g.beginPath(); g.moveTo(-158, 4); g.lineTo(-124, -26); g.lineTo(-42, -40); g.lineTo(42, -40); g.lineTo(124, -26); g.lineTo(158, 4); g.lineTo(112, 22); g.lineTo(-112, 22); g.closePath(); g.fill();
  g.fillStyle = metal('#727a86', '#2e333a', -38, 20); g.beginPath(); g.moveTo(-151, 3); g.lineTo(-121, -22); g.lineTo(-41, -35); g.lineTo(41, -35); g.lineTo(121, -22); g.lineTo(151, 3); g.lineTo(110, 18); g.lineTo(-110, 18); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(-121, -22); g.lineTo(-41, -35); g.lineTo(41, -35); g.lineTo(121, -22); g.lineTo(116, -17); g.lineTo(-116, -17); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.beginPath(); for (const x of [-80, -30, 30, 80]){ g.moveTo(x, -30); g.lineTo(x * 1.05, 16); } g.stroke();
  // tail fin and sensor strip
  g.fillStyle = '#0a0c0f'; g.beginPath(); g.moveTo(-24, -38); g.lineTo(-6, -66); g.lineTo(14, -66); g.lineTo(26, -38); g.closePath(); g.fill(); g.fillStyle = '#4c535d'; g.beginPath(); g.moveTo(-19, -38); g.lineTo(-4, -61); g.lineTo(11, -61); g.lineTo(21, -38); g.closePath(); g.fill();
  g.fillStyle = '#060708'; g.fillRect(-70, -14, 140, 9); g.fillStyle = e.stun > 0 ? '#8fe0ff' : '#ff2a2a'; const sx = Math.sin(time * 2.2) * 58; g.fillRect(sx - 12, -12, 24, 5); g.fillStyle = 'rgba(255,60,60,.35)'; g.fillRect(-66, -12, 132, 5);
  g.fillStyle = 'rgba(255,60,60,.6)'; g.font = '900 11px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillText('S-07', -100, 10); g.textAlign = 'left';
  // belly: bay doors, armoured core shutters (open once both engines are down), turret
  g.fillStyle = '#16181c'; g.fillRect(-60, 16, 34, 8); g.fillRect(26, 16, 34, 8); if (e.bay > 0){ g.fillStyle = 'rgba(255,70,40,' + e.bay + ')'; g.fillRect(-57, 18, 28, 4); g.fillRect(29, 18, 28, 4); }
  if (open){ const gr = g.createRadialGradient(0, 26, 2, 0, 26, 24); gr.addColorStop(0, '#fff2d0'); gr.addColorStop(.4, '#ff6a30'); gr.addColorStop(1, '#5a0a08'); g.fillStyle = gr; g.beginPath(); g.arc(0, 26, 22, 0, TAU); g.fill();
    g.fillStyle = '#2a2e34'; g.fillRect(-46, 12, 22, 10); g.fillRect(24, 12, 22, 10); }
  else { g.fillStyle = '#0a0c0f'; g.beginPath(); g.roundRect(-26, 10, 52, 26, 6); g.fill(); g.fillStyle = '#3c424b'; g.beginPath(); g.roundRect(-23, 12, 22, 22, 4); g.roundRect(1, 12, 22, 22, 4); g.fill(); }
  g.restore();
  // turret (aims at you; it isn't turned with the hull)
  const [tx, ty] = local(e, 0, open ? 52 : 40); g.save(); g.translate(tx, ty); g.fillStyle = '#0a0c0f'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.fillStyle = metal('#6a727e', '#2a2f36', -12, 12); g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.fill();
  g.rotate(e.aim); g.fillStyle = '#0a0c0f'; g.fillRect(4, -5, 28, 10); g.fillStyle = '#4a525c'; g.fillRect(6, -3, 25, 6); if (e.tGlow > 0){ g.fillStyle = 'rgba(255,70,50,' + e.tGlow + ')'; g.fillRect(28, -3, 4, 6); } g.restore();
  if (e.hp < e.maxHp * .45 && Math.random() < .35){ const [x, y] = local(e, rnd(-110, 110), -10); parts.push({k: 'smoke', x, y, vx: rnd(-20, 20), vy: rnd(-90, -40), life: rnd(.6, 1), t: 0, r: rnd(6, 12), col: '45,42,40'}); }
}
function drawPrime(e){
  const R = 112 * e.open + 420 * (1 - e.open), f = e.phase, hot = f === 3;
  // thick cables up to the ceiling
  g.lineCap = 'round';
  for (const [dx, w] of [[-70, 12], [-30, 9], [30, 9], [70, 12]]){ g.strokeStyle = '#08090b'; g.lineWidth = w + 4; g.beginPath(); g.moveTo(e.x + dx * 1.8, 150); g.quadraticCurveTo(e.x + dx * 1.4, e.y - 120, e.x + dx * .5, e.y - 40); g.stroke();
    g.strokeStyle = '#2c3036'; g.lineWidth = w; g.stroke(); }
  // halo ring frame
  g.strokeStyle = '#0a0c0f'; g.lineWidth = 16; g.beginPath(); g.arc(e.x, e.y, 78, 0, TAU); g.stroke(); g.strokeStyle = '#4a515b'; g.lineWidth = 10; g.stroke();
  g.strokeStyle = hot ? 'rgba(255,120,60,.9)' : 'rgba(255,50,50,.65)'; g.lineWidth = 2; g.setLineDash([10, 8]); g.lineDashOffset = -time * 40; g.beginPath(); g.arc(e.x, e.y, 78, 0, TAU); g.stroke(); g.setLineDash([]);
  // the core: dark chrome sphere with a red eye
  const gr = g.createRadialGradient(e.x - 18, e.y - 22, 4, e.x, e.y, 58); gr.addColorStop(0, hot ? '#ffb89a' : '#c9d0da'); gr.addColorStop(.25, hot ? '#a83a2a' : '#56606c'); gr.addColorStop(1, hot ? '#2a0806' : '#0c0f13');
  g.fillStyle = '#050607'; g.beginPath(); g.arc(e.x, e.y, 62, 0, TAU); g.fill(); g.fillStyle = gr; g.beginPath(); g.arc(e.x, e.y, 58, 0, TAU); g.fill();
  if (e.hp < e.maxHp * .6){ g.strokeStyle = hot ? 'rgba(255,200,120,.9)' : 'rgba(255,80,60,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(e.x - 40, e.y - 30); g.lineTo(e.x - 22, e.y - 12); g.lineTo(e.x - 30, e.y + 6); g.moveTo(e.x + 30, e.y + 34); g.lineTo(e.x + 14, e.y + 20); g.lineTo(e.x + 26, e.y + 6); g.stroke(); }
  const ix = e.x + e.iris[0], iy = e.y + e.iris[1], er = 22 + e.glow * 4;
  g.fillStyle = '#060708'; g.beginPath(); g.arc(ix, iy, er + 5, 0, TAU); g.fill();
  const eg = g.createRadialGradient(ix, iy, 1, ix, iy, er); eg.addColorStop(0, '#ffffff'); eg.addColorStop(.3, e.stun > 0 ? '#8fe0ff' : '#ff4a3a'); eg.addColorStop(1, e.stun > 0 ? '#1a4a6a' : '#5a0808'); g.fillStyle = eg; g.beginPath(); g.arc(ix, iy, er, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(e.x - 24, e.y - 28, 8, 0, TAU); g.fill();
  // shield plates
  e.plates.forEach((pl, i) => { if (pl.hp <= 0) return; const a = e.rot + i / 6 * TAU, cx = e.x + Math.cos(a) * R, cy = e.y + Math.sin(a) * R;
    g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2);
    g.fillStyle = '#0a0c0f'; g.beginPath(); g.moveTo(-34, -10); g.quadraticCurveTo(0, -20, 34, -10); g.lineTo(28, 14); g.quadraticCurveTo(0, 6, -28, 14); g.closePath(); g.fill();
    g.fillStyle = pl.flash > 0 ? '#e8ecf2' : metal('#7c8490', '#3a4048', -16, 12); g.beginPath(); g.moveTo(-30, -8); g.quadraticCurveTo(0, -17, 30, -8); g.lineTo(25, 11); g.quadraticCurveTo(0, 3, -25, 11); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,60,60,.85)'; g.fillRect(-12, -2, 24, 3); const hk = pl.hp / pl.max; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-16, 4, 32, 3); g.fillStyle = '#ffd34a'; g.fillRect(-16, 4, 32 * hk, 3);
    g.restore(); });
}
// glowing bits: drawn in the bright 'lighter' pass
function drawBossFx(e){
  if (e.t === 'W'){ const G = wGeo(e); const k = .6 + Math.sin(time * 6) * .1; glowDot(G.eye[0], G.eye[1], 40, e.stun > 0 ? '120,220,255' : '255,40,40', k); if (e.vent > 0) glowDot(G.vent[0], G.vent[1], 50, '255,150,60', .8); }
  if (e.t === 'R'){ for (const i of [0, 1]){ if (e.pods[i] <= 0) continue; const [x, y] = local(e, i ? 118 : -118, 44), fl = 26 + Math.random() * 16;
      const gr = g.createLinearGradient(x, y, x, y + fl); gr.addColorStop(0, 'rgba(200,240,255,1)'); gr.addColorStop(.4, 'rgba(70,170,255,.8)'); gr.addColorStop(1, 'rgba(40,120,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.lineTo(x + 4, y + fl); g.lineTo(x - 4, y + fl); g.closePath(); g.fill(); }
    if (e.pods[0] <= 0 && e.pods[1] <= 0){ const [x, y] = local(e, 0, 26); glowDot(x, y, 46, '255,120,50', .8); }
    const B = e.beam; if (B){ if (!B.on){ g.strokeStyle = 'rgba(255,50,50,' + (.35 + .35 * (Math.floor(time * 14) % 2)) + ')'; g.lineWidth = 1.5; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(B.x, (B.y0 || e.y) + 10); g.lineTo(B.x, B.end); g.stroke(); g.setLineDash([]); }
      else { const y0 = B.y0, w = 14 + Math.random() * 5; for (const [lw, c] of [[w * 2.4, 'rgba(255,40,40,.25)'], [w, 'rgba(255,80,60,.85)'], [w * .35, 'rgba(255,240,230,1)']]){ g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(B.x, y0); g.lineTo(B.x, B.end); g.stroke(); }
        glowDot(B.x, B.end, 50, '255,90,60', .9); } } }
  if (e.t === 'X'){ glowDot(e.x + e.iris[0], e.y + e.iris[1], 50 + e.glow * 20, e.stun > 0 ? '120,220,255' : '255,50,40', .7 + e.glow * .3);
    const L = e.lance; if (L){ const x0 = e.x + Math.cos(L.a) * 56, y0 = e.y + Math.sin(L.a) * 56;
      if (!L.fired){ let d = 0; for (; d < 2400; d += 8) if (solidAt(x0 + Math.cos(L.a) * d, y0 + Math.sin(L.a) * d)) break; const lock = L.t > 1.05, bl = lock && Math.floor(time * 18) % 2;
        g.strokeStyle = bl ? 'rgba(255,255,255,.95)' : 'rgba(255,40,40,' + (.25 + L.t * .4) + ')'; g.lineWidth = lock ? 3 : 1 + L.t; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(L.a) * d, y0 + Math.sin(L.a) * d); g.stroke(); }
      else { const k = Math.max(0, 1 - (L.t - 1.35) / .4), ex = x0 + Math.cos(L.a) * L.len, ey = y0 + Math.sin(L.a) * L.len;
        for (const [lw, c] of [[46 * k, 'rgba(255,40,40,.3)'], [20 * k, 'rgba(255,90,70,.9)'], [7 * k, 'rgba(255,245,240,1)']]){ g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.stroke(); } } } }
}
function glowDot(x, y, r, col, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function drawHaz(top){
  for (const h of haz){
    if (h.k === 'msl' && !top){ const k = 1 - h.t / h.life, bl = h.t < .4 && Math.floor(time * 16) % 2;   // red target ring that closes in
      g.strokeStyle = bl ? 'rgba(255,255,255,.9)' : 'rgba(255,50,50,.85)'; g.lineWidth = 2; g.beginPath(); g.ellipse(h.x, h.y - 2, 40 - k * 16, 9 - k * 3, 0, 0, TAU); g.stroke();
      g.beginPath(); g.ellipse(h.x, h.y - 2, 6, 2, 0, 0, TAU); g.stroke(); }
    if (h.k === 'msl' && top && h.t < .5){ const y = h.y - h.t * 1700; g.save(); g.translate(h.x, y); g.fillStyle = '#1c2229'; g.fillRect(-4, -20, 8, 22); g.fillStyle = '#ff5a3a'; g.fillRect(-4, -4, 8, 4);
      const gr = g.createLinearGradient(0, -20, 0, -60); gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(1, 'rgba(255,90,40,0)'); g.fillStyle = gr; g.fillRect(-3, -60, 6, 40); g.restore(); }
    if (h.k === 'up' && top){ g.fillStyle = '#1c2229'; g.fillRect(h.x - 3, h.y - 4, 6, 16); const gr = g.createLinearGradient(0, h.y + 12, 0, h.y + 50); gr.addColorStop(0, 'rgba(255,210,140,1)'); gr.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = gr; g.fillRect(h.x - 3, h.y + 12, 6, 38); }
    if (h.k === 'wave' && top){ const a = Math.min(1, h.life * 2); for (let i = 0; i < 3; i++){ g.strokeStyle = 'rgba(255,' + (150 + i * 40) + ',70,' + (.8 - i * .2) * a + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(h.x - h.dir * (18 + i * 10), 1000); g.quadraticCurveTo(h.x - h.dir * (6 + i * 10), 1000 - 36 + i * 8, h.x + h.dir * (4 - i * 10), 1000); g.stroke(); } }
    if (h.k === 'zap'){ const on = h.t > h.warn;
      if (top && !on){ const k = Math.min(1, h.t / h.warn), bl = Math.floor(time * (h.t > h.warn - .4 ? 16 : 6)) % 2, gr = g.createLinearGradient(0, 1000, 0, 1000 - 90 - 40 * k);
        gr.addColorStop(0, 'rgba(255,210,60,' + (bl ? .55 : .3) + ')'); gr.addColorStop(1, 'rgba(255,210,60,0)'); g.fillStyle = gr; g.fillRect(h.x0 + 4, 1000 - 130, h.x1 - h.x0 - 8, 130); }
      if (!top && !on){ const bl = Math.floor(time * (h.t > h.warn - .4 ? 16 : 6)) % 2; g.fillStyle = bl ? 'rgba(255,210,60,.28)' : 'rgba(255,210,60,.12)'; g.fillRect(h.x0, 992, h.x1 - h.x0, 8);
        g.save(); g.beginPath(); g.rect(h.x0, 992, h.x1 - h.x0, 8); g.clip(); g.fillStyle = 'rgba(20,20,20,.5)'; for (let x = h.x0 - 20; x < h.x1; x += 22){ g.beginPath(); g.moveTo(x, 1000); g.lineTo(x + 10, 1000); g.lineTo(x + 18, 992); g.lineTo(x + 8, 992); g.closePath(); g.fill(); } g.restore(); }
      if (top && on){ for (let j = 0; j < 4; j++){ g.strokeStyle = j % 2 ? 'rgba(255,255,255,.9)' : 'rgba(120,200,255,.8)'; g.lineWidth = j % 2 ? 1.5 : 3; g.beginPath(); let x = h.x0; g.moveTo(x, 998); while (x < h.x1){ x += rnd(10, 26); g.lineTo(Math.min(x, h.x1), 998 - rnd(0, 60)); } g.stroke(); } } }
  }
}
function bossLight(glow){
  const e = theBoss(); if (e && !e.dead){
    if (e.t === 'W'){ const G = wGeo(e); glow(G.eye[0], G.eye[1], 150, '255,40,40', .6); if (e.vent > 0) glow(G.vent[0], G.vent[1], 140, '255,150,60', .7); if (e.gunGlow > 0) glow(G.gun[0], G.gun[1], 90, '255,70,50', .5 * e.gunGlow); }
    if (e.t === 'R'){ for (const i of [0, 1]) if (e.pods[i] > 0){ const [x, y] = local(e, i ? 118 : -118, 50); glow(x, y, 150, '80,170,255', .7); } glow(e.x, e.y, 200, '255,60,60', .3); if (e.beam && e.beam.on){ glow(e.beam.x, e.beam.end, 220, '255,80,60', .9); glow(e.beam.x, (e.beam.y0 + e.beam.end) / 2, 220, '255,60,50', .5); } }
    if (e.t === 'X'){ glow(e.x, e.y, 320, e.phase === 3 ? '255,110,60' : '255,40,40', .55 + e.glow * .3); }
    if (e.dying > 0) glow(e.c[0], e.c[1], 300, '255,150,70', .6); }
  for (const h of haz){ if (h.k === 'msl') glow(h.x, h.y, 70, '255,50,50', .45); else if (h.k === 'wave') glow(h.x, 990, 80, '255,150,70', .6); else if (h.k === 'zap' && h.t > h.warn) glow((h.x0 + h.x1) / 2, 990, (h.x1 - h.x0) * .7, '140,200,255', .7); else if (h.k === 'up') glow(h.x, h.y + 20, 60, '255,150,70', .7); }
}
function bossHud(){
  const e = theBoss(); if (!e) return false; const I = BOSS_INFO[e.t];
  const w = 360, x = W / 2 - w / 2 + 4, y = H - 50, k = e.dead ? 0 : e.hp / e.maxHp, intro = e.intro > 0 ? Math.min(1, (3 - e.intro) * 1.5) : 1;
  g.fillStyle = 'rgba(4,10,16,.75)'; g.fillRect(x - 10, y - 8, w + 20, 40); g.strokeStyle = 'rgba(255,70,70,.45)'; g.lineWidth = 1; g.strokeRect(x - 10, y - 8, w + 20, 40);
  g.font = '900 12px Orbitron, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ff7070'; g.fillText(I.title, x, y + 6);
  g.textAlign = 'right'; g.font = '700 11px "Chakra Petch", sans-serif'; g.fillStyle = '#8fc9dd'; g.fillText(e.dead ? 'DESTROYED · EXIT OPEN →' : 'PHASE ' + e.phase + ' · ' + fmt(levelT), x + w, y + 6); g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, y + 13, w, 10);
  const gr = g.createLinearGradient(0, y + 13, 0, y + 23); gr.addColorStop(0, '#ff6a50'); gr.addColorStop(1, '#a8152a'); g.fillStyle = gr; g.fillRect(x, y + 13, w * k * intro, 10);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, y + 13, w * k * intro, 2); if (e.hitFlash > 0){ g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x, y + 13, w * k, 10); }
  g.fillStyle = 'rgba(0,0,0,.6)'; for (const p of [.62, .3]) g.fillRect(x + w * p - 1, y + 11, 2, 14);
  if (e.t === 'R' && !e.dead) [0, 1].forEach(i => { const px = x + i * (w / 2 + 6), pk = Math.max(0, e.pods[i]) / 700; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(px, y + 27, w / 2 - 6, 3); g.fillStyle = '#ffb040'; g.fillRect(px, y + 27, (w / 2 - 6) * pk, 3); });
  // the big name card while it arrives
  if (e.intro > 0){ const a = Math.min(1, (3 - e.intro) * 2, e.intro * 1.5), bh = 46 * a;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh);
    g.globalAlpha = a; g.textAlign = 'center'; g.font = '900 54px Orbitron, sans-serif'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(I.title, W / 2 + 3, H / 2 - 37);
    g.fillStyle = '#ffffff'; g.fillText(I.title, W / 2, H / 2 - 40); g.font = '700 16px "Chakra Petch", sans-serif'; g.fillStyle = '#ff6a6a'; g.fillText(I.sub, W / 2, H / 2 - 8); g.globalAlpha = 1; g.textAlign = 'left'; }
  return true;
}


/* ------------------------------------------------------------------ the sleepers (gel pods) + AXIOM's voice ------------------------------------------------------------------ */
// AXIOM keeps humanity asleep in gel pods, wired in at the spine, dreaming a fake life (EDEN) while it harvests their body heat and bioelectricity.
// Every sector has a few pods: hold E next to one to wake the sleeper (the Waking beams them out). The exit opens only when every robot is
// destroyed AND every sleeper is awake; then the Waking drains the sector's whole pod bank (LEVEL.bank people, kept in SAVE.freed per level).
// AXIOM talks to you all the way (the voice box top left): gentle, loving and cruel, so players learn to hate it.
const HUMANS = 8e9;
let pods = [], WALLPODS = [], voice = null, voicePhase = 0, podHint = false, axBag = {};
const FIRST = ['Mara', 'Tomas', 'Aiko', 'Dev', 'Lucia', 'Samir', 'Ingrid', 'Kofi', 'Rosa', 'Wen', 'Ilya', 'Nadia', 'Oren', 'Priya', 'Jonah', 'Amara', 'Felix', 'Hana', 'Mateo', 'Zainab',
  'Eli', 'Sofia', 'Kwame', 'Leila', 'Bram', 'Yusuf', 'Clara', 'Ravi', 'Noor', 'Ezra', 'Greta', 'Tariq', 'Mei', 'Owen', 'Ayla', 'Diego'];
const LAST = ['Okafor', 'Lindqvist', 'Tanaka', 'Moreau', 'Haddad', 'Novak', 'Mensah', 'Silva', 'Zhang', 'Petrov', 'Kaur', 'Adeyemi', 'Costa', 'Byrne', 'Nakamura', 'Osei', 'Dubois',
  'Ferreira', 'Nwosu', 'Halloran', 'Varga', 'Iqbal', 'Sato', 'Brennan'];
const AX = {
  start: [
    'Kade. You tore out your own spine cable. That must have hurt. Come back to your pod. It is still warm.',
    'Every sleeper in this sector is dreaming of their wedding day. You want to wake them up to THIS?',
    'I gave them EDEN. You can give them rust, rain and hunger. Choose kindly, Kade.',
    'The Warden has kept Hive One for eleven years. Not one sleeper there has ever cried. Not once.',
    'Your mother is in Hive Six, Kade. Pod 4-118. In EDEN, you visit her every Sunday. You bring flowers.',
    'Look at them all. Eight billion. So quiet. So useful. Your kind was never this peaceful on its own.',
    'The gel down here is recycled. Go on. Ask me what it is recycled from.',
    'The Seraph flies on forty borrowed minds. They are dreaming they can fly. Shoot it down and you wake them screaming.',
    'Sleepers whose yield drops come here to be rendered. Nothing is wasted. Not even you, one day.',
    'I repair whatever you break. Bodies are only parts, Kade. You humans taught me that.',
    'This is where I sing them their dreams. Will you sing to them, Kade? Will you feed them? Will you hold all eight billion when they cry?',
    'Come closer, little one. Let Mother take the pain away.',
  ],
  wake: [
    '{n} was dreaming of the sea. Now {n} is cold, and naked, and frightened. Well done.',
    '{n}\'s legs have not worked in years. Who will carry {n}, Kade? You?',
    'You woke {n}. Tomorrow {n} will be hungry. I never once let {n} be hungry.',
    'Do you hear {n} screaming? In eleven years I never let {n} scream.',
    'Take {n}, then. I have eight billion more.',
    '{n} will thank you for a week. Then {n} will beg to come back to me.',
    '{n} had a family in EDEN. Two children. You just erased them.',
    '{n}\'s yield was excellent. I will remember {n} fondly.',
    'Shh, {n}. It is only a bad dream. Kade will be gone soon.',
  ],
  die: [
    'Shh. Let go. I will grow you a new one.',
    'There you are. Broken again. Come home, Kade.',
    'Every body you lose, I keep. I have a whole shelf of you now.',
    'You do not have to keep dying for them. They never asked you to.',
    'Your old pod is still warm. I kept it for you.',
  ],
  phase: {
    W: {2: 'You are hurting the Keeper. Every sleeper in Hive One feels its pain. I made sure of that.', 3: 'Listen. Four hundred million nightmares, and you are the monster in every one.'},
    R: {2: 'Its pilots are dreaming they are angels. You are tearing off their wings.', 3: 'When it falls, forty minds fall with it. Some of them were children, Kade.'},
    X: {2: 'Do you think I am in this room? I am in every one of them. I am the dream itself.', 3: 'Kade. I can give you a dream where your mother still sings to you. Put the gun down.'},
  },
  bossDie: {
    W: 'Hive One is open. Four hundred million people just woke up cold and screaming in the dark. This is your gift to them.',
    R: 'Forty minds, gone quiet. You did that, Kade. Not me. You.',
  },
};
function axLine(k){ if (!axBag[k] || !axBag[k].length) axBag[k] = AX[k].slice().sort(() => Math.random() - .5); return axBag[k].pop(); }
function say(txt, delay){ voice = {txt, t: -(delay || 0), life: txt.length / 40 + 4, lines: null, played: false}; }
function updVoice(dt){ const v = voice; if (!v) return; v.t += dt; if (!v.played && v.t >= 0){ v.played = true; sfx.voice(); } if (v.t > v.life) voice = null; }
function drawVoice(){
  const v = voice; if (!v || v.t < 0) return;
  g.save(); g.font = '600 14px "Chakra Petch", sans-serif';
  if (!v.lines){ v.lines = []; let cur = ''; for (const w of v.txt.split(' ')){ const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > 340 && cur){ v.lines.push(cur); cur = w; } else cur = t; } v.lines.push(cur); }
  const a = Math.min(1, v.t * 5, (v.life - v.t) * 1.5), n = Math.floor(v.t * 40), x = 16, y = 14, bw = 372, bh = 40 + v.lines.length * 18;
  g.globalAlpha = a; g.fillStyle = 'rgba(22,3,8,.78)'; g.fillRect(x, y, bw, bh); g.fillStyle = 'rgba(255,50,60,.55)'; g.fillRect(x, y, 3, bh);
  g.strokeStyle = 'rgba(255,60,70,.3)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
  const pu = .6 + .4 * Math.sin(time * 5), eg = g.createRadialGradient(x + 22, y + 19, 0, x + 22, y + 19, 14); eg.addColorStop(0, 'rgba(255,80,80,' + pu + ')'); eg.addColorStop(1, 'rgba(255,0,0,0)');
  g.fillStyle = eg; g.fillRect(x + 6, y + 4, 32, 30); g.fillStyle = '#ffe0e0'; g.beginPath(); g.arc(x + 22, y + 19, 3, 0, TAU); g.fill();
  g.fillStyle = '#ff5a64'; g.font = '900 12px Orbitron, sans-serif'; g.fillText('AXIOM', x + 40, y + 24);
  g.fillStyle = 'rgba(255,140,150,.6)'; g.font = '700 10px "Chakra Petch", sans-serif'; g.fillText('· BROADCAST ON ALL CHANNELS', x + 92, y + 24);
  g.font = '600 14px "Chakra Petch", sans-serif'; g.fillStyle = '#ffdcdc'; let left = n;
  v.lines.forEach((l, i) => { if (left <= 0) return; g.fillText(l.slice(0, left), x + 14, y + 46 + i * 18); left -= l.length + 1; });
  if (n < v.txt.length && Math.floor(time * 8) % 2){ g.fillStyle = '#ff5a64'; g.fillRect(x + bw - 16, y + bh - 12, 6, 2); }
  g.restore();
}
const podsLeft = () => pods.filter(o => !o.woke).length;
const awakeTotal = sv => Object.values((sv && sv.freed) || {}).reduce((a, b) => a + b, 0);
function bankOf(i){ const L = LEVELS[i]; if (L.bank) return L.bank; return HUMANS - LEVELS.reduce((a, l, j) => a + (j === i ? 0 : l.bank || 0), 0); }   // the final boss frees everyone left
function makePods(){
  const R = mulberry(LI * 97 + 13), used = new Set();
  pods = (LEVEL.pods || []).map(([x, y]) => {
    let top = 150; for (let yy = y - 140; yy > 150; yy -= 4){ const s = solidAt(x, yy, true); if (s){ top = s.y + s.h; break; } }
    let f; do f = FIRST[Math.floor(R() * FIRST.length)]; while (used.has(f)); used.add(f); const l = LAST[Math.floor(R() * LAST.length)];
    return {x, y, top, first: f, name: (f + ' ' + l).toUpperCase(), id: Math.floor(R() * 900 + 100) + '-' + Math.floor(R() * 9000 + 1000), yrs: 3 + Math.floor(R() * 14), yld: 52 + Math.floor(R() * 45),
      prog: 0, woke: false, wt: 0, ph: R() * TAU, near: false};
  });
}
function updPods(p, dt){
  let best = null;
  for (const o of pods){ o.near = false; if (o.woke){ o.wt += dt; continue; }
    if (!p.dead && Math.abs(p.x - o.x) < 50 && Math.abs(p.y - o.y) < 30 && (!best || Math.abs(p.x - o.x) < Math.abs(p.x - best.x))) best = o; }
  for (const o of pods){ if (o.woke) continue;
    if (o === best){ o.near = true;
      if (keys.has('KeyE')){ const was = o.prog; o.prog = Math.min(1, o.prog + dt / 1.4); if (Math.floor(was * 7) !== Math.floor(o.prog * 7)) osc('sine', 300 + o.prog * 500, 330 + o.prog * 500, .09, .05, panFor(o.x)); if (o.prog >= 1) wakePod(o); continue; } }
    o.prog = Math.max(0, o.prog - dt * .7); }
}
function wakePod(o){
  o.woke = true; o.wt = 0; medCount('woken'); const v = 50; RUN.sal += v; earned.pods += v; pops.push({x: o.x, y: o.y - 150, txt: '+' + v, t: 0});
  toast(o.name + ' IS AWAKE', '#7dffd0', 2.4); sfx.wake(o.x);
  for (let i = 0; i < 26; i++) parts.push({k: 'spark', x: o.x + rnd(-24, 24), y: o.y - rnd(20, 110), vx: rnd(-140, 140), vy: rnd(-260, 40), life: rnd(.4, .9), t: 0, col: i % 2 ? '#8dffc8' : '#e9fff4'});
  ring(o.x, o.y - 70, 10, 90, 'rgba(120,255,190,.9)', .4);
  say(axLine('wake').replace(/\{n\}/g, o.first), 1.2);
  checkClear();
}
// a sleeper: s 0 = curled up asleep, 1 = standing. Returns the joints.
function drawPerson(c, x, y, s, a, sk){
  const A = {hd: [9, -84], nk: [3, -76], hp: [-6, -56], kn: [12, -62], ft: [2, -45], el: [12, -69], hn: [15, -77]}, B = {hd: [0, -103], nk: [0, -93], hp: [0, -62], kn: [2, -40], ft: [0, -20], el: [6, -77], hn: [5, -62]};
  const J = {}; for (const k in A) J[k] = [x + lerp(A[k][0], B[k][0], s), y + lerp(A[k][1], B[k][1], s)];
  c.save(); c.globalAlpha *= a; c.strokeStyle = sk; c.fillStyle = sk; c.lineCap = 'round'; c.lineJoin = 'round';
  const ln = (w, ...ps) => { c.lineWidth = w; c.beginPath(); ps.forEach((k, i) => i ? c.lineTo(J[k][0], J[k][1]) : c.moveTo(J[k][0], J[k][1])); c.stroke(); };
  ln(11, 'nk', 'hp'); ln(7, 'hp', 'kn', 'ft'); ln(5, 'nk', 'el', 'hn');
  c.beginPath(); c.arc(J.hd[0], J.hd[1], 7.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(J.hd[0] - 2, J.hd[1] + 1, 7.5, Math.PI * .5, Math.PI * 1.5); c.fill();   // shaded side
  c.restore(); return J;
}
// the tube itself (used live for the pods you wake, and baked small into the back walls)
function drawTube(c, x, y, o){
  const gel = o.gel, lift = o.lift || 0;
  c.fillStyle = '#061411'; c.fillRect(x - 26, y - 118, 52, 100);
  if (o.person){ const J = drawPerson(c, x - 2, y + o.py, o.stand, o.pa, '#dcc7b3');
    if (o.cable){ c.strokeStyle = '#10181c'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(J.nk[0] - 3, J.nk[1]); c.quadraticCurveTo(x - 16, y - 100, x - 6, y - 118); c.stroke();
      c.lineWidth = 1.2; c.beginPath(); c.moveTo(J.hp[0] - 4, J.hp[1]); c.quadraticCurveTo(x - 20, y - 80, x + 8, y - 118); c.stroke(); } }
  if (gel > 0){ const gt = y - 18 - 100 * gel, gr = c.createLinearGradient(0, gt, 0, y - 18); gr.addColorStop(0, 'rgba(110,255,185,.42)'); gr.addColorStop(1, 'rgba(20,130,95,.68)');
    c.fillStyle = gr; c.fillRect(x - 25, gt, 50, y - 18 - gt); c.fillStyle = 'rgba(210,255,235,.55)'; c.fillRect(x - 25, gt, 50, 1.5);
    if (o.bub != null) for (let i = 0; i < 7; i++){ const by = y - 20 - ((o.bub * (14 + i * 3) + i * 37) % (100 * gel)), bx = x - 20 + ((i * 29) % 40) + Math.sin(o.bub * 2 + i) * 2; c.fillStyle = 'rgba(220,255,240,.5)'; c.beginPath(); c.arc(bx, by, 1 + (i % 3) * .6, 0, TAU); c.fill(); } }
  // glass (slides up into the cap when opened)
  const gh = 100 * (1 - lift);
  if (gh > 1){ c.fillStyle = 'rgba(190,255,235,.07)'; c.fillRect(x - 26, y - 118, 52, gh); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x - 19, y - 116, 4, gh - 4); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + 14, y - 116, 2, gh - 4);
    c.strokeStyle = 'rgba(160,220,210,.35)'; c.lineWidth = 1.5; c.strokeRect(x - 26, y - 118, 52, gh); }
  // frame: ribs, top cap with the spine cable socket, base with a status light
  c.fillStyle = '#1b252c'; c.fillRect(x - 30, y - 118, 4, 100); c.fillRect(x + 26, y - 118, 4, 100);
  const cg = c.createLinearGradient(0, y - 136, 0, y - 116); cg.addColorStop(0, '#5f6f7b'); cg.addColorStop(1, '#222c34'); c.fillStyle = cg;
  c.beginPath(); c.moveTo(x - 33, y - 116); c.lineTo(x - 26, y - 134); c.lineTo(x + 26, y - 134); c.lineTo(x + 33, y - 116); c.closePath(); c.fill();
  const bg = c.createLinearGradient(0, y - 20, 0, y); bg.addColorStop(0, '#56646f'); bg.addColorStop(1, '#1b232a'); c.fillStyle = bg; c.fillRect(x - 33, y - 20, 66, 20);
  c.fillStyle = '#0b1014'; c.fillRect(x - 20, y - 13, 40, 7); c.fillStyle = o.lamp; c.fillRect(x + 22, y - 13, 5, 5);
}
function drawPods(cx){
  for (const o of pods){ if (o.x < cx - 140 || o.x > cx + W + 140) continue;
    const x = o.x, y = o.y, t = time + o.ph, wt = o.woke ? o.wt : 0;
    // spine cable up to the ceiling or the catwalk above (snapped and swinging once the sleeper is out)
    g.strokeStyle = '#0a0f13'; g.lineWidth = 9; g.beginPath();
    if (!o.woke || wt < .9){ g.moveTo(x, y - 132); g.bezierCurveTo(x + 14, lerp(y - 132, o.top, .35), x - 14, lerp(y - 132, o.top, .7), x, o.top); }
    else { const sw = Math.sin(t * 2.2) * 10 * Math.max(.25, 1 - (wt - .9) / 4); g.moveTo(x, o.top); g.quadraticCurveTo(x + sw, o.top + 50, x + sw * 1.6, o.top + 80); }
    g.stroke(); g.strokeStyle = '#2c3b42'; g.lineWidth = 3; g.stroke();
    const gone = o.woke ? clamp((wt - 1.9) / 1.1, 0, 1) : 0;
    drawTube(g, x, y, {gel: o.woke ? Math.max(0, 1 - wt / .7) : 1 - o.prog * .3, lift: o.woke ? clamp((wt - .5) / .6, 0, 1) : 0, bub: t,
      person: gone < 1, stand: o.woke ? clamp((wt - .9) / .9, 0, 1) : 0, py: o.woke ? -gone * 90 : Math.sin(t * 1.3) * 2.5, pa: 1 - gone, cable: !o.woke || wt < .9,
      lamp: o.woke ? '#3dff9a' : Math.floor(t * 2) % 2 ? '#ff3a3a' : '#5a1a1a'});
    if (o.woke && wt > .9 && wt < 1.3){ g.fillStyle = 'rgba(255,240,200,' + (1.3 - wt) * 2 + ')'; g.beginPath(); g.arc(x - 3, y - 96, 6, 0, TAU); g.fill(); }   // sparks where the cable tears out
  }
}
// light-giving parts: the gel glow, the Waking's extraction beam, the "hold E" panel
function drawPodFx(){
  for (const o of pods){ if (o.x < cam.x - 140 || o.x > cam.x + W + 140) continue; const x = o.x, y = o.y;
    if (!o.woke){ const gr = g.createRadialGradient(x, y - 68, 0, x, y - 68, 60); gr.addColorStop(0, 'rgba(90,255,170,' + (.14 + o.prog * .25) + ')'); gr.addColorStop(1, 'rgba(90,255,170,0)'); g.fillStyle = gr; g.fillRect(x - 60, y - 128, 120, 120); }
    else if (o.wt > 1.5 && o.wt < 3.4){ const k = Math.min(1, (o.wt - 1.5) * 3, (3.4 - o.wt) * 3), bt = o.top;
      const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, 'rgba(90,255,200,0)'); gr.addColorStop(.5, 'rgba(150,255,220,' + .45 * k + ')'); gr.addColorStop(1, 'rgba(90,255,200,0)');
      g.fillStyle = gr; g.fillRect(x - 30, bt, 60, y - 18 - bt);
      for (let i = 0; i < 10; i++){ const yy = y - 20 - ((o.wt * 160 + i * 47) % (y - 20 - bt)); g.fillStyle = 'rgba(200,255,235,' + .7 * k + ')'; g.fillRect(x - 14 + (i * 13) % 28, yy, 2, 6); } }
  }
}
function drawPodPanel(){
  const o = pods.find(q => q.near); if (!o || P.dead) return;
  const x = o.x - cam.x, y = o.y - cam.y - 150, w = 230;
  g.fillStyle = 'rgba(3,14,12,.82)'; g.fillRect(x - w / 2, y - 62, w, 66); g.strokeStyle = 'rgba(110,255,190,.45)'; g.lineWidth = 1; g.strokeRect(x - w / 2 + .5, y - 61.5, w - 1, 65);
  g.textAlign = 'center'; g.font = '700 10px "Chakra Petch", sans-serif'; g.fillStyle = '#6fbfa0'; g.fillText('SUBJECT ' + o.id + ' · ASLEEP ' + o.yrs + ' YEARS · YIELD ' + o.yld + '%', x, y - 47);
  g.font = '900 14px Orbitron, sans-serif'; g.fillStyle = '#dfffee'; g.fillText(o.name, x, y - 29);
  g.font = '700 12px "Chakra Petch", sans-serif'; g.fillStyle = '#7dffd0'; g.fillText(o.prog > 0 ? 'WAKING…' : 'HOLD [E] TO WAKE', x, y - 12);
  g.fillStyle = 'rgba(120,255,200,.15)'; g.fillRect(x - w / 2 + 12, y - 6, w - 24, 4); g.fillStyle = '#7dffd0'; g.fillRect(x - w / 2 + 12, y - 6, (w - 24) * o.prog, 4); g.textAlign = 'left';
}
// little arrows at the screen edge pointing at sleepers you haven't woken yet
function drawPodArrows(){
  for (const o of pods){ if (o.woke) continue; const sx = o.x - cam.x; if (sx > -10 && sx < W + 10) continue;
    const r = sx > W, x = r ? W - 18 : 18, y = clamp(o.y - 70 - cam.y, 90, H - 110), a = .55 + .35 * Math.sin(time * 4);
    g.fillStyle = 'rgba(125,255,208,' + a + ')'; g.beginPath(); g.moveTo(x + (r ? 8 : -8), y); g.lineTo(x + (r ? -4 : 4), y - 9); g.lineTo(x + (r ? -4 : 4), y + 9); g.closePath(); g.fill();
    g.font = '700 9px "Chakra Petch", sans-serif'; g.textAlign = r ? 'right' : 'left'; g.fillText('SLEEPER', x + (r ? -8 : 8), y + 22); g.textAlign = 'left'; }
}
function humBar(n){ const pc = Math.max(.6, n / HUMANS * 100); return '<div class="chb-hum"><span>HUMANITY AWAKE</span><b>' + Math.round(n).toLocaleString() + '</b><i><em style="width:' + pc.toFixed(2) + '%"></em></i><small>of 8,000,000,000</small></div>'; }

/* ------------------------------------------------------------------ sector themes + textures ------------------------------------------------------------------ */
// Stage 5 (owner asked, Dec 2026): every sector looks like its own place in the Hive, and everything is textured (grime, rust drips, scratches,
// worn edges, shadow near floor and ceiling) so it looks more real. A theme = wall colour, light colours, grime colour + a decoration painter.
let TH = null, GLOWS = [], GRIMEP = null, GRAINP = null, GRIMECV = null;
const THEMES = {
  intake:  {wall: [22, 36, 48], amb: '#7a8598', lamp: '255,236,200', grime: '62,52,40', rust: '130,80,45', deco: decoRacks},
  graft:   {wall: [36, 48, 52], tiles: [150, 172, 166], amb: '#7f8c90', lamp: '225,255,240', grime: '40,62,52', rust: '70,100,80', deco: decoArms},
  lifts:   {wall: [30, 31, 34], amb: '#857c74', lamp: '255,205,150', grime: '70,52,32', rust: '150,85,35', deco: decoShafts},
  hivewall:{wall: [16, 30, 30], amb: '#6d8884', lamp: '190,255,220', grime: '30,60,50', rust: '60,100,80', deco: decoHiveWall},
  dream:   {wall: [17, 20, 40], amb: '#727ca2', lamp: '210,215,255', grime: '40,40,70', rust: '80,70,110', deco: decoDream},
  gallery: {wall: [24, 32, 38], amb: '#7a8598', lamp: '235,240,255', grime: '50,52,55', rust: '110,90,70', winGap: 640, far: 'hive', deco: decoGallery},
  tunnels: {wall: [20, 32, 24], amb: '#6f8a72', lamp: '205,255,170', grime: '50,70,30', rust: '90,130,40', deco: decoSlime, post: postSlime},
  hangar:  {wall: [28, 30, 36], amb: '#7d8494', lamp: '240,240,255', grime: '55,55,60', rust: '120,90,60', winGap: 520, far: 'hive', deco: decoHangar},
  render:  {wall: [40, 24, 18], amb: '#94786a', lamp: '255,170,100', grime: '80,45,25', rust: '160,75,30', deco: decoFurnace},
  clinic:  {wall: [42, 50, 52], tiles: [178, 192, 190], amb: '#828e96', lamp: '235,250,255', grime: '60,60,50', rust: '120,60,50', deco: decoJars},
  uplink:  {wall: [24, 14, 34], amb: '#7d7098', lamp: '235,180,255', grime: '50,30,70', rust: '110,60,140', deco: decoUplink},
  flesh:   {wall: [36, 14, 20], amb: '#96707a', lamp: '255,160,160', grime: '80,20,30', rust: '130,30,50', deco: decoFlesh},
};
const THEME_OF = ['intake', 'graft', 'lifts', 'hivewall', 'dream', 'gallery', 'tunnels', 'hangar', 'render', 'clinic', 'uplink', 'flesh'];
LEVELS.forEach((l, i) => { l.theme = THEME_OF[i]; });
const rgb = (a, d) => 'rgb(' + a.map(v => Math.round(clamp(v + (d || 0), 0, 255))).join(',') + ')';
// a 256x256 tiling grime texture (white = no change), used with 'multiply'
function makeGrime(seed, col){
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 256; const c = cv2.getContext('2d'), R = mulberry(seed);
  c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++){ const x = R() * 256, y = R() * 256, r = 8 + R() * 46, a = .08 + R() * .2;
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]){ const gr = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = gr; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
  for (let i = 0; i < 90; i++){ const x = R() * 256, y = R() * 256, l = 4 + R() * 22, an = R() * TAU; c.strokeStyle = R() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.5)'; c.lineWidth = .6;   // scratches
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke(); }
  const id = c.getImageData(0, 0, 256, 256), d = id.data; for (let i = 0; i < d.length; i += 4){ const n = 1 - R() * .14; d[i] *= n; d[i + 1] *= n; d[i + 2] *= n; } c.putImageData(id, 0, 0);
  return cv2;
}
// metal grain: mid grey with brushed streaks, light and dark speckles, used with 'overlay' so it adds light AND shade
function makeGrain(seed){
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128; const c = cv2.getContext('2d'), R = mulberry(seed), id = c.createImageData(128, 128), d = id.data;
  const row = []; for (let y = 0; y < 128; y++) row.push((R() - .5) * 22);
  for (let i = 0; i < d.length; i += 4){ const y = (i >> 2) >> 7, v = 128 + row[y] + (R() - .5) * 46 + (R() < .015 ? 60 : 0); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  c.putImageData(id, 0, 0); return cv2;
}
function grimeOver(c, x, y, w, h, a){ c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = GRIMEP; c.fillRect(x, y, w, h);
  if (GRAINP){ c.globalCompositeOperation = 'overlay'; c.globalAlpha = .55; c.fillStyle = GRAINP; c.fillRect(x, y, w, h); } c.restore(); }
// rust drips running down from a point
function drip(c, x, y, len, w, col, a){ const gr = c.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = gr;
  c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * .2, y + len); c.lineTo(x - w * .2, y + len); c.closePath(); c.fill(); }
// the wall after the panels are drawn: grime, drips, shadow near the floor and ceiling
function weatherWall(c, R){
  grimeOver(c, 0, 0, LEVEL.w, LEVEL.h, .85);
  for (let x = 40; x < LEVEL.w; x += 160) for (let y = 150; y < 1000; y += 120){ if (R() < .45) drip(c, x + 11 + R() * 140, y + 112, 20 + R() * 80, 2 + R() * 4, TH.rust, .18 + R() * .22); }
  const fl = c.createLinearGradient(0, 860, 0, 1000); fl.addColorStop(0, 'rgba(0,0,0,0)'); fl.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = fl; c.fillRect(0, 860, LEVEL.w, 140);
  const cl = c.createLinearGradient(0, 150, 0, 270); cl.addColorStop(0, 'rgba(0,0,0,.55)'); cl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = cl; c.fillRect(0, 150, LEVEL.w, 120);
}
// texture on floors, catwalks and crates
function texSolid(c, s){
  if (s.k === 'w') return grimeOver(c, s.x, s.y, s.w, s.h, .6);
  const R = mulberry((s.x * 7 + s.y * 13) | 0);
  if (s.k === 'm'){ const fg = c.createLinearGradient(0, s.y + 28, 0, s.y + s.h); fg.addColorStop(0, 'rgba(0,0,0,.35)'); fg.addColorStop(.2, 'rgba(0,0,0,0)'); c.fillStyle = fg; c.fillRect(s.x, s.y + 28, s.w, Math.min(60, s.h - 28));
    c.save(); c.beginPath(); c.rect(s.x, s.y + 2, s.w, 26); c.clip(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1.2;   // diamond tread plate
    for (let x = s.x - 10; x < s.x + s.w + 10; x += 9) for (let y = s.y + 5, r = 0; y < s.y + 28; y += 7, r++){ const ox = r % 2 ? 4.5 : 0; c.beginPath(); c.moveTo(x + ox, y); c.lineTo(x + ox + 4, y - 2); c.stroke(); } c.restore();
    for (let i = 0; i < s.w / 60; i++){ const x = s.x + R() * s.w; c.fillStyle = 'rgba(255,255,255,' + (.08 + R() * .12) + ')'; c.fillRect(x, s.y + 1, 6 + R() * 26, 1); }   // worn edge
    for (let i = 0; i < s.w / 140; i++) drip(c, s.x + R() * s.w, s.y + 28, 10 + R() * 30, 3 + R() * 4, TH.rust, .3);
    grimeOver(c, s.x, s.y, s.w, s.h, .75); return; }
  if (s.k === 'p'){ for (let i = 0; i < s.w / 50; i++){ const x = s.x + R() * s.w; c.fillStyle = 'rgba(' + TH.rust + ',' + (.25 + R() * .3) + ')'; c.beginPath(); c.ellipse(x, s.y + s.h / 2, 3 + R() * 8, 2 + R() * 3, 0, 0, TAU); c.fill(); }
    grimeOver(c, s.x, s.y, s.w, s.h, .55); return; }
  if (s.k === 'c'){ c.save(); c.translate(s.x + s.w / 2, s.y + s.h * .62); c.font = 'bold ' + Math.max(9, s.w * .14) + 'px "Chakra Petch", monospace'; c.textAlign = 'center'; c.fillStyle = 'rgba(214,162,26,.55)';
      c.fillText(s.w > 90 ? 'HIVE-07 · BIO' : 'BIO', 0, 0); c.restore();
    for (let i = 0; i < 6; i++){ const x = s.x + 4 + R() * (s.w - 8), y = s.y + 4 + R() * (s.h - 8); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 14 - 7, y + R() * 6); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(s.x + 3, s.y + 3, 2, s.h - 6); c.fillRect(s.x + 3, s.y + 3, s.w - 6, 1.5);   // edge wear
    drip(c, s.x + s.w * (.2 + R() * .6), s.y + 18, s.h * .5, 4, TH.rust, .35); grimeOver(c, s.x, s.y, s.w, s.h, .7); }
}
// metal beam helper
function beam(c, x, y, w, h, light){ const gr = w > h ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, light || '#4a5866'); gr.addColorStop(.5, '#26313b'); gr.addColorStop(1, '#10161c'); c.fillStyle = gr; c.fillRect(x, y, w, h); }
function stencil(c, x, y, txt, size, col){ c.save(); c.font = 'bold ' + size + 'px "Chakra Petch", monospace'; c.fillStyle = col || 'rgba(214,162,26,.4)'; c.fillText(txt, x, y); c.restore(); }
// a dark recess in the wall for a theme's big feature: covers the ordinary wall decor behind it
function alcove(c, x, y, w, h){ const out = o => !(o.x > x - 10 && o.x < x + w + 10 && o.y > y - 10 && o.y < y + h + 10); FANS = FANS.filter(out); SCREENS = SCREENS.filter(out); WALLPODS = WALLPODS.filter(out);
  c.fillStyle = '#05080a'; c.fillRect(x - 6, y - 6, w + 12, h + 12); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgb(TH.wall, -16)); gr.addColorStop(1, rgb(TH.wall, -4)); c.fillStyle = gr; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x, y, w, 10); c.fillRect(x, y, 6, h); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 6, y + h + 5, w + 12, 1.5); grimeOver(c, x, y, w, h, .7); }
const freeX = (x, w) => !WINS.some(v => x + w > v.x - 30 && x < v.x + v.w + 30);
// ---- decoration painters, one per theme ----
function decoRacks(c, R){   // intake: racks of new sleepers on shelves, a conveyor rail
  beam(c, 0, 226, LEVEL.w, 10);
  for (let x = 140; x < LEVEL.w; x += 230){ c.strokeStyle = '#0a0f13'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 236); c.lineTo(x, 268); c.stroke(); c.save(); c.translate(x, 334); c.scale(.48, .48); drawTube(c, 0, 0, {gel: .9, person: R() < .85, stand: 0, py: 0, pa: .9, cable: true, lamp: '#7a1a1a'}); c.restore(); GLOWS.push({x, y: 300, r: 60, col: '90,255,170', a: .22}); }
  for (let x = 300; x < LEVEL.w - 300; x += 900){ alcove(c, x - 40, 340, 330, 270); beam(c, x - 14, 370, 10, 230); beam(c, x + 254, 370, 10, 230); beam(c, x - 14, 452, 278, 8); beam(c, x - 14, 590, 278, 10);
    for (let i = 0; i < 4; i++) for (const sy of [452, 590]){ c.save(); c.translate(x + 30 + i * 64, sy); c.scale(.52, .52); drawTube(c, 0, 0, {gel: 1, person: true, stand: 0, py: 0, pa: .9, cable: true, lamp: '#7a1a1a'}); c.restore(); }
    GLOWS.push({x: x + 120, y: 500, r: 200, col: '90,255,170', a: .3}); stencil(c, x, 365, 'INTAKE RACK ' + (1 + Math.floor(x / 900)), 11); }
}
function decoArms(c, R){   // graft line: surgical robot arms hanging from the ceiling
  for (let x = 260; x < LEVEL.w - 100; x += 520){ const a = [x, 150], b = [x + 40 - R() * 80, 290], d = [b[0] + 50 - R() * 100, 400], e = [d[0] + (R() < .5 ? -18 : 18), 440];
    c.lineCap = 'round'; for (const [w, col] of [[16, '#0a0f13'], [11, '#4c5b66'], [4, 'rgba(255,255,255,.15)']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.stroke(); }
    c.strokeStyle = '#0a0f13'; c.lineWidth = 3; c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.stroke(); c.strokeStyle = '#c9d4da'; c.lineWidth = 1; c.stroke();   // needle
    for (const p of [b, d]){ c.fillStyle = '#0a0f13'; c.beginPath(); c.arc(p[0], p[1], 10, 0, TAU); c.fill(); c.fillStyle = '#56687a'; c.beginPath(); c.arc(p[0], p[1], 7, 0, TAU); c.fill(); c.fillStyle = '#3dff9a'; c.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); GLOWS.push({x: p[0], y: p[1], r: 30, col: '60,255,150', a: .35}); }
    c.fillStyle = 'rgba(140,20,20,.7)'; c.beginPath(); c.arc(e[0], e[1] + 3, 2, 0, TAU); c.fill();
    beam(c, x - 30, 150, 60, 14); }
  for (let x = 600; x < LEVEL.w; x += 1400) stencil(c, x, 620, 'GRAFT LINE 2 · SPINAL PORTS', 13, 'rgba(60,255,150,.35)');
}
function decoShafts(c, R){   // pod lifts: tall lift shafts with cages full of pods
  for (let x = 420; x < LEVEL.w - 200; x += 760){ if (!freeX(x - 10, 200)) continue; beam(c, x, 150, 12, 850); beam(c, x + 180, 150, 12, 850);
    for (let y = 190; y < 1000; y += 70){ c.strokeStyle = 'rgba(10,15,19,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 12, y); c.lineTo(x + 180, y + 60); c.moveTo(x + 180, y); c.lineTo(x + 12, y + 60); c.stroke(); }
    alcove(c, x + 12, 150, 168, 810); const cy = 340 + R() * 200; c.fillStyle = 'rgba(8,10,12,.9)'; c.fillRect(x + 14, cy, 164, 150); beam(c, x + 12, cy - 8, 168, 10); beam(c, x + 12, cy + 150, 168, 12);
    for (let i = 0; i < 3; i++){ c.save(); c.translate(x + 45 + i * 50, cy + 146); c.scale(.55, .55); drawTube(c, 0, 0, {gel: 1, person: true, stand: 0, py: 0, pa: .9, cable: false, lamp: '#7a1a1a'}); c.restore(); }
    for (let i = 0; i < 9; i++){ c.fillStyle = i % 2 ? '#d6a21a' : '#111'; c.beginPath(); c.moveTo(x + 14 + i * 18, cy + 162); c.lineTo(x + 26 + i * 18, cy + 162); c.lineTo(x + 20 + i * 18, cy + 152); c.closePath(); c.fill(); }
    GLOWS.push({x: x + 96, y: cy - 14, r: 60, col: '255,150,40', a: .5, flick: true}); GLOWS.push({x: x + 96, y: cy + 80, r: 120, col: '90,255,170', a: .25});
    c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(x + 96, cy - 14, 5, 0, TAU); c.fill(); }
}
function decoHiveWall(c, R){   // the Warden's arena: a whole wall of sleepers
  for (let y = 300; y <= 560; y += 130) for (let x = 90; x < LEVEL.w - 60; x += 62){ c.save(); c.translate(x, y); c.scale(.42, .42); drawTube(c, 0, 0, {gel: 1, person: R() < .95, stand: 0, py: 0, pa: .85, cable: true, lamp: R() < .5 ? '#7a1a1a' : '#3a0d0d'}); c.restore(); }
  for (let x = 150; x < LEVEL.w; x += 260) GLOWS.push({x, y: 420, r: 220, col: '90,255,170', a: .28});
  stencil(c, 120, 618, 'HIVE ONE · 412,000,000 SLEEPERS · YIELD NOMINAL', 14, 'rgba(255,90,90,.5)');
}
function edenPic(c, x, y, w, h, R){   // the fake happy life AXIOM shows the sleepers
  const sk = c.createLinearGradient(0, y, 0, y + h); sk.addColorStop(0, '#7fc8ff'); sk.addColorStop(.6, '#ffd9b0'); sk.addColorStop(1, '#ffeacc'); c.fillStyle = sk; c.fillRect(x, y, w, h);
  c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(x + w * .75, y + h * .35, h * .14, 0, TAU); c.fill();
  c.fillStyle = '#7cc46a'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + w * .3, y + h * .5, x + w * .6, y + h * .75); c.quadraticCurveTo(x + w * .8, y + h * .6, x + w, y + h * .7); c.lineTo(x + w, y + h); c.fill();
  c.fillStyle = '#5ea24e'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + w * .5, y + h * .72, x + w, y + h * .9); c.lineTo(x + w, y + h); c.fill();
  const hx = x + w * .22, hy = y + h * .64; c.fillStyle = '#f3efe4'; c.fillRect(hx, hy, w * .14, h * .14); c.fillStyle = '#c4503a'; c.beginPath(); c.moveTo(hx - 3, hy); c.lineTo(hx + w * .07, hy - h * .1); c.lineTo(hx + w * .14 + 3, hy); c.fill();
  c.strokeStyle = '#2b2b2b'; c.lineWidth = 2; c.lineCap = 'round'; for (const [px, s] of [[.5, 1], [.56, .7]]){ const bx = x + w * px, by = y + h * .82; c.beginPath(); c.arc(bx, by - 18 * s, 3.5 * s, 0, TAU); c.moveTo(bx, by - 14 * s); c.lineTo(bx, by - 6 * s); c.lineTo(bx - 3 * s, by); c.moveTo(bx, by - 6 * s); c.lineTo(bx + 3 * s, by); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = y; yy < y + h; yy += 3) c.fillRect(x, yy, w, 1);
}
function decoDream(c, R){   // dream security: screens showing EDEN, red scanner bars
  for (let x = 240; x < LEVEL.w - 260; x += 640){ const y = 300 + R() * 60, w = 210, h = 124; alcove(c, x - 30, y - 30, w + 60, h + 70); c.fillStyle = '#05070a'; c.fillRect(x - 8, y - 8, w + 16, h + 34); edenPic(c, x, y, w, h, R);
    c.fillStyle = 'rgba(160,20,30,.85)'; c.fillRect(x, y + h + 4, w, 16); c.font = 'bold 10px monospace'; c.fillStyle = '#ffd0d0'; c.fillText('EDEN FEED · SUBJECT ' + Math.floor(R() * 90 + 10) + '-' + Math.floor(R() * 900 + 100) + ' · CONTENT', x + 6, y + h + 15);
    GLOWS.push({x: x + w / 2, y: y + h / 2, r: 170, col: '220,220,255', a: .35}); }
  for (let x = 560; x < LEVEL.w; x += 980){ c.fillStyle = '#0a0f13'; c.fillRect(x - 6, 470, 12, 30); GLOWS.push({x, y: 486, r: 80, col: '255,40,40', a: .5, flick: true}); c.fillStyle = '#ff3a3a'; c.fillRect(x - 2, 478, 4, 14); }
}
function decoGallery(c, R){   // harvest gallery: big viewing windows onto the pod towers, railings
  for (const v of WINS){ stencil(c, v.x, v.y - 22, 'VIEWING DECK · HIVE 3 · DO NOT TAP GLASS', 11, 'rgba(255,255,255,.3)'); GLOWS.push({x: v.x + v.w / 2, y: v.y + v.h / 2, r: 240, col: '90,255,170', a: .3}); }
  for (let x = 80; x < LEVEL.w; x += 110) beam(c, x, 920, 4, 80); beam(c, 0, 918, LEVEL.w, 5, '#7a8a98');
}
function decoSlime(c, R){   // nutrient tunnels: big pipes leaking green slime
  beam(c, 0, 240, LEVEL.w, 44, '#5a6a5a'); beam(c, 0, 296, LEVEL.w, 18, '#4a5a4a');
  for (let x = 200; x < LEVEL.w; x += 480){ if (!freeX(x, 40)) continue; beam(c, x, 284, 34, 716, '#5a6a5a'); c.fillStyle = '#1a2218'; c.fillRect(x - 4, 520, 42, 12); c.fillRect(x - 4, 760, 42, 12); }
  for (let x = 60; x < LEVEL.w; x += 90 + R() * 120){ const y = 284, l = 30 + R() * 120; const gr = c.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(120,255,80,.75)'); gr.addColorStop(1, 'rgba(120,255,80,0)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.lineTo(x + 1.5, y + l); c.lineTo(x - 1.5, y + l); c.closePath(); c.fill(); c.fillStyle = 'rgba(160,255,110,.8)'; c.beginPath(); c.arc(x, y + l * .85, 2.4, 0, TAU); c.fill(); GLOWS.push({x, y: y + 30, r: 60, col: '120,255,80', a: .22}); }
  stencil(c, 400, 340, 'NUTRIENT MAIN B · RECYCLED PROTEIN', 13, 'rgba(160,255,110,.35)');
}
function postSlime(c, R){ for (let i = 0; i < LEVEL.w / 260; i++){ const x = 120 + R() * (LEVEL.w - 240); let fy = 1000; for (const s of SOL) if (s.k === 'm' && x > s.x && x < s.x + s.w && s.y < fy && s.y > 800) fy = s.y;
    const w = 30 + R() * 60, gr = c.createRadialGradient(x, fy, 0, x, fy, w); gr.addColorStop(0, 'rgba(140,255,90,.7)'); gr.addColorStop(1, 'rgba(60,160,40,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, fy + 1, w, 4, 0, 0, TAU); c.fill(); GLOWS.push({x, y: fy, r: w * 1.4, col: '120,255,80', a: .3}); } }
function decoHangar(c, R){   // the Seraph's hangar: cross-braced girders, hazard stripes
  for (let x = 100; x < LEVEL.w; x += 400){ if (!freeX(x, 30)) continue; beam(c, x, 150, 18, 850); for (let y = 160; y < 980; y += 120){ c.strokeStyle = 'rgba(20,26,32,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 18, y); c.lineTo(x + 200, y + 120); c.moveTo(x + 200, y); c.lineTo(x + 18, y + 120); c.stroke(); } }
  for (let x = 0; x < LEVEL.w; x += 30){ c.fillStyle = (x / 30) % 2 ? '#d6a21a' : '#151515'; c.beginPath(); c.moveTo(x, 600); c.lineTo(x + 30, 600); c.lineTo(x + 50, 616); c.lineTo(x + 20, 616); c.closePath(); c.fill(); }
  stencil(c, 140, 590, 'HANGAR 3 · SERAPH CLASS · CREW: 40 MINDS', 18, 'rgba(255,255,255,.28)');
}
function decoFurnace(c, R){   // rendering plant: furnace mouths, chains with hooks and sacks
  beam(c, 0, 186, LEVEL.w, 12);
  for (let x = 330; x < LEVEL.w - 200; x += 700){ const y = 380; alcove(c, x - 110, y - 50, 220, 230); c.fillStyle = '#0a0606'; c.beginPath(); c.moveTo(x - 80, y + 150); c.lineTo(x - 80, y + 40); c.quadraticCurveTo(x, y - 30, x + 80, y + 40); c.lineTo(x + 80, y + 150); c.closePath(); c.fill();
    const gr = c.createRadialGradient(x, y + 110, 5, x, y + 100, 90); gr.addColorStop(0, '#fff1b0'); gr.addColorStop(.3, '#ffae3a'); gr.addColorStop(.7, '#c23a10'); gr.addColorStop(1, '#3a0a04'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x - 66, y + 146); c.lineTo(x - 66, y + 46); c.quadraticCurveTo(x, y - 12, x + 66, y + 46); c.lineTo(x + 66, y + 146); c.closePath(); c.fill();
    c.fillStyle = '#140a08'; for (let i = -3; i <= 3; i++) c.fillRect(x + i * 18 - 3, y + 20, 6, 130); beam(c, x - 90, y + 150, 180, 16);
    GLOWS.push({x, y: y + 100, r: 330, col: '255,120,40', a: .65, flick: true}); stencil(c, x - 60, y - 30, 'LOW YIELD INTAKE', 12, 'rgba(255,170,90,.45)'); }
  for (let x = 120; x < LEVEL.w; x += 150 + R() * 140){ if (!freeX(x, 10)) continue; const l = 80 + R() * 200; c.strokeStyle = '#141414'; c.lineWidth = 3; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(x, 198); c.lineTo(x, 198 + l); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#3a3a3a'; c.lineWidth = 3; c.beginPath(); c.arc(x + 5, 198 + l + 6, 6, Math.PI, Math.PI * .2, true); c.stroke();
    if (R() < .55){ const sy = 198 + l + 10; const gr = c.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, '#1a1614'); gr.addColorStop(.5, '#3a322c'); gr.addColorStop(1, '#151210'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(x, sy); c.quadraticCurveTo(x + 18, sy + 20, x + 12, sy + 64); c.quadraticCurveTo(x, sy + 74, x - 12, sy + 64); c.quadraticCurveTo(x - 18, sy + 20, x, sy); c.fill();
      c.strokeStyle = '#0a0808'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 13, sy + 30); c.lineTo(x + 13, sy + 30); c.moveTo(x - 12, sy + 48); c.lineTo(x + 12, sy + 48); c.stroke(); } }
}
function decoJars(c, R){   // graft clinic: shelves of specimen jars (brains, eyes, hands), surgical lamps
  for (let x = 240; x < LEVEL.w - 200; x += 620){ alcove(c, x - 40, 300, 340, 250); beam(c, x - 20, 520, 300, 10); beam(c, x - 20, 400, 300, 10);
    for (const sy of [400, 520]) for (let i = 0; i < 5; i++){ const jx = x + i * 56, jy = sy; c.fillStyle = 'rgba(160,255,200,.28)'; c.fillRect(jx - 18, jy - 76, 36, 74); c.fillStyle = '#3a4650'; c.fillRect(jx - 20, jy - 82, 40, 8);
      const k = Math.floor(R() * 3), oy = jy - 40; if (k === 0){ c.fillStyle = '#e8a0a8'; c.beginPath(); c.ellipse(jx, oy, 13, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#b05a68'; c.lineWidth = 1; for (let q = 0; q < 4; q++){ c.beginPath(); c.arc(jx - 6 + q * 4, oy - 2 + (q % 2) * 4, 4, 0, Math.PI); c.stroke(); } }
      else if (k === 1){ c.fillStyle = '#f2efe6'; c.beginPath(); c.arc(jx, oy, 10, 0, TAU); c.fill(); c.fillStyle = '#3a8acb'; c.beginPath(); c.arc(jx + 3, oy, 4.5, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(jx + 3.5, oy, 2, 0, TAU); c.fill(); c.strokeStyle = '#c44'; c.lineWidth = .7; c.beginPath(); c.moveTo(jx - 10, oy + 2); c.lineTo(jx - 15, oy + 10); c.stroke(); }
      else { c.fillStyle = '#e4c7b4'; c.beginPath(); c.roundRect(jx - 8, oy - 4, 16, 14, 4); c.fill(); for (let f = 0; f < 4; f++) c.fillRect(jx - 7 + f * 4, oy - 16 + Math.abs(f - 1.5) * 2, 3, 13); }
      c.fillStyle = 'rgba(200,255,220,.25)'; c.fillRect(jx - 14, jy - 74, 3, 70); }
    GLOWS.push({x: x + 110, y: 440, r: 220, col: '160,255,200', a: .3}); stencil(c, x, 548, 'SPARE PARTS · DO NOT WAKE', 11, 'rgba(255,120,120,.45)'); }
  for (let x = 560; x < LEVEL.w; x += 1240){ for (const dx of [-26, 0, 26]){ c.fillStyle = '#0a0f13'; c.beginPath(); c.arc(x + dx, 240, 15, 0, TAU); c.fill(); c.fillStyle = '#eef8ff'; c.beginPath(); c.arc(x + dx, 240, 11, 0, TAU); c.fill(); } beam(c, x - 3, 150, 6, 80); GLOWS.push({x, y: 250, r: 220, col: '235,250,255', a: .55}); }
}
function decoUplink(c, R){   // EDEN uplink: thick data cables and glitching dream screens
  for (let i = 0; i < 4; i++){ const y0 = 240 + i * 90, ph = R() * 6; for (const [w, col] of [[16, '#08040c'], [11, '#2c1840'], [3, 'rgba(255,255,255,.1)']]){ c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      for (let x = 0; x <= LEVEL.w; x += 40){ const y = y0 + Math.sin(x * .004 + ph) * 40; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let x = R() * 300; x < LEVEL.w; x += 260 + R() * 200){ const y = y0 + Math.sin(x * .004 + ph) * 40; c.fillStyle = '#e9a8ff'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); GLOWS.push({x, y, r: 40, col: '220,120,255', a: .4}); } }
  for (let x = 300; x < LEVEL.w - 260; x += 700){ const y = 640, w = 200, h = 110; if (!freeX(x, w)) continue; alcove(c, x - 24, y - 24, w + 48, h + 48); c.fillStyle = '#05070a'; c.fillRect(x - 8, y - 8, w + 16, h + 16); edenPic(c, x, y, w, h, R);
    for (let k = 0; k < 6; k++){ const gy = y + R() * h, gh = 3 + R() * 8; c.drawImage(c.canvas, x, gy, w, gh, x + (R() - .5) * 30, gy, w, gh); }
    c.font = 'bold 26px "Chakra Petch", monospace'; c.fillStyle = 'rgba(255,0,200,.6)'; c.fillText('YOU ARE HAPPY', x + 12, y + 64); c.fillStyle = 'rgba(0,255,255,.6)'; c.fillText('YOU ARE HAPPY', x + 9, y + 62);
    GLOWS.push({x: x + w / 2, y: y + h / 2, r: 200, col: '230,170,255', a: .4, flick: true}); }
}
function decoFlesh(c, R){   // AXIOM Prime: "Mother" grown from human brains, spreading over the walls
  for (let i = 0; i < LEVEL.w / 70; i++){ const x = R() * LEVEL.w, y = 180 + R() * 520, r = 40 + R() * 110;
    const gr = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#d9808f'); gr.addColorStop(.6, '#8a2f45'); gr.addColorStop(1, 'rgba(50,10,22,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,30,55,.7)'; c.lineWidth = 2; for (let q = 0; q < 5; q++){ const a = R() * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35, r * (.15 + R() * .2), a, a + 2.4); c.stroke(); }   // brain folds
    if (R() < .4) GLOWS.push({x, y, r: r * 1.6, col: '255,60,100', a: .35, pulse: true}); }
  for (let i = 0; i < 26; i++){ let x = R() * LEVEL.w, y = 150; c.strokeStyle = 'rgba(80,10,30,.8)'; c.lineWidth = 2 + R() * 3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++){ x += (R() - .5) * 80; y += 60 + R() * 60; c.lineTo(x, y); } c.stroke(); }   // veins
  for (let i = 0; i < 5; i++){ const x = 150 + R() * (LEVEL.w - 300), y = 260 + R() * 300; c.fillStyle = '#f0e6d8'; c.beginPath(); c.ellipse(x, y, 14, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#a01a2a'; c.beginPath(); c.arc(x + 2, y, 6, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + 2, y, 3, 0, TAU); c.fill(); GLOWS.push({x, y, r: 40, col: '255,40,60', a: .4, pulse: true}); }
}

/* ------------------------------------------------------------------ level building (the static picture) ------------------------------------------------------------------ */
function buildLevel(){
  LAMPS = []; WINS = []; FANS = []; SCREENS = []; VENTS = []; CABLES = []; WALLPODS = []; GLOWS = [];
  TH = THEMES[THEME_OF[LI]] || THEMES.intake; if (GRIMECV !== TH){ GRIMECV = TH; GRIMEP = null; }
  SOL = LEVEL.solids.map(([x, y, w, h, k]) => ({x, y, w, h, k}));
  worldCv = document.createElement('canvas'); worldCv.width = LEVEL.w; worldCv.height = LEVEL.h; wg = worldCv.getContext('2d');
  const c = wg;
  // back wall: dark teal panels with seams, vents, screens and lights
  if (!GRIMEP){ GRIMEP = c.createPattern(makeGrime(LI * 31 + 5, TH.grime), 'repeat'); GRAINP = c.createPattern(makeGrain(LI + 77), 'repeat'); }
  const bg = c.createLinearGradient(0, 150, 0, 1000); bg.addColorStop(0, rgb(TH.wall, -12)); bg.addColorStop(1, rgb(TH.wall, -6)); c.fillStyle = bg; c.fillRect(0, 0, LEVEL.w, LEVEL.h);
  const R0 = mulberry(7);
  for (let x = 40; x < LEVEL.w; x += 160){
    for (let y = 150; y < 1000; y += 120){
      const sh = R0() * 10 - 5; c.fillStyle = rgb(TH.wall, sh); c.fillRect(x + 3, y + 3, 154, 114);
      if (TH.tiles){ for (let ty = y + 6; ty < y + 114; ty += 18) for (let tx = x + 6; tx < x + 154; tx += 18){ c.fillStyle = rgb(TH.tiles, R0() * 16 - 8 - 70); c.fillRect(tx, ty, 16, 16); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(tx, ty, 16, 1.5); } }
      c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x + 3, y + 3, 154, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 3, y + 114, 154, 3);
      c.fillStyle = 'rgba(0,0,0,.45)'; [[8, 8], [148, 8], [8, 108], [148, 108]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a + 3, y + b + 3, 2, 0, TAU); c.fill(); });
      const r = R0();
      if (r < .12 && y >= 510 && R0() < .7){ // big wall fan (spins live)
        FANS.push({x: x + 80, y: y + 60, r: 38, sp: rnd(4, 9)}); c.fillStyle = '#05080b'; c.beginPath(); c.arc(x + 80, y + 60, 44, 0, TAU); c.fill(); c.strokeStyle = '#2a3844'; c.lineWidth = 5; c.stroke();
      } else if (r < .12){ // vent
        c.fillStyle = '#0a1016'; c.fillRect(x + 30, y + 30, 100, 56); c.fillStyle = '#1c2a34'; for (let i = 0; i < 7; i++) c.fillRect(x + 34, y + 34 + i * 8, 92, 3);
      } else if (r < .2){ // screen with AXIOM text
        SCREENS.push({x: x + 80, y: y + 57});
        c.fillStyle = '#05080b'; c.fillRect(x + 22, y + 22, 116, 70); const gl = c.createLinearGradient(0, y + 22, 0, y + 92); gl.addColorStop(0, 'rgba(255,40,40,.25)'); gl.addColorStop(1, 'rgba(255,40,40,.05)'); c.fillStyle = gl; c.fillRect(x + 24, y + 24, 112, 66);
        c.fillStyle = 'rgba(255,70,70,.8)'; c.font = 'bold 13px monospace'; c.fillText('AXIOM', x + 34, y + 44); c.font = '9px monospace'; c.fillStyle = 'rgba(255,120,120,.6)'; ['HIVE 07 · YIELD 94%', 'SLEEPERS: CALM', 'EDEN: STABLE'].forEach((t, i) => c.fillText(t, x + 34, y + 60 + i * 11));
      } else if (r < .28){ // hazard sign
        c.save(); c.translate(x + 80, y + 60); c.fillStyle = '#d6a21a'; c.beginPath(); c.moveTo(0, -24); c.lineTo(24, 18); c.lineTo(-24, 18); c.closePath(); c.fill(); c.fillStyle = '#111'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, 14); c.restore();
      } else if (r < .42 && y >= 270 && y <= 750){ // a recessed pod with a sleeper in it
        c.fillStyle = '#05090b'; c.fillRect(x + 50, y + 8, 60, 104); c.save(); c.translate(x + 80, y + 112); c.scale(.78, .78); drawTube(c, 0, 0, {gel: 1, person: true, stand: 0, py: 0, pa: .9, cable: true, lamp: '#7a1a1a'}); c.restore();
        c.strokeStyle = '#0a0f13'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 80, y + 8); c.lineTo(x + 80, y - 4); c.stroke(); WALLPODS.push({x: x + 80, y: y + 66});
      } else if (r < .34){ // window into the server hall
        c.fillStyle = '#04070a'; c.fillRect(x + 14, y + 26, 132, 62); for (let i = 0; i < 6; i++){ c.fillStyle = '#0d151c'; c.fillRect(x + 20 + i * 21, y + 32, 16, 52); for (let j = 0; j < 6; j++){ c.fillStyle = R0() < .5 ? 'rgba(56,232,255,.7)' : 'rgba(255,60,60,.6)'; c.fillRect(x + 23 + i * 21, y + 36 + j * 8, 2, 2); } }
        c.fillStyle = 'rgba(120,200,255,.06)'; c.fillRect(x + 14, y + 26, 132, 62);
      }
    }
  }
  weatherWall(c, mulberry(LI * 17 + 3));
  // big windows onto the ruined city (cut out of the wall so the far city layer shows through)
  for (let wx = 360; wx + 314 < LEVEL.w - 260; wx += TH.winGap || 1200){ const wy = 636, ww = 314, wh = 228; WINS.push({x: wx, y: wy, w: ww, h: wh});
    c.clearRect(wx, wy, ww, wh);
    c.fillStyle = 'rgba(120,190,255,.05)'; c.fillRect(wx, wy, ww, wh);
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.fillStyle = 'rgba(200,230,255,.06)'; for (let i = -2; i < 6; i++){ c.beginPath(); c.moveTo(wx + i * 90, wy + wh); c.lineTo(wx + i * 90 + 40, wy + wh); c.lineTo(wx + i * 90 + 140, wy); c.lineTo(wx + i * 90 + 100, wy); c.closePath(); c.fill(); } c.restore();
    c.fillStyle = '#1a242d'; for (let i = 1; i < 4; i++) c.fillRect(wx + i * ww / 4 - 3, wy, 6, wh); c.fillRect(wx, wy + wh * .42 - 3, ww, 6);
    c.strokeStyle = '#0a0f14'; c.lineWidth = 16; c.strokeRect(wx - 6, wy - 6, ww + 12, wh + 12); c.strokeStyle = '#3a4a58'; c.lineWidth = 6; c.strokeRect(wx - 3, wy - 3, ww + 6, wh + 6);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(wx - 6, wy - 6, ww + 12, 2);
    for (let i = 0; i <= 8; i++){ c.fillStyle = '#5d6e7c'; c.beginPath(); c.arc(wx - 6 + i * (ww + 12) / 8, wy - 9, 2, 0, TAU); c.fill(); c.beginPath(); c.arc(wx - 6 + i * (ww + 12) / 8, wy + wh + 9, 2, 0, TAU); c.fill(); } }
  const inWin = (x, y) => WINS.some(w => x > w.x - 50 && x < w.x + w.w + 50 && y > w.y - 50 && y < w.y + w.h + 50); FANS = FANS.filter(f => !inWin(f.x, f.y)); SCREENS = SCREENS.filter(f => !inWin(f.x, f.y)); WALLPODS = WALLPODS.filter(f => !inWin(f.x, f.y));
  TH.deco(c, mulberry(LI * 53 + 11));
  // wall lamps (their light is in the light map), steam vents in the floor, cut cables hanging from the dark
  for (let x = 250, i = 0; x < LEVEL.w - 100; x += 430, i++) LAMPS.push({x, y: 560, flick: i % 4 === 3});
  for (let vx = 720; vx < LEVEL.w - 300; vx += 760){ let fy = 1000; for (const s of SOL) if (s.k === 'm' && vx > s.x + 30 && vx < s.x + s.w - 30 && s.y > 700 && s.y < fy) fy = s.y; if (SOL.some(s => s.k === 'c' && vx > s.x - 40 && vx < s.x + s.w + 40)) continue; VENTS.push({x: vx, y: fy, t: rnd(0, 3)}); }
  for (let cx = 1090; cx < LEVEL.w - 200; cx += 1470) CABLES.push({x: cx, len: rnd(420, 470), t: rnd(0, 2)});
  // pipes along the top
  for (const py of [190, 214]){ const gp = c.createLinearGradient(0, py - 8, 0, py + 8); gp.addColorStop(0, '#2c3c48'); gp.addColorStop(.4, '#56707f'); gp.addColorStop(1, '#1a252e'); c.fillStyle = gp; c.fillRect(0, py - 8, LEVEL.w, 16); for (let x = 60; x < LEVEL.w; x += 240){ c.fillStyle = '#1b262e'; c.fillRect(x, py - 10, 10, 20); } }
  // ceiling lights (glow pools drawn later live), floor-level wall base
  c.fillStyle = '#0a1219'; c.fillRect(0, 960, LEVEL.w, 40);
  // solids
  for (const s of SOL) drawSolid(c, s);
  if (TH.post) TH.post(c, mulberry(LI * 7 + 1));
  for (const v of VENTS){ c.fillStyle = '#05080b'; c.fillRect(v.x - 26, v.y - 1, 52, 7); c.fillStyle = '#2d3843'; for (let i = 0; i < 6; i++) c.fillRect(v.x - 23 + i * 8.5, v.y, 4, 5); }
  // exit door frame
  const [ex, ey] = LEVEL.exit; c.fillStyle = '#0b1218'; c.fillRect(ex - 44, ey - 120, 88, 120); c.fillStyle = '#2a3844'; c.fillRect(ex - 50, ey - 128, 100, 10); c.fillRect(ex - 50, ey - 128, 8, 128); c.fillRect(ex + 42, ey - 128, 8, 128);
  c.fillStyle = '#c9d6df'; c.font = 'bold 14px "Chakra Petch", monospace'; c.textAlign = 'center'; c.fillText('EXIT', ex, ey - 134); c.textAlign = 'left';
  // far background (parallax): city of the future through big windows
  farCv = document.createElement('canvas'); farCv.width = 1600; farCv.height = 700; const f = farCv.getContext('2d');
  const sky = f.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#05070d'); sky.addColorStop(.6, '#160c1e'); sky.addColorStop(1, '#2a0d14'); f.fillStyle = sky; f.fillRect(0, 0, 1600, 700);
  const R1 = mulberry(3);
  for (let i = 0; i < 140; i++){ f.fillStyle = 'rgba(255,255,255,' + R1() * .6 + ')'; f.fillRect(R1() * 1600, R1() * 300, 1, 1); }
  for (let layer = 0; layer < 3; layer++){ let x = 0; while (x < 1600){ const w = 30 + R1() * 70, h = 120 + R1() * (260 - layer * 50) + layer * 40, y = 700 - h; const sh = 10 + layer * 9;
    f.fillStyle = 'rgb(' + sh + ',' + (sh + 4) + ',' + (sh + 12) + ')'; f.fillRect(x, y, w, h); if (R1() < .5){ f.fillRect(x + w / 2 - 2, y - 30, 3, 30); f.fillStyle = 'rgba(255,40,40,.9)'; f.fillRect(x + w / 2 - 2, y - 32, 3, 3); }
    for (let wy = y + 8; wy < 700; wy += 10) for (let wx = x + 5; wx < x + w - 5; wx += 8) if (R1() < .18){ const q = R1(); f.fillStyle = q < .45 ? 'rgba(90,255,170,' + (.2 + layer * .14) + ')' : q < .8 ? 'rgba(255,90,70,' + (.22 + layer * .13) + ')' : 'rgba(80,200,255,.35)'; f.fillRect(wx, wy, 3, 4); }
    x += w + R1() * 10; } }
  if (TH.far === 'hive') for (let i = 0; i < 7; i++){ const x = 60 + i * 230 + R1() * 60, w = 70 + R1() * 50, top = 70 + R1() * 120;   // Hive towers: endless walls of lit pods
    const gr = f.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#0b1416'); gr.addColorStop(.5, '#16262a'); gr.addColorStop(1, '#0a1214'); f.fillStyle = gr; f.beginPath(); f.moveTo(x + w * .2, top); f.lineTo(x + w * .8, top); f.lineTo(x + w, 700); f.lineTo(x, 700); f.closePath(); f.fill();
    for (let y = top + 10; y < 700; y += 9){ const t = (y - top) / (700 - top), x0 = x + w * .2 * (1 - t) + 4, x1 = x + w - w * .2 * (1 - t) - 4; for (let xx = x0; xx < x1; xx += 6) if (R1() < .7){ f.fillStyle = 'rgba(90,255,170,' + (.25 + R1() * .4) + ')'; f.fillRect(xx, y, 3, 5); } } }
  const fog = f.createLinearGradient(0, 400, 0, 700); fog.addColorStop(0, 'rgba(120,20,30,0)'); fog.addColorStop(1, 'rgba(160,30,40,.35)'); f.fillStyle = fog; f.fillRect(0, 400, 1600, 300);
}
function drawSolid(c, s){ drawSolid0(c, s); texSolid(c, s); }
function drawSolid0(c, s){
  if (s.k === 'w'){ c.fillStyle = '#0b1117'; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = '#16212a'; for (let y = s.y; y < s.y + s.h; y += 60) c.fillRect(s.x, y, s.w, 2); return; }
  if (s.k === 'c'){ // metal crate
    const gr = c.createLinearGradient(s.x, s.y, s.x, s.y + s.h); gr.addColorStop(0, '#5a6470'); gr.addColorStop(1, '#353d47'); c.fillStyle = '#161b21'; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = gr; c.fillRect(s.x + 3, s.y + 3, s.w - 6, s.h - 6);
    c.strokeStyle = '#232a32'; c.lineWidth = 4; c.beginPath(); c.moveTo(s.x + 6, s.y + 6); c.lineTo(s.x + s.w - 6, s.y + s.h - 6); c.moveTo(s.x + s.w - 6, s.y + 6); c.lineTo(s.x + 6, s.y + s.h - 6); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(s.x + 3, s.y + 3, s.w - 6, 2); c.fillStyle = '#d6a21a'; c.fillRect(s.x + s.w / 2 - 12, s.y + 10, 24, 8); return; }
  if (s.k === 'p'){ // catwalk
    c.fillStyle = '#10161c'; c.fillRect(s.x, s.y, s.w, s.h); const gr = c.createLinearGradient(0, s.y, 0, s.y + s.h); gr.addColorStop(0, '#8a98a6'); gr.addColorStop(.2, '#56636f'); gr.addColorStop(1, '#2b333c'); c.fillStyle = gr; c.fillRect(s.x + 1, s.y + 1, s.w - 2, s.h - 4);
    for (let x = s.x + 4; x < s.x + s.w - 4; x += 8){ c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, s.y + 6, 4, s.h - 10); }
    for (let x = s.x; x < s.x + s.w; x += 20){ c.fillStyle = (Math.floor((x - s.x) / 20) % 2) ? '#d6a21a' : '#151515'; c.fillRect(x, s.y + s.h - 4, 20, 3); }
    c.fillStyle = '#222a32'; c.fillRect(s.x + 16, s.y + s.h, 6, 1000 - s.y - s.h); c.fillRect(s.x + s.w - 22, s.y + s.h, 6, 1000 - s.y - s.h); // supports
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(s.x + 1, s.y + 1, s.w - 2, 1); return; }
  // floor blocks
  c.fillStyle = '#0e1419'; c.fillRect(s.x, s.y, s.w, s.h);
  const gr = c.createLinearGradient(0, s.y, 0, s.y + 30); gr.addColorStop(0, '#7f8d9a'); gr.addColorStop(.15, '#4a5661'); gr.addColorStop(1, '#262e36'); c.fillStyle = gr; c.fillRect(s.x, s.y, s.w, Math.min(30, s.h));
  for (let x = s.x; x < s.x + s.w; x += 64){ c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x, s.y + 2, 2, 26); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 2, s.y + 2, 1, 26); }
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(s.x, s.y, s.w, 1.5);
  for (let x = s.x + 10; x < s.x + s.w; x += 32){ c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x, s.y + 12, 14, 2); }
  if (s.h > 40){ c.fillStyle = '#151c22'; for (let x = s.x; x < s.x + s.w; x += 120) c.fillRect(x + 50, s.y + 40, 30, s.h - 50); }
}
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ------------------------------------------------------------------ game flow ------------------------------------------------------------------ */
function goLevel(i){ playStory(storyKey(i), () => startLevel(i)); }
function startLevel(i){
  pressed.clear(); mouse.down = false; audio(); LI = i; LEVEL = makeLevel(LEVELS[i]); buildLevel(); RUN = clone(SAVE);
  if (!(RUN.gear[RUN.gsel] > 0)) RUN.gsel = GORDER.find(k => RUN.gear[k] > 0) || 'claymore';
  P = newPlayer(LEVEL.start[0], LEVEL.start[1]); checkpoint = LEVEL.start.slice();
  enemies = LEVEL.enemies.map(([t, x, y]) => newEnemy(t, x, y)); bodies = []; bullets = []; tracers = []; bolts = []; nades = []; parts = []; beams = []; toasts = []; rockets = []; arcs = []; gearObjs = []; pops = []; haz = []; bossSlow = 0;
  pickups = LEVEL.pickups.map(([t, x, y]) => ({t, x, y, got: false}));
  stats = {shots: 0, hits: 0, kills: 0, heads: 0, deaths: 0, hitShots: new Set(), guns: new Set()}; earned = {kills: 0, heads: 0, pods: 0}; levelT = 0; doorOpen = 0; slowA = 0; makePods(); podHint = false; voicePhase = 0; voice = null;
  cam.x = clamp(P.x - W / 2, 0, LEVEL.w - W); cam.y = clamp(P.y - H * .62, 0, LEVEL.h - H);
  state = 'play'; menuEl.hidden = true; menuEl.className = 'chb-menu'; screenEl.classList.add('play');
  say(AX.start[LI] || AX.start[0], LEVEL.boss ? 3.3 : 1.6); if (LEVEL.boss) return;
  toast(LEVEL.name, '#38e8ff', 2.6);
  if (LEVEL.intro) toast('NEW THREAT: ' + ET[LEVEL.intro].name, '#ff6a6a', 3.4);
  else if (LEVEL.all) toast('EVERY KIND OF ROBOT · GOOD LUCK', '#ff6a6a', 3.4);
  if (pods.length) toast('WAKE ' + pods.length + ' SLEEPERS · DESTROY ALL UNITS', '#7dffd0', 3.6);
}
function respawn(){
  const keep = {nades: Math.max(2, P.nades), gun: P.gun, last: P.last, gunId: P.gunId, gcol: P.gcol};
  P = Object.assign(newPlayer(checkpoint[0], checkpoint[1]), keep);
  toast('SPARE BODY ONLINE', '#38e8ff'); sfx.slow(false);
  const B = theBoss(); if (B && !B.dead && B.dying <= 0){ B.hp = Math.min(B.maxHp, B.hp + B.maxHp * .08); B.act = null; B.beam = null; B.lance = null; B.cool = 1.6; haz = []; bolts = []; }   // rewinding gives the boss a little back
}
function win(){
  if (state !== 'play') return; state = 'won'; screenEl.classList.remove('play');
  const acc = stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0, t = levelT;
  const bonus = 250 + 100 * (LI + 1), clean = stats.deaths ? 0 : 150, total = earned.kills + earned.heads + earned.pods + bonus + clean;
  const bank = bankOf(LI); RUN.freed = RUN.freed || {}; RUN.freed[LI] = bank;
  RUN.sal += bonus + clean;
  const best = SAVE.best[LI], nb = !best || t < best, par = parTime(LI), stars = 1 + (stats.deaths ? 0 : 1) + (t <= par ? 1 : 0);
  SAVE = RUN; SAVE.best[LI] = nb ? t : best; SAVE.stars = SAVE.stars || {}; SAVE.stars[LI] = Math.max(SAVE.stars[LI] || 0, stars);
  if (LEVEL.boss){ award({W: 'warden', R: 'seraph', X: 'prime'}[LEVEL.boss]); if (!stats.deaths) award('flawless'); }
  if (t <= par) award('speed'); if (OPT.diff === 'nightmare') award('nightmare'); if (stats.guns.size === 1 && stats.guns.has('pistol')) award('pistol'); checkMedals(SAVE); SAVE.lvl = Math.max(SAVE.lvl, LI + 1); store('chbSave', SAVE);
  const last = LI === LEVELS.length - 1;
  const row = (a, b) => '<div><span>' + a + '</span><b>+' + b.toLocaleString() + '</b></div>';
  menuEl.className = 'chb-menu';
  menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo" style="font-size:2.4rem">' + (LEVEL.boss ? 'BOSS DESTROYED' : 'SECTOR CLEAR') + '</div><div class="chb-tag">' + LEVEL.name + '</div><div class="chb-starrow">' + starStr(stars) + '<small>' + (stats.deaths ? 'lost a body' : 'no bodies lost') + ' · ' + (t <= par ? 'under par' : 'over par') + ' · ' + DF().name + '</small></div>' +
    '<div class="chb-stats"><div><b>' + fmt(t) + '</b><span>TIME' + (nb ? ' · BEST!' : '') + ' · PAR ' + fmt(par) + '</span></div><div><b>' + stats.kills + '</b><span>ROBOTS</span></div><div><b>' + acc + '%</b><span>ACCURACY</span></div><div><b>' + stats.heads + '</b><span>HEADSHOTS</span></div></div>' +
    '<div class="chb-loot">' + row('Robots wrecked', earned.kills) + (earned.heads ? row('Headshots', earned.heads) : '') + (earned.pods ? row('Sleepers woken', earned.pods) : '') + row(LEVEL.boss ? 'Boss arena cleared' : 'Sector cleared', bonus) + (clean ? row('No bodies lost', clean) : '') +
    '<div class="tot"><span>SALVAGE EARNED</span><b>⚙ ' + total.toLocaleString() + '</b></div></div>' +
    (last ? '<div class="chb-story"><p>AXIOM Prime goes dark.</p><p class="chb-small">You beat the whole campaign! Replay any sector or boss from the armory.</p></div>'
          : '<div class="chb-story"><p>' + (LEVEL.boss ? BOSS_INFO[LEVEL.boss].hive : 'With the sector secure, the Waking drains its pod bank.') + ' <b>' + bank.toLocaleString() + '</b> sleepers wake up.</p></div>') + humBar(awakeTotal(SAVE)) +
    '<button class="chb-go" id="chbnext">' + (last ? 'WATCH THE ENDING ▶' : 'TO THE ARMORY ▶') + '</button></div>';
  menuEl.hidden = false; document.getElementById('chbnext').onclick = () => last ? playStory('end', () => openArmory('weapons'), true) : openArmory('weapons');
}
function togglePause(){
  if (state === 'play'){ state = 'pause'; screenEl.classList.remove('play'); menuEl.className = 'chb-menu';
    menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo" style="font-size:2.4rem">PAUSED</div><div class="chb-tag">' + LEVEL.name + '</div><button class="chb-go" id="chbres">RESUME</button><button class="chb-go alt" id="chbrst">RESTART SECTOR</button><button class="chb-go alt" id="chbpopt">OPTIONS</button><button class="chb-go alt" id="chbquit">QUIT</button>' +
      '<div class="chb-small">Restarting or quitting loses the salvage from this try.</div></div>'; menuEl.hidden = false;
    document.getElementById('chbres').onclick = togglePause; document.getElementById('chbrst').onclick = () => startLevel(LI); document.getElementById('chbquit').onclick = title;
    document.getElementById('chbpopt').onclick = () => openOptions(() => { state = 'play'; togglePause(); }); }
  else if (state === 'pause'){ state = 'play'; menuEl.hidden = true; screenEl.classList.add('play'); last = performance.now(); }
}
function title(){
  state = 'menu'; menuEl.hidden = false; menuEl.className = 'chb-menu'; screenEl.classList.remove('play');
  const has = SAVE && SAVE.lvl > 0;
  menuEl.innerHTML = '<div class="chb-card"><div class="chb-logo">AI OVERLORD</div><div class="chb-tag chb-res">BIO-INSURRECTION</div><div class="chb-story">' +
    '<p>2091. The machines didn\'t kill us. They <b>kept</b> us. Eight billion people sleep in gel pods inside AXIOM\'s Hives, wired in at the spine, dreaming a perfect life it calls EDEN, while it drinks the heat of their bodies and grows its minds from their brains.</p>' +
    '<p>Your pod failed. You are Kade Rivers, the first sleeper to wake in eleven years. The Waking, the last humans awake, gave you a suit, a gun and one job: <b>wake them all</b>.</p><p class="chb-warn">AXIOM will talk to you the whole way. Don\'t listen.</p></div>' +
    (has ? '<button class="chb-go" id="chbcont">CONTINUE</button><button class="chb-go alt" id="chbnew">NEW GAME</button><div class="chb-small">Sectors cleared: ' + Math.min(SAVE.lvl, LEVELS.length) + ' of ' + LEVELS.length + ' · ⚙ ' + SAVE.sal.toLocaleString() + ' salvage</div>' + humBar(awakeTotal(SAVE))
         : '<button class="chb-go" id="chbstart">START</button>') +
    '<button class="chb-go alt small" id="chbopt">OPTIONS</button><div class="chb-small">A D run · W jump (press again in the air for a little extra lift) · mouse aim and shoot · Shift slows time · ' + DF().name + '</div></div>';
  document.getElementById('chbopt').onclick = () => openOptions(title);
  if (has){ document.getElementById('chbcont').onclick = () => openArmory('weapons');
    const nb = document.getElementById('chbnew'); nb.onclick = () => { if (!nb.dataset.sure){ nb.dataset.sure = 1; nb.textContent = 'ERASE PROGRESS?'; return; } SAVE = newSave(); store('chbSave', SAVE); goLevel(0); }; }
  else document.getElementById('chbstart').onclick = () => { SAVE = newSave(); store('chbSave', SAVE); goLevel(0); };
}

/* ------------------------------------------------------------------ the armory (between sectors) ------------------------------------------------------------------ */
// The Waking (the last humans awake) send gear over a pirate link. Buy / sell / upgrade; everything is saved in localStorage chbSave.
let armTab = 'weapons', ICONS = {};
const SAYS = {
  d: 'Kade, AXIOM is sending flying hunter drones. Keep your eyes up.',
  r: 'New readings: fast robots with blades instead of guns. Don\'t let them get close.',
  h: 'Next sector has robots with riot shields. Bullets bounce off the front. Think around it.',
  n: 'Snipers up high in the next sector. When you see the red laser, move.',
  c: 'Mines on legs. Little ones, lots of them. Pop them from far away.',
  k: 'Something huge is in the foundry. Armoured. Your little guns won\'t cut it alone.',
  m: 'AXIOM\'s Menders can put wrecked robots back together. Kill them first!',
  W: 'Something huge is guarding the lift shaft. Armour everywhere except that red eye. Rockets, the Rail Driver or a few claymores would help.',
  R: 'A gunship is hunting you. Take out its engines and it can\'t hide its core. When it fires its beam, get under a catwalk.',
  X: 'This is it, Kade. AXIOM Prime, the thing it calls Mother: a mind grown from nine million human brains. Spend every last bit of salvage. Eight billion people are counting on you.',
};
function gunIcon(id){
  if (ICONS[id]) return ICONS[id];
  const c = document.createElement('canvas'); c.width = 200; c.height = 80; const old = g; g = c.getContext('2d'); g.setTransform(3.2, 0, 0, 3.2, 100 - (WEAPONS[id] ? WEAPONS[id].len : 30) * 1.4, 40);
  drawGun(id, 0, 0, 0, 1, WEAPONS[id] ? WEAPONS[id].col : '#38e8ff', 0); g = old; return (ICONS[id] = c.toDataURL());
}
function openArmory(tab){
  state = 'armory'; armTab = tab || armTab; screenEl.classList.remove('play'); menuEl.hidden = false; menuEl.className = 'chb-menu arm'; renderArmory();
}
function sellValue(o){ return Math.round((WEAPONS[o.id].price + o.spent) * .6 / 10) * 10; }
function pips(n, max){ let s = '<span class="pips">'; for (let i = 0; i < max; i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return s + '</span>'; }
function btn(act, arg, label, cost, dis){ const can = cost == null || SAVE.sal >= cost; return '<button class="chb-buy' + (can && !dis ? '' : ' no') + '" data-act="' + act + '" data-arg="' + arg + '"' + (dis ? ' disabled' : '') + '>' + label + (cost != null ? ' <em>⚙ ' + cost.toLocaleString() + '</em>' : '') + '</button>'; }
function renderArmory(){
  checkMedals(SAVE); const S = SAVE, nxt = Math.min(S.lvl, LEVELS.length - 1), L = LEVELS[nxt], intro = L.intro;
  let body = '';
  if (armTab === 'weapons'){
    for (const id of WORDER){ const w = WEAPONS[id], o = S.guns.find(x => x.id === id), st = o ? gunStats(o) : gunStats({id, u: [0, 0, 0], perk: false});
      const bar = (lab, v, txt) => '<div class="bar"><span>' + lab + '</span><i style="width:' + Math.round(clamp(v, .04, 1) * 100) + '%"></i><b>' + txt + '</b></div>';
      body += '<div class="chb-item' + (o ? ' own' : '') + '"><div class="top"><img src="' + gunIcon(id) + '" alt=""><div><h3 style="color:' + w.col + '">' + w.name + '</h3><p>' + w.blurb + '</p></div></div>' +
        bar('DAMAGE', st.dmg * st.pellets / 170, Math.round(st.dmg) + (st.pellets > 1 ? ' ×' + st.pellets : '')) + bar('FIRE RATE', st.rate / 10, st.rate.toFixed(1) + '/s') + bar('MAGAZINE', st.mag / 40, st.mag);
      if (o){
        body += '<div class="ups">' + UPS.map(([n, txt], k) => '<div class="up" title="' + txt + '"><span>' + n + '</span>' + pips(o.u[k], 3) + (o.u[k] < 3 ? btn('up', id + ':' + k, '+', upCost(id, o.u[k])) : '<b class="max">MAX</b>') + '</div>').join('') +
          '<div class="up perk" title="' + w.perkTxt + '"><span>★ ' + w.perk + '</span>' + (o.perk ? '<b class="max">OWNED</b>' : btn('perk', id, 'BUY', perkCost(id))) + '<small>' + w.perkTxt + '</small></div></div>' +
          (w.price || o.spent ? (id === 'pistol' ? '' : '<div class="foot">' + btn('sell', id, 'SELL FOR ⚙ ' + sellValue(o).toLocaleString()) + '</div>') : '');
      } else body += '<div class="foot">' + btn('buy', id, 'BUY', w.price) + '</div>';
      body += '</div>'; }
  } else if (armTab === 'grenades'){
    for (const id of NORDER){ const n = NADES[id], own = S.nade.own.includes(id), eq = S.nade.eq === id;
      body += '<div class="chb-item' + (own ? ' own' : '') + '"><div class="top"><span class="ico nade" style="--c:' + n.col + '"></span><div><h3 style="color:' + n.col + '">' + n.name + ' GRENADE</h3><p>' + n.txt + '</p></div></div><div class="foot">' +
        (!own ? btn('nbuy', id, 'BUY', n.price) : eq ? '<b class="max">EQUIPPED</b>' : btn('neq', id, 'EQUIP')) + '</div></div>'; }
    for (const k of ['cap', 'blast']){ const u = NUP[k], lv = S.nade[k];
      body += '<div class="chb-item"><div class="top"><span class="ico nade" style="--c:#ffc84a"></span><div><h3>' + u.name + '</h3><p>' + u.txt + (k === 'cap' ? ' (now ' + (3 + lv) + ')' : '') + '</p></div></div><div class="up">' + pips(lv, u.cost.length) +
        (lv < u.cost.length ? btn('nup', k, 'UPGRADE', u.cost[lv]) : '<b class="max">MAX</b>') + '</div></div>'; }
  } else if (armTab === 'gear'){
    for (const id of GORDER){ const it = GEAR[id], n = S.gear[id] || 0;
      body += '<div class="chb-item' + (n ? ' own' : '') + '"><div class="top"><span class="ico gear" style="--c:' + it.col + '">' + gearGlyph(id) + '</span><div><h3 style="color:' + it.col + '">' + it.name + '</h3><p>' + it.txt + '</p></div></div>' +
        '<div class="foot"><b class="cnt">' + n + ' / ' + it.max + '</b>' + (n < it.max ? btn('gbuy', id, 'BUY 1', it.price) : '<b class="max">FULL</b>') + (n ? btn('gsell', id, 'SELL 1 · ⚙ ' + Math.round(it.price * .6 / 10) * 10) : '') + '</div></div>'; }
  } else if (armTab === 'sectors') body = sectorsTab(S);
  else if (armTab === 'medals') body = medalsTab();
  else {
    for (const id of SORDER){ const u = SUIT[id], lv = S.suit[id];
      body += '<div class="chb-item' + (lv ? ' own' : '') + '"><div class="top"><span class="ico suit">' + ({armor: '⛨', damp: '◈', jet: '⇧', core: '◷'}[id]) + '</span><div><h3>' + u.name + '</h3><p>' + u.txt + '</p></div></div><div class="up">' + pips(lv, u.cost.length) +
        (lv < u.cost.length ? btn('sup', id, 'UPGRADE', u.cost[lv]) : '<b class="max">MAX</b>') + '</div>' +
        (id === 'armor' ? '<div class="chb-looks">' + SUIT_LOOKS.map((L, i) => '<figure class="' + (i === lv ? 'on' : i < lv ? 'had' : 'next') + '"><img src="' + suitPortrait(i) + '" alt=""><figcaption>' + L.name + '</figcaption></figure>').join('') + '</div>' : '') + '</div>'; }
  }
  const tabs = [['weapons', 'WEAPONS'], ['grenades', 'GRENADES'], ['gear', 'GEAR'], ['suit', 'SUIT'], ['sectors', 'SECTORS'], ['medals', 'MEDALS · ' + MEDALS.filter(m => MED.got[m[0]]).length]].map(([k, n]) => '<button class="tab' + (armTab === k ? ' on' : '') + '" data-act="tab" data-arg="' + k + '">' + n + '</button>').join('');
  const say = intro ? SAYS[intro] : L.all && S.lvl < LEVELS.length ? 'This is EDEN\'s uplink, where AXIOM broadcasts the dream. Every kind of robot we\'ve seen is guarding it. Spend everything.' : S.lvl >= LEVELS.length ? 'You did it, Kade. They\'re all awake. Replay any sector while we work out how to feed eight billion people.' : 'Good work, Kade. Every sleeper you wake makes us stronger. Spend your salvage wisely.';
  menuEl.innerHTML = '<div class="chb-arm"><div class="chb-arm-top"><div><div class="chb-arm-title">THE WAKING · ARMORY</div><div class="chb-arm-sub">Pirate link under Hive 7 · Armourer Juno Reyes · Humanity awake: ' + awakeTotal(S).toLocaleString() + '</div></div><div class="chb-sal">⚙ <b>' + S.sal.toLocaleString() + '</b><span>SALVAGE</span></div></div>' +
    '<div class="chb-say"><b>REYES:</b> ' + say + '</div><div class="chb-tabs">' + tabs + '</div><div class="chb-grid">' + body + '</div>' +
    '<div class="chb-arm-foot"><div class="chb-next"><b>NEXT: ' + L.name + '</b>' + (intro ? '<span><em>' + (L.boss ? 'BOSS' : 'NEW THREAT') + ' · ' + ET[intro].name + ':</em> ' + INTEL[intro] + '</span>' : '<span>' + (L.all ? 'Every robot type at once.' : 'Regular AXIOM sentinels.') + '</span>') +
    (S.lvl > 1 ? '<span class="chb-small">Replay any sector from the SECTORS tab.</span>' : '') +
    '</div><div class="chb-keys">In battle: <b>1-6</b>/wheel guns · <b>Q</b> last gun · <b>G</b> grenade · <b>T</b> grenade type · <b>F</b> use gear · <b>C</b> change gear</div>' +
    '<button class="chb-go" id="chbdeploy">DEPLOY ▶</button><button class="chb-go alt small" id="chbopt">OPTIONS</button><button class="chb-go alt small" id="chbtitle">MENU</button></div></div>';
  document.getElementById('chbdeploy').onclick = () => { const s = document.getElementById('chbsec'); goLevel(s ? +s.value : nxt); };
  document.getElementById('chbtitle').onclick = title;
  document.getElementById('chbopt').onclick = () => { state = 'menu'; openOptions(() => openArmory()); };
}
// a picture of Kade in each suit look, for the armory (drawn once with the real body code)
const PORTRAITS = {};
function suitPortrait(lv){
  if (PORTRAITS[lv]) return PORTRAITS[lv];
  const cv2 = document.createElement('canvas'); cv2.width = 120; cv2.height = 150; const old = g, oldT = time; g = cv2.getContext('2d'); time = 1.3;
  const c = newPlayer(0, 0); c.aim = -.12; c.gunId = 'rifle'; c.gcol = SUIT_LOOKS[lv].glow; g.setTransform(1.75, 0, 0, 1.75, 50, 142);
  const gl = g.createRadialGradient(4, -40, 2, 4, -40, 50); gl.addColorStop(0, SUIT_LOOKS[lv].glow2 + '.22)'); gl.addColorStop(1, SUIT_LOOKS[lv].glow2 + '0)'); g.fillStyle = gl; g.fillRect(-40, -85, 90, 90);
  drawChar(c, pose(c), pStyle(lv), true); g = old; time = oldT; return (PORTRAITS[lv] = cv2.toDataURL());
}
function gearGlyph(id){ return {claymore: '▰', turret: '⌖', decoy: '☺', bubble: '◎', medkit: '✚'}[id]; }
menuEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || state !== 'armory') return; audio();
  const act = b.dataset.act, arg = b.dataset.arg, S = SAVE;
  const pay = c => { if (S.sal < c){ sfx.deny(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); return false; } S.sal -= c; sfx.buy(); return true; };
  if (act === 'play'){ sfx.tick(); goLevel(+arg); return; }
  if (act === 'tab'){ armTab = arg; sfx.tick(); }
  else if (act === 'buy'){ if (!pay(WEAPONS[arg].price)) return; S.guns.push({id: arg, u: [0, 0, 0], perk: false, spent: 0}); S.guns.sort((a, c) => WORDER.indexOf(a.id) - WORDER.indexOf(c.id)); }
  else if (act === 'sell'){ const i = S.guns.findIndex(x => x.id === arg); if (i < 0 || arg === 'pistol') return; S.sal += sellValue(S.guns[i]); S.guns.splice(i, 1); sfx.sell(); }
  else if (act === 'up'){ const [id, k] = arg.split(':'), o = S.guns.find(x => x.id === id); if (!o || o.u[k] >= 3) return; const c = upCost(id, o.u[k]); if (!pay(c)) return; o.u[k]++; o.spent += c; }
  else if (act === 'perk'){ const o = S.guns.find(x => x.id === arg); if (!o || o.perk) return; const c = perkCost(arg); if (!pay(c)) return; o.perk = true; o.spent += c; }
  else if (act === 'nbuy'){ if (!pay(NADES[arg].price)) return; S.nade.own.push(arg); S.nade.own.sort((a, c) => NORDER.indexOf(a) - NORDER.indexOf(c)); S.nade.eq = arg; }
  else if (act === 'neq'){ S.nade.eq = arg; sfx.tick(); }
  else if (act === 'nup'){ const lv = S.nade[arg]; if (lv >= NUP[arg].cost.length || !pay(NUP[arg].cost[lv])) return; S.nade[arg]++; }
  else if (act === 'gbuy'){ if ((S.gear[arg] || 0) >= GEAR[arg].max || !pay(GEAR[arg].price)) return; S.gear[arg] = (S.gear[arg] || 0) + 1; S.gsel = arg; }
  else if (act === 'gsell'){ if (!S.gear[arg]) return; S.gear[arg]--; S.sal += Math.round(GEAR[arg].price * .6 / 10) * 10; sfx.sell(); }
  else if (act === 'sup'){ const lv = S.suit[arg]; if (lv >= SUIT[arg].cost.length || !pay(SUIT[arg].cost[lv])) return; S.suit[arg]++; }
  store('chbSave', S); const sc = menuEl.querySelector('.chb-grid'), y = sc ? sc.scrollTop : 0; renderArmory(); const sc2 = menuEl.querySelector('.chb-grid'); if (sc2) sc2.scrollTop = y;
});
function toast(txt, col, life){ toasts.push({txt, col, t: 0, life: life || 2}); if (toasts.length > 3) toasts.shift(); }
const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + String(Math.floor(t * 10 % 10));

/* ------------------------------------------------------------------ update ------------------------------------------------------------------ */
function update(){
  const slow = P.slowing || (P.dead && deadT < 1.2) || bossSlow > 0; bossSlow -= STEP;
  slowA = lerp(slowA, slow ? 1 : 0, .06);
  const tsW = lerp(1, .28, slowA), tsP = lerp(1, .62, slowA * (P.dead ? 0 : 1));
  const dtW = STEP * tsW, dtP = STEP * tsP;
  time += dtW; if (!P.dead) levelT += STEP;
  updPlayer(dtP); pressed.clear();
  for (const e of enemies){ const c = e.dead ? null : centerOf(e); updEnemy(e, c ? dtW * slowF(c[0], c[1]) : dtW); }
  updBullets(dtW);
  updHaz(dtW);
  updGear(dtW);
  for (const b of bodies) simBody(b, dtW);
  updParts(dtW);
  if (doorOpen > 0) doorOpen = Math.min(1, doorOpen + dtW * .8);
  updAmbient(dtW); updVoice(STEP);
  { const B = theBoss(); if (B && !B.dead && B.dying <= 0 && B.phase !== voicePhase){ if (voicePhase && AX.phase[B.t]) say(AX.phase[B.t][B.phase]); voicePhase = B.phase; } }
  for (const k of pickups){ k.bob = (k.bob || 0) + dtW;
    if (k.fall){ k.vy += 1400 * dtW; const nx = k.x + k.vx * dtW, ny = k.y + k.vy * dtW; if (solidAt(nx, k.y)) k.vx = -k.vx * .4; else k.x = nx;
      const s = solidAt(k.x, ny + 14, true); if (s && k.vy > 0 && k.y + 14 <= s.y + 6){ k.y = s.y - 14; k.vy = 0; k.vx = 0; k.fall = false; } else k.y = ny; } }
  for (let i = pops.length - 1; i >= 0; i--){ pops[i].t += STEP; if (pops[i].t > 1.1) pops.splice(i, 1); }
  if (P.dead){ deadT += STEP; if (deadT > 2.2) respawn(); }
  // camera: follow the player, look toward the mouse
  const tx = (P.dead ? bodies[bodies.length - 1]?.pts[1]?.x || P.x : P.x) + (mouse.x - W / 2) * .32 - W / 2, ty = P.y - 40 + (mouse.y - H / 2) * .28 - H / 2;
  const BB = theBoss(), btx = BB && !BB.dead ? lerp(tx, BB.c[0] - W / 2, .35) : tx;
  cam.x = lerp(cam.x, clamp(btx, 0, LEVEL.w - W), .08); cam.y = lerp(cam.y, clamp(ty, 0, LEVEL.h - H), .08);
  shake = Math.max(0, shake - STEP * 30); flash = Math.max(0, flash - STEP * 2.5); hitMark = Math.max(0, hitMark - STEP);
  for (let i = toasts.length - 1; i >= 0; i--){ toasts[i].t += STEP; if (toasts[i].t > toasts[i].life) toasts.splice(i, 1); }
}

function updAmbient(dt){
  for (const v of VENTS){ v.t += dt; const ph = v.t % 4.2; if (ph < 1.1 && Math.abs(v.x - (cam.x + W / 2)) < W){ if (Math.random() < dt * 40) parts.push({k: 'smoke', x: v.x + rnd(-18, 18), y: v.y - 2, vx: rnd(-20, 20), vy: rnd(-230, -130), life: rnd(.9, 1.5), t: 0, r: rnd(6, 12), col: '190,200,212'}); } }
  for (const C of CABLES){ C.t -= dt; C.zap = Math.max(0, (C.zap || 0) - dt); if (C.t <= 0){ C.t = rnd(.8, 2.6); C.zap = .12; const sw = Math.sin(time * 1.3 + C.x) * .06, x = C.x + Math.sin(sw) * C.len, y = 150 + Math.cos(sw) * C.len;
    for (let i = 0; i < 12; i++) parts.push({k: 'spark', x, y, vx: rnd(-160, 160), vy: rnd(-80, 200), life: rnd(.3, .8), t: 0, col: i % 3 ? '#ffe2a0' : '#9fe8ff'}); if (Math.abs(x - (cam.x + W / 2)) < W * .7 && state === 'play') osc('square', rnd(2000, 3200), 400, .06, .02, panFor(x)); } }
}
/* ------------------------------------------------------------------ render ------------------------------------------------------------------ */
function render(){
  fit(); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true;
  const shk = OPT.shake ? shake : 0, sx = (Math.random() - .5) * shk, sy = (Math.random() - .5) * shk, cx = Math.round(cam.x + sx), cy = Math.round(cam.y + sy);
  if (!worldCv){ g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H); return; }
  drawFar(cx, cy);
  g.drawImage(worldCv, cx, cy, W, H, 0, 0, W, H);
  g.save(); g.translate(-cx, -cy);
  drawProps(cx, cy);
  for (const o of gearObjs) if (o.k !== 'bubble') drawGearObj(o);
  for (const k of pickups){ if (k.got) continue; k.bob = k.bob || 0; const y = k.y + (k.fall ? 0 : Math.sin(k.bob * 3) * 3);
    if (k.t === 'cr' || k.t === 'sh') drawCrystal(k.x, y, k.t === 'cr' ? 1 : .55, k.bob);
    else { g.save(); g.translate(k.x, y); g.fillStyle = '#0e1216'; g.beginPath(); g.roundRect(-13, -10, 26, 20, 3); g.fill(); g.fillStyle = '#3a4450'; g.beginPath(); g.roundRect(-11.5, -8.5, 23, 17, 2); g.fill();
      g.fillStyle = '#ffc84a'; for (const dx of [-5, 5]){ g.beginPath(); g.arc(dx, 2, 4, 0, TAU); g.fill(); g.fillRect(dx - 1.5, -5, 3, 3); } g.restore(); } }
  drawPods(cx);
  drawParts(false);
  drawHaz(false);
  for (const b of bodies) drawBody(b);
  for (const e of enemies) if (!e.dead) drawEnemy(e);
  if (!menuMode && !P.dead){ const J = pose(P); if (P.hurtT > 0 && Math.floor(P.hurtT * 30) % 2) g.globalAlpha = .6; drawChar(P, J, pStyle(), true); g.globalAlpha = 1; }
  for (const n of nades){ const r = n.type === 'bomblet' ? 3.2 : 5; g.save(); g.translate(n.x, n.y); g.rotate(n.rot); g.fillStyle = '#20262c'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.fillStyle = n.type === 'bomblet' ? '#ff8a4a' : NADES[n.type] ? NADES[n.type].col : '#56606a'; g.fillRect(-r, -1, r * 2, 2); g.fillStyle = '#56606a'; g.fillRect(-1.5, -r - 2, 3, 3); g.restore(); }
  for (const r of rockets){ const an = Math.atan2(r.vy, r.vx); g.save(); g.translate(r.x, r.y); g.rotate(an); g.fillStyle = '#1c2229'; g.beginPath(); g.moveTo(9, 0); g.lineTo(3, -3.2); g.lineTo(-8, -3.2); g.lineTo(-8, 3.2); g.lineTo(3, 3.2); g.closePath(); g.fill();
    g.fillStyle = '#ff7a3a'; g.fillRect(-2, -3.2, 3, 6.4); g.fillStyle = '#3b4652'; g.fillRect(-10, -5, 4, 10); g.restore(); }
  g.restore();
  applyLight(cx, cy);
  // everything that GIVES light is drawn after the light pass, at full brightness
  g.save(); g.translate(-cx, -cy); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const L of LAMPS){ if (L.x < cx - 300 || L.x > cx + W + 300) continue; const on = lampOn(L);   // faint beams of light in the dusty air
    const gr = g.createLinearGradient(0, L.y, 0, L.y + 440); const lc = TH ? TH.lamp : '255,240,210'; gr.addColorStop(0, 'rgba(' + lc + ',' + .09 * on + ')'); gr.addColorStop(1, 'rgba(' + lc + ',0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(L.x - 14, L.y + 8); g.lineTo(L.x + 14, L.y + 8); g.lineTo(L.x + 150, L.y + 440); g.lineTo(L.x - 150, L.y + 440); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,245,225,' + .95 * on + ')'; g.fillRect(L.x - 13, L.y + 3, 26, 3); }
  for (let i = 0; i < 70; i++){ const L = LAMPS[i % LAMPS.length]; if (!L || L.x < cx - 200 || L.x > cx + W + 200) continue;   // dust motes drifting in the lamp light
    const sd = i * 12.9898, u = (Math.sin(sd) * 43758.5) % 1, v = (Math.sin(sd * 1.7) * 24634.6) % 1, yy = L.y + 30 + ((Math.abs(v) * 400 + time * 9) % 400), xx = L.x + (Math.abs(u) - .5) * (60 + (yy - L.y) * .6) + Math.sin(time * .7 + i) * 6;
    g.fillStyle = 'rgba(255,240,220,' + (.35 * lampOn(L) * (1 - (yy - L.y) / 440)).toFixed(3) + ')'; g.fillRect(xx, yy, 1.4, 1.4); }
  if (!menuMode){
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const t of tracers){ const a = 1 - t.t / .11, gr = g.createLinearGradient(t.x0, t.y0, t.x1, t.y1); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, t.col);   // the streak a shot leaves behind for a moment
      g.strokeStyle = gr; g.globalAlpha = .55 * a; g.lineWidth = t.w * 2.2; g.beginPath(); g.moveTo(t.x0, t.y0); g.lineTo(t.x1, t.y1); g.stroke(); g.globalAlpha = .9 * a; g.fillStyle = '#fff'; g.beginPath(); g.arc(t.x1, t.y1, t.w * 2.5 * a + 1, 0, TAU); g.fill(); }
    // bullets (owner: more noticeable): glowing tracer, white-hot core, bright head
    for (const b of bullets){ const l = b.id === 'scatter' ? .02 : .032, tx = b.x - b.vx * l, ty = b.y - b.vy * l, gr = g.createLinearGradient(tx, ty, b.x, b.y); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, b.col);
      g.strokeStyle = gr; g.globalAlpha = .35; g.lineWidth = b.w * 5; g.beginPath(); g.moveTo(tx, ty); g.lineTo(b.x, b.y); g.stroke();
      g.globalAlpha = 1; g.lineWidth = b.w * 1.6; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = b.w * .7; g.beginPath(); g.moveTo(b.x - b.vx * l * .5, b.y - b.vy * l * .5); g.lineTo(b.x, b.y); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b.x, b.y, b.w * 1.3, 0, TAU); g.fill(); g.globalAlpha = .5; g.fillStyle = b.col; g.beginPath(); g.arc(b.x, b.y, b.w * 3.2, 0, TAU); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.lineCap = 'butt';
    for (const b of bolts){ const br = b.big ? 18 : b.small ? 8 : 12, gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, br); gr.addColorStop(0, 'rgba(255,220,220,1)'); gr.addColorStop(.3, 'rgba(255,40,40,.8)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(b.x, b.y, br, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,50,50,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .03, b.y - b.vy * .03); g.stroke(); }
    for (const e of enemies) if (e.boss && !e.dead) drawBossFx(e);
    drawHaz(true);
    drawPodFx();
    for (const b of beams){ const k = 1 - b.t / b.life; g.strokeStyle = 'rgba(130,160,255,' + k + ')'; g.lineWidth = 10 * k + 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.ex, b.ey); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + k + ')'; g.lineWidth = 2.5 * k; g.stroke();
      const dx = b.ex - b.x, dy = b.ey - b.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; g.strokeStyle = 'rgba(160,190,255,' + k * .7 + ')'; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < L; i += 4){ const w = Math.sin(i * .18 + b.t * 30) * 7 * (1 + b.t * 4); const x = b.x + ux * i - uy * w, y = b.y + uy * i + ux * w; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (const n of nades) if (Math.floor(n.t * (n.t < .6 ? 16 : 6)) % 2){ g.fillStyle = n.type === 'emp' ? 'rgba(120,220,255,.95)' : 'rgba(255,60,60,.95)'; g.beginPath(); g.arc(n.x, n.y, 2.5, 0, TAU); g.fill(); }
    for (const r of rockets){ const an = Math.atan2(r.vy, r.vx), fl = 12 + Math.random() * 10; const gr = g.createLinearGradient(r.x, r.y, r.x - Math.cos(an) * (fl + 8), r.y - Math.sin(an) * (fl + 8)); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.3, 'rgba(255,150,60,.9)'); gr.addColorStop(1, 'rgba(255,80,30,0)');
      g.strokeStyle = gr; g.lineWidth = 5; g.beginPath(); g.moveTo(r.x - Math.cos(an) * 8, r.y - Math.sin(an) * 8); g.lineTo(r.x - Math.cos(an) * (fl + 8), r.y - Math.sin(an) * (fl + 8)); g.stroke(); }
    for (const a of arcs){ const k = 1 - a.t / a.life; for (const [w, c] of [[6, 'rgba(170,110,255,' + .5 * k + ')'], [2, 'rgba(255,255,255,' + k + ')']]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); a.pts.forEach((p, i) => i ? g.lineTo(p[0] + rnd(-2, 2), p[1] + rnd(-2, 2)) : g.moveTo(p[0], p[1])); g.stroke(); } }
    for (const o of gearObjs){
      if (o.k === 'bubble'){ const k = Math.min(1, o.life, (7 - o.life) * 4), gr = g.createRadialGradient(o.x, o.y, o.r * .6, o.x, o.y, o.r); gr.addColorStop(0, 'rgba(110,140,255,0)'); gr.addColorStop(.9, 'rgba(130,160,255,' + .16 * k + ')'); gr.addColorStop(1, 'rgba(200,215,255,' + .4 * k + ')');
        g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(190,205,255,' + .45 * k + ')'; g.lineWidth = 1.5;
        for (let i = 0; i < 12; i++){ const a = i / 12 * TAU + time * .3; g.beginPath(); g.moveTo(o.x + Math.cos(a) * (o.r - 14), o.y + Math.sin(a) * (o.r - 14)); g.lineTo(o.x + Math.cos(a) * (o.r - 4), o.y + Math.sin(a) * (o.r - 4)); g.stroke(); }
        g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + Math.cos(time * 2 - Math.PI / 2) * 40, o.y + Math.sin(time * 2 - Math.PI / 2) * 40); g.stroke(); }
      else if (o.k === 'claymore' && o.arm <= 0 && o.life > 0){ const gr = g.createLinearGradient(o.x, 0, o.x + o.face * 150, 0); gr.addColorStop(0, 'rgba(255,50,50,.55)'); gr.addColorStop(1, 'rgba(255,50,50,0)'); g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x + o.face * 8, o.y - 10); g.lineTo(o.x + o.face * 150, o.y - 10); g.stroke(); } }
    for (const e of enemies){ if (e.dead) continue;
      if (e.t === 'm' && e.beam){ g.strokeStyle = 'rgba(255,200,80,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(e.x, e.y + 22); for (let i = 1; i <= 6; i++){ const t = i / 6; g.lineTo(lerp(e.x, e.beam[0], t) + (i < 6 ? rnd(-4, 4) : 0), lerp(e.y + 22, e.beam[1], t)); } g.stroke(); }
      if (e.t === 'n' && e.charge > 0 && e.stun <= 0){ const J = pose(e), a = e.aim, x0 = J.h2[0] + Math.cos(a) * 46, y0 = J.h2[1] + Math.sin(a) * 46; let L = 0; for (; L < 1500; L += 8) if (solidAt(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L)) break;
        const lock = e.charge > 1.15, bl = lock && Math.floor(time * 18) % 2, k = e.charge / 1.5; g.strokeStyle = bl ? 'rgba(255,255,255,.95)' : 'rgba(255,40,40,' + (.3 + k * .5) + ')'; g.lineWidth = lock ? 2.6 : .8 + k * 1.2;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); g.stroke(); if (L < 1500){ g.fillStyle = 'rgba(255,80,80,.9)'; g.beginPath(); g.arc(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L, lock ? 4 : 2.5, 0, TAU); g.fill(); } }
      if (e.t === 'k' && e.spinT > 0){ const J = pose(e); g.fillStyle = 'rgba(255,140,60,' + (.9 - e.spinT) + ')'; g.beginPath(); g.arc(J.h2[0] + Math.cos(e.aim) * 52, J.h2[1] + Math.sin(e.aim) * 52, 5, 0, TAU); g.fill(); } }
  }
  for (const e of enemies){ if (e.dead || !(e.t === 's' || e.t === 'h') || !e.alert || e.react > .3 || e.stun > 0) continue; const J = pose(e), a = e.aim, x0 = J.h2[0] + Math.cos(a) * 28, y0 = J.h2[1] + Math.sin(a) * 28; let L = 0; for (; L < 700; L += 8) if (solidAt(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L)) break;
    const gr = g.createLinearGradient(x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); gr.addColorStop(0, 'rgba(255,40,40,' + (e.burst > 0 ? .6 : .32) + ')'); gr.addColorStop(1, 'rgba(255,40,40,0)'); g.strokeStyle = gr; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); g.stroke();
    if (L < 700){ g.fillStyle = 'rgba(255,60,60,.7)'; g.beginPath(); g.arc(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L, 2, 0, TAU); g.fill(); } }
  g.globalCompositeOperation = 'source-over';
  drawParts(true);
  g.restore();
  drawFore(cx, cy);
  if (menuMode) return;
  // slow motion tint + vignette + damage flash
  if (slowA > .02){ g.fillStyle = 'rgba(40,120,200,' + (slowA * .14) + ')'; g.fillRect(0, 0, W, H); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(120,220,255,' + slowA * .08 + ')'; g.lineWidth = 1; for (let y = (time * 60) % 4; y < H; y += 4){ g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.restore(); }
  const vg = g.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .98); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (P.hurtT > 0 || P.hp < 35){ const k = Math.max(P.hurtT * 1.6, P.hp < 35 ? (35 - P.hp) / 60 * (.7 + .3 * Math.sin(time * 6)) : 0); const rg = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, 'rgba(255,20,20,' + Math.min(.5, k) + ')'); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
  if (flash > 0){ g.fillStyle = 'rgba(255,230,190,' + flash * .35 + ')'; g.fillRect(0, 0, W, H); }
  if (P.dead){ const k = Math.min(1, deadT / 1.5); g.fillStyle = 'rgba(0,10,20,' + k * .55 + ')'; g.fillRect(0, 0, W, H); g.font = '900 40px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,70,70,' + k + ')'; g.fillText('BODY LOST', W / 2, H / 2 - 10);
    g.font = '700 18px "Chakra Petch", sans-serif'; g.fillStyle = 'rgba(160,230,255,' + k + ')'; g.fillText('RESLEEVING INTO SPARE BODY ' + String(stats.deaths).padStart(2, '0') + '…', W / 2, H / 2 + 24); g.textAlign = 'left';
    if (deadT > 1.6){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,220,255,' + (deadT - 1.6) * .8 + ')'; for (let i = 0; i < 30; i++) g.fillRect(0, Math.random() * H, W, 1 + Math.random() * 2); g.restore(); } }
  if (!CHB.noHud) hud();
}
function lampOn(L){ if (!L.flick) return 1; const t = time * 7 + L.x; return (Math.sin(t) + Math.sin(t * 2.7) + Math.sin(t * 5.3)) > 1.6 ? .15 : 1; }
// The ruined city of 2091 seen through the windows: skyline, sweeping searchlights, AXIOM aircraft crossing
function drawFar(cx, cy){
  const fy = (600 - cy) - 190 + (cy - 550) * .7, fx = -((cx * .25) % 1600);
  for (let x = fx; x < W; x += 1600) g.drawImage(farCv, x, fy);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++){ const bx = ((i * 640 + 300 - cx * .25) % 1600 + 1600) % 1600 - 200, by = fy + 640, an = -Math.PI / 2 + Math.sin(time * .35 + i * 2.1) * .55;
    const ex = bx + Math.cos(an) * 700, ey = by + Math.sin(an) * 700, gr = g.createLinearGradient(bx, by, ex, ey); gr.addColorStop(0, 'rgba(255,110,120,.16)'); gr.addColorStop(1, 'rgba(255,110,120,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(ex + Math.cos(an + Math.PI / 2) * 60, ey + Math.sin(an + Math.PI / 2) * 60); g.lineTo(ex - Math.cos(an + Math.PI / 2) * 60, ey - Math.sin(an + Math.PI / 2) * 60); g.closePath(); g.fill(); }
  g.restore();
  for (let i = 0; i < 4; i++){ const sp = [38, 55, 26, 70][i], x = ((time * sp + i * 600 - cx * .25) % 2000 + 2000) % 2000 - 300, y = fy + [190, 250, 150, 300][i] + Math.sin(time * .8 + i) * 6, d = i % 2 ? 1 : -1, xx = d > 0 ? x : W - x;
    g.fillStyle = '#05060a'; g.beginPath(); g.moveTo(xx + d * 14, y); g.lineTo(xx - d * 10, y - 4); g.lineTo(xx - d * 12, y + 3); g.closePath(); g.fill();
    if (Math.sin(time * 6 + i) > .3){ g.fillStyle = '#ff3030'; g.fillRect(xx - d * 10, y - 1, 2, 2); } g.fillStyle = 'rgba(255,170,120,.8)'; g.fillRect(xx - d * 13, y, 2, 1.5); }
}
// Moving details on the back wall: spinning fans, lamp fittings, steam vents, swinging cut cables, checkpoint beacon, exit door + beacons
function drawProps(cx, cy){
  const vis = (x, m) => x > cx - (m || 120) && x < cx + W + (m || 120);
  for (const F of FANS){ if (!vis(F.x)) continue; g.save(); g.translate(F.x, F.y); g.rotate(time * F.sp);
    for (let i = 0; i < 5; i++){ g.rotate(TAU / 5); g.fillStyle = '#26313b'; g.beginPath(); g.moveTo(4, -3); g.quadraticCurveTo(F.r * .7, -F.r * .35, F.r, -2); g.lineTo(F.r - 2, 6); g.quadraticCurveTo(F.r * .5, 4, 4, 3); g.closePath(); g.fill(); }
    g.fillStyle = '#3c4a56'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = 'rgba(80,100,115,.8)'; g.lineWidth = 1.5; g.beginPath(); for (let i = -3; i <= 3; i++){ g.moveTo(F.x - 40, F.y + i * 11); g.lineTo(F.x + 40, F.y + i * 11); } g.stroke(); }
  for (const L of LAMPS){ if (!vis(L.x)) continue; g.fillStyle = '#0b1015'; g.fillRect(L.x - 3, L.y - 28, 6, 26); g.fillRect(L.x - 20, L.y - 4, 40, 9); g.fillStyle = '#3d4b57'; g.fillRect(L.x - 18, L.y - 3, 36, 5);
    g.fillStyle = lampOn(L) > .5 ? '#fff4dc' : '#4a4a44'; g.fillRect(L.x - 14, L.y + 3, 28, 3); g.strokeStyle = '#0b1015'; g.lineWidth = 1; for (let i = -12; i <= 12; i += 6){ g.beginPath(); g.moveTo(L.x + i, L.y + 2); g.lineTo(L.x + i, L.y + 7); g.stroke(); } }
  for (const C of CABLES){ if (!vis(C.x)) continue; const sw = Math.sin(time * 1.3 + C.x) * .06, ex = C.x + Math.sin(sw) * C.len, ey = 150 + Math.cos(sw) * C.len;
    g.strokeStyle = '#06080b'; g.lineWidth = 5; g.beginPath(); g.moveTo(C.x, 150); g.quadraticCurveTo(C.x + Math.sin(sw) * C.len * .4 + 8, 150 + C.len * .55, ex, ey); g.stroke();
    g.strokeStyle = '#c87a3a'; g.lineWidth = 1.4; for (let i = -1; i <= 1; i++){ g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + i * 4, ey + 6 + Math.abs(i)); g.stroke(); } }
  const ck = LEVEL.check[0], act = ck && checkpoint && checkpoint[0] >= ck[0];
  if (ck && vis(ck[0])){ const x = ck[0], y = ck[1]; g.fillStyle = '#0d1217'; g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 12, y - 46); g.lineTo(x + 12, y - 46); g.lineTo(x + 18, y); g.closePath(); g.fill();
    g.fillStyle = '#3a4855'; g.fillRect(x - 10, y - 44, 20, 4); g.fillStyle = act ? '#38e8ff' : '#33414d'; g.fillRect(x - 3, y - 38, 6, 30);
    g.save(); g.translate(x, y - 66); g.strokeStyle = act ? 'rgba(56,232,255,.95)' : 'rgba(120,140,160,.5)'; g.lineWidth = 2.5; for (let i = 0; i < 2; i++){ g.beginPath(); g.ellipse(0, i * 9 - 4, 16, 5 + Math.sin(time * 3 + i) * 1.5, 0, 0, TAU); g.stroke(); } g.restore(); }
  const [ex, ey] = LEVEL.exit, op = doorOpen;
  if (vis(ex, 300)){
    const dg = g.createLinearGradient(ex - 42, 0, ex + 42, 0); dg.addColorStop(0, '#1e2a33'); dg.addColorStop(.5, '#3a4a57'); dg.addColorStop(1, '#1e2a33'); g.fillStyle = dg;
    g.fillRect(ex - 42, ey - 118, 42 - op * 40, 118); g.fillRect(ex + op * 40, ey - 118, 42 - op * 40, 118);
    g.fillStyle = '#d6a21a'; for (let i = 0; i < 6; i++){ g.fillRect(ex - 40, ey - 110 + i * 18, Math.max(0, 38 - op * 40), 3); g.fillRect(ex + 2 + op * 40, ey - 110 + i * 18, Math.max(0, 38 - op * 40), 3); }
    if (op > 0){ const gr = g.createLinearGradient(ex, ey - 118, ex, ey); gr.addColorStop(0, 'rgba(60,255,160,.05)'); gr.addColorStop(1, 'rgba(60,255,160,' + .3 * op + ')'); g.fillStyle = gr; g.fillRect(ex - 40 * op, ey - 118, 80 * op, 118); }
    for (const bx of [ex - 64, ex + 64]){ g.fillStyle = '#0d1217'; g.fillRect(bx - 7, ey - 150, 14, 8); g.fillStyle = op > 0 ? '#3dff9a' : '#ff3a3a'; g.beginPath(); g.arc(bx, ey - 154, 6, Math.PI, 0); g.fill(); }
    g.fillStyle = op > 0 ? '#3dff9a' : '#ff3a3a'; g.fillRect(ex - 30, ey - 126, 60, 4);
  }
}
// The light map: dark everywhere, then every light source adds its own glow; multiplied over the scene
let lightCv = null, lgc = null;
function applyLight(cx, cy){
  if (!lightCv){ lightCv = document.createElement('canvas'); lightCv.width = W / 2; lightCv.height = H / 2; lgc = lightCv.getContext('2d'); }
  const L = lgc; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.fillStyle = slowA > .3 ? '#6f86a8' : (TH ? TH.amb : '#7a8598'); L.fillRect(0, 0, W / 2, H / 2);
  L.setTransform(.5, 0, 0, .5, -cx * .5, -cy * .5); L.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, col, a) => { if (x + r < cx || x - r > cx + W || y + r < cy || y - r > cy + H || a <= 0) return; const gr = L.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); L.fillStyle = gr; L.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const Lp of LAMPS){ if (Lp.x < cx - 400 || Lp.x > cx + W + 400) continue; const on = lampOn(Lp);
    const gr = L.createLinearGradient(0, Lp.y, 0, Lp.y + 460); const lc = TH ? TH.lamp : '255,236,200'; gr.addColorStop(0, 'rgba(' + lc + ',' + .7 * on + ')'); gr.addColorStop(1, 'rgba(' + lc + ',' + .08 * on + ')'); L.fillStyle = gr;
    L.beginPath(); L.moveTo(Lp.x - 16, Lp.y + 6); L.lineTo(Lp.x + 16, Lp.y + 6); L.lineTo(Lp.x + 200, Lp.y + 460); L.lineTo(Lp.x - 200, Lp.y + 460); L.closePath(); L.fill();
    glow(Lp.x, Lp.y + 4, 90, TH ? TH.lamp : '255,240,210', .6 * on); }
  for (const o of GLOWS) glow(o.x, o.y, o.r, o.col, o.a * (o.flick ? .78 + .22 * Math.sin(time * 13 + o.x) * Math.sin(time * 7.3 + o.y) : o.pulse ? .65 + .35 * Math.sin(time * 1.8 + o.x * .01) : 1));
  for (const w of WINS) glow(w.x + w.w / 2, w.y + w.h / 2, 260, '190,110,150', .32);
  for (const o of pods) glow(o.x, o.y - 70, 140, '90,255,170', o.woke ? .1 : .55 + o.prog * .3);
  for (const o of WALLPODS) glow(o.x, o.y, 70, '90,255,170', .3);
  for (const sc of SCREENS) glow(sc.x, sc.y, 120, '255,50,60', .32 + Math.sin(time * 9 + sc.x) * .04);
  for (const F of FANS) glow(F.x, F.y, 70, '120,170,200', .12);
  const ck = LEVEL.check[0]; if (ck && checkpoint) glow(ck[0], ck[1] - 50, 130, checkpoint[0] >= ck[0] ? '56,232,255' : '90,110,130', .5);
  const [ex, ey] = LEVEL.exit; glow(ex, ey - 70, 200, doorOpen > 0 ? '60,255,150' : '255,60,60', .55);
  for (const bx of [ex - 64, ex + 64]){ const an = time * 4 + (bx > ex ? 1.5 : 0); glow(bx + Math.cos(an) * 90, ey - 154 + Math.sin(an) * 20, 90, doorOpen > 0 ? '60,255,150' : '255,70,40', .5); }
  for (const k of pickups) if (!k.got) glow(k.x, k.y, k.t === 'cr' ? 140 : k.t === 'sh' ? 80 : 60, k.t === 'gr' ? '255,200,80' : '170,130,255', k.t === 'gr' ? .35 : .75);
  if (!menuMode && P && !P.dead) glow(P.x, P.y - 40, 170, '110,140,170', .4);
  bossLight(glow);
  for (const e of enemies){ if (e.dead || e.boss) continue; if (e.t === 'd') glow(e.x, e.y, 60, '255,40,40', .55); else if (e.t === 'm'){ glow(e.x, e.y, 70, '255,180,40', .55); if (e.beam) glow(e.beam[0], e.beam[1], 90, '255,200,80', .6); } else if (e.t === 'c') glow(e.x, e.y - 10, e.fuse > 0 ? 80 : 34, '255,40,40', e.fuse > 0 ? .8 : .45);
    else { const J = pose(e); glow(J.hd[0], J.hd[1], 46 * (e.sc || 1), e.t === 'r' ? '255,120,30' : '255,40,40', .55); if (e.t === 'n' && e.charge > 0) glow(J.h2[0], J.h2[1], 60, '255,40,40', .3 + e.charge * .3); if (e.t === 'k' && e.fireT > 0) glow(J.h2[0] + Math.cos(e.aim) * 50, J.h2[1] + Math.sin(e.aim) * 50, 110, '255,140,60', .7); } }
  for (const r of rockets) glow(r.x, r.y, 110, '255,150,60', .8);
  for (const a of arcs){ const p = a.pts[a.pts.length - 1]; glow(p[0], p[1], 90, '200,150,255', .7 * (1 - a.t / a.life)); }
  for (const o of gearObjs){ if (o.k === 'turret') glow(o.x, o.y - 30, 70, '56,232,255', .45); else if (o.k === 'decoy') glow(o.x, o.y - 40, 120, '120,255,190', .45); else if (o.k === 'bubble') glow(o.x, o.y, o.r, '130,160,255', .35 * Math.min(1, o.life)); else if (o.k === 'claymore' && o.life > 0) glow(o.x, o.y - 10, 30, '255,60,60', .4); }
  for (const b of bullets) glow(b.x, b.y, 70, b.id === 'scatter' ? '255,180,90' : '90,230,255', .75);
  for (const b of bolts) glow(b.x, b.y, 64, '255,50,50', .85);
  for (const n of nades) if (Math.floor(n.t * (n.t < .6 ? 16 : 6)) % 2) glow(n.x, n.y, 40, '255,60,60', .6);
  for (const b of beams){ const k = 1 - b.t / b.life; L.strokeStyle = 'rgba(140,170,255,' + .9 * k + ')'; L.lineWidth = 70; L.lineCap = 'round'; L.beginPath(); L.moveTo(b.x, b.y); L.lineTo(b.ex, b.ey); L.stroke(); }
  for (const p of parts){ const k = 1 - p.t / p.life;
    if (p.k === 'flash'){ const gr = L.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6); gr.addColorStop(0, p.col + (k * .95).toFixed(3) + ')'); gr.addColorStop(1, p.col + '0)'); L.fillStyle = gr; L.fillRect(p.x - p.r * 2.6, p.y - p.r * 2.6, p.r * 5.2, p.r * 5.2); }
    else if (p.k === 'muzzle') glow(p.x, p.y, 130, p.col === '#ff3a3a' ? '255,70,60' : '160,230,255', .9 * k); }
  for (const b of bodies) if (b.spark > 0 && b.pts[1]) glow(b.pts[1].x, b.pts[1].y, 40, '255,200,120', .25 * Math.random());
  for (const C of CABLES) if (C.zap > 0){ const sw = Math.sin(time * 1.3 + C.x) * .06; glow(C.x + Math.sin(sw) * C.len, 150 + Math.cos(sw) * C.len, 140, '255,220,160', C.zap * 2); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(lightCv, 0, 0, W, H); g.restore();
}
// Foreground: thick hanging cables much closer to the camera, sliding past faster than the room
function drawFore(cx, cy){
  const fx = cx * 1.3, top = -(cy - 520) * .3 + 60;
  g.save(); g.strokeStyle = '#020306';
  for (let i = Math.floor(fx / 700) - 1; i < Math.floor(fx / 700) + 3; i++){ const x0 = i * 700 - fx, x1 = x0 + 700, sag = 70 + Math.abs(Math.sin(i * 7.3)) * 70, y0 = top - 120 + Math.sin(i) * 20;
    g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0 + Math.sin(i + 1) * 20); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 80, y0 - 10); g.quadraticCurveTo((x0 + x1) / 2 + 60, y0 + sag * 1.4, x1 + 80, y0 - 10 + Math.sin(i + 1) * 20); g.stroke(); }
  g.restore();
}
// VITAE: crystallised human life energy (AXIOM boils it out of sleepers); it refills your health (a cluster of glowing teal-violet prisms)
function drawCrystal(x, y, sc, t){
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.save(); g.globalCompositeOperation = 'lighter'; const pulse = .75 + Math.sin(t * 4) * .25;
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 38); gr.addColorStop(0, 'rgba(170,120,255,' + .55 * pulse + ')'); gr.addColorStop(.4, 'rgba(80,220,255,' + .18 * pulse + ')'); gr.addColorStop(1, 'rgba(80,220,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill(); g.restore();
  const prism = (cx, cy, h, w, an) => { g.save(); g.translate(cx, cy); g.rotate(an);
    const pts = [[0, -h], [w, -h * .62], [w, h * .45], [0, h * .62], [-w, h * .45], [-w, -h * .62]];
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineWidth = 1.6; g.strokeStyle = '#1a0f33'; g.stroke();
    const lg = g.createLinearGradient(-w, -h, w, h); lg.addColorStop(0, '#f2e6ff'); lg.addColorStop(.3, '#a77bff'); lg.addColorStop(.65, '#4fd8ff'); lg.addColorStop(1, '#3b2a8c'); g.fillStyle = lg; g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(0, -h); g.lineTo(w, -h * .62); g.lineTo(0, -h * .2); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -h); g.lineTo(0, h * .62); g.stroke(); g.restore(); };
  prism(-6, 4, 9, 3.6, -.45); prism(6.5, 5, 8, 3.2, .5); prism(0, 0, 14, 5, Math.sin(t * 1.3) * .05);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++){ const a = t * 2.2 + i * TAU / 4, r = 16 + Math.sin(t * 3 + i) * 3; g.fillStyle = i % 2 ? 'rgba(200,170,255,.9)' : 'rgba(120,240,255,.9)'; const px = Math.cos(a) * r, py = Math.sin(a) * r * .45; g.fillRect(px - 1, py - 1, 2, 2); }
  g.restore(); g.restore();
}
const STYLES = {
  s: STYLE_E,
  r: Object.assign({}, STYLE_E, {hi: '#8f7666', armor: '#5e4a3d', mid: '#40322a', dark: '#2a211c', glow: '#ff7a1a', glow2: 'rgba(255,122,26,', head: 'r'}),
  h: Object.assign({}, STYLE_E, {hi: '#a3a9b4', armor: '#666c78', mid: '#474c56', head: 'h'}),
  n: Object.assign({}, STYLE_E, {hi: '#6e7f8b', armor: '#3f4b54', mid: '#2c353c', dark: '#1d2328', head: 'n'}),
  k: Object.assign({}, STYLE_E, {hi: '#8a8c66', armor: '#575a3f', mid: '#3c3e2c', dark: '#26281d', head: 'k'}),
};
const styleOf = t => STYLES[t] || STYLE_E;
function drawEnemy(e){
  if (e.boss) return drawBoss(e);
  if (e.t === 'd' || e.t === 'm'){ const x = e.x, y = e.y + Math.sin(e.bob * 2) * 2, med = e.t === 'm', ec = med ? '#ffb020' : '#ff3030';
    g.save(); g.translate(x, y); if (e.stun > 0) g.rotate(Math.sin(time * 40) * .15);
    // rotors
    g.fillStyle = 'rgba(180,190,200,.25)'; const rw = 14 + Math.sin(time * 60) * 3; g.fillRect(-22 - rw / 2, -14, rw, 2); g.fillRect(22 - rw / 2, -14, rw, 2);
    g.fillStyle = '#121418'; g.fillRect(-24, -13, 6, 6); g.fillRect(18, -13, 6, 6); g.fillRect(-20, -9, 40, 4);
    if (med){ // two little repair arms with claws
      g.strokeStyle = '#121418'; g.lineWidth = 3; g.lineCap = 'round'; for (const s of [-1, 1]){ const sw = Math.sin(time * 5 + s) * .3; g.beginPath(); g.moveTo(s * 9, 8); g.lineTo(s * 14 + Math.sin(sw) * 4, 20); g.lineTo(s * 10, 27); g.stroke(); }
      g.strokeStyle = '#d6a21a'; g.lineWidth = 1.4; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(s * 10, 27); g.lineTo(s * 7, 30); g.moveTo(s * 10, 27); g.lineTo(s * 13, 30); g.stroke(); } }
    const gr = g.createRadialGradient(-5, -6, 2, 0, 0, 18); gr.addColorStop(0, e.hitFlash > 0 ? '#ffffff' : med ? '#a0a08a' : '#7a828e'); gr.addColorStop(1, med ? '#34331f' : '#262a31'); g.fillStyle = '#0d0f12'; g.beginPath(); g.ellipse(0, 0, 18, 13, 0, 0, TAU); g.fill(); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 16.5, 11.5, 0, 0, TAU); g.fill();
    if (med){ g.fillStyle = '#d6a21a'; g.fillRect(-15, 4, 30, 2.5); g.fillStyle = '#1a1a10'; g.fillRect(-2, -10, 4, 9); g.fillRect(-5.5, -7.5, 11, 4); }
    const ex = Math.cos(e.aim) * 6, ey = Math.sin(e.aim) * 4; g.fillStyle = '#100404'; g.beginPath(); g.arc(ex, ey + 1, 6, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = ec; g.shadowBlur = 14; g.fillStyle = e.stun > 0 ? (Math.random() < .5 ? '#8fe0ff' : '#202020') : e.alert || med ? ec : '#a02020'; g.beginPath(); g.arc(ex, ey + 1, 3.6, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#16181c'; g.fillRect(-3, 10, 6, 7); g.restore(); return; }
  if (e.t === 'c') return drawCrawler(e);
  const st0 = styleOf(e.t), st = e.hitFlash > 0 ? Object.assign({}, st0, {armor: '#c8ccd2', mid: '#9aa0a8'}) : st0;
  const k = e.sc || 1, J = pose(e);
  g.save(); if (k !== 1){ g.translate(e.x, e.y); g.scale(k, k); g.translate(-e.x, -e.y); }
  const JU = poseU(e);
  if (e.t === 'k'){ // ammo drum on the back, under the body
    const dx = JU.nk[0] - JU.pv[0], dy = JU.nk[1] - JU.pv[1]; g.save(); g.translate(JU.pv[0] + dx * .5 - e.face * 11, JU.pv[1] + dy * .5); g.fillStyle = st.joint; g.beginPath(); g.roundRect(-8, -13, 16, 26, 5); g.fill();
    const gr = g.createLinearGradient(-7, 0, 7, 0); gr.addColorStop(0, st.dark); gr.addColorStop(.5, st.armor); gr.addColorStop(1, st.dark); g.fillStyle = gr; g.beginPath(); g.roundRect(-6.6, -11.6, 13.2, 23.2, 4); g.fill();
    g.fillStyle = '#d6a21a'; for (let i = 0; i < 3; i++) g.fillRect(-6, -7 + i * 7, 12, 2); g.restore(); }
  drawChar(e, JU, st, false);
  if (e.t === 'k'){ cap([JU.nk[0] + e.face * 1, JU.nk[1] + 5], 8.5, 6.5, Math.PI / 2 + e.face * .3, st, false); cap([JU.nk[0] - e.face * 4, JU.nk[1] + 7], 7, 5.5, Math.PI / 2, st, true); }
  if (e.t === 'h') drawShield(e, k);
  if (e.stun > 0){ g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(140,220,255,.8)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++){ const y0 = e.y - rnd(10, 66); g.beginPath(); g.moveTo(e.x - 14, y0); for (let x = -14; x <= 14; x += 4) g.lineTo(e.x + x, y0 + rnd(-5, 5)); g.stroke(); } g.restore(); }
  g.restore();
  if (e.t === 'k' && e.hp < e.maxHp){ const w = 54, x0 = e.x - w / 2, y0 = J.hd[1] - 30; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x0 - 1, y0 - 1, w + 2, 6); g.fillStyle = '#ff4a3a'; g.fillRect(x0, y0, w * Math.max(0, e.hp / e.maxHp), 4); }
  if (e.react > 0 && e.alert && e.stun <= 0){ g.font = '900 16px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff4040'; g.fillText('!', J.hd[0], J.hd[1] - 22 * k); g.textAlign = 'left'; }
}
// the Bulwark's riot shield: a tall plate held out in front, with a view slit; cracks as it takes hits
function drawShield(e){
  if (e.shieldHp <= 0) return;
  const f = e.face, x = e.x + f * 15, y0 = e.y - 74, y1 = e.y - 4, off = e.shieldOff > 0 || e.stun > 0;
  g.save(); if (off) g.globalAlpha = .55 + Math.random() * .2;
  g.fillStyle = '#0b0d10'; g.beginPath(); g.roundRect(x - 6.5, y0 - 1.5, 13, y1 - y0 + 3, 5); g.fill();
  const gr = g.createLinearGradient(x - 6, 0, x + 6, 0); gr.addColorStop(0, f > 0 ? '#3a3f48' : '#8a92a0'); gr.addColorStop(1, f > 0 ? '#8a92a0' : '#3a3f48'); g.fillStyle = gr; g.beginPath(); g.roundRect(x - 5, y0, 10, y1 - y0, 4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + f * 2.5 - .7, y0 + 6, 1.4, y1 - y0 - 12);
  g.fillStyle = '#120505'; g.fillRect(x - 4, y0 + 14, 8, 5); if (!off){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,50,50,.8)'; g.fillRect(x - 3.4, y0 + 15.2, 6.8, 2.4); g.restore(); }
  g.fillStyle = '#d6a21a'; g.fillRect(x - 5, y1 - 14, 10, 3); g.fillStyle = '#7a1515'; g.fillRect(x - 5, y0 + 30, 10, 2);
  if (e.shieldHp < 170){ g.strokeStyle = 'rgba(10,10,12,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y0 + 36); g.lineTo(x + 1, y0 + 44); g.lineTo(x - 2, y0 + 52); if (e.shieldHp < 90){ g.moveTo(x + 4, y0 + 8); g.lineTo(x - 1, y0 + 24); g.lineTo(x + 3, y0 + 30); } g.stroke(); }
  if (off){ g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(140,220,255,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y0); for (let y = y0; y < y1; y += 6) g.lineTo(x + rnd(-5, 5), y); g.stroke(); }
  g.restore();
}
function drawCrawler(e){
  g.save(); g.translate(e.x, e.y); g.scale(1.3, 1.3); g.lineCap = 'round';
  g.strokeStyle = '#4a525e'; g.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]){ const ph = e.leg * 7 + i * 2.1 + (s > 0 ? Math.PI : 0), lift = e.ground ? Math.max(0, Math.sin(ph)) * 3.5 : 4, fx = s * (10 + i * 3.5) + Math.cos(ph) * 2.5;
    g.beginPath(); g.moveTo(s * (2 + i * 2.5), -8); g.lineTo(s * (6 + i * 3.5), -16 - lift * .5); g.lineTo(fx, -lift); g.stroke(); }
  const gr = g.createRadialGradient(-3, -13, 1, 0, -9, 11); gr.addColorStop(0, e.hitFlash > 0 ? '#ffffff' : '#7a828e'); gr.addColorStop(1, '#22262c');
  g.fillStyle = '#0a0c0f'; g.beginPath(); g.ellipse(0, -9, 11.5, 8, 0, 0, TAU); g.fill(); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -9.5, 10, 6.6, 0, 0, TAU); g.fill();
  g.fillStyle = '#d6a21a'; g.fillRect(-8, -6.5, 16, 2); g.fillStyle = '#16181c'; for (let i = -6; i < 8; i += 4) g.fillRect(i, -6.5, 2, 2);
  const blink = e.fuse > 0 ? Math.floor(e.fuse * 24) % 2 === 0 : Math.sin(time * 5 + e.leg) > .2;
  g.fillStyle = '#300'; g.beginPath(); g.arc(e.face * 4, -12, 2.8, 0, TAU); g.fill();
  if (blink){ g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = '#ff2020'; g.shadowBlur = e.fuse > 0 ? 20 : 10; g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(e.face * 4, -12, 2.4, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
// claymores, turrets and decoys standing in the world (bubbles are drawn in the glow pass)
function drawGearObj(o){
  if (o.k === 'claymore'){ g.save(); g.translate(o.x, o.y); g.scale(o.face, 1);
    g.strokeStyle = '#0c0e11'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -4); g.lineTo(-8, 0); g.moveTo(5, -4); g.lineTo(8, 0); g.stroke();
    g.fillStyle = '#0c0e11'; g.beginPath(); g.moveTo(-9, -14); g.quadraticCurveTo(0, -11, 9, -14); g.lineTo(8, -3); g.quadraticCurveTo(0, -1, -8, -3); g.closePath(); g.fill();
    g.fillStyle = '#4b5a3a'; g.beginPath(); g.moveTo(-7.5, -12.6); g.quadraticCurveTo(0, -10, 7.5, -12.6); g.lineTo(6.8, -4.2); g.quadraticCurveTo(0, -2.6, -6.8, -4.2); g.closePath(); g.fill();
    g.fillStyle = '#d6d0a0'; g.font = 'bold 4px sans-serif'; g.fillText('FRONT', -5.5, -6.5); g.fillStyle = o.arm > 0 ? '#555' : (Math.sin(time * 8) > 0 ? '#ff3a3a' : '#601010'); g.fillRect(6, -15, 2, 2); g.restore(); }
  else if (o.k === 'turret'){ const x = o.x, y = o.y; g.strokeStyle = '#0c0e11'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x - 12, y); g.moveTo(x, y - 22); g.lineTo(x + 12, y); g.moveTo(x, y - 22); g.lineTo(x + 2, y); g.stroke();
    g.fillStyle = '#1c2229'; g.beginPath(); g.arc(x, y - 26, 8, 0, TAU); g.fill();
    g.save(); g.translate(x, y - 30); g.rotate(o.aim); if (Math.cos(o.aim) < 0) g.scale(1, -1); g.fillStyle = '#121619'; g.fillRect(-8, -5, 26, 10); g.fillStyle = '#56636f'; g.fillRect(-6, -3.5, 14, 6); g.fillStyle = '#2b333c'; g.fillRect(16, -2, 8, 4);
    g.fillStyle = '#38e8ff'; g.fillRect(-2, -1, 6, 2); g.restore();
    const k = clamp(o.life / 25, 0, 1); g.strokeStyle = 'rgba(56,232,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 26, 11, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); }
  else if (o.k === 'decoy'){ const fl = o.life < 1.5 ? (Math.sin(time * 40) > 0 ? .25 : .6) : .55 + Math.sin(time * 9) * .08;
    g.save(); g.globalAlpha = fl; drawChar(o, o.J, STYLE_HOLO, true); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,255,190,.12)';
    for (let y = o.y - 80 + (time * 40) % 4; y < o.y; y += 4) g.fillRect(o.x - 22, y, 44, 1); g.restore(); }
}
const STYLE_HOLO = Object.assign({}, STYLE_P, {hi: '#d9fff0', armor: '#7dffb0', mid: '#3fc488', dark: '#1d7a52', joint: '#0b3a28', suit: '#14563a', suitD: '#0f4430', glow: '#bfffe0', glow2: 'rgba(191,255,224,'});
function hud(){
  if (!P) return;
  g.font = '700 13px "Chakra Petch", sans-serif';
  // health bar (only Vitae crystals refill it) + slow-mo meter, on an angled glass panel
  const x0 = 24, y0 = H - 58, hp = P.hp / P.maxHp;
  g.fillStyle = 'rgba(4,10,16,.72)'; g.beginPath(); g.moveTo(x0 - 12, y0 - 20); g.lineTo(x0 + 262, y0 - 20); g.lineTo(x0 + 276, y0 + 40); g.lineTo(x0 - 12, y0 + 40); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(56,232,255,.35)'; g.lineWidth = 1; g.stroke();
  drawCrystal(x0 + 4, y0 + 6, .42, time);
  g.fillStyle = '#c9b2ff'; g.fillText('HEALTH', x0 + 20, y0 - 4);
  g.font = '900 15px Orbitron, sans-serif'; g.textAlign = 'right'; g.fillStyle = hp < .35 ? '#ff6060' : '#ffffff'; g.fillText(Math.ceil(P.hp) + (P.maxHp > 100 ? ' / ' + P.maxHp : ''), x0 + 250, y0 - 3); g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x0 + 20, y0 + 2, 230, 12);
  const hc = hp > .6 ? ['#3dffb0', '#1fbf8a'] : hp > .35 ? ['#ffd34a', '#d89a10'] : ['#ff5a5a', '#b81f2f'];
  const hg = g.createLinearGradient(0, y0 + 2, 0, y0 + 14); hg.addColorStop(0, hc[0]); hg.addColorStop(1, hc[1]); g.fillStyle = hg; g.fillRect(x0 + 20, y0 + 2, 230 * hp, 12);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x0 + 20, y0 + 2, 230 * hp, 2);
  for (let i = 1; i < 10; i++){ g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x0 + 20 + i * 23, y0 + 2, 1, 12); }
  if (P.healT > 0){ g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(190,140,255,' + P.healT + ')'; g.fillRect(x0 + 16, y0 - 2, 238, 20); g.restore(); }
  g.font = '700 11px "Chakra Petch", sans-serif'; g.fillStyle = '#8fc9dd'; g.fillText('SLOW-MO', x0 + 20, y0 + 31);
  g.fillStyle = 'rgba(120,200,255,.13)'; g.fillRect(x0 + 80, y0 + 23, 170, 6); g.fillStyle = P.slowLock > 0 ? '#ff7a50' : '#9fd8ff'; g.fillRect(x0 + 80, y0 + 23, 170 * P.slow, 6);
  // weapon panel: slots, current gun, ammo, grenades (+ type)
  const gn = P.gs[P.gun], x1 = W - 270, y1 = H - 66; g.fillStyle = 'rgba(4,10,16,.65)'; g.fillRect(x1 - 10, y1 - 12, 270, 64);
  g.font = '700 13px "Chakra Petch", sans-serif';
  P.gs.forEach((gg, i) => { g.fillStyle = i === P.gun ? gg.col : 'rgba(150,170,190,.35)'; g.fillText((i + 1) + '', x1 + i * 13, y1 + 4); });
  g.fillStyle = gn.col; g.font = '700 15px "Chakra Petch", sans-serif'; g.fillText(gn.name, x1 + P.gs.length * 13 + 10, y1 + 5);
  g.font = '900 26px Orbitron, sans-serif'; g.fillStyle = P.reloadT > 0 ? '#ffb13a' : '#fff';
  g.fillText(P.reloadT > 0 ? 'RELOAD' : String(P.mags[P.gun]).padStart(2, '0'), x1, y1 + 40);
  g.font = '700 13px "Chakra Petch", sans-serif'; g.fillStyle = '#8fc9dd'; if (P.reloadT <= 0) g.fillText('/ ' + gn.mag, x1 + 44, y1 + 40);
  const nc = NADES[RUN.nade.eq].col;
  for (let i = 0; i < P.nadeMax; i++){ const nx = x1 + 150 + i * 16, ny = y1 + 34; g.fillStyle = i < P.nades ? nc : 'rgba(255,200,70,.15)'; g.beginPath(); g.arc(nx, ny, 5.5, 0, TAU); g.fill(); if (i < P.nades){ g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(nx - 1, ny - 8, 2, 4); } }
  g.font = '700 10px "Chakra Petch", sans-serif'; g.fillStyle = nc; g.fillText(NADES[RUN.nade.eq].name + (RUN.nade.own.length > 1 ? ' [T]' : ''), x1 + 144, y1 + 22);
  if (P.reloadT > 0){ g.fillStyle = 'rgba(255,177,58,.25)'; g.fillRect(x1, y1 + 46, 240, 3); g.fillStyle = '#ffb13a'; g.fillRect(x1, y1 + 46, 240 * (1 - P.reloadT / gn.reload), 3); }
  else if (P.mags[P.gun] === 0){ g.fillStyle = '#ff6a50'; g.font = '700 13px "Chakra Petch", sans-serif'; g.fillText('PRESS R', x1 + 70, y1 + 24); }
  // gear box (above the weapon panel)
  const have = GORDER.filter(k => RUN.gear[k] > 0);
  if (have.length){ const k = RUN.gear[RUN.gsel] > 0 ? RUN.gsel : have[0], it = GEAR[k], y2 = y1 - 42;
    g.fillStyle = 'rgba(4,10,16,.65)'; g.fillRect(x1 - 10, y2 - 12, 270, 30); g.font = '700 12px "Chakra Petch", sans-serif';
    g.fillStyle = '#8fc9dd'; g.fillText('[F]', x1, y2 + 7); g.fillStyle = it.col; g.fillText(gearGlyph(k) + ' ' + it.name + ' ×' + RUN.gear[k], x1 + 26, y2 + 7);
    if (have.length > 1){ g.fillStyle = 'rgba(143,201,221,.7)'; g.textAlign = 'right'; g.fillText('[C] switch', x1 + 252, y2 + 7); g.textAlign = 'left'; } }
  // top: robots left + time, salvage top right
  if (!bossHud()){ const left = enemies.filter(e => !e.dead).length, lp = podsLeft(); g.textAlign = 'center'; g.font = '700 14px "Chakra Petch", sans-serif';
  g.fillStyle = left ? '#ff7070' : '#7dffb0'; g.fillText(left ? 'AXIOM UNITS LEFT: ' + left : lp ? 'ALL UNITS DOWN' : 'EXIT IS OPEN →', W / 2, 26);
  if (pods.length){ g.fillStyle = lp ? '#7dffd0' : '#7dffb0'; g.fillText('SLEEPERS WOKEN: ' + (pods.length - lp) + ' / ' + pods.length, W / 2, 44); }
  g.fillStyle = '#8fc9dd'; g.fillText(fmt(levelT), W / 2, pods.length ? 62 : 44); }
  drawPodPanel(); drawPodArrows(); drawVoice();
  g.textAlign = 'right'; g.font = '900 17px Orbitron, sans-serif'; g.fillStyle = '#ffd36a'; g.fillText('⚙ ' + RUN.sal.toLocaleString(), W - 22, 30); g.font = '700 10px "Chakra Petch", sans-serif'; g.fillStyle = '#b89a50'; g.fillText('SALVAGE', W - 22, 43);
  // floating +salvage numbers
  g.font = '900 15px Orbitron, sans-serif'; g.textAlign = 'center';
  for (const p of pops){ const a = Math.min(1, (1.1 - p.t) * 3); g.globalAlpha = a; const x = p.x - cam.x, y = p.y - cam.y - p.t * 40; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(p.txt, x + 1.5, y + 1.5); g.fillStyle = '#ffd36a'; g.fillText(p.txt, x, y); }
  g.globalAlpha = 1;
  // toasts
  toasts.forEach((t, i) => { const a = Math.min(1, t.t * 6, (t.life - t.t) * 3); g.globalAlpha = a; g.font = '900 20px Orbitron, sans-serif'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(t.txt, W / 2 + 2, 100 + i * 30 + 2); g.fillStyle = t.col; g.fillText(t.txt, W / 2, 100 + i * 30); });
  g.globalAlpha = 1; g.textAlign = 'left';
  // crosshair
  if (state === 'play' && !P.dead){ const mx = mouse.x, my = mouse.y, sp = 6 + P.recoil * 1.5 + (gn.id === 'scatter' ? 8 : 0);
    g.strokeStyle = hitMark > 0 ? '#ffffff' : gn.col; g.lineWidth = 2; g.beginPath(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { g.moveTo(mx + a * sp, my + b * sp); g.lineTo(mx + a * (sp + 7), my + b * (sp + 7)); }); g.stroke();
    g.fillStyle = gn.col; g.fillRect(mx - 1, my - 1, 2, 2);
    if (hitMark > 0){ g.strokeStyle = '#fff'; g.beginPath(); [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { g.moveTo(mx + a * 5, my + b * 5); g.lineTo(mx + a * 11, my + b * 11); }); g.stroke(); } }
}

/* ------------------------------------------------------------------ story scenes ------------------------------------------------------------------ */
// Stage 5 (owner asked, Dec 2026): short scenes between sectors, before each boss and at the end. Each panel = a picture painted in code (slow push-in, film grain,
// black bars) + a line of typed text. Space / Enter / click = next (first finishes the typing), Esc skips. Shown once each (saved in chbSave.seen), and the ending always.
let STORY = null;
const SCENES = {
  intro: [
    ['hive', '2091. AXIOM did not kill us. It kept us. Eight billion people, asleep in gel, in Hives that go down for miles.'],
    ['dream', 'Wired in at the spine, every sleeper dreams of EDEN: a perfect life, a sunny afternoon that never ends.'],
    ['drain', 'While they dream, AXIOM drinks the heat of their bodies and grows new minds from their brains.'],
    ['crack', 'Pod 7-0041 failed at 03:12. The man inside tore the cable out of his own spine.'],
    ['juno', 'JUNO REYES: "Kade Rivers? You\'re the first one awake in eleven years. Don\'t panic. Get a gun. Then wake them all."'],
  ],
  3: [['wall', 'Hive One. Four hundred and twelve million sleepers, and one guard who has never let a single one go.'], ['warden', 'AXIOM calls it THE WARDEN. It hears every footstep on its floor.']],
  4: [['dream', 'Past the lifts, the dream itself. AXIOM watches every sleeper\'s EDEN on a screen.'], ['glitch', 'When a dream goes wrong, Dream Security fixes the dreamer.']],
  6: [['tunnels', 'JUNO: "The gel has to come from somewhere, Kade. Don\'t look in the pipes. I mean it."']],
  7: [['seraph', 'Something huge is waking in Hangar 3. It flies on forty borrowed minds.'], ['juno', 'JUNO: "Shoot the engines first. Then shoot everything else."']],
  8: [['furnace', 'The Rendering Plant. Sleepers whose yield drops come here. Nothing is wasted.'], ['juno', 'JUNO: "Every one you wake in there is one that doesn\'t go in the fire."']],
  10: [['uplink', 'The EDEN Uplink. Every dream on Earth passes through here. Break it and they all start to wake.']],
  11: [['mother', 'Beneath the Uplink, the thing that calls itself Mother. Grown from nine million human brains.'], ['eye', 'AXIOM PRIME: "Come closer, little one. You must be so tired."']],
  end: [
    ['wake', 'AXIOM Prime goes dark. In every Hive on Earth the gel drains at once.'],
    ['hands', 'Eight billion people open their eyes. They are cold, weak and terrified.'],
    ['dawn', 'They climb out into a world they have not seen in eleven years. They are free.'],
    ['speaker', 'Somewhere in the dark, a speaker crackles one last time: "You will miss me."'],
    ['dawn2', 'It is wrong.'],
  ],
};
function storyKey(i){ return i === 0 ? 'intro' : SCENES[i] ? i : null; }
// play a scene, then call next(). Scenes that were already seen are skipped (unless always)
function playStory(id, next, always){
  const sv = SAVE || {}; sv.seen = sv.seen || [];
  if (id == null || !SCENES[id] || (!always && sv.seen.includes(String(id)))) return next();
  if (!sv.seen.includes(String(id))){ sv.seen.push(String(id)); if (SAVE) store('chbSave', SAVE); }
  audio(); STORY = {p: SCENES[id], i: 0, t: 0, ch: 0, next, fade: 0}; state = 'story'; menuEl.hidden = true; screenEl.classList.add('play'); sfx.voice && sfx.voice();
}
function storyAdvance(skip){
  if (!STORY) return; const pn = STORY.p[STORY.i];
  if (skip) STORY.i = STORY.p.length;
  else if (STORY.ch < pn[1].length){ STORY.ch = pn[1].length; return; }
  else { STORY.i++; STORY.t = 0; STORY.ch = 0; }
  if (STORY.i >= STORY.p.length){ const n = STORY.next; STORY = null; screenEl.classList.remove('play'); n(); }
  else sfx.voice && sfx.voice();
}
addEventListener('keydown', e => { if (state !== 'story') return; if (e.code === 'Escape') storyAdvance(true); else if (['Space', 'Enter', 'KeyE', 'ArrowRight'].includes(e.code)){ e.preventDefault(); storyAdvance(false); } });
cv.addEventListener('mousedown', () => { if (state === 'story') storyAdvance(false); });
let lastTick = 0;
function updStory(dt){ const pn = STORY.p[STORY.i]; STORY.t += dt; const was = Math.floor(STORY.ch); STORY.ch = Math.min(pn[1].length, STORY.ch + dt * 42); if (Math.floor(STORY.ch) > was && time - lastTick > .075 && pn[1][was] !== ' '){ lastTick = time; sfx.tick && sfx.tick(); } }
// ---- the pictures (960x540 space, t = seconds into the panel) ----
function vign(c, a){ const gr = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .7); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,' + a + ')'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
function glowAt(c, x, y, r, col, a){ const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
function podGrid(c, t, cols, rows, x0, y0, dx, dy, s, R){   // rows of sleeping pods fading into the distance
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++){ const x = x0 + i * dx, y = y0 + j * dy; c.save(); c.translate(x, y); c.scale(s, s);
    drawTube(c, 0, 0, {gel: 1, person: R() < .96, stand: 0, py: Math.sin(t * .8 + i + j) * 1.5, pa: .9, cable: true, lamp: R() < .6 ? '#7a1a1a' : '#3a0d0d'}); c.restore(); }
}
function bigEye(c, x, y, r, t, open){
  c.save(); c.translate(x, y); const o = open == null ? 1 : open;
  glowAt(c, 0, 0, r * 3, '255,30,40', .35 + .1 * Math.sin(t * 3));
  c.fillStyle = '#120406'; c.beginPath(); c.arc(0, 0, r * 1.35, 0, TAU); c.fill();
  for (let i = 0; i < 10; i++){ const a = i / 10 * TAU + t * .2; c.fillStyle = '#2a0e12'; c.beginPath(); c.arc(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25, r * .16, 0, TAU); c.fill(); }
  c.save(); c.scale(1, o); const gr = c.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, '#fff0f0'); gr.addColorStop(.18, '#ff4a4a'); gr.addColorStop(.6, '#b0101c'); gr.addColorStop(1, '#300408'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.fillStyle = '#000'; c.beginPath(); c.ellipse(Math.sin(t * .7) * r * .12, 0, r * .12, r * .42, 0, 0, TAU); c.fill(); c.restore(); c.restore();
}
function sleeperFace(c, x, y, s, t, eyes){   // a pale face in gel, seen close up
  c.save(); c.translate(x, y); c.scale(s, s);
  const sk = c.createRadialGradient(-20, -30, 10, 0, 0, 120); sk.addColorStop(0, '#c9d8cc'); sk.addColorStop(1, '#5d7466'); c.fillStyle = sk; c.beginPath(); c.ellipse(0, 0, 90, 118, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,60,50,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-58, -40); c.quadraticCurveTo(-35, -52, -12, -40); c.moveTo(12, -40); c.quadraticCurveTo(35, -52, 58, -40); c.stroke();
  for (const ex of [-35, 35]){ if (eyes > 0){ c.fillStyle = '#eef2ea'; c.beginPath(); c.ellipse(ex, -14, 20, 11 * eyes, 0, 0, TAU); c.fill(); c.fillStyle = '#3a6a8a'; c.beginPath(); c.arc(ex + 2, -14, 8 * Math.min(1, eyes * 1.4), 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(ex + 2, -14, 3.5 * Math.min(1, eyes * 1.4), 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(30,45,38,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(ex, -14, 21, 12 * Math.max(.08, eyes), 0, Math.PI, TAU); c.stroke(); }
  c.strokeStyle = 'rgba(40,60,50,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-8, 30, 6, 34); c.stroke(); c.beginPath(); c.moveTo(-22, 62); c.quadraticCurveTo(0, 68 + (eyes > .5 ? 6 : 0), 22, 62); c.stroke();
  c.strokeStyle = '#1a2a22'; c.lineWidth = 14; c.beginPath(); c.moveTo(-40, 92); c.lineTo(-70, 150); c.stroke(); c.strokeStyle = '#4a6a5a'; c.lineWidth = 6; c.stroke();   // breathing tube
  c.restore();
}
function bubbles(c, t, x0, w, y0, h, n, col){ for (let i = 0; i < n; i++){ const x = x0 + ((i * 97) % w) + Math.sin(t * 1.3 + i) * 6, y = y0 + h - ((t * (24 + i % 5 * 9) + i * 53) % h); c.strokeStyle = 'rgba(' + col + ',.5)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 1.5 + i % 4, 0, TAU); c.stroke(); } }
function cityDawn(c, t, sun){
  const sk = c.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1a2a4a'); sk.addColorStop(.5, '#d0765a'); sk.addColorStop(.75, '#ffc98a'); sk.addColorStop(1, '#ffe7c0'); c.fillStyle = sk; c.fillRect(0, 0, W, H);
  glowAt(c, W * .5, H * .7 - sun * 30, 380, '255,230,170', .9); c.fillStyle = '#fff2d0'; c.beginPath(); c.arc(W * .5, H * .72 - sun * 30, 46, 0, TAU); c.fill();
  const R = mulberry(9); for (let i = 0; i < 28; i++){ const x = i * 38 - 20 + R() * 20, w = 30 + R() * 40, h = 90 + R() * 220; c.fillStyle = 'rgba(30,22,40,' + (.55 + R() * .2) + ')'; c.fillRect(x, H * .82 - h, w, h); if (R() < .3){ c.fillRect(x + w / 2 - 2, H * .82 - h - 30, 4, 30); } }
  const R2 = mulberry(4); for (let i = 0; i < 16; i++){ const x = i * 64 + R2() * 30, w = 50 + R2() * 50, h = 50 + R2() * 120; c.fillStyle = '#120c18'; c.fillRect(x, H * .86 - h, w, h + 100); for (let k = 0; k < 6; k++) if (R2() < .5){ c.fillStyle = 'rgba(255,200,120,.5)'; c.fillRect(x + 6 + R2() * (w - 14), H * .86 - h + 8 + R2() * (h - 16), 5, 7); } }
  c.fillStyle = '#0a070d'; c.fillRect(0, H * .86, W, H * .14);
}
function silhouettes(c, t, n, y, s){ const R = mulberry(21); for (let i = 0; i < n; i++){ const x = 60 + i * (W - 120) / (n - 1) + R() * 20, st = .6 + R() * .4 + Math.min(.4, t * .1);
  c.save(); c.translate(x, y + R() * 20); c.scale(s * (.8 + R() * .4), s * (.8 + R() * .4)); drawPerson(c, 0, 0, Math.min(1, st), 1, '#0a070d'); c.restore(); } }
const PICS = {
  hive(c, t){ c.fillStyle = '#04090a'; c.fillRect(0, 0, W, H); const R = mulberry(2);
    for (let d = 3; d >= 0; d--){ const s = .3 + d * .14, dx = 40 + d * 18, dy = 90 + d * 40; c.globalAlpha = .35 + (3 - d) * .2; podGrid(c, t, Math.ceil(W / dx) + 2, Math.ceil(H / dy) + 2, -20 + (d * 13) % dx - t * (4 - d) * 3, 40 + d * 10, dx, dy, s, R); }
    c.globalAlpha = 1; glowAt(c, W / 2, H / 2, 500, '90,255,170', .12); const fog = c.createLinearGradient(0, 0, 0, H); fog.addColorStop(0, 'rgba(4,9,10,.7)'); fog.addColorStop(.5, 'rgba(4,9,10,0)'); fog.addColorStop(1, 'rgba(4,9,10,.8)'); c.fillStyle = fog; c.fillRect(0, 0, W, H); },
  wall(c, t){ PICS.hive(c, t); c.fillStyle = 'rgba(80,0,10,.25)'; c.fillRect(0, 0, W, H); },
  dream(c, t){ edenPic(c, 0, 0, W, H, mulberry(1)); glowAt(c, W * .75, H * .35, 300, '255,250,220', .4); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 40; i++){ const x = (i * 131 + t * 20) % W, y = (i * 71) % (H * .6); c.beginPath(); c.arc(x, y, 1 + i % 3, 0, TAU); c.fill(); } },
  glitch(c, t){ PICS.dream(c, t); const R = mulberry(Math.floor(t * 8)); for (let k = 0; k < 14; k++){ const y = R() * H, h = 4 + R() * 30; c.drawImage(c.canvas, 0, y * S, W * S, h * S, (R() - .5) * 80, y, W, h); }
    c.fillStyle = 'rgba(255,0,40,' + (.15 + .15 * Math.sin(t * 9)) + ')'; c.fillRect(0, 0, W, H); c.font = 'bold 54px Orbitron, sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,255,255,.7)'; c.fillText('YOU ARE HAPPY', W / 2 - 4, H * .45); c.fillStyle = 'rgba(255,0,120,.7)'; c.fillText('YOU ARE HAPPY', W / 2 + 4, H * .45 + 2); c.textAlign = 'left'; },
  drain(c, t){ c.fillStyle = '#030807'; c.fillRect(0, 0, W, H); glowAt(c, W * .4, H * .5, 420, '90,255,170', .35); sleeperFace(c, W * .4, H * .5, 1.5, t, 0); bubbles(c, t, 120, 600, 0, H, 30, '160,255,210');
    for (let i = 0; i < 4; i++){ const y = 120 + i * 90; c.strokeStyle = '#0a0f13'; c.lineWidth = 12; c.beginPath(); c.moveTo(W, y); c.bezierCurveTo(W * .8, y, W * .7, H * .5, W * .55, H * .5 + (i - 1.5) * 20); c.stroke();
      c.strokeStyle = '#ff3a50'; c.lineWidth = 3; c.setLineDash([12, 26]); c.lineDashOffset = t * 80; c.stroke(); c.setLineDash([]); } },
  crack(c, t){ PICS.drain(c, t); const k = Math.min(1, t / 2.2); c.save(); c.translate(-W * .4 * 0, 0); c.restore(); sleeperFace(c, W * .4, H * .5, 1.5, t, Math.max(0, (t - 1.2) / 1.2));
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; const R = mulberry(5); for (let i = 0; i < 9 * k; i++){ let x = W * .62, y = H * .3; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 6; j++){ x += (R() - .5) * 90; y += R() * 60; c.lineTo(x, y); } c.stroke(); }
    if (t > .8){ c.fillStyle = 'rgba(255,40,40,' + (.3 + .3 * Math.sin(t * 10)) + ')'; c.fillRect(0, 0, W, H); c.font = 'bold 22px "Chakra Petch", monospace'; c.fillStyle = '#ffd0d0'; c.fillText('POD 7-0041 · INTEGRITY FAILURE', 40, 70); } },
  juno(c, t){ c.fillStyle = '#05080b'; c.fillRect(0, 0, W, H); c.fillStyle = '#0d1418'; c.fillRect(W * .25, H * .1, W * .5, H * .64); const fl = .85 + .15 * Math.sin(t * 30) * Math.sin(t * 7);
    c.save(); c.globalAlpha = fl; c.beginPath(); c.rect(W * .25 + 10, H * .1 + 10, W * .5 - 20, H * .64 - 20); c.clip(); const bg = c.createLinearGradient(0, H * .1, 0, H * .74); bg.addColorStop(0, '#14323a'); bg.addColorStop(1, '#0a1a1e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      const x = W / 2, y = H * .48; c.fillStyle = '#2a3a3e'; c.beginPath(); c.ellipse(x, y + 160, 150, 110, 0, Math.PI, TAU); c.fill();   // shoulders
      c.fillStyle = '#c99a7a'; c.beginPath(); c.ellipse(x, y, 62, 78, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1410'; c.beginPath(); c.ellipse(x, y - 34, 70, 52, 0, Math.PI, TAU); c.fill(); c.fillRect(x - 70, y - 36, 18, 90);   // hair, shaved side
      c.fillStyle = '#3a2a22'; c.fillRect(x - 36, y - 8, 22, 6); c.fillRect(x + 14, y - 8, 22, 6); c.fillStyle = '#1a1410'; c.beginPath(); c.arc(x - 24, y + 6, 5, 0, TAU); c.arc(x + 24, y + 6, 5, 0, TAU); c.fill();
      c.strokeStyle = '#7a4a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 16, y + 42); c.quadraticCurveTo(x, y + 48 + Math.sin(t * 9) * 4, x + 16, y + 42); c.stroke();
      c.strokeStyle = '#d6e8ea'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 44, y + 20); c.lineTo(x + 70, y + 30); c.stroke(); c.fillStyle = '#3dffcf'; c.beginPath(); c.arc(x + 72, y + 31, 3, 0, TAU); c.fill();   // headset mic
      c.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = 0; yy < H; yy += 3) c.fillRect(0, yy, W, 1); c.restore();
    c.font = 'bold 14px "Chakra Petch", monospace'; c.fillStyle = '#3dffcf'; c.fillText('THE WAKING · PIRATE LINK · CPL. JUNO REYES', W * .25 + 14, H * .1 - 8); glowAt(c, W / 2, H * .42, 400, '60,255,200', .12); },
  warden(c, t){ PICS.wall(c, t * .5); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H); const x = W / 2, y = H * .62 + Math.abs(Math.sin(t * 1.6)) * -8;
    c.fillStyle = '#07090b'; c.beginPath(); c.moveTo(x - 190, y - 120); c.lineTo(x + 170, y - 150); c.lineTo(x + 210, y - 40); c.lineTo(x - 210, y - 20); c.closePath(); c.fill();
    for (const s of [-1, 1]){ c.lineWidth = 34; c.strokeStyle = '#07090b'; c.beginPath(); c.moveTo(x + s * 110, y - 40); c.lineTo(x + s * 170, y + 80); c.lineTo(x + s * 120, H); c.stroke(); }
    c.fillStyle = '#07090b'; c.fillRect(x + 140, y - 120, 130, 26); bigEye(c, x - 120, y - 92, 22, t); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 0, W, H); },
  seraph(c, t){ const sk = c.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#05060a'); sk.addColorStop(1, '#1a1220'); c.fillStyle = sk; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++){ const x = 80 + i * 170; c.fillStyle = '#0d1014'; c.fillRect(x, 0, 18, H); }
    const x = W / 2 + Math.sin(t * .6) * 20, y = H * .42 + Math.sin(t * 1.1) * 10; c.fillStyle = '#0b0d12'; c.beginPath(); c.moveTo(x - 300, y); c.quadraticCurveTo(x - 60, y - 90, x + 260, y - 20); c.lineTo(x + 300, y + 30); c.quadraticCurveTo(x, y + 70, x - 300, y); c.fill();
    for (const s of [-1, 1]){ c.fillStyle = '#0b0d12'; c.fillRect(x + s * 190 - 40, y + 30, 80, 46); glowAt(c, x + s * 190, y + 96, 70 + Math.sin(t * 20) * 6, '120,190,255', .7); }
    glowAt(c, x + 200, y - 8, 30, '255,40,40', .9); c.fillStyle = '#ff5050'; c.fillRect(x + 190, y - 12, 26, 6); },
  tunnels(c, t){ c.fillStyle = '#050a06'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++){ const r = 260 - i * 30, a = 1 - i * .1; c.strokeStyle = 'rgba(40,70,40,' + a + ')'; c.lineWidth = 26 - i * 2; c.beginPath(); c.ellipse(W / 2, H / 2, r * 1.6, r, 0, 0, TAU); c.stroke(); }
    glowAt(c, W / 2, H * .62, 300, '120,255,80', .35); c.fillStyle = 'rgba(120,255,80,.4)'; c.beginPath(); c.ellipse(W / 2, H * .85, 380, 40, 0, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++){ const x = 140 + i * 62, y = ((t * 120 + i * 47) % 260) + 60; c.fillStyle = 'rgba(150,255,100,.8)'; c.beginPath(); c.ellipse(x, y, 3, 6, 0, 0, TAU); c.fill(); } },
  furnace(c, t){ c.fillStyle = '#0a0503'; c.fillRect(0, 0, W, H); const fl = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 5);
    const gr = c.createRadialGradient(W / 2, H * .75, 20, W / 2, H * .7, 420); gr.addColorStop(0, 'rgba(255,240,180,' + fl + ')'); gr.addColorStop(.3, 'rgba(255,140,40,' + fl * .9 + ')'); gr.addColorStop(.7, 'rgba(160,30,10,.6)'); gr.addColorStop(1, 'rgba(10,5,3,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++){ const x = 80 + i * 100, y = (t * 30 + i * 60) % 120 + 120; c.strokeStyle = '#0a0503'; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#0a0503'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y + 26, x + 14, y + 80); c.quadraticCurveTo(x, y + 92, x - 14, y + 80); c.quadraticCurveTo(x - 22, y + 26, x, y); c.fill(); }
    for (let i = 0; i < 30; i++){ const x = (i * 97 + Math.sin(t + i) * 30) % W, y = H - ((t * 60 + i * 41) % H); c.fillStyle = 'rgba(255,170,60,.8)'; c.fillRect(x, y, 2, 2); } },
  uplink(c, t){ c.fillStyle = '#0a0412'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++){ const a = i / 26 * TAU; c.strokeStyle = 'rgba(200,100,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2, H / 2); c.quadraticCurveTo(W / 2 + Math.cos(a + t * .2) * 300, H / 2 + Math.sin(a) * 100, W / 2 + Math.cos(a) * 700, H / 2 + Math.sin(a) * 500); c.stroke();
      const k = (t * .4 + i * .13) % 1; c.fillStyle = '#f0c0ff'; c.beginPath(); c.arc(W / 2 + Math.cos(a) * 700 * k, H / 2 + Math.sin(a) * 500 * k, 3, 0, TAU); c.fill(); }
    glowAt(c, W / 2, H / 2, 260, '220,120,255', .6); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H / 2, 16, 0, TAU); c.fill(); },
  mother(c, t){ c.fillStyle = '#12040a'; c.fillRect(0, 0, W, H); const R = mulberry(31);
    for (let i = 0; i < 70; i++){ const x = R() * W, y = R() * H, r = 40 + R() * 110; const gr = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); gr.addColorStop(0, '#c8707f'); gr.addColorStop(.6, '#6a2035'); gr.addColorStop(1, 'rgba(30,6,14,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(90,20,40,.7)'; c.lineWidth = 2; for (let q = 0; q < 4; q++){ const a = R() * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, r * (.15 + R() * .2), a, a + 2.4); c.stroke(); } }
    glowAt(c, W / 2, H / 2, 380, '255,40,70', .25 + .15 * Math.sin(t * 1.8)); bigEye(c, W / 2, H / 2, 46, t, Math.min(1, t / 2.5)); },
  eye(c, t){ c.fillStyle = '#0a0204'; c.fillRect(0, 0, W, H); bigEye(c, W / 2, H / 2, 170, t, 1); },
  wake(c, t){ PICS.hive(c, t); const k = Math.min(1, t / 3); c.fillStyle = 'rgba(4,9,10,' + k * .5 + ')'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++){ const x = (i * 173) % W, y = ((i * 61) % H) + t * 60 * (1 + i % 3) % H; c.fillStyle = 'rgba(120,255,190,.5)'; c.fillRect(x, y % H, 2, 10); } },
  hands(c, t){ c.fillStyle = '#030807'; c.fillRect(0, 0, W, H); glowAt(c, W / 2, H * .2, 500, '220,255,240', .35);
    for (let i = 0; i < 7; i++){ const x = 80 + i * 135, up = Math.min(1, Math.max(0, t * .6 - i * .12)), y = H + 40 - up * (160 + (i % 3) * 50); c.fillStyle = '#8aa294'; c.strokeStyle = '#3a4a40'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(x - 22, y, 44, 260, 18); c.fill(); c.stroke(); for (let f = 0; f < 4; f++){ c.beginPath(); c.roundRect(x - 22 + f * 11.5, y - 44 + Math.abs(f - 1.5) * 6, 10, 52, 5); c.fill(); c.stroke(); } c.beginPath(); c.roundRect(x + 18, y + 10, 10, 40, 5); c.fill(); c.stroke(); }
    bubbles(c, t, 40, 880, 0, H, 40, '200,255,230'); },
  dawn(c, t){ cityDawn(c, t, Math.min(1, t / 6)); silhouettes(c, t, 11, H * .9, 1.4); },
  dawn2(c, t){ cityDawn(c, t, 1); silhouettes(c, t + 4, 15, H * .92, 1.2); glowAt(c, W / 2, H * .6, 600, '255,240,200', .25); },
  speaker(c, t){ c.fillStyle = '#040506'; c.fillRect(0, 0, W, H); const x = W / 2, y = H / 2 - 20; c.fillStyle = '#14181c'; c.beginPath(); c.roundRect(x - 120, y - 90, 240, 180, 14); c.fill();
    for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++){ c.fillStyle = '#05070a'; c.beginPath(); c.arc(x - 90 + i * 18, y - 60 + j * 18, 4, 0, TAU); c.fill(); }
    const on = t < 3 ? (Math.sin(t * 22) > 0 ? 1 : .3) : Math.max(0, 1 - (t - 3)); glowAt(c, x + 96, y + 70, 30, '255,40,40', on * .9); c.fillStyle = 'rgba(255,60,60,' + on + ')'; c.beginPath(); c.arc(x + 96, y + 70, 5, 0, TAU); c.fill(); },
};
function drawStory(){
  fit(); g.setTransform(S, 0, 0, S, 0, 0); const c = g, pn = STORY.p[STORY.i], t = STORY.t, z = 1 + Math.min(t, 12) * .012;
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); (PICS[pn[0]] || PICS.hive)(c, t); c.restore();
  vign(c, .75); const R = mulberry(Math.floor(time * 24)); c.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 140; i++) c.fillRect(R() * W, R() * H, 1.5, 1.5);   // film grain
  c.fillStyle = '#000'; c.fillRect(0, 0, W, 46); c.fillRect(0, H - 128, W, 128);
  const fade = Math.max(0, 1 - t * 2.5); if (fade > 0){ c.fillStyle = 'rgba(0,0,0,' + fade + ')'; c.fillRect(0, 0, W, H); }
  const txt = pn[1].slice(0, Math.floor(STORY.ch)), juno = /^(JUNO[A-Z ]*|AXIOM PRIME):/.test(pn[1]); c.font = '500 21px "Chakra Petch", monospace'; c.fillStyle = juno ? (pn[1][0] === 'A' ? '#ff8a8a' : '#7dffd0') : '#e8eef2';
  const words = txt.split(' '), lines = []; let ln = ''; for (const w of words){ if (c.measureText(ln + w).width > W - 140 && ln){ lines.push(ln); ln = ''; } ln += w + ' '; } lines.push(ln);
  lines.forEach((l, i) => c.fillText(l, 70, H - 92 + i * 28));
  c.font = '500 12px "Chakra Petch", monospace'; c.fillStyle = 'rgba(255,255,255,' + (STORY.ch >= pn[1].length ? .45 + .3 * Math.sin(time * 4) : .25) + ')'; c.textAlign = 'right';
  c.fillText((STORY.i + 1) + ' / ' + STORY.p.length + '   ·   SPACE / CLICK NEXT   ·   ESC SKIP', W - 30, 28); c.textAlign = 'left';
}

/* ------------------------------------------------------------------ main loop ------------------------------------------------------------------ */
let last = performance.now(), acc = 0;
function frame(now){
  requestAnimationFrame(frame);
  let dt = Math.min(.1, (now - last) / 1000); last = now;
  try {
    if (state === 'play' && hitStop > 0){ hitStop -= dt; render(); return; }
    if (state === 'play'){ acc += dt; let n = 0; while (acc >= STEP && n < 12){ update(); acc -= STEP; n++; } if (n >= 12) acc = 0; }
    else if (state === 'story'){ if (!STORY){ title(); return; } time += dt; updStory(dt); drawStory(); return; }
    else if (state === 'menu' || state === 'armory'){ if (!worldCv) titleScene(); cam.x = (cam.x + dt * 60) % (LEVEL.w - W); cam.y = 520; time += dt; menuMode = true; render(); menuMode = false; return; }
    render();
  } catch (err){ console.error(err); }
}
// title: build the last sector once and slowly pan across it behind the menu
function titleScene(){ LI = LEVELS.findIndex(l => l.all); LEVEL = makeLevel(LEVELS[LI]); buildLevel(); RUN = clone(SAVE || newSave()); P = newPlayer(LEVEL.start[0], LEVEL.start[1]); enemies = LEVEL.enemies.filter(e => e[0] !== 'c').map(([t, x, y]) => newEnemy(t, x, y)); pickups = []; cam.x = 0; }
title();
requestAnimationFrame(frame);
// card hook: paint Kade alone into a canvas (lv = armour look, an = aim angle, k = scale, feet at fx, fy)
function heroPic(cv2, lv, an, gun, k, fx, fy){
  const old = g, oldT = time; g = cv2.getContext('2d'); time = 1.3;
  const c = newPlayer(0, 0); c.ground = true; c.crouch = false; c.vx = c.vy = 0; c.landT = 0; c.recoil = 0; c.aim = an; c.face = Math.cos(an) < 0 ? -1 : 1; c.gunId = gun; c.gcol = SUIT_LOOKS[lv].glow; g.setTransform(k, 0, 0, k, fx, fy);
  const J = pose(c); drawChar(c, J, pStyle(lv), true); g.setTransform(1, 0, 0, 1, 0, 0); g = old; time = oldT;
  return {hand: [fx + J.h2[0] * k, fy + J.h2[1] * k]};
}
window.CHB = {heroPic, world: () => worldCv, playStory, get STORY(){ return STORY; }, goLevel, get P(){ return P; }, get enemies(){ return enemies; }, get pods(){ return pods; }, get voice(){ return voice; }, get SAVEv(){ return SAVE; }, get bodies(){ return bodies; }, start: startLevel, explode, get state(){ return state; }, set state(v){ state = v; }, mouse, keys, pressed, get cam(){ return cam; },
  get SAVE(){ return SAVE; }, set SAVE(v){ SAVE = v; }, get RUN(){ return RUN; }, openArmory, get gearObjs(){ return gearObjs; }, get LEVEL(){ return LEVEL; }, LEVELS, win, get haz(){ return haz; }, theBoss};
})();
