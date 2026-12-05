const LEVELS = [
 {"name":"First Steps",
   "hint":"Roll the obelisk onto the glowing pit and stand it upright to drop it in.",
  "rows":[
   " ...",
   " G..",
   "S..."]},
 {"name":"Turning Over",
   "hint":"Lying down, the obelisk covers two tiles. Both must stay on the stone.",
  "rows":[
   " ..",
   "...",
   "SG.",
   "..."]},
 {"name":"Standing Stones",
   "hint":"Dark stone pillars never move, and nothing can roll through them. Find a way around.",
  "rows":[
   "..",
   "..#",
   "...",
   ".GS",
   "#.."]},
 {"name":"Narrow Ledge",
   "hint":"Think about which way the obelisk is lying before you start down a narrow path.",
  "rows":[
   "G ...",
   "...S.",
   "...."]},
 {"name":"Thin Ice",
   "hint":"Cracked tiles are fragile. They break if the obelisk stands upright on them, so lie it down to cross.",
  "rows":[
   "..F",
   ".G.",
   "...",
   " S."]},
 {"name":"Press Start",
   "hint":"Round gold switches open and close the bridges with the same colour rim whenever anything touches them.",
  "rows":[
   "  ..",
   " ...",
   " 1..",
   " ..",
   "GSa"
  ],
  "links":{"1":"a"}},
 {"name":"Through the Slot",
   "hint":"Glowing portals come in pairs. Lie the obelisk flat right across one and it comes out of the other.",
  "rows":[
   "PPG",
   "",
   "",
   "            P",
   "           .P",
   "           ..",
   "          S..",
   "         ....",
   "         ..."
  ],
  "portals":[[[12,3],[12,4]],[[0,0],[1,0]]]},
 {"name":"Switchback",
   "hint":"No tricks here, just a winding route. Count your rolls.",
  "rows":[
   "G...S..",
   "     ..",
   "     ....",
   "      ...",
   "       .."]},
 {"name":"Crumbling Steps",
   "hint":"More cracked tiles. Plan where the obelisk stands up.",
  "rows":[
   "     ...",
   "     ...",
   "    .F..",
   "    ..",
   "S...G."]},
 {"name":"Heavy Metal",
   "hint":"Gold X switches only work when the obelisk stands upright on them.",
  "rows":[
   " X",
   " .",
   "...",
   "...",
   " ..aG",
   " S.."
  ],
  "links":{"X":"a"}},
 {"name":"Far Shore",
   "hint":"A portal, and cracked tiles waiting on the far side.",
  "rows":[
   "          P",
   "          P",
   "          .",
   "        .GF",
   "        ...",
   "        ...",
   "P  ...",
   "P  ..S",
   ".....F"
  ],
  "portals":[[[0,6],[0,7]],[[10,0],[10,1]]]},
 {"name":"Pillared Hall",
   "hint":"Pillars and cracked tiles together. Choose each turn carefully.",
  "rows":[
   "     ..#",
   "     F..",
   " ..F .S.",
   "G......#",
   " ..F.."]},
 {"name":"Twin Paths",
   "hint":"The tile with two gold squares splits the obelisk into twin halves that always move together, with a gap between them. Drop both halves into the two pits at the same moment.",
  "rows":[
   "        W",
   "        .",
   "        S",
   "        .",
   "     ....",
   "      ...",
   "  .......",
   " ....",
   "G.G."
  ],
  "twin":{"W":[[5,4],[7,4]]}},
 {"name":"Out of the Way",
   "hint":"Cream stone cubes can be moved. Press 2, press Tab or click a cube to roll it, then press 1 to go back to the obelisk.",
  "rows":[
   "...",
   "S...",
   " ....",
   "  .h.",
   "    .",
   "    G"]},
 {"name":"Two Keys",
   "hint":"Two switches and two bridges. Each switch only works the bridge with its own colour.",
  "rows":[
   " a.G",
   " .S.",
   "...",
   "...",
   "1."
  ],
  "links":{"1":"a"}},
 {"name":"Fill the Gap",
   "hint":"The square hole is a socket. Roll a stone cube into it and it becomes a stepping stone for the obelisk.",
  "rows":[
   " .OG",
   " ..",
   " ..",
   " ...",
   "..S.",
   ". ..",
   "h"]},
 {"name":"The Long Way Round",
   "hint":"A longer island with no shortcuts. Look for the one orientation that fits.",
  "rows":[
   "    .S",
   "   ...",
   " .....",
   " G..",
   "  .",
   "  .",
   "  .",
   "...",
   "..."]},
 {"name":"Divided",
   "hint":"The ÷ tile splits the obelisk into two cubes you move one at a time. Bring them side by side to join them up again.",
  "rows":[
   "     T.G",
   "   ..S..",
   "   .",
   "   .",
   "....",
   ".",
   "..."
  ],
  "tele":{"T":[[0,6],[2,6]]}},
 {"name":"Gold Rush",
   "hint":"A round switch and an X switch. Remember which one needs the obelisk standing.",
  "rows":[
   "    ...",
   "    ..X",
   "    ...",
   " 1....",
   "  G",
   "  .",
   "..S",
   "c.a"
  ],
  "links":{"1":"a",
   "X":"c"}},
 {"name":"Gatekeeper",
   "hint":"A bridge stands between you and the portal.",
  "rows":[
   "        .1",
   "        ..",
   "        .PP",
   "",
   "     aG.",
   "     ..S",
   "   .....",
   "P...",
   "P..."
  ],
  "links":{"1":"a"},"portals":[[[9,2],[10,2]],[[0,7],[0,8]]]},
 {"name":"Twin Pillars",
   "hint":"The twin halves stop dead if either one would hit a pillar.",
  "rows":[
   "  ...G",
   "#....",
   ".. ...S.",
   "..  .G .",
   ".....",
   " .......",
   " .W    ."
  ],
  "twin":{"W":[[7,3],[7,6]]}},
 {"name":"Shattered",
   "hint":"Split cubes are light enough to cross cracked tiles. The whole obelisk is not, when standing.",
  "rows":[
   "   .   ..",
   "   ... .",
   "..T. ...",
   "..",
   "FF",
   "..",
   "..",
   "G.S"
  ],
  "tele":{"T":[[3,0],[8,0]]}},
 {"name":"Stonemason",
   "hint":"A stone cube blocks the way, and pillars limit where it can go.",
  "rows":[
   "   #",
   " ...",
   " .G.",
   " ...",
   "S .#",
   "...",
   "h.."]},
 {"name":"Cracked Foundations",
   "hint":"Fill the socket, but mind the cracked tiles on the way.",
  "rows":[
   "   ..F..GO",
   "..F.S  .F.",
   "..h.    F.",
   "..."]},
 {"name":"Colour Code",
   "hint":"Two switches, two bridges and fragile stone.",
  "rows":[
   "..    G",
   ".S.  2a",
   ".......",
   ".F..1b"
  ],
  "links":{"1":"a",
   "2":"b"}},
 {"name":"Weight of Worlds",
   "hint":"Stand on the X to open the way, then find the portal.",
  "rows":[
   "     ......",
   "     ...  ..",
   "     ...  ..",
   "     P     X",
   "     P",
   "",
   "",
   "  S..",
   "P....",
   "PG..a"
  ],
  "links":{"X":"a"},"portals":[[[5,3],[5,4]],[[0,8],[0,9]]]},
 {"name":"Mirror Bridge",
   "hint":"The twin halves need a bridge, and only the obelisk can open it.",
  "rows":[
   "       ..",
   "       ..",
   "   .S......W",
   ".....",
   ". .",
   "...aG",
   ".1..",
   ".",
   "....G"
  ],
  "links":{"1":"a"},"twin":{"W":[[3,2],[3,5]]}},
 {"name":"Two Stones",
   "hint":"Two sockets and two stone cubes. Which one goes where?",
  "rows":[
   "   .O.",
   "   ...",
   " ...O.",
   " .. G",
   "h..",
   "..",
   "..h",
   "..S"]},
 {"name":"Parallel Lines",
   "hint":"A maze of parallel paths for the twin halves.",
  "rows":[
   "       ...",
   "      .. .",
   ".G  ...  .",
   ". ...  ...",
   "...   ....",
   ".G  .... .",
   ". ...   #.",
   "... .   ..",
   "    W..F..",
   "      ...",
   "      ..S"
  ],
  "twin":{"W":[[9,4],[9,7]]}},
 {"name":"Apart Together",
   "hint":"Split the obelisk, press the switch with a cube, then bring the halves back together.",
  "rows":[
   "   .    ..",
   "  ....a..",
   "..T     ..",
   "S.       .",
   ".G       .1",
   "...",
   "...",
   " .."
  ],
  "links":{"1":"a"},"tele":{"T":[[3,0],[9,0]]}},
 {"name":"Rift",
   "hint":"Portals, bridges and cracked stone, all on one island.",
  "rows":[
   "          P",
   "          P",
   "          .",
   "          .",
   "          ..",
   "          .S..",
   "a..       .....",
   ".G.         ...1",
   "F..",
   "PP"
  ],
  "links":{"1":"a"},"portals":[[[10,0],[10,1]],[[0,9],[1,9]]]},
 {"name":"The Weighing",
   "hint":"Split cubes can't press the X. Plan when the obelisk is whole.",
  "rows":[
   ".X..",
   "....",
   "S. .",
   "a  .",
   "   .",
   " G..",
   "T..."
  ],
  "links":{"X":"a"},"tele":{"T":[[0,3],[3,0]]}},
 {"name":"Homecoming",
   "hint":"The last island. Every switch, every crack. The gate home is waiting.",
  "rows":[
   " ...2.c",
   "G..  ..",
   "     ..",
   "     .F. ...",
   "     .SF ..b",
   "      X...",
   "      ...."
  ],
  "links":{"2":"b",
   "X":"c"}}
];

