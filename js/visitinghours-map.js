/* Visiting Hours, part 1: textures, the hospital map, baked light and the walking grid for the zombies. Loaded after three.min.js. */
window.VH = {};
(function(){
'use strict';
const T = THREE, H = 3.6, WT = .15;                  // ceiling height, half a wall's thickness
const GX = -2, GZ = -2, NX = 112, NZ = 84, CS = .5;  // walking / light grid: half-metre squares
const rnd = (() => { let a = 7331; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
const R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];

/* ---------- shared light: one little picture of the hospital's light, read by every material ---------- */
const U = {
  uGrid: {value: null}, uGB: {value: new T.Vector4(GX, GZ, 1 / (NX * CS), 1 / (NZ * CS))},
  uLamp: {value: 0}, uDay: {value: 1}, uRed: {value: 0}, uEye: {value: .5},
  uDP: {value: [0, 1, 2, 3, 4, 5].map(() => new T.Vector4(0, -99, 0, 1))}, uDC: {value: [0, 1, 2, 3, 4, 5].map(() => new T.Vector3())},
  uFP: {value: new T.Vector3()}, uFD: {value: new T.Vector3(0, 0, -1)}, uFI: {value: 0},
};
function mat(o, gun){
  o = Object.assign({fog: true}, o);
  const oo = Object.assign({}, o); delete oo.skin; const m = new T.MeshLambertMaterial(oo);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    if (gun) s.uniforms.uGL = VH.gunLight;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wpp = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wpp = instanceMatrix * wpp;
        #endif
        vWP = (modelMatrix * wpp).xyz; vWN = inverseTransformDirection(transformedNormal, viewMatrix);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN;
        uniform sampler2D uGrid; uniform vec4 uGB; uniform float uLamp, uDay, uRed, uFI, uEye; uniform vec4 uDP[6]; uniform vec3 uDC[6]; uniform vec3 uFP, uFD;
        ${gun ? 'uniform vec3 uGL;' : ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 wn = normalize(vWN); vec3 L;
          ${gun ? `vec3 gn = normalize(vNormal), hv = normalize(vec3(-.4, .8, .45) + normalize(vViewPosition)); L = uGL * (.62 + .5 * dot(gn, normalize(vec3(-.4, .8, .45)))); reflectedLight.indirectDiffuse += uGL * pow(max(0., dot(gn, hv)), 34.) * .22;` : `
          vec4 gr = texture2D(uGrid, (vWP.xz + wn.xz * .34 - uGB.xy) * uGB.zw);
          float day = gr.r * 2., lamp = gr.g * 2.; day *= (.34 + .92 * day) * uDay; lamp *= .55 + .6 * lamp;
          L = vec3(.80, .89, 1.0) * day * 1.12 + vec3(1.0, .80, .52) * lamp * uLamp * .95 + vec3(1., .1, .05) * (lamp + .15) * uRed;
          L += vec3(.034, .037, .046);
          L *= mix(.55, 1., gr.b) * (.78 + .22 * dot(wn, normalize(vec3(.35, .8, .5))));
          for (int i = 0; i < 6; i++){ vec3 d = uDP[i].xyz - vWP; float q = max(0., 1. - length(d) / uDP[i].w); L += uDC[i] * q * q * (.45 + .55 * max(0., dot(wn, normalize(d)))); }
          if (uFI > 0.){ vec3 d = vWP - uFP; float r = length(d); d /= r; float c = smoothstep(.86, .97, dot(d, uFD)); L += vec3(1., .95, .8) * uFI * c * (.35 + .65 * max(0., dot(wn, -d))) * 7. / (3. + r * r * .22) ; }
          #ifdef USE_SKINNING_F
            L = L * 1.12 + .02; if (vColor.r > 2.3) L += vec3(uEye);
          #endif`}
          reflectedLight.indirectDiffuse += L * diffuseColor.rgb; }`);
  };
  if (o.skin){ m.defines = {USE_SKINNING_F: 1}; }
  m.customProgramCacheKey = () => gun ? 'vhg' : o.skin ? 'vhs' : 'vhw';
  return m;
}

/* ---------- small painted textures (chunky on purpose) ---------- */
function canvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
function toTex(c, rep = true){ const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestMipmapLinearFilter; t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }
function noise(c, amt, n = 1){ const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){ const i = (y * c.width + x) * 4, v = (rnd() - .5) * amt; p[i] += v; p[i + 1] += v; p[i + 2] += v; } g.putImageData(d, 0, 0); return c; }
function stains(g, w, h, n, col, r0 = 3, r1 = 14){ for (let i = 0; i < n; i++){ const x = R(0, w), y = R(0, h), r = R(r0, r1); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col.slice(0, col.lastIndexOf(',') + 1) + '0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }
const TX = {
  plaster(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#e9e2d0'; g.fillRect(0, 0, 128, 128); stains(g, 128, 128, 9, 'rgba(120,95,60,.08)', 14, 40); stains(g, 128, 128, 8, 'rgba(255,255,255,.3)', 6, 20); g.strokeStyle = 'rgba(80,65,45,.35)'; for (let i = 0; i < 4; i++){ let x = R(0, 128), y = R(0, 128); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += R(-8, 8), y += R(2, 9)); g.stroke(); } return noise(c, 14); },
  wood(){ const c = canvas(128), g = c.getContext('2d'); for (let i = 0; i < 4; i++){ const v = R(-12, 12); g.fillStyle = `rgb(${186 + v},${150 + v},${112 + v * .7})`; g.fillRect(i * 32, 0, 32, 128); for (let k = 0; k < 9; k++){ g.strokeStyle = `rgba(70,40,16,${R(.08, .28)})`; const x = i * 32 + R(2, 30); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + R(-3, 3), 40, x + R(-3, 3), 90, x + R(-2, 2), 128); g.stroke(); } if (rnd() < .7){ const x = i * 32 + R(8, 24), y = R(10, 118); g.fillStyle = 'rgba(66,36,14,.6)'; g.beginPath(); g.ellipse(x, y, 2.4, 4, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(35,18,6,.75)'; g.fillRect(i * 32, 0, 1.5, 128); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(i * 32 + 2, 0, 1, 128); } return noise(c, 16); },
  siding(){ const c = canvas(128), g = c.getContext('2d'); for (let i = 0; i < 6; i++){ const v = R(-12, 12), y = i * 21.34; g.fillStyle = `rgb(${142 + v},${48 + v * .5},${38 + v * .4})`; g.fillRect(0, y, 128, 22); g.fillStyle = 'rgba(30,8,4,.6)'; g.fillRect(0, y, 128, 2); g.fillStyle = 'rgba(255,190,160,.14)'; g.fillRect(0, y + 3, 128, 1); for (let k = 0; k < 5; k++){ g.fillStyle = `rgba(225,205,190,${R(.05, .2)})`; g.fillRect(R(0, 120), y + R(4, 18), R(4, 24), 1); } } return noise(c, 16); },
  checker(){ const c = canvas(128), g = c.getContext('2d'); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++){ g.fillStyle = (x + y) % 2 ? '#8f3a2e' : '#dcd2ba'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(40,30,20,.35)'; for (let i = 0; i <= 128; i += 64){ g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } stains(g, 128, 128, 9, 'rgba(60,45,25,.12)', 8, 30); for (let i = 0; i < 26; i++){ g.strokeStyle = `rgba(30,20,10,${R(.05, .22)})`; const x = R(0, 128), y = R(0, 128); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R(-16, 16), y + R(-16, 16)); g.stroke(); } return noise(c, 14); },
  lino(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#b9bfa6'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 260; i++){ g.fillStyle = pick(['rgba(90,100,70,.35)', 'rgba(235,235,215,.45)', 'rgba(120,90,60,.3)']); g.fillRect(R(0, 128), R(0, 128), R(1, 4), R(1, 3)); } g.fillStyle = 'rgba(40,40,30,.4)'; g.fillRect(0, 0, 128, 1); g.fillRect(0, 0, 1, 128); stains(g, 128, 128, 6, 'rgba(60,45,25,.1)', 12, 36); return noise(c, 12); },
  tile(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#9b9d94'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++){ const v = R(-9, 9); g.fillStyle = `rgb(${222 + v},${226 + v},${218 + v})`; g.fillRect(x * 16 + 1, y * 16 + 1, 14.5, 14.5); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 1); if (rnd() < .06){ g.fillStyle = 'rgba(70,60,45,.55)'; g.fillRect(x * 16 + R(2, 8), y * 16 + R(2, 8), R(3, 7), R(3, 7)); } } stains(g, 128, 128, 8, 'rgba(90,65,30,.22)', 6, 22); return noise(c, 8); },
  plank(){ const c = canvas(128), g = c.getContext('2d'); for (let i = 0; i < 4; i++){ const y = i * 32; for (let s = 0; s < 2; s++){ const v = R(-16, 14); g.fillStyle = `rgb(${178 + v},${136 + v},${94 + v * .7})`; g.fillRect(s * 64 + (i % 2) * 32 - 32, y, 128, 32); } for (let k = 0; k < 8; k++){ g.strokeStyle = `rgba(50,28,12,${R(.1, .3)})`; const yy = y + R(2, 30); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(40, yy + R(-2, 2), 90, yy + R(-2, 2), 128, yy); g.stroke(); } g.fillStyle = 'rgba(25,12,4,.8)'; g.fillRect(0, y, 128, 1.5); } g.fillStyle = 'rgba(25,12,4,.7)'; g.fillRect(32, 0, 1.5, 32); g.fillRect(96, 32, 1.5, 32); g.fillRect(12, 64, 1.5, 32); g.fillRect(70, 96, 1.5, 32); stains(g, 128, 128, 8, 'rgba(30,16,6,.3)', 6, 22); return noise(c, 16); },
  brick(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#8d8577'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++){ const v = R(-18, 18); g.fillStyle = `rgb(${134 + v},${72 + v * .6},${54 + v * .5})`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } stains(g, 128, 128, 10, 'rgba(20,14,10,.4)', 8, 26); return noise(c, 22); },
  concrete(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#8f8c84'; g.fillRect(0, 0, 128, 128); stains(g, 128, 128, 18, 'rgba(40,36,30,.24)', 6, 30); g.strokeStyle = 'rgba(30,28,24,.4)'; let x = 20, y = 0; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += R(-6, 12), y += 10); g.stroke(); return noise(c, 20); },
  ceil(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++){ g.fillStyle = 'rgba(80,72,60,.3)'; g.fillRect(R(0, 128), R(0, 128), 1.5, 1.5); } g.fillStyle = 'rgba(60,50,38,.6)'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); stains(g, 128, 128, 3, 'rgba(130,90,40,.13)', 16, 40); return noise(c, 10); },
  snow(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#eef4fb'; g.fillRect(0, 0, 128, 128); stains(g, 128, 128, 22, 'rgba(150,180,215,.16)', 6, 26); stains(g, 128, 128, 16, 'rgba(255,255,255,.7)', 4, 18); for (let i = 0; i < 40; i++){ g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(R(0, 128), R(0, 128), 1, 1); } return noise(c, 7); },
  ice(){ const c = canvas(128), g = c.getContext('2d'); g.fillStyle = '#b5d9ee'; g.fillRect(0, 0, 128, 128); stains(g, 128, 128, 12, 'rgba(255,255,255,.5)', 6, 28); g.strokeStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++){ let x = R(0, 128), y = R(0, 128); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += R(-18, 18), y += R(-18, 18)); g.stroke(); } return noise(c, 8); },
  metal(){ const c = canvas(64), g = c.getContext('2d'); g.fillStyle = '#c4c8ca'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++){ g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '50,56,60'},${R(.05, .18)})`; g.fillRect(0, R(0, 64), 64, 1); } stains(g, 64, 64, 4, 'rgba(130,70,30,.35)', 3, 10); return noise(c, 14); },
  cloth(){ const c = canvas(64), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 2){ g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(i, 0, 1, 64); g.fillRect(0, i, 64, 1); } stains(g, 64, 64, 5, 'rgba(90,70,40,.14)', 4, 14); return noise(c, 12); },
  plaid(){ const c = canvas(64), g = c.getContext('2d'); g.fillStyle = '#a83226'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(20,20,24,.6)'; g.fillRect(8, 0, 16, 64); g.fillRect(0, 8, 64, 16); g.fillStyle = 'rgba(20,20,24,.45)'; g.fillRect(40, 0, 8, 64); g.fillRect(0, 40, 64, 8); g.fillStyle = 'rgba(245,220,150,.7)'; g.fillRect(31, 0, 2, 64); g.fillRect(0, 31, 64, 2); return noise(c, 16); },
  bark(){ const c = canvas(64), g = c.getContext('2d'); g.fillStyle = '#5b4632'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++){ g.fillStyle = `rgba(${rnd() < .5 ? '30,20,12' : '140,115,90'},.35)`; g.fillRect(R(0, 64), R(0, 64), 2, R(6, 20)); } return noise(c, 20); },
  pine(){ const c = canvas(64), g = c.getContext('2d'); g.fillStyle = '#2f5a3a'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 160; i++){ g.fillStyle = pick(['rgba(20,44,28,.6)', 'rgba(90,140,90,.4)', 'rgba(240,248,255,.55)']); g.fillRect(R(0, 64), R(0, 64), 2, R(2, 6)); } return noise(c, 16); },
};
const MATS = {};
function M(n){ if (!MATS[n]) MATS[n] = mat({map: toTex(TX[n]()), vertexColors: true, side: n === 'cloth' || n === 'pine' ? T.DoubleSide : T.FrontSide}); return MATS[n]; }

