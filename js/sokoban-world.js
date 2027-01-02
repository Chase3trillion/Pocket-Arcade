/* ================= Sokoban: the world map, in 3D =================
   Twelve little Japanese islands made of the game's own pixel art: every picture in tools/sokoban/art.js is turned into small blocks (voxels) here.
   SKMAP = the ground as plain data (what you can walk on, where the levels stand). SKWORLD(canvas, api) = the picture (three.js), or a flat drawing of the same ground without WebGL.
   Loaded before js/sokoban.js; it uses that script's art (LANDS, SPR, pic, wall ...) only when SKWORLD() is called. */
const SKMAP = (() => {
  const key = (x, z) => x + ',' + z, rnd = (x, z, i) => { let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  /* the owner's own drawing (the same as Bloxorium): one long straight road from the first land to the last, and five roads crossing it with a land at both ends: 2 right and 3 left, 4 and 5, 6 and 7 ... */
  const PITCH = 28, AT = [[0, 0], ...[1, 2, 3, 4, 5].flatMap(k => [[23, -4 - PITCH * k], [-23, -4 - PITCH * k]]), [0, -14 - PITCH * 6]], UP = [0, .6, .2, .9, .5, 1.3, .8, 1.6, 1.1, 1.9, 1.5, 9];
  /* where the levels stand, from the middle of each island: a big square on the ground (3 x 3 steps) with its number on it */
  const SPOT = [
    [[0, 8], [-4, 6], [-8, 4], [-8, 0], [-8, -4], [-4, -2], [0, 0], [4, -2], [8, -4], [8, 0], [8, 4], [4, 6]],
    [[-9, 2], [-6, 6], [-2, 8], [2, 8], [6, 6], [9, 2], [7, -3], [3, -5], [-1, -4], [-5, -4], [-9, -2], [0, 2]],
    [[9, 3], [9, -1], [5, -4], [5, 0], [5, 4], [1, 6], [1, 2], [1, -2], [-3, -4], [-3, 0], [-3, 4], [-7, 2]],
    [[-9, 3], [-5, 6], [-1, 3], [-1, 7], [3, 6], [7, 7], [7, 3], [9, -1], [5, -3], [1, -1], [-3, -4], [-7, -1]],
    [[8, 6], [8, 2], [8, -2], [4, -4], [4, 0], [4, 4], [-4, 4], [-4, 0], [-4, -4], [-8, -2], [-8, 2], [-8, 6]],
    [[-8, 6], [-4, 6], [0, 6], [4, 6], [8, 6], [6, 2], [2, 2], [-2, 2], [-6, 2], [-4, -2], [0, -2], [4, -2]],
    [[9, 2], [8, 6], [4, 6], [0, 6], [-4, 6], [-8, 4], [-8, 0], [-6, -4], [-2, -4], [2, -4], [4, 0], [0, 1]],
    [[-8, 6], [-8, 2], [-8, -2], [-4, -4], [0, -4], [4, -4], [8, -2], [8, 2], [8, 6], [4, 6], [-4, 6], [0, 1]],
    [[9, 5], [5, 6], [6, 1], [8, -3], [4, -4], [1, 0], [0, 5], [-4, 3], [-3, -3], [-7, -4], [-8, 0], [-8, 5]],
    [[-9, 1], [-9, 5], [-5, 7], [-5, 3], [-4, -2], [0, 0], [4, -2], [5, 3], [5, 7], [9, 5], [9, 1], [0, 5]],
    [[8, 6], [3, 6], [-3, 6], [-8, 6], [-8, 1], [-3, 1], [3, 1], [8, 1], [8, -4], [3, -4], [-3, -4], [-8, -4]],
    [[0, 8], [-4, 7], [-8, 5], [-9, 1], [-7, -3], [-3, -4], [0, 0], [3, -4], [7, -3], [9, 1], [8, 5], [4, 7]]];
  const ISL = AT.map(([a, b], r) => ({r, x: a, z: b, h: UP[r], spots: SPOT[r]}));
  const cells = new Map(), spots = [], free = (x, z) => { const q = cells.get(key(x, z)); return !!q && !q.block; };
  const edge = (r, x, z) => { const a = Math.atan2(z, x); return 1 + .05 * Math.sin(a * 3 + r) + .04 * Math.sin(a * 7 + r * 2.3) - Math.pow(Math.pow(Math.abs(x) / 13, 2.7) + Math.pow(Math.abs(z + 1) / 10.9, 2.7), 1 / 2.7); };
  for (const I of ISL) for (let z = -12; z <= 11; z++) for (let x = -14; x <= 14; x++) if (edge(I.r, x, z) > 0 || I.spots.some(q => Math.abs(q[0] - x) < 3 && Math.abs(q[1] - z) < 3)){
    let up = 0; if (z < -6 && Math.abs(x) > 2) up = z < -8 && Math.abs(x) > 4 ? 1.5 : .75;                                         // the back of the island is higher: the big sights stand there
    cells.set(key(I.x + x, I.z + z), {x: I.x + x, z: I.z + z, dx: x, dz: z, h: I.h + up, r: I.r, kind: 'ground', block: up ? 'hill' : ''});
  }
  const paint = (I, x, z) => { const q = cells.get(key(I.x + x, I.z + z)); if (q && !q.block && q.kind === 'ground') q.kind = 'path'; };
  for (const I of ISL){
    if (!I.r) for (let z = -12; z <= 2; z++) paint(I, 0, z); if (I.r === 11) for (let z = 2; z <= 11; z++) paint(I, 0, z);
    for (let x = I.r % 2 && I.r < 11 ? -14 : -8; x <= (I.r % 2 === 0 && I.r ? 14 : 8); x++) paint(I, x, 2);
    for (let k = 1; k < 12; k++){ let [x, z] = I.spots[k - 1]; const [tx, tz] = I.spots[k]; if (Math.sign(x) === -Math.sign(tx) && Math.abs(tx - x) > 5) continue; while (x !== tx || z !== tz){ if (z !== tz) z += Math.sign(tz - z); else x += Math.sign(tx - x); paint(I, x, z); } }
    I.spots.forEach(([x, z], k) => { const q = cells.get(key(I.x + x, I.z + z)); q.kind = 'spot'; q.i = I.r * 12 + k; spots.push(q); });
    I.spots.forEach(([x, z], k) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++){ const q = cells.get(key(I.x + x + a, I.z + z + b)); if (!q || q.block || q.pad !== undefined) throw new Error('no room for level ' + (I.r * 12 + k + 1)); q.pad = I.r * 12 + k; } });      // the whole square counts, not only its middle
  }
  /* the roads: 3 squares wide, over the water. The last piece is the golden stairs up to heaven */
  const road = (x, z, h, o) => { const c = key(x, z); if (!cells.has(c)) cells.set(c, {x, z, h, r: -1, kind: 'bridge', side: 0, ...o}); }, CROSS = [1, 2, 3, 4, 5].map(k => ({z: -2 - PITCH * k, h: ISL[k * 2 - 1].h * .5 + ISL[k * 2].h * .5}));
  const north = I => { let z = I.z; while (cells.has(key(I.x, z - 1))) z--; return z - 1; }, south = I => { let z = I.z; while (cells.has(key(I.x, z + 1))) z++; return z + 1; }, stops = [{z: north(ISL[0]) + 1, h: ISL[0].h}, ...CROSS, {z: south(ISL[11]) - 1, h: ISL[11].h}];
  for (let n = 0; n < stops.length - 1; n++){ const A = stops[n], B = stops[n + 1], len = A.z - B.z, sky = n === 5; for (let k = n ? 2 : 1; k <= len - (n < 5 ? 2 : 1); k++){ const f = k / len, h = A.h + (B.h - A.h) * (sky ? f : f * f * (3 - 2 * f)) + (sky ? 0 : Math.sin(f * Math.PI) * .7); for (let o = -1; o <= 1; o++) road(o, A.z - k, h, {flat: 0, side: o, k, sky, near: n === 0 ? (f < .5 ? 0 : 1) : sky ? (f < .4 ? 9 : 11) : n * 2 - 1 + (f < .5 ? 0 : 2)}); } }
  CROSS.forEach((c, n) => { for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) road(x, c.z + z, c.h, {flat: 1, k: 1, near: n * 2 + 1, mid: 1});
    for (const I of [ISL[n * 2 + 1], ISL[n * 2 + 2]]){ const s = Math.sign(I.x); let e = 2; while (!cells.has(key(e * s, c.z))) e++; for (let x = 2; x < e; x++){ const f = (x - 1) / (e - 1); for (let o = -1; o <= 1; o++) road(x * s, c.z + o, c.h + (I.h - c.h) * f, {flat: 1, side: o, k: x, near: I.r}); } } });
  const near = (q, f, d) => { for (let z = -d; z <= d; z++) for (let x = -d; x <= d; x++){ const c = cells.get(key(q.x + x, q.z + z)); if (c && f(c)) return true; } return false; };
  /* small scenery: thick along the rim, thin inside, never beside a level or on a path, low at the front so it hides nothing */
  /* how tall something may be here without hiding a level's number from the camera (it looks from the south, a bit from above) */
  const tall = q => { let m = 9; for (const s of ISL[q.r].spots){ const dx = Math.abs(q.dx - s[0]), dz = q.dz - s[1] - 1.3; if (dx < 3.4 && dz > 0) m = Math.min(m, dz * .5); } return m; };
  for (const q of cells.values()) if (q.r >= 0 && q.kind === 'ground' && q.pad === undefined){
    const e = edge(q.r, q.dx, q.dz), hill = q.block === 'hill'; if (near(q, c => c.pad !== undefined || c.kind === 'bridge', 1) || near(q, c => c.prop, 1)) continue;
    if (hill && Math.abs(Math.abs(q.dx) - 7) < 3.6) continue;                                                                   // room for the big sights
    q.tall = tall(q); if (q.tall < 1.3) continue;
    if (rnd(q.x, q.z, 1) < (hill ? .55 : e < .16 ? .62 : .2)){ q.prop = 1 + (q.dz > 4 && Math.abs(q.dx) < 8 ? 1 : 0); if (!hill) q.block = 'prop'; }
  }
  const D = [['right', 1, 0], ['left', -1, 0], ['down', 0, 1], ['up', 0, -1]];
  const path = (ax, az, bx, bz, max = 900) => {
    const seen = new Map([[key(ax, az), null]]), q = [[ax, az, 0]];
    for (let h = 0; h < q.length; h++){ const [x, z, n] = q[h]; if (x === bx && z === bz){ const out = []; let p = seen.get(key(x, z)); while (p){ out.unshift(p[2]); p = seen.get(key(p[0], p[1])); } return out; }
      if (n < max) for (const [d, dx, dz] of D){ const k = key(x + dx, z + dz); if (!seen.has(k) && free(x + dx, z + dz)){ seen.set(k, [x, z, d]); q.push([x + dx, z + dz, n + 1]); } } }
    return null;
  };
  return {ISL, cells, spots, free, path, CROSS, get: (x, z) => cells.get(key(x, z)), edge, D, rnd};
})();