/* ================= Bloxorium: a rolling-block puzzle ================= */
const $ = id => document.getElementById(id);
const cv = $('bx'), cx = cv.getContext('2d');
const DIRS = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
const KEYMAP = {ArrowRight: 'R', d: 'R', ArrowLeft: 'L', a: 'L', ArrowDown: 'D', s: 'D', ArrowUp: 'U', w: 'U'};
const SOFT = '1234', HEAVY = 'XYZ';
const GROUP_COLOR = {a: '#4dd0b8', b: '#ff7aa8', c: '#ffd23f', d: '#8fd14f'};
const EL = 33 * Math.PI / 180, SN = Math.sin(EL), CS = Math.cos(EL);   // camera elevation: 90 would be straight down
const YAW = 17 * Math.PI / 180, YS = Math.sin(YAW), YC = Math.cos(YAW); // the board is turned a little, like in Bloxorz
const TH = 0.25;                                                         // tile thickness
let CX = 0, CY = 0, DIST = 20, cam = [0, 0, 0];                           // board centre, camera distance, camera position

let lvl = 0, def, tile, mask, tele, start, bits, state, moves, hist, status, anim, pending, vis, fallCell, msgUntil, scale, offX, offY, W, H;
try { lvl = Math.min(LEVELS.length - 1, Math.max(0, +localStorage.getItem('bloxoriumLevel') || 0)); } catch (e) {}

/* @@RULES-START: pure game rules, shared with the level solver (.preview tools read this part) */
const SOFT_K = '1234', HEAVY_K = 'XYZ';
const K = (x, y) => x + ',' + y;
const cellsOfB = (o, x, y) => o === 0 ? [[x, y]] : o === 1 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]];
const DIRV = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
function rollB(o, x, y, d){
  if (o === 0) return {R: [1, x + 1, y], L: [1, x - 2, y], D: [2, x, y + 1], U: [2, x, y - 2]}[d];
  if (o === 1) return {R: [0, x + 2, y], L: [0, x - 1, y], D: [1, x, y + 1], U: [1, x, y - 1]}[d];
  return {D: [0, x, y + 2], U: [0, x, y - 1], R: [2, x + 1, y], L: [2, x - 1, y]}[d];
}
/* turns a level definition into a fast lookup:
   rows use ' ' nothing, '.' stone, 'S' start, 'G' goal pit, 'F' fragile, '1'-'4' round switches, 'X','Y','Z' heavy switches,
   'a'-'d' bridges, 'T' split tile, 'W' twin tile, 'P' portal, '#' stone pillar, 'h' movable stone cube, 'O' socket hole */
