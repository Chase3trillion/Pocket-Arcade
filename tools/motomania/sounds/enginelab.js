/* Makes the MotoMania engine sounds from real recordings (runs in a browser page on the local server; needs the recordings in .preview/engines/NAME.opus,
   see the credits in js/motomania-sounds.js).
     EL.track(id, ranges)  follows the engine's firing pitch through the recording
     EL.plot(id, t0, t1)   picture of the spectrum with that pitch drawn on it, to check it by eye
     EL.loop(id, f, sec)   a loop at one engine speed: collects the moments where the real engine ran within a few percent of f, evens out their
                           pitch, and joins them wave to wave, so it's all genuine engine at its own speed and never sped up much
     EL.build(spec)        makes every loop and saves motomania-sounds-new.js */
window.EL = (() => {
  const SR = 22050, A = {}, TR = {};
  const load = async id => { if (A[id]) return A[id]; const b = await new OfflineAudioContext(1, 1, SR).decodeAudioData(await (await fetch('/.preview/engines/' + id + '.opus')).arrayBuffer()), n = b.length, o = new Float32Array(n); for (let c = 0; c < b.numberOfChannels; c++){ const d = b.getChannelData(c); for (let i = 0; i < n; i++) o[i] += d[i] / b.numberOfChannels; } return A[id] = o; };
  const HOP = 220;   // 10 ms
  /* ranges = [[t0, t1, fmin, fmax], ...]; best path through the autocorrelation of the low-passed sound */
  async function track(id, ranges){
    const d = await load(id), ds = 6, sr = SR / ds, n = Math.floor(d.length / ds), lp = new Float32Array(n); for (let i = 0; i < n; i++){ let s = 0; for (let j = 0; j < ds; j++) s += d[i * ds + j]; lp[i] = s / ds; }
    const T = TR[id] = {f: new Float32Array(Math.ceil(d.length / HOP)), c: new Float32Array(Math.ceil(d.length / HOP))};
    for (const [t0, t1, fa, fb] of ranges){ const h0 = Math.floor(t0 * SR / HOP), h1 = Math.min(T.f.length, Math.ceil(t1 * SR / HOP)), NF = 110, fs = Float32Array.from({length: NF}, (_, i) => fa * Math.pow(fb / fa, i / (NF - 1))), N = h1 - h0; let P = new Float32Array(NF); const back = [], cs = [];
      for (let h = 0; h < N; h++){ const ct = (h0 + h) * HOP / ds, W = 420, a = Math.max(0, Math.round(ct - W / 2)), c = new Float32Array(NF); let e0 = 1e-9; for (let i = 0; i < W; i++) e0 += (lp[a + i] || 0) ** 2;
        for (let k = 0; k < NF; k++){ const L = sr / fs[k], l = Math.floor(L), fr = L - l; let s = 0, e1 = 1e-9; for (let i = 0; i < W; i++){ const v = (lp[a + i + l] || 0) * (1 - fr) + (lp[a + i + l + 1] || 0) * fr; s += (lp[a + i] || 0) * v; e1 += v * v; } c[k] = s / Math.sqrt(e0 * e1); }
        const Q = new Float32Array(NF), b = new Uint8Array(NF); for (let k = 0; k < NF; k++){ let m = -1e9, mi = k; for (let j = Math.max(0, k - 4); j <= Math.min(NF - 1, k + 4); j++){ const v = P[j] - Math.abs(j - k) * .05; if (v > m){ m = v; mi = j; } } Q[k] = m + c[k]; b[k] = mi; } P = Q; back.push(b); cs.push(c); }
      let k = P.indexOf(Math.max(...P)); for (let h = N - 1; h >= 0; h--){ T.f[h0 + h] = fs[k]; T.c[h0 + h] = cs[h][k]; k = back[h][k]; }
      const sm = T.f.slice(h0, h1); for (let h = 0; h < N; h++){ let s = 0, w = 0; for (let j = -4; j <= 4; j++) if (sm[h + j]){ s += sm[h + j]; w++; } T.f[h0 + h] = s / w; } }
    return T;
  }
  function fft(re, im){ const n = re.length; for (let i = 1, j = 0; i < n; i++){ let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j){ [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let L = 2; L <= n; L <<= 1){ const w = -2 * Math.PI / L; for (let i = 0; i < n; i += L) for (let k = 0; k < L / 2; k++){ const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + L / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  function spec(k, d, X, Y, W, H, t0, t1, F, f, lab){ const N = 2048, ds = Math.max(1, Math.floor(SR / (F * 4))), im = k.createImageData(W, H); for (let x = 0; x < W; x++){ const s0 = Math.floor((t0 + (t1 - t0) * x / W) * SR - N * ds / 2), re = new Float32Array(N), ii = new Float32Array(N); for (let i = 0; i < N; i++){ let v = 0; for (let j = 0; j < ds; j++) v += d[s0 + i * ds + j] || 0; re[i] = v * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); } fft(re, ii); const col = []; let m = 1e-9; for (let y = 0; y < H; y++){ const b = y / H * F / (SR / ds / N), q = Math.floor(b), v = Math.max(Math.hypot(re[q], ii[q]), Math.hypot(re[q + 1], ii[q + 1])); col.push(v); m = Math.max(m, v); } for (let y = 0; y < H; y++){ const v = Math.max(0, 1 + Math.log10(col[y] / m) / 1.7), i = ((H - 1 - y) * W + x) * 4; im.data[i] = v * 255; im.data[i + 1] = v * v * 210; im.data[i + 2] = 90 * (1 - v); im.data[i + 3] = 255; } }
    k.putImageData(im, X, Y); k.fillStyle = '#fff'; k.font = '12px sans-serif'; for (let s = Math.ceil(t0); s < t1; s += t1 - t0 > 40 ? 5 : 1) k.fillText(s, X + (s - t0) / (t1 - t0) * W, Y + H - 3); for (let q = 100; q < F; q += 100) k.fillText(q, X, Y + H - q / F * H); k.fillText(lab, X + 60, Y + 14);
    if (f) for (let x = 0; x < W; x++){ const h = Math.round((t0 + (t1 - t0) * x / W) * SR / HOP); if (f.f[h]){ k.fillStyle = f.c[h] > .6 ? '#4ff' : '#4f4'; k.fillRect(X + x, Y + H - f.f[h] / F * H, 1, 2); } } }
  async function plot(list, name){ const W = 760, H = 260, o = document.createElement('canvas'); o.width = W * 2; o.height = H * Math.ceil(list.length / 2); const k = o.getContext('2d'); for (let q = 0; q < list.length; q++){ const [id, a, b, F] = list[q]; spec(k, await load(id), q % 2 * W, (q >> 1) * H, W, H, a, b, F || 500, TR[id], id); } await save(o, name); }
  const save = async (o, name) => fetch('/__save?name=' + name, {method: 'POST', body: await new Promise(r => o.toBlob(r, 'image/jpeg', .9))});
  /* one loop at engine speed f. from = [[t0, t1], ...] limits where to look */
  function loop(id, f, sec, from, o){
    o = o || {}; const d = A[id], T = TR[id], tol0 = o.tol || .05, thr = o.thr == null ? .35 : o.thr; let runs = [], tol = tol0, tot = 0;
    for (; tol <= (o.max || .2); tol += .02){ runs = []; tot = 0; let st = -1; const ok = h => { const t = h * HOP / SR; return T.f[h] && Math.abs(T.f[h] / f - 1) < tol && T.c[h] > thr && (!from || from.some(a => t >= a[0] && t <= a[1])); };
      for (let h = 0; h <= T.f.length; h++){ const y = h < T.f.length && ok(h); if (y && st < 0) st = h; if (!y && st >= 0){ if ((h - st) * HOP / SR > .13){ runs.push([st, h]); tot += (h - st) * HOP / SR; } st = -1; } } if (tot >= sec * (o.want || 1)) break; }
    if (!runs.length) return null; runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    const warp = ([h0, h1]) => { const out = []; let p = h0 * HOP; const e = h1 * HOP; while (p < e){ const q = p / HOP, i = Math.floor(q), r = f / (T.f[i] + (T.f[Math.min(i + 1, h1 - 1)] - T.f[i]) * (q - i) || f), k = Math.floor(p), u = p - k, y0 = d[k - 1] || 0, y1 = d[k] || 0, y2 = d[k + 1] || 0, y3 = d[k + 2] || 0;
        out.push(y1 + .5 * u * (y2 - y0 + u * (2 * y0 - 5 * y1 + 4 * y2 - y3 + u * (3 * (y1 - y2) + y3 - y0)))); p += r; } let e2 = 0; for (const v of out) e2 += v * v; const g = .2 / Math.sqrt(e2 / out.length + 1e-9); return Float32Array.from(out, v => v * g); };
    const P = runs.slice(0, 14).map(warp), XF = Math.round(SR * .045), per = Math.round(SR / f), N = Math.round(sec * SR), out = new Float32Array(N * 3 + 8000); let n = 0, k = 0;
    const best = (tail, piece) => { let b = -1e9, bi = 0; for (let s = 0; s < Math.min(per * 2, piece.length - XF - 10); s++){ let c = 0, e = 1e-9; for (let i = 0; i < XF; i += 2){ c += tail[i] * piece[s + i]; e += piece[s + i] ** 2; } c /= Math.sqrt(e); if (c > b){ b = c; bi = s; } } return bi; };
    const join = p => { if (!n){ out.set(p); n = p.length; return; } const t0 = n - XF, s = best(out.subarray(t0, n), p); for (let i = 0; i < XF; i++){ const w = i / XF; out[t0 + i] = out[t0 + i] * Math.cos(w * Math.PI / 2) * 1 + p[s + i] * Math.sin(w * Math.PI / 2); } out.set(p.subarray(s + XF), n); n += p.length - s - XF; };
    while (n < N + XF + per * 2 && k < 60){ const p = P[k % P.length]; join(p.length > N + XF + per * 3 ? p.subarray(0, N + XF + per * 3) : p); k++; }
    // close it: find where the end best flows into the beginning
    const head = out.slice(0, XF); let b = -1e9, L = N; for (let s = N; s < Math.min(n - XF, N + per * 2); s++){ let c = 0, e = 1e-9; for (let i = 0; i < XF; i += 2){ c += head[i] * out[s + i]; e += out[s + i] ** 2; } c /= Math.sqrt(e); if (c > b){ b = c; L = s; } }
    const R = out.slice(0, L); for (let i = 0; i < XF; i++){ const w = i / XF; R[i] = head[i] * Math.sin(w * Math.PI / 2) + out[L + i] * Math.cos(w * Math.PI / 2); }
    // even out the loudness slowly, take away rumble, set the level
    let lp = 0, m = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < L; i++){ lp += (R[i] - lp) * .006; if (r) R[i] -= lp; } const W = 1500, ee = new Float32Array(L); let s = 0; for (let i = -W; i < W; i++) s += R[(i + L) % L] ** 2; for (let i = 0; i < L; i++){ ee[i] = Math.sqrt(s / (2 * W)); s += R[(i + W) % L] ** 2 - R[(i - W + L) % L] ** 2; } for (let i = 0; i < L; i++) R[i] *= Math.min(4, .17 / (ee[i] + .01)); for (let i = 0; i < L; i++) m = Math.max(m, Math.abs(R[i])); 
    for (let i = 0; i < L; i++) R[i] = Math.tanh(R[i] * 1.1) / 1.1; return {d: R, f, pieces: Math.min(k, 60), runs: P.length, src: +tot.toFixed(2), tol: +tol.toFixed(2), peak: +m.toFixed(2)};
  }
  /* saved as mu-law bytes (half the size of ordinary sound, no audible loss on an engine); the game turns them back into sound */
  const mu = R => { let s = ''; for (let i = 0; i < R.length; i++){ const v = Math.max(-1, Math.min(1, R[i])), y = Math.sign(v) * Math.log(1 + 255 * Math.abs(v)) / Math.log(256); s += String.fromCharCode(Math.round((y + 1) * 127.5)); } return btoa(s); };
  const saveText = (name, t) => fetch('/__save?name=' + name, {method: 'POST', body: new Blob([t])});
  return {loop, mu, saveText, A, load, track, plot, spec, save, TR, SR, HOP};
})();
