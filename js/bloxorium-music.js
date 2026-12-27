/* ================= Bloxorium: the music =================
   No sound files: every piece is written down here as a scale, chords and a mood, and played live with Web Audio on a few soft instruments
   (strings, harp, bells, a low bass, a flute). Every island has its own piece, so have the world map ('map') and the ending ('end').
   BXMUSIC.play(id) changes the piece with a slow crossfade, .set(true/false) turns the music on or off (remembered in bxMusic),
   .render(id, seconds) plays a piece into memory for checking. A piece grows in four parts (chords alone, harp, tune, everything), then breathes and starts again. */
const BXMUSIC = (() => {
  const SC = {ion: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10]};
  /* k = home note (MIDI), s = scale, b = beats a minute, c = chords (scale steps, 0 = home), a = harp pattern (chord notes, - = rest), h = harp sound, l = tune instrument, d = seed of the tune, n = beats in a bar */
  const P = {
    map: {k: 50, s: 'lyd', b: 66, c: [0, 1, 0, 4, 5, 1, 3, 4], a: '0-2-4-3-', h: 'harp', l: 'flute', d: 21, n: 4},
    end: {k: 48, s: 'ion', b: 72, c: [0, 4, 5, 3, 0, 4, 3, 4], a: '01234321', h: 'harp', l: 'strings', d: 8, n: 4},
    0: {k: 55, s: 'ion', b: 70, c: [0, 3, 0, 4, 5, 3, 1, 4], a: '0-2-3-2-', h: 'harp', l: 'flute', d: 3, n: 4},
    1: {k: 52, s: 'dor', b: 76, c: [0, 0, 3, 0, 6, 3, 4, 0], a: '0--23--2', h: 'wood', l: 'flute', d: 14, n: 4},
    2: {k: 49, s: 'lyd', b: 60, c: [0, 4, 1, 0, 5, 4, 1, 1], a: '0-1-2-3-4-3-', h: 'harp', l: 'bell', d: 5, n: 6},
    3: {k: 53, s: 'mix', b: 68, c: [0, 6, 3, 0, 0, 6, 4, 3], a: '021324', h: 'harp', l: 'flute', d: 9, n: 3},
    4: {k: 54, s: 'aeo', b: 58, c: [0, 5, 2, 6, 0, 3, 5, 4], a: '4-3-1-2-', h: 'bell', l: 'strings', d: 31, n: 4},
    5: {k: 50, s: 'mix', b: 82, c: [0, 0, 6, 3, 0, 4, 6, 3], a: '0-2-3-1-', h: 'wood', l: 'flute', d: 12, n: 4},
    6: {k: 56, s: 'ion', b: 62, c: [5, 3, 0, 4, 5, 1, 3, 4], a: '0--3--2--4--', h: 'harp', l: 'bell', d: 27, n: 6},
    7: {k: 51, s: 'aeo', b: 66, c: [0, 6, 5, 6, 0, 2, 5, 4], a: '0-1-2-1-', h: 'harp', l: 'strings', d: 18, n: 4},
    8: {k: 47, s: 'dor', b: 64, c: [0, 3, 6, 0, 2, 3, 6, 4], a: '0-24--3-', h: 'bell', l: 'flute', d: 6, n: 4},
    9: {k: 52, s: 'lyd', b: 56, c: [0, 1, 5, 1, 0, 4, 1, 4], a: '4--2--3--1--', h: 'bell', l: 'flute', d: 41, n: 6},
    10: {k: 50, s: 'dor', b: 78, c: [0, 6, 3, 0, 2, 6, 3, 4], a: '0231-2', h: 'wood', l: 'flute', d: 33, n: 3},
    11: {k: 48, s: 'lyd', b: 60, c: [0, 4, 5, 1, 0, 2, 3, 4], a: '0-2-4-2-', h: 'harp', l: 'strings', d: 50, n: 4}};
  const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  /* the tune: a four-bar phrase that answers itself (A A' B A''). Strong beats land on notes of the chord, the rest walk there in small steps */
  function tune(p){
    const R = rng(p.d * 977), bars = [], rh = p.n === 4 ? [[0, 2], [0, 1.5, 2], [0, 3], [0, 1, 2], [0]] : p.n === 6 ? [[0, 3], [0, 2, 3], [0, 4], [0]] : [[0, 2], [0, 1, 2], [0]], shape = [R() * (rh.length - 1) | 0, R() * (rh.length - 1) | 0], step = [...Array(6)].map(() => R() < .5 ? 1 : -1);
    let at = 7 + (R() * 3 | 0);
    for (let i = 0; i < 8; i++){ const ph = i % 4, r = i === 7 ? rh[rh.length - 1] : rh[ph === 3 ? rh.length - 1 : shape[(i >> 2 ? i + 1 : i) % 2]], ch = p.c[i], notes = [];
      r.forEach((b, j) => { let n = at + (j ? step[(i % 2) * 3 + j % 3] : 0); if (b === 0 || b === 2 || b === 3){ let best = n, bd = 99; for (const q of [0, 2, 4]) for (let o = -7; o <= 14; o += 7){ const v = ch + q + o, d = Math.abs(v - n - (at > 11 ? -1 : at < 6 ? 1 : 0)); if (d < bd){ bd = d; best = v; } } n = best; } n = Math.max(4, Math.min(13, n)); notes.push([b, n, (r[j + 1] || p.n) - b]); at = n; }); bars.push(notes); }
    return bars;
  }
  function voice(ctx, out, wet){                                             // the instruments
    const env = (t, a, peak, len, rel) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, Math.max(t + a, t + len)); g.gain.setTargetAtTime(0, Math.max(t + a, t + len), rel / 4); return g; };
    const osc = (type, f, t, end, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; };
    const send = (g, w, pan = 0) => { const q = ctx.createStereoPanner(); q.pan.value = pan; g.connect(q); q.connect(out); const s = ctx.createGain(); s.gain.value = w; q.connect(s); s.connect(wet); };
    return {
      pad(m, t, len, v, pan){ const g = env(t, 1.6, v, len - .2, 2.6), f = ctx.createBiquadFilter(), e = t + len + 3.2; f.type = 'lowpass'; f.Q.value = .3; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1050, t + len * .55); f.frequency.linearRampToValueAtTime(500, t + len + 1.5); f.connect(g); osc('sawtooth', hz(m), t, e, f, -6); osc('sawtooth', hz(m), t, e, f, 7); osc('triangle', hz(m), t, e, f); send(g, .55, pan); },
      bass(m, t, len, v){ const g = env(t, .12, v, len * .8, 1.2); osc('sine', hz(m), t, t + len + 1.5, g); const h = ctx.createGain(); h.gain.value = .18; h.connect(g); osc('triangle', hz(m) * 2, t, t + len + 1.5, h); send(g, .12); },
      harp(m, t, v, pan){ const f = hz(m); [[1, 1, 1.9], [2, .32, 1], [3, .12, .55]].forEach(([k, a, d]) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); osc(k === 1 ? 'triangle' : 'sine', f * k, t, t + d + .05, g); send(g, .5, pan); }); },
      wood(m, t, v, pan){ const f = hz(m); [[1, 1.15, .75], [3.93, .22, .16], [9.2, .06, .05]].forEach(([k, a, d]) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); osc('sine', f * k, t, t + d + .05, g); send(g, .45, pan); }); },
      bell(m, t, v, pan){ const f = hz(m); [[1, .8, 2.9], [2.01, .3, 1.8], [3.02, .14, 1.1], [4.18, .07, .6]].forEach(([k, a, d]) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); osc('sine', f * k, t, t + d + .05, g); send(g, .7, pan); }); },
      flute(m, t, len, v){ const g = env(t, .14, v, len * .86, .7), e = t + len + 1, f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1900; f.connect(g); const o = osc('triangle', hz(m), t, e, f), q = ctx.createGain(); q.gain.value = .13; q.connect(f); osc('sine', hz(m) * 2, t, e, q); const lf = ctx.createOscillator(), lg = ctx.createGain(); lf.frequency.value = 4.7; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * .0045, t + Math.min(1.2, len * .6)); lf.connect(lg); lg.connect(o.frequency); lf.start(t); lf.stop(e); send(g, .6, .12); },
      strings(m, t, len, v){ const g = env(t, .4, v * .62, len * .9, 1.2), e = t + len + 1.6, f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(g); for (const d of [-8, 0, 8]) osc('sawtooth', hz(m), t, e, f, d); send(g, .65, -.1); }
    };
  }
  /* one piece at work: call step() again and again, it writes down the bars that are coming up */
  function player(ctx, id, bus){
    const p = P[id], S = SC[p.s], T = tune(p), spb = 60 / p.b, bar = p.n * spb / (p.n === 6 ? 1.5 : 1), deg = d => p.k + S[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), V = voice(ctx, bus.dry, bus.wet), R = rng(p.d); let i = 0, next = bus.t0;
    const lead = {flute: (m, t, l, v) => V.flute(m, t, l, v), strings: (m, t, l, v) => V.strings(m, t, l, v), bell: (m, t, l, v) => V.bell(m, t, v * 1.1, .15)}[p.l], beat = bar / p.n;
    const one = (n, t) => {
      const part = id === 'end' ? [1, 3, 3, 2][(n >> 3) % 4] : [0, 1, 2, 1, 3, 4][(n >> 3) % 6], c = p.c[n % 8], last = n % 8 === 7;      // 0 chords, 1 + harp, 2 + tune, 3 everything, 4 a breath
      if (n % 2 === 0 || p.c[n % 8] !== p.c[(n + 7) % 8]){ [0, 2, 4, part === 3 ? 8 : 6].forEach((q, j) => { const m = deg(c + q); V.pad(m > p.k + 16 ? m - 12 : m, t, bar * (p.c[(n + 1) % 8] === c && n % 2 === 0 ? 2 : 1), .02 - j * .0022, (j - 1.5) * .35); }); }
      V.bass(deg(c) - 12 - (deg(c) - 12 > 45 ? 12 : 0) + (deg(c) - 24 < 28 ? 12 : 0), t, bar, part === 4 ? .05 : .085);
      if (part && part < 4){ const L = p.a.length; for (let k = 0; k < L; k++){ const ch = p.a[k]; if (ch === '-') continue; const q = [0, 2, 4, 7, 9][+ch], v = (k === 0 ? .062 : .044) * (.86 + R() * .28) * (part === 2 ? .8 : 1); V[p.h](deg(c + q) + (p.h === 'wood' ? 0 : 12), t + k * bar / L + R() * .012, v, Math.sin(k * 1.7 + n) * .45); } }
      if (part === 2 || part === 3) for (const [b, d, l] of T[n % 8]) lead(deg(d) + (p.k < 51 ? 12 : 0), t + b * beat + R() * .015, l * beat, p.l === 'strings' ? .042 : .052);
      if (part === 4 || part === 0){ if (n % 2) V.bell(deg(c + [7, 9, 11][R() * 3 | 0]) + 12, t + beat * (1 + (R() * 2 | 0)), .026, R() - .5); }
      if (part === 3 && last) V.bell(deg(c + 7) + 12, t + bar * .5, .03, .3);
    };
    return {step(until){ while (next < until){ one(i++, next); next += bar; } }};
  }
  function room(ctx, to){                                                     // the echo of a big, quiet hall
    const n = ctx.sampleRate * 3.6 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate), R = rng(7), c = ctx.createConvolver(); for (let ch = 0; ch < 2; ch++){ const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++){ const u = i / n, k = .5 - .42 * u; lp += ((R() * 2 - 1) - lp) * k; d[i] = lp * Math.pow(1 - u, 2.7) * Math.min(1, i / 500); } }
    c.buffer = b; const g = ctx.createGain(); g.gain.value = .8; c.connect(g); g.connect(to); return c;
  }
  const LEVEL = 1.2; let on = true, ctx = null, hall, master, cur = null, want = null, timer = 0; try { on = localStorage.getItem('bxMusic') !== '0'; } catch (e) {}
  function make(c, id, to, wet, t0){ const dry = c.createGain(), w = c.createGain(); dry.connect(to); w.connect(wet); return {id, dry, wetG: w, pl: player(c, id, {dry, wet: w, t0})}; }
  function fade(x, v, s){ for (const g of [x.dry.gain, x.wetG.gain]){ g.cancelScheduledValues(ctx.currentTime); g.setTargetAtTime(v, ctx.currentTime, s); } }
  function go(){                                                              // browsers only allow sound after the first click or key
    if (!on || want === null || document.hidden) return;
    if (!ctx){ const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); master = ctx.createGain(); master.gain.value = LEVEL; const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3; master.connect(cp); cp.connect(ctx.destination); hall = room(ctx, master); }
    if (ctx.state === 'suspended') ctx.resume();
    if (!cur || cur.id !== want){ if (cur){ const old = cur; fade(old, 0, .9); setTimeout(() => { old.dry.disconnect(); old.wetG.disconnect(); }, 9000); } cur = make(ctx, want, master, hall, ctx.currentTime + (cur ? 1.3 : .25)); }
    if (!timer) timer = setInterval(() => cur && ctx.state === 'running' && cur.pl.step(ctx.currentTime + 2.5), 400); cur.pl.step(ctx.currentTime + 2.5);
  }
  let ready = false; const wake = () => { ready = true; go(); }; for (const e of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(e, wake, {capture: true, once: true});
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  return {
    play(id){ want = P[id] ? id : 'map'; if (ready) go(); }, get on(){ return on; }, get now(){ return cur && cur.id; },
    set(v){ if (v === on && (v || !ctx)) return; on = v; try { localStorage.setItem('bxMusic', v ? '1' : '0'); } catch (e) {} if (!v){ if (ctx){ clearInterval(timer); timer = 0; if (cur){ const old = cur; cur = null; fade(old, 0, .15); setTimeout(() => { old.dry.disconnect(); old.wetG.disconnect(); }, 1200); } } } else if (ready) go(); },
    PIECES: P, tune,
    async render(id, secs = 60, rate = 22050){ const o = new OfflineAudioContext(2, secs * rate, rate), m = o.createGain(); m.gain.value = LEVEL; m.connect(o.destination); const x = make(o, id, m, room(o, m), .1); x.pl.step(secs); return o.startRendering(); }
  };
})();