function compile(def){
  const L = {tile: new Map(), pillar: new Set(), helpers: [], mask: {}, tele: {}, twin: {}, portals: [], start: null};
  def.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ' ') return;
    if (ch === 'S'){ L.start = [x, y]; ch = '.'; }
    if (ch === '#'){ L.pillar.add(K(x, y)); ch = '.'; }
    if (ch === 'h'){ L.helpers.push([x, y]); ch = '.'; }
    L.tile.set(K(x, y), ch);
  }));
  for (const [sw, gs] of Object.entries(def.links || {})) L.mask[sw] = [...gs].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  L.tele = def.tele || {}; L.twin = def.twin || {}; L.portals = def.portals || [];
  L.open = [...(def.open || '')].reduce((m, g) => m | (1 << (g.charCodeAt(0) - 97)), 0);
  L.H = def.rows.length; L.W = Math.max(...def.rows.map(r => r.length));
  return L;
}
const initial = L => ({m: {k: 'b', o: 0, x: L.start[0], y: L.start[1]}, h: L.helpers.map(([x, y]) => [x, y, 0]), b: L.open});
const cloneSt = st => ({m: st.m.k === 'b' ? {...st.m} : {k: st.m.k, p: st.m.p.map(c => c.slice())}, h: st.h.map(h => h.slice()), b: st.b});
const mainCells = m => m.k === 'b' ? cellsOfB(m.o, m.x, m.y) : m.p;
/* is there floor here for something to rest on? */
function solid(L, st, x, y, b){
  const ch = L.tile.get(K(x, y));
  if (ch === undefined) return false;
  if (ch >= 'a' && ch <= 'd') return !!((b >> (ch.charCodeAt(0) - 97)) & 1);
  if (ch === 'O') return st.h.some(h => h[2] && h[0] === x && h[1] === y);   // a socket is only floor once a stone cube fills it
  return true;
}
/* is this cell taken by a pillar or a stone cube that is sitting on the floor? */
function taken(L, st, x, y, skipHelper){
  if (L.pillar.has(K(x, y))) return true;
  return st.h.some((h, i) => !h[2] && i !== skipHelper && h[0] === x && h[1] === y);
}
function press(L, cells, standing, b){
  for (const [x, y] of cells){ const ch = L.tile.get(K(x, y)); if (SOFT_K.includes(ch) || (HEAVY_K.includes(ch) && standing)) b ^= L.mask[ch] || 0; }
  return b;
}
/* after switches flip, is everything still standing on something? */
function supported(L, st){
  if (!mainCells(st.m).every(c => solid(L, st, c[0], c[1], st.b))) return 'm';
  for (let i = 0; i < st.h.length; i++){ const h = st.h[i]; if (!h[2] && !solid(L, st, h[0], h[1], st.b)) return 'h' + i; }
  return null;
}
/* the pieces you can control right now: 'm' (the obelisk, or both twin halves), 'c0'/'c1' (split cubes), 'h0', 'h1'... (stone cubes) */
function pieces(st){
  const out = st.m.k === 's' ? ['c0', 'c1'] : ['m'];
  st.h.forEach((h, i) => { if (!h[2]) out.push('h' + i); });
  return out;
}
const fail = (st, who, extra) => ({kind: 'fall', st, who, ...extra});
/* one move. Returns null if the move isn't possible (something is in the way), otherwise {kind: 'ok'|'fall'|'win', st, ev...} */
function move(L, st, who, d){
  const [dx, dy] = DIRV[d], m = st.m;
  if (who === 'm' && m.k === 'b'){
    const [o2, x2, y2] = rollB(m.o, m.x, m.y, d), cs = cellsOfB(o2, x2, y2);
    if (cs.some(c => taken(L, st, c[0], c[1], -1))) return null;
    const ns = {m: {k: 'b', o: o2, x: x2, y: y2}, h: st.h, b: st.b};
    if (!cs.every(c => solid(L, st, c[0], c[1], st.b))) return fail(ns, 'm');
    const ch0 = L.tile.get(K(x2, y2));
    if (o2 === 0 && ch0 === 'F') return fail(ns, 'm', {fragile: [x2, y2]});
    ns.b = press(L, cs, o2 === 0, st.b);
    const sup = supported(L, ns); if (sup) return fail(ns, sup);
    if (o2 === 0){
      if (ch0 === 'G') return {kind: 'win', st: ns};
      const spawn = L.tele[ch0] || L.twin[ch0];
      if (spawn){                                                      // the halves must land on plain floor that is free
        const ok = spawn.every(c => solid(L, ns, c[0], c[1], ns.b) && L.tile.get(K(c[0], c[1])) !== 'G' && !taken(L, ns, c[0], c[1], -1));
        if (!ok) return null;
        const p = spawn.map(c => c.slice());
        return L.tele[ch0] ? {kind: 'ok', st: {m: {k: 's', p}, h: ns.h, b: ns.b}, split: ns.m} : {kind: 'ok', st: {m: {k: 't', p}, h: ns.h, b: ns.b}, twin: ns.m};
      }
    } else {
      for (let i = 0; i < L.portals.length; i++){                     // lying flat right across a portal: through it goes
        const pa = L.portals[i];
        if (pa.every(c => cs.some(q => q[0] === c[0] && q[1] === c[1]))){
          const pb = L.portals[i ^ 1], o3 = pb[0][1] === pb[1][1] ? 1 : 2;
          const out = {k: 'b', o: o3, x: Math.min(pb[0][0], pb[1][0]), y: Math.min(pb[0][1], pb[1][1])};
          if (cellsOfB(o3, out.x, out.y).some(c => taken(L, ns, c[0], c[1], -1))) break;
          return {kind: 'ok', st: {m: out, h: ns.h, b: ns.b}, portal: {from: ns.m, to: out}};
        }
      }
    }
    return {kind: 'ok', st: ns};
  }
  if (who === 'm' && m.k === 't'){                                    // twin halves always move together
    const np = m.p.map(c => [c[0] + dx, c[1] + dy]);
    if (np.some(c => taken(L, st, c[0], c[1], -1))) return null;
    const ns = {m: {k: 't', p: np}, h: st.h, b: st.b};
    if (!np.every(c => solid(L, st, c[0], c[1], st.b))) return fail(ns, 'm');
    ns.b = press(L, np, false, st.b);
    const sup = supported(L, ns); if (sup) return fail(ns, sup);
    const inPit = np.map(c => L.tile.get(K(c[0], c[1])) === 'G');
    if (inPit[0] && inPit[1]) return {kind: 'win', st: ns};
    if (inPit[0] || inPit[1]) return fail(ns, 'm');
    return {kind: 'ok', st: ns};
  }
  if (who === 'c0' || who === 'c1'){                                  // split cubes roll one at a time and join up when side by side
    const a = +who[1], ps = m.p.map(c => c.slice()), n = [ps[a][0] + dx, ps[a][1] + dy];
    if ((n[0] === ps[1 - a][0] && n[1] === ps[1 - a][1]) || taken(L, st, n[0], n[1], -1)) return null;
    ps[a] = n;
    const ns = {m: {k: 's', p: ps}, h: st.h, b: st.b};
    if (!solid(L, st, n[0], n[1], st.b) || L.tile.get(K(n[0], n[1])) === 'G') return fail(ns, who);
    ns.b = press(L, [n], false, st.b);
    const sup = supported(L, ns); if (sup) return fail(ns, sup === 'm' ? who : sup);
    const [p, q] = ps;
    if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1){
      const mm = p[1] === q[1] ? {k: 'b', o: 1, x: Math.min(p[0], q[0]), y: p[1]} : {k: 'b', o: 2, x: p[0], y: Math.min(p[1], q[1])};
      return {kind: 'ok', st: {m: mm, h: ns.h, b: ns.b}, merged: ns.m};
    }
    return {kind: 'ok', st: ns};
  }
  if (who[0] === 'h'){                                                 // a stone cube: rolls one square, can plug a socket hole
    const i = +who.slice(1), h = st.h[i]; if (!h || h[2]) return null;
    const n = [h[0] + dx, h[1] + dy];
    if (taken(L, st, n[0], n[1], i) || mainCells(m).some(c => c[0] === n[0] && c[1] === n[1])) return null;
    const ch = L.tile.get(K(n[0], n[1]));
    if (ch !== undefined && 'GPTW'.includes(ch)) return null;        // stone cubes don't fit in pits or portals
    const nh = st.h.map(q => q.slice()); nh[i] = [n[0], n[1], 0];
    const ns = {m: st.m, h: nh, b: st.b};
    if (ch === 'O' && !st.h.some(q => q[2] && q[0] === n[0] && q[1] === n[1])){ nh[i][2] = 1; return {kind: 'ok', st: ns, fill: i}; }
    if (!solid(L, st, n[0], n[1], st.b)) return fail(ns, who);
    ns.b = press(L, [n], false, st.b);
    const sup = supported(L, ns); if (sup) return fail(ns, sup);
    return {kind: 'ok', st: ns};
  }
  return null;
}
function stKey(st){
  const m = st.m;
  const mk = m.k === 'b' ? `b${m.o},${m.x},${m.y}` : m.k === 's' ? 's' + m.p.map(c => c.join(',')).sort().join(';') : 't' + m.p.map(c => c.join(',')).join(';');
  return mk + '|' + st.h.map(h => h.join(',')).sort().join(';') + '|' + st.b;
}
/* breadth-first search: the fewest moves to win (choosing which piece to move is free) */
function solve(L, limit = 3e6){
  const s0 = initial(L), seen = new Map([[stKey(s0), null]]), q = [s0]; let head = 0;
  while (head < q.length){
    const st = q[head++], k = stKey(st);
    for (const who of pieces(st)) for (const d of 'UDLR'){
      const r = move(L, st, who, d); if (!r || r.kind === 'fall') continue;
      const k2 = stKey(r.st); if (seen.has(k2)) continue;
      seen.set(k2, [k, who, d]);
      if (r.kind === 'win'){
        const path = []; let c = k2; while (seen.get(c)){ const [pk, w, dd] = seen.get(c); path.unshift([w, dd]); c = pk; }
        return {len: path.length, path, states: seen.size};
      }
      if (seen.size > limit) return {len: -1, states: seen.size, capped: true};
      q.push(r.st);
    }
  }
  return {len: -1, states: seen.size};
}
/* @@RULES-END */

/* ---------- level state ---------- */
const key = K;
const isBridge = ch => ch >= 'a' && ch <= 'd';
let LV, ctl = 'm';                                                   // the compiled level, and which piece the arrow keys move
function load(n){
  lvl = n; def = LEVELS[n]; LV = compile(def); tile = LV.tile; tele = LV.tele;
  state = initial(LV); ctl = 'm';
  vis = {}; for (let i = 0; i < 4; i++) vis['abcd'[i]] = (state.b >> i) & 1;
  moves = 0; hist = []; status = 'play'; anim = null; pending = null; fallCell = null;
  H = LV.H; W = LV.W;
  $('bwin').hidden = true; $('bhint').textContent = def.hint; $('btitle').textContent = def.name;
  try { localStorage.setItem('bloxoriumLevel', n); } catch (e) {}
  resize(); ui();
}
/* the controllable pieces, in label order: the obelisk (or its two split cubes) first, then the stone cubes */
const controls = () => pieces(state);
function fixCtl(){ const ps = controls(); if (!ps.includes(ctl)) ctl = ps[0]; }function ui(){
  $('bl').textContent = `${lvl + 1}/${LEVELS.length}`; $('bm').textContent = moves;
  $('bprev').disabled = lvl === 0; $('bnext').disabled = lvl === LEVELS.length - 1;
  $('bundo').disabled = !hist.length || status !== 'play';
}
function resize(){
  const w = Math.min(cv.parentElement.clientWidth || 900, 1000), h = Math.round(w * 0.62), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const k of tile.keys()){ const [x, y] = k.split(',').map(Number); a0 = Math.min(a0, x); a1 = Math.max(a1, x + 1); b0 = Math.min(b0, y); b1 = Math.max(b1, y + 1); }
  CX = (a0 + a1) / 2; CY = (b0 + b1) / 2; DIST = 9 + Math.max(a1 - a0, b1 - b0) * 1.15;
  cam = [CX - YS * DIST * CS, CY + YC * DIST * CS, DIST * SN];
  offX = 0; offY = 0; scale = 1;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const k of tile.keys()){
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const z of [-TH - .3, 2.3]){
      const p = P3(x + dx, y + dy, z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
  }
  scale = Math.min(70, (w - 60) / (x1 - x0), (h - 40) / (y1 - y0));
  offX = w / 2 - (x0 + x1) / 2 * scale; offY = h / 2 - (y0 + y1) / 2 * scale; cv.dataset.w = w; cv.dataset.h = h;
}
window.addEventListener('resize', () => { if (tile) resize(); });