/* ---------- a bucket builder: throws boxes, quads and shapes into one mesh per material ---------- */
class Bucket {
  constructor(){ this.b = {}; }
  get(m){ return this.b[m] || (this.b[m] = {p: [], n: [], u: [], c: [], i: []}); }
  quad(m, a, b, c, d, n, uv, col){ // corners anticlockwise seen from the front
    const q = this.get(m), k = q.p.length / 3, o = new T.Color(col === undefined ? 0xffffff : col);
    for (const v of [a, b, c, d]){ q.p.push(...v); q.n.push(...n); q.c.push(o.r, o.g, o.b); }
    q.u.push(...uv); q.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  geo(m, g, mx, col, us = 1){
    const q = this.get(m), k = q.p.length / 3, o = new T.Color(col === undefined ? 0xffffff : col), P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(mx);
    for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(mx); q.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); q.n.push(v.x, v.y, v.z); q.u.push(UV.getX(i) * us, UV.getY(i) * us); q.c.push(o.r, o.g, o.b); }
    if (g.index) for (let i = 0; i < g.index.count; i++) q.i.push(k + g.index.getX(i)); else for (let i = 0; i < P.count; i++) q.i.push(k + i);
  }
  box(m, x, y, z, w, h, d, col, ry = 0, rx = 0, rz = 0, us = 1){
    const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++){ const k = f * 4 + i; u.setXY(k, u.getX(k) * dims[f][0] * us, u.getY(k) * dims[f][1] * us); }
    this.geo(m, g, new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), col);
  }
  cyl(m, x, y, z, r1, r2, h, n = 8, col, rx = 0, rz = 0, ry = 0){ this.geo(m, new T.CylinderGeometry(r1, r2, h, n), new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), col, 2); }
  ball(m, x, y, z, r, col, sx = 1, sy = 1, sz = 1, n = 8){ this.geo(m, new T.SphereGeometry(r, n, Math.max(4, n - 2)), new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion(), new T.Vector3(sx, sy, sz)), col); }
  build(parent, o = {}){
    const out = [];
    for (const m in this.b){ const q = this.b[m], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); g.setIndex(q.i); g.computeBoundingSphere();
      const me = new T.Mesh(g, o.mat ? o.mat(m) : M(m)); me.castShadow = !!o.cast; me.receiveShadow = o.recv !== false; me.matrixAutoUpdate = !o.still; if (o.still) me.updateMatrix(); parent.add(me); out.push(me); }
    return out;
  }
}

/* ---------- the floor plan ---------- */
const ROOMS = [
  {id: 'lobby', name: 'Lobby', b: [14, 25, 40, 38], floor: 'checker', up: ['plaster', 0xfff4dc], low: ['wood', 0xffffff]},
  {id: 'cafe', name: 'Cafeteria', b: [0, 22, 14, 38], floor: 'lino', up: ['plaster', 0xf6e6b8], low: ['wood', 0x9fc4b8]},
  {id: 'ward', name: 'Patient Ward', b: [0, 0, 14, 22], floor: 'plank', up: ['plaster', 0xdcebd6], low: ['wood', 0xe8e2cc]},
  {id: 'boiler', name: 'Boiler Room', b: [14, 0, 24, 8], floor: 'concrete', up: ['brick', 0xffffff], low: ['brick', 0xc8c0b8]},
  {id: 'surgery', name: 'Surgery', b: [24, 0, 38, 8], floor: 'tile', up: ['plaster', 0xdfeee8], low: ['tile', 0x9fd0c0]},
  {id: 'morgue', name: 'Morgue', b: [38, 0, 52, 8], floor: 'tile', up: ['tile', 0xb8c8d6], low: ['tile', 0x8fa6bb], fcol: 0xaebccb},
  {id: 'mri', name: 'MRI', b: [40, 8, 52, 20], floor: 'lino', up: ['plaster', 0xe3e8f2], low: ['wood', 0xb9c6dc], fcol: 0xd9e0ee},
  {id: 'er', name: 'Emergency', b: [40, 20, 52, 38], floor: 'tile', up: ['plaster', 0xffefe6], low: ['tile', 0xe07a66]},
  {id: 'north', name: 'North Corridor', b: [14, 8, 40, 13], floor: 'lino', up: ['plaster', 0xf2e8d2], low: ['wood', 0xd9b48c]},
  {id: 'west', name: 'West Corridor', b: [14, 13, 19, 25], floor: 'lino', up: ['plaster', 0xf2e8d2], low: ['wood', 0xd9b48c]},
  {id: 'east', name: 'East Corridor', b: [35, 13, 40, 25], floor: 'lino', up: ['plaster', 0xf2e8d2], low: ['wood', 0xd9b48c]},
  {id: 'yard', name: 'Courtyard', b: [19, 13, 35, 25], open: true},
];
const roomAt = (x, z) => ROOMS.find(r => x > r.b[0] && x < r.b[2] && z > r.b[1] && z < r.b[3]) || null;
// openings: [middle, width, kind, extra]. win = zombies come in, big/glass = just light, door, gate = you pay to clear it
const WALLS = [
  ['x', 0, 0, 52, [[7, 1.7, 'win'], [11, 1.6, 'glass'], [19, 1.7, 'win'], [27, 2, 'glass'], [31, 1.7, 'win'], [35, 2, 'glass']]],
  ['x', 38, 0, 52, [[4, 1.7, 'win'], [9.5, 3.4, 'big'], [17.5, 1.7, 'win'], [22, 3.6, 'big'], [27, 2.6, 'front'], [32, 3.6, 'big'], [36.5, 1.7, 'win'], [43, 2.4, 'big'], [47.5, 1.7, 'win']]],
  ['z', 0, 0, 38, [[3.2, 1.6, 'glass'], [8, 1.7, 'win'], [13, 1.6, 'glass'], [18, 1.7, 'win'], [28, 1.7, 'win'], [33.2, 3.4, 'big']]],
  ['z', 52, 0, 38, [[14, 1.7, 'win'], [24, 1.7, 'win'], [31, 2.6, 'front']]],
  ['z', 14, 0, 38, [[10.5, 2.4, 'door'], [18, 2.4, 'door'], [31, 2.6, 'gate', 'cafe', 1000]]],
  ['x', 22, 0, 14, [[7, 2.6, 'gate', 'ward', 1000]]],
  ['x', 8, 14, 52, [[19, 2.4, 'gate', 'boiler', 1000], [31, 2.6, 'gate', 'surgery', 750], [46, 2.4, 'door']]],
  ['z', 24, 0, 8, [[4, 2.2, 'door']]],
  ['z', 38, 0, 8, [[4, 2.2, 'door']]],
  ['x', 13, 19, 35, [[23, 3.4, 'big'], [27, 2.6, 'door'], [31, 3.4, 'big']]],
  ['z', 40, 8, 38, [[10.5, 2.4, 'door'], [22.5, 2.4, 'door'], [31, 2.6, 'gate', 'er', 750]]],
  ['x', 20, 40, 52, [[46, 2.4, 'gate', 'mri', 1000]]],
  ['z', 19, 13, 25, [[16.2, 2.6, 'big'], [21.6, 2.6, 'big']]],
  ['z', 35, 13, 25, [[16.2, 2.6, 'big'], [21.6, 2.6, 'big']]],
  ['x', 25, 14, 40, [[16.5, 2.6, 'gate', 'west', 750], [23, 3.2, 'big'], [27, 2.4, 'gate', 'yard', 1250], [31, 3.2, 'big'], [37.5, 2.6, 'gate', 'east', 750]]],
];
const KIND = {win: [.85, 2.45], big: [.6, 3.05], glass: [1.5, 2.9], front: [0, 2.6], door: [0, 2.55], gate: [0, 2.55]};
const SUN = new T.Vector3(.38, .66, .92).normalize();

