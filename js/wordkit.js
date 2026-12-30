/* WK: small things shared by Getting Warmer, Rare Words and Closest Synonym (styles: wordgames.css) */
window.WK = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const snd = (n, v) => window.SFX && SFX(n, {v: v == null ? .6 : v});
  const mixed = (l, seed) => { const a = l.slice(), r = PA.rng(seed); for (let i = a.length - 1; i > 0; i--){ const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* the game in the middle, the help boxes in the margin or underneath; f(width) is told how wide the game is */
  function layout(max, min, f){ const go = () => { const vw = document.documentElement.clientWidth, L = document.querySelector('.gi-layout'), room = vw - 588; let w = Math.min(max, vw - (vw < 640 ? 20 : 40)), stack = (vw - w) / 2 < 294; if (stack && room >= min){ w = room; stack = false; } L.classList.toggle('stack', stack); L.querySelector('.gi-side').style.width = stack ? Math.min(w, 760) + 'px' : ''; L.querySelector('.gi-main').style.width = w + 'px'; f && f(w); }; addEventListener('resize', go); go(); return go; }
  let tm; function toast(el, t){ el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => el.classList.remove('on'), 2600); }
  function count(el, to, ms = 700){ if (matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden){ el.textContent = to; return; } const t0 = performance.now(); (function s(){ const k = Math.min(1, (performance.now() - t0) / ms); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(s); })(); }
  const nth = n => n.toLocaleString('en-US') + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  /* words that may be typed but are never shown by the games themselves (lists, hints) */
  const SHY = /^(breast|brothel|butt$|condom|cripple|erot|fart$|genital|hooker|incest|masturb|midget|nipple|nud|orgasm|orgy|penis|vagin|porn|prostitut|rape|rapist|raping|scrot|sex(?!t)|strippe|testic|slut|whore|homosexual|homophob|suicid|molest|lynch|slave|genocid)/, shy = w => SHY.test(w);
  return {shy, $, load, save, snd, mixed, layout, toast, count, nth, clean: s => s.toLowerCase().replace(/[^a-z]/g, ''), focus: el => { if (!(window.PH && PH.touch)) el.focus({preventScroll: true}); }};
})();