function SKWORLD(canvas, api){
  const M = SKMAP, DIR = {right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1]};
  /* ---------- the hero: which square he is on, and how he moves. The same for both pictures ---------- */
  const s0 = M.spots[api.start] || M.spots[0], me = {x: s0.x, z: s0.z, px: s0.x, pz: s0.z, face: 'down', walk: null, t: 0, steps: 0, route: [], goal: -1, held: [], puff: 0, whole: 0};
  let view = null, on = false, last = 0, land = s0.r;
  const spotAt = (x, z) => { const q = M.get(x, z); return q && q.pad !== undefined ? q.pad : -1; }, here = () => spotAt(me.x, me.z);
  const landAt = () => { const q = M.get(me.x, me.z); return q ? (q.r >= 0 ? q.r : q.near) : 0; };
  const tell = () => { const i = here(); land = landAt(); if (i >= 0) api.save(i); api.spot(i, land); };
  const start = d => { const [dx, dz] = DIR[d]; me.face = d; if (!M.free(me.x + dx, me.z + dz)) return false; me.walk = {x: me.x, z: me.z}; me.x += dx; me.z += dz; me.t = 0; me.steps++; me.told = ''; api.spot(spotAt(me.x, me.z), landAt()); return true; };
  const speed = () => me.route.length > 14 ? 17 : me.route.length || me.held.length ? 8.5 : 7.5;
  function stepMe(dt){
    if (me.puff > 0){ me.puff = Math.max(0, me.puff - dt); if (!me.puff && me.goal >= 0){ const g = me.goal; me.goal = -1; tell(); api.enter(g); } return; }
    if (me.walk){ me.t += dt * speed(); if (me.t < 1){ me.px = me.walk.x + (me.x - me.walk.x) * me.t; me.pz = me.walk.z + (me.z - me.walk.z) * me.t; return; } me.walk = null; me.px = me.x; me.pz = me.z; land = landAt(); }
    if (me.route.length){ if (!start(me.route.shift())) me.route = []; else return; }
    if (me.held.length && start(me.held[me.held.length - 1])) return;
    if (me.goal >= 0 && spotAt(me.x, me.z) === me.goal){ const g = me.goal; me.goal = -1; tell(); api.enter(g); return; }
    if (me.told !== me.x + ',' + me.z){ me.told = me.x + ',' + me.z; tell(); }
  }
  /* go to a square: on foot when it is near, else in a puff of smoke, like a ninja */
  function go(x, z, goal = -1){
    if (me.puff) return; me.whole = 0; me.goal = -1; const p = M.path(me.x, me.z, x, z, 46);
    if (p && (p.length || goal >= 0)){ me.route = p; me.goal = goal; } else if (!p){ if (view) view.puff(me.x, me.z); me.walk = null; me.route = []; me.x = me.px = x; me.z = me.pz = z; me.face = 'down'; me.puff = .55; me.goal = goal; if (view) view.puff(x, z); land = landAt(); me.told = ''; }
  }
  /* a click on a level's square walks there; a click on the square he already stands on starts it */
  const tapped = q => { if (!q) return; if (q.pad === undefined) return go(q.x, q.z); if (here() === q.pad) return api.enter(q.pad); const s = M.spots[q.pad]; go(s.x, s.z); };
  const W = {
    here, step: d => { me.whole = 0; me.route = []; me.goal = -1; if (!me.walk && !me.puff) start(d); }, hold: (d, down) => { if (!d) return void (me.held = []); me.held = me.held.filter(k => k !== d); if (down){ me.held.push(d); me.route = []; me.goal = -1; me.whole = 0; } },
    whole: () => { me.whole = me.whole ? 0 : 1; }, run: v => { on = v; me.held = []; }, size: (w, h) => view && view.size(w, h), at: i => { const q = M.spots[i]; me.x = me.px = q.x; me.z = me.pz = q.z; me.walk = null; me.route = []; me.goal = -1; me.puff = 0; me.face = 'down'; land = q.r; me.told = ''; api.save(i); },
    won: i => { if (view) view.won(i); }, me, get land(){ return land; }, get view(){ return view; }
  };
  try { view = world3D(canvas, api, M, me, () => land, tapped, go); } catch (e) { console.warn('flat map:', e.message); const c = canvas.cloneNode(); canvas.replaceWith(c); c.id = 'sk3'; canvas = c; view = worldFlat(c, api, M, me, () => land, tapped); W.canvas = c; }
  const frame = now => { requestAnimationFrame(frame); if (!on || document.hidden){ last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (W.was !== me.whole){ W.was = me.whole; api.whole(me.whole); } try { stepMe(dt); view.draw(dt, now / 1000); } catch (e) { if (!W.err){ W.err = e; console.error(e); } } };
  requestAnimationFrame(frame);
  return W;
}

/* a finger or the mouse on the map: a tap goes there, a drag looks around, two fingers or the wheel zoom */
function mapHands(canvas, H){
  const pts = new Map(); let moved = 0, gap = 0;
  canvas.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; else { moved = 99; const [a, b] = [...pts.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); } try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId), r = canvas.getBoundingClientRect(); if (!p){ H.hover(e.clientX - r.left, e.clientY - r.top); return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (pts.size === 1){ moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) H.drag(dx, dy); } pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2){ const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) H.zoom(gap / g); gap = g; }
  });
  const up = e => { const had = pts.delete(e.pointerId), r = canvas.getBoundingClientRect(); if (had && e.type === 'pointerup' && moved <= 8 && !pts.size) H.tap(e.clientX - r.left, e.clientY - r.top); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); H.zoom(Math.exp(e.deltaY * .0012)); }, {passive: false});
}