const solids = [], windows = [], gates = [], lines = [], lights = [], lampPos = [], digs = [], tanks = [];
const solid = (x, z, w, d, h, y0 = 0, o = {}) => { const s = Object.assign({x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: y0 + h}, o); solids.push(s); return s; };

function buildWalls(B, group){
  for (const [ax, at, a, b, ops] of WALLS){
    const P = (s, y, o) => ax === 'x' ? [s, y, at + o] : [at + o, y, s];
    const cuts = new Set([a, b]); for (let i = Math.ceil(a); i < b; i++) cuts.add(i);
    for (const o of ops){ cuts.add(o[0] - o[1] / 2); cuts.add(o[0] + o[1] / 2); }
    const cs = [...cuts].sort((p, q) => p - q);
    let run = a; const flush = e => { if (e - run > .01) wsolid(run, e, 0, H); };
    const wsolid = (s0, s1, y0, y1) => ax === 'x' ? solid((s0 + s1) / 2, at, s1 - s0 + (s0 === a ? WT : 0) + (s1 === b ? WT : 0), WT * 2, y1 - y0, y0, {wall: 1}) : solid(at, (s0 + s1) / 2, WT * 2, s1 - s0 + (s0 === a ? WT : 0) + (s1 === b ? WT : 0), y1 - y0, y0, {wall: 1});
    for (let i = 0; i < cs.length - 1; i++){
      const s0 = cs[i], s1 = cs[i + 1], m = (s0 + s1) / 2, o = ops.find(q => m > q[0] - q[1] / 2 && m < q[0] + q[1] / 2);
      const bands = o ? [[0, KIND[o[2]][0]], [KIND[o[2]][1], H]] : [[0, H]];
      for (const side of [1, -1]){
        const r = ax === 'x' ? roomAt(m, at + side * .5) : roomAt(at + side * .5, m), out = !r || r.open;
        const face = (mt, col, y0, y1) => { if (y1 - y0 < .01) return; const n = ax === 'x' ? [0, 0, side] : [side, 0, 0], k = ax === 'x' ? side : -side;
          const [l, rr] = k > 0 ? [s0, s1] : [s1, s0]; B.quad(mt, P(l, y0, side * WT), P(rr, y0, side * WT), P(rr, y1, side * WT), P(l, y1, side * WT), n, [k * l, y0, k * rr, y0, k * rr, y1, k * l, y1].map((v, q) => mt === 'plaster' || mt === 'siding' ? v * .5 : v), col); };
        for (const [y0, y1] of bands){ if (out) face('siding', 0xffffff, y0, y1); else { face(r.low[0], r.low[1], y0, Math.min(y1, 1.15)); face(r.up[0], r.up[1], Math.max(y0, 1.15), y1); } }
        if (!out){ // skirting board and rail
          const bar = (y, h, t, c) => { if (o && y > KIND[o[2]][0] - .02 && y < KIND[o[2]][1]) return; const q = P(m, y, side * (WT + t / 2)); B.box('wood', q[0], q[1], q[2], ax === 'x' ? s1 - s0 : t, h, ax === 'x' ? t : s1 - s0, c); };
          bar(.08, .16, .04, 0x8a6a4c); bar(1.17, .08, .05, 0x9a7650); }
      }
    }
    for (const o of ops){
      const [c, w, k, id, cost] = o, [y0, y1] = KIND[k], s0 = c - w / 2, s1 = c + w / 2; flush(s0); run = s1;
      if (y0 > 0) wsolid(s0, s1, 0, y0); wsolid(s0, s1, y1, H);
      const fr = k === 'door' || k === 'gate' ? 0x7a5836 : 0xf1ece0, fb = (s, y, ws, h) => { const q = P(s, y, 0); B.box('wood', q[0], q[1], q[2], ax === 'x' ? ws : .42, h, ax === 'x' ? .42 : ws, fr); };
      fb(s0 + .05, (y0 + y1) / 2, .1, y1 - y0); fb(s1 - .05, (y0 + y1) / 2, .1, y1 - y0); fb(c, y1 - .05, w, .1); if (y0 > 0) fb(c, y0 + .03, w + .16, .07);
      if (k === 'big' || k === 'glass'){ // see-through but not walk-through
        const n = Math.round(w / .9); for (let i = 1; i < n; i++){ const q = P(s0 + w * i / n, (y0 + y1) / 2, 0); B.box('wood', q[0], q[1], q[2], ax === 'x' ? .06 : .08, y1 - y0, ax === 'x' ? .08 : .06, fr); }
        const q = P(c, y0 + (y1 - y0) * .62, 0); B.box('wood', q[0], q[1], q[2], ax === 'x' ? w : .08, .06, ax === 'x' ? .08 : w, fr);
        const s = ax === 'x' ? solid(c, at, w, .1, y1 - y0, y0, {glass: 1}) : solid(at, c, .1, w, y1 - y0, y0, {glass: 1}); s.wall = 1;
        VH.glass.push([P(c, (y0 + y1) / 2, 0), w, y1 - y0, ax]);
      }
      // which side is indoors?
      const rp = ax === 'x' ? roomAt(c, at + .6) : roomAt(at + .6, c), rm = ax === 'x' ? roomAt(c, at - .6) : roomAt(at - .6, c);
      const outP = !rp || rp.open, outM = !rm || rm.open;
      if (k !== 'door' && k !== 'gate' || outP !== outM){ if (outP !== outM){ const dir = outM ? 1 : -1, p = P(c, 1.8, dir * .3); lights.push({day: 1, x: p[0], z: p[2], nx: ax === 'x' ? 0 : dir, nz: ax === 'x' ? dir : 0, a: w * (y1 - y0), w, ax}); VH.shafts.push({c, w, y0, y1, ax, at, dir}); } }
      if (k === 'win' || k === 'front'){ const dir = outM ? 1 : -1, g = P(c, 0, 0); windows.push({x: g[0], z: g[2], nx: ax === 'x' ? 0 : dir, nz: ax === 'x' ? dir : 0, w, y0, y1, front: k === 'front', n: k === 'front' ? 6 : 5, max: k === 'front' ? 6 : 5, ax, room: (outM ? rp : rm).id});
        if (y0 === 0) ax === 'x' ? solid(c, at, w, .3, y1, 0, {bar: 1, wall: 1}) : solid(at, c, .3, w, y1, 0, {bar: 1, wall: 1}); else ax === 'x' ? solid(c, at, w, .3, y1 - y0, y0, {bar: 1}) : solid(at, c, .3, w, y1 - y0, y0, {bar: 1}); }
      if (k === 'gate'){ const g = P(c, 0, 0), s = ax === 'x' ? solid(c, at, w, .7, 2.5, 0, {gate: id}) : solid(at, c, .7, w, 2.5, 0, {gate: id}); gates.push({id, cost, x: g[0], z: g[2], w, ax, solid: s, open: false}); }
    }
    flush(b);
    // straight pieces that stop light (doors let it through)
    let p = a; for (const o of ops.concat([[b, 0, 'end']])){ const s0 = o[0] - o[1] / 2; if (s0 - p > .01) lines.push([ax, at, p, s0, 1]); if (o[2] !== 'end' && o[2] !== 'door' && o[2] !== 'gate') lines.push([ax, at, s0, o[0] + o[1] / 2, 0]); p = o[0] + o[1] / 2; }
  }
}

/* ---------- light: daylight from every window, warm lamps, worked out once ---------- */
function bakeLight(){
  const d = new Uint8Array(NX * NZ * 4), px = new Float32Array(NX * NZ * 3);
  const blocked = (x0, z0, x1, z1) => { for (const [ax, at, a, b] of lines){ if (ax === 'x'){ if ((z0 - at) * (z1 - at) < 0){ const x = x0 + (x1 - x0) * (at - z0) / (z1 - z0); if (x > a && x < b) return true; } } else if ((x0 - at) * (x1 - at) < 0){ const z = z0 + (z1 - z0) * (at - x0) / (x1 - x0); if (z > a && z < b) return true; } } return false; };
  const src = []; for (const l of lights){ const n = l.w > 2 ? 3 : 2; for (let i = 0; i < n; i++){ const o = (i / (n - 1) - .5) * l.w * .8; src.push({x: l.x + (l.ax === 'x' ? o : 0), z: l.z + (l.ax === 'z' ? o : 0), nx: l.nx, nz: l.nz, a: l.a / n}); } }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++){
    const x = GX + (i + .5) * CS, z = GZ + (j + .5) * CS, k = j * NX + i, r = roomAt(x, z); let day = 0, lamp = 0, ao = 1;
    if (!r || r.open){ day = .58; }
    else {
      day = .035;
      for (const s of src){ const dx = x - s.x, dz = z - s.z, q = dx * dx + dz * dz; if (q > 190) continue; const c = (dx * s.nx + dz * s.nz) / Math.sqrt(q + .01); if (c < .02 || blocked(s.x, s.z, x, z)) continue; day += s.a * (.3 + .7 * c) * .62 / (4.2 + q * .85); }
      for (const s of lampPos){ const dx = x - s[0], dz = z - s[1], q = dx * dx + dz * dz; if (q > 130 || blocked(s[0], s[1], x, z)) continue; lamp += (s[2] || 1) * 2.1 / (4 + q); }
      const e = Math.min(x - r.b[0], r.b[2] - x, z - r.b[1], r.b[3] - z); ao = Math.min(1, .45 + e * .5);
    }
    px[k * 3] = Math.min(1.3, day); px[k * 3 + 1] = Math.min(1.5, lamp); px[k * 3 + 2] = ao;
  }
  for (let k = 0; k < NX * NZ; k++){ d[k * 4] = px[k * 3] * 127; d[k * 4 + 1] = px[k * 3 + 1] * 127; d[k * 4 + 2] = px[k * 3 + 2] * 255; d[k * 4 + 3] = 255; }
  const t = new T.DataTexture(d, NX, NZ, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; U.uGrid.value = t; VH.lightPx = px;
}
VH.lightAt = (x, z, out) => { const i = Math.max(0, Math.min(NX - 1, Math.floor((x - GX) / CS))), j = Math.max(0, Math.min(NZ - 1, Math.floor((z - GZ) / CS))), k = (j * NX + i) * 3, p = VH.lightPx, a = p[k] * (.34 + .92 * p[k]) * U.uDay.value, b = p[k + 1] * U.uLamp.value; return out.set(.8 * a + 1 * b + .05, .89 * a + .8 * b + .055, a + .52 * b + .06); };

