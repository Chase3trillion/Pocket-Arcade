/* Apocalypse Yesterday, part 1: the picture. Everything is computed, no image files.
   Procedural surfaces (colour, normal, roughness, metal, occlusion, height) are painted on the graphics card at load (BAKE); the world is lit by a light volume
   baked once from the lamps (world.js) plus a few moving lights with soft shadows; the sky is a real scattering atmosphere with ray-marched clouds; then the
   post chain: occlusion, light shafts in fog, motion blur, glow, film grade, smoothing. */
(function(){
'use strict';
const T = THREE, AY = window.AY = {T}, G = AY.gfx = {};
const Q = G.q = {tier: 2, res: 1, ao: 1, vol: 1, refl: 1, blur: 1, shadow: 1024};
G.TIERS = [ // picture quality: Low, Medium, High, Ultra
  {n: 'Low', res: .62, ao: 0, vol: 0, refl: 0, blur: 0, shadow: 512, sun: 1024, lamp: 0}, {n: 'Medium', res: .75, ao: 1, vol: 8, refl: 0, blur: 1, shadow: 1024, sun: 1024, lamp: 0},
  {n: 'High', res: .9, ao: 1, vol: 12, refl: .5, blur: 1, shadow: 1024, sun: 2048, lamp: 1}, {n: 'Ultra', res: 1, ao: 1, vol: 20, refl: .75, blur: 1, shadow: 2048, sun: 2048, lamp: 1}];

/* ---------- noise, shared by every shader ---------- */
const NOISE = `
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`;
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; const qs = new T.Scene(), qc = new T.Camera(); qs.add(quad);
const FV = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (frag, uniforms, defines = {}, o = {}) => new T.ShaderMaterial(Object.assign({vertexShader: FV, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false}, o));
const run = (ren, m, rt) => { quad.material = m; ren.setRenderTarget(rt); ren.render(qs, qc); };

/* ---------- surfaces ---------- */
// S = size of the picture in metres; every noise repeats at the edge so walls tile without seams
const SURF = {concrete: 0, paint: 1, brick: 2, tile: 3, lino: 4, steel: 5, rust: 6, wood: 7, cloth: 8, gravel: 9, mud: 10, plate: 11, ceil: 12, pad: 13, chrome: 14, plastic: 15};
G.SURF = SURF;
const SIZE = {concrete: 4, paint: 5, brick: 2, tile: 1.5, lino: 2, steel: 2, rust: 2, wood: 1.6, cloth: 1, gravel: 2.5, mud: 4, plate: 1, ceil: 2.4, pad: 1.6, chrome: 1.5, plastic: 1.5}; G.SIZE = SIZE;
const BAKE = `precision highp float; varying vec2 u; ${NOISE}
float pn(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 a = mod(i, n) + float(ID) * 3.7 + 1.3, b = mod(i + 1., n) + float(ID) * 3.7 + 1.3; return mix(mix(h21(a), h21(vec2(b.x, a.y)), f.x), mix(h21(vec2(a.x, b.y)), h21(b), f.x), f.y); }
float fb(vec2 p, float n){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += a * pn(p * n + float(i) * 17., n); n *= 2.; a *= .5; } return s; }
// erosion noise: octaves fade where the slope is already steep, so it breaks into flat lands and sharp gullies (peeling paint, washed rust, mud)
float ero(vec2 p, float n){ float s = 0., a = .5; vec2 d = vec2(0); for (int i = 0; i < 7; i++){ float e = .02, c = pn(p * n, n), x = pn((p + vec2(e / n, 0)) * n, n), y = pn((p + vec2(0, e / n)) * n, n); d += vec2(x - c, y - c) / e * a; s += a * c / (1. + dot(d, d) * 1.4); n *= 2.; a *= .52; } return s; }
vec3 cell(vec2 p, float n){ vec2 i = floor(p * n), f = fract(p * n); float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++){ vec2 g = vec2(x, y), c = mod(i + g, n), o = h22(c + 3.1) * .8 + .1; float d = length(g + o - f); if (d < a){ b = a; a = d; id = h21(c + 7.7); } else if (d < b) b = d; } return vec3(a, b, id); }
float crack(vec2 p, float n){ vec2 w = vec2(fb(p, 4.), fb(p + .37, 4.)) * .16; vec3 c = cell(fract(p + w), n); return smoothstep(.035, .0, c.y - c.x); }
struct S { vec3 c; float h, r, m; };
S surf(vec2 p){ S s; float a = fb(p, 4.), b = fb(p + .31, 12.), e = ero(p, 5.), f = pn(p * 256., 256.); s.c = vec3(.5); s.h = .5; s.r = .8; s.m = 0.;
#if ID == 0
  float ck = crack(p, 4.) * smoothstep(.42, .62, fb(p + .5, 3.)); vec2 bo = fract(p * 2.); float seam = smoothstep(.012, .0, min(bo.x, bo.y)); float pit = smoothstep(.72, .8, pn(p * 64., 64.)) * .5; s.c = mix(vec3(.27, .265, .25), vec3(.4, .39, .365), a) * (.8 + .3 * b); s.c = mix(s.c, vec3(.13, .115, .09), smoothstep(.52, .78, fb(p * vec2(1, 1) + .7, 5.)) * .65); s.c *= 1. - .6 * ck - .35 * seam - .2 * pit; s.h = .6 + .2 * b - .5 * ck - .3 * seam - .25 * pit + .06 * f; s.r = .88 - .25 * smoothstep(.55, .75, a);
#elif ID == 1
  float pl = smoothstep(.3, .335, e + .1 * a), ed = smoothstep(.3, .315, e + .1 * a) - smoothstep(.335, .36, e + .1 * a); vec3 under = vec3(.36, .33, .29) * (.7 + .5 * b); vec3 top = vec3(.74, .73, .68) * (.88 + .2 * a); float drip = smoothstep(.6, .9, pn(p * vec2(48., 3.) , 48.)) * smoothstep(.45, .7, a); top *= 1. - drip * .3 * vec3(.6, .9, 1.4); s.c = mix(under, top, pl) * (1. - .35 * ed); s.h = .35 + .1 * b + pl * .3 + ed * .16 + .02 * f; s.r = mix(.92, .42 + .25 * b, pl);
#elif ID == 2
  vec2 q = p * vec2(8., 24.); float row = floor(q.y); q.x += .5 * mod(row, 2.); vec2 c = floor(q), w = fract(q) + (vec2(pn(p * 48., 48.), pn(p * 48. + 9., 48.)) - .5) * .09; float id = h21(vec2(mod(c.x, 8.), c.y)), mo = smoothstep(.0, .1, min(min(w.x, 1. - w.x) * 3., min(w.y, 1. - w.y))); vec3 br = mix(vec3(.3, .1, .065), vec3(.46, .2, .12), id) * (.65 + .6 * b); br = mix(br, vec3(.1, .085, .08), step(.86, id) * .7); s.c = mix(vec3(.34, .32, .29) * (.7 + .4 * a), br, mo); s.c = mix(s.c, vec3(.62, .6, .56), smoothstep(.62, .8, e * 1.5 + a * .3) * .4); s.h = mix(.2 + .1 * b, .65 + .15 * b + .1 * id, mo); s.r = .9;
#elif ID == 3
  vec2 q = p * 10., c = floor(q), w = fract(q); float id = h21(c), g = smoothstep(.0, .07, min(min(w.x, 1. - w.x), min(w.y, 1. - w.y))); float br = step(.93, id) * smoothstep(.45, .5, pn(p * 40., 40.)); vec3 tl = mix(vec3(.68, .72, .68), vec3(.78, .8, .74), id) * (.9 + .15 * a); tl *= 1. - .5 * smoothstep(.55, .8, fb(p + .2, 6.)) * vec3(.5, .8, 1.1); s.c = mix(vec3(.2, .185, .15), tl, g * (1. - br)); s.h = mix(.25, .7 + (id - .5) * .08, g) - br * .35; s.r = mix(.9, .13 + .3 * a * a, g * (1. - br));
#elif ID == 4
  vec2 q = p * 4., c = floor(q), w = fract(q); float id = h21(c), g = smoothstep(.0, .018, min(min(w.x, 1. - w.x), min(w.y, 1. - w.y))), ch = mod(c.x + c.y, 2.); vec3 A = vec3(.6, .57, .47), Bb = vec3(.085, .13, .11); float wear = fb(p + .13, 7.); vec3 tl = mix(A, Bb, ch) * (.82 + .3 * b) * (.92 + .16 * id); tl = mix(tl, vec3(.3, .26, .19), smoothstep(.5, .75, wear) * .55); float miss = step(.965, id) * smoothstep(.38, .42, pn(p * 24., 24.)); s.c = mix(vec3(.06), tl, g); s.c = mix(s.c, vec3(.2, .17, .13) * (.6 + b), miss); s.h = .6 * g + .2 + .03 * b - miss * .4 + (id - .5) * .05; s.r = mix(.3 + .4 * wear, .95, miss);
#elif ID == 5
  float ch = smoothstep(.7, .74, b * .75 + e * .75), sc = smoothstep(.985, 1., pn(p * vec2(200., 6.), 200.) * .55 + pn(p * vec2(13., 130.), 130.) * .5); s.c = vec3(.62) * (.86 + .2 * a) * (.96 + .08 * f); s.c = mix(s.c, vec3(.2, .09, .04) * (.6 + b), ch); s.c = mix(s.c, vec3(.55), sc * .5); s.h = .6 - ch * .22 + .03 * f - sc * .06; s.r = mix(.42 + .2 * a, .92, ch); s.m = mix(.35, .1, ch);
#elif ID == 6
  float k = smoothstep(.3, .62, e * 1.5); vec3 r1 = vec3(.17, .055, .02), r2 = vec3(.48, .2, .06), st = vec3(.25, .24, .23); s.c = mix(mix(r1, r2, b), st * (.7 + .5 * a), k * smoothstep(.4, .6, a)); s.c *= .75 + .5 * pn(p * 90., 90.); s.h = .35 + .35 * e + .25 * b + .08 * f; s.r = mix(.95, .5, k * smoothstep(.4, .6, a)); s.m = k * .75;
#elif ID == 7
  float n = 8.; vec2 q = p * vec2(n, 1.); float bd = floor(q.x), id = h11(bd + 3.), w = fract(q.x), y = p.y + id * 7.; float g = smoothstep(.0, .05, min(w, 1. - w)); float gr = pn(vec2(p.x * 90. + pn(vec2(bd, y * 6.), 6.) * 4., y * 5.), 90.) * .5 + pn(vec2(p.x * 220., y * 12.), 220.) * .5; float kn = smoothstep(.09, .0, length(vec2(w - .5, fract(y + id) - .5) * vec2(.3, 1.))) ; s.c = mix(vec3(.23, .13, .065), vec3(.48, .32, .18), gr * .75 + id * .3) * (.8 + .3 * a); s.c = mix(s.c, vec3(.1, .05, .025), kn * .8); s.c *= .3 + .7 * g; s.h = .2 + g * .5 + gr * .16 + id * .06; s.r = .72 + .2 * gr;
#elif ID == 8
  vec2 q = p * 96.; float wv = sin(q.x * 6.2832) * sin(q.y * 6.2832) * .5 + .5, fo = fb(p + vec2(0, .2), 3.); s.c = vec3(.72) * (.75 + .3 * fo) * (.85 + .2 * wv); s.c = mix(s.c, s.c * vec3(.55, .46, .33), smoothstep(.5, .75, fb(p + .6, 5.)) * .7); s.h = .4 + .5 * fo + .06 * wv; s.r = .95;
#elif ID == 9
  vec3 c = cell(p, 40.), d = cell(p + .4, 18.); float st = smoothstep(.0, .3, c.y - c.x), s2 = smoothstep(.5, .1, d.x) * step(.7, d.z); s.c = mix(vec3(.06, .058, .055), mix(vec3(.13, .125, .12), vec3(.3, .29, .27), c.z), st) * (.8 + .4 * a); s.c = mix(s.c, vec3(.35, .33, .3), s2 * .5); s.h = .3 * st + .15 * c.z + s2 * .3 + .15 * a; s.r = .93;
#elif ID == 10
  float gr = pn(p * 140., 140.) * .6 + pn(p * vec2(60., 200.), 200.) * .4, mk = smoothstep(.32, .5, e * 1.35); vec3 mud = mix(vec3(.09, .06, .035), vec3(.2, .14, .085), b), gs = mix(vec3(.07, .085, .03), vec3(.22, .2, .08), gr); s.c = mix(mud, gs, mk); s.h = e * .8 + mk * gr * .3; s.r = mix(.7, .96, mk);
#elif ID == 11
  vec2 q = p * 8., c = floor(q), w = fract(q) - .5; float o = mod(c.x + c.y, 2.); vec2 r = o > .5 ? vec2(w.x + w.y, w.x - w.y) : vec2(w.x - w.y, w.x + w.y); float d = smoothstep(.13, .07, length(r * vec2(.32, 1.4))); float ru = smoothstep(.5, .85, e * 1.2 + .3 * b); s.c = mix(vec3(.3, .3, .29) * (.8 + .3 * a) + d * .1, vec3(.24, .1, .04), ru * (1. - d * .8)); s.h = .4 + d * .5 - ru * .05 + .03 * f; s.r = mix(.42 - d * .12, .9, ru); s.m = mix(.85, .15, ru);
#elif ID == 12
  vec2 q = p * 4., c = floor(q), w = fract(q); float id = h21(c), g = smoothstep(.0, .03, min(min(w.x, 1. - w.x), min(w.y, 1. - w.y))), ho = smoothstep(.62, .7, pn(p * 110., 110.)); float st = smoothstep(.5, .75, fb(p + .9, 4.)); vec3 k = vec3(.66, .64, .58) * (.9 + .12 * id); k = mix(k, vec3(.36, .25, .13), st * .75 * smoothstep(.35, .55, a)); float gone = step(.985, id); s.c = mix(vec3(.42, .42, .4), k * (1. - ho * .3), g); s.c = mix(s.c, vec3(.012), gone * g); s.h = mix(.75, .5 - ho * .12, g) - gone * g * .5; s.r = .93;
#elif ID == 13
  vec2 q = p * 4., w = fract(q) - .5; float d = max(abs(w.x), abs(w.y)), bu = smoothstep(.09, .06, length(w)); float pf = 1. - pow(d * 2., 5.); s.c = vec3(.62, .58, .47) * (.7 + .35 * a) * (.55 + .45 * pf); s.c = mix(s.c, vec3(.3, .22, .12), smoothstep(.55, .8, fb(p + .4, 5.)) * .8); s.c *= 1. - bu * .45; s.h = pf * .8 * (1. - bu * .7) + .1 * b; s.r = .7 + .2 * b;
#elif ID == 14
  float br = pn(p * vec2(3., 220.), 220.); s.c = vec3(.66, .67, .68) * (.88 + .16 * br) * (.9 + .15 * a); s.c = mix(s.c, vec3(.3, .16, .08), smoothstep(.66, .8, b) * .5); s.h = .5 + .06 * br - .05 * smoothstep(.66, .8, b); s.r = .24 + .2 * br * a + .4 * smoothstep(.66, .8, b); s.m = 1.;
#else
  s.c = vec3(.72) * (.9 + .14 * a); s.c *= 1. - .35 * smoothstep(.55, .8, b); s.h = .5 + .05 * b + .02 * f; s.r = .38 + .3 * b;
#endif
  return s; }
void main(){
#if PASS == 0
  S s = surf(u); gl_FragColor = vec4(clamp(s.c, 0., 1.), s.h);
#elif PASS == 1
  float e = 1. / 512.; float x = surf(u + vec2(e, 0)).h - surf(u - vec2(e, 0)).h, y = surf(u + vec2(0, e)).h - surf(u - vec2(0, e)).h; vec3 n = normalize(vec3(-x * BUMP, -y * BUMP, 1.)); gl_FragColor = vec4(n * .5 + .5, 1.);
#else
  S s = surf(u); float o = 0.; for (int i = 0; i < 10; i++){ float a = float(i) * 2.4, r = (1. + float(i)) * .0028; o += max(0., texture2D(tH, u + vec2(cos(a), sin(a)) * r).a - s.h); } gl_FragColor = vec4(clamp(1. - o * .42, .15, 1.), clamp(s.r, .05, 1.), s.m, 1.);
#endif
}`;
const TEX = G.tex = {};
const BUMPS = {concrete: 5, paint: 4, brick: 9, tile: 6, lino: 3, steel: 3, rust: 6, wood: 6, cloth: 5, gravel: 8, mud: 8, plate: 7, ceil: 4, pad: 9, chrome: 1.5, plastic: 2};
G.bake = (ren, name, n = 512) => {
  const mk = srgb => { const r = new T.WebGLRenderTarget(n, n, {depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: Math.min(8, ren.capabilities.getMaxAnisotropy()), colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace}); return r; };
  const out = [mk(1), mk(0), mk(0)]; for (let p = 0; p < 3; p++){ const m = pass(BAKE.replace('varying vec2 u;', 'varying vec2 u; uniform sampler2D tH;'), {tH: {value: p === 2 ? out[0].texture : null}}, {ID: SURF[name], PASS: p, BUMP: BUMPS[name].toFixed(1)}); run(ren, m, out[p]); m.dispose(); } ren.setRenderTarget(null);
  return TEX[name] = {map: out[0].texture, normalMap: out[1].texture, orm: out[2].texture};
};

/* ---------- materials: standard physical shading + the baked light volume, wet floors with a real mirror image, skin that lets light through ---------- */
const U = G.u = {tLA: {value: null}, tLB: {value: null}, tLD: {value: null}, uLo: {value: new T.Vector3()}, uLs: {value: new T.Vector3(1, 1, 1)}, uFlick: {value: 1}, uAmb: {value: 1}, uT: {value: 0}, uSky: {value: 1}, uWet: {value: .5}, uRain: {value: 0},
  tRefl: {value: null}, uRM: {value: new T.Matrix4()}, uRy: {value: -99}, uFlash: {value: new T.Vector3()}};
const PARS = `
precision highp sampler3D; uniform sampler3D tLA, tLB, tLD; uniform vec3 uLo, uLs, uFlash; uniform float uFlick, uAmb, uT, uSky, uWet, uRain, uRy; uniform sampler2D tRefl; uniform mat4 uRM; varying vec3 vWP;
${NOISE}
vec4 gLA; vec3 gLD; float gSky; vec3 gN0;
void lightAt(vec3 p){ vec3 c = (p - uLo) * uLs; gLA = texture(tLA, c); gLA.rgb += texture(tLB, c).rgb * uFlick; gLD = texture(tLD, c).xyz * 2. - 1.; gSky = gLA.a * uSky; gLA.rgb *= uAmb; }
`;
const WETF = `
float gPud = 0.; { float n = vn(vWP.xz * .55) * .55 + vn(vWP.xz * 1.7 + 9.) * .3 + vn(vWP.xz * 5.) * .15; gPud = smoothstep(.62 - uWet * .42, .7 - uWet * .36, n) * step(.9, gN0.y) * smoothstep(.25, .05, abs(vWP.y - uRy)); }
`;
G.inject = (m, o = {}) => {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + (o.skin ? ' attribute float thin; varying float vThin;' : '')).replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vWP = (modelMatrix * q).xyz; }` + (o.skin ? ' vThin = thin;' : ''));
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS + (o.skin ? 'varying float vThin; uniform float uHurt, uBurn, uDis;' : '') + (o.pars || ''));
    if (o.skin) f = f.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `
      reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
      /* skin: light bleeds round the edge of shadows, redder the further it travels, and shines through thin parts */
      float ndl = dot(geometryNormal, directLight.direction), wrap = clamp((ndl + .55) / 1.55, 0., 1.) - clamp(ndl, 0., 1.); float thru = pow(clamp(dot(geometryViewDir, -normalize(directLight.direction + geometryNormal * .35)), 0., 1.), 3.) * vThin;
      reflectedLight.directDiffuse += directLight.color * material.diffuseColor * (wrap * vec3(.34, .1, .07) + thru * vec3(1.5, .34, .2)) * .45;`));
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      gN0 = inverseTransformDirection(nonPerturbedNormal, viewMatrix);` + (o.wet ? WETF + `
      if (gPud > .001){ vec2 w = vWP.xz; vec2 g = vec2(sin(w.x * 7. + uT * 1.7) + sin(w.y * 5. - uT * 1.3 + w.x * 3.), cos(w.y * 6. + uT * 1.5) + sin(w.x * 4. + uT * 1.1)) * .008;
        for (int i = 0; i < 2; i++){ float k = float(i), sc = 1.1 + k * .7; vec2 c = floor(w * sc), q = fract(w * sc) - .5; float id = h21(c + k * 31.), t = fract(uT * (.35 + .3 * uRain) + id); q += (h22(c + floor(uT * (.35 + .3 * uRain) + id)) - .5) * .5; float d = length(q), r = t * .45; g += q / (d + .001) * sin((d - r) * 70.) * smoothstep(.07, .0, abs(d - r)) * (1. - t) * .12 * step(1. - .25 - uRain * .75, id); }
        vec3 wn = normalize(mix(inverseTransformDirection(normal, viewMatrix), vec3(g.x, 1., g.y), gPud)); normal = normalize((viewMatrix * vec4(wn, 0.)).xyz); }` : ''));
    if (o.wet) f = f.replace('#include <lights_physical_fragment>', 'roughnessFactor = mix(roughnessFactor, .05, gPud); metalnessFactor *= 1. - gPud; diffuseColor.rgb *= mix(1., .42, max(gPud, uWet * .3));\n#include <lights_physical_fragment>');
    if (!o.key) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n { float g = vn3(vWP * .45) * .6 + vn3(vWP * 1.3 + 5.) * .4; diffuseColor.rgb *= mix(vec3(.5, .46, .4), vec3(1.12), smoothstep(.22, .6, g)); diffuseColor.rgb *= 1. - .3 * smoothstep(.5, .0, vWP.y) * vn3(vWP * 3.) * step(gNg, .5); }').replace('#include <common>', '#include <common>\nconst float gNg = 0.;');
    if (o.skin) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .025, .02), uBurn);');
    f = f.replace('#include <lights_fragment_maps>', `
      #if defined( USE_ENVMAP )
      vec3 r0 = radiance; vec3 i0 = iblIrradiance;
      #endif
      #include <lights_fragment_maps>
      lightAt(vWP + gN0 * .32); vec3 wn2 = inverseTransformDirection(normal, viewMatrix); float dl = length(gLD); vec3 dd = gLD / max(dl, .001);
      irradiance += gLA.rgb * mix(1., .28 + 1.5 * pow(clamp(dot(wn2, dd) * .5 + .5, 0., 1.), 1.6), min(1., dl * 1.3));
      #if defined( USE_ENVMAP )
      iblIrradiance *= gSky; radiance *= gSky;
      #endif
      { vec3 rv = reflect(-normalize(cameraPosition - vWP), wn2); float sp = mix(48., 2., material.roughness); radiance += gLA.rgb * (pow(max(dot(rv, dd), 0.), sp) * (sp * .06 + .4) * dl + .12); }
    `);
    if (o.wet) f = f.replace('#include <opaque_fragment>', `
      #ifdef MIRROR
      if (gPud > .001){ vec4 rp = uRM * vec4(vWP, 1.); vec2 ru = rp.xy / rp.w + inverseTransformDirection(normal, viewMatrix).xz * .09; vec3 rc = texture2D(tRefl, ru).rgb; float fr = .06 + .94 * pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 5.); outgoingLight = mix(outgoingLight, rc, clamp(fr * 1.35, 0., .92) * gPud); }
      #endif
      #include <opaque_fragment>`);
    if (o.frag) f = o.frag(f);
    if (o.skin) f = f.replace('#include <opaque_fragment>', 'if (uDis > 0. && vn(vWP.xz * 40. + vWP.y * 31.) < uDis) discard; outgoingLight = mix(outgoingLight, vec3(1.6, .2, .1), uHurt * .5);\n#include <opaque_fragment>');
    s.fragmentShader = f; m.userData.sh = s;
  };
  m.customProgramCacheKey = () => (o.key || '') + (o.wet ? 'wet' : '') + (o.skin ? 'skin' : '') + (m.defines && m.defines.MIRROR ? 'M' : ''); return m;
};
const MATS = G.mats = {};
// g.mat('concrete') or g.mat('lino', {wet: 1})
G.mat = (name, o = {}) => { const k = name + (o.wet ? 'W' : '') + (o.k || ''); if (MATS[k]) return MATS[k]; const t = TEX[name], m = new T.MeshStandardMaterial(Object.assign({map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, aoMap: t.orm, aoMapIntensity: 1, roughness: 1, metalness: 1, vertexColors: true, envMapIntensity: 1}, o.p || {})); if (o.wet && Q.refl) m.defines.MIRROR = 1; m.normalScale.setScalar(o.bump || 1); return MATS[k] = G.inject(m, {wet: o.wet}); };
G.wets = () => Object.values(MATS).filter(m => /wet/.test(m.customProgramCacheKey()));
G.glow = (col, k = 1) => new T.MeshBasicMaterial({color: new T.Color(col).multiplyScalar(k)});

