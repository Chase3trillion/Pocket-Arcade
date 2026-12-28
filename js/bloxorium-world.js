/* ================= Bloxorium: the Shattered Isles (world map) =================
   Two parts: MAPW = the ground you can roll on (plain data, also used by the flat fallback map in bloxorium.js),
   and make3D() = the picture, drawn with three.js. No picture files are needed except img/gold.webp for the beaten wells
   (a painted gold is used when the page is opened as a file).
   Story: the Great Well tore the world into twelve islands and left 144 small wells behind. Every well you fill turns to gold and gives back its light. */
const BXWORLD = (() => {
const K = (x, y) => x + ',' + y;
const rnd2 = (x, y, i = 0) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/* the islands: centre, height, size, where the twelve wells are (from the centre), colours of ground, path and rock */
const ISL = [
  {x: 0, y: 0, h: 0, rad: 9.6, pads: [[-6, 0], [-6, 3], [-3, 5], [0, 6], [3, 5], [6, 3], [6, 0], [3, -1], [3, 2], [0, 2], [-3, 2], [-3, -1]], ground: ['#93d06c', '#82c45f', '#a6da7a'], path: '#f1e7d0', rock: '#a78a6b'},
  {x: 20, y: -22, h: 1.6, rad: 8.8, pads: [[-6, 0], [-3, 1], [0, 0], [3, 1], [6, 0], [5, 3], [2, 3], [-1, 3], [-4, 3], [-3, 6], [0, 6], [3, 6]], ground: ['#e5bb7a', '#dcad67', '#efcb90'], path: '#f7e6c4', rock: '#bb7b4c'},
  {x: -20, y: -22, h: 0.8, rad: 8.8, pads: [[-3, 6], [0, 6], [3, 6], [5, 3], [2, 3], [-1, 3], [-4, 3], [-6, 0], [-3, 0], [0, 0], [3, 0], [6, 0]], ground: ['#b8abd8', '#a79acc', '#c7bce4'], path: '#f0eafc', rock: '#7d70a6'},
  {x: 20, y: -46, h: 2.8, rad: 8.8, pads: [[-3, 0], [-6, 0], [-6, 3], [-3, 3], [-5, 5], [-2, 6], [2, 6], [5, 5], [3, 3], [6, 3], [6, 0], [3, 0]], ground: ['#6ccbb8', '#5abba9', '#83d8c6'], path: '#e9f7f2', rock: '#4f8791'},
  {x: -20, y: -46, h: 2, rad: 8.8, pads: [[-2, -1], [-5, 0], [-6, 3], [-4, 5], [-2, 6], [2, 6], [4, 5], [6, 3], [5, 0], [2, -1], [2, 2], [-2, 2]], ground: ['#6a53a8', '#7760b8', '#5c4797'], path: '#d8c9f7', rock: '#4a3780'},
  {x: 20, y: -70, h: 4, rad: 8.8, pads: [[-6, 0], [-4, 2], [-6, 4], [-3, 5], [-1, 3], [-2, 0], [1, 0], [2, 3], [0, 6], [3, 6], [5, 4], [6, 1]], ground: ['#8dab62', '#9cba6c', '#7c9c55'], path: '#e6cf9c', rock: '#8a6d4a'},
  {x: -20, y: -70, h: 3.2, rad: 8.8, pads: [[-2, -2], [-6, -1], [-4, 1], [-6, 3], [-4, 5], [-2, 6], [2, 6], [4, 5], [6, 3], [4, 1], [6, -1], [2, -2]], ground: ['#ea9fcc', '#e08fc0', '#f2b2d9'], path: '#fdeaf5', rock: '#a65a8c'},
  {x: 20, y: -94, h: 5.2, rad: 8.8, pads: [[-3, -1], [-6, 0], [-6, 3], [-3, 2], [-4, 5], [-1, 5], [1, 5], [4, 5], [3, 2], [6, 3], [6, 0], [3, -1]], ground: ['#d06a56', '#c25d4b', '#dd7a65'], path: '#f6d5c2', rock: '#8a3f36'},
  {x: -20, y: -97, h: 4.4, rad: 8.8, pads: [[-6, -1], [-3, 0], [0, -1], [3, 0], [6, -1], [5, 3], [2, 3], [-1, 3], [-4, 3], [-3, 6], [0, 6], [3, 6]], ground: ['#4c5380', '#586091', '#434a74'], path: '#b6bcdf', rock: '#363c62'},
  {x: 20, y: -118, h: 6.4, rad: 8.8, pads: [[-5, -1], [-6, 2], [-4, 5], [-1, 6], [2, 6], [5, 4], [6, 1], [4, -2], [1, -1], [-2, -1], [-2, 2], [1, 3]], ground: ['#3d4a4f', '#47565b', '#354146'], path: '#d5e6cf', rock: '#2b3438'},
  {x: -20, y: -118, h: 5.6, rad: 8.8, pads: [[-6, 0], [-3, -1], [0, 0], [3, -1], [6, 0], [5, 3], [2, 2], [-1, 3], [-4, 2], [-5, 4], [-2, 6], [1, 5]], ground: ['#b98a3a', '#c79a48', '#a87b30'], path: '#8d6842', rock: '#6f4c33'},
  {x: 0, y: -148, h: 7.6, rad: 10.8, pads: [[-3, 6], [-6, 4], [-7, 1], [-5, -2], [-2, 1], [-2, 4], [2, 4], [3, 6], [6, 4], [7, 1], [4, -1], [0, -2]], ground: ['#eff5fc', '#e2ebf7', '#ffffff'], path: '#c6d5ec', rock: '#8495b3'}
];
/* the roads (owner's own drawing, Dec 2026): one long straight main road from the first island to the last, and roads crossing it,
   each with an island at both ends: 2 and 3, 4 and 5, 6 and 7, 8 and 9, 10 and 11 */
const PER = 12, LASTI = ISL.length - 1;                               // wells on an island; the last island
const CROSS = [{y: -24, h: 1.2}, {y: -48, h: 2.4}, {y: -72, h: 3.6}, {y: -96, h: 4.8}, {y: -120, h: 6}].map(c => ({x: 0, ...c}));
const ROADS = [];                                                     // [from x, y, height, to x, y, height]
{ let p = {x: 0, y: -1, h: ISL[0].h}; for (const c of CROSS){ ROADS.push([p, c]); p = c; } ROADS.push([p, {x: 0, y: ISL[LASTI].y + 6, h: ISL[LASTI].h}]);
  CROSS.forEach((c, i) => [1, 2].forEach(k => { const I = ISL[i * 2 + k]; ROADS.push([c, {x: I.x - Math.sign(I.x) * 4, y: c.y, h: I.h}]); })); }
const LAND = [-3, -7, 3, -4], LANDX = r => r ? 0 : -4;                // the landmark stands here, behind the wells (on island 1 beside the road)

const MAPW = (() => {
  const c = new Map(), pads = new Map(), reg = new Map(), edge = (r, x, y) => { const I = ISL[r], dx = x - I.x, dy = y - I.y, a = Math.atan2(dy, dx); return I.rad * (1 + .07 * Math.sin(a * 3 + r * 1.7) + .05 * Math.sin(a * 5 + r * 2.9)) - Math.hypot(dx, dy); };
  ISL.forEach((I, r) => {
    for (let y = I.y - 13; y <= I.y + 13; y++) for (let x = I.x - 13; x <= I.x + 13; x++){ const e = edge(r, x, y); if (e > 0){ c.set(K(x, y), {x, y, h: I.h, r, e, kind: 'ground'}); reg.set(K(x, y), r); } }
    I.pads.forEach((p, j) => pads.set(K(I.x + p[0], I.y + p[1]), r * PER + j));
    for (let i = 1; i < PER; i++){                                      // a paved trail from well to well
      let [x, y] = I.pads[i - 1]; const [tx, ty] = I.pads[i]; if (i === 6 && (r === 3 || r === 6)) continue;
      while (x !== tx || y !== ty){ if (Math.abs(tx - x) > Math.abs(ty - y)) x += Math.sign(tx - x); else y += Math.sign(ty - y); const q = c.get(K(I.x + x, I.y + y)); if (q) q.kind = 'path'; }
    }
    I.pads.forEach(p => c.get(K(I.x + p[0], I.y + p[1])).kind = 'pad');
    for (let x = LAND[0] + LANDX(r); x <= LAND[2] + LANDX(r); x++) for (let y = LAND[1] - (r === LASTI ? 2 : 0); y <= LAND[3] - (r === LASTI ? 1 : 0); y++){ const q = c.get(K(I.x + x, I.y + y)); if (q) q.block = 'land'; }
  });
  for (let dy = -3; dy <= 9; dy++) if (dy !== 1 && dy !== 4){ const k = K(ISL[3].x, ISL[3].y + dy), q = c.get(k); if (q){ q.kind = 'water'; q.block = 'water'; } }     // Tidegate's canal
  for (let dy = -9; dy <= 9; dy++) if (dy !== 0 && dy !== 3){ const k = K(ISL[6].x, ISL[6].y + dy); c.delete(k); reg.delete(k); } for (const dy of [0, 3]) for (let dx = -2; dx <= 2; dx++){ const q = c.get(K(ISL[6].x + dx, ISL[6].y + dy)); if (q && q.kind === 'ground') q.kind = 'path'; }                                       // the crack through The Split
  for (const [a, b] of ROADS){
    const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y), lane = []; for (let x = a.x, y = a.y; ; x += sx, y += sy){ lane.push([x, y]); if (x === b.x && y === b.y) break; }
    const n = lane.filter(p => !reg.has(K(p[0], p[1]))).length; let s = 0;
    for (const [x, y] of lane){
      const own = c.get(K(x, y)); if (reg.has(K(x, y))){ if (own && own.kind === 'ground' && !own.block) own.kind = 'path'; continue; }
      s++; const h = a.h + (b.h - a.h) * Math.max(0, Math.min(1, (s - 3) / Math.max(1, n - 5)));
      for (let o = -1; o <= 1; o++){ const px = x + (sy ? o : 0), py = y + (sx ? o : 0), k = K(px, py); if (reg.has(k) || c.has(k)) continue; c.set(k, {x: px, y: py, h, r: -1, kind: 'bridge', side: o, ax: sx ? 0 : 1, s}); }
    }
  }
  for (const C of CROSS) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.hypot(dx, dy) < 3.7){ const x = C.x + dx, y = C.y + dy; c.set(K(x, y), {x, y, h: C.h, r: -1, kind: 'stop', block: dx === 2 && dy === 2 ? 'sign' : undefined}); }   // a round square where the roads cross, with a signpost
  /* scenery stands near the rim and keeps clear of trails and wells */
  for (const q of c.values()) if (q.r >= 0 && q.kind === 'ground' && !q.block){
    let ok = true; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const w = c.get(K(q.x + dx, q.y + dy)); if (w && (w.kind === 'pad' || w.kind === 'bridge' || ((w.kind === 'path') && Math.abs(dx) + Math.abs(dy) < 2))) ok = false; }
    const dy = q.y - ISL[q.r].y, dx = Math.abs(q.x - ISL[q.r].x);                       // the near side stays low and open, so nothing hides the wells
    if (ok && !(dy > 3 && dx < 5) && rnd2(q.x, q.y, 11) < (q.e < 2.6 ? .5 : .1) * (dy > 1 ? .55 : 1)) q.block = 'prop';
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of c.values()){ x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  const free = (x, y) => { const q = c.get(K(x, y)); return !!q && !q.block; };
  const rows = []; for (let y = y0; y <= y1; y++){ let s = ''; for (let x = x0; x <= x1; x++) s += free(x, y) ? '.' : ' '; rows.push(s); }
  /* the way from one square to another in at most max rolls, going round the wells in between */
  const path = (ax, ay, bx, by, max) => {
    const from = new Map([[K(ax, ay), null]]); let q = [[ax, ay]];
    for (let n = 0; n < max && q.length; n++){ const nx = [];
      for (const [x, y] of q) for (const [d, dx, dy] of [['R', 1, 0], ['L', -1, 0], ['D', 0, 1], ['U', 0, -1]]){
        const u = x + dx, v = y + dy, k = K(u, v); if (from.has(k) || !free(u, v) || (pads.has(k) && !(u === bx && v === by))) continue; from.set(k, [x, y, d]);
        if (u === bx && v === by){ const out = []; let p = from.get(k); while (p){ out.unshift(p[2]); p = from.get(K(p[0], p[1])); } return out; }
        nx.push([u, v]); }
      q = nx; }
    return null;
  };
  return {cells: c, pads, reg, free, path, h: (x, y) => { const q = c.get(K(x, y)); return q ? q.h : 0; }, start: [0, 4], def: {rows: rows.map(r => r)}, x0, y0, labels: ISL.map((I, r) => ({r, x: I.x + .5, y: I.y - 7}))};
})();
/* the flat fallback needs map squares under their real coordinates, which can be negative: hand it a ready tile map */
MAPW.tiles = () => new Map([...MAPW.cells.values()].filter(q => !q.block).map(q => [K(q.x, q.y), '.']));