/* ---------- signs ---------- */
const SIGNS = [];
function sign(lines, x, y, z, w, h, dir, o = {}){ // dir: n s e w = the way it faces
  const px = 200, c = canvas(Math.round(w * px), Math.round(h * px)), g = c.getContext('2d'); g.fillStyle = o.bg || '#f3ead2'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = o.fg || '#2c2117'; g.lineWidth = 6; if (!o.bare) g.strokeRect(7, 7, c.width - 14, c.height - 14);
  if (o.draw) o.draw(g, c.width, c.height);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.fg || '#2c2117';
  const tot = lines.reduce((s, l) => s + (l[1] || 1), 0); let yy = (o.top || 0) * c.height + ((1 - (o.top || 0)) * c.height - 0) * .04; const area = (1 - (o.top || 0)) * c.height * .92;
  for (const l of lines){ const hh = area * (l[1] || 1) / tot; let fs = hh * .78; g.font = `${o.weight || 'bold'} ${fs}px ${o.font || '"Special Elite", "Courier New", monospace'}`; const mw = g.measureText(l[0]).width; if (mw > c.width * .88){ fs *= c.width * .88 / mw; g.font = `${o.weight || 'bold'} ${fs}px ${o.font || '"Special Elite", "Courier New", monospace'}`; } if (l[2]) g.fillStyle = l[2]; g.fillText(l[0], c.width / 2, yy + hh / 2); g.fillStyle = o.fg || '#2c2117'; yy += hh; }
  if (!o.clean){ stains(g, c.width, c.height, 5, 'rgba(90,60,20,.22)', 10, 50); }
  const t = toTex(c, false); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), mat({map: t})); m.position.set(x, y, z); m.rotation.y = {s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2}[dir] + (o.tilt || 0) * 0; m.rotation.z = o.tilt || 0; m.receiveShadow = true; SIGNS.push(m); return m;
}
function goosePortrait(g, w, h){ // our founder
  const y = h * .02; g.fillStyle = '#4a3a28'; g.fillRect(0, 0, w, h * .76); const s = h * .76; const gr = g.createRadialGradient(w / 2, s * .4, 5, w / 2, s * .4, w * .7); gr.addColorStop(0, '#8a7550'); gr.addColorStop(1, '#2c2014'); g.fillStyle = gr; g.fillRect(6, 6, w - 12, s - 6);
  g.fillStyle = '#e9e6de'; g.beginPath(); g.ellipse(w * .5, s * 1.02, w * .33, s * .32, 0, Math.PI, 0); g.fill(); g.fillStyle = '#f6f3ea'; g.fillRect(w * .43, s * .3, w * .14, s * .5);
  g.beginPath(); g.ellipse(w * .5, s * .28, w * .115, s * .1, 0, 0, 7); g.fill(); g.fillStyle = '#e88a24'; g.beginPath(); g.moveTo(w * .59, s * .25); g.lineTo(w * .78, s * .3); g.lineTo(w * .59, s * .335); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(w * .53, s * .26, w * .017, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .49, s * .215); g.lineTo(w * .57, s * .24); g.stroke();
  g.fillStyle = '#24324a'; g.beginPath(); g.moveTo(w * .17, s); g.lineTo(w * .3, s * .77); g.lineTo(w * .5, s * .98); g.lineTo(w * .7, s * .77); g.lineTo(w * .83, s); g.fill(); g.fillStyle = '#a3201c'; g.beginPath(); g.moveTo(w * .46, s * .76); g.lineTo(w * .54, s * .76); g.lineTo(w * .53, s * .98); g.lineTo(w * .47, s * .98); g.fill();
  g.strokeStyle = '#b8892e'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, s - 8);
}

/* ---------- furniture ---------- */
const F = {
  chair(B, x, z, ry, m = 'plaid', col){ const c = Math.cos(ry), s = Math.sin(ry), q = (a, b) => [x + a * c + b * s, z - a * s + b * c]; const p = q(0, 0); B.box(m, p[0], .44, p[1], .52, .1, .5, col, ry); const k = q(0, -.24); B.box(m, k[0], .78, k[1], .52, .62, .08, col, ry); for (const [a, b] of [[-.22, .2], [.22, .2], [-.22, -.22], [.22, -.22]]){ const l = q(a, b); B.box('wood', l[0], .2, l[1], .05, .4, .05, 0x6e4c2c, ry); } },
  bed(B, x, z, ry, blood){ const c = Math.cos(ry), s = Math.sin(ry), q = (a, b) => [x + a * c + b * s, z - a * s + b * c]; let p = q(0, 0); B.box('metal', p[0], .42, p[1], .95, .08, 2.05, 0xdfe6e8, ry); B.box('cloth', p[0], .55, p[1], .9, .18, 1.98, 0xf4f2ea, ry); p = q(0, .25); B.box('cloth', p[0], .62, p[1], .96, .1, 1.35, pick([0x8fb7c9, 0xb9d0a8, 0xd9c79a]), ry); p = q(0, -.75); B.box('cloth', p[0], .69, p[1], .62, .13, .36, 0xffffff, ry); for (const e of [-1.03, 1.03]){ p = q(0, e); B.box('metal', p[0], .62, p[1], .95, .05, .04, 0xb9c4c8, ry); B.box('metal', p[0], .95 - (e > 0 ? .15 : 0), p[1], .95, .05, .04, 0xb9c4c8, ry); for (const a of [-.45, .45]){ p = q(a, e); B.box('metal', p[0], .47, p[1], .05, .94, .05, 0xb9c4c8, ry); } } if (blood){ p = q(.1, .1); B.box('cloth', p[0], .678, p[1], .5, .01, .6, 0x8a1c14, ry + .3); } const al = Math.abs(s) > .7; solid(x, z, al ? 2.1 : 1, al ? 1 : 2.1, .72); },
  gurney(B, x, z, ry){ const c = Math.cos(ry), s = Math.sin(ry), q = (a, b) => [x + a * c + b * s, z - a * s + b * c]; let p = q(0, 0); B.box('metal', p[0], .78, p[1], .66, .06, 1.9, 0xcfd6d8, ry); B.box('cloth', p[0], .86, p[1], .6, .12, 1.8, 0xd8e6e0, ry); for (const [a, b] of [[-.28, .7], [.28, .7], [-.28, -.7], [.28, -.7]]){ p = q(a, b); B.box('metal', p[0], .4, p[1], .04, .74, .04, 0x9aa4a8, ry); B.cyl('metal', p[0], .06, p[1], .06, .06, .04, 8, 0x333333, 0, Math.PI / 2, ry); } const al = Math.abs(s) > .7; solid(x, z, al ? 1.9 : .68, al ? .68 : 1.9, .92); },
  table(B, x, z, w, d, h = .78, col = 0xffffff){ B.box('wood', x, h - .04, z, w, .08, d, col, 0, 0, 0, 1); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box('wood', x + a * (w / 2 - .1), h / 2 - .04, z + b * (d / 2 - .1), .09, h - .08, .09, 0x9a7048); solid(x, z, w, d, h); },
  bench(B, x, z, w, d){ B.box('wood', x, .43, z, w, .07, d, 0xd8b080); for (const a of [-1, 1]) B.box('wood', x + (w > d ? a * (w / 2 - .2) : 0), .2, z + (w > d ? 0 : a * (d / 2 - .2)), w > d ? .08 : d * .8, .4, w > d ? d * .8 : .08, 0x9a7048); solid(x, z, w, d, .46, 0, {low: 1}); },
  cabinet(B, x, z, w, d, h, col = 0xffffff, m = 'wood'){ B.box(m, x, h / 2, z, w, h, d, col); B.box(m, x, h + .02, z, w + .06, .05, d + .06, col); const nx = w > d; for (let i = 0; i < Math.round((nx ? w : d) / .5); i++){ const o = -(nx ? w : d) / 2 + .25 + i * .5; for (const s of [-1, 1]) B.box('metal', x + (nx ? o + .15 : s * (w / 2 + .015)), h * .55, z + (nx ? s * (d / 2 + .015) : o + .15), nx ? .03 : .03, .12, .03, 0x5a4a30); } solid(x, z, w, d, h); },
  plant(B, x, z){ B.cyl('wood', x, .25, z, .24, .18, .5, 8, 0xc06a40); for (let i = 0; i < 9; i++){ const a = i * .7; B.box('pine', x + Math.cos(a) * .22, .85 + (i % 3) * .16, z + Math.sin(a) * .22, .09, .8, .02, 0xb8d878, a, Math.cos(a) * .4, Math.sin(a) * .4); } solid(x, z, .45, .45, 1); },
  iv(B, x, z){ B.box('metal', x, 1, z, .03, 1.9, .03, 0xd0d8da); B.box('metal', x, 1.93, z, .34, .03, .03, 0xd0d8da); B.box('metal', x, .05, z, .5, .04, .05, 0x9aa4a8); B.box('metal', x, .05, z, .05, .04, .5, 0x9aa4a8); B.box('cloth', x + .13, 1.74, z, .13, .24, .05, pick([0xffc7a8, 0xc8f0ff, 0xc8ffb0])); },
  screen(B, x, z, w, ax){ const n = Math.round(w / .5); for (let i = 0; i < n; i++){ const o = -w / 2 + .25 + i * .5; B.box('cloth', x + (ax === 'x' ? o : (i % 2) * .05), 1.05, z + (ax === 'x' ? (i % 2) * .05 : o), ax === 'x' ? .49 : .03, 1.6, ax === 'x' ? .03 : .49, 0xcfe4dc); } solid(x, z, ax === 'x' ? w : .12, ax === 'x' ? .12 : w, 1.85); },
  log(B, x, y, z, l, r, ax){ B.cyl('bark', x, y, z, r, r, l, 7, 0xffffff, ax === 'x' ? 0 : Math.PI / 2, ax === 'x' ? Math.PI / 2 : 0); },
  pine(B, x, z, h, y = 0){ B.cyl('bark', x, y + h * .1, z, .14, .2, h * .24, 6); for (let i = 0; i < 4; i++){ const k = i / 4, r = h * .27 * (1 - k * .75); B.cyl('pine', x, y + h * (.3 + k * .62), z, .02, r, h * .32, 7, i % 2 ? 0xf2fbff : 0xd5ead9, 0, 0, i); B.cyl('snow', x, y + h * (.36 + k * .62), z, .01, r * .62, h * .2, 7, 0xffffff, 0, 0, i + .5); } },
};
VH.F = F;

