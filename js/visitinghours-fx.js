/* Visiting Hours, part 5: the picture. Draws the hospital off screen, then adds soft contact shadows, glow, colour and grain. Off = plain drawing (slow computers). */
(function(){
'use strict';
const T = THREE, V = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
VH.makePost = ren => {
  const q = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; sc.add(q);
  const mk = (fs, un, o) => new T.ShaderMaterial(Object.assign({vertexShader: V, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false}, o)), t = v => ({value: v});
  let main, ao, b1, b2, c1, c2; const half = {type: T.HalfFloatType, depthBuffer: false}, P = {on: true, u: null};
  const aoM = mk(`varying vec2 u; uniform sampler2D tD; uniform vec2 tn, nf; uniform float asp;
    float lin(vec2 p){ return nf.x * nf.y / (nf.y - texture2DLodEXT(tD, p, 0.).x * (nf.y - nf.x)); }
    vec3 pos(vec2 p){ float d = lin(p); return vec3((p * 2. - 1.) * tn * d, -d); }
    void main(){ vec3 p = pos(u); float d = -p.z; if (d > 45.){ gl_FragColor = vec4(1.); return; }
      vec3 n = normalize(cross(dFdx(p), dFdy(p))); float R = .62, r = min(.22, R / (d * tn.y * 2.)), rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283, o = 0.;
      for (int i = 0; i < 11; i++){ float a = float(i) * 2.4 + rot, k = (float(i) + .6) / 11.; vec3 v = pos(u + vec2(cos(a) / asp, sin(a)) * r * k) - p; float l = dot(v, v); o += max(0., dot(v, n) / sqrt(l + 1e-5) - .12) * smoothstep(R * R * 1.6, 0., l); }
      float f = clamp(1. - o / 11. * 2.3, 0., 1.); gl_FragColor = vec4(mix(f, 1., smoothstep(28., 45., d)), d / 60., 0., 1.); }`, {tD: t(null), tn: t(new T.Vector2()), nf: t(new T.Vector2()), asp: t(1)});
  const brM = mk(`varying vec2 u; uniform sampler2D tS; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++){ vec3 s = min(texture2D(tS, u + px * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb, vec3(12.)); float l = max(s.r, max(s.g, s.b)); c += s * smoothstep(1.15, 2.6, l); } gl_FragColor = vec4(c * .25, 1.); }`, {tS: t(null), px: t(new T.Vector2())});
  const blM = mk(`varying vec2 u; uniform sampler2D tS; uniform vec2 px; void main(){ vec3 c = texture2D(tS, u).rgb * .227; c += (texture2D(tS, u + px * 1.38).rgb + texture2D(tS, u - px * 1.38).rgb) * .316; c += (texture2D(tS, u + px * 3.23).rgb + texture2D(tS, u - px * 3.23).rgb) * .0705; gl_FragColor = vec4(c, 1.); }`, {tS: t(null), px: t(new T.Vector2())});
  const U = P.u = {tS: t(null), tA: t(null), tB: t(null), tC: t(null), px: t(new T.Vector2()), time: t(0), hurt: t(0), slow: t(0), white: t(0), dead: t(0)};
  const coM = mk(`varying vec2 u; uniform sampler2D tS, tA, tB, tC; uniform vec2 px; uniform float time, hurt, slow, white, dead;
    void main(){ vec2 c = u - .5; float e = dot(c, c), ca = hurt * .012 + slow * .003; vec3 s = texture2D(tS, u).rgb; if (ca > .0005){ s.r = texture2D(tS, u + c * ca).r; s.b = texture2D(tS, u - c * ca).b; }
      vec4 a0 = texture2D(tA, u); float a = a0.r, w = 1.; for (int i = 0; i < 8; i++){ vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.) * 1.5; vec4 q = texture2DLodEXT(tA, u + o * px * 2., 0.); float k = max(0., 1. - abs(q.g - a0.g) * 160.); a += q.r * k; w += k; } a /= w; a = a * a;
      s *= mix(vec3(.10, .08, .12), vec3(1.), a); s += texture2D(tB, u).rgb * .38 + texture2D(tC, u).rgb * .42;
      gl_FragColor = vec4(s, 1.);
      #include <tonemapping_fragment>
      vec3 g = gl_FragColor.rgb; float l = dot(g, vec3(.3, .59, .11)); g = mix(vec3(l), g, mix(1.06, .55, max(white * .8, dead))); g = mix(g * vec3(.86, .97, 1.12), g * vec3(1.05, 1.0, .93), smoothstep(.02, .45, l)); g = mix(g, g * g * (3. - 2. * g), .28); g *= 1. - smoothstep(.12, .62, e) * .78; g = mix(g, g * vec3(1.25, .55, .5), hurt * .6); g = mix(g, vec3(l) * vec3(.7, .95, 1.3), slow * .35);
      gl_FragColor.rgb = g;
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + fract(time) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .032; }`, U);
  const pass = (m, to) => { q.material = m; ren.setRenderTarget(to || null); ren.render(sc, oc); };
  P.size = (w, h) => { for (const r of [main, ao, b1, b2, c1, c2]) if (r){ if (r.depthTexture) r.depthTexture.dispose(); r.dispose(); } const f = (k, o = half) => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), o); main = f(1, {type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType)}); ao = f(2, {depthBuffer: false}); b1 = f(4); b2 = f(4); c1 = f(12); c2 = f(12); };
  P.render = (scene, cam) => {
    ren.setRenderTarget(main); ren.clear(); ren.render(scene, cam); const w = main.width, h = main.height, tn = Math.tan(cam.fov * Math.PI / 360);
    aoM.uniforms.tD.value = main.depthTexture; aoM.uniforms.tn.value.set(tn * cam.aspect, tn); aoM.uniforms.nf.value.set(cam.near, cam.far); aoM.uniforms.asp.value = cam.aspect; pass(aoM, ao);
    brM.uniforms.tS.value = main.texture; brM.uniforms.px.value.set(1 / w, 1 / h); pass(brM, b1); const bl = (a, b, n, m) => { blM.uniforms.tS.value = a.texture; blM.uniforms.px.value.set(n ? 0 : 1 / m.width, n ? 1 / m.height : 0); pass(blM, b); };
    bl(b1, b2, 0, b1); bl(b2, b1, 1, b1); bl(b1, c1, 0, c1); bl(c1, c2, 1, c1); bl(c2, c1, 0, c1); bl(c1, c2, 1, c1);
    U.tS.value = main.texture; U.tA.value = ao.texture; U.tB.value = b1.texture; U.tC.value = c2.texture; U.px.value.set(1 / w, 1 / h); pass(coM, null);
  };
  return P;
};
})();