/* ===================================================== the picture ===================================================== */
function make3D(canvas, api){
  const T = window.THREE; if (!T) throw new Error('three.js missing');
  const ren = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  let ratio = Math.min(1.75, window.devicePixelRatio || 1); ren.setPixelRatio(ratio);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1.6, .3, 900), HAZE = new T.Color('#cfe3f7'); scene.fog = new T.Fog(HAZE, 34, 150);
  const V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h), time = {value: 0}, heal = {value: api.healed && api.healed() ? 1 : 0}, sunDir = {value: V(0, .1, -1).normalize()}, U = {uT: time, uH: heal, uW: sunDir};     // heal: 0 = the Great Well still turns, 1 = the ending has been seen and a new sun stands in its place
  const NOISE = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}`;

  /* ---------- light ---------- */
  scene.add(new T.HemisphereLight('#d9ecff', '#8a7360', 1.25));
  const sun = new T.DirectionalLight('#fff0d2', 2.5), SUN = V(-9, 17, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);

  /* ---------- sky, sea of cloud, and the Great Well ---------- */
  /* the light of the new sun, the same on the sky and on the far clouds, so no line shows where they meet */
  const DAWN = 'vec3 dawn(vec3 c,vec3 n){float k=max(0.,dot(n,uW));c+=vec3(1.,.74,.36)*uH*(pow(k,7.)*.26+pow(k,40.)*.34);return mix(c,vec3(1.,.80,.56),uH*.5*pow(k,5.));}';
  const sky = new T.Mesh(new T.SphereGeometry(700, 32, 20), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float uT,uH;uniform vec3 uW;${NOISE}${DAWN} void main(){vec3 n=normalize(d);float h=n.y;
      vec3 c=mix(vec3(.80,.90,.99),vec3(.26,.58,.93),smoothstep(.0,.32,h));c=mix(c,vec3(.09,.24,.66),smoothstep(.25,.85,h));
      float w=max(0.,dot(n,normalize(vec3(0.,.17,-1.))));c=mix(c,vec3(.99,.72,.52),pow(w,9.)*.75*smoothstep(.0,.16,h)*(1.-uH));c=mix(c,vec3(.23,.13,.42),pow(w,26.)*.85*smoothstep(.0,.15,h)*(1.-uH));c=dawn(c,n);
      float cl=fbm(vec2(atan(n.x,-n.z)*3.+uT*.004,h*13.));c=mix(c,vec3(1.),smoothstep(.55,.85,cl)*.55*smoothstep(.0,.06,h)*(1.-smoothstep(.2,.4,h))*(1.-pow(w,20.)));
      float st=step(.9975,hs(floor(n.xy*260.)));c+=st*pow(w,8.)*.8*(1.-uH);
      gl_FragColor=vec4(c,1.);}`})); sky.renderOrder = -10; scene.add(sky);
  const sea = new T.Mesh(new T.PlaneGeometry(1300, 1300), new T.ShaderMaterial({fog: false, uniforms: U, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float uT,uH;uniform vec3 uW;${NOISE}${DAWN} void main(){vec2 p=w.xz*.035;vec2 q=vec2(fbm(p+uT*.012),fbm(p*1.1+7.-uT*.009));float f=fbm(p*1.5+q*1.9);float g=fbm(p*1.5+q*1.9+vec2(.09,-.07));
      vec3 c=mix(vec3(.42,.66,.93),vec3(1.,.99,.97),smoothstep(.28,.62,f));c+=(f-g)*vec3(1.5,1.25,.95);c=mix(c,vec3(.98,.86,.80),smoothstep(.55,.9,g)*.35);
      float d=length(w.xz-cameraPosition.xz);c=mix(c,dawn(vec3(.80,.90,.99),normalize(w-cameraPosition)),smoothstep(60.,330.,d));gl_FragColor=vec4(c,1.);}`})); sea.rotation.x = -Math.PI / 2; sea.position.y = -13; scene.add(sea);
  const WELL = V(2.5, 30, -275);
  const well = new T.Mesh(new T.PlaneGeometry(150, 150), new T.ShaderMaterial({transparent: true, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float uT,uH;${NOISE}
      vec3 fire(float t){return mix(mix(vec3(.45,.05,.0),vec3(1.,.42,.06),smoothstep(0.,.5,t)),vec3(1.,.93,.72),smoothstep(.5,1.,t));}
      void main(){vec2 u0=u;float hs1=clamp(uH/.8,0.,1.);float sz=max(.03,1.-hs1*hs1*(3.-2.*hs1));vec2 u=u0/sz;float r=length(u);vec4 o=vec4(0.);
        float gl=exp(-r*3.6)*1.1;o=vec4(vec3(1.,.5,.2)*gl,gl*.55);
        float a=atan(u.y,u.x);float ring=exp(-pow((r-.262)*26.,2.));float n=fbm(vec2(a*2.5+uT*.25,r*9.-uT*.2));o.rgb=mix(o.rgb,fire(.55+.5*n),ring);o.a=max(o.a,ring);
        float hole=smoothstep(.25,.235,r);o=mix(o,vec4(0.,0.,0.,1.),hole);
        vec2 e=vec2(u.x,u.y*5.2+u.x*.9);float d=length(e);float ang=atan(e.y,e.x);float p1=fract(uT/30.),p2=fract(p1+.5),sh=15./(.3+d);float s=mix(fbm(vec2(ang*3.+uT*.45+p1*sh,d*11.)),fbm(vec2(ang*3.+uT*.45+p2*sh+5.,d*11.+3.)),abs(p1*2.-1.));
        float disk=smoothstep(.27,.36,d)*(1.-smoothstep(.55,.98,d))*(.35+1.1*s);float front=smoothstep(.03,-.03,u.y+u.x*.17);
        float vis=mix(1.-hole,1.,front);disk*=vis;o.rgb=mix(o.rgb,fire(clamp(1.35-d*1.15+.4*s,0.,1.)),clamp(disk,0.,1.));o.a=max(o.a,clamp(disk,0.,1.));
        o.a*=smoothstep(1.,.8,r)*(1.-smoothstep(.72,.8,uH));
        float sk=smoothstep(.8,.97,uH),R=length(u0),A=atan(u0.y,u0.x);float ray=.5+.5*fbm(vec2(A*3.+uT*.05,uT*.08));float sun=smoothstep(.15,.135,R)*1.2+exp(-R*9.)*1.3+exp(-R*3.6)*.8*(.55+.9*ray*smoothstep(.05,.3,R));sun*=sk*smoothstep(1.,.55,R);
        vec3 sc=mix(vec3(1.,.70,.30),vec3(1.,.98,.88),clamp(sun*.95,0.,1.));if(uH>.8)o=vec4(sc,clamp(sun,0.,1.));gl_FragColor=o;}`})); well.position.copy(WELL); scene.add(well);

  /* ---------- stone texture (painted here, laid over the world by position so no two tiles match) ---------- */
  const cnv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const stoneTex = new T.CanvasTexture(cnv(512, 512, (g, w, h) => {
    g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++){ const x = Math.random() * w, y = Math.random() * h, r = 14 + Math.random() * 70, v = Math.random() < .5 ? 255 : 170; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]){ if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue; const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, `rgba(${v},${v},${v},.17)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
    for (let i = 0; i < 26; i++){ let x = Math.random() * w, y = Math.random() * h, a = Math.random() * 7; g.strokeStyle = `rgba(110,110,118,${.08 + Math.random() * .14})`; g.lineWidth = .6 + Math.random() * 1.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 26; k++){ a += (Math.random() - .5) * .7; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
    const id = g.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4){ const n = (Math.random() - .5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
  })); stoneTex.wrapS = stoneTex.wrapT = T.RepeatWrapping; stoneTex.anisotropy = 4;
  const worldUV = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_INSTANCING
        vec4 wq = instanceMatrix * vec4(position, 1.); vMapUv = wq.xz * .22 + vec2(0., wq.y * .22);
      #endif`); }; return m; };
  const tileMat = worldUV(new T.MeshStandardMaterial({map: stoneTex, roughness: .82, metalness: 0})), rockMat = worldUV(new T.MeshStandardMaterial({map: stoneTex, roughness: 1}));

  /* ---------- islands: bevelled tiles on top, blocky rock hanging down into the clouds ---------- */
  const bevel = (s, d, b) => { const q = s / 2 - b, sh = new T.Shape(); sh.moveTo(-q, -q); sh.lineTo(q, -q); sh.lineTo(q, q); sh.lineTo(-q, q); const g = new T.ExtrudeGeometry(sh, {depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 1}); g.rotateX(-Math.PI / 2); g.translate(0, -(d - b), 0); return g; };   // its top is at y = 0
  const tileG = bevel(.985, .5, .045), rockG = new T.BoxGeometry(1.02, 1.02, 1.02), M = new T.Matrix4(), Q = new T.Quaternion(), one = V(1, 1, 1);
  const cells = [...MAPW.cells.values()], tileList = [], rockList = [];
  const jit = (h, x, y, k = .07) => { const c = C(h), v = 1 + (rnd2(x, y, 5) - .5) * k * 2; return c.multiplyScalar(v); };
  for (const q of cells){
    if (q.kind === 'water') continue;
    const I = q.r >= 0 ? ISL[q.r] : null; let col;
    if (q.kind === 'path' || q.kind === 'pad') col = jit(I.path, q.x, q.y, .04);
    else if (I) col = jit(I.ground[Math.floor(rnd2(q.x, q.y, 2) * 3)], q.x, q.y, .05);
    else { col = q.kind === 'stop' ? jit('#f2ead8', q.x, q.y, .05) : jit('#e8dcc4', q.x, q.y, q.side ? .04 : .06).multiplyScalar(q.side ? .86 : 1); }
    tileList.push([q.x + .5, q.h, q.y + .5, col]);
  }
  ISL.forEach((I, r) => {
    const own = cells.filter(q => q.r === r), deep = I.rad + 3, inL = (q, k) => k === 0 || q.e - (rnd2(q.x, q.y, 21) - .5) * 1.4 > Math.pow(k / deep, .72) * I.rad * 1.02, has = (x, y, k) => { const q = MAPW.cells.get(K(x, y)); return q && q.r === r && inL(q, k); };
    const base = C(I.rock), low = C(I.rock).lerp(C('#46608a'), .55);
    for (const q of own) for (let k = 0; k < deep; k++){
      if (!inL(q, k)) break;
      const open = !has(q.x + 1, q.y, k) || !has(q.x - 1, q.y, k) || !has(q.x, q.y + 1, k) || !has(q.x, q.y - 1, k) || !inL(q, k + 1);
      if (open) rockList.push([q.x + .5, I.h - .95 - k, q.y + .5, base.clone().lerp(low, k / deep).multiplyScalar(.82 + rnd2(q.x, q.y, 30 + k) * .3)]);
    }
  });
  for (const q of cells) if (q.kind === 'stop'){ const d = Math.max(0, 3 - Math.round(rnd2(q.x, q.y, 4) * 2)); for (let k = 0; k < d; k++) rockList.push([q.x + .5, q.h - .95 - k, q.y + .5, jit('#a99a86', q.x, q.y + k, .12)]); }
  const inst = (geo, mat, list, shadow) => { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { M.compose(V(q[0], q[1], q[2]), Q, one); m.setMatrixAt(i, M); m.setColorAt(i, q[3]); }); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const ground = inst(tileG, tileMat, tileList, true); ground.userData.list = tileList; inst(rockG, rockMat, rockList, false);

  /* ---------- a bag collects simple shapes and becomes one mesh ---------- */
  const PM = new T.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness: .8}), GM = new T.MeshBasicMaterial({vertexColors: true, toneMapped: false});
  class Bag {
    constructor(){ this.p = []; this.c = []; }
    add(g, x, y, z, col, o = {}){
      g = g.index ? g.toNonIndexed() : g; const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V(o.sx || 1, o.sy || 1, o.sz || 1)), a = g.attributes.position, v = V(), c = C(col), c2 = o.to ? C(o.to) : null;
      g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
      for (let i = 0; i < a.count; i++){ v.fromBufferAttribute(a, i); const t = (v.y - y0) / (y1 - y0 || 1); v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); const k = c2 ? c.clone().lerp(c2, t) : c; this.c.push(k.r, k.g, k.b); } return this;
    }
    box(x, y, z, w, h, d, col, o){ return this.add(new T.BoxGeometry(w, h, d), x, y + h / 2, z, col, o); }                                  // y = its foot
    cyl(x, y, z, r1, r0, h, n, col, o){ return this.add(new T.CylinderGeometry(r1, r0, h, n), x, y + h / 2, z, col, o); }
    ball(x, y, z, r, col, o){ return this.add(new T.IcosahedronGeometry(r, o && o.fine || 1), x, y, z, col, o); }
    gem(x, y, z, r, col, o){ return this.add(new T.OctahedronGeometry(r, 0), x, y, z, col, o); }
    ring(x, y, z, r, t, col, o){ return this.add(new T.TorusGeometry(r, t, 6, 28), x, y, z, col, o); }
    mesh(glow){ const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, glow ? GM : PM); if (!glow){ m.castShadow = true; m.receiveShadow = true; } return m; }
  }
  const spinners = [], glowSets = ISL.map(() => []), lamps = [];                                                                       // things that move; things that light up when a region is done
  const put = (g, x, y, z) => { g.position.set(x, y, z); scene.add(g); return g; };

  /* ---------- small scenery, by region ---------- */
  const PROP = [
    (b, g, x, y, z, u, v) => { if (u < .45){ b.cyl(x, y, z, .07, .1, .8, 6, '#8a6244'); const c = v < .5 ? '#5fb04c' : '#f4b7cf'; b.ball(x, y + 1.15, z, .52, c, {ry: v * 6}).ball(x + .28, y + .92, z + .1, .34, c).ball(x - .26, y + .98, z - .12, .36, c); } else if (u < .75){ for (let i = 0; i < 5; i++){ const a = i * 1.3 + v * 6; b.cyl(x + Math.cos(a) * .25, y, z + Math.sin(a) * .25, .02, .02, .22, 4, '#4f9a3f').ball(x + Math.cos(a) * .25, y + .27, z + Math.sin(a) * .25, .075, ['#fff', '#ffd64a', '#ff8fb3'][i % 3], {fine: 0}); } } else b.ball(x, y + .16, z, .34, '#c9c4b8', {sy: .7, ry: v * 6, fine: 0}).ball(x + .25, y + .1, z + .18, .2, '#b9b3a5', {fine: 0}); },
    (b, g, x, y, z, u, v) => { if (u < .35){ const h = .5 + v * 1.1; b.cyl(x, y, z, .3, .33, .14, 8, '#e9d2a4').cyl(x, y + .14, z, .22, .25, h, 8, '#f3dfb6').add(new T.ConeGeometry(.22, .16, 8), x + .03, y + .2 + h, z, '#d9bd88', {rz: .3}); } else if (u < .7){ b.box(x, y, z, .7, .42, .5, '#d9a866', {ry: v}).box(x + .05, y + .42, z, .5, .34, .4, '#e8bd7e', {ry: v * 2.4}); if (v > .5) b.box(x - .1, y + .76, z + .02, .3, .24, .3, '#c98f50', {ry: v * 5}); } else { b.cyl(x, y, z, .13, .15, .75, 7, '#7da258').cyl(x + .2, y + .3, z, .07, .08, .32, 6, '#7da258').ball(x, y + .78, z, .12, '#ff7ea0', {fine: 0}); } },
    (b, g, x, y, z, u, v) => { if (u < .4){ const n = 1 + (v * 3 | 0); for (let i = 0; i < n; i++) b.box(x, y + i * .5, z, .8 - i * .2, .5, .8 - i * .2, i % 2 ? '#cfc6ea' : '#9d90c4', {ry: i * .2}); b.box(x, y + n * .5, z, .82 - n * .2, .05, .82 - n * .2, '#8fbf6d', {ry: (n - 1) * .2}); } else if (u < .7){ b.cyl(x, y, z, .06, .1, .5, 5, '#6b5a4a').add(new T.ConeGeometry(.5, .8, 7), x, y + .75, z, '#6fa87e').add(new T.ConeGeometry(.38, .7, 7), x, y + 1.2, z, '#82bb8f').add(new T.ConeGeometry(.24, .55, 7), x, y + 1.6, z, '#98cca3'); } else b.ball(x, y + .2, z, .38, '#9488ba', {sy: .8, ry: v * 6, fine: 0}); },
    (b, g, x, y, z, u, v) => { if (u < .4){ b.cyl(x, y, z, .06, .09, 1.3, 6, '#b08b5c', {rz: (v - .5) * .3}); for (let i = 0; i < 6; i++){ const a = i * 1.047 + v; b.box(x + Math.cos(a) * .38, y + 1.2, z + Math.sin(a) * .38, .8, .05, .2, i % 2 ? '#3fae7c' : '#55c08d', {ry: -a, rz: -.35}); } } else if (u < .7){ for (let i = 0; i < 6; i++){ const a = i * 1.1 + v * 5; b.cyl(x + Math.cos(a) * .2, y, z + Math.sin(a) * .2, .015, .025, .5 + (i % 3) * .16, 4, '#4f9b6a', {rz: (i % 3 - 1) * .12}); } } else { b.cyl(x, y, z, .28, .34, .22, 10, '#f4a79a').ball(x + .1, y + .3, z, .17, '#ffd2c4', {fine: 0}); } },
    (b, g, x, y, z, u, v) => { const n = 2 + (u * 3 | 0); for (let i = 0; i < n; i++){ const a = i * 2.2 + v * 6, s = .55 + ((i * 7 + v * 10) % 3) * .25, c = ['#b57bff', '#7fe3ff', '#ff8fe0'][(i + (v * 9 | 0)) % 3]; (i % 2 ? g : b).gem(x + Math.cos(a) * .2, y + s * .7, z + Math.sin(a) * .2, .22, c, {sy: s * 4, rz: Math.cos(a) * .3, rx: Math.sin(a) * .3}); } },
    (b, g, x, y, z, u, v) => { if (u < .35){ b.cyl(x, y, z, .06, .09, .7, 6, '#7a5a3a').ball(x, y + 1, z, .5, '#6d9145', {ry: v * 5}).ball(x + .25, y + .8, z, .3, '#7ea053'); } else if (u < .7){ const s = .3 + v * .25; b.add(gear(s, 8, .12), x, y + s, z, '#c2893f', {ry: v * 3, rx: .15}); } else { b.box(x, y, z, .6, .4, .6, '#a8713a').box(x, y + .4, z, .64, .06, .64, '#d9a85a').cyl(x, y + .46, z, .12, .12, .3, 8, '#8c8f96'); } },
    (b, g, x, y, z, u, v) => { if (u < .5){ b.cyl(x, y, z, .06, .09, .7, 6, '#8b5a73').ball(x, y + 1.05, z, .5, '#ff9fce', {ry: v * 5}).ball(x - .25, y + .85, z + .1, .32, '#ffc0e0'); } else { const s = .6 + v * .6; (v > .5 ? g : b).gem(x - .1, y + s * .6, z, .2, '#ff86cf', {sy: s * 3.6, rz: .18}); b.gem(x + .16, y + s * .5, z, .16, '#ffd3ee', {sy: s * 3, rz: -.22}); } },
    (b, g, x, y, z, u, v) => { const h = .7 + v * 1.2; if (u < .6) b.add(new T.ConeGeometry(.34, h, 5), x, y + h / 2, z, '#a34538', {ry: v * 6, to: '#e58a6c'}).add(new T.ConeGeometry(.2, h * .6, 5), x + .28, y + h * .3, z + .1, '#94392e', {to: '#d97a5e'}); else { b.cyl(x, y, z, .05, .07, .8, 5, '#5b3a30').cyl(x, y + .8, z, .2, .1, .16, 7, '#3e3436'); g.ball(x, y + 1.05, z, .15, '#ffb347', {sy: 1.4, fine: 0}); } },
    (b, g, x, y, z, u, v) => { const n = 2 + (v * 5 | 0); for (let i = 0; i < n; i++) b.box(x, y + i * .42, z, .62, .4, .62, i % 2 ? '#5d6596' : '#6d75a8', {ry: Math.sin(i * 2 + u * 9) * .16}); g.box(x, y + .52, z + .32, .12, .16, .02, '#ffd88a'); if (n > 3) g.box(x, y + 1.36, z + .32, .12, .16, .02, '#ffd88a'); },
    (b, g, x, y, z, u, v) => { if (u < .45){ const s = .35 + v * .4; b.gem(x, y + .1, z, .42, '#232b2f', {sy: .6, ry: v * 6}); g.gem(x, y + s * .9, z, .15, v > .5 ? '#a8ffb0' : '#e9ffd8', {sy: s * 4, rz: (v - .5) * .9, rx: (u - .2) * 1.4}); } else if (u < .75){ b.ball(x, y + .14, z, .4, '#2c363a', {sy: .7, ry: v * 6, fine: 0}).ball(x + .3, y + .1, z + .14, .22, '#56666b', {fine: 0}); } else { for (let i = 0; i < 5; i++){ const a = i * 1.26 + v * 6; b.cyl(x + Math.cos(a) * .2, y, z + Math.sin(a) * .2, .012, .03, .45 + (i % 3) * .14, 4, '#6fa58c', {rz: Math.cos(a) * -.3, rx: Math.sin(a) * .3}); } g.ball(x, y + .5, z, .06, '#d9ffd0', {fine: 0}); } },
    (b, g, x, y, z, u, v) => { if (u < .5){ const c = ['#e0662a', '#f0932f', '#c8452b', '#f3b63f'][v * 4 | 0]; b.cyl(x, y, z, .07, .12, .85, 6, '#5e4330').ball(x, y + 1.2, z, .55, c, {ry: v * 6}).ball(x + .3, y + .95, z + .08, .36, c).ball(x - .26, y + 1, z - .14, .36, '#e88a35'); } else if (u < .75){ for (let i = 0; i < 3; i++) b.cyl(x, y + .15 + (i === 2 ? .27 : 0), z + (i === 2 ? 0 : i * .32 - .16) - .5, .15, .15, 1, 7, '#8f6640', {rx: Math.PI / 2}); } else if (v < .5) b.cyl(x, y, z, .26, .22, .2, 8, '#7d5433').cyl(x, y + .2, z, .28, .28, .2, 8, '#8f6340').cyl(x, y + .4, z, .22, .26, .2, 8, '#7d5433'); else b.box(x, y, z, .6, .5, .6, '#a8743f', {ry: v * 3}).box(x, y + .5, z, .66, .06, .66, '#7a4f2a', {ry: v * 3}); },
    (b, g, x, y, z, u, v) => { if (u < .5) b.cyl(x, y, z, .06, .1, .4, 5, '#6a5a52').add(new T.ConeGeometry(.52, .8, 7), x, y + .7, z, '#4f7f86', {to: '#ffffff'}).add(new T.ConeGeometry(.38, .7, 7), x, y + 1.15, z, '#5a8d93', {to: '#ffffff'}).add(new T.ConeGeometry(.24, .55, 7), x, y + 1.55, z, '#6a9ba0', {to: '#ffffff'}); else if (u < .8) b.ball(x, y + .2, z, .42, '#e4edf8', {sy: .7, ry: v * 6, fine: 0}); else g.gem(x, y + .5, z, .2, '#a5e6ff', {sy: 3, rz: (v - .5) * .5}); }
  ];
  function gear(r, n, d){ const s = new T.Shape(); for (let i = 0; i < n * 4; i++){ const a = i / (n * 4) * Math.PI * 2, q = (i % 4 < 2) ? r : r * .78; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); } const h = new T.Path(); h.absarc(0, 0, r * .3, 0, Math.PI * 2, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2); return g; }
  const add = (bag, glow, x = 0, y = 0, z = 0) => put(bag.mesh(glow), x, y, z);
  /* a glowing part that is dim until its island is finished */
  const lamp = (bag, r, x, y, z, low = .55) => { const m = add(bag, true, x, y, z); m.material = GM.clone(); glowSets[r].push(f => m.material.color.setScalar(f ? 1.35 : low)); return m; };
  const waterM = new T.ShaderMaterial({uniforms: {uT: time, uFog: {value: HAZE}}, vertexShader: 'varying vec3 w;varying vec3 n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;varying vec3 n;uniform float uT;${NOISE} void main(){float up=step(.5,n.y);vec2 p=mix(vec2(w.x*3.,w.y*.9+uT*2.6),vec2(w.x*2.4,w.z*1.1-uT*.8),up);float f=ns(p*2.)+.5*ns(p*5.);vec3 c=mix(vec3(.10,.52,.70),vec3(.45,.88,.95),f*.75);c=mix(c,vec3(1.),smoothstep(1.02,1.22,f+(1.-up)*.18));float a=mix(smoothstep(-8.5,-1.5,w.y),1.,up);gl_FragColor=vec4(c,a*.95);}`, transparent: true, side: T.DoubleSide});
  const flameM = new T.ShaderMaterial({uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float uT;${NOISE} void main(){vec2 p=vec2(u.x*2.-1.,u.y);float n=fbm(vec2(p.x*2.5,p.y*2.-uT*2.2));float w=(1.-p.y)*.75;float f=smoothstep(w,w*.2,abs(p.x+(n-.5)*.9*p.y))*smoothstep(0.,.12,p.y)*(1.-p.y*p.y);gl_FragColor=vec4(mix(vec3(1.,.28,.04),vec3(1.,.85,.4),f)*f*1.5,1.);}`});
  const flame = (x, y, z, s) => { for (const a of [0, Math.PI / 2]){ const m = new T.Mesh(new T.PlaneGeometry(s, s * 1.8), flameM); m.rotation.y = a; put(m, x, y + s * .8, z); } };
  const ringM = c => new T.ShaderMaterial({uniforms: {uT: time, c: {value: C(c)}}, transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float uT;uniform vec3 c;${NOISE} void main(){float r=length(u),a=atan(u.y,u.x);float s=.5+.5*sin(a*3.+r*9.-uT*3.+fbm(u*3.)*4.);gl_FragColor=vec4(mix(c*.25,mix(c,vec3(1.),.45),s*r)+exp(-r*r*14.),(1.-smoothstep(.94,1.,r))*(.55+.4*s));}`});
  /* the landmarks, standing behind the wells of their island. b = plain stone, g = always glowing */
  const LANDMARK = [
    (b, g, x, y, z, r) => {                                                                            // First Light: a lighthouse for the lost sun
      b.cyl(x, y, z, 1.75, 1.85, .4, 12, '#e8dcc0').cyl(x, y + .4, z, 1.35, 1.45, .4, 12, '#f4ead3').cyl(x, y + .8, z, .62, .92, 3.8, 10, '#fffaf0', {to: '#fff'});
      for (const k of [1.5, 2.6, 3.7]) b.cyl(x, y + k, z, .93 - k * .065, .95 - k * .065, .16, 10, '#d9a63a'); b.cyl(x, y + 4.6, z, 1.05, .75, .28, 10, '#d9a63a'); b.box(x, y + .8, z + .86, .5, .8, .1, '#7a5a3a');
      for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4; b.cyl(x + Math.cos(a) * .92, y + 4.88, z + Math.sin(a) * .92, .035, .035, .35, 4, '#f3cf6a'); }
      const s = new Bag(); s.ball(0, 0, 0, .62, '#ffe07a', {fine: 2}); lamp(s, r, x, y + 6, z, .8); const mk = (R, c) => { const q = new Bag(); q.ring(0, 0, 0, R, .06, c); return add(q, false, x, y + 6, z); }, A = mk(1.1, '#f3cf6a'), B = mk(1.45, '#d9a63a'); spinners.push(t => { A.rotation.set(t * .6, t * .4, 0); B.rotation.set(1.2 - t * .35, 0, t * .5); });
      const rays = new T.Mesh(new T.ConeGeometry(1.5, 16, 18, 1, true).translate(0, -8, 0).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({color: '#ffdf8a', vertexColors: true, fog: false, transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide})), two = new T.Group(), o = rays.clone(); o.rotation.y = Math.PI; { const P = rays.geometry.attributes.position, k = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) k.fill(Math.max(0, 1 - Math.abs(P.getX(i)) / 15), i * 3, i * 3 + 3); rays.geometry.setAttribute('color', new T.BufferAttribute(k, 3)); }
      two.add(rays, o); put(two, x, y + 6, z); glowSets[r].push(f => rays.material.opacity = f ? .085 : .035); spinners.push(t => two.rotation.y = t * .35);
    },
    (b, g, x, y, z, r) => {                                                                            // The Broken Quarry: a colossus only half cut out of the rock
      const s = '#e6be80', d = '#c4965a'; b.box(x - .3, y, z - .5, 5.6, 1.2, 2.6, d).box(x - .4, y + 1.2, z - .4, 3, 3.3, 2.3, s).box(x - .4, y + 4.5, z - .5, 3.3, .5, 2.5, '#f0d09a').box(x - .4, y + 3.35, z + .8, 2.7, .34, .5, '#d3a566').box(x - .4, y + 2.2, z + .95, .55, 1.3, .6, '#eecb92').box(x - .4, y + 1.62, z + .78, 1.5, .24, .25, '#a87843').box(x - 2.2, y + 2, z - .3, .5, 1.2, 1, d).box(x + 1.4, y + 2, z - .3, .5, 1.2, 1, d).box(x - .4, y + 5, z - .5, 1.2, .7, 1.4, d);
      b.box(x - 1.15, y + 2.85, z + .76, .75, .45, .1, '#3a2413').box(x + .35, y + 2.85, z + .76, .75, .45, .1, '#3a2413'); const e = new Bag(); e.box(-.75, 0, 0, .34, .2, .06, '#ffb03a').box(.75, 0, 0, .34, .2, .06, '#ffb03a');
      for (const [cx, cy, w, a] of [[.95, 1.7, .5, .9], [.75, 1.25, .5, -.7], [.98, .85, .45, 1], [.8, .45, .5, -.8], [-1.35, -.7, .6, .8], [-1.15, -1.1, .5, -.7]]) e.box(cx, cy, -.02, w, .06, .05, '#ff8a2a', {rz: a}); lamp(e, r, x - .4, y + 2.97, z + .84, .75);
      for (const [px, pz] of [[2.1, .8], [3.2, .8], [2.1, -.7], [3.2, -.7]]) b.cyl(x + px, y, z + pz, .06, .06, 4.4, 5, '#8c6238'); for (const h of [1.4, 2.9, 4.3]) b.box(x + 2.65, y + h, z, 1.4, .1, 1.8, '#a87a48'); b.box(x + 2.6, y + 4.4, z, .22, 1.8, .22, '#8c6238').box(x + 1.5, y + 6.1, z, 4.2, .2, .2, '#a87a48', {rz: .08});
      const c = new Bag(); c.cyl(0, -1.7, 0, .025, .025, 1.7, 4, '#5a4326').box(0, -2.6, 0, .9, .9, .9, '#f3dcb2'); const h = add(c, false, x - .4, y + 5.95, z + 1.5); h.position.x = x + 3.35; spinners.push(t => { h.rotation.z = Math.sin(t * .9) * .12; h.rotation.x = Math.cos(t * .7) * .06; });
    },
    (b, g, x, y, z, r) => {                                                                            // Titan's Stair: a stepped temple with the great square turning above it
      const c = ['#a99ccf', '#b9addb', '#c9bfe7', '#dad2f2', '#ebe5fb']; for (let i = 0; i < 5; i++) b.box(x, y + i * .62, z - .1, 6.2 - i * 1.05, .62, 3.6 - i * .55, c[i]).box(x, y + i * .62 + .56, z - .1, 6.3 - i * 1.05, .07, 3.7 - i * .55, '#8a7db4');
      for (let i = 0; i < 10; i++) b.box(x, y, z + 2.05 - i * .16, 1.1, .31 * (i + 1), .2, '#f6f2ff'); b.box(x - .7, y, z + 1.4, .22, 2.4, 1, '#8a7db4').box(x + .7, y, z + 1.4, .22, 2.4, 1, '#8a7db4');
      const s = new Bag(), e = new Bag(); s.box(0, -1.1, 0, 2.2, 2.2, 1.1, '#efe4c8'); for (const q of [-1.1, 0, 1.1]) for (const f of [-.56, .56]){ e.box(q, -1.13, f, .06, 2.26, .05, '#e0ac3a').box(0, q - .03, f, 2.26, .06, .05, '#e0ac3a'); } e.ring(0, 0, .57, .42, .045, '#ffd76a').ring(0, 0, -.57, .42, .045, '#ffd76a');
      const m = add(s, false, x, y + 5.6, z), k = lamp(e, r, x, y + 5.6, z, .8); spinners.push(t => { for (const o of [m, k]){ o.position.y = y + 5.6 + Math.sin(t * .8) * .22; o.rotation.set(Math.sin(t * .3) * .5, t * .5, t * .22); } });
    },
    (b, g, x, y, z, r) => {                                                                            // Tidegate: the sea still pours out of a gate that leads nowhere
      const s = '#dff0ea', d = '#9cc9c4'; for (const q of [-1, 1]) b.box(x + q * 1.75, y, z, 1.3, .5, 1.7, d).box(x + q * 1.75, y + .5, z, 1, 4, 1.3, s).box(x + q * 1.75, y + 4.5, z, 1.25, .4, 1.6, d).box(x + q * 2.6, y, z - .3, .8, 1.6, 1.2, d); b.box(x, y + 4.9, z, 5, .7, 1.5, s).box(x, y + 5.6, z, 5.4, .22, 1.8, d).box(x, y + 5.82, z, 1.6, .7, 1, s).box(x, y + 6.5, z, 1.9, .16, 1.3, d);
      const e = new Bag(); e.ring(0, 0, 0, .3, .07, '#8ff6ff').ball(0, 0, 0, .13, '#dffcff'); lamp(e, r, x, y + 6.15, z + .53, .8); for (const q of [-1, 1]) for (const h of [1.3, 2.6, 3.8]) b.box(x + q * 1.75, y + h, z + .66, .6, .1, .06, '#e0ac3a');
      const w = new T.Mesh(new T.PlaneGeometry(2.5, 5, 1, 1), waterM); put(w, x, y + 2.45, z + .1); const len = 12, c = new T.Mesh(new T.PlaneGeometry(.98, len).rotateX(-Math.PI / 2), waterM); let zEnd = I3(x); put(c, x, y - .16, z + len / 2 - .4); c.scale.z = (zEnd - z + .4) / len; c.position.z = (z - .4 + zEnd) / 2; const fall = new T.Mesh(new T.PlaneGeometry(1, 9), waterM); put(fall, x, y - 4.65, zEnd + .02);
      const wh = new Bag(); wh.add(new T.TorusGeometry(1.35, .1, 6, 20), 0, 0, .3, '#a87a48').add(new T.TorusGeometry(1.35, .1, 6, 20), 0, 0, -.3, '#a87a48'); for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5; wh.box(Math.cos(a) * .68, Math.sin(a) * .68 - .04, 0, 1.36, .08, .1, '#8c6238', {rz: a}).box(Math.cos(a) * 1.4, Math.sin(a) * 1.4 - .22, 0, .07, .44, .75, '#c99a62', {rz: a}); } wh.cyl(0, -.7, 0, .14, .14, 1.4, 8, '#5a4326', {rx: Math.PI / 2}); const m = add(wh, false, x - 3.4, y + 1.5, z + .7); spinners.push(t => m.rotation.z = -t * .7);
    },
    (b, g, x, y, z, r) => {                                                                            // Mirror Rift: an obelisk that keeps splitting and joining
      b.cyl(x, y, z, 1.6, 2, .4, 6, '#8f79d0').cyl(x, y + .4, z, 1.1, 1.4, .3, 6, '#b09bea'); const mk = s => { const q = new Bag(); q.box(s * .5, 0, 0, 1, 3.4, 1.1, '#14101f').add(new T.ConeGeometry(.74, .8, 4), s * .36, 3.8, 0, '#1d1630', {ry: Math.PI / 4, sx: .7}); const e = new Bag(); for (const zz of [-.56, .56]) e.box(s * 1, 0, zz, .06, 3.4, .06, '#c79bff').box(s * .02, 0, zz, .05, 3.4, .06, '#7fe9ff'); return [add(q, false, x, y + 1.4, z), lamp(e, r, x, y + 1.4, z, .9)]; }, L = mk(-1), R = mk(1);
      const bm = new T.Mesh(new T.PlaneGeometry(1, 3), ringM('#a67bff')); put(bm, x, y + 3.1, z); spinners.push(t => { const o = Math.max(0, Math.sin(t * .7)) * .85; for (const m of L) m.position.x = x - o; for (const m of R) m.position.x = x + o; for (const m of [...L, ...R]) m.position.y = y + 1.4 + Math.sin(t * .9) * .15; bm.scale.set(Math.max(.01, o * 2.6), 1, 1); });
      for (const s of [-1, 1]){ const c = s < 0 ? '#6fe6ff' : '#ff8fe6', q = new Bag(); q.ring(0, 0, 0, 1.05, .11, '#d9c4ff'); const m = add(q, false, x + s * 3.1, y + 1.45, z + .5), d = new T.Mesh(new T.CircleGeometry(1, 32), ringM(c)); put(d, x + s * 3.1, y + 1.45, z + .5); m.rotation.y = d.rotation.y = -s * .45; b.box(x + s * 3.1, y, z + .5, .9, .4, .7, '#8f79d0', {ry: -s * .45}); }
    },
    (b, g, x, y, z, r) => {                                                                            // Bridgeworks: the machine that used to move the bridges
      b.box(x, y, z - .5, 5.6, .5, 2.4, '#8a6a3e').box(x - .2, y + .5, z - .7, 2.2, 4.6, 1.6, '#c79a5c').box(x - .2, y + 5.1, z - .7, 2.6, .3, 2, '#8a5f30').add(new T.ConeGeometry(1.7, 1.5, 4), x - .2, y + 6.15, z - .7, '#4f8f82', {ry: Math.PI / 4}).cyl(x + 2, y + .5, z - .8, .3, .38, 3.6, 8, '#9a6a3c').cyl(x + 2, y + 4.1, z - .8, .42, .42, .2, 8, '#6e4a28');
      const gr = (dx, dy, R, n, sp, c) => { const q = new Bag(); q.add(gear(R, n, .22), 0, 0, 0, c); const m = add(q, false, x + dx, y + dy, z + .35); spinners.push(t => m.rotation.z = t * sp); }; gr(-.2, 3.7, 1.15, 12, .5, '#e3aa4c'); gr(-1.95, 2.25, 1, 10, -.6, '#b97a35'); gr(1.45, 2.05, 1.2, 12, -.5, '#cf9440'); gr(-.3, 1.35, .62, 8, .9, '#f0c270'); const e = new Bag(); e.ring(0, 0, 0, .24, .06, '#8ff2d6'); lamp(e, r, x - .2, y + 3.7, z + .52, .8);
    },
    (b, g, x, y, z, r) => {                                                                            // The Split: a crystal mountain cracked down the middle
      for (const s of [-1, 1]) for (const [dx, h, w, t] of [[1.1, 5.6, .8, .1], [2, 4, .7, .2], [1.7, 2.8, .6, .05], [2.8, 2.4, .5, .3]]) b.gem(x + s * dx, y + h * .42, z + (dx > 1.5 ? .5 : 0), w, dx > 1.9 ? '#ffb7df' : '#f083c4', {sy: h / w * .55, rz: -s * t, ry: dx}); const e = new Bag(); for (let i = 0; i < 9; i++) e.gem(Math.sin(i * 2.3) * .28, .4 + i * .55, 0, .13, i % 2 ? '#fff' : '#ff9be0', {sy: 2.2}); const m = lamp(e, r, x, y, z, .8); spinners.push(t => { m.position.y = y + Math.sin(t) * .15; m.rotation.y = t * .5; });
    },
    (b, g, x, y, z, r) => {                                                                            // Twin Spires: two twisted towers with fires on top
      for (const s of [-1, 1]){ b.cyl(x + s * 1.7, y, z, 1.1, 1.3, .5, 8, '#8f3f34'); const H = s < 0 ? 13 : 11; for (let i = 0; i < H; i++){ const w = 1.25 - i * .06; b.box(x + s * 1.7, y + .5 + i * .46, z, w, .46, w, i % 2 ? '#e28368' : '#c9644f', {ry: s * i * .16}); } b.cyl(x + s * 1.7, y + .5 + H * .46, z, .62, .32, .4, 8, '#4a2a28'); flame(x + s * 1.7, y + .8 + H * .46, z, 1.1); } b.box(x, y + 2.6, z, 2.6, .22, .5, '#a34c3d'); const e = new Bag(); e.gem(0, 0, 0, .3, '#ffb25a', {sy: 1.7}); const m = lamp(e, r, x, y + 3.6, z, .8); spinners.push(t => m.rotation.y = t);
    },
    (b, g, x, y, z, r) => {                                                                            // Tower Yard: someone is still stacking
      const T5 = [[-2.4, 0, 8], [-1, -.6, 13], [.5, .2, 10], [1.9, -.5, 15], [3, .4, 6]]; for (const [dx, dz, n] of T5) for (let i = 0; i < n; i++){ b.box(x + dx, y + i * .46, z + dz, 1.05, .44, 1.05, i % 2 ? '#5b639a' : '#6f78b0', {ry: Math.sin(i * 1.7 + dx) * .1}); if ((i * 7 + dx * 10 | 0) % 3 === 0) g.box(x + dx + .15, y + i * .46 + .12, z + dz + .54, .16, .2, .03, '#ffd88a'); }
      const q = new Bag(); q.box(0, 0, 0, 1.05, .44, 1.05, '#8a94cf'); const m = add(q, false, x, y, z), e = new Bag(); e.box(0, .46, 0, 1.1, .04, 1.1, '#9fb0ff'); const k = lamp(e, r, x, y, z, .8); spinners.push(t => { const u = t * .16 % 1, a = Math.min(1, u * 2), c = Math.max(0, u * 2 - 1), sx = x + 3 + (.5 - 3) * c, sy = y + 6 * .46 + a * 6.2 - (c > .9 ? (c - .9) * 10 * 4.36 : 0); for (const o of [m, k]){ o.position.set(sx, sy, z + .4 - .2 * c); o.rotation.y = u * 6; } });
    },
    (b, g, x, y, z, r) => {                                                                            // Starfall: the old observatory, with one star that never fell
      b.cyl(x, y, z, 2.5, 2.7, .4, 14, '#5f7076').cyl(x, y + .4, z, 2.05, 2.15, 1.9, 14, '#c7d3cc').cyl(x, y + 2.3, z, 2.25, 2.2, .22, 14, '#6d8279'); for (let i = 0; i < 7; i++){ const a = i * .52 - .02; b.box(x + Math.cos(a) * 2.06, y + .9, z + Math.sin(a) * 2.06, .34, .8, .14, '#24302f', {ry: Math.PI / 2 - a}); g.box(x + Math.cos(a) * 2.1, y + 1, z + Math.sin(a) * 2.1, .2, .58, .12, '#c9ffb8', {ry: Math.PI / 2 - a}); }
      const dome = new Bag(); dome.add(new T.SphereGeometry(2.05, 18, 9, .35, Math.PI * 2 - .7, 0, Math.PI / 2), 0, 0, 0, '#8fb0a3'); const inn = new T.Mesh(new T.SphereGeometry(1.98, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({color: '#10201d', side: T.BackSide})), hd = new T.Group(); const dm = dome.mesh(); dm.material = PM.clone(); dm.material.side = T.DoubleSide; hd.add(dm, inn);
      const tb = new Bag(); tb.cyl(0, 0, 0, .3, .36, 2.5, 10, '#d9b04a').cyl(0, 2.5, 0, .42, .36, .34, 10, '#f0cf73').cyl(0, .8, 0, .4, .4, .12, 10, '#8a6a22'); const tm = tb.mesh(); tm.rotation.z = .85; tm.position.set(-.2, .3, 0); hd.add(tm); put(hd, x, y + 2.52, z); spinners.push(t => hd.rotation.y = Math.PI / 2 - 1 + Math.sin(t * .22) * .8);
      const st = new Bag(); for (let i = 0; i < 5; i++){ const a = i * Math.PI * .4 + Math.PI / 2; st.add(new T.ConeGeometry(.26, .8, 4), Math.cos(a) * .42, Math.sin(a) * .42, 0, '#eaffd6', {rz: a - Math.PI / 2, sz: .6}); } st.gem(0, 0, 0, .34, '#f7ffe9', {sz: .7}); const m = lamp(st, r, x, y + 6.7, z, .9); const or = new Bag(); or.ring(0, 0, 0, 1.25, .035, '#a8ffb0'); const om = add(or, true, x, y + 6.7, z); spinners.push(t => { m.rotation.y = t * .7; m.position.y = om.position.y = y + 6.7 + Math.sin(t) * .12; om.rotation.set(1.2 + Math.sin(t * .4) * .3, t * .5, 0); });
      for (let i = 0; i < 3; i++){ const q = new Bag(); q.gem(0, 0, 0, .13, '#f4ffe6').add(new T.ConeGeometry(.09, 2.4, 6), 0, 1.25, 0, '#6fd48a', {to: '#1c3a2c'}); const s = add(q, true); s.rotation.z = -.7; spinners.push(t => { const u = (t * .13 + i * .37) % 1; s.visible = u < .5; const w = u * 2; s.position.set(x - 7 + i * 5 + (w - 1) * 7, y + .6 + (1 - w) * 9, z - 4 - i); s.scale.setScalar(Math.min(1, w * 4, (1 - w) * 6) + .01); }); }
    },
    (b, g, x, y, z, r) => {                                                                            // Driftwood Quay: a sky ship, nearly ready to sail
      const W1 = '#8c5a33', W2 = '#a56d3f', W3 = '#6d4326'; for (const sx of [-2.2, -.7, .8, 2.2]) for (const sz of [-1, 1]) b.cyl(x + sx, y, z + sz * 1.05, .09, .12, 1.5, 6, '#5f4630', {rx: sz * .2}); 
      for (let i = 0; i < 6; i++){ const k = i / 5, L = 3.6 + k * 2.6, D = .5 + Math.sqrt(k) * 1.6; b.box(x + k * .15, y + .9 + i * .3, z, L, .29, D, i === 5 ? W3 : i % 2 ? W1 : W2); b.add(new T.ConeGeometry(D * .5, 1 + k * .5, 4), x + k * .15 + L / 2 + .45 + k * .2, y + 1.05 + i * .3, z, i === 5 ? W3 : i % 2 ? W1 : W2, {rz: -Math.PI / 2, sx: .4 / Math.max(.3, D * .7)}); } b.box(x - 2.4, y + 2.7, z, 1.5, .8, 2, W2).box(x - 2.4, y + 3.5, z, 1.7, .12, 2.2, W3); for (const k of [-.5, 0, .5]) g.box(x - 2.4 + k * .9, y + 2.92, z + 1.01, .26, .32, .03, '#ffd98a');
      for (let i = 0; i < 8; i++) b.box(x - 1.3 + i * .55, y + 2.7, z + .95, .07, .34, .07, W3).box(x - 1.3 + i * .55, y + 2.7, z - .95, .07, .34, .07, W3); b.box(x + .6, y + 3.02, z + .95, 4, .07, .09, W2).box(x + .6, y + 3.02, z - .95, 4, .07, .09, W2);
      b.cyl(x - .5, y + 2.7, z, .08, .13, 4.7, 7, W3).cyl(x + 1.7, y + 2.7, z, .07, .11, 3.7, 7, W3).cyl(x + 3.9, y + 2.7, z, .04, .08, 1.9, 6, W3, {rz: -1.1});
      const sail = (w, h, px, py, ph) => { const G = new T.PlaneGeometry(w, h, 8, 6), base = G.attributes.position.array.slice(), sm = new T.Mesh(G, new T.MeshStandardMaterial({color: '#f7ead0', side: T.DoubleSide, roughness: 1})); sm.castShadow = true; put(sm, x + px, y + py, z + .1); b.box(x + px, y + py + h / 2, z, w + .3, .08, .08, W3).box(x + px, y + py - h / 2 - .06, z, w + .1, .07, .07, W3); spinners.push(t => { const P = G.attributes.position; for (let i = 0; i < P.count; i++){ const u = base[i * 3] / w + .5, v = base[i * 3 + 1] / h + .5; P.setZ(i, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * (.5 + .12 * Math.sin(t * 1.3 + ph)) ); } P.needsUpdate = true; }); }; sail(2.1, 1.7, -.5, 5.9, 0); sail(1.6, 1.3, 1.7, 5.1, 1.7);
      const fl = new Bag(); fl.box(.45, 0, 0, .9, .42, .03, '#e0562b'); const fm = add(fl, false, x - .5, y + 7.05, z); spinners.push(t => fm.rotation.y = Math.sin(t * 1.9) * .35); const e = new Bag(); for (const lx of [-3.1, 3.25]) e.ball(lx, 0, 1.05, .17, '#ffcf7a', {fine: 1}); lamp(e, r, x, y + 3.5, z, .8);
      for (let i = 0; i < 3; i++) b.box(x + 3.4, y + i * .16, z + 1.9, 1.9, .15, .4, i % 2 ? W2 : W1, {ry: i * .25});
    },
    (b, g, x, y, z, r) => {                                                                            // The Summit: the last stair, right under the Great Well
      z -= 1.6; for (let i = 0; i < 9; i++){ const w = 7.4 - i * .78, d = 4.8 - i * .46; b.box(x + Math.sin(i * 2.1) * .14, y + i * .72, z - .2, w, .72, d, i < 2 ? '#b9c8e0' : i % 2 ? '#e6eef9' : '#f8fbff', {ry: Math.sin(i * 1.7) * .05}); } for (let i = 0; i < 14; i++) b.box(x, y, z + 2.55 - i * .24, 1.2, .46 * (i + 1), .3, '#a9bbd9');
      const e = new Bag(); e.ring(0, 0, 0, 1.25, .13, '#ffcf5a'); const m = lamp(e, r, x, y + 8.1, z, .9), d = new T.Mesh(new T.CircleGeometry(1.2, 36), ringM('#ff8a2a')); put(d, x, y + 8.1, z); spinners.push(t => { m.rotation.z = t * .4; });
    }
  ];
  function I3(){ const I = ISL[3]; let y = I.y + 9; while (!MAPW.cells.get(K(I.x, y))) y--; return y + 1; }                                  // where the canal runs off the island
  ISL.forEach((I, r) => {
    const b = new Bag(), g = new Bag(); for (const q of cells) if (q.r === r && q.block === 'prop') PROP[r](b, g, q.x + .5, q.h, q.y + .5, rnd2(q.x, q.y, 1), rnd2(q.x, q.y, 9) * (r === 8 && q.y > I.y ? .3 : 1));
    LANDMARK[r](b, g, I.x + .5 + LANDX(r), I.h, I.y - 5, r); scene.add(b.mesh()); if (g.p.length) scene.add(g.mesh(true));
  });
  /* bridges: a low wall with lamp posts every few steps */
  { const b = new Bag(), g = new Bag();
    for (const q of cells) if (q.kind === 'bridge' && q.side){
      const ox = q.ax ? q.side * .42 : 0, oz = q.ax ? 0 : q.side * .42, x = q.x + .5 + ox, z = q.y + .5 + oz; b.box(x, q.h, z, q.ax ? .12 : 1, .16, q.ax ? 1 : .12, '#cdbd9d');
      if (q.s % 4 === 2){ b.box(x, q.h, z, .2, .75, .2, '#b9a683').box(x, q.h + .75, z, .28, .06, .28, '#8f7c5c'); g.box(x, q.h + .81, z, .16, .2, .16, '#ffe2a0'); b.box(x, q.h + 1.01, z, .26, .06, .26, '#8f7c5c'); lamps.push([x, q.h + .9, z]); }
      if (q.s % 6 === 3) b.box(q.x + .5, q.h - 1.1, q.y + .5, .34, .7, .34, '#b5a68d');
    }
    /* signposts at the crossings: which island is which way */
    CROSS.forEach((c, i) => { const x = 2.5, z = c.y + 2.5; b.cyl(x, c.h, z, .07, .09, 2.5, 6, '#7a5a3a').cyl(x, c.h, z, .3, .34, .14, 8, '#b9a683').ball(x, c.h + 2.6, z, .13, '#e0ac3a');
      [[i * 2 + 1, 1, 2.15], [i * 2 + 2, -1, 1.42]].forEach(([r, s, up]) => {
        const w = 3.1, sh = new T.Shape(); sh.moveTo(-.4, -.32); sh.lineTo(w - .5, -.32); sh.lineTo(w, 0); sh.lineTo(w - .5, .32); sh.lineTo(-.4, .32);
        const m = new T.Mesh(new T.ExtrudeGeometry(sh, {depth: .1, bevelEnabled: false}), new T.MeshStandardMaterial({color: '#8c6238', roughness: .9})); m.position.set(x, c.h + up, z - .05); m.scale.x = s; if (s < 0) m.material.side = T.DoubleSide; m.castShadow = true; scene.add(m);
        const pic = () => cnv(512, 110, (g, W, H) => { g.fillStyle = '#ffeec4'; g.font = '700 46px "Cinzel", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 46; const s = api.sections[r].name; while (g.measureText(s).width > W - 20 && f > 20) g.font = `700 ${--f}px "Cinzel", Georgia, serif`; g.fillText(s, W / 2, H / 2 + 3); });
        const t = new T.CanvasTexture(pic()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (document.fonts && document.fonts.load) document.fonts.load('700 46px "Cinzel"').then(() => { t.image = pic(); t.needsUpdate = true; }).catch(() => {});
        for (const f of [1, -1]){ const p = new T.Mesh(new T.PlaneGeometry(2.7, .58), new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false})); p.position.set(x + s * 1.12, c.h + up, z + f * .07); if (f < 0) p.rotation.y = Math.PI; scene.add(p); } }); });
    scene.add(b.mesh()); scene.add(g.mesh(true)); }


  /* ---------- wells: dark swirling holes until you beat them, then a plate of gold with a pillar of light ---------- */
  const goldC = cnv(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#f7d874'); q.addColorStop(.35, '#c99a2e'); q.addColorStop(.6, '#f1c95a'); q.addColorStop(1, '#a87718'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++){ g.fillStyle = `rgba(${Math.random() < .5 ? '255,240,170' : '110,70,5'},.07)`; g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 1); } });
  const goldT = new T.CanvasTexture(goldC), gi = new Image(); goldT.colorSpace = T.NoColorSpace;
  gi.onload = () => { try { const k = gi.naturalWidth / 900, t = cnv(256, 256, (g, w, h) => g.drawImage(gi, 30 * k, 320 * k, 400 * k, 400 * k, 0, 0, w, h)); t.getContext('2d').getImageData(0, 0, 1, 1); goldT.image = t; goldT.needsUpdate = true; } catch (e) {} }; gi.src = 'img/gold.webp';
  const drawNums = () => cnv(1536, 1536, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 15; g.font = '800 74px "Baloo 2", "Arial Rounded MT Bold", sans-serif'; for (let n = 0; n < 144; n++){ const x = n % 12 * 128 + 64, y = (n / 12 | 0) * 128 + 69; g.strokeStyle = '#0f0'; g.strokeText(n + 1, x, y); g.fillStyle = '#ff0'; g.fillText(n + 1, x, y); } });      // red = the number, green = the number and a dark edge round it
  const numT = new T.CanvasTexture(drawNums()); numT.colorSpace = T.NoColorSpace; numT.anisotropy = 8; numT.flipY = false; if (document.fonts && document.fonts.load) document.fonts.load('800 74px "Baloo 2"').then(() => { numT.image = drawNums(); numT.needsUpdate = true; }).catch(() => {});
  const N = MAPW.pads.size, padPos = [], aNum = new Float32Array(N), aLit = new Float32Array(N), aCol = new Float32Array(N * 3), aPos = new Float32Array(N * 3); let pi = 0; const padIdx = {};
  for (const [k, n] of MAPW.pads){ const [x, y] = k.split(',').map(Number), r = n / PER | 0, c = C(r === LASTI ? '#4aa3ff' : api.sections[r].col); padIdx[n] = pi; padPos[pi] = V(x + .5, ISL[r].h, y + .5); aNum[pi] = n; aLit[pi] = api.done(n) ? 1 : 0; aPos.set([x + .5, ISL[r].h, y + .5], pi * 3); aCol.set([c.r, c.g, c.b], pi * 3); pi++; }
  const igeo = base => { const g = new T.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.setAttribute('aNum', new T.InstancedBufferAttribute(aNum, 1)); g.setAttribute('aLit', new T.InstancedBufferAttribute(aLit, 1).setUsage(T.DynamicDrawUsage)); g.setAttribute('aCol', new T.InstancedBufferAttribute(aCol, 3)); g.setAttribute('aPos', new T.InstancedBufferAttribute(aPos, 3)); g.instanceCount = N; return g; };
  const padU = {uT: time, uR: {value: new T.Vector2(1, 0)}, uN: {value: numT}, uG: {value: goldT}, uFog: {value: HAZE}, uF: {value: new T.Vector2(34, 150)}}, padG = igeo(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const padM = new T.Mesh(padG, new T.ShaderMaterial({uniforms: padU, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute float aNum,aLit;attribute vec3 aCol,aPos;varying vec2 u;varying float vN,vL,vD;varying vec3 vC,vW;void main(){u=uv;vN=aNum+.01;vL=aLit;vC=aCol;vec3 p=position;p.y+=.012+.05*sin(3.1416*aLit);vec4 w=vec4(p+aPos,1.);vW=w.xyz;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uT;uniform vec2 uR;uniform sampler2D uN,uG;uniform vec3 uFog;uniform vec2 uF;varying vec2 u;varying float vN,vL,vD;varying vec3 vC,vW;${NOISE}
      void main(){vec2 p=u*2.-1.;p.y=-p.y;vec2 q=abs(p);float e=max(q.x,q.y);
        vec2 at=vec2(mod(vN,12.),floor(vN/12.));vec2 nq=u-.5;nq=vec2(nq.x*uR.x+nq.y*uR.y,nq.y*uR.x-nq.x*uR.y)+.5;vec2 nt=texture2D(uN,(at+vec2(nq.x,1.-nq.y))/12.).rg;float num=nt.r;
        float cr=fbm(p*5.+vN*3.);float jag=.80+.10*(cr-.5);                         /* the unbeaten well: a broken rim round a turning hole */
        vec3 rimc=mix(vec3(.13,.12,.17),vec3(.30,.28,.36),cr)*(.75+.5*smoothstep(.2,.8,fbm(p*9.+vN)));float ck=smoothstep(.035,.0,abs(fbm(p*3.4+vN*7.)-.5));rimc=mix(rimc,vC*1.25,ck*.9);
        float r=length(p),a=atan(p.y,p.x);float sw=fbm(vec2(a*1.6+r*5.5-uT*.9,r*3.2+vN));float sw2=.5+.5*sin(a*3.+r*11.-uT*2.1+sw*3.);
        vec3 h=mix(vec3(.01,.0,.03),vC*(.55+.65*sw2),smoothstep(.22,.72,r)*smoothstep(.25,.75,sw+.22*sw2));h+=vC*1.1*exp(-pow((r-.74)*9.,2.))*(.55+.45*sin(uT*1.7+vN));
        vec3 dark=mix(h,rimc,smoothstep(jag-.02,jag+.02,e));dark=mix(dark,vec3(0.),smoothstep(.62,.15,r)*.55);dark=mix(dark,vec3(.01,.0,.03),smoothstep(.3,.7,nt.g)*.85);dark=mix(dark,vec3(1.),smoothstep(.35,.6,num));
        vec3 g=texture2D(uG,u*.8+vec2(hs(vec2(vN,1.)),hs(vec2(2.,vN)))*.2).rgb;g=mix(vec3(.95,.66,.20),pow(g,vec3(1.25))*1.5,.6);float gl=smoothstep(.06,.0,abs(fract((p.x+p.y)*.18-uT*.11+vN*.13)-.5));g+=gl*.35;
        g=mix(g,vec3(.16,.09,.01),smoothstep(.80,.83,e)*(1.-smoothstep(.86,.89,e))*.8);g=mix(g,vec3(.23,.15,.0)*.3,smoothstep(.35,.6,num));
        vec3 c=mix(dark,g,smoothstep(.45,.55,vL));c+=vec3(1.,.85,.4)*sin(3.1416*clamp(vL,0.,1.))*1.3;
        float al=1.-smoothstep(.955,.985,e);c=mix(c,uFog*.9,smoothstep(uF.x,uF.y,vD));gl_FragColor=vec4(c,al);}`})); padM.frustumCulled = false; padM.renderOrder = 1; scene.add(padM);
  /* light standing over the wells: tall and gold when beaten, a low murky glow in the island's colour when not */
  const beamM = new T.Mesh(igeo(new T.CylinderGeometry(.36, .36, 1, 14, 1, true).translate(0, .5, 0)), new T.ShaderMaterial({uniforms: padU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `attribute float aNum,aLit;attribute vec3 aCol,aPos;varying float vY,vL,vN,vF,vD;varying vec3 vC;varying vec2 u;void main(){u=uv;vY=position.y;vL=aLit;vN=aNum;vC=aCol;vec3 p=position;p.y*=mix(.9,3.4,aLit)*(1.+2.*sin(3.1416*aLit));p.xz*=1.+.25*position.y;vec4 w=vec4(p+aPos,1.);vec3 n=normalize(vec3(position.x,0.,position.z));vF=pow(abs(dot(n,normalize(cameraPosition-w.xyz))),1.5);vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uT;uniform vec2 uF;varying float vY,vL,vN,vF,vD;varying vec3 vC;varying vec2 u;${NOISE} void main(){float s=.55+.6*ns(vec2(u.x*14.+vN,vY*3.-uT*mix(-.5,.8,vL)));float a=pow(1.-vY,1.6)*vF*s*mix(.42,.5,vL);vec3 c=mix(vC,vec3(1.,.55,.10),vL);gl_FragColor=vec4(c*a*(1.-smoothstep(uF.x,uF.y,vD)),1.);}`})); beamM.frustumCulled = false; beamM.renderOrder = 3; scene.add(beamM);

  /* ---------- the cube you roll: black glass with rainbow edges ---------- */
  const cube = new T.Group(), body = new T.Mesh(new T.BoxGeometry(.97, .97, .97), new T.MeshStandardMaterial({color: '#050507', roughness: .22, metalness: .4})); body.castShadow = true; cube.add(body);
  { const e = new Bag(), h = .485, w = .035; for (const s of [-1, 1]) for (const t of [-1, 1]){ e.add(new T.BoxGeometry(.97 + w, w, w), 0, s * h, t * h, '#fff'); e.add(new T.BoxGeometry(w, .97 + w, w), s * h, 0, t * h, '#fff'); e.add(new T.BoxGeometry(w, w, .97 + w), s * h, t * h, 0, '#fff'); }
    const m = e.mesh(true); m.material = new T.ShaderMaterial({uniforms: U, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform float uT;void main(){float h=p.x*.45+p.y*.6+p.z*.75+uT*.12;vec3 c=.55+.45*cos(6.2832*(h+vec3(0.,.33,.67)));gl_FragColor=vec4(c*1.5,1.);}'}); cube.add(m); }
  scene.add(cube); const cubeLight = new T.PointLight('#a9d8ff', 3, 5); scene.add(cubeLight);

  /* ---------- dust, birds, drifting rocks, cubes streaming up into the Great Well ---------- */
  const MOTES = 420, mp = new Float32Array(MOTES * 3), ms = new Float32Array(MOTES), mc = new Float32Array(MOTES * 3);
  for (let i = 0; i < MOTES; i++){ const r = i % ISL.length, a = Math.random() * 7, d = Math.sqrt(Math.random()) * 10, c = C(['#fff6c8', '#ffe0a0', '#e6dcff', '#c9fff6', '#c79bff', '#ffd58a', '#ffc2e6', '#ffa05c', '#8fa4ff', '#a8ffb0', '#ffb067', '#ffffff'][r]); mp.set([ISL[r].x + Math.cos(a) * d, ISL[r].h + Math.random() * 6, ISL[r].y + Math.sin(a) * d], i * 3); ms[i] = Math.random(); mc.set([c.r, c.g, c.b], i * 3); }
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(mp, 3)); mg.setAttribute('s', new T.BufferAttribute(ms, 1)); mg.setAttribute('c', new T.BufferAttribute(mc, 3));
  const motes = new T.Points(mg, new T.ShaderMaterial({uniforms: {uT: time, uP: {value: 400}}, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float s;attribute vec3 c;uniform float uT,uP;varying vec3 vc;varying float a;void main(){vec3 p=position;float t=uT*(.12+.1*s)+s*40.;p.x+=sin(t*1.7+s*20.)*1.2;p.z+=cos(t*1.3+s*31.)*1.2;p.y+=mod(t,6.)-2.;a=sin(3.1416*mod(t,6.)/6.);vc=c;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(14.,uP*(.05+.06*s)/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 vc;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vc*smoothstep(.5,.0,d)*a*.8,1.);}'})); motes.frustumCulled = false; scene.add(motes);
  const islets = []; for (let i = 0; i < 30; i++){ const b = new Bag(), s = 1 + rnd2(i, 3) * 2.4, c = ISL[i % ISL.length].rock, g = ISL[i % ISL.length].ground[0]; b.cyl(0, 0, 0, s, s * .92, .35, 7, g).cyl(0, -s * .7, 0, s * .92, s * .55, s * .7, 7, c).cyl(0, -s * 1.7, 0, s * .55, .1, s, 6, c); if (i % 3 === 0) b.add(new T.ConeGeometry(.5, 1.4, 6), 0, 1, 0, '#5fa36a'); const m = b.mesh(); m.castShadow = false; let x, z, k = 0; do { x = -75 + rnd2(i, 7 + k) * 160; z = 25 - rnd2(i, 90 + k) * 206; k++; } while (k < 20 && cells.some(q => Math.hypot(q.x - x, q.y - z) < s + 5)); put(m, x, -3 + rnd2(i, 5) * 9, z); islets.push([m, m.position.y, rnd2(i, 6) * 6]); }
  const birdG = new T.BufferGeometry(); birdG.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.18, 0, 0, .22, -.75, .05, .05, 0, 0, -.18, .75, .05, .05, 0, 0, .22], 3)); const birds = []; for (let i = 0; i < 16; i++){ const m = new T.Mesh(birdG.clone(), new T.MeshBasicMaterial({color: '#ffffff', side: T.DoubleSide})); scene.add(m); birds.push(m); }
  const S9 = ISL[LASTI], strN = 90, stream = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({color: '#1a1622', roughness: .4, emissive: '#ff7a20', emissiveIntensity: .25}), strN); stream.frustumCulled = false; scene.add(stream);
  const trail = []; const trailM = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({color: '#ffffff', transparent: true, blending: T.AdditiveBlending, depthWrite: false}), 220); trailM.frustumCulled = false; trailM.setColorAt(0, C('#fff')); trailM.count = 0; scene.add(trailM);      // sparks: flying, and wells turning gold
  const spark = (p, v, life, s, col, g = 0) => { if (trail.length < 220) trail.push({p: p.clone(), v, t: life, life, s, c: C(col), g}); };

  const wrap = canvas.parentElement, storyEl = wrap.querySelector('#bxstory');
  /* ---------- the ending: light streams from the islands into the Great Well, and arches of light join the islands again ---------- */
  const archM = new T.ShaderMaterial({uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT,uH;void main(){float g=smoothstep(.9,1.,uH);float grow=smoothstep(u.x-.08,u.x,g*1.08);float s=.45+.55*pow(.5+.5*sin(u.x*34.-uT*2.2),3.);gl_FragColor=vec4(mix(vec3(1.,.62,.22),vec3(1.,.93,.7),s)*s*grow*.9*sin(3.1416*u.x),1.);}'}), arches = new T.Group(); scene.add(arches);
  { const J = [[0, 1], [0, 2]]; for (let i = 1; i < LASTI; i += 2){ J.push([i, i + 1]); if (i + 2 < LASTI) J.push([i, i + 2], [i + 1, i + 3]); else J.push([i, LASTI], [i + 1, LASTI]); }
    for (const [a, b] of J){ const A = ISL[a], B = ISL[b], p = V(A.x + .5, A.h + .5, A.y - 1), q = V(B.x + .5, B.h + .5, B.y - 1), m = p.clone().add(q).multiplyScalar(.5); m.y += 15; for (const [th, o] of [[.2, 0], [.1, .5]]) arches.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p, m.clone().add(V(0, o * 3, 0)), q), 36, th, 5), archM)); } }
  const FLOW = 1500, fpos = new Float32Array(FLOW * 3), fsiz = new Float32Array(FLOW), fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fpos, 3).setUsage(T.DynamicDrawUsage)); fg.setAttribute('s', new T.BufferAttribute(fsiz, 1).setUsage(T.DynamicDrawUsage));
  const flow = new T.Points(fg, new T.ShaderMaterial({uniforms: {uP: {value: 400}}, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float s;uniform float uP;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float d=-m.z;a=smoothstep(4.,16.,d)*step(.001,s);gl_PointSize=clamp(uP*s/d,2.,26.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=exp(-d*d*5.)-.007;if(k<0.)discard;gl_FragColor=vec4(mix(vec3(1.,.45,.08),vec3(1.,.86,.5),exp(-d*d*16.))*k*a*.85,1.);}'})); flow.frustumCulled = false; flow.visible = false; flow.renderOrder = 6; scene.add(flow);
  const smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  function moveFlow(t, a, b){                                                                         // a = how many have set off, b = how many are home
    flow.visible = a > 0 && b < 1; if (!flow.visible) return; const p0 = V(), p1 = V(), p2 = V();
    for (let i = 0; i < FLOW; i++){ const r = i % ISL.length, I = ISL[r], P = I.pads[(i / ISL.length | 0) % PER], k = (t * .13 + rnd2(i, 3)) % 1, on = rnd2(i, 8) < a && rnd2(i, 5) > b, u = k * k * (1.7 - .7 * k), sd = I.x ? Math.sign(I.x) : (r ? 1 : -1) * .4;
      p0.set(I.x + P[0] + .5, I.h + .3, I.y + P[1] + .5); p1.set(sd * (26 + r * 2) + Math.sin(i) * 1.6, 34 + r * 2 + Math.cos(i * 1.7) * 1.6, I.y - 40 - r * 3); p2.copy(WELL); p0.multiplyScalar((1 - u) * (1 - u)).addScaledVector(p1, 2 * u * (1 - u)).addScaledVector(p2, u * u); p0.x += Math.sin(u * 9 + t + r) * .9 * Math.sin(u * 3.14); p0.toArray(fpos, i * 3); fsiz[i] = on ? (.7 + rnd2(i, 2) * .8) * Math.min(1, k * 12) * (.6 + u * .7) * Math.min(1, (1 - k) * 14) : 0; }
    fg.attributes.position.needsUpdate = fg.attributes.s.needsUpdate = true; flow.material.uniforms.uP.value = H * ratio;
  }
  /* what is said when an island shines again */
  const TALE = ['The old lighthouse turns once more, and somewhere far off, somebody sees it.', 'In the quarry the hammers lie still. The stone has started to mend itself.', 'Something heavy walked down the Titan’s Stair tonight, and it was humming.', 'The tide remembers the way in, and the way out again.', 'For the first time in an age, the mirrors show only what is there.', 'Every bridge on the island swings open at once, just to stretch.', 'Two halves of one island lean a little closer together.', 'The fires on the two spires nod to each other like old friends.', 'The last stone is on the tower. Nobody can remember who put it there.', 'The star over Starfall burns brighter. It was only waiting for company.', 'A sail fills on Driftwood Quay, though there is no wind at all.', 'From the Summit the whole world is in sight, every island of it alight.'];
  let sayT = 0; function say(s, ms = 6500){ clearTimeout(sayT); storyEl.textContent = s; storyEl.classList.remove('on'); storyEl.style.animationDuration = ms + 'ms'; void storyEl.offsetWidth; storyEl.classList.add('on'); sayT = setTimeout(() => { storyEl.classList.remove('on'); storyEl.style.animationDuration = ''; }, ms); }
  let end = null; const FILM = {dur: 41000, eye: [[9, 13, 24], [13, 17, -8], [-15, 21, -52], [13, 22, -98], [3, 21, -134], [2.5, 24, -146], [2.5, 27, -146], [2.5, 38, -112], [2.5, 50, -60], [2.5, 62, 6], [2.5, 72, 56]].map(p => V(...p)), look: [[0, 3, -10], [2, 6, -50], [2, 10, -100], [2, 20, -170], [2.5, 26, -275], [2.5, 29, -275], [2.5, 30, -275], [2.5, 26, -250], [2, 20, -200], [2, 10, -150], [2, 6, -128]].map(p => V(...p)),
    lines: [[.02, 'One hundred and forty-four wells, and every one of them is full.'], [.2, 'All the light they ever drank begins to climb home.'], [.38, 'It pours into the Great Well, more and more of it…'], [.53, '…until, for the first time, the Well has had enough.'], [.7, 'Where there was only hunger, there is a morning.'], [.86, 'The Shattered Isles are whole again. And the obelisk can rest.']]};
  const cEye = new T.CatmullRomCurve3(FILM.eye, false, 'centripetal'), cLook = new T.CatmullRomCurve3(FILM.look, false, 'centripetal'), flashEl = document.createElement('div'); flashEl.className = 'bx-flash'; wrap.append(flashEl);
  function stepEnd(now){                                                                              // moves the ending along; true while it has the camera
    if (!end) return false; const u = Math.min(1, (now - end.t0) / FILM.dur); while (end.n < FILM.lines.length && u >= FILM.lines[end.n][0]) say(FILM.lines[end.n++][1], 6300);
    const v = u < .5 ? u * 1.0 : u < .7 ? .5 + (u - .5) * .55 : .61 + (u - .7) * 1.3, w = v * .92 + .08 * smooth(0, 1, v); eye.copy(cEye.getPoint(Math.min(1, w))); look.copy(cLook.getPoint(Math.min(1, w)));
    heal.value = u < .5 ? 0 : u < .7 ? smooth(.5, .69, u) * .8 : .8 + .2 * smooth(.695, .9, u); moveFlow(now / 1000, smooth(.17, .4, u), smooth(.5, .66, u));
    if (!end.fl && u > .688){ end.fl = 1; flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); api.sound('region'); setGlow(); } if (u >= 1) stopEnd(); return true;
  }
  function stopEnd(){ if (!end) return; const cb = end.cb; end = null; heal.value = 1; flow.visible = false; clearTimeout(sayT); storyEl.classList.remove('on'); storyEl.style.animationDuration = ''; zoom = zoomTo = 1; pan.set(0, 0, 0); rot = rotTo = rotV = 0; tilt = tiltTo = 0; region = -1; if (cb) cb(); }

  /* ---------- names over the islands (seen from far away) ---------- */
  const labels = ISL.map((I, r) => { const m = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(cnv(2, 2, () => {})), transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false})); m.position.set(I.x + .5, I.h + 9, I.y - 3); m.renderOrder = 20; scene.add(m); return m; });
  function paintLabels(){ labels.forEach((m, r) => { const n = [...Array(PER).keys()].filter(j => api.done(r * PER + j)).length, c = cnv(760, 170, (g, w) => { g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,14,40,.85)'; g.font = '700 64px "Cinzel", Georgia, serif'; g.lineWidth = 16; g.strokeText(api.sections[r].name, w / 2, 66); g.fillStyle = n === PER ? '#ffdf7a' : '#fff'; g.fillText(api.sections[r].name, w / 2, 66); const s = n === PER ? `All ${PER} Completed` : `Levels ${r * PER + 1}-${r * PER + PER}  ·  ${n} Completed`; g.font = '700 44px "Baloo 2", sans-serif'; g.lineWidth = 13; g.strokeText(s, w / 2, 122); g.fillStyle = '#d7e6ff'; g.fillText(s, w / 2, 122); }); m.material.map.dispose(); m.material.map = new T.CanvasTexture(c); m.material.map.colorSpace = T.SRGBColorSpace; m.material.map.generateMipmaps = true; m.material.map.anisotropy = 4; m.material.needsUpdate = true; }); }

  /* ---------- camera ---------- */
  let W = 900, H = 560, zoom = .12, zoomTo = .12, focus = null, on = false, intro = null, lastNow = 0, region = -1, slow = 0, fc = 0;
  const nameEl = wrap.querySelector('#bxname'), YAW = .22, pan = V(), CEN = V(0, 4, -66), look = V(), eye = V(), a1 = V(), a2 = V();
  let rot = 0, rotTo = 0, rotV = 0, tilt = 0, tiltTo = 0, drag = null;                 // how far you have turned and tilted the view, and a drag in progress
  function place(f, now){
    const YW = YAW + rot;
    const z = zoom, near = Math.min(1, z / .5), far = Math.max(0, (z - .5) / .5), s = near * near * (3 - 2 * near);
    const d = 9.6 + s * 22, pitch = Math.max(.12, Math.min(1.45, .43 + s * .43 + tilt));                                                    // close: low enough to see the sky; further out: more from above
    eye.set(f.x - Math.sin(YW) * d * Math.cos(pitch), f.y + d * Math.sin(pitch) + .6, f.z + Math.cos(YW) * d * Math.cos(pitch)); look.set(f.x + Math.sin(YW) * (3 - s * 2.8), f.y + 1.9 - s * 1.4, f.z - Math.cos(YW) * (3.6 - s * 3.2));
    if (far > 0){ const u = far * far * (3 - 2 * far), D = 160, p = Math.max(.2, Math.min(1.5, .7 + tilt)); a1.set(CEN.x - Math.sin(rot) * D * Math.cos(p), D * Math.sin(p), CEN.z + Math.cos(rot) * D * Math.cos(p)); a2.copy(CEN); eye.lerp(a1, u); look.lerp(a2, u); }
    eye.add(pan); look.add(pan);
    if (intro){ const t = Math.min(1, (now - intro.t0) / intro.dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, p = 1 - e; a1.set(2 + 16 * Math.sin(p * 2.2), 26 + 26 * p, -88 * p + f.z + 9); a2.set(2.5, 26, -214); eye.lerp(a1, Math.min(1, p * 1.25)); look.lerp(a2, p); if (t >= 1) endIntro(); }
    const film = stepEnd(now), zz = film ? Math.max(.75, z) : z; cam.position.copy(eye); cam.lookAt(look);
    const f0 = 34 + zz * 170, f1 = 150 + zz * 330; scene.fog.near = f0; scene.fog.far = f1; padU.uF.value.set(f0, f1);
  }
  /* where a point of the screen is on the ground (never further off than the haze, so dragging near the horizon stays calm) */
  const gp = V(), gd = V();
  function groundAt(mx, my, y, out){ const b = canvas.getBoundingClientRect(); gp.set((mx - b.left) / b.width * 2 - 1, -((my - b.top) / b.height) * 2 + 1, .5).unproject(cam).sub(cam.position).normalize(); const mxd = 26 + zoom * 240, t = gp.y < -.02 ? Math.min(mxd, (cam.position.y - y) / -gp.y) : mxd; return out.copy(cam.position).addScaledVector(gp, t); }
  function keepIn(){ const u = Math.max(0, zoom - .5) * 2, bx = (focus ? focus.x : 0) * (1 - u), bz = (focus ? focus.z : 0) * (1 - u) + CEN.z * u; pan.x = Math.max(-42 - bx, Math.min(42 - bx, pan.x)); pan.z = Math.max(-166 - bz, Math.min(18 - bz, pan.z)); pan.y = 0; }
  function endIntro(){ if (!intro) return; intro = null; clearTimeout(sayT); storyEl.classList.remove('on'); storyEl.textContent = ''; region = -1; }
  function showName(r, extra){
    if (r < 0) return; const n = [...Array(PER).keys()].filter(j => api.done(r * PER + j)).length, id = [...new Set([api.ideas[r * 2].name, api.ideas[r * 2 + 1].name])].join('  ·  ');
    nameEl.innerHTML = `<b></b><span></span><em></em>`; nameEl.children[0].textContent = api.sections[r].name; nameEl.children[1].textContent = extra || id || `Levels ${r * PER + 1}-${r * PER + PER}`; nameEl.children[2].textContent = `${n} of ${PER} Completed`; nameEl.style.setProperty('--rc', api.sections[r].col);
    nameEl.classList.remove('on'); void nameEl.offsetWidth; nameEl.classList.add('on');
  }
  /* ---------- one frame ---------- */
  const tmpQ = new T.Quaternion(), ax = V(), lit = [];
  const DV = {R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1]};
  function draw(now, q, an){
    const dt = Math.min(.08, (now - lastNow) / 1000 || .016); lastNow = now; time.value = now / 1000 % 3600; const t = time.value;
    const hh = (x, y) => MAPW.h(x, y); let px = q[2] + .5, pz = q[3] + .5, py = hh(q[2], q[3]) + .5; cube.quaternion.identity();
    if (an){
      const u = Math.min(1, (now - an.t0) / an.dur);
      if (an.phase === 'roll' || an.phase === 'bump'){
        const [dx, dy] = DV[an.d], f = an.phase === 'roll' ? (an.from ? an.from.p[0] : q) : q, th = an.phase === 'roll' ? (u * u * (3 - 2 * u)) * Math.PI / 2 : Math.sin(u * Math.PI) * .13, h0 = hh(f[2], f[3]), h1 = an.phase === 'roll' ? hh(f[2] + dx, f[3] + dy) : h0;
        ax.set(dy, 0, -dx); tmpQ.setFromAxisAngle(ax, th); cube.quaternion.copy(tmpQ); const s = Math.SQRT1_2, b = Math.PI * .75 - th;                           // turns about its bottom edge
        const along = .5 + Math.cos(b) * s, up = Math.sin(b) * s; px = f[2] + .5 + dx * along; pz = f[3] + .5 + dy * along; py = h0 + (h1 - h0) * u + up;
      } else if (an.phase === 'fly'){
        const a = an.from, b = an.to, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, D = Math.hypot(a[2] - b[2], a[3] - b[3]); px = a[2] + (b[2] - a[2]) * e + .5; pz = a[3] + (b[3] - a[3]) * e + .5; py = hh(a[2], a[3]) + (hh(b[2], b[3]) - hh(a[2], a[3])) * e + .5 + Math.sin(u * Math.PI) * (4 + D * .14);
        cube.quaternion.setFromEuler(new T.Euler(e * Math.PI * 4, 0, e * Math.PI * 2)); for (let i = 0; i < 3; i++) spark(V(px, py, pz), V((Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5), .7, .16, ['#8fe9ff', '#ffc2ff', '#fff3b0'][i]);
      }
    }
    cube.position.set(px, py, pz); cubeLight.position.set(px, py + 1.2, pz);
    const tgt = a1.set(px, py - .5, pz); if (!focus) focus = V().copy(tgt); focus.lerp(tgt, 1 - Math.pow(.0015, dt));
    zoom += (zoomTo - zoom) * (1 - Math.pow(.004, dt));
    { const e = 1 - Math.pow(.0006, dt); { const W0 = 7, x = rot - rotTo, c = rotV + W0 * x, q = Math.exp(-W0 * dt); rot = rotTo + (x + c * dt) * q; rotV = (rotV - c * W0 * dt) * q; } tilt += (tiltTo - tilt) * e; if (an && an.phase !== 'bump' && !drag) pan.multiplyScalar(Math.pow(.004, dt)); if (pan.lengthSq() < 1e-4) pan.set(0, 0, 0); }   // as soon as you roll, the view comes back to your cube
    place(focus, now); { const a = Math.round(rotTo / (Math.PI / 2)) * Math.PI / 2, w = padU.uR.value, k = 1 - Math.pow(.0005, dt); w.x += (Math.cos(a) - w.x) * k; w.y += (Math.sin(a) - w.y) * k; if (w.lengthSq() > .02) w.normalize(); }   // the numbers turn to face you
    sun.position.copy(focus).add(SUN); sun.target.position.copy(focus); sky.position.copy(cam.position); sea.position.x = cam.position.x; sea.position.z = cam.position.z; well.lookAt(cam.position);
    for (const s of spinners) s(t, dt); sunDir.value.copy(WELL).sub(cam.position).normalize();
    islets.forEach(([m, y, k]) => { m.position.y = y + Math.sin(t * .35 + k) * .7; m.rotation.y = Math.sin(t * .1 + k) * .4; });
    birds.forEach((m, i) => { const fl = i < 8 ? 0 : 1, a = t * .13 + fl * 2.4 + (i % 8) * .035, R = 34 + fl * 12; m.scale.setScalar(.6); m.position.set(focus.x + Math.cos(a) * R + ((i % 8) % 2 ? 1 : -1) * (i % 8) * .5, focus.y + 9 + fl * 5 + Math.sin(t + i) * .3, focus.z - 40 + Math.sin(a) * R * .6 + (i % 8) * .6); m.rotation.y = -a; const f = Math.sin(t * 9 + i) * .4, P = m.geometry.attributes.position; P.setY(2, f); P.setY(4, f); P.needsUpdate = true; });
    for (let i = 0; i < strN; i++){ const u = (t * .035 + i / strN) % 1, a = i * 2.4 + u * 9, r = 5.5 * (1 - u) + 1.5 + Math.sin(i * 7) * 1.2, s = (.16 + (i % 5) * .1) * (1 - u * .4), k = u * u; tmpQ.setFromEuler(new T.Euler(t + i, t * .7 + i, 0)); M.compose(a1.set((S9.x + .5) + (WELL.x - S9.x) * k + Math.cos(a) * r, S9.h + 9 + (WELL.y - S9.h - 9) * k + u * 6, S9.y - 6 + (WELL.z - S9.y) * k + Math.sin(a) * r), tmpQ, a2.set(s, s, s)); stream.setMatrixAt(i, M); } stream.instanceMatrix.needsUpdate = true;
    /* wells turning to gold */
    for (let i = lit.length - 1; i >= 0; i--){ const L = lit[i], u = (now - L.t0) / 900; if (u < 0) continue; if (!L.go){ L.go = 1; api.sound(L.full ? 'region' : 'light'); const p = padPos[L.i]; for (let k = 0; k < 46; k++){ const a = Math.random() * 7, v = .5 + Math.random() * 2; spark(p, V(Math.cos(a) * v, 2.5 + Math.random() * 5, Math.sin(a) * v), 1 + Math.random() * .6, .09 + Math.random() * .08, ['#ffd86b', '#fff2bf', '#ffab3d'][k % 3], 6); } if (L.full){ region = L.full - 1; showName(L.full - 1, 'The island shines again'); say(TALE[L.full - 1], 7500); setGlow(); } }
      aLit[L.i] = Math.min(1, u); if (u >= 1) lit.splice(i, 1); for (const m of [padM, beamM]) m.geometry.attributes.aLit.needsUpdate = true; }
    let n = 0; for (let i = trail.length - 1; i >= 0; i--){ const s = trail[i]; s.t -= dt; if (s.t <= 0){ trail.splice(i, 1); continue; } s.v.y -= s.g * dt; s.p.addScaledVector(s.v, dt); const k = s.s * s.t / s.life; M.compose(s.p, tmpQ.setFromEuler(new T.Euler(s.t * 5, s.t * 7, 0)), a2.set(k, k, k)); trailM.setMatrixAt(n, M); trailM.setColorAt(n, s.c); n++; } trailM.count = n; trailM.instanceMatrix.needsUpdate = true; if (trailM.instanceColor) trailM.instanceColor.needsUpdate = true;
    const lz = Math.max(0, Math.min(1, (zoom - .3) / .25)); labels.forEach((m, i) => { m.material.opacity = lz; m.visible = lz > .01 && !end; const s = Math.min(.29, 190 / H) * (1 - .24 * Math.max(0, (zoom - .5) * 2)); m.scale.set(s, s * 170 / 760, 1); });
    stream.visible = heal.value < .5; arches.visible = heal.value > .8; cube.visible = !end || heal.value < .8;
    if (!intro && !end){ const c = MAPW.cells.get(K(Math.floor(px), Math.floor(pz))), r = c ? c.r : -1; if (r >= 0 && r !== region && !(an && an.phase === 'fly')){ region = r; showName(r); } }
    ren.render(scene, cam);
    if (dt < .079 && document.visibilityState === 'visible' && fc++ > 40){ slow += ((dt > .026 ? 1 : 0) - slow) * .02; if (slow > .7 && ratio > .8){ ratio = Math.max(.75, ratio * .75); ren.setPixelRatio(ratio); ren.setSize(W, H, false); slow = 0; fc = 0; } }      // a slow computer gets a slightly softer picture
  }
  /* a finished island: its landmark lights up */
  function setGlow(){ ISL.forEach((I, r) => { const full = [...Array(PER).keys()].every(j => api.done(r * PER + j)); glowSets[r].forEach(f => f(full)); }); }

  /* ---------- mouse ---------- */
  const ray = new T.Raycaster(), mv = new T.Vector2(), hover = new T.Mesh(new T.RingGeometry(.52, .62, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: .85, depthWrite: false})); hover.rotation.x = -Math.PI / 2; hover.visible = false; hover.renderOrder = 4; scene.add(hover);
  const cellAt = e => { const b = canvas.getBoundingClientRect(); mv.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(mv, cam); const h = ray.intersectObject(ground)[0]; if (!h) return null; const q = ground.userData.list[h.instanceId]; return [Math.floor(q[0]), Math.floor(q[2])]; };
  /* drag = move over the map. Press and hold a moment (or use the right button), then move = turn the view */
  const spin = document.createElement('div'); spin.className = 'bx-spin'; spin.hidden = true; wrap.append(spin);
  function setMode(m){ drag.mode = m; canvas.style.cursor = m === 'turn' ? 'move' : 'grabbing'; hover.visible = false; if (m === 'turn'){ const b = wrap.getBoundingClientRect(); spin.style.left = drag.x - b.left + 'px'; spin.style.top = drag.y - b.top + 'px'; spin.hidden = false; } }
  let noClick = false;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => { if (!on || (e.button !== 0 && e.button !== 2)) return; noClick = false; if (intro || end) return; try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, mode: null, y0: focus ? focus.y : 0}; const d = drag; if (e.button === 2) setMode('turn'); else drag.t = setTimeout(() => { if (drag === d && !d.mode) setMode('turn'); }, 260); });
  canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const D = drag, dx = e.clientX - D.px, dy = e.clientY - D.py;
    if (!D.mode && Math.hypot(e.clientX - D.x, e.clientY - D.y) > 5){ clearTimeout(D.t); setMode('pan'); D.px = D.x; D.py = D.y; }
    if (!D.mode) return; if (Math.hypot(e.clientX - D.x, e.clientY - D.y) > 5) noClick = true;
    if (D.mode === 'turn'){ rotTo -= dx * .0075; rot = rotTo; rotV = 0; tiltTo = Math.max(-.34, Math.min(.75, tiltTo + dy * .004)); tilt = tiltTo; }
    else { groundAt(D.px, D.py, D.y0, a1); groundAt(e.clientX, e.clientY, D.y0, gd); gd.sub(a1).negate(); gd.y = 0; const o = pan.clone(); pan.add(gd); keepIn(); cam.position.add(o.negate().add(pan)); cam.updateMatrixWorld(); }
    D.px = e.clientX; D.py = e.clientY; });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; clearTimeout(drag.t); drag = null; spin.hidden = true; canvas.style.cursor = 'default'; }; canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('mousemove', e => { if (drag && drag.mode) return; if (zoom > .55 || intro){ hover.visible = false; return; } const c = cellAt(e); if (c && MAPW.free(c[0], c[1])){ hover.visible = true; hover.position.set(c[0] + .5, MAPW.h(c[0], c[1]) + .03, c[1] + .5); canvas.style.cursor = 'pointer'; } else { hover.visible = false; canvas.style.cursor = 'default'; } });
  canvas.addEventListener('mouseleave', () => hover.visible = false);
  canvas.addEventListener('click', e => {
    if (noClick){ noClick = false; return; } if (end){ stopEnd(); return; } if (intro){ endIntro(); return; } const c = cellAt(e);
    if (zoom > .55){                                                                                   // from high up, a click on an island takes you to it
      let best = -1, bd = 1e9; const b = canvas.getBoundingClientRect(), mx = (e.clientX - b.left) / b.width * 2 - 1, my = -((e.clientY - b.top) / b.height) * 2 + 1; ISL.forEach((I, r) => { for (const h of [0, 9]){ a1.set(I.x, I.h + h, I.y - h * .3).project(cam); const d = Math.hypot((a1.x - mx) * W / H, a1.y - my); if (d < bd){ bd = d; best = r; } } });
      if (bd < .3){ const I = ISL[best]; let s = null; for (let y = 4; y > -4 && !s; y--) for (const x of [0, 1, -1, 2, -2]) if (MAPW.free(I.x + x, I.y + y) && !MAPW.pads.has(K(I.x + x, I.y + y))){ s = [I.x + x, I.y + y]; break; } zoomTo = .12; region = -1; api.travel(s[0], s[1]); } return; }
    if (c) api.travel(c[0], c[1]);
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (end) return; endIntro(); zoomTo = Math.max(0, Math.min(1, zoomTo + Math.sign(e.deltaY) * .09)); }, {passive: false});
  /* two fingers on a phone: pinch to zoom */
  let pinch = 0; const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  canvas.addEventListener('touchstart', e => { if (e.touches.length !== 2 || end) return; if (drag){ clearTimeout(drag.t); drag = null; spin.hidden = true; } endIntro(); pinch = gap(e); noClick = true; }, {passive: true});
  canvas.addEventListener('touchmove', e => { if (!pinch || e.touches.length !== 2) return; const g = gap(e); zoomTo = Math.max(0, Math.min(1, zoomTo + (pinch - g) * .004)); pinch = g; }, {passive: true});
  canvas.addEventListener('touchend', () => { pinch = 0; }, {passive: true});
  const WAY = 'URDL';                                                        // the arrow keys go by what you see, whichever way the view is turned
  const dir = d => WAY[(WAY.indexOf(d) + Math.round((rotTo + YAW * .3) / (Math.PI / 2)) % 4 + 4) % 4];

  setGlow(); paintLabels(); if (document.fonts && document.fonts.load) document.fonts.load('700 58px "Cinzel"').then(paintLabels).catch(() => {});
  return {
    draw, resize(w, h){ W = w; H = h; ren.setSize(w, h, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); motes.material.uniforms.uP.value = h * ratio; },
    show(news){
      canvas.hidden = false; on = true; focus = null; region = -1; lastNow = 0; aLit.forEach((_, i) => aLit[i] = api.done(aNum[i]) && !news.includes(aNum[i]) ? 1 : 0); for (const m of [padM, beamM]) m.geometry.attributes.aLit.needsUpdate = true; lit.length = 0;
      const t = performance.now(); news.sort((a, b) => a - b).forEach((n, i) => { const r = n / PER | 0, full = [...Array(PER).keys()].every(j => api.done(r * PER + j)) && !news.slice(i + 1).some(m => (m / PER | 0) === r); lit.push({i: padIdx[n], t0: t + 650 + i * 450, full: full ? r + 1 : 0}); }); paintLabels(); setGlow();
      let seen = false; try { seen = localStorage.getItem('bxStory') === '1'; } catch (e) {}
      if (!this.shown){ this.shown = true; intro = {t0: t, dur: seen ? 3200 : 11000}; if (!seen){ const L = ['The Great Well tore the world into twelve islands…', '…and left a hundred and forty-four small wells behind, drinking its light.', 'Fill them, one by one, and bring the islands back.']; L.forEach((s, i) => setTimeout(() => { if (!intro) return; say(s, 3500); }, 300 + i * 3500)); try { localStorage.setItem('bxStory', '1'); } catch (e) {} } }
    },
    hide(){ if (!on) return; on = false; if (end){ end.cb = null; stopEnd(); } clearTimeout(sayT); storyEl.classList.remove('on'); storyEl.style.animationDuration = ''; canvas.hidden = true; endIntro(); nameEl.classList.remove('on'); hover.visible = false; zoom = zoomTo = .12; wrap.classList.remove('bx-enter'); void wrap.offsetWidth; wrap.classList.add('bx-enter'); },
    ending(cb){ endIntro(); end = {t0: performance.now(), n: 0, cb}; heal.value = 0; hover.visible = false; nameEl.classList.remove('on'); }, get playing(){ return !!end; }, get heal(){ return heal.value; }, FILM,
    skip(){ if (end){ stopEnd(); return true; } if (!intro) return false; endIntro(); return true; },
    toggleView(){ if (end) return; endIntro(); pan.set(0, 0, 0); zoomTo = zoomTo > .5 ? .12 : 1; },
    turn(s){ if (end) return; endIntro(); rotTo = Math.round(rotTo / (Math.PI / 2) + s) * Math.PI / 2; api.sound('turn'); }, dir, view: {get rot(){ return rot; }, get pan(){ return pan; }},
    T, scene, cam, ren, ISL, set zoom(v){ zoom = zoomTo = v; }, get zoom(){ return zoom; }
  };
}
return {MAPW, ISL, make3D};
})();