function buildRooms(B, G){
  for (const r of ROOMS){
    const [x0, z0, x1, z1] = r.b; if (r.open) continue;
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++){
      B.quad(r.floor, [x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], [0, 1, 0], [x, -z - 1, x + 1, -z - 1, x + 1, -z, x, -z], r.fcol);
      B.quad(r.id === 'boiler' ? 'plank' : 'ceil', [x, H, z], [x + 1, H, z], [x + 1, H, z + 1], [x, H, z + 1], [0, -1, 0], [x, z, x + 1, z, x + 1, z + 1, x, z + 1], 0xffffff);
    }
    // old wooden beams and enamel lamps
    const W = x1 - x0, D = z1 - z0, along = W > D ? 'x' : 'z', L = along === 'x' ? W : D, n = Math.max(1, Math.round(L / 4.4));
    for (let i = 0; i < n; i++){ const o = (i + .5) * L / n; if (along === 'x') B.box('wood', x0 + o + L / n / 2 - .001 * i, H - .13, (z0 + z1) / 2, .24, .26, D, 0x8a6644); else B.box('wood', (x0 + x1) / 2, H - .13, z0 + o + L / n / 2, W, .26, .24, 0x8a6644);
      const S = along === 'x' ? D : W, m = Math.max(1, Math.round(S / 6)); for (let k = 0; k < m; k++){ const e = (k + .5) * S / m, lx = along === 'x' ? x0 + o : x0 + e, lz = along === 'x' ? z0 + e : z0 + o; lampPos.push([lx, lz, r.id === 'lobby' ? 1.05 : 1.15]); B.box('metal', lx, H - .3, lz, .025, .6, .025, 0x222222); B.cyl('metal', lx, H - .66, lz, .07, .3, .2, 10, 0x3f6b58); G.bulbs.push([lx, H - .77, lz]); } }
  }
}

function furnish(B, S){
  // LOBBY
  const desk = (x, z, w, d) => { B.box('wood', x, .5, z, w, 1, d, 0xc98f58); B.box('wood', x, 1.03, z, w + .12, .07, d + .12, 0x7a5230); solid(x, z, w, d, 1.05); };
  desk(22.6, 30.6, 4.6, .8); desk(20.7, 29.2, .8, 2); desk(24.5, 29.2, .8, 2); B.box('metal', 23.4, 1.25, 30.6, .42, .34, .34, 0xd8cfae); B.box('metal', 23.4, 1.26, 30.42, .34, .24, .02, 0x24382c); B.box('cloth', 21.6, 1.08, 30.6, .3, .03, .4, 0xffffff, .3); B.cyl('metal', 22.3, 1.1, 30.7, .06, .08, .06, 8, 0xe0b040);
  for (const z of [30.2, 33.6]) for (let i = 0; i < 6; i++){ if (i === 3) continue; F.chair(B, 30.2 + i * .8, z, 0); } solid(31, 30.15, 2.3, .6, .8); solid(33.8, 30.15, 1.5, .6, .8); solid(31, 33.55, 2.3, .6, .8); solid(33.8, 33.55, 1.5, .6, .8);
  F.table(B, 32.2, 31.9, 1.6, .8, .45); B.box('cloth', 32, .47, 31.9, .3, .03, .4, 0xd04030, .4); B.box('cloth', 32.5, .47, 31.8, .3, .03, .4, 0x3060a0, -.3);
  for (const [x, z] of [[19, 34.5], [35.6, 28.2], [29.4, 27.6]]){ B.box('wood', x, H / 2, z, .5, H, .5, 0xa87a4c); B.box('wood', x, .2, z, .62, .4, .62, 0x6e4c2c); solid(x, z, .5, .5, H); }
  F.pine(B, 16, 28.6, 2.9); solid(16, 28.6, .9, .9, 2.6); for (let i = 0; i < 22; i++){ const a = i * 2.4, k = i / 22, r = .72 * (1 - k * .8); B.ball('cloth', 16 + Math.cos(a) * r, .75 + k * 1.9, 28.6 + Math.sin(a) * r, .06, pick([0xe02a20, 0xf0c030, 0x2f7fd0, 0xe02a20]), 1, 1, 1, 6); } B.box('cloth', 16, 2.98, 28.6, .16, .3, .06, 0xffc7a8); // the tree topper is an IV bag
  for (const [x, z, c] of [[15.2, 29.5, 0x2f8f50], [16.7, 29.6, 0xc03a30], [15.9, 29.9, 0x3a6ac0]]){ B.box('cloth', x, .17, z, .38, .34, .34, c, rnd()); B.box('cloth', x, .18, z, .39, .35, .07, 0xf2d060, rnd() * .1); }
  F.plant(B, 25, 37.2); F.plant(B, 29.2, 37.2); F.cabinet(B, 38.9, 33.6, 1, 2.2, 1.05, 0xb88858); // gift kiosk
  for (let i = 0; i < 5; i++) B.ball('cloth', 38.9, 1.2, 32.8 + i * .4, .11, pick([0xb07a48, 0xe0a0b0, 0xe8d8b0]), 1, 1.1, 1, 6);
  // CAFETERIA
  desk(11.2, 24.6, 4.2, .9); B.box('metal', 11.2, 1.3, 24.6, 4, .04, .7, 0xe0e8ea); for (let i = 0; i < 4; i++){ B.box('metal', 9.7 + i, 1.09, 24.6, .8, .06, .6, 0x9aa4a8); B.box('cloth', 9.7 + i, 1.12, 24.6, .7, .04, .5, pick([0xc9b27a, 0xb8a070, 0xd0bc88])); }
  for (const [x, z] of [[4, 32.2], [9, 28.6], [9, 33.6], [4, 26]]){ F.table(B, x, z, 2.6, .95, .76, 0xe6c090); F.bench(B, x, z - .85, 2.4, .36); F.bench(B, x, z + .85, 2.4, .36); B.box('metal', x - .5, .79, z, .4, .03, .3, 0xc05a30); B.cyl('cloth', x + .6, .84, z + .1, .05, .04, .12, 7, 0xffffff); }
  F.cabinet(B, .75, 23.5, .9, 2, 2, 0xb8d0c4); 
  // WARD
  for (const z of [3.2, 5.4, 10.6, 13, 15.4]) F.bed(B, 1.35, z, Math.PI / 2, rnd() < .4); for (const z of [2.2, 4.6, 7.2, 13.4, 15.6]) F.bed(B, 12.65, z, -Math.PI / 2, rnd() < .4);
  for (const z of [4.3, 11.8]) F.screen(B, 2.1, z, 2, 'x'); F.screen(B, 11.9, 5.9, 2, 'x'); for (const z of [3.9, 12.3, 14.8]) F.iv(B, 12.4, z); F.table(B, 7, 11.4, 1.3, 2.6, .8); F.plant(B, .6, 20.9); F.cabinet(B, 11.6, 21.4, 2, .7, 1.2, 0xe8e2cc); F.gurney(B, 6.6, 5.2, .0);
  B.box('metal', 7, .85, 11, .3, .06, .2, 0xd8dee0); B.cyl('metal', 7.1, .92, 12, .1, .07, .24, 8, 0x9fc4b8);
  // BOILER ROOM: it burns wood, obviously
  B.cyl('metal', 16.4, 1.35, 3, 1.05, 1.05, 2.7, 12, 0x5a4a42); B.cyl('metal', 16.4, 3.1, 3, .25, .25, 1, 8, 0x4a4038); B.box('metal', 17.4, .8, 3, .12, .7, .7, 0x2c2420); G_.fire = [17.47, .8, 3]; for (const [w, d] of [[2.1, .8], [.8, 2.1], [1.5, 1.5], [1.85, 1.1], [1.1, 1.85]]) solid(16.4, 3, w, d, 2.7);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) F.log(B, 21.3 + i * .27 + r * .135, .14 + r * .25, 1.2, 1.4, .135, 'z'); solid(22.05, 1.2, 1.7, 1.5, 1); for (let i = 0; i < 3; i++) B.cyl('metal', 14.6 + i * .3, 2.9, 4, .07, .07, 7.6, 6, 0x9a5a3a, Math.PI / 2); F.table(B, 22.6, 6.9, 1.8, .8, .9);
  // SURGERY
  for (const [x, z] of [[28, 4.3], [34.8, 4.1]]){ B.box('metal', x, .45, z, .4, .9, .5, 0x9aa8aa); B.box('metal', x, .94, z, .8, .1, 2.1, 0xc8d2d4); B.box('cloth', x, 1.01, z, .74, .06, 2, 0x6fb09a); B.box('cloth', x + .05, 1.045, z - .1, .5, .01, .8, 0x8a1c14, .3); solid(x, z, .85, 2.1, 1.02); B.cyl('metal', x, 2.75, z, .55, .7, .16, 12, 0xe8eef0); B.box('metal', x, 3.2, z, .06, .8, .06, 0xb8c0c2); B.cyl('cloth', x, 2.66, z, .5, .5, .02, 12, 0xfffbe0); B.box('metal', x + 1, .85, z + .4, .5, .04, .7, 0xd8dee0); B.box('metal', x + 1, .42, z + .4, .04, .84, .04, 0x9aa4a8); solid(x + 1, z + .4, .5, .7, .86); }
  F.cabinet(B, 25.3, .7, 1.8, .7, 1.9, 0xcfe4dc); F.cabinet(B, 37.2, 6.9, .9, 1.4, 1.1, 0xcfe4dc);
  // MORGUE
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++){ const z = .95 + c * 1.05, y = .5 + r * .92; B.box('metal', 51.55, y, z, .5, .84, .98, 0xb8c4cc); B.box('metal', 51.28, y, z, .05, .72, .86, 0xd8e2e8); B.box('metal', 51.22, y, z, .06, .05, .26, 0x4a5258); } solid(51.5, 3.6, .7, 6.6, 2.9);
  for (const [x, z] of [[42, 3.6], [46.4, 2.8]]){ B.box('metal', x, .85, z, .9, .08, 2.1, 0xc4ced4); B.box('metal', x, .42, z, .5, .82, .7, 0x98a4aa); if (x > 43){ B.ball('cloth', x, 1.02, z + .2, .3, 0xf2f2ea, .95, .55, 2.4, 8); B.ball('cloth', x, 1.05, z - .75, .17, 0xf2f2ea); } solid(x, z, .9, 2.1, .9); }
  F.cabinet(B, 39, 7.1, 1.4, .8, 1.9, 0x9fb4c4, 'metal');
  // MRI
  const ring = new T.TorusGeometry(1.02, .42, 10, 20); B.geo('metal', ring, new T.Matrix4().makeTranslation(46.6, 1.45, 15.2).multiply(new T.Matrix4().makeScale(1, 1, 1.9)), 0xf4f6f8); B.box('metal', 46.6, .3, 15.2, 2.7, .6, 1.5, 0xe4e8ea); solid(46.6, 15.2, 2.9, 1.7, 2.9); B.box('metal', 46.6, .55, 13.2, .7, .5, 2.6, 0xd8dee2); B.box('cloth', 46.6, .84, 13.2, .62, .1, 2.5, 0x88a8c8); solid(46.6, 13.2, .75, 2.6, .9); F.table(B, 41.2, 17.6, 1, 2, .85); B.box('metal', 41.1, 1.1, 17.4, .3, .4, .5, 0xd8cfae); F.plant(B, 51.2, 19.2);
  // ER
  F.bed(B, 50.6, 21.8, -Math.PI / 2, 1); F.bed(B, 50.6, 27.4, -Math.PI / 2, 0); F.screen(B, 49.8, 22.8 + .1, 2, 'x'); F.screen(B, 49.8, 26.4, 2, 'x'); F.iv(B, 50.2, 28.4); F.gurney(B, 44.6, 25.4, .0); F.gurney(B, 47.2, 33.8, Math.PI / 2); desk(42.3, 35, .8, 3); desk(43.6, 34, 1.9, .8); F.cabinet(B, 40.8, 27, .7, 2.2, 1.9, 0xe8d0c4); F.iv(B, 45.4, 25);
  // CORRIDORS
  F.gurney(B, 24.2, 9, Math.PI / 2); F.gurney(B, 34.6, 12.1, Math.PI / 2); F.cabinet(B, 15, 11.6, .8, 1.6, 1.1, 0xc09468); F.bench(B, 27.2 - 4.2, 12.5, 2, .45); F.gurney(B, 15.0, 15.4, 0); F.cabinet(B, 18.45, 19, .6, 1.8, 1.2, 0xc09468); F.plant(B, 14.8, 24.2); F.bench(B, 39.4, 16.4, .5, 2.2); F.gurney(B, 36, 19, 0); F.plant(B, 39.3, 13.8); F.iv(B, 36.7, 19.8);
  // COURTYARD
  B.cyl('concrete', 27, .3, 19, 2, 2.15, .6, 14, 0xd0d4d8); B.cyl('ice', 27, .52, 19, 1.8, 1.8, .2, 14); B.cyl('concrete', 27, .9, 19, .2, .3, 1.2, 8, 0xd0d4d8); B.cyl('concrete', 27, 1.5, 19, .8, .25, .3, 12, 0xd0d4d8); B.cyl('ice', 27, 1.66, 19, .76, .76, .06, 12); for (let i = 0; i < 12; i++){ const a = i * .53; B.cyl('ice', 27 + Math.cos(a) * .76, 1.25, 19 + Math.sin(a) * .76, .05, .005, .5 + rnd() * .5, 5, 0xe8f6ff); } for (const [w, d] of [[4.1, 1.5], [1.5, 4.1], [3, 3], [3.6, 2.2], [2.2, 3.6]]) solid(27, 19, w, d, .62); /* round, so no invisible corners */ solid(27, 19, .8, .8, 2);
  F.pine(B, 21.2, 23, 4.6); solid(21.2, 23, .7, .7, 3); F.pine(B, 33, 14.8, 5.4); solid(33, 14.8, .7, .7, 3); F.bench(B, 23, 14.2, 2.2, .5); F.bench(B, 31, 23.9, 2.2, .5);
  B.ball('snow', 31.6, .42, 20.4, .52, 0xffffff); B.ball('snow', 31.6, 1.08, 20.4, .37, 0xffffff); B.ball('snow', 31.6, 1.6, 20.4, .26, 0xffffff); B.cyl('cloth', 31.6 - .2, 1.6, 20.2, .02, .06, .3, 6, 0xf08020, Math.PI / 2 + .1, 0, .7); B.box('cloth', 31.45, 1.5, 20.25, .3, .14, .06, 0x8fd0e0, .7); B.ball('cloth', 31.48, 1.68, 20.18, .03, 0x111111); B.ball('cloth', 31.38, 1.68, 20.28, .03, 0x111111); B.box('bark', 32.1, 1.2, 20.3, .7, .04, .04, 0xffffff, .2, 0, .5); B.box('bark', 31.1, 1.2, 20.6, .7, .04, .04, 0xffffff, .2, 0, -.5); B.cyl('cloth', 31.6, 1.92, 20.4, .17, .2, .16, 8, 0xc03028); solid(31.6, 20.4, .95, .95, 1.8);
  for (const [x, z] of [[21.4, 16.4], [24, 22.4], [31.6, 17.2], [28.8, 15.4]]){ B.ball('snow', x, 0, z, .7, 0xffffff, 1, .28, 1); digs.push([x, z]); }
  VH.ice = [[24.6, 17.6, 1.9], [29.8, 21.6, 1.7]];
  for (const [x, z, r] of VH.ice) B.cyl('ice', x, .012, z, r, r, .02, 14);
  VH.wet = [[7, 30.4, 1.5], [26.5, 10.4, 1.4]];
  // oxygen tanks: shoot them when they are not next to you
  for (const [x, z] of [[14.6, 33.8], [39.4, 27.2], [13.4, 11.9], [36.9, .7], [14.6, 9], [51.4, 34.8], [41, 9.1], [20, 13.7], [13.4, 36.8], [23.4, 7.3]]) tanks.push({x, z});
}
const G_ = VH.places = {
  power: {x: 14.3, z: 6.6, face: 'e'},
  mri: {x: 46.6, z: 11.6}, robo: {x: 34.6, z: 25.5},
  walls: [
    {gun: 'hunting', x: 34.2, z: 25.17, face: 's', cost: 600}, {gun: 'pump', x: 20.2, z: 25.17, face: 's', cost: 1100}, {gun: 'smg', x: 14.17, z: 21.6, face: 'e', cost: 1200},
    {gun: 'rifle', x: 26.4, z: 8.17, face: 's', cost: 1800}, {gun: 'revolver', x: 40.17, z: 24.8, face: 'e', cost: 950}, {gun: 'cake', x: 2.6, z: 22.17, face: 's', cost: 250}, {gun: 'smg', x: 48.8, z: 20.17, face: 's', cost: 1200}, {gun: 'pump', x: 9.4, z: 21.83, face: 'n', cost: 1100},
  ],
  perks: [{id: 'second', x: 38.6, z: 37.3, face: 'n'}, {id: 'espresso', x: 13.35, z: 28.3, face: 'w'}, {id: 'gravy', x: 32.7, z: .75, face: 's'}, {id: 'socks', x: 9.2, z: .7, face: 's'}],
  box: [{x: 37.2, z: 8.7, face: 's'}, {x: 20.0, z: 19.0, face: 'e'}, {x: 40.9, z: 22.2 + 8.3 - 10.9 + 1.2 + 17.0, face: 'e'}, {x: 40.2, z: .8, face: 's'}, {x: 14.9, z: 37.2, face: 'n'}],
};
G_.box[2] = {x: 45.3, z: 37.2, face: 'n'};