/* ---------- 3D helpers ---------- */
function P3(X, Y, Z){
  const px = X - CX, py = Y - CY;
  const u = px * YC + py * YS, dy = -px * YS + py * YC;          // turn the board, then tilt the camera down onto it
  const v = dy * SN - Z * CS, w = dy * CS + Z * SN, f = DIST / (DIST - w);
  return [offX + u * f * scale, offY + v * f * scale];
}
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function shade(hex, n, extra = 1){
  const L = [.45, .25, .85], f = .5 + .5 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
  const [r, g, b] = hexRGB(hex).map(v => Math.min(255, Math.round(v * f * extra)));
  return `rgb(${r},${g},${b})`;
}
function polygon(pts, fill, stroke, alpha = 1){
  cx.globalAlpha = alpha; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath();
  if (fill){ cx.fillStyle = fill; cx.fill(); }
  if (stroke){ cx.strokeStyle = stroke; cx.lineWidth = 1.2; cx.lineJoin = 'round'; cx.stroke(); }
  cx.globalAlpha = 1;
}
const FACES = [[[1, 3, 7, 5], [1, 0, 0]], [[0, 4, 6, 2], [-1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[0, 2, 3, 1], [0, 0, -1]]];
const boxVerts = b => { const v = []; for (let i = 0; i < 8; i++) v.push([i & 1 ? b[3] : b[0], i & 2 ? b[4] : b[1], i & 4 ? b[5] : b[2]]); return v; };
function rotPoint(p, b, d, th, vec){
  const [dx, dy] = DIRS[d]; const px = dx > 0 ? b[3] : dx < 0 ? b[0] : 0, py = dy > 0 ? b[4] : dy < 0 ? b[1] : 0;
  const along = vec ? p[0] * dx + p[1] * dy : (p[0] - px) * dx + (p[1] - py) * dy, z = p[2];
  const a2 = along * Math.cos(th) + z * Math.sin(th), z2 = -along * Math.sin(th) + z * Math.cos(th);
  return [p[0] + (a2 - along) * dx, p[1] + (a2 - along) * dy, z2];
}
/* ---------- the block: a pitch-black body with an iridescent sheen that ripples over every face ---------- */
let frameNow = 0;
const loadImg = src => { const i = new Image(); i.src = src; return i; };
const IMG = {cracks: loadImg('img/cracks.png'), marble: loadImg('img/marble.jpg'), gold: loadImg('img/gold.jpg'), clouds: loadImg('img/clouds.jpg')};
const ready = im => im && im.complete && im.naturalWidth > 0;
function greyed(src){                                                        // the beige cracked-stone picture, turned marble grey
  const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height;
  const g = c.getContext('2d'); g.filter = 'grayscale(1) brightness(.92)'; g.drawImage(src, 0, 0);
  g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(214,216,220)'; g.fillRect(0, 0, c.width, c.height); return c;
}
let CRACKS = null;
const cracksImg = () => CRACKS || (ready(IMG.cracks) ? (CRACKS = greyed(IMG.cracks)) : null);

/* iridescent colour: the hue flows across the block's edges and slowly shifts with time */
const hueAt = p => ((p[0] * 47 + p[1] * 61 + p[2] * 83 + frameNow * .012) % 360 + 360) % 360;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/* every few seconds a faint rainbow ripple spreads slowly across one of the block's faces */
const ripples = []; let nextRipple = 0;
function updateRipples(now){
  if (now > nextRipple){ ripples.push({k: Math.floor(Math.random() * 6), u: .2 + Math.random() * .6, v: .2 + Math.random() * .6, t0: now, dur: 4200}); nextRipple = now + 1600 + Math.random() * 3200; }
  while (ripples.length && now - ripples[0].t0 > ripples[0].dur) ripples.shift();
}
function rippleFace(f, a){
  for (const r of ripples){
    if (r.k !== f.k) continue;
    const t = (frameNow - r.t0) / r.dur; if (t < 0 || t > 1) continue;
    const L1 = dist3(f.vs[1], f.vs[0]), L3 = dist3(f.vs[3], f.vs[0]), p = f.pts;
    if (L1 < .05 || L3 < .05) continue;
    cx.save(); pathOf(p); cx.clip();
    cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]); cx.scale(1 / L1, 1 / L3);   // units are now block units on this face
    const R = .12 + ease(t) * 1.7, fade = Math.sin(t * Math.PI), cxu = r.u * L1, cyu = r.v * L3;
    [[300, 0], [200, .1], [55, .2]].forEach(([h, off]) => {
      const rr = R - off; if (rr <= 0) return;
      cx.beginPath(); cx.arc(cxu, cyu, rr, 0, 7);
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,68%,${.07 * fade * a})`; cx.lineWidth = .2; cx.stroke();
      cx.strokeStyle = `hsla(${(h + frameNow * .02) % 360},100%,72%,${.2 * fade * a})`; cx.lineWidth = .055; cx.stroke();
    });
    cx.restore();
  }
}
function drawBox(b, color, opt = {}){
  const {d, th = 0, dz = 0, alpha = 1, glow = false, scaleIn = 1, dim = false} = opt;
  let verts = boxVerts(b);
  if (scaleIn !== 1){ const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; verts = verts.map(v => [c[0] + (v[0] - c[0]) * scaleIn, c[1] + (v[1] - c[1]) * scaleIn, c[2] + (v[2] - c[2]) * scaleIn]); }
  if (th) verts = verts.map(v => rotPoint(v, b, d, th, false));
  verts = verts.map(v => [v[0], v[1], v[2] + dz]);
  const faces = FACES.map(([idx, n], k) => {
    const nn = th ? rotPoint(n, b, d, th, true) : n;
    const vs = idx.map(i => verts[i]); const c = vs.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]);
    const to = [cam[0] - c[0], cam[1] - c[1], cam[2] - c[2]];
    return {k, idx, vs, nn, pts: vs.map(v => P3(v[0], v[1], v[2])), facing: nn[0] * to[0] + nn[1] * to[1] + nn[2] * to[2], depth: -(to[0] * to[0] + to[1] * to[1] + to[2] * to[2])};
  }).filter(f => f.facing > 1e-6).sort((p, q) => p.depth - q.depth);
  const mul = dim ? .55 : 1;
  cx.save(); cx.globalAlpha = alpha;
  if (opt.style){ stoneBox(faces, verts, b, opt); cx.restore(); return; }
  faces.forEach(f => {                                                     // pitch black faces, a hair lighter on top so the shape still reads
    const lit = Math.max(0, f.nn[0] * .45 + f.nn[1] * .25 + f.nn[2] * .85), v = 3 + 9 * lit | 0;
    polygon(f.pts, `rgb(${v},${v},${v + 3})`, null, alpha);
    rippleFace(f, alpha * mul);
  });
  const seen = new Set(), edges = [];                                       // each visible edge once, so shared edges aren't drawn twice
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j);
    if (!seen.has(id)){ seen.add(id); edges.push([verts[i], verts[j]]); }
  }));
  cx.lineCap = 'butt';
  edges.forEach(([a3, b3]) => {                                            // one thin, crisp iridescent line per edge: no glow, no corner dots
    const a2 = P3(a3[0], a3[1], a3[2]), b2 = P3(b3[0], b3[1], b3[2]), m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2, (a3[2] + b3[2]) / 2];
    const g = cx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]), L = glow ? 70 : 62;
    g.addColorStop(0, `hsl(${hueAt(a3)},100%,${L}%)`); g.addColorStop(.5, `hsl(${hueAt(m3)},100%,${L}%)`); g.addColorStop(1, `hsl(${hueAt(b3)},100%,${L}%)`);
    cx.globalAlpha = alpha * mul; cx.strokeStyle = g; cx.lineWidth = glow ? 1.9 : 1.3;
    cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); cx.stroke();
  });
  cx.restore();
}

/* stone pieces: pale cream marble cubes with thin gold edges (you can move these),
   and dark grey marble pillars (these never move) */
function stoneBox(faces, verts, b, opt){
  const {alpha = 1, style, sel = false} = opt, pillar = style === 'pillar';
  const seed = [Math.floor(opt.seedX ?? b[0]), Math.floor(opt.seedY ?? b[1])];
  faces.forEach(f => {
    const p = f.pts, lit = Math.max(0, f.nn[0] * .45 + f.nn[1] * .25 + f.nn[2] * .85);
    polygon(p, pillar ? '#6e6f74' : '#e9e2d0', null, alpha);
    if (ready(IMG.marble)){
      const m = marbleCrop(seed[0], seed[1], 40 + f.k);
      cx.save(); cx.globalAlpha = alpha; pathOf(p); cx.clip();
      cx.transform(p[1][0] - p[0][0], p[1][1] - p[0][1], p[3][0] - p[0][0], p[3][1] - p[0][1], p[0][0], p[0][1]);
      cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); cx.restore();
    }
    if (pillar) polygon(p, '#000', null, alpha * (.62 - .4 * lit));
    else { polygon(p, 'rgba(255,236,196,.34)', null, alpha); polygon(p, '#000', null, alpha * (.36 - .34 * lit)); }
  });
  const seen = new Set();
  cx.lineCap = 'round';
  faces.forEach(f => f.idx.forEach((i, n) => {
    const j = f.idx[(n + 1) % 4], id = Math.min(i, j) * 8 + Math.max(i, j); if (seen.has(id)) return; seen.add(id);
    const a2 = P3(...verts[i]), b2 = P3(...verts[j]);
    cx.globalAlpha = alpha; cx.beginPath(); cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]);
    if (pillar){ cx.strokeStyle = 'rgba(28,30,36,.9)'; cx.lineWidth = 1.3; cx.shadowBlur = 0; }
    else { cx.strokeStyle = sel ? '#ffe28a' : '#c99a2e'; cx.lineWidth = sel ? 2.4 : 1.5; cx.shadowColor = sel ? 'rgba(255,210,90,.95)' : 'transparent'; cx.shadowBlur = sel ? 10 : 0; }
    cx.stroke(); cx.shadowBlur = 0;
  }));
}

/* ---------- textures: grey marble tiles, gold symbols, and a far-away cloudscape ---------- */
function hash2(x, y, i = 0){ let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const MARBLE_FALLBACK = '#a9a9ab';
let SKY = null;                                       // the cloud photo, softened and hazed once so it reads as far away
function skyImg(){
  if (SKY || !ready(IMG.clouds)) return SKY;
  const im = IMG.clouds, c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'), blur = Math.max(1, Math.round(im.naturalWidth / 900));
  g.filter = `blur(${blur}px) saturate(.85)`; g.drawImage(im, 0, 0); g.filter = 'none';
  g.fillStyle = 'rgba(214,226,240,.28)'; g.fillRect(0, 0, c.width, c.height);     // atmospheric haze pushes the clouds into the distance
  return SKY = c;
}
function drawBackground(now, w, h){
  const t = now / 1000, sky = cx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#9fbfe2'); sky.addColorStop(1, '#e4edf6'); cx.fillStyle = sky; cx.fillRect(0, 0, w, h);
  const im = skyImg(); if (!im) return;
  const zoom = 1.14 + .012 * Math.sin(t / 47);                                      // an almost imperceptible slow swell
  const sc = Math.max(w / im.width, h / im.height) * zoom, dw = im.width * sc, dh = im.height * sc, ox = (dw - w) / 2, oy = (dh - h) / 2;
  cx.drawImage(im, -ox + Math.sin(t / 90) * ox * .9, -oy + Math.cos(t / 130) * oy * .6, dw, dh);   // very slow drift, about a pixel a second
  const v = cx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .4, w / 2, h / 2, Math.max(w, h) * .8);
  v.addColorStop(0, 'rgba(120,135,160,0)'); v.addColorStop(1, 'rgba(120,135,160,.16)'); cx.fillStyle = v; cx.fillRect(0, 0, w, h);
}

/* ---------- drawing the board ---------- */
const STONE_SIDE = '#8e8f93', SEAM = 'rgba(38,40,46,.85)';
function circle(cxu, cyu, r, z, n = 28){ const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; pts.push(P3(cxu + Math.cos(a) * r, cyu + Math.sin(a) * r, z)); } return pts; }
function pathOf(pts){ cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); }
function flatImage(img, sz, x, y, z0, flipX, flipY, sx, sy){                 // stretch a picture over the top face of a tile (works with the perspective)
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0);
  cx.save(); cx.transform(p10[0] - p00[0], p10[1] - p00[1], p01[0] - p00[0], p01[1] - p00[1], p00[0], p00[1]);
  if (flipX) cx.transform(-1, 0, 0, 1, 1, 0); if (flipY) cx.transform(1, 0, 0, -1, 0, 1);
  cx.drawImage(img, sx, sy, sz, sz, 0, 0, 1, 1); cx.restore();
}
let MARBLE = null;
function marbleTex(){                                                       // the marble photo, lightened and softened a touch to read as a calm moon-grey stone
  if (MARBLE || !ready(IMG.marble)) return MARBLE;
  const c = shrink(IMG.marble, 250), g = c.getContext('2d'), out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
  const o = out.getContext('2d'); o.filter = 'brightness(1.28) contrast(.78) saturate(.5)'; o.drawImage(c, 0, 0); return MARBLE = out;
}
function shrink(src, maxW){                                                 // halve repeatedly so a big photo stays smooth (not grainy) when drawn small
  let w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, cur = src;
  while (w > maxW){
    const nw = Math.max(maxW, Math.round(w / 2)), nh = Math.round(h * nw / w), c = document.createElement('canvas'); c.width = nw; c.height = nh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, nw, nh); cur = c; w = nw; h = nh;
  }
  if (cur === src){ const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0); cur = c; }
  return cur;
}
function marbleCrop(x, y, k){                                               // each tile shows its own large patch of the marble
  const im = marbleTex(), M = Math.min(im.width, im.height), sz = Math.floor(M * .8);
  return {im, sz, sx: Math.floor(hash2(x, y, k) * (im.width - sz)), sy: Math.floor(hash2(x, y, k + 1) * (im.height - sz))};
}
function sandTop(x, y, z0, alpha, cracked){
  const p00 = P3(x, y, z0), p10 = P3(x + 1, y, z0), p01 = P3(x, y + 1, z0), p11 = P3(x + 1, y + 1, z0);
  cx.save(); pathOf([p00, p10, p11, p01]); cx.globalAlpha = alpha; cx.fillStyle = MARBLE_FALLBACK; cx.fill(); cx.clip();
  const ck = cracksImg();
  if (cracked && ck) flatImage(ck, ck.width, x, y, z0, hash2(x, y, 3) < .5, hash2(x, y, 4) < .5, 0, 0);
  else if (ready(IMG.marble)){ const m = marbleCrop(x, y, 1); flatImage(m.im, m.sz, x, y, z0, hash2(x, y, 5) < .5, hash2(x, y, 6) < .5, m.sx, m.sy); }
  cx.restore();
  cx.save(); cx.globalAlpha = alpha; cx.lineWidth = 1.7; cx.lineJoin = 'round'; pathOf([p00, p10, p11, p01]); cx.strokeStyle = SEAM; cx.stroke(); cx.restore();   // the seam between tiles
}
let GOLD = null;
function goldTex(){                                                         // only the clean, all-gold part of the photo (its right side has silver and print)
  if (GOLD || !ready(IMG.gold)) return GOLD;
  const im = IMG.gold, k = im.naturalWidth / 900, c = document.createElement('canvas'); c.width = c.height = Math.round(400 * k);
  c.getContext('2d').drawImage(im, 30 * k, 320 * k, 400 * k, 400 * k, 0, 0, c.width, c.height); return GOLD = shrink(c, 200);
}
function goldFill(){                                                       // the gold photo, laid flat on the board so it lines up with the tile
  const gt = goldTex(); if (!gt) return '#c99a2e';
  const p = cx.createPattern(gt, 'repeat'), o = P3(0, 0, 0), u = P3(1, 0, 0), v = P3(0, 1, 0), N = gt.width * 1.1;
  p.setTransform(new DOMMatrix([(u[0] - o[0]) / N, (u[1] - o[1]) / N, (v[0] - o[0]) / N, (v[1] - o[1]) / N, o[0], o[1]])); return p;
}
function goldPoly(pts){ polygon(pts, goldFill(), 'rgba(70,45,5,.9)'); }
function bar(x, y, a){
  const c = [x + .5, y + .5], L = .4, Wd = .09, dx = Math.cos(a), dy = Math.sin(a), qx = -dy, qy = dx;
  goldPoly([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, n]) => P3(c[0] + dx * L * m + qx * Wd * n, c[1] + dy * L * m + qy * Wd * n, 0)));
}
function markerSoft(x, y){ goldPoly(circle(x + .5, y + .5, .27, 0, 36)); }
function markerHeavy(x, y){ bar(x, y, Math.PI / 4); bar(x, y, -Math.PI / 4); }
function markerDivide(x, y){
  const c = [x + .5, y + .5], hw = .3, hh = .07;
  goldPoly([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => P3(c[0] + p[0], c[1] + p[1], 0)));
  goldPoly(circle(c[0], c[1] - .22, .1, 0, 20)); goldPoly(circle(c[0], c[1] + .22, .1, 0, 20));
}

/* the goal: a square pit. Its four walls glow like the black hole picture, and the orange waves slowly around inside */
function drawPit(x, y, now){
  const m = 0, bi = .2, depth = 1.15;
  const top = [[x + m, y + m], [x + 1 - m, y + m], [x + 1 - m, y + 1 - m], [x + m, y + 1 - m]], bot = [[x + m + bi, y + m + bi], [x + 1 - m - bi, y + m + bi], [x + 1 - m - bi, y + 1 - m - bi], [x + m + bi, y + 1 - m - bi]];
  const T = top.map(p => P3(p[0], p[1], 0)), B = bot.map(p => P3(p[0], p[1], -depth));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#000'; cx.fillRect(0, 0, +cv.dataset.w, +cv.dataset.h);
  const ctr = [x + .5, y + .5, 0], gt = now / 2600;                             // a bright patch drifts slowly round the walls
  for (let k = 0; k < 4; k++){
    const k2 = (k + 1) % 4, p0 = [top[k][0], top[k][1], 0], p1 = [top[k2][0], top[k2][1], 0], q0 = [bot[k][0], bot[k][1], -depth];
    const e1 = [p1[0] - p0[0], p1[1] - p0[1], 0], e2 = [q0[0] - p0[0], q0[1] - p0[1], q0[2]];
    let nrm = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    if (nrm[0] * (ctr[0] - p0[0]) + nrm[1] * (ctr[1] - p0[1]) + nrm[2] * (ctr[2] - p0[2]) < 0) nrm = nrm.map(v => -v);
    const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, -depth / 2];
    if (nrm[0] * (cam[0] - mid[0]) + nrm[1] * (cam[1] - mid[1]) + nrm[2] * (cam[2] - mid[2]) <= 0) continue;     // the walls facing away are hidden by the near rim
    const S = 40;
    for (let i = 0; i < S; i++){
      const u0 = i / S, u1 = (i + 1) / S, lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const e = .004, t0 = lp(T[k], T[k2], Math.max(0, u0 - e)), t1 = lp(T[k], T[k2], Math.min(1, u1 + e)), b0 = lp(B[k], B[k2], Math.max(0, u0 - e)), b1 = lp(B[k], B[k2], Math.min(1, u1 + e));
      const um = (u0 + u1) / 2, wave = Math.sin(now / 1100 + (um + k * .25) * 5.4) * .5 + .5, wave2 = Math.sin(now / 1700 + um * 3.3 + k * 1.3);
      const spot = Math.pow(Math.max(0, Math.cos((gt - (k + um) / 4) * Math.PI * 2)), 2);      // 0..1, travelling round the four walls
      const I = Math.min(1.3, .85 + .28 * wave + .5 * spot), ring = .24 + .05 * wave2 + .04 * (wave - .5);
      const g = cx.createLinearGradient((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2, (b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2), cl = v => Math.max(0, Math.min(255, v | 0));
      g.addColorStop(0, '#3a0a00'); g.addColorStop(Math.max(.01, ring - .24), '#7a1600');
      g.addColorStop(ring - .1, `rgb(${cl(210 * I)},${cl(60 * I)},0)`); g.addColorStop(ring, `rgb(255,${cl(135 * I + 20)},${cl(18 * I)})`);
      g.addColorStop(ring + .09, `rgb(255,${cl(205 * I + 25 * spot)},${cl(80 * I + 90 * spot)})`);
      g.addColorStop(ring + .15, '#4a0e00'); g.addColorStop(Math.min(.98, ring + .27), '#000'); g.addColorStop(1, '#000');
      cx.beginPath(); cx.moveTo(t0[0], t0[1]); cx.lineTo(t1[0], t1[1]); cx.lineTo(b1[0], b1[1]); cx.lineTo(b0[0], b0[1]); cx.closePath(); cx.fillStyle = g; cx.fill();
      cx.strokeStyle = g; cx.lineWidth = .8; cx.stroke();                                   // hides hairline gaps between strips
    }
  }
  pathOf(B); cx.fillStyle = '#000'; cx.fill();                                              // the pitch black bottom
  cx.shadowColor = 'rgba(255,110,20,.9)'; cx.shadowBlur = 10; cx.strokeStyle = `rgba(255,120,30,${.4 + .25 * Math.sin(now / 700)})`; cx.lineWidth = 1.6; pathOf(B); cx.stroke();
  cx.restore();
  for (let k = 0; k < 4; k++){ cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(B[k][0], B[k][1]); cx.strokeStyle = 'rgba(0,0,0,.55)'; cx.lineWidth = 1; cx.save(); pathOf(T); cx.clip(); cx.stroke(); cx.restore(); }   // the four corners running down
  polygon(T, null, 'rgba(30,20,10,.85)');
}
function drawTile(x, y, ch, now){
  let dz = 0, alpha = 1, kind = 'sand';
  if (isBridge(ch)){
    const v = vis[ch];
    if (v < .02){ polygon([P3(x, y, 0), P3(x + 1, y, 0), P3(x + 1, y + 1, 0), P3(x, y + 1, 0)], null, 'rgba(70,85,110,.45)'); return; }
    kind = 'bridge'; dz = -(1 - v) * 1.4; alpha = v;
  } else if (ch === 'F') kind = 'cracked';
  if (fallCell && anim && fallCell[0] === x && fallCell[1] === y) dz -= Math.max(0, (now - anim.t0 - 120) / 1000) ** 2 * 18;
  const z0 = dz, z1 = dz - TH;
  const side = (pts, n) => {
    if (ch === 'G'){ const g = cx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]), w = .55 + .2 * Math.sin(now / 900 + x + y); g.addColorStop(0, '#ffb347'); g.addColorStop(.35, `rgb(255,${100 + 40 * w | 0},10)`); g.addColorStop(1, '#5a1200'); polygon(pts, g, 'rgba(255,140,40,.8)', alpha); return; }
    polygon(pts, shade(STONE_SIDE, n, 1), null, alpha);
    const ck = kind === 'cracked' && cracksImg(), mb = !ck && ready(IMG.marble);
    if (ck || mb){                                                         // the same stone continues down the sides, then shaded darker
      let im, sx, sy, sw;
      if (ck){ im = ck; sw = ck.width * .6; sx = Math.floor(hash2(x, y, 8) * ck.width * .3); sy = Math.floor(hash2(x, y, 7) * ck.width * .45); }
      else { const m = marbleCrop(x, y, 9 + n[0] * 2 + n[1] * 4); im = m.im; sw = m.sz; sx = m.sx; sy = m.sy; }
      cx.save(); cx.globalAlpha = alpha; pathOf(pts); cx.clip();
      cx.transform(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[3][0] - pts[0][0], pts[3][1] - pts[0][1], pts[0][0], pts[0][1]);
      cx.drawImage(im, sx, sy, sw, sw * TH, 0, 0, 1, 1); cx.restore();
      polygon(pts, '#000', null, alpha * (.22 + .14 * Math.abs(n[0])));
    }
    polygon(pts, null, SEAM, alpha);
  };
  if (cam[1] > y + 1) side([P3(x, y + 1, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x, y + 1, z1)], [0, 1, 0]);
  if (cam[1] < y) side([P3(x, y, z0), P3(x + 1, y, z0), P3(x + 1, y, z1), P3(x, y, z1)], [0, -1, 0]);
  if (cam[0] > x + 1) side([P3(x + 1, y, z0), P3(x + 1, y + 1, z0), P3(x + 1, y + 1, z1), P3(x + 1, y, z1)], [1, 0, 0]);
  if (cam[0] < x) side([P3(x, y, z0), P3(x, y + 1, z0), P3(x, y + 1, z1), P3(x, y, z1)], [-1, 0, 0]);
  if (ch !== 'G') sandTop(x, y, z0, alpha, kind === 'cracked');
  if (kind === 'bridge'){                                                  // bridges keep a coloured rim so you can tell the sets apart
    const col = GROUP_COLOR[ch], i = .05; cx.globalAlpha = alpha * .9; cx.strokeStyle = col; cx.lineWidth = 3.2; cx.lineJoin = 'round';
    pathOf([P3(x + i, y + i, z0), P3(x + 1 - i, y + i, z0), P3(x + 1 - i, y + 1 - i, z0), P3(x + i, y + 1 - i, z0)]); cx.stroke(); cx.globalAlpha = 1;
  }
  if (ch === 'G'){ drawPit(x, y, now); return; }
  if (SOFT.includes(ch)) markerSoft(x, y, now);
  else if (HEAVY.includes(ch)) markerHeavy(x, y, now);
  if (tele[ch]) markerDivide(x, y, now);
  if (LV.twin[ch]) markerTwin(x, y);
  if (ch === 'P') drawPortalPart(x, y, now);
  if (ch === 'O') drawSocket(x, y);
}
/* the twin tile: two small gold squares with a gap, like the two halves it makes */
function markerTwin(x, y){
  [[-.2, 0], [.2, 0]].forEach(([ox]) => { const c = [x + .5 + ox, y + .5], s = .12; goldPoly([[-s, -s], [s, -s], [s, s], [-s, s]].map(p => P3(c[0] + p[0], c[1] + p[1], 0))); });
}
/* a portal: a long glowing hole across two tiles, just the right size for the obelisk lying down.
   Each tile paints its own half so the board's drawing order stays right */
function drawPortalPart(x, y, now){
  const pi = LV.portals.findIndex(pr => pr.some(c => c[0] === x && c[1] === y)); if (pi < 0) return;
  const pr = LV.portals[pi], horiz = pr[0][1] === pr[1][1];
  const c = [(pr[0][0] + pr[1][0]) / 2 + .5, (pr[0][1] + pr[1][1]) / 2 + .5];
  const ax = horiz ? [1, 0] : [0, 1], bx = horiz ? [0, 1] : [1, 0];
  const stad = (len, wid, n = 40) => {                                    // a rounded slot shape, in board units
    const pts = [], r = wid / 2, half = len / 2 - r;
    for (let i = 0; i <= n; i++){ const a = -Math.PI / 2 + Math.PI * i / n; pts.push([half + Math.cos(a) * r, Math.sin(a) * r]); }
    for (let i = 0; i <= n; i++){ const a = Math.PI / 2 + Math.PI * i / n; pts.push([-half + Math.cos(a) * r, Math.sin(a) * r]); }
    return pts.map(([u, v]) => P3(c[0] + ax[0] * u + bx[0] * v, c[1] + ax[1] * u + bx[1] * v, 0));
  };
  cx.save(); pathOf([P3(x, y, 0), P3(x + 1, y, 0), P3(x + 1, y + 1, 0), P3(x, y + 1, 0)]); cx.clip();
  const outer = stad(1.8, .8), ctr = P3(c[0], c[1], 0);
  pathOf(outer); cx.fillStyle = '#05010d'; cx.fill(); cx.clip();
  const t = now / 1000, hue = 255 + 25 * Math.sin(t * .7) + pi * 50;
  for (let k = 0; k < 6; k++){                                            // rings of light rushing inwards, as if the hole goes on forever
    const f = ((t * .35 + k / 6) % 1), s = 1 - f;
    pathOf(stad(1.8 * s + .05, .8 * s + .02)); cx.strokeStyle = `hsla(${hue + k * 12},95%,${55 + 15 * s}%,${.75 * s * s})`; cx.lineWidth = 1 + 2.5 * s; cx.stroke();
  }
  const glow = cx.createRadialGradient(ctr[0], ctr[1], 0, ctr[0], ctr[1], scale * .9);
  glow.addColorStop(0, `hsla(${hue + 40},100%,80%,.55)`); glow.addColorStop(.4, `hsla(${hue},100%,50%,.15)`); glow.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = glow; cx.fillRect(ctr[0] - scale * 2, ctr[1] - scale * 2, scale * 4, scale * 4);
  cx.restore();
  cx.save(); pathOf([P3(x, y, 0), P3(x + 1, y, 0), P3(x + 1, y + 1, 0), P3(x, y + 1, 0)]); cx.clip();
  pathOf(outer); cx.strokeStyle = `hsla(${hue},100%,72%,.95)`; cx.lineWidth = 2; cx.shadowColor = `hsl(${hue},100%,60%)`; cx.shadowBlur = 12; cx.stroke(); cx.restore();
}
/* a socket: a square hole in the tile that a stone cube fits into exactly. Once filled, the cube's top becomes floor */
function socketFilled(x, y){
  if (anim && anim.phase === 'fill' && anim.cell[0] === x && anim.cell[1] === y) return false;
  return state.h.some(h => h[2] && h[0] === x && h[1] === y);
}
function drawSocket(x, y){
  const i = .1, z = 0, q = [[x + i, y + i], [x + 1 - i, y + i], [x + 1 - i, y + 1 - i], [x + i, y + 1 - i]], T = q.map(p => P3(p[0], p[1], z));
  if (socketFilled(x, y)){ stoneTop(q, x, y, 'helper', 1); return; }
  const B = q.map(p => P3(p[0], p[1], -1));
  cx.save(); pathOf(T); cx.clip(); cx.fillStyle = '#07080b'; cx.fill();
  for (let k = 0; k < 4; k++){                                            // the inside walls, fading into darkness
    const k2 = (k + 1) % 4, g = cx.createLinearGradient((T[k][0] + T[k2][0]) / 2, (T[k][1] + T[k2][1]) / 2, (B[k][0] + B[k2][0]) / 2, (B[k][1] + B[k2][1]) / 2);
    g.addColorStop(0, 'rgba(120,122,130,.9)'); g.addColorStop(.5, 'rgba(40,42,48,.9)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    cx.beginPath(); cx.moveTo(T[k][0], T[k][1]); cx.lineTo(T[k2][0], T[k2][1]); cx.lineTo(B[k2][0], B[k2][1]); cx.lineTo(B[k][0], B[k][1]); cx.closePath(); cx.fillStyle = g; cx.fill();
  }
  cx.restore(); polygon(T, null, 'rgba(25,27,32,.9)');
}
/* the top of a stone cube (also used when one plugs a socket) */
function stoneTop(q, x, y, style, alpha){
  const T = q.map(p => P3(p[0], p[1], 0));
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.fillStyle = style === 'pillar' ? '#6e6f74' : '#e9e2d0'; cx.fill(); cx.clip();
  if (ready(IMG.marble)){ const m = marbleCrop(x, y, 31); cx.transform(T[1][0] - T[0][0], T[1][1] - T[0][1], T[3][0] - T[0][0], T[3][1] - T[0][1], T[0][0], T[0][1]); cx.drawImage(m.im, m.sx, m.sy, m.sz, m.sz, 0, 0, 1, 1); }
  cx.restore();
  polygon(T, style === 'pillar' ? 'rgba(0,0,0,.42)' : 'rgba(255,238,200,.32)', null, alpha);
  cx.save(); cx.globalAlpha = alpha; pathOf(T); cx.strokeStyle = style === 'pillar' ? SEAM : '#c99a2e'; cx.lineWidth = 1.6; cx.stroke(); cx.restore();
}

/* ---------- animation / current block geometry ---------- */
const sp = () => window.BLOX_SPEED || 1;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// box = [x0, y0, z0, x1, y1, z1]
const mkBox = st => st.o === 0 ? [st.x, st.y, 0, st.x + 1, st.y + 1, 2] : st.o === 1 ? [st.x, st.y, 0, st.x + 2, st.y + 1, 1] : [st.x, st.y, 0, st.x + 1, st.y + 2, 1];
const cubeBox = p => [p[0], p[1], 0, p[0] + 1, p[1] + 1, 1];
const PILLAR_H = 1.35;
const clipTop = (box, top) => top <= .002 ? null : [box[0], box[1], 0, box[3], box[4], top];   // only the part above the floor (it is going down a hole)
/* everything standing on the board: the obelisk (or its halves), the stone cubes and the pillars */
function renderBlocks(now){
  const list = [], a = anim;
  if (!a && status === 'won') return pillarsAndHelpers(state, list, now);
  const t = a ? Math.min(1, (now - a.t0) / a.dur) : 0;
  const src = a && a.phase === 'roll' ? a.from : a && (a.phase === 'fall' || a.phase === 'win') ? a.res.st : state;
  const ctls = status === 'play' ? pieces(src) : [], many = ctls.length > 1;
  const label = id => many ? ctls.indexOf(id) + 1 : 0;
  const fallT = a && a.phase === 'fall' ? Math.max(0, (now - a.t0 - 120) / 1000) : 0, fallWho = a && a.phase === 'fall' ? a.res.who : null;
  const add = (box, o, id) => {
    if (!box) return;
    if (a && a.phase === 'roll' && a.who === id){ o.d = a.d; o.th = ease(t) * Math.PI / 2; }
    if (fallWho && fallWho === id){ o.dz = -fallT * fallT * 18; o.alpha = Math.max(0, 1 - fallT * 1.5); }
    list.push({box, o, label: o.th === undefined && !fallWho ? label(id) : 0, depth: -(((box[0] + box[3]) / 2 - cam[0]) ** 2 + ((box[1] + box[4]) / 2 - cam[1]) ** 2)});
  };
  const m = src.m, selMain = ctl === 'm' || !many;
  if (a && a.phase === 'portal'){                                       // sinks into one portal, rises out of the other
    if (t < .5){ const d = (t * 2) ** 2 * 1.02; add(clipTop(mkBox(a.res.portal.from), 1 - d), {}, 'x'); }
    else add(clipTop(mkBox(a.res.portal.to), ease((t - .5) * 2)), {}, 'x');
  } else if (a && a.phase === 'split'){                                 // the obelisk shrinks away and two cubes grow in its place
    const from = a.res.split || a.res.twin;
    add(mkBox(from), {scaleIn: Math.max(.01, 1 - ease(t)), alpha: 1 - t}, 'x');
    src.m.p.forEach((p, i) => add(cubeBox(p), {scaleIn: Math.max(.01, ease(t)), glow: a.res.twin || i === 0, dim: !a.res.twin && i !== 0}, 'x'));
  } else if (m.k === 'b'){
    let box = mkBox(m);
    if (a && a.phase === 'win'){ box = clipTop(box, box[5] - t * t * (box[5] + .02)); }   // it fits the hole exactly and drops straight through
    add(box, {glow: many && selMain && status === 'play', dim: many && !selMain}, 'm');
  } else {
    m.p.forEach((p, i) => {
      const id = m.k === 't' ? 'm' : 'c' + i, sel = m.k === 't' ? selMain : ctl === id;
      let box = cubeBox(p);
      if (a && a.phase === 'win') box = clipTop(box, 1 - t * t * 1.02);
      add(box, {glow: sel && status === 'play', dim: !sel}, id);
    });
  }
  return pillarsAndHelpers(src, list, now, add);
}
function pillarsAndHelpers(src, list, now, add){
  add = add || ((box, o) => list.push({box, o, label: 0, depth: -(((box[0] + box[3]) / 2 - cam[0]) ** 2 + ((box[1] + box[4]) / 2 - cam[1]) ** 2)}));
  const a = anim, t = a ? Math.min(1, (now - a.t0) / a.dur) : 0, many = status === 'play' && pieces(src).length > 1;
  for (const k of LV.pillar){ const [x, y] = k.split(',').map(Number); add([x, y, 0, x + 1, y + 1, PILLAR_H], {style: 'pillar'}, 'p'); }
  src.h.forEach((h, i) => {
    if (h[2]){                                                          // plugging a socket: it drops in until its top is level with the floor
      if (a && a.phase === 'fill' && a.cell[0] === h[0] && a.cell[1] === h[1]) add(clipTop(cubeBox(h), 1 - t * t), {style: 'helper'}, 'f');
      return;
    }
    add(cubeBox(h), {style: 'helper', sel: many && ctl === 'h' + i}, 'h' + i);
  });
  return list.sort((p, q) => p.depth - q.depth);
}

function frame(now){
  frameNow = now; cx.clearRect(0, 0, cv.width, cv.height); updateRipples(now);
  const w = +cv.dataset.w, h = +cv.dataset.h;
  drawBackground(now, w, h);
  for (const k of 'abcd'){ const target = (state.b >> (k.charCodeAt(0) - 97)) & 1; vis[k] += Math.sign(target - vis[k]) * Math.min(Math.abs(target - vis[k]), .06); }
  const dist2 = (x, y) => (x - cam[0]) ** 2 + (y - cam[1]) ** 2;
  const tiles = [...tile.entries()].map(([k, ch]) => { const [x, y] = k.split(',').map(Number); return {x, y, ch, d: dist2(x + .5, y + .5)}; }).sort((p, q) => q.d - p.d);
  const blocks = renderBlocks(now), falling = anim && anim.phase === 'fall';
  const fb = falling ? blocks.filter(b => b.o.dz) : [];
  const bd = fb.length ? Math.min(...fb.map(b => dist2((b.box[0] + b.box[3]) / 2, (b.box[1] + b.box[4]) / 2))) : 0;
  const early = t => !fb.length || t.d >= bd - .3;                         // while falling, tiles nearer the camera hide the block
  tiles.filter(early).forEach(t => drawTile(t.x, t.y, t.ch, now));
  blocks.forEach(b => {
    drawBox(b.box, null, b.o);
    if (b.label && (b.o.alpha === undefined || b.o.alpha > .5) && (b.o.scaleIn === undefined || b.o.scaleIn > .9)){
      const c = P3((b.box[0] + b.box[3]) / 2, (b.box[1] + b.box[4]) / 2, b.box[5]);
      cx.font = `800 ${Math.round(scale * .42)}px "Baloo 2", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 4;
      cx.strokeStyle = b.o.style ? 'rgba(60,40,5,.9)' : 'rgba(0,0,20,.9)'; cx.fillStyle = b.o.style ? '#fff3c4' : '#fff';
      cx.strokeText(b.label, c[0], c[1]); cx.fillText(b.label, c[0], c[1]); cx.textBaseline = 'alphabetic';
    }
  });
  tiles.filter(t => !early(t)).forEach(t => drawTile(t.x, t.y, t.ch, now));
  if (msgUntil && now < msgUntil){ cx.fillStyle = 'rgba(20,24,32,.6)'; cx.fillRect(0, h - 44, w, 44); cx.fillStyle = '#ffd23f'; cx.font = '700 22px "Baloo 2", sans-serif'; cx.textAlign = 'center'; cx.fillText('Oops! Try that level again', w / 2, h - 14); }
  if (anim && (now - anim.t0) / anim.dur >= 1) finish();
  requestAnimationFrame(frame);
}