/* ---------- sky: single scattering through a real atmosphere + clouds marched through a slab, painted into a panorama a slice at a time ---------- */
const SKY = `precision highp float; varying vec2 u; uniform vec3 sun; uniform float time, cover, storm; ${NOISE}
float f3(vec3 p){ float s = 0., a = .5; for (int i = 0; i < OCT; i++){ s += a * vn3(p); p = p * 2.03 + 7.; a *= .5; } return s; }
vec2 sph(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.) return vec2(1e9, -1e9); h = sqrt(h); return vec2(-b - h, -b + h); }
const float RE = 6371e3, RA = 6451e3; const vec3 bR = vec3(5.8e-6, 13.5e-6, 33.1e-6); const float bM = 8e-6;
vec3 atmo(vec3 d){ vec3 o = vec3(0, RE + 300., 0); float t1 = sph(o, d, RA).y; vec2 g = sph(o, d, RE); if (g.x > 0.) t1 = min(t1, g.x); float ds = t1 / 14., t = ds * .5; vec3 sR = vec3(0), sM = vec3(0); float oR = 0., oM = 0.;
  for (int i = 0; i < 14; i++){ vec3 p = o + d * t; float h = length(p) - RE, hr = exp(-h / 8000.) * ds, hm = exp(-h / 1200.) * ds; oR += hr; oM += hm; float l1 = sph(p, sun, RA).y, ls = l1 / 6., lt = ls * .5, lR = 0., lM = 0.; for (int j = 0; j < 6; j++){ float q = max(0., length(p + sun * lt) - RE); lR += exp(-q / 8000.) * ls; lM += exp(-q / 1200.) * ls; lt += ls; } vec3 a = exp(-(bR * (oR + lR) + bM * 1.1 * (oM + lM) + vec3(.65e-6, 1.9e-6, .08e-6) * (oR + lR))); sR += a * hr; sM += a * hm; t += ds; }
  float m = dot(d, sun), pR = .0597 * (1. + m * m), g2 = .76 * .76, pM = .1194 * ((1. - g2) * (1. + m * m)) / ((2. + g2) * pow(1. + g2 - 1.52 * m, 1.5)); return 22. * (sR * bR * pR + sM * bM * pM); }
float dens(vec3 p){ float h = (p.y - 1400.) / 2600.; if (h < 0. || h > 1.) return 0.; vec3 q = p * .00042 + vec3(time * .012, 0., time * .005); float n = f3(q), sh = smoothstep(0., .18, h) * smoothstep(1., .45, h); return max(0., n * 1.55 - (1.12 - cover) - (1. - sh) * .55) * 1.5; }
void main(){ float az = (u.x - .5) * 6.28318, el = (u.y - .5) * 3.14159; vec3 d = vec3(cos(el) * sin(az), sin(el), -cos(el) * cos(az)); vec3 dh = normalize(vec3(d.x, max(d.y, .004), d.z)); vec3 c = atmo(dh);
  float st = pow(vn3(d * 260.), 40.) * 40. * smoothstep(.1, .5, d.y) * smoothstep(.12, -.02, sun.y); c += st;
  vec3 sc = atmo(normalize(sun + vec3(0, .03, 0))) * .16 + vec3(.02); float T1 = 1.; vec3 L = vec3(0);
  if (d.y > .015){ float t0 = 1400. / d.y, t2 = min(4000. / d.y, t0 + 14000.), ds = (t2 - t0) / float(STP), t = t0 + ds * h21(u * 917.); float m = dot(d, sun), ph = .35 + 1.6 * pow(max(0., m), 6.) + 3.5 * pow(max(0., m), 40.); vec3 amb = atmo(vec3(0, 1, 0)) * 1.6 + c * .35;
    for (int i = 0; i < STP; i++){ vec3 p = d * t; float q = dens(p); if (q > .001){ float li = 0.; for (int j = 1; j < 5; j++) li += dens(p + sun * float(j) * 190.); float be = exp(-li * 1.5), po = 1. - exp(-li * 2.5 - .4), k = 1. - exp(-q * ds * .0022); L += T1 * k * (sc * ph * be * po * 1.5 + amb * (.2 + .5 * (p.y - 1400.) / 2600.) * (1. - storm * .55)); T1 *= 1. - k; if (T1 < .02) break; } t += ds; }
    float hz = smoothstep(.015, .13, d.y); c = mix(c, c * T1 + L, hz); }
  if (d.y < 0.) c = mix(c, vec3(.018, .02, .022) + c * .1, smoothstep(0., -.06, d.y)); gl_FragColor = vec4(min(c, vec3(60.)), 1.); }`;