function signs(){
  const I = .165;
  sign([['YOUR HEALTH IS', .8], ['IMPORTANT TO US', 1], ['(please hold)', .7]], 22.6, 2.95, 27.9, 2.6, .9, 's', {bg: '#2f5a48', fg: '#f6ecd0'});
  sign([['NOW SERVING', .8], ['4', 1.8], ['YOUR NUMBER: 8,912', .7]], 37.2, 2.1, 25 + I, 1.1, 1.0, 's', {bg: '#1d1a16', fg: '#ffb52a'}).position.x = 35.6;
  sign([['DAYS SINCE', .8], ['LAST INCIDENT', .8], ['0', 1.7, '#b3201a']], 39.82, 2, 36.3, 1, 1.05, 'w');
  sign([['DR. GOOSE', 1], ['Founder & Chief Surgeon', .7]], 18.9, 2.25, 25 + I, 1, 1.45, 's', {draw: goosePortrait, top: .76, bg: '#3a2a18', fg: '#e8c878', clean: 1});
  sign([['CAFETERIA', 1], ["TODAY'S SPECIAL: BEIGE", .7]], 13.8 - .0, 2.95, 31, 2.2, .55, 'w', {bg: '#8f3a2e', fg: '#fff0d0'}); sign([['CAFETERIA', 1], ['go on, we dare you', .7]], 14 + I, 2.95, 31, 2.2, .55, 'e', {bg: '#8f3a2e', fg: '#fff0d0'});
  sign([['SOUP OF THE DAY', .8], ['MONDAY: SOUP', .7], ['TUESDAY: OLD SOUP', .7], ['WEDNESDAY: SOLID', .7], ['THURSDAY: IT MOVED', .7], ['FRIDAY: WE LOST IT', .7]], 11.2, 2.3, 22 + I, 1.9, 1.5, 's', {bg: '#23282a', fg: '#f0f0e8'});
  sign([['EMERGENCY', 1.1], ['(if you are reading this,', .55], ['it is probably not one)', .55]], 40 - I, 2.98, 31, 2.4, .6, 'w', {bg: '#b3261c', fg: '#ffffff'});
  sign([['WASH YOUR HANDS', 1], ['(both of them)', .7]], 40 + I, 2, 29, 1.3, .6, 'e'); sign([['PAIN SCALE', 1], ['1: ow   5: OW', .8], ['10: is that my leg?', .8]], 52 - I, 2.2, 26.4 + 2.6 - 7, 1.4, .8, 'w');
  sign([['MORGUE', 1.2], ['STAFF PICKS', .7]], 46, 2.98, 8 + I, 1.9, .55, 's', {bg: '#33424f', fg: '#e6eef4'}); sign([['PLEASE KEEP LIDS CLOSED', 1], ['they get cold', .7]], 45, 2.2, .0 + I, 2.2, .6, 's');
  sign([['SURGERY', 1.2], ['BUY 1 GET 1 FREE', .8]], 31, 2.98, 8 + I, 2.2, .55, 's', {bg: '#2f6a5a', fg: '#ffffff'}); sign([['BOILER ROOM', 1.1], ['DO NOT FEED AFTER 6', .7]], 19, 2.98, 8 + I, 2.1, .55, 's', {bg: '#4a3626', fg: '#ffd890'});
  sign([['LEFT', 1], ['OTHER LEFT', .8]], 24 + I, 2.4, 1.6, .8, .5, 'e', {bg: '#fff'}); sign([['MRI', 1.3], ['NO METAL. NO PLASTIC. NO LOOKING.', .6]], 40 - I, 2.98, 10.5, 2, .55, 'w', {bg: '#3a4a78', fg: '#fff'});
  sign([['PATIENT WARD', 1.1], ['QUIET PLEASE. THEY CAN HEAR YOU.', .7]], 14 + I, 2.98, 10.5, 2.2, .55, 'e', {bg: '#4a6a3a', fg: '#fff'}); sign([['VISITING HOURS', 1], ['12:00 to 12:05', 1]], 14 - I, 2.2, 20.6, 1.6, .7, 'w');
  sign([['EMPLOYEE OF THE MONTH', .8], ['(vacant)', .8]], 14 + I, 2, 13.4, 1, 1, 'e', {draw: (g, w, h) => { g.fillStyle = '#d8d0ba'; g.fillRect(w * .25, h * .08, w * .5, h * .5); g.strokeStyle = '#a08030'; g.lineWidth = 8; g.strokeRect(w * .25, h * .08, w * .5, h * .5); }, top: .6});
  sign([['NO RUNNING', 1.2], ['(unless you hear running)', .7]], 35 + I + 4.67, 2, 19.6, 1.4, .7, 'w'); sign([['COURTYARD', 1], ['SNOW IS FOR PATIENTS ONLY', .65]], 27, 2.98, 25 + I, 2, .5, 's', {bg: '#5a7a96', fg: '#fff'}); sign([['COURTYARD', 1], ['mind the ice', .65]], 27, 2.98, 13 - I, 2, .5, 'n', {bg: '#5a7a96', fg: '#fff'});
  sign([['ST. HONK’S', 1.3], ['COUNTRY HOSPITAL', .8], ['"We tried."', .7]], 27, 4.5, 38.3, 6, 1.6, 's', {bg: '#f1ece0', fg: '#7a2018'});
}