/* ---------- moves ---------- */
const snapshot = () => ({state: cloneSt(state), moves, ctl});
function act(d){
  if (status !== 'play' || started === false) return;
  if (anim){ pending = d; return; }
  fixCtl();
  const res = move(LV, state, ctl, d); if (!res) return;               // something is in the way: nothing happens
  anim = {phase: 'roll', t0: performance.now(), dur: 170 * sp(), d, from: state, res, who: ctl, before: snapshot()};
}
function finish(){
  const a = anim, res = a.res; anim = null;
  if (a.phase === 'roll'){
    if (res.kind === 'fall'){
      status = 'fall'; fallCell = res.fragile || null;
      anim = {phase: 'fall', t0: performance.now(), dur: 900 * sp(), res}; state = res.st; moves++; ui(); return;
    }
    hist.push(a.before); state = res.st; moves++; fixCtl();
    if (res.kind === 'win'){ status = 'won'; anim = {phase: 'win', t0: performance.now(), dur: (res.st.m.k === 'b' ? 560 : 420) * sp(), res}; ui(); return; }
    if (res.split || res.twin){ anim = {phase: 'split', t0: performance.now(), dur: 380 * sp(), res}; ui(); return; }
    if (res.portal){ anim = {phase: 'portal', t0: performance.now(), dur: 760 * sp(), res}; ui(); return; }
    if (res.fill !== undefined){ const h = res.st.h[res.fill]; anim = {phase: 'fill', t0: performance.now(), dur: 420 * sp(), res, cell: [h[0], h[1]]}; ui(); return; }
    ui(); runPending(); return;
  }
  if (a.phase === 'fall'){ load(lvl); msgUntil = performance.now() + 1400; return; }
  if (a.phase === 'win'){ $('bwinmsg').textContent = `Solved in ${moves} moves.`; $('bwin').hidden = false; $('bwinnext').hidden = lvl === LEVELS.length - 1; $('bwinall').hidden = lvl !== LEVELS.length - 1; return; }
  ui(); runPending();
}
function runPending(){ if (pending){ const d = pending; pending = null; act(d); } }
function undo(){
  if (anim || status !== 'play' || !hist.length) return;
  const s = hist.pop(); state = s.state; moves = s.moves; ctl = s.ctl; fixCtl(); ui();
}
function select(i){                                                     // choosing a piece is free: no move, no undo step
  if (status !== 'play' || anim) return;
  const ps = controls(); if (ps.length < 2) return;
  ctl = ps[((i % ps.length) + ps.length) % ps.length];
}
const next = () => lvl < LEVELS.length - 1 && load(lvl + 1);
const prev = () => lvl > 0 && load(lvl - 1);