/* ===================================================== the 3D picture ===================================================== */
function world3D(canvas, api, M, me, landNow, tapped, go){
  const T3 = window.THREE; if (!T3 || /[?&]flat/.test(location.search)) throw new Error('no 3D');
  const ren = new T3.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'}), touch = !!(window.PH && PH.touch);
  let ratio = Math.min(touch ? 1.6 : 1.75, window.devicePixelRatio || 1); ren.setPixelRatio(ratio); ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFShadowMap;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(46, 1.6, .5, 700), C = h => new T3.Color(h), V = (x, y, z) => new T3.Vector3(x, y, z);
  scene.fog = new T3.Fog(C(LANDS[0].sky), 40, 120); scene.background = C(LANDS[0].sky); scene.add(cam);
  /* ---------- the world curves away behind the hero, so the sky shows over the next islands ---------- */
  const bend = {value: .004}, midZ = {value: 0}, BEND = `vec4 wq = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
      wq = instanceMatrix * wq;
    #endif
    wq = modelMatrix * wq; float bd = max(0., uMid - wq.z); wq.y -= bd * bd * uBend; vec4 mvPosition = viewMatrix * wq; gl_Position = projectionMatrix * mvPosition;`;
  const bent = m => { m.onBeforeCompile = s => { s.uniforms.uBend = bend; s.uniforms.uMid = midZ; s.vertexShader = 'uniform float uBend, uMid;\n' + s.vertexShader.replace('#include <project_vertex>', BEND); }; return m; };
  const bentY = (y, z) => { const d = Math.max(0, midZ.value - z); return y - d * d * bend.value; };
  /* ---------- light ---------- */
  const hemi = new T3.HemisphereLight('#ffffff', '#8a7a90', 1.7), sun = new T3.DirectionalLight('#fff2d8', 2.3); scene.add(hemi, sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80}); sun.shadow.bias = -.0012; sun.shadow.normalBias = .04;
  /* ---------- pixel textures ---------- */
  const paint = (w, h, f) => { const c = document.createElement('canvas'), keep = cx; c.width = w; c.height = h; cx = c.getContext('2d', {willReadFrequently: true}); f(); cx = keep; return c; };
  const tex = (c, rep) => { const t = new T3.CanvasTexture(c); t.magFilter = T3.NearestFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  const lam = o => bent(new T3.MeshLambertMaterial(o)), flat = o => bent(new T3.MeshBasicMaterial(o));

  /* ---------- pixel art into blocks: only the sides you can see, joined into long strips ---------- */
  const ROUND = new Set(['pine', 'snowpine', 'sakura', 'bigsakura', 'maple', 'ginkgo', 'goldpine', 'darkpine', 'buoy', 'club', 'shoot', 'toro', 'bamboo']), VOX = {};
  function voxels(name, px = 1){                                       // px: how many picture pixels make one block (the giants use 1, far things more)
    if (VOX[name]) return VOX[name];
    const s = SPR[name], c = pic(name, 0), w = s.w, h = s.h, d = cx2d(c).getImageData(0, 0, w, h).data, col = (x, y) => { const i = (y * w + x) * 4; return x < 0 || y < 0 || x >= w || y >= h || d[i + 3] < 90 ? 0 : 1 + (d[i] << 16 | d[i + 1] << 8 | d[i + 2]); };
    const m = s.m, R = Math.ceil(m === 'flat' ? s.d / 2 : m === 'puff' ? s.d / 2 : m === 'hull3' ? 7 : w / 2), DZ = R * 2, deep = new Uint8Array(w * h * DZ);
    let x0 = w, x1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (col(x, y)){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    const mid = (x0 + x1 + 1) / 2;
    for (let y = 0; y < h; y++){
      let a = w, b = -1; for (let x = 0; x < w; x++) if (col(x, y)){ a = Math.min(a, x); b = Math.max(b, x); } if (b < 0) continue; const cxr = (a + b + 1) / 2, rr = (b - a + 1) / 2;
      for (let x = a; x <= b; x++) if (col(x, y)) for (let z = 0; z < DZ; z++){
        const q = z + .5 - R; let ok;
        if (m === 'flat') ok = Math.abs(q) < s.d / 2;
        else if (m === 'hull3'){ const g = Math.floor(x / 5.4); ok = Math.abs(q - [3, -4, 1][Math.min(2, g)]) < 1.6; }
        else if (m === 'puff'){ const u = (x + .5 - cxr) / rr, v = (y + .5 - h / 2) / (h / 2 + 1); ok = Math.abs(q) < s.d / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), .5) * Math.pow(1 - Math.pow(Math.abs(v), 4), .5) + .6; }
        else { const X = Math.floor(mid + q); ok = !!col(X, y) && (!ROUND.has(name) || Math.hypot(x + .5 - mid, q) <= rr + Math.abs(cxr - mid) + .2); }
        if (ok) deep[(y * w + x) * DZ + z] = 1;
      }
    }
    const at = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < w && y < h && z < DZ && deep[(y * w + x) * DZ + z], sideCol = (x, y, z) => m === 'hull' ? col(Math.floor(mid + z + .5 - R), y) || col(x, y) : col(x, y);
    const pos = [], nor = [], clr = [], tmp = new T3.Color(), quad = (v, n, c0) => { tmp.setHex(c0 - 1, T3.SRGBColorSpace); for (const k of [0, 1, 2, 0, 2, 3]){ pos.push((v[k][0] - mid) / 16, (h - v[k][1]) / 16, (v[k][2] - R) / 16); nor.push(...n); clr.push(tmp.r, tmp.g, tmp.b); } };
    for (let y = 0; y < h; y++) for (let z = 0; z < DZ; z++) for (const face of ['f', 't']){                 // front and top: strips along x
      let run = -1, rc = 0; for (let x = 0; x <= w; x++){ const c1 = at(x, y, z) && !(face === 'f' ? at(x, y, z + 1) : at(x, y - 1, z)) ? col(x, y) : 0; if (c1 === rc) continue; if (rc) face === 'f' ? quad([[run, y + 1, z + 1], [x, y + 1, z + 1], [x, y, z + 1], [run, y, z + 1]], [0, 0, 1], rc) : quad([[run, y, z + 1], [x, y, z + 1], [x, y, z], [run, y, z]], [0, 1, 0], rc); run = x; rc = c1; }
    }
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (const o of [1, -1]){                       // left and right: strips along z
      let run = -1, rc = 0; for (let z = 0; z <= DZ; z++){ const c1 = at(x, y, z) && !at(x + o, y, z) ? sideCol(x, y, z) : 0; if (c1 === rc) continue; const X = o > 0 ? x + 1 : x; if (rc) quad(o > 0 ? [[X, y + 1, z], [X, y + 1, run], [X, y, run], [X, y, z]] .map((q, i) => [q[0], q[1], [run + (z - run), run, run, z][i]]).reverse() : [[X, y + 1, run], [X, y + 1, z], [X, y, z], [X, y, run]], [o, 0, 0], rc); run = z; rc = c1; }
    }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(clr, 3)); return VOX[name] = g;
  }
  const cx2d = c => c.getContext('2d');
  const VM = lam({vertexColors: true, side: T3.DoubleSide}), GM = flat({vertexColors: true, side: T3.DoubleSide});

  /* ---------- the ground of an island: one picture painted with the game's own tiles, laid over blocks ---------- */
  const groups = M.ISL.map(I => { const g = new T3.Group(); scene.add(g); return g; }), moving = [];
  function solid(list, W0, Z0, w, h, canvas, sideRow, deep){            // tops from the picture, sides from its bottom rows
    const pos = [], nor = [], uv = [], H = canvas.height / 16, q4 = (v, n, t) => { for (const k of [0, 1, 2, 0, 2, 3]){ pos.push(...v[k]); nor.push(...n); uv.push(t[k][0] / w, 1 - t[k][1] / H); } };
    const hOf = (x, z) => { const c = M.get(x, z); return c && list.has(c) ? c.h : -99; };
    for (const c of list){
      const x = c.x - .5, z = c.z - .5, y = c.h, u = c.x - W0, v = c.z - Z0;
      q4([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y, z], [x, y, z]], [0, 1, 0], [[u, v + 1], [u + 1, v + 1], [u + 1, v], [u, v]]);
      for (const [dx, dz, a, b] of [[0, 1, [x, z + 1], [x + 1, z + 1]], [1, 0, [x + 1, z + 1], [x + 1, z]], [-1, 0, [x, z], [x, z + 1]]]){
        const lo = Math.max(hOf(c.x + dx, c.z + dz), y - deep); if (lo >= y - .01) continue; const su = ((c.x + c.z) % (w - 1) + (w - 1)) % (w - 1);
        for (let y1 = y, n = 0; y1 > lo + .01; y1 -= 1, n++){ const y0 = Math.max(lo, y1 - 1), r = sideRow + Math.min(2, n), f = y1 - y0; q4([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [dx, 0, dz], [[su, r + f], [su + 1, r + f], [su + 1, r], [su, r]]); }
      }
    }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); return g;
  }
  const PATHS = [['#d9b47c', '#c29a62', '#eccd9c'], ['#b98a55', '#8f6436', '#d6aa74'], ['#a9bdd2', '#8aa2bc', '#c9d9e8'], ['#e8d6a2', '#c9b276', '#f6eac4'], ['#f6e3e6', '#dcbcc6', '#ffffff'], ['#c9ccd2', '#9a9ea8', '#e6e9ee'], ['#e2a45a', '#b87a38', '#ffc988'], ['#8f9bb8', '#6a7694', '#b4bfd8'], ['#a698b8', '#7e7094', '#c6bad6'], ['#54403f', '#3a2b2b', '#ff8a2c'], ['#3a3f70', '#2a2e56', '#48f0ff'], ['#ffd45a', '#e0a628', '#fff2b0']];
  const slab = (r, x, y) => { const [a, b, c] = PATHS[r]; P(b, 0, 0, 16, 16); P(a, 0, 0, 7, 7); P(a, 8, 0, 8, 7); P(a, 0, 8, 10, 7); P(a, 11, 8, 5, 7); P(c, 0, 0, 7, 1); P(c, 8, 0, 8, 1); P(c, 0, 8, 10, 1); P(c, 11, 8, 5, 1); for (let k = 0; k < 4; k++) P(k % 2 ? b : c, Math.floor(hash(x, y, 60 + k) * 15), Math.floor(hash(x, y, 70 + k) * 15)); };
  function islandPic(I){
    const own = [...M.cells.values()].filter(q => q.r === I.r); TH = LANDS[I.r];
    return paint(27 * 16, 27 * 16, () => {
      for (const q of own){ const X = q.dx + 13, Y = q.dz + 12; grass(X, Y); if (q.kind !== 'ground') at(X, Y, () => slab(I.r, X, Y)); }
      for (let x = 0; x < 27; x++) for (let k = 0; k < 3; k++){ wall(x, 24 + k); at(x, 24 + k, () => { if (!k){ P(TH.grassLo, 0, 0, 16, 2); for (let i = 0; i < 16; i += 2) P(TH.grass, i, 0, 1, 3 + Math.floor(hash(x * 16 + i, 1, 40) * 3)); } P(`rgba(20,12,40,${k * .16})`, 0, 0, 16, 16); }); }
    });
  }
  /* the levels: big squares on the ground with their number. Asleep they are grey, worn stone; finishing the level brings them to life: golden, with a glow round the edge */
  const FONT = '"Shojumaru", "Baloo 2", serif', padG = new T3.BoxGeometry(2.7, .16, 2.7), sideM = {no: lam({color: '#55575f'}), yes: flat({color: '#c98a10'})}, levels = [];
  function numberPic(i, gold){
    const c = document.createElement('canvas'), g = c.getContext('2d'), n = 162, R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(a * 9, b * 9, w * 9, h * 9); }; c.width = c.height = n;
    if (gold){ R('#b8780c', 0, 0, 18, 18); R('#ffd23f', 1, 1, 16, 16); R('#fff6c4', 1, 1, 16, 1); R('#fff6c4', 1, 1, 1, 16); R('#ffe88a', 3, 3, 12, 12); for (const [a, b] of [[1, 1], [15, 1], [1, 15], [15, 15]]) R('#e09a1c', a, b, 2, 2); }
    else { R('#5a5c64', 0, 0, 18, 18); R('#7c7f88', 1, 1, 16, 16); R('#90939c', 1, 1, 16, 1); R('#90939c', 1, 1, 1, 16); R('#a8abb4', 3, 3, 12, 12); R('#6b6e77', 3, 3, 12, 1); R('#6b6e77', 3, 3, 1, 12); R('#abaeb6', 4, 14, 11, 1); for (const [a, b] of [[1, 1], [15, 1], [1, 15], [15, 15]]) R('#686b74', a, b, 2, 2);
      for (let q = 0; q < 26; q++) R(q % 2 ? '#9c9fa8' : '#b3b6be', 4 + Math.floor(M.rnd(i, q, 5) * 10), 4 + Math.floor(M.rnd(i, q, 6) * 10), 1, 1); }
    const t = String(i + 1); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.save(); g.translate(n / 2, n / 2); g.scale(1, 1.24); g.font = `${t.length > 2 ? 42 : 52}px ${FONT}`; const m = g.measureText(t), w = Math.min(1, 84 / m.width); g.scale(w, 1); const y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; if (gold){ g.lineWidth = 5; g.strokeStyle = '#fff6c4'; g.strokeText(t, 0, y); } else { g.fillStyle = '#c3c6cd'; g.fillText(t, 2.5, y + 2.5); } g.fillStyle = gold ? '#7a2a00' : '#22242b'; g.fillText(t, 0, y); g.restore(); return c;
  }
  const beamT = tex(paint(4, 32, () => { for (let y = 0; y < 32; y++){ cx.fillStyle = `rgba(255,206,60,${Math.pow(y / 32, 2) * .5})`; cx.fillRect(0, y, 4, 1); } })), beamM = flat({map: beamT, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide, fog: false}), beamG = new T3.CylinderGeometry(1.92, 1.92, 1, 4, 1, true); beamG.translate(0, .5, 0); beamG.rotateY(Math.PI / 4);
  function dress(i){                                                    // give level i its square and light
    const o = levels[i], gold = api.isDone(i), t = new T3.CanvasTexture(numberPic(i, gold)), side = gold ? sideM.yes : sideM.no; t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8;
    if (o.top){ o.top.map.dispose(); o.top.dispose(); } o.top = (gold ? flat : lam)({map: t}); o.pad.material = [side, side, o.top, side, side, side]; o.beam.visible = o.gold = gold;
  }
  /* the big sights: [name, x, z, size, height above the ground] from the middle of the island; in the water or on the hill behind */
  const BIG = [
    [['minka', -7, -9, 1.5], ['minka', 7, -9, 1.35], ['crow', 11, -4, 1.3]],
    [['bigwave', 17, -10, 2.4, -1.5], ['octopus', -7, -9, 1.55], ['boat', -16, 8, 1.6, -.9], ['wave', 16, 1, 2, -1.4], ['wave', 14, 9, 1.7, -1.4], ['wave', -15, -7, 2, -1.4], ['koi', 18, 5, 2, -.6], ['boat', 7, -9, 1.35]],
    [['gassho', -7, -9, 1.45], ['kamakura', 6, -9, 1.5], ['yuki', 11, -5, 1.5]],
    [['bigtanuki', -7, -9, 1.7], ['teahouse', 7, -9, 1.5]],
    [['bigsakura', -7, -9, 1.5], ['bigneko', 7, -9, 1.75]],
    [['pagoda', -7, -9, 1.35], ['buddha', 7, -9, 1.6]],
    [['yagura', -7, -9, 1.35], ['stall', 7, -8, 1.6], ['goldfish', 14, -13, 2.2, 3.5]],
    [['keep', -7, -10, 1.35], ['toad', 7, -9, 1.6]],
    [['skull', -7, -9, 1.6], ['dead', 5, -9, 1.7], ['grave', 9, -9, 1.6]],
    [['volcano', -7.5, -10, 1.75], ['bigoni', 7, -9, 1.5]],
    [['tower', -7.5, -9, 1.5], ['building', 5.5, -9, 1.35], ['kaiju', 9.5, -10, 1.55]],
    [['goldtemple', -7, -9, 1.6], ['dragon', 9, -10, 1.8, 2.5]]];
  const built = [];
  /* an island is built in small jobs, so the page never stops */
  const jobs = [];
  function build(r){
    if (built[r]) return; built[r] = 1; const I = M.ISL[r], G = groups[r], own = [...M.cells.values()].filter(q => q.r === r), low = touch;
    jobs.push(() => {
      const m = new T3.Mesh(solid(new Set(own), I.x - 13, I.z - 12, 27, 24, islandPicOf(r), 24, r === 11 ? 3 : 4.5), lam({map: tex(islandPicOf(r))})); m.receiveShadow = true; m.castShadow = true; G.add(m);
      for (let k = 0; k < 12; k++){ const i = r * 12 + k, q = M.spots[i], pad = new T3.Mesh(padG, sideM.no), beam = new T3.Mesh(beamG, beamM); pad.position.set(q.x, q.h + .06, q.z); pad.receiveShadow = true; beam.position.set(q.x, q.h + .1, q.z); beam.renderOrder = 5; G.add(pad, beam); levels[i] = {pad, beam}; dress(i); }
    });
    /* the ground beyond: the colours of this land float round the island */
    jobs.push(() => {
      TH = LANDS[r]; const w = 40, h = 38, c = paint(w * 16, h * 16, () => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const e = M.edge(r, (x - 19.5) / 1.42, (y - 19.5) / 1.45); if (e > .02 && (e > .12 || M.rnd(x, y, r) < .6)) outside(x, y); } });
      if (r === 11) return; const m = new T3.Mesh(new T3.PlaneGeometry(w, h, 1, 12), lam({map: tex(c), transparent: true, alphaTest: .5})); m.rotation.x = -Math.PI / 2; m.position.set(I.x, -1.32 + r * .004, I.z); m.receiveShadow = true; G.add(m);
    });
    const by = {}; for (const q of own) if (q.prop && !(low && M.rnd(q.x, q.z, 5) < .3)){ let list = LANDS[r].small3 || LANDS[r].small; list = list.filter(n => SPR[n].h / 16 * 1.32 < q.tall); if (!list.length) list = ['rock']; const n = list[Math.floor(M.rnd(q.x, q.z, 2) * list.length)]; (by[n] = by[n] || []).push(q); }
    for (const n in by) jobs.push(() => {
      const L = by[n], s = SPR[n], live = s.fx && s.fx !== 'glow' && s.fx !== 'blink', m = new T3.InstancedMesh(voxels(n), s.fx === 'glow' || s.fx === 'blink' || s.fx === 'ghost' ? GM : VM, L.length), X = new T3.Matrix4();
      const spots = L.map(q => ({x: q.x + (M.rnd(q.x, q.z, 3) - .5) * .4, y: q.h, z: q.z + (M.rnd(q.x, q.z, 4) - .5) * .4, s: 1.15 + M.rnd(q.x, q.z, 6) * .35, k: M.rnd(q.x, q.z, 7) * 6.3})); spots.forEach((p, k) => { X.makeScale(p.s, p.s, p.s).setPosition(p.x, p.y, p.z); m.setMatrixAt(k, X); });
      m.castShadow = true; m.receiveShadow = s.fx !== 'glow'; m.frustumCulled = false; G.add(m); if (live) moving.push({m, spots, fx: s.fx, r});
    });
    for (const [n, x, z, k, y] of BIG[r]) jobs.push(() => { const s = SPR[n], q = M.get(I.x + Math.round(x), I.z + Math.round(z)), m = new T3.Mesh(voxels(n), s.fx === 'glow' || s.fx === 'blink' ? GM : VM), base = y !== undefined && !(q && y === undefined) ? (r === 11 ? I.h : 0) + y : q ? q.h : 0; m.scale.setScalar(k); m.position.set(I.x + x, base, I.z + z); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; G.add(m); if (s.fx === 'bob') moving.push({one: m, y: base, r, k: x}); });
    jobs.push(() => { const m = new T3.Mesh(voxels('torii'), api.landDone(r) === 12 ? goldM : VM), c = r && r < 11 ? M.CROSS[(r - 1) >> 1] : null, s = Math.sign(I.x), gx = c ? s * 6 : 0, gz = c ? c.z : r ? I.z + 15 : I.z - 14, q = M.get(gx, gz); m.scale.set(2.5, 2.3, 2.3); m.position.set(gx, q ? q.h - .1 : I.h, gz); if (c) m.rotation.y = -s * Math.PI / 2 * .999; m.castShadow = true; m.frustumCulled = false; G.add(m); gates[r] = m; });
  }
  const gates = [], goldM = flat({color: '#ffd23f', side: T3.DoubleSide}), pics = {}, islandPicOf = r => pics[r] = pics[r] || islandPic(M.ISL[r]);
  goldM.onBeforeCompile = (o => s => { o(s); s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vN;\nvoid main() { vN = dot(normal, vec3(.15, 1., .6));'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vN;\nvoid main() {').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb *= .62 + .45 * vN;'); })(goldM.onBeforeCompile);

  /* ---------- bridges: planks and red rails; golden stairs up to heaven ---------- */
  {
    const list = [...M.cells.values()].filter(q => q.r < 0), c = paint(16 * 4, 16 * 2, () => {
      at(0, 0, () => { P('#4a2a10', 0, 0, 16, 16); for (let j = 0; j < 16; j += 4){ P('#b07535', 0, j, 16, 3); P('#d69a52', 0, j, 16, 1); P('#7a4c22', (j * 5) % 14, j + 1, 2, 1); } });
      at(1, 0, () => { P('#4a2a10', 0, 0, 16, 16); for (let j = 0; j < 16; j += 4){ P('#b07535', j, 0, 3, 16); P('#d69a52', j, 0, 1, 16); P('#7a4c22', j + 1, (j * 5) % 14, 1, 2); } });
      at(2, 0, () => { P('#d8961c', 0, 0, 16, 16); P('#ffd23f', 0, 0, 16, 14); P('#fff3a8', 0, 0, 16, 3); P('#ffe07a', 2, 6, 5, 2); P('#ffe07a', 9, 9, 5, 2); });
      at(3, 0, () => { P('#8a2418', 0, 0, 16, 16); P('#d8402f', 0, 0, 16, 9); P('#ff7a62', 0, 0, 16, 2); });
      for (let x = 0; x < 4; x++) at(x, 1, () => { P(x === 2 ? '#c07f10' : '#6a3a1a', 0, 0, 16, 16); P(x === 2 ? '#e8b02c' : '#8f5528', 0, 0, 16, 5); });
    });
    const g = new T3.BoxGeometry(1, .36, 1), kinds = {a: [], b: [], sky: []}; for (const q of list) (q.sky ? kinds.sky : q.flat ? kinds.b : kinds.a).push(q);
    const face = (cx0, cy0) => { const g2 = g.clone(), uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++){ const top = i >= 8 && i < 12; uv.setXY(i, (cx0 + uv.getX(i) * .98 + .01) / 4, 1 - ((top ? 0 : 1) + (1 - uv.getY(i)) * .98 + .01) / 2); } return g2; }, t = tex(c); t.generateMipmaps = false; t.minFilter = T3.NearestFilter;
    const X = new T3.Matrix4(); [['a', 0], ['b', 1], ['sky', 2]].forEach(([k, u]) => { const m = new T3.InstancedMesh(face(u, 0), lam({map: t}), kinds[k].length); kinds[k].forEach((q, i) => { X.makeTranslation(q.x, q.h - .18, q.z); m.setMatrixAt(i, X); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
    const rail = list.filter(q => q.side && !q.sky && !q.mid && !(!q.flat && M.CROSS.some(c => Math.abs(c.z - q.z) < 2))), post = rail.filter(q => q.k % 3 === 0), red = lam({color: '#e0402f'}), many = (geo, mat, L, f) => { const m = new T3.InstancedMesh(geo, mat, L.length); L.forEach((q, i) => { f(X, q); m.setMatrixAt(i, X); }); m.castShadow = true; m.frustumCulled = false; scene.add(m); };
    const off = q => q.flat ? [0, q.side * .42] : [q.side * .42, 0], put = (X, q, y) => { const [a, b] = off(q); X.makeTranslation(q.x + a, q.h + y, q.z + b); };
    many(new T3.BoxGeometry(1.02, .3, .13), red, rail.filter(q => q.flat), (X, q) => put(X, q, .62)); many(new T3.BoxGeometry(.13, .3, 1.02), red, rail.filter(q => !q.flat), (X, q) => put(X, q, .62));
    many(new T3.BoxGeometry(.24, .95, .24), red, post, (X, q) => put(X, q, .45)); many(new T3.BoxGeometry(.3, .16, .3), lam({color: '#ffd23f'}), post, (X, q) => put(X, q, .98));
    many(new T3.BoxGeometry(.3, 4, .3), lam({color: '#8a2a20'}), post.filter(q => q.k % 6 === 0), (X, q) => put(X, q, -2.1));
    /* little white clouds under the golden stairs */
    const puffs = list.filter(q => q.sky && !q.side && q.k % 5 === 1); jobs.push(() => many(voxels('cloud'), VM, puffs, (X, q) => X.makeScale(1.9, 1.5, 1.9).setPosition(q.x, q.h - 1.9, q.z + .4)));
  }
  jobs.push(() => { const I = M.ISL[11], L = []; for (let k = 0; k < 26; k++){ const a = k / 26 * 6.283; L.push([I.x + Math.cos(a) * 13, I.h - 3.2 - (k % 3) * .5, I.z - 1 + Math.sin(a) * 11.5]); } const m = new T3.InstancedMesh(voxels('cloud'), VM, L.length), X = new T3.Matrix4(); L.forEach((p, i) => { X.makeScale(3, 2.6, 3).setPosition(...p); m.setMatrixAt(i, X); }); m.frustumCulled = false; groups[11].add(m); });

  /* ---------- the sea, and far away in the sky: the red sun and Mount Fuji ---------- */
  const seaT = tex(paint(64, 64, () => { P('#3a86d6', 0, 0, 64, 64); for (let k = 0; k < 46; k++){ const x = Math.floor(hash(k, 1, 9) * 60), y = Math.floor(hash(k, 2, 9) * 63), w = 3 + Math.floor(hash(k, 3, 9) * 6); P(['#4a98e4', '#2f76c4', '#7fbdf2'][k % 3], x, y, w, 1); if (k % 5 === 0) P('#cfe8ff', x + 1, y, 2, 1); } }), 1); seaT.repeat.set(180, 180);
  const seaG = new T3.PlaneGeometry(720, 720, 1, 180), sea = new T3.Mesh(seaG, lam({map: seaT})); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.6; sea.receiveShadow = true; sea.frustumCulled = false; scene.add(sea);
  const farT = tex(paint(256, 96, () => {
    for (let j = -34; j <= 34; j++){ const w = Math.sqrt(34 * 34 - j * j); if (j + 36 < 96) P(j > 8 && j % 6 < 2 ? 'rgba(0,0,0,0)' : j < -12 ? '#ff6a52' : '#e8402f', 176 - w, 36 + j, w * 2, 1); }
    for (let j = 0; j < 78; j++){ const l = 8 + Math.pow(j / 77, 1.35) * 96, a = 96 - l, sn = 20 + Math.floor(hash(j, 1, 5) * 3); P('#5a78b8', a, 18 + j, l * 2, 1); P('#7391cc', a, 18 + j, l, 1); if (j < 28) for (let x = 0; x < l * 2; x += 3) if (j < 16 + ((x * 7) % 11)) P(x < l ? '#ffffff' : '#d3dff2', a + x, 18 + j, Math.min(3, l * 2 - x), 1); }
  })); farT.minFilter = T3.LinearFilter; farT.generateMipmaps = false;
  const farM = new T3.MeshBasicMaterial({map: farT, transparent: true, fog: false, depthWrite: false}), far = new T3.Mesh(new T3.PlaneGeometry(256, 96), farM); far.renderOrder = -5; cam.add(far);

  /* ---------- the hero, in blocks: his head, coat and shoes are cut out of the game's own drawings ---------- */
  const hero = new T3.Group(), parts = {}, u = 1 / 16 * 1.3; scene.add(hero); let wears = -1;
  function heroSkin(r){
    wears = r; while (hero.children.length) hero.remove(hero.children[0]); const O = OUTFITS[r], pal = {...PAL, ...O.pal};
    const cut = (f, x, y, w, h, fill) => { const c = paint(16, 16, () => heroPixels(r, f, 0, true)), t = paint(w, h, () => { P(fill, 0, 0, w, h); cx.drawImage(c, x, y, w, h, 0, 0, w, h); const d = cx.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i] === 27 && a[i + 1] === 22 && a[i + 2] === 32){ const X = i / 4 % w, Y = i / 4 / w | 0; if (X === 0 || Y === 0 || X === w - 1 || Y === h - 1){ const g = parseInt(fill.slice(1), 16); a[i] = g >> 16; a[i + 1] = g >> 8 & 255; a[i + 2] = g & 255; } } cx.putImageData(d, 0, 0); }); return lam({map: tex(t)}); }, plain = c => lam({color: c});
    const mk = (w, h, d, mats, x, y, z, g = hero) => { const m = new T3.Mesh(new T3.BoxGeometry(w * u, h * u, d * u), mats); m.position.set(x * u, y * u, z * u); m.castShadow = true; g.add(m); return m; };
    const hair = pal.H, coat = pal.W, body = new T3.Group(); hero.add(body); parts.body = body;
    const right = cut('right', 3, 1, 9, 8, hair), left = right.clone(); left.map = right.map.clone(); left.map.wrapS = T3.RepeatWrapping; left.map.repeat.x = -1; left.map.offset.x = 1; left.onBeforeCompile = right.onBeforeCompile;
    mk(11, 8.6, 9.6, [right, left, plain(hair), plain(pal.s), cut('down', 3, 1, 10, 8, hair), cut('up', 3, 1, 10, 8, hair)], 0, 12.6, 0, body);
    mk(9, 5, 6.4, [plain(pal.w), plain(pal.w), plain(coat), plain(coat), cut('down', 4, 9, 8, 4, coat), cut('up', 4, 9, 8, 4, coat)], 0, 6, 0, body); mk(9.3, 1.1, 6.7, plain(pal.N), 0, 4.4, 0, body);
    parts.arms = [-1, 1].map(s => { const g = new T3.Group(); g.position.set(s * 5.6 * u, 8 * u, 0); body.add(g); mk(2.4, 4, 3, plain(coat), 0, -1.6, 0, g); mk(2.2, 1.6, 2.8, plain(pal.S), 0, -4.2, 0, g); return g; });
    parts.legs = [-1, 1].map(s => { const g = new T3.Group(); g.position.set(s * 2.4 * u, 3.8 * u, 0); hero.add(g); mk(3.6, 2.4, 4, plain(pal.w), 0, -1.1, 0, g); mk(3.8, 1.6, 5, plain(pal.G), 0, -3, .4, g); return g; });
    if (pal.R !== hair && r !== 7) mk(2, 1.4, 4.5, plain(pal.R), 3, 13.6, -6, body);
    for (const [x, y, z, w, h, d, c] of O.hat3 || []) mk(w, h, d, plain(c), x, 17 + y + h / 2, z, body);
  }
  /* ---------- bits: smoke, golden sparks, and the weather ---------- */
  const bitG = new T3.BoxGeometry(1, 1, 1), bits = new T3.InstancedMesh(bitG, flat({color: '#ffffff'}), 260), air = new T3.InstancedMesh(bitG, flat({color: '#ffffff', fog: false}), 150), live = [], XX = new T3.Matrix4(), cc = new T3.Color(); bits.frustumCulled = air.frustumCulled = false; scene.add(bits, air); for (let i = 0; i < 260; i++) bits.setColorAt(i, cc.set('#fff')); for (let i = 0; i < 150; i++) air.setColorAt(i, cc.set('#fff'));
  const burst = (x, y, z, n, cols, sp, life, size, grav = 7) => { for (let i = 0; i < n && live.length < 260; i++){ const a = Math.random() * 6.283, e = Math.random() * 1.5, v = sp * (.5 + Math.random() * .6); live.push({x, y, z, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v, vz: Math.sin(a) * Math.cos(e) * v, t: 0, life: life * (.7 + Math.random() * .5), s: size * (.6 + Math.random() * .7), c: cols[i % cols.length], g: grav}); } };
  let airLand = -1, party = 0, partyAt = null, pend = [];
  function weather(r, t, tx, ty, tz){
    const A = AIR[LANDS[r].air], cols = A.c || LANDS[r].leaf; if (airLand !== r){ airLand = r; for (let i = 0; i < 150; i++) air.setColorAt(i, cc.set(cols[i % cols.length])); air.instanceColor.needsUpdate = true; }
    const n = Math.min(150, Math.round(A.n * 1.6)), md = (a, b) => ((a % b) + b) % b;
    for (let i = 0; i < 150; i++){ if (i >= n || me.whole || (A.wink && Math.sin(t * 2.2 + i * 1.7) < -.25)){ XX.makeScale(0, 0, 0); air.setMatrixAt(i, XX); continue; } const s = A.s * .055, x = md(M.rnd(i, 1, 1) * 30 + t * A.vx * .12 + Math.sin(t * 1.3 + i) * A.sway * .1 - tx, 30) + tx - 15, y = md(M.rnd(i, 2, 1) * 12 - t * A.vy * .11, 12) + ty, z = md(M.rnd(i, 3, 1) * 24 + Math.cos(t + i) * A.sway * .06 - tz, 24) + tz - 15; XX.makeScale(s, s * (A.l || 1), s).setPosition(x, y, z); air.setMatrixAt(i, XX); } air.instanceMatrix.needsUpdate = true;
  }
  /* ---------- names over the islands ---------- */
  const signs = M.ISL.map((I, r) => { const s = new T3.Sprite(new T3.SpriteMaterial({transparent: true, depthTest: false, fog: false})); s.renderOrder = 20; s.center.set(.5, 0); scene.add(s); return s; });
  function sign(r){
    const n = api.landDone(r), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 720; c.height = 200; g.textAlign = 'center'; g.lineJoin = 'round'; const line = (t, y, f, col) => { g.font = f; g.lineWidth = 16; g.strokeStyle = '#1b1030'; g.strokeText(t, 360, y, 690); g.fillStyle = col; g.fillText(t, 360, y, 690); };
    line(LANDS[r].name, 84, `66px ${FONT}`, n === 12 ? '#ffd23f' : '#ffffff'); line(`Levels ${r * 12 + 1}-${r * 12 + 12} · ${n} Completed`, 152, `40px ${FONT}`, n === 12 ? '#fff0a0' : '#ffd9e4');
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; if (signs[r].material.map) signs[r].material.map.dispose(); signs[r].material.map = t; signs[r].material.needsUpdate = true;
  }
  M.ISL.forEach((I, r) => sign(r)); if (document.fonts) document.fonts.load('40px "Shojumaru"', '0123456789Levels').then(() => { M.ISL.forEach((I, r) => sign(r)); levels.forEach((o, i) => o && dress(i)); }).catch(() => {});

  /* ---------- camera ---------- */
  let vw = 800, vh = 500, zoom = 1, k = me.whole; const look = V(me.x, 1, me.z), pan = {x: 0, z: 0}, prev = {x: me.px, z: me.pz}, sky = C(LANDS[landNow()].sky), tint3 = C(LANDS[landNow()].light); let night = LANDS[landNow()].night ? 1 : 0;
  function place(dt, snap){
    const q = M.get(Math.round(me.px), Math.round(me.pz)), gy = q ? q.h : 0, a = snap ? 1 : 1 - Math.exp(-dt * 7), asp = vw / vh; k += (me.whole - k) * (snap ? 1 : 1 - Math.exp(-dt * 4)); if (Math.abs(me.whole - k) < .001) k = me.whole;
    const tx = me.px + pan.x, tz = me.pz + pan.z; look.x += (tx * (1 - me.whole) - look.x) * a; look.z += ((me.whole ? -74 : tz - (vw < vh ? 3.6 : 1.2)) - look.z) * a; look.y += ((me.whole ? 0 : gy + .8) - look.y) * a;
    const wide = Math.min(1.5, Math.max(1, 1.25 / asp)), near = 19 * zoom * Math.pow(wide, .8), all = Math.max(218, 130 / Math.min(asp, 1.7)), d = near + (all - near) * k, p = .7 + .3 * k + (zoom - 1) * .07 * (1 - k);
    midZ.value = look.z + 1; bend.value = .0062 * (1 - k) * Math.min(1, 1.35 / Math.max(1, zoom * .9)); cam.position.set(look.x, look.y + Math.sin(p) * d, look.z + Math.cos(p) * d); cam.lookAt(look.x, look.y, look.z); cam.updateMatrixWorld();
    scene.fog.near = d + 22 + 200 * k; scene.fog.far = d + 78 + 400 * k; sea.position.x = Math.round(look.x / 4) * 4; sea.position.z = Math.round((look.z - 60) / 4) * 4;
    const kb = Math.max(1e-6, bend.value), c0 = cam.position.z - midZ.value, dd = Math.sqrt(c0 * c0 + (cam.position.y + 1.6) / kb) - c0, top = Math.tan(p - Math.atan(2 * kb * dd)) * 420; far.position.set(-look.x * .8 + 6, top + 29, -420); far.scale.setScalar(.72); far.visible = k < .02;                // the mountain stands on the rim of the sea
    sun.position.set(look.x - 9, look.y + 24, look.z + 13); sun.target.position.set(look.x, look.y, look.z - 3); const S = 19 * Math.max(1, zoom * wide * .85) + 62 * k; if (Math.abs(sun.shadow.camera.right - S) > .5){ Object.assign(sun.shadow.camera, {left: -S, right: S, top: S, bottom: -S, far: 80 + 130 * k}); sun.shadow.camera.updateProjectionMatrix(); }
  }
  const toScreen = (x, y, z) => { const v = V(x, bentY(y, z), z).project(cam); return v.z > 1 ? null : [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; };
  function pick(x, y){                                                   // the square (or crate) nearest to where you pointed
    let hit = null, bd = 1e9; for (const q of M.cells.values()){ if (q.block) continue; if (!me.whole && (Math.abs(q.x - look.x) > 45 || q.z - look.z > 20 || q.z - look.z < -50)) continue;
      const s = toScreen(q.x, q.h, q.z); if (!s) continue; const dd = Math.hypot(s[0] - x, s[1] - y) - (q.pad !== undefined ? (touch ? 10 : 4) : 0); if (dd < bd){ bd = dd; hit = q; } }
    if (bd > (me.whole ? 60 : 44) || !hit) return null; return hit;
  }
  mapHands(canvas, {
    hover(x, y){ const q = pick(x, y); canvas.style.cursor = me.whole || q ? 'pointer' : 'grab'; },
    drag(dx, dy){ if (me.whole) return; const s = zoom * 16 / vh; pan.x -= dx * s; pan.z -= dy * s * 1.35; pan.x = Math.max(-34 - me.px, Math.min(34 - me.px, pan.x)); pan.z = Math.max(-190 - me.pz, Math.min(10 - me.pz, pan.z)); },
    zoom(f){ if (me.whole){ if (f < 1){ me.whole = 0; zoom = 2.1; } return; } zoom = Math.max(.65, zoom * f); if (zoom > 2.7){ zoom = 1; me.whole = 1; } },
    tap(x, y){
      if (me.whole){ let b = null, bd = 1e9; M.ISL.forEach((I, r) => { const s = toScreen(I.x, I.h, I.z); if (s){ const d = Math.hypot(s[0] - x, s[1] - y); if (d < bd){ bd = d; b = I; } } }); if (b){ me.whole = 0; zoom = Math.min(zoom, 1.3); if (b.r !== landNow()){ let i = b.r * 12; while (i < b.r * 12 + 11 && api.isDone(i)) i++; const q = M.spots[i]; go(q.x, q.z); } } return; }
      const q = pick(x, y); if (q) tapped(q);
    }});
  /* ---------- every frame ---------- */
  let slow = 0, frames = 0, shown = 0;
  function draw(dt, t){
    const r = landNow(), L = LANDS[r]; if (wears !== r) { const first = wears < 0; heroSkin(r); if (!first){ const q = M.get(me.x, me.z); burst(me.px, (q ? q.h : 0) + .8, me.pz, 16, ['#ffffff', '#fff0a0', L.sky], 3, .5, .16, 2); } }
    if (me.walk || me.puff || me.held.length){ pan.x *= Math.exp(-dt * 6); pan.z *= Math.exp(-dt * 6); }
    /* build what is near first; one job a frame, more while nothing is on the screen yet */
    const rank = M.ISL.map(I => [Math.hypot(I.x - look.x, (I.z - look.z) * 1.1), I.r]).sort((a, b) => a[0] - b[0]); for (const [d, i] of rank) if (!built[i] && (d < 62 || me.whole || jobs.length === 0)){ build(i); if (d > 40) break; }
    const t0 = performance.now(); while (jobs.length && performance.now() - t0 < (frames < 3 ? 260 : 9)) jobs.shift()();
    place(dt, frames++ < 2);
    groups.forEach((g, i) => { const I = M.ISL[i]; g.visible = !!me.whole || k > .02 || (Math.abs(I.x - look.x) < 58 && I.z - look.z < 34 && I.z - look.z > (touch ? -56 : -72)); });
    /* sky and light follow the land you are in: it gets dark in Ninja Castle, white in Snow Country */
    const e = 1 - Math.exp(-dt * 2.2), wh = me.whole; sky.lerp(cc.set(wh ? '#8fd0f5' : L.sky), e); tint3.lerp(cc.set(wh ? '#ffffff' : L.light), e); night += ((!wh && L.night ? 1 : 0) - night) * e; scene.background.copy(sky); scene.fog.color.copy(sky); hemi.color.copy(tint3); hemi.intensity = 1.85 + .35 * night; sun.color.copy(tint3).lerp(cc.set('#fff2d8'), .5 - .4 * night); sun.intensity = 2.3 - .55 * night; farM.color.setRGB(1 - .45 * night, 1 - .45 * night, 1 - .25 * night);
    seaT.offset.set(Math.floor(t * 5) / 64 * .5 + sea.position.x / 4, Math.floor(Math.sin(t * .7) * 3) / 64 - sea.position.z / 4);
    /* hero */
    const q = M.get(me.x, me.z), w0 = me.walk ? M.get(me.walk.x, me.walk.z) : q, y = w0.h + (q.h - w0.h) * (me.walk ? Math.min(1, me.t * 1.6) : 1), run = me.walk || me.held.length || me.route.length, ph = (me.steps + (me.walk ? me.t : 0)) * Math.PI, sw = me.walk ? Math.sin(ph) * .75 : 0, idle = me.walk ? 0 : Math.sin(t * 2.6) * .025;
    hero.position.set(me.px, y + (spotY(me.x, me.z) ? .13 : 0) + (me.walk ? Math.abs(Math.sin(ph)) * .09 : 0), me.pz); const want = {down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2}[me.face]; let da = want - hero.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); hero.rotation.y += da * (1 - Math.exp(-dt * 16)); hero.visible = !(me.puff > .3); hero.scale.setScalar(1 + .9 * Math.max(0, k)); if (k > .5) hero.scale.setScalar(4);
    parts.legs[0].rotation.x = sw; parts.legs[1].rotation.x = -sw; parts.arms[0].rotation.x = -sw; parts.arms[1].rotation.x = sw; parts.body.position.y = idle;
    /* the glow round the golden squares breathes; the square he stands on shines a little */
    for (let i = 0; i < levels.length; i++){ const o = levels[i]; if (o && o.gold && groups[M.spots[i].r].visible) o.beam.scale.y = 1.5 + Math.sin(t * 2 + i) * .3; }
    beamM.opacity = .85 + .15 * Math.sin(t * 4);
    for (const o of moving) if (groups[o.r].visible){ if (o.one){ o.one.position.y = o.y + Math.sin(t * 1.2 + o.k) * .22; continue; } if (k > .5) continue; o.spots.forEach((p, i) => { const v = t + p.k; let y1 = p.y, rz = 0; if (o.fx === 'bob' || o.fx === 'ghost') y1 += Math.sin(v * 1.8) * .1 + .1; else if (o.fx === 'hop') y1 += Math.max(0, Math.sin(v * 3)) * .32; else if (o.fx === 'sway') rz = Math.sin(v * 2) * .06; XX.makeRotationZ(rz).scale(V(p.s, p.s, p.s)).setPosition(p.x, y1, p.z); o.m.setMatrixAt(i, XX); }); o.m.instanceMatrix.needsUpdate = true; }
    /* won just now: the square turns to gold with a shower of sparks */
    if (pend.length && levels[pend[0]] && levels[pend[0]].pad){ const i = pend.shift(), s = M.spots[i]; dress(i); sign(s.r); burst(s.x, s.h + .6, s.z, 70, ['#ffd23f', '#fff6c4', '#ffffff', '#ffb02c'], 7, 1.3, .2); if (api.landDone(s.r) === 12){ if (gates[s.r]) gates[s.r].material = goldM; party = 6; partyAt = M.ISL[s.r]; } }
    if (party > 0){ party -= dt; if (Math.random() < dt * 4){ const c = [['#ff6f91', '#fff'], ['#ffd23f', '#fff6c4'], ['#7fe3ff', '#fff'], ['#a5ff8a', '#fff']][Math.random() * 4 | 0]; burst(partyAt.x + (Math.random() - .5) * 18, partyAt.h + 5 + Math.random() * 4, partyAt.z - 3 + (Math.random() - .5) * 8, 34, c, 6, 1.1, .2, 4); } }
    for (let i = live.length - 1; i >= 0; i--){ const p = live[i]; p.t += dt; if (p.t > p.life){ live.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= p.g * dt; } for (let i = 0; i < 260; i++){ const p = live[i]; if (!p){ XX.makeScale(0, 0, 0); } else { const s = p.s * (1 - p.t / p.life); XX.makeScale(s, s, s).setPosition(p.x, p.y, p.z); bits.setColorAt(i, cc.set(p.c)); } bits.setMatrixAt(i, XX); } bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
    weather(r, t, look.x, look.y, look.z);
    { let b = 1e9, w = 0; M.ISL.forEach((I, i) => { const d = Math.hypot(I.x - look.x, (I.z - look.z) * 1.1); if (d < b){ b = d; w = i; } }); shown = w; api.land(k > .5 ? -1 : w); }
    M.ISL.forEach((I, i) => { const s = signs[i], d = Math.hypot(I.x - look.x, I.z - look.z), a = k > .5 ? 1 : 0; s.material.opacity += (a - s.material.opacity) * (1 - Math.exp(-dt * 6)); s.visible = s.material.opacity > .03; if (!s.visible) return; const z = I.z - (k > .5 ? -8 : 2), y1 = bentY(I.h + (k > .5 ? 2 : 7), z); s.position.set(I.x, y1, z); const asp = vw / vh, sc = k > .5 ? 36 : s.position.distanceTo(cam.position) * .3 * Math.min(1, asp * 1.05); s.scale.set(sc, sc * .2778, 1); });
    ren.render(scene, cam);
    /* a slow machine gets fewer pixels, then no shadows */
    if (frames > 60 && !document.hidden){ slow = slow * .97 + (dt > .034 ? .03 : 0); if (slow > .7){ slow = 0; if (ratio > 1){ ratio = Math.max(1, ratio * .75); ren.setPixelRatio(ratio); ren.setSize(vw, vh, false); } else if (ren.shadowMap.enabled){ ren.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } } }
  }
  const spotY = (x, z) => { const q = M.get(x, z); return q && q.pad !== undefined; };
  return {draw, size(w, h){ vw = w; vh = h; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); frames = Math.min(frames, 1); }, puff(x, z){ const q = M.get(x, z); burst(x, (q ? q.h : 0) + .7, z, 42, ['#ffffff', '#e6e2ee', '#c9c4d6'], 3.2, .8, .42, 1); }, won(i){ pend.push(i); }, toScreen, pick, far, cam, get jobs(){ return jobs.length; }, info: () => ren.info.render, set zoom(v){ zoom = v; }};
}

/* ===================================================== the flat picture, for computers without 3D ===================================================== */
function worldFlat(canvas, api, M, me, landNow, tapped){
  let vw = 800, vh = 500, pan = [0, 0], cam = [me.x, me.z], S = 3; const pics = {}, scr = (x, z) => [Math.round(vw / 2 + (x - .5 - cam[0]) * 16 * S), Math.round(vh / 2 + (z - .5 - cam[1]) * 16 * S)];
  const tile = q => { const k = q.x + ',' + q.z; if (pics[k]) return pics[k]; const c = document.createElement('canvas'), keep = cx; c.width = c.height = 16; cx = c.getContext('2d'); TH = LANDS[q.r >= 0 ? q.r : q.near]; if (q.kind === 'bridge'){ P('#4a2a10', 0, 0, 16, 16); for (let j = 0; j < 16; j += 4) q.flat ? P(q.sky ? '#ffd23f' : '#b07535', j, 0, 3, 16) : P(q.sky ? '#ffd23f' : '#b07535', 0, j, 16, 3); } else { grass(0, 0); if (q.kind !== 'ground'){ P('rgba(255,240,210,.55)', 0, 0, 16, 16); P('rgba(60,30,10,.25)', 0, 15, 16, 1); P('rgba(60,30,10,.25)', 15, 0, 1, 16); } } cx = keep; return pics[k] = c; };
  const spotNear = (x, y) => { const X = Math.round(cam[0] + (x - vw / 2) / (16 * S)), Z = Math.round(cam[1] + (y - vh / 2) / (16 * S)), q = M.get(X, Z); return q && !q.block ? q : null; };
  mapHands(canvas, {hover(x, y){ canvas.style.cursor = spotNear(x, y) ? 'pointer' : 'grab'; }, drag(dx, dy){ pan[0] -= dx / (16 * S); pan[1] -= dy / (16 * S); }, zoom(f){ S = Math.max(.7, Math.min(4, S / f)); }, tap(x, y){ const q = spotNear(x, y); if (q) tapped(q); }});
  return {
    draw(dt){
      api.land(me.whole ? -1 : landNow()); if (me.walk) pan = [pan[0] * .85, pan[1] * .85]; const s1 = me.whole ? Math.min(vw / 76, vh / 214) / 16 : S, keepS = S; S = s1; cam = me.whole ? [0, -88] : [me.px + pan[0], me.pz + pan[1]];
      cx = canvas.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; cx.fillStyle = '#3a86d6'; cx.fillRect(0, 0, vw, vh); const Z = 16 * S, ok = (x, y) => x > -90 && y > -120 && x < vw + 90 && y < vh + 160, list = [...M.cells.values()].filter(q => ok(...scr(q.x, q.z)));
      for (const q of list) cx.drawImage(tile(q), ...scr(q.x, q.z), Math.ceil(Z), Math.ceil(Z));
      const put = (n, x, z) => { const p = pic(n), [a, b] = scr(x, z); cx.drawImage(p, a + Z / 2 - p.width * S / 2, b + Z - p.height * S, p.width * S, p.height * S); };
      for (const q of list) if (q.prop){ const l = LANDS[q.r].small; put(l[Math.floor(M.rnd(q.x, q.z, 2) * l.length)], q.x, q.z); }
      for (const I of M.ISL) if (ok(...scr(I.x, I.z - 9)) || S < 1) LANDS[I.r].big.slice(0, 2).forEach((n, k) => put(n, I.x + (k ? 7 : -7), I.z - 8));
      for (const q of list) if (q.kind === 'spot'){ const g = api.isDone(q.i), [a, b] = scr(q.x - 1, q.z - 1); cx.save(); cx.translate(a, b); cx.scale(S * 3, S * 3); P(g ? '#b8780c' : '#5a5c64', 0, 0, 16, 16); P(g ? '#ffd23f' : '#9b9ea7', 1, 1, 14, 14); cx.restore(); cx.font = `${15 * S}px "Shojumaru","Baloo 2",serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = g ? '#7a2a00' : '#22242b'; cx.fillText(q.i + 1, a + Z * 1.5, b + Z * 1.5); }
      const [a, b] = scr(me.px, me.pz); cx.save(); cx.translate(a, b); cx.scale(S, S); player(0, -.15, me.face, me.steps, landNow()); cx.restore(); S = keepS;
    },
    size(w, h){ canvas.width = vw = Math.round(w); canvas.height = vh = Math.round(h); S = Math.max(2, Math.min(3, w / 300)); }, puff(){}, won(){}
  };
}