G.initSky = (ren, lite) => {
  const w = lite ? 384 : 1024, rt = new T.WebGLRenderTarget(w, w / 2, {type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter}); rt.texture.mapping = T.EquirectangularReflectionMapping;
  const su = {sun: {value: new T.Vector3(-.62, .075, -.78).normalize()}, time: {value: 0}, cover: {value: .62}, storm: {value: 0}}, m = pass(SKY, su, {OCT: lite ? 3 : 5, STP: lite ? 10 : 26}); G.sun = su.sun.value; G.skyU = su;
  run(ren, m, rt); const pm = new T.PMREMGenerator(ren); G.env = pm.fromEquirectangular(rt.texture).texture; pm.dispose(); ren.setRenderTarget(null);
  let col = 0; const N = lite ? 96 : 48; G.skyTick = t => { su.time.value = t; quad.material = m; ren.setRenderTarget(rt); rt.scissorTest = true; rt.scissor.set(Math.floor(col * w / N), 0, Math.ceil(w / N), w / 2); const ac = ren.autoClear; ren.autoClear = false; ren.render(qs, qc); ren.autoClear = ac; rt.scissorTest = false; col = (col + 1) % N; ren.setRenderTarget(null); };
  const du = {map: {value: rt.texture}, sun: {value: G.sun}, bolt: {value: 0}, bd: {value: new T.Vector3(0, .3, -1)}, k: {value: 1}}; G.domeU = du;
  const dome = new T.Mesh(new T.SphereGeometry(900, 48, 24), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, uniforms: du, vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform sampler2D map; uniform vec3 sun, bd; uniform float bolt, k; ${NOISE} void main(){ vec3 n = normalize(d); vec2 q = vec2(atan(n.x, -n.z) / 6.28318 + .5, asin(clamp(n.y, -1., 1.)) / 3.14159 + .5); vec3 c = textureLod(map, q, 0.).rgb * k; float m = dot(n, sun); c += vec3(9., 3.6, 1.2) * smoothstep(.9994, .9998, m) * min(1., dot(c, vec3(.4)));
      if (bolt > 0.){ float a = atan(n.x, -n.z) - atan(bd.x, -bd.z), y = n.y; float w = (vn(vec2(y * 26., bd.x * 50.)) - .5) * .09 + (vn(vec2(y * 90., bd.x * 9.)) - .5) * .03; c += (vec3(.55, .65, 1.) * 14. * smoothstep(.006, .0, abs(a - w)) * step(0., y) * smoothstep(.45, .3, y) + vec3(.25, .3, .5) * exp(-abs(a) * 2.) ) * bolt; } gl_FragColor = vec4(c, 1.); }`})); dome.frustumCulled = false; dome.renderOrder = -10; G.dome = dome; return rt.texture;
};

/* ---------- mirror image for wet floors ---------- */
const mcam = new T.PerspectiveCamera(), PL = new T.Plane(), CP = new T.Vector4(), QV = new T.Vector4(), MV = new T.Vector3(), MR = new T.Matrix4(), LV = new T.Vector3(), TV = new T.Vector3(), N0 = new T.Vector3(0, 1, 0); let rrt = null;
G.mirror = (ren, scene, cam, y, hide) => {
  if (!Q.refl || cam.position.y < y + .05) return; const w = Math.max(64, Math.floor(G.w * Q.refl)), h = Math.max(36, Math.floor(G.h * Q.refl)); if (!rrt || rrt.width !== w || rrt.height !== h){ if (rrt) rrt.dispose(); rrt = new T.WebGLRenderTarget(w, h, {type: T.HalfFloatType}); U.tRefl.value = rrt.texture; }
  MV.copy(cam.position); MV.y = 2 * y - MV.y; mcam.position.copy(MV); LV.set(0, 0, -1).applyQuaternion(cam.quaternion); LV.y = -LV.y; TV.copy(MV).add(LV); mcam.up.set(0, 1, 0).applyQuaternion(cam.quaternion); mcam.up.y = -mcam.up.y; mcam.up.negate().negate(); mcam.up.set(mcam.up.x, -mcam.up.y, mcam.up.z); mcam.up.y = Math.abs(mcam.up.y) < .001 ? .001 : mcam.up.y; mcam.lookAt(TV); mcam.far = cam.far; mcam.near = cam.near; mcam.projectionMatrix.copy(cam.projectionMatrix); mcam.updateMatrixWorld(); mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();
  U.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
  PL.setFromNormalAndCoplanarPoint(N0, TV.set(0, y + .01, 0)); PL.applyMatrix4(mcam.matrixWorldInverse); CP.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant); const P = mcam.projectionMatrix.elements; QV.set((Math.sign(CP.x) + P[8]) / P[0], (Math.sign(CP.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); CP.multiplyScalar(2 / CP.dot(QV)); P[2] = CP.x; P[6] = CP.y; P[10] = CP.z + 1; P[14] = CP.w; mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert();
  const au = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false; const sw = U.uWet.value, ry = U.uRy.value; U.uRy.value = -99; const tr = U.tRefl.value; U.tRefl.value = null; for (const o of hide) o.visible = false; ren.setRenderTarget(rrt); ren.clear(); ren.render(scene, mcam); for (const o of hide) o.visible = true; U.uWet.value = sw; U.uRy.value = ry; U.tRefl.value = tr; ren.shadowMap.autoUpdate = au; ren.setRenderTarget(null);
};

/* ---------- post chain ---------- */
const UNP = `float unpackD(vec4 v){ return dot(v, vec4(255. / 256. / (256. * 256. * 256.), 255. / 256. / (256. * 256.), 255. / 256. / 256., 255. / 256.)); }`;
G.initPost = ren => {
  const hf = T.HalfFloatType, rt = (o = {}) => new T.WebGLRenderTarget(4, 4, Object.assign({type: hf, depthBuffer: false}, o)); const R = G.rt = {main: rt({depthBuffer: true}), comp: rt({depthBuffer: true}), ao: rt({type: T.UnsignedByteType}), vol: rt(), vol2: rt(), ldr: rt({type: T.UnsignedByteType}), b: [0, 1, 2, 3, 4].map(() => rt()), c: [0, 1, 2, 3].map(() => rt())};
  R.main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); const v = x => ({value: x}); const inv = v(new T.Matrix4()), prev = v(new T.Matrix4()), cp = v(new T.Vector3()), px = v(new T.Vector2());
  const POS = `uniform mat4 inv; vec3 wpos(vec2 q, float z){ vec4 p = inv * vec4(vec3(q, z) * 2. - 1., 1.); return p.xyz / p.w; }`;
  const ao = pass(`varying vec2 u; uniform sampler2D tD; uniform vec2 px; uniform vec3 cam; ${POS} ${NOISE}
    void main(){ float z = texture2D(tD, u).x; if (z >= .99999){ gl_FragColor = vec4(1); return; } vec3 p = wpos(u, z), n = normalize(cross(dFdx(p), dFdy(p))); if (dot(n, cam - p) < 0.) n = -n; float d = length(cam - p), r = .55, a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283, o = 0.;
      for (int i = 0; i < 10; i++){ float k = (float(i) + .5) / 10., a = a0 + float(i) * 2.399; vec2 q = u + vec2(cos(a), sin(a)) * r * sqrt(k) / d * vec2(px.x / px.y, 1.) * .62; vec3 s = wpos(q, texture2D(tD, q).x) - p; float l = length(s); o += max(0., dot(s, n) / (l + .001) - .12) * smoothstep(r * 2., r * .4, l); } gl_FragColor = vec4(vec3(clamp(1. - o / 10. * 2.6, 0., 1.)), 1.); }`, {tD: v(R.main.depthTexture), px, cam: cp, inv});
  const VU = G.volU = {tD: v(R.main.depthTexture), cam: cp, inv, px, fog: v(.04), fogC: v(new T.Color(1, 1, 1)), hL: v(0), gy: v(0), tS: v(null), sM: v(new T.Matrix4()), sP: v(new T.Vector3()), sD: v(new T.Vector3()), sC: v(new T.Color(0, 0, 0)), sK: v(new T.Vector2(.9, .95)), tL: v(null), lM: v(new T.Matrix4()), lP: v(new T.Vector3()), lC: v(new T.Color(0, 0, 0)), lK: v(new T.Vector2(.5, .7)), tO: v(null), oM: v(new T.Matrix4()), oC: v(new T.Color(0, 0, 0)), oD: v(new T.Vector3(0, 1, 0)), uT: U.uT, tLA: U.tLA, tLB: U.tLB, uLo: U.uLo, uLs: U.uLs, uFlick: U.uFlick, uAmb: U.uAmb, haze: v(new T.Color(.1, .1, .1)), hz: v(.0)};
  const volS = n => pass(`precision highp sampler3D; varying vec2 u; uniform sampler2D tD, tS, tL, tO; uniform sampler3D tLA, tLB; uniform vec3 cam, uLo, uLs, sP, sD, lP, oD, sC, lC, oC, fogC, haze; uniform vec2 px, sK, lK; uniform mat4 sM, lM, oM; uniform float fog, uT, uFlick, uAmb, gy, hz; ${POS} ${UNP} ${NOISE}
    float sh(sampler2D t, mat4 m, vec3 p){ vec4 q = m * vec4(p, 1.); vec3 c = q.xyz / q.w; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. || q.w < 0.) return 1.; return step(c.z - .003, unpackD(texture2D(t, c.xy))); }
    void main(){ float z = texture2D(tD, u).x; vec3 e = wpos(u, z), d = e - cam; float L = length(d); d /= L; float M = min(L, 24.), ds = M / float(${n}), t = ds * fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(uT * 7.) * 0., vec2(.06711056, .00583715)))); vec3 S = vec3(0); float Tr = 1.;
      for (int i = 0; i < ${n}; i++){ vec3 p = cam + d * t; vec3 c = (p - uLo) * uLs; float nz = vn3(p * .9 + vec3(uT * .12, -uT * .05, uT * .08)), de = fog * (.35 + 1.3 * nz) * (1. + 1.6 * exp(-max(0., p.y - gy) * 1.4)); vec3 l = (texture(tLA, c).rgb + texture(tLB, c).rgb * uFlick) * uAmb * .11;
        #ifdef SPOTS
        if (sC.r + sC.g > 0.){ vec3 q = p - sP; float r = length(q), k = smoothstep(sK.x, sK.y, dot(q / r, sD)); if (k > 0.) l += sC * k / (1. + r * r * .1) * sh(tS, sM, p) * .5; }
        #ifdef LAMP
        if (lC.r + lC.g > 0.){ vec3 q = p - lP; float r = length(q), k = smoothstep(lK.x, lK.y, -q.y / r); if (k > 0.) l += lC * k / (.6 + r * r) * sh(tL, lM, p); }
        #endif
        if (oC.r + oC.g > 0.) l += oC * (.1 + .55 * pow(max(0., dot(d, oD)), 5.)) * sh(tO, oM, p);
        #endif
        float a = exp(-de * ds); S += Tr * (1. - a) * l * fogC; Tr *= a; t += ds; }
      float far = 1. - exp(-max(0., L - 14.) * hz); if (z >= .99999) far = 0.; S = mix(S, haze, far * Tr); Tr *= 1. - far; gl_FragColor = vec4(S, Tr); }`, VU, {}, {extensions: {derivatives: true}});
  const blur = pass(`varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec4 s = vec4(0); for (int i = -2; i <= 2; i++) s += texture2D(t, u + d * float(i)) * (i == 0 ? .32 : (i == 1 || i == -1) ? .22 : .12); gl_FragColor = s; }`, {t: v(null), d: v(new T.Vector2())});
  const comp = pass(`varying vec2 u; uniform sampler2D tC, tD, tA, tV; uniform mat4 prev; uniform vec2 px; uniform float mb, useA, useV, ink; ${POS} ${NOISE}
    void main(){ float z = texture2D(tD, u).x; vec3 c = texture2D(tC, u).rgb; if (mb > 0.){ vec3 w = wpos(u, z); vec4 q = prev * vec4(w, 1.); vec2 ve = (u - (q.xy / q.w * .5 + .5)) * mb; float l = length(ve); ve *= min(1., .045 / max(l, .0001)); if (l > .0008 && q.w > 0.){ float j = h21(gl_FragCoord.xy) - .5; for (int i = 1; i < 8; i++) c += texture2D(tC, u - ve * ((float(i) + j) / 8. - .5)).rgb; c /= 8.; } }
      if (ink > 0. && z < .99999){ float n = 1. / (1. - z), s = 0.; vec2 e = px * (1.1); s = 1. / (1. - texture2D(tD, u + vec2(e.x, 0)).x) + 1. / (1. - texture2D(tD, u - vec2(e.x, 0)).x) + 1. / (1. - texture2D(tD, u + vec2(0, e.y)).x) + 1. / (1. - texture2D(tD, u - vec2(0, e.y)).x) - 4. * n; c *= 1. - ink * smoothstep(.035, .14, s / n) * smoothstep(420., 90., n); }
      if (useA > 0.){ float a = 0.; vec2 e = px * 1.5; a += texture2D(tA, u + vec2(e.x, e.y)).r + texture2D(tA, u + vec2(-e.x, e.y)).r + texture2D(tA, u + vec2(e.x, -e.y)).r + texture2D(tA, u - e).r; a *= .25; if (z < .99999) c *= mix(vec3(a), vec3(1), a * .25); } if (useV > 0.){ vec4 f = texture2D(tV, u); c = c * f.a + f.rgb; } gl_FragColor = vec4(max(c, 0.), 1.); }`, {tC: v(R.main.texture), tD: v(R.main.depthTexture), tA: v(R.ao.texture), tV: v(R.vol.texture), prev, inv, px, mb: v(1), useA: v(1), useV: v(1), ink: v(.6)});
  const down = pass(`varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float th; void main(){ vec3 c = texture2D(t, u).rgb * 4.; c += texture2D(t, u + d).rgb + texture2D(t, u - d).rgb + texture2D(t, u + vec2(d.x, -d.y)).rgb + texture2D(t, u + vec2(-d.x, d.y)).rgb; c /= 8.; if (th > 0.){ float l = max(c.r, max(c.g, c.b)); c *= max(0., l - th) / max(l, .001); c = min(c, vec3(18.)); } gl_FragColor = vec4(c, 1.); }`, {t: v(null), d: v(new T.Vector2()), th: v(0)});
  const up = pass(`varying vec2 u; uniform sampler2D t, b; uniform vec2 d; void main(){ vec3 c = vec3(0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) c += texture2D(t, u + d * vec2(x, y)).rgb; gl_FragColor = vec4(c / 9. * .85 + texture2D(b, u).rgb, 1.); }`, {t: v(null), b: v(null), d: v(new T.Vector2())});
  const FU = G.grade = {t: v(R.comp.texture), b: v(R.c[0].texture), px, time: U.uT, exp: v(1.9), glow: v(.1), lift: v(new T.Vector3()), gain: v(new T.Vector3(1, 1, 1)), sat: v(1), con: v(1), hurt: v(0), low: v(0), rage: v(0), dead: v(0), flash: v(0), old: v(0), grain: v(.05)};
  const fin = pass(`varying vec2 u; uniform sampler2D t, b; uniform vec2 px; uniform vec3 lift, gain; uniform float time, exp, glow, sat, con, hurt, low, rage, dead, flash, old, grain; ${NOISE}
    vec3 aces(vec3 x){ x = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * x; x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081); return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * x, 0., 1.); }
    void main(){ vec2 q = u - .5; float e = dot(q, q), ca = .0016 + hurt * .012 + rage * .003; vec2 o = q * e * ca * 18.; vec3 c = vec3(texture2D(t, u + o).r, texture2D(t, u).g, texture2D(t, u - o).b) + texture2D(b, u).rgb * glow; c = aces(c * exp * (1. + flash));
      c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, sat * (1. - dead * .8) * (1. - low * .55)); c = (c - .5) * con + .5; c = c * gain + lift * (1. - c); c = mix(c, vec3(l * 1.15, l * .12, l * .06) + c * vec3(.35, .1, .1), rage * .45);
      float pulse = .5 + .5 * sin(time * 7.); c *= 1. - smoothstep(.16, .8, e * (1.15 + low * (.6 + pulse * .35))) * .85; c = mix(c, c * vec3(1.1, .12, .08) + vec3(.16, 0, 0), smoothstep(.08, .5, e) * clamp(hurt + low * .45 * pulse, 0., 1.)); float g = h21(gl_FragCoord.xy + floor(fract(time) * 60.) * 17.3) - .5; c += g * (grain + old * .1) * (1. - l * .6); if (old > 0.){ float sc = step(.997, h11(floor(u.x * 420.) + floor(time * 14.) * 7.)) * .3; c = mix(c, vec3(dot(c, vec3(.33))) * vec3(1.08, 1., .85) + sc, old); } gl_FragColor = vec4(c, dot(c, vec3(.299, .587, .114))); }`, FU);
  const fxaa = pass(`varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec4 m = texture2D(t, u); float a = texture2D(t, u + px * vec2(-1, -1)).a, b = texture2D(t, u + px * vec2(1, -1)).a, c = texture2D(t, u + px * vec2(-1, 1)).a, d = texture2D(t, u + px).a; float lo = min(m.a, min(min(a, b), min(c, d))), hi = max(m.a, max(max(a, b), max(c, d))); if (hi - lo < max(.03, hi * .11)){ gl_FragColor = vec4(m.rgb, 1.); return; }
      vec2 r = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); float k = 1. / (min(abs(r.x), abs(r.y)) + max((a + b + c + d) * .03125, .0078)); r = clamp(r * k, -8., 8.) * px; vec3 A = .5 * (texture2D(t, u - r / 6.).rgb + texture2D(t, u + r / 6.).rgb), B = A * .5 + .25 * (texture2D(t, u - r * .5).rgb + texture2D(t, u + r * .5).rgb); float l = dot(B, vec3(.299, .587, .114)); gl_FragColor = vec4(l < lo || l > hi ? A : B, 1.); }`, {t: v(R.ldr.texture), px});
  let vols = {}, W = 0, H = 0; const VP = new T.Matrix4(), PV = new T.Matrix4(); let first = 1;
  G.size = (w, h) => { G.sw = w; G.sh = h; W = G.w = Math.max(16, Math.floor(w * Q.res)); H = G.h = Math.max(16, Math.floor(h * Q.res)); R.main.setSize(W, H); R.comp.setSize(W, H); R.ldr.setSize(W, H); const a = W >> 1, b = H >> 1; R.ao.setSize(a, b); R.vol.setSize(a, b); R.vol2.setSize(a, b); R.b.forEach((r, i) => r.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); R.c.forEach((r, i) => r.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1)))); px.value.set(1 / W, 1 / H); first = 1; };
  G.cut = () => { first = 1; };
  G.frame = (scene, cam, gun, gcam, dt) => {
    ren.setRenderTarget(R.main); ren.clear(); ren.render(scene, cam); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); inv.value.copy(VP).invert(); if (first){ PV.copy(VP); first = 0; } prev.value.copy(PV); cp.value.copy(cam.position);
    if (Q.ao) run(ren, ao, R.ao); if (Q.vol){ const sp = G.shadows(VU), k = Q.vol + (sp ? 's' : '') + (Q.lamp ? 'l' : ''); const m = vols[k] || (vols[k] = (() => { const m = volS(Q.vol); if (sp) m.defines.SPOTS = 1; if (Q.lamp) m.defines.LAMP = 1; return m; })()); run(ren, m, R.vol); blur.uniforms.t.value = R.vol.texture; blur.uniforms.d.value.set(2.2 / W, 0); run(ren, blur, R.vol2); blur.uniforms.t.value = R.vol2.texture; blur.uniforms.d.value.set(0, 2.2 / H); run(ren, blur, R.vol); }
    const cu = comp.uniforms; cu.mb.value = Q.blur ? Math.min(1.2, .011 / Math.max(.004, dt)) * (G.mb === undefined ? 1 : G.mb) : 0; cu.useA.value = Q.ao; cu.useV.value = Q.vol ? 1 : 0; run(ren, comp, R.comp); PV.copy(VP);
    if (gun){ const ac = ren.autoClear, au = ren.shadowMap.autoUpdate; ren.autoClear = false; ren.shadowMap.autoUpdate = false; ren.setRenderTarget(R.comp); ren.clear(false, true, false); ren.render(gun, gcam); ren.autoClear = ac; ren.shadowMap.autoUpdate = au; }
    let src = R.comp; for (let i = 0; i < 5; i++){ down.uniforms.t.value = src.texture; down.uniforms.d.value.set(1 / src.width, 1 / src.height); down.uniforms.th.value = i ? 0 : .8; run(ren, down, R.b[i]); src = R.b[i]; } for (let i = 3; i >= 0; i--){ up.uniforms.t.value = i === 3 ? R.b[4].texture : R.c[i + 1].texture; up.uniforms.b.value = R.b[i].texture; up.uniforms.d.value.set(1 / R.b[i].width, 1 / R.b[i].height); run(ren, up, R.c[i]); }
    run(ren, fin, R.ldr); run(ren, fxaa, null);
  };
};
G.setTier = (n, extra = 1) => { Object.assign(Q, G.TIERS[n]); Q.tier = n; Q.res *= extra; for (const m of G.wets()){ if (Q.refl) m.defines.MIRROR = 1; else delete m.defines.MIRROR; m.needsUpdate = true; } };
G.NOISE = NOISE;
})();
