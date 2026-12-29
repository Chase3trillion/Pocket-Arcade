/* Real recorded sounds for the quiet games. A page loads js/sfx/<game>.js (the recordings) and this file before the game's own script; the game calls SFX('name').
   A Sound button is put in the title bar by itself. The on/off choice is the one shared by the whole site (paQuiet, see js/phone.js). M switches it too, except where letters are typed (SFX.noKey). */
(function(){
'use strict';
const clips = window.SFX_CLIPS || {}, buf = {}, lastTake = {}; let ac = null, out = null, ready = null, quiet = false;
try { quiet = localStorage.getItem('paQuiet') === '1'; } catch (e) {}
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
function wake(){      // browsers allow sound only after the first click or key
  if (quiet) return;
  if (!ac){
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const c = ac.createDynamicsCompressor(); c.threshold.value = -8; c.ratio.value = 6; c.attack.value = .002; c.release.value = .12; c.connect(ac.destination); out = c;
    ready = Promise.all(Object.keys(clips).flatMap(k => { buf[k] = []; return clips[k].map((s, i) => new Promise(ok => ac.decodeAudioData(bytes(s), b => {
      const d = b.getChannelData(0); let j = 0; while (j < d.length && Math.abs(d[j]) < .004) j++;      // skip the short silence mp3 files begin with, or the sound comes late
      buf[k][i] = {b, at: Math.max(0, j / b.sampleRate - .002)}; ok(); }, () => ok()))); }));
  }
  if (ac.state !== 'running') ac.resume();
}
/* SFX('name', {v: volume 0-1, d: delay in seconds}): one of its takes, never the same twice in a row, each time a touch louder or softer */
function SFX(name, o){
  if (quiet || !clips[name] || !ac) return;      // nothing before the first click or key
  const asked = performance.now(), {v = 1, d = 0} = o || {};
  const go = () => {
    const l = (buf[name] || []).filter(Boolean); if (!l.length || quiet || document.hidden) return;
    let i = Math.random() * l.length | 0; if (l.length > 1 && l[i] === lastTake[name]) i = (i + 1) % l.length; lastTake[name] = l[i];
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = l[i].b; g.gain.value = v * (.85 + Math.random() * .15); s.connect(g); g.connect(out); s.start(ac.currentTime + Math.max(0, d), l[i].at); SFX.played.push(name); if (SFX.played.length > 200) SFX.played.shift();
  };
  if (buf[name] && buf[name].filter(Boolean).length === clips[name].length && ac.state === 'running') go();
  else ready.then(() => { const t = () => { if (performance.now() - asked < 350) go(); }; ac.state === 'running' ? t() : ac.resume().then(t, () => {}); });
}
SFX.played = [];
SFX.buf = buf;
['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, wake, {capture: true, passive: true}));
const b = document.createElement('button'); b.type = 'button'; b.className = 'sfx-btn';
const IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.5v-15L8 9z" fill="currentColor"/>';
function show(){ b.innerHTML = IC + (quiet ? '<path d="M16.5 9.5l5 5m0-5l-5 5"' : '<path d="M16.5 8.8a4.6 4.6 0 0 1 0 6.4M19 6.2a8.2 8.2 0 0 1 0 11.6"') + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'; b.setAttribute('aria-label', quiet ? 'Sound is off' : 'Sound is on'); b.title = (quiet ? 'Sound off' : 'Sound on') + (SFX.noKey ? '' : ' (M)'); b.classList.toggle('off', quiet); }
function flip(){ quiet = !quiet; try { localStorage.setItem('paQuiet', quiet ? '1' : '0'); } catch (e) {} show(); if (!quiet){ wake(); const k = Object.keys(clips)[0]; SFX(k); } }
b.onclick = () => { flip(); b.blur(); };
addEventListener('keydown', e => { if (!SFX.noKey && !(SFX.skip && SFX.skip()) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'm' || e.key === 'M') && !/INPUT|TEXTAREA/.test(e.target.tagName || '')) flip(); });
SFX.noKey = !!(document.currentScript && document.currentScript.dataset.nokey !== undefined);
const bar = document.querySelector('.bar');
if (bar){ let s = bar.querySelector('.stats'); if (!s){ s = document.createElement('div'); s.className = 'stats'; bar.appendChild(s); } s.appendChild(b); }
show(); window.SFX = SFX;
})();