/* ---------- outside: snow, pines, a fence, hills, sky ---------- */
function outside(B, scene){
  const S = 74, g = new T.PlaneGeometry(S * 2 + 60, S * 2 + 60, 64, 64); g.rotateX(-Math.PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++){ const x = P.getX(i) + 26, z = P.getZ(i) + 19, d = Math.max(-x, x - 52, -z, z - 38, 0); P.setY(i, d > 14 ? (Math.sin(x * .13) + Math.cos(z * .11 + x * .05)) * .5 * Math.min(1, (d - 14) / 20) + Math.max(0, d - 30) * .1 : -.02); P.setX(i, x); P.setZ(i, z); }
  g.computeVertexNormals(); const c = new Float32Array(P.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 60);
  const m = new T.Mesh(g, M('snow')); m.receiveShadow = true; scene.add(m);
  for (let i = 0; i < 120; i++){ const a = i * 2.399, r = 0, x = 26 + Math.cos(a) * R(44, 74), z = 19 + Math.sin(a) * R(37, 66); F.pine(B, x, z, R(5, 11), -.2); }
  for (const [x, z] of [[-7, 8], [-8, 20], [60, 12], [61, 30], [12, 49], [41, 50], [30, -9], [8, -8], [-7, 33]]) F.pine(B, x, z, R(5, 7.5));
  for (let i = 0; i < 26; i++){ const x = -8 + i * 2.8; if (Math.abs(x - 27) < 4) continue; F.log(B, x, .55, 54, 1.2, .08, 'y'); B.cyl('bark', x, .6, 54, .09, .1, 1.3, 6); if (i < 25){ F.log(B, x + 1.4, .95, 54, 2.9, .06, 'x'); F.log(B, x + 1.4, .5, 54, 2.9, .06, 'x'); B.box('snow', x + 1.4, 1.02, 54, 2.8, .05, .12); } }
  // a truck nobody is coming back for, and the ambulance
  const car = (x, z, ry, col, amb) => { const K = new Bucket(); K.box('metal', 0, .75, 0, 1.9, .7, 4.4, col); K.box('metal', 0, 1.4, amb ? -.5 : .5, 1.8, amb ? 1.3 : .7, amb ? 3.1 : 1.7, col); K.box('snow', 0, amb ? 2.12 : 1.83, amb ? -.5 : .5, 1.9, .16, amb ? 3.2 : 1.8); K.box('snow', 0, 1.14, 1.7, 1.8, .12, .9); K.box('metal', 0, 1.45, amb ? 1.07 : 1.37, 1.6, .5, .04, 0x20303c); if (amb) K.box('cloth', 0, 1.3, -.5, 1.84, .22, 3.12, 0xd03024); for (const a of [-.95, .95]) for (const b of [-1.4, 1.4]) K.cyl('metal', a, .38, b, .38, .38, .25, 10, 0x222222, 0, Math.PI / 2); const G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ry; K.build(G, {cast: true}); scene.add(G); };
  car(19, 47, .3, 0x4a7a9a); car(34, 46.5, -.2, 0x9a4a30); car(58.5, 31, 1.6, 0xf0f0ea, true);
  // roof rim and icicles round the courtyard
  for (const [x, z, w, d] of [[27, 13 - .25, 16.8, .9], [27, 25 + .25, 16.8, .9], [19 - .25, 19, .9, 12], [35 + .25, 19, .9, 12]]){ B.box('wood', x, H + .12, z, w, .22, d, 0x7a5836); B.box('snow', x, H + .34, z, w + .1, .26, d + .1); }
  for (let i = 0; i < 60; i++){ const s = i % 4, k = R(.02, .98), l = R(.12, .6), x = s === 0 || s === 1 ? 19 + k * 16 : s === 2 ? 19.2 : 34.8, z = s === 0 ? 13.2 : s === 1 ? 24.8 : 13 + k * 12; B.cyl('ice', x, H + .02 - l / 2, z, .045, .004, l, 5, 0xeaf7ff); }
  for (const [x, z, w, d] of [[26, -.3, 53, .7], [26, 38.3, 53, .7], [-.3, 19, .7, 38], [52.3, 19, .7, 38]]){ B.box('wood', x, H + .12, z, w, .22, d, 0x7a5836); B.box('snow', x, H + .34, z, w + .1, .26, d + .1); }
  // sky
  const sg = new T.SphereGeometry(180, 24, 14), sm = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: VH.skyU = {sun: {value: SUN}, wo: {value: 0}, k: {value: 1}}, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun; uniform float wo, k; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec3 v = normalize(d); float y = max(0., v.y); vec3 c = mix(vec3(.80, .90, 1.), vec3(.22, .50, .90), pow(y, .55)); vec2 p = v.xz / (y + .12) * 1.6; float f = n(p) * .55 + n(p * 2.1) * .3 + n(p * 4.3) * .15; c = mix(c, vec3(1.), smoothstep(.56, .8, f) * smoothstep(.03, .25, y) * .85); float s = max(0., dot(v, sun)); c += vec3(1., .9, .7) * (pow(s, 900.) * 6. + pow(s, 24.) * .35); c = mix(c, vec3(.40, .46, .53), wo); gl_FragColor = vec4(pow(c, vec3(2.2)) * k, 1.);
        #include <colorspace_fragment>
      }`});
  sm.toneMapped = false; const sky = new T.Mesh(sg, sm); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky); VH.sky = sky;
}

/* ---------- walking grid: a flood of distances from the player that every zombie follows ---------- */
const nav = VH.nav = {NX, NZ, GX, GZ, CS, block: new Uint8Array(NX * NZ), dist: new Float32Array(NX * NZ), cell: (x, z) => { const i = Math.floor((x - GX) / CS), j = Math.floor((z - GZ) / CS); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; }};
nav.rebuild = () => {
  const b = nav.block; b.fill(1); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (roomAt(GX + (i + .5) * CS, GZ + (j + .5) * CS)) b[j * NX + i] = 0;
  for (const s of solids){ if (s.off || s.y0 > 1.2 || s.y1 < .4) continue; const p = .27; for (let j = Math.max(0, Math.floor((s.z0 - p - GZ) / CS)); j <= Math.min(NZ - 1, (s.z1 + p - GZ) / CS); j++) for (let i = Math.max(0, Math.floor((s.x0 - p - GX) / CS)); i <= Math.min(NX - 1, (s.x1 + p - GX) / CS); i++){ const x = GX + (i + .5) * CS, z = GZ + (j + .5) * CS; if (x > s.x0 - p && x < s.x1 + p && z > s.z0 - p && z < s.z1 + p) b[j * NX + i] = 1; } }
  if (!nav.iso){ // little squares nobody can walk to (between two beds) would swallow the route: closed for good
    const c = b.slice(); for (const g of gates) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++){ const x = GX + (i + .5) * CS, z = GZ + (j + .5) * CS, q = g.solid; if (x > q.x0 - .3 && x < q.x1 + .3 && z > q.z0 - .3 && z < q.z1 + .3) c[j * NX + i] = 0; }
    const st = [nav.cell(27, 34.8)]; c[st[0]] = 2; while (st.length){ const k = st.pop(); for (const e of [1, -1, NX, -NX]) if (c[k + e] === 0){ c[k + e] = 2; st.push(k + e); } } nav.iso = []; c.forEach((v, k) => { if (v === 0) nav.iso.push(k); }); }
  for (const k of nav.iso) b[k] = 1;
};
const heapK = new Int32Array(NX * NZ * 2);
nav.flood = (x, z, out = nav.dist) => {
  out.fill(1e9); const s = nav.cell(x, z); if (s < 0) return; const b = nav.block; let cur = [s]; out[s] = 0; let guard = 0; const buckets = [[s]];
  let near = 1e9;
  if (b[s]) for (const R of [3.2, 7]){ // you stand where they can't: start from the free squares around you. In a gap too tight for them only the nearest ones count, so they come as close as they can and never stand still
    if (R > 4 && near < 1.8) break; const c = []; let m = 1e9; for (let dj = -7; dj <= 7; dj++) for (let di = -7; di <= 7; di++){ const k = s + dj * NX + di, d = Math.hypot(di, dj); if (d <= R && k >= 0 && k < NX * NZ && !b[k] && nav.clear(x, z, GX + (k % NX + .5) * CS, GZ + (Math.floor(k / NX) + .5) * CS)){ c.push([k, d]); m = Math.min(m, d); } }
    if (m > 1e8 || R > 4 && near < 1e8 && m >= near && near < 1.8) continue; near = m; if (R > 4){ out.fill(1e9); out[s] = 0; buckets.length = 1; } for (const [k, d] of c) if (R < 4 || d <= m + 1.2){ out[k] = d; (buckets[Math.round(d * 2)] = buckets[Math.round(d * 2)] || []).push(k); } }
  if (out === nav.dist) nav.tight = b[s] && near < 1e8 ? near * CS : 0;
  for (let q = 0; q < buckets.length && guard < 1e6; q++){ const l = buckets[q]; if (!l) continue; for (let h = 0; h < l.length; h++){ const k = l[h], dk = out[k]; if (Math.round(dk * 2) < q) continue; if (b[k] && k === s && dk === 0 && buckets.length > 1) continue; guard++; const i = k % NX;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){ if (!di && !dj) continue; const n = k + dj * NX + di; if (n < 0 || n >= NX * NZ || i + di < 0 || i + di >= NX || b[n]) continue; if (di && dj && (b[k + di] || b[k + dj * NX])) continue; const d = dk + (di && dj ? 1.414 : 1); if (d < out[n] - .01){ out[n] = d; const w = Math.round(d * 2); (buckets[w] = buckets[w] || []).push(n); } } } }
};
nav.clear = (x0, z0, x1, z1) => { for (const s of solids){ if (!s.wall && !s.gate || s.off || s.y0 > 1.2) continue; let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0; if (Math.abs(dx) < 1e-6){ if (x0 < s.x0 || x0 > s.x1) continue; } else { let a = (s.x0 - x0) / dx, b = (s.x1 - x0) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); } if (Math.abs(dz) < 1e-6){ if (z0 < s.z0 || z0 > s.z1) continue; } else { let a = (s.z0 - z0) / dz, b = (s.z1 - z0) / dz; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); } if (t0 <= t1) return false; } return true; };
nav.open = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .3); for (let i = 1; i < n; i++){ const k = nav.cell(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); if (k < 0 || nav.block[k]) return false; } return true; };

// first thing a straight line hits: walls, furniture, gates (glass and planks let bullets through)
VH.ray = (o, d, max, bul = true) => { let best = max, hit = null, ax = 0; for (const s of solids){ if (s.off || bul && (s.glass || s.bar)) continue; let t0 = 0, t1 = best, a0 = -1, ok = true; for (let i = 0; i < 3 && ok; i++){ const p = i === 0 ? o.x : i === 1 ? o.y : o.z, v = i === 0 ? d.x : i === 1 ? d.y : d.z, lo = i === 0 ? s.x0 : i === 1 ? s.y0 : s.z0, hi = i === 0 ? s.x1 : i === 1 ? s.y1 : s.z1; if (Math.abs(v) < 1e-7){ if (p < lo || p > hi) ok = false; continue; } let a = (lo - p) / v, b = (hi - p) / v; if (a > b){ const q = a; a = b; b = q; } if (a > t0){ t0 = a; a0 = i; } if (b < t1) t1 = b; if (t0 > t1) ok = false; } if (ok && t0 < best && a0 >= 0){ best = t0; hit = s; ax = a0; } }
  if (d.y < 0){ const t = -o.y / d.y; if (t < best){ best = t; hit = {floor: 1}; ax = 1; } } return {t: best, s: hit, ax}; };

/* ---------- put it all together ---------- */
VH.glass = []; VH.shafts = [];
VH.buildMap = scene => {
  const B = new Bucket(), G = {bulbs: []};
  buildWalls(B, scene); buildRooms(B, G); furnish(B, scene); const roof = new Bucket();
  for (const r of ROOMS) if (!r.open){ const [x0, z0, x1, z1] = r.b; roof.box('snow', (x0 + x1) / 2, H + .25, (z0 + z1) / 2, x1 - x0, .3, z1 - z0); }
  B.build(scene, {cast: true, still: true}); roof.build(scene, {cast: true, still: true});
  const O = new Bucket(); outside(O, scene); O.build(scene, {still: true}); bakeLight(); nav.rebuild(); signs(); for (const s of SIGNS) scene.add(s);
  // glass panes
  const gm = new T.MeshBasicMaterial({color: 0xcfe8ff, transparent: true, opacity: .06, side: T.DoubleSide, depthWrite: false}); const gg = []; for (const [p, w, h, ax] of VH.glass){ const m = new T.Mesh(new T.PlaneGeometry(w, h), gm); m.position.set(...p); if (ax === 'z') m.rotation.y = Math.PI / 2; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
  // lamp bulbs
  const bm = VH.bulbMat = new T.MeshBasicMaterial({color: 0x4a463c}), bi = new T.InstancedMesh(new T.SphereGeometry(.13, 8, 6), bm, G.bulbs.length); G.bulbs.forEach((p, i) => bi.setMatrixAt(i, new T.Matrix4().makeTranslation(...p))); bi.computeBoundingSphere(); scene.add(bi);
  // sunbeams through the windows
  const sp = [], sa = []; for (const s of VH.shafts){ const n = s.ax === 'x' ? new T.Vector3(0, 0, s.dir) : new T.Vector3(s.dir, 0, 0); if (n.dot(SUN) > -.2) continue; const L = -1 / SUN.y; for (const o of [.12, .5, .88]){ const pos = k => s.ax === 'x' ? [s.c - s.w / 2 + s.w * k, s.at] : [s.at, s.c - s.w / 2 + s.w * k]; const [x, z] = pos(o); const a = [x, s.y1, z], b = [x, s.y0, z], ta = s.y1 / SUN.y, tb = s.y0 / SUN.y, c = [x - SUN.x * tb, 0, z - SUN.z * tb], d = [x - SUN.x * ta, 0, z - SUN.z * ta]; for (const [v, al] of [[a, 1], [b, 1], [c, .25], [a, 1], [c, .25], [d, .1]]){ sp.push(...v); sa.push(al, al, al); } } for (const y of [s.y0 + .15, (s.y0 + s.y1) / 2, s.y1 - .1]){ const t = y / SUN.y, p0 = s.ax === 'x' ? [s.c - s.w / 2, s.at] : [s.at, s.c - s.w / 2], p1 = s.ax === 'x' ? [s.c + s.w / 2, s.at] : [s.at, s.c + s.w / 2]; const a = [p0[0], y, p0[1]], b = [p1[0], y, p1[1]], c = [p1[0] - SUN.x * t, 0, p1[1] - SUN.z * t], d = [p0[0] - SUN.x * t, 0, p0[1] - SUN.z * t]; for (const [v, al] of [[a, 1], [b, 1], [c, .15], [a, 1], [c, .15], [d, .15]]){ sp.push(...v); sa.push(al, al, al); } } }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(sa, 3)); const sm = new T.Mesh(sg, VH.beamMat = new T.MeshBasicMaterial({color: 0xfff0cc, vertexColors: true, transparent: true, opacity: .045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false})); scene.add(sm);
  // sun
  const sun = new T.DirectionalLight(0xfff0d2, 4.6); sun.position.set(26, 0, 19).addScaledVector(SUN, 60); sun.target.position.set(26, 0, 19); sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -36; sc.right = 36; sc.top = 27; sc.bottom = -27; sc.near = 10; sc.far = 110; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; scene.add(sun, sun.target); VH.sun = sun;
  scene.fog = new T.Fog(0xcfe2f5, 34, 118);
  // planks on the zombie windows
  let n = 0; for (const w of windows){ w.first = n; n += w.max; } const pm = VH.planks = new T.InstancedMesh((() => { const g = new T.BoxGeometry(1, .2, .05), c = new Float32Array(g.attributes.position.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; })(), M('wood'), n); pm.receiveShadow = true; pm.frustumCulled = false; scene.add(pm); windows.forEach(w => { for (let i = 0; i < w.max; i++) VH.setPlank(w, i, 1); });
  // junk piles in the doorways
  for (const g of gates){ const J = new Bucket(), gr = new T.Group(); g.group = gr; gr.position.set(g.x, 0, g.z); if (g.ax === 'z') gr.rotation.y = Math.PI / 2; for (let i = 0; i < 7; i++) J.box('wood', R(-.2, .2), .35 + i * .32, R(-.2, .2), g.w * R(.85, 1.02), .2, .06, pick([0xd8b080, 0xb88858, 0xe8c898]), R(-.12, .12), 0, R(-.14, .14)); F.chair(J, -.6, .1, .8, 'plaid'); J.box('metal', .5, .5, .1, .8, 1, .5, 0xa8b0a8, .2, 0, .15); J.box('cloth', .2, 1.3, .15, 1.3, .22, .7, 0xe8e2d0, .3, .3, .2); J.box('wood', -.5, 1.55, .05, .8, .6, .5, 0x9a7048, -.3, .2, -.3); J.build(gr); scene.add(gr); }
  VH.solids = solids; VH.windows = windows; VH.gates = gates; VH.digs = digs; VH.tanks = tanks;
};
const PM = new T.Matrix4(), PQ = new T.Quaternion(), PE = new T.Euler(), PV = new T.Vector3(), PS = new T.Vector3();
VH.setPlank = (w, i, k, fly = 0) => { // k 0..1 = there, fly = being ripped off
  const y = w.y0 + .18 + (w.y1 - w.y0 - .36) * i / (w.max - 1), o = .2 + fly * 1.2; PE.set(fly * 2, w.ax === 'x' ? 0 : Math.PI / 2, ((i * 37 % 7) - 3) * .035 + fly); PV.set(w.x + w.nx * (o - .02), y - fly * .6, w.z + w.nz * (o - .02)); PS.set(Math.max(.001, (w.w + .35) * (k ? 1 : 0)), k ? 1 : .001, k ? 1 : .001); PM.compose(PV, PQ.setFromEuler(PE), PS); VH.planks.setMatrixAt(w.first + i, PM); VH.planks.instanceMatrix.needsUpdate = true; };
Object.assign(VH, {T, H, U, mat, M, Bucket, canvas, toTex, noise, stains, rnd, R, pick, ROOMS, roomAt, solid, SUN, sign, goosePortrait});
VH.gunLight = {value: new T.Vector3(1, 1, 1)};
})();
