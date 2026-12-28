/* Sounds for the funny games (Wobbly Waiter, Real or Fake?, Don't Press the Button). All made in the browser. FN.play('crash'); the button #fnsound turns them off. */
(() => {
'use strict';
let mute = false; try { mute = localStorage.getItem('fnMute') === '1'; } catch (e) {}
let ac = null, out = null, buf = null;
function on(){
  if (mute) return null;
  if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .55; out.connect(c); c.connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { ac = null; return null; } }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
/* a tone sliding from f to f2 */
function tone(f, f2, len, vol, type, at, wob){
  const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len);
  if (wob){ const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = wob; lg.gain.value = f * .04; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setValueAtTime(vol, t + len * .5); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(f, q, len, vol, at, type, f2){
  const t = ac.currentTime + (at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len); b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + len + .02);
}
const R = Math.random, S = {
  press(){ hiss(1400, 1, .03, .5); tone(150, 70, .12, .5, 'triangle'); tone(420, 380, .05, .12, 'square', .07); },
  step(){ tone(120, 60, .07, .3); hiss(500, 1, .05, .15); },
  squeak(){ tone(900 + R() * 500, 1500, .07, .05, 'triangle'); },
  clink(){ tone(2400 + R() * 900, 2300, .16, .07); tone(4100 + R() * 900, 4000, .1, .04); },
  crash(){ hiss(3200, .6, .3, .5); for (let i = 0; i < 7; i++) tone(1500 + R() * 3500, 1200 + R() * 3000, .12 + R() * .2, .08, 'sine', R() * .28); hiss(900, .8, .12, .4); },
  splat(){ hiss(500, 1.2, .2, .7, 0, 'lowpass', 120); tone(180, 60, .16, .3); },
  thud(){ tone(110, 38, .25, .8); hiss(220, .8, .12, .5, 0, 'lowpass'); },
  boing(){ tone(170, 520, .32, .28, 'triangle', 0, 22); },
  whoosh(){ hiss(400, 1.5, .3, .4, 0, 'bandpass', 2400); },
  honk(){ [0, .02].forEach(d => { tone(310, 250, .26, .16, 'sawtooth', d); tone(470, 390, .24, .1, 'square', d); }); hiss(1100, 3, .2, .12); },
  sad(){ [[311, 0], [294, .28], [277, .56], [262, .84]].forEach(([f, d], i) => tone(f, i === 3 ? f * .84 : f * .99, i === 3 ? .8 : .24, .16, 'sawtooth', d, i === 3 ? 6 : 0)); },
  tada(){ [392, 392, 523, 659].forEach((f, i) => tone(f, f, i === 3 ? .6 : .11, .13, 'square', i * .11)); },
  ding(){ tone(1318, 1318, .5, .2); tone(2637, 2637, .3, .07); },
  buzz(){ tone(130, 118, .38, .25, 'sawtooth'); tone(98, 92, .38, .2, 'square'); },
  stamp(){ tone(90, 45, .16, .9); hiss(300, .7, .09, .8, 0, 'lowpass'); hiss(2500, .8, .04, .25); },
  clap(){ for (let i = 0; i < 46; i++) hiss(1000 + R() * 1200, 1.6, .035, .16, R() * 1.5); },
  gasp(){ hiss(700, 2, .4, .4, 0, 'bandpass', 2000); tone(300, 480, .3, .06, 'triangle'); },
  glass(){ for (let i = 0; i < 9; i++) tone(2600 + R() * 4500, 2200 + R() * 4000, .1 + R() * .3, .07, 'sine', R() * .25); hiss(5200, .7, .25, .4); },
  crack(){ hiss(4200, 2, .06, .5); tone(2900, 2500, .08, .1); },
  tick(){ tone(1000, 900, .03, .12, 'square'); },
  type(){ hiss(2600, 3, .02, .14); },
  boom(){ hiss(120, .5, 1.6, 1, 0, 'lowpass', 40); tone(70, 28, 1.3, .8); hiss(900, .5, .5, .4); },
  phone(){ [0, .22].forEach(d => { tone(1046, 1046, .1, .12, 'triangle', d); tone(1318, 1318, .14, .12, 'triangle', d + .09); }); },
  gavel(){ [0, .24].forEach(d => { tone(210, 120, .09, .7, 'triangle', d); hiss(1300, 1, .04, .5, d); }); },
  doom(){ tone(55, 50, 1.6, .5, 'sawtooth'); tone(58, 53, 1.6, .4, 'sawtooth'); tone(110, 98, 1.6, .15, 'square'); },
  hum(){ [262, 330, 392].forEach((f, i) => tone(f, f, 1.6, .06, 'sine', i * .1)); },
  jail(){ tone(420, 390, .7, .2, 'square'); tone(633, 600, .9, .14, 'square'); hiss(1800, 2, .3, .5); }
};
const label = () => { const b = document.getElementById('fnsound'); if (b) b.textContent = 'Sound: ' + (mute ? 'off' : 'on'); };
window.FN = {play(n){ try { if (S[n] && on()) S[n](); } catch (e) {} }, get mute(){ return mute; }, names: Object.keys(S)};
const b = document.getElementById('fnsound'); if (b) b.addEventListener('click', () => { mute = !mute; try { localStorage.setItem('fnMute', mute ? '1' : '0'); } catch (e) {} label(); FN.play('ding'); }); label();
})();