/* ---------- opening screen ---------- */
let started = false;
function begin(){
  started = true; $('bstart').hidden = true; cv.focus && cv.focus();
}
$('bplay').onclick = begin;
$('bfirst').onclick = () => { load(0); begin(); };
$('bstartlvl').textContent = lvl + 1;
$('bfirst').parentElement.hidden = lvl === 0;

/* ---------- controls ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!started){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); begin(); } return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYMAP[k]){ e.preventDefault(); act(KEYMAP[k]); }
  else if (k === 'Tab'){ e.preventDefault(); const ps = controls(); select(ps.indexOf(ctl) + (e.shiftKey ? -1 : 1)); }
  else if (/^[1-9]$/.test(k)){ e.preventDefault(); if (+k <= controls().length) select(+k - 1); }
  else if (k === ' '){ e.preventDefault(); if (status === 'won' && !$('bwin').hidden) next(); }
  else if (k === 'z' || k === 'Backspace'){ e.preventDefault(); undo(); }
  else if (k === 'r') load(lvl);
  else if (k === 'Enter' && status === 'won' && !$('bwin').hidden){ e.preventDefault(); next(); }
});
document.querySelectorAll('.dpad button').forEach(b => b.onclick = () => act(b.dataset.d));
$('bundo').onclick = undo; $('brestart').onclick = () => load(lvl); $('bnext').onclick = next; $('bprev').onclick = prev;
$('bwinnext').onclick = next; $('bwinredo').onclick = () => load(lvl);
// clicking (or tapping) a piece chooses it
cv.addEventListener('click', e => {
  if (anim || status !== 'play') return;
  const ps = controls(); if (ps.length < 2) return;
  let best = -1, bd = 1e9;
  ps.forEach((id, i) => {
    const cells = id === 'm' ? mainCells(state.m) : id[0] === 'c' ? [state.m.p[+id[1]]] : [state.h[+id.slice(1)]];
    cells.forEach(p => { const c = P3(p[0] + .5, p[1] + .5, .5), d = Math.hypot(c[0] - e.offsetX, c[1] - e.offsetY); if (d < bd){ bd = d; best = i; } });
  });
  if (best >= 0 && bd < scale * 1.1) select(best);
});
let tx, ty;
cv.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; });
cv.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
});

load(lvl); requestAnimationFrame(frame);