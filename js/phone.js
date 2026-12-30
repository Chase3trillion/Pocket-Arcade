/* Phone help for every page (loaded before the game's own script).
   - stops the iPhone double-tap zoom, closes the help boxes and tidies the header on phones
   - PHV(n): the window height a game may use (a game that sizes itself with "innerHeight - n" writes "PHV(n) - n")
   - PADS: on-screen controls for the games that are played with keys. They press the real keys, so the games need no code of their own.
   On a computer this file does nothing except define PHV as the plain window height. */
(function(){
'use strict';
/* ---------- one mute for the whole site: a game muted in the office stays quiet in the next game too ----------
   Every game keeps its own setting (aimMute, bxMute...). Before the game's script runs, its setting is made the same as the last choice
   made anywhere (paQuiet); when any game saves its setting, that becomes the choice for all. New game: add its key here. Bloxorium's and
   Bomb-it's music have their own buttons and are left alone. '1'/'0' keys first, then true/false keys, then the odd ones. */
(function(){
  const pg = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const A = {aim: 'aimMute', anagram: 'anMute', asteroidz: 'azMute', 'battle-brigade': 'bsMute', bloxorium: 'bxMute', bricks: 'bbMute', 'chess-bots': 'chessMute', chess: 'chessMute', chimp: 'chimpMute', colourgate: 'cgMute', coreball: 'cbMute',
    crossword: 'cwMute', cryptoquote: 'cyMute', dontpressthebutton: 'fnMute', wobblywaiter: 'fnMute', realorfake: 'fnMute', dropfour: 'dfMute', ebonykeys: 'ekMute', flipside: 'fsMute', hangman: 'hmMute', impossible: 'tgiMute', matrix: 'pxMute',
    minotaur: 'mtMute', movies: 'mvMute', nextnum: 'wnMute', numbers: 'nmMute', pacific: 'pa-mute', pattern: 'pmMute', perfectstop: 'psMute', rally: 'nrMute', reaction: 'spdMute', speedtests: 'spdMute', sequence: 'sqMute', skyshield: 'skyMute', solitaire: 'solMute',
    spelling: 'sbMute', stackfall: 'sfMute', stickbridge: 'stbMute', stickmanofgod: 'sogMute', stroop: 'sxMute', wordsmith: 'wwrMute', zigzag: 'zzMute', party: 'pgMute', werewolf: 'pgMute', bingo: 'pgMute', dontsayit: 'pgMute', charades: 'pgMute', surveysays: 'pgMute',
    categories: 'pgMute', neverhaveiever: 'pgMute', wouldyourather: 'pgMute', verbal: 'vmMute', wordless: 'wlMute', terd: 'terdMute', whoami: 'gmMute'};
  const B = {bombit: 'fzMute', capitals: 'cqMute', chase: 'crMute', chickenarmy: 'cpMute', chrono: 'chbMute', classictrivia: 'ctMute', detective: 'dtMute', findcountry: 'wmMute', findstate: 'fuMute', geotrivia: 'gtMute', glimmer: 'gmMute', go: 'goMute',
    headbands: 'hbMute', hitthenumber: 'hnMute', marauders: 'marMute', mathcrossword: 'mxMute', mathtest: 'mmMute', motomania: 'moMute', namecountry: 'ncMute', punchline: 'npMute', quickdraw: 'qdMute', scavenger: 'ssMute', scribble: 'ddMute', sodajet: 'sjMute', suguru: 'sgMute',
    'geography-quizzes': 'tqMute', 'history-quizzes': 'tqMute', 'movie-quizzes': 'tqMute', 'music-quizzes': 'tqMute', 'sports-quizzes': 'tqMute', 'science-quizzes': 'tqMute', tower: 'thMute', vault: 'vcMute', flags: 'fwMute', stateflags: 'sfMute'};
  const O = {apocalypseyesterday: ['ayMute', '1', ''], legionofarrows: ['loaMute', '1', '0']};
  const [key, on, off] = A[pg] ? [A[pg], '1', '0'] : B[pg] ? [B[pg], 'true', 'false'] : O[pg] || [];
  if (!key) return;
  try {
    const want = localStorage.getItem('paQuiet'), quiet = v => v !== null && /^(1|true|"1")$/.test(v);
    if (want !== null) localStorage.setItem(key, want === '1' ? on : off);
    const keep = () => { try { const v = localStorage.getItem(key); if (v !== null) localStorage.setItem('paQuiet', quiet(v) ? '1' : '0'); } catch (e) {} };
    let last = localStorage.getItem(key); const look = () => { const v = localStorage.getItem(key); if (v !== last){ last = v; keep(); } };
    ['click', 'keyup', 'pointerup', 'change'].forEach(t => addEventListener(t, () => setTimeout(look, 30), true)); addEventListener('pagehide', look);
  } catch (e) {}
})();
const q = new URLSearchParams(location.search).get('phone') === '1';
const touch = q || matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && matchMedia('(hover:none)').matches);
const phone = touch && Math.min(screen.width, screen.height) < 600;
const page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, ''), root = document.documentElement;
const wide = () => innerWidth > innerHeight;
let padH = 0; const low = {};
function vh(){ if (!phone) return innerHeight; const k = wide() ? 'l' : 'p'; low[k] = Math.min(low[k] || 9999, innerHeight); return low[k]; }   // the address bar coming and going must not resize the game
window.PH = {touch, phone, wide: () => phone && wide(), tall: () => phone && !wide()};
window.PHT = (t, k) => touch ? t : k;      // words for a touch screen, words for a keyboard
window.PHV = function(n, land, tall){
  if (!phone) return innerHeight;
  return n + vh() - (wide() ? (land || Math.max(8, n - 140)) : (tall || Math.max(70, n - 70)) + padH);
};
if (!touch) return;
root.classList.add('touch'); if (phone) root.classList.add('phone');
const turn = () => { root.classList.toggle('ph-land', phone && wide()); root.classList.toggle('ph-tall', phone && !wide()); };
turn(); addEventListener('resize', turn);

/* ---------- double tap must never zoom ---------- */
document.addEventListener('dblclick', e => e.preventDefault(), {passive: false});
const TYPE = 'input,textarea,select,a,summary,[contenteditable]';
let lastT = 0, lastB = null;
document.addEventListener('touchend', e => {      // a quick second tap on the same button: press it ourselves, so the phone never sees a double tap
  const b = e.target.closest && e.target.closest('button'), t = Date.now();
  if (b && !b.closest('.pad') && b === lastB && t - lastT < 400 && e.cancelable && !b.disabled && !e.defaultPrevented){ e.preventDefault(); b.click(); }
  lastB = b; lastT = t;
}, {passive: false});
document.addEventListener('gesturestart', e => { if (e.target.closest && e.target.closest('canvas,.pad,.ph-pad')) e.preventDefault(); }, {passive: false});

/* ---------- arrow buttons a game already has: they press at once, and go on while held where that makes sense ---------- */
document.querySelectorAll('.pad button').forEach(b => {
  let h = 0; const end = () => { clearTimeout(h); b.classList.remove('down'); };
  b.addEventListener('touchstart', e => { e.preventDefault(); b.classList.add('down'); b.click(); if (page === 'sokoban'){ const again = () => { b.click(); h = setTimeout(again, 170); }; h = setTimeout(again, 330); } }, {passive: false});
  b.addEventListener('touchend', end); b.addEventListener('touchcancel', end);
});

/* ---------- wording: on a touch screen "click" reads "tap", in the page and in text drawn on a canvas ---------- */
const same = (w, t) => w === w.toUpperCase() ? t.toUpperCase() : /^[A-Z]/.test(w) ? t[0].toUpperCase() + t.slice(1) : t;
const say = t => t.replace(/\bpress (?:space|enter|esc|p)(?: or tab)?(?:,? or click| \(or click it\))/gi, m => same(m.slice(0, 5) === 'PRESS' ? 'PRESS' : m[0], /it\)/.test(m) ? 'tap it' : 'tap'))
  .replace(/\bright[- ]click/gi, m => same(m, 'press and hold')).replace(/\bmouse to move\b/gi, m => same(m[0] + 'x', 'slide to move'))
  .replace(/\b(click)(s|ing|ed)?\b(?! speed)/gi, (m, w, e) => { const l = (e || '').toLowerCase(); return same(m, l === 's' ? 'taps' : l === 'ing' ? 'tapping' : l === 'ed' ? 'tapped' : 'tap'); });
// never inside .cmt: those are the players' own words
const words = /^(typing|spelling|verbal|wordless|wordsmith|riddles|gettingwarmer|rarewords|closestsynonym|rhymeriddles|groupsoffour|boggle|anagram|crossword|cryptoquote|punchline|quiz-credits|quiz.*|classictrivia|party|whoami|werewolf|bingo|dontsayit|charades|surveysays|categories|neverhaveiever|wouldyourather|realorfake|dontpressthebutton|chrono)$/.test(page);      // games about words: only their help boxes
{
  const has = /click|mouse to move/i;
  const fix = n => { if (n.nodeType === 3){ if (has.test(n.data) && !/^(H1|TITLE|SCRIPT|STYLE)$/.test(n.parentNode ? n.parentNode.tagName : '')){ const t = say(n.data); if (t !== n.data) n.data = t; } } else if (n.nodeType === 1 && !n.classList.contains('cmt') && has.test(n.textContent)) for (const c of [...n.childNodes]) fix(c); };
  const main = document.querySelector('main') || document.body; if (words){ if (page !== 'chrono') document.querySelectorAll('details').forEach(fix); } else { fix(main);
  new MutationObserver(l => { for (const m of l){ const at = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (at && at.closest('.cmt')) continue; if (m.type === 'characterData') fix(m.target); else for (const n of m.addedNodes) fix(n); } }).observe(main, {childList: true, subtree: true, characterData: true});
  for (const k of ['fillText', 'strokeText', 'measureText']){ const o = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function(t, ...r){ return o.call(this, typeof t === 'string' && has.test(t) ? say(t) : t, ...r); }; } }
}

/* ---------- menus and results lying over a short picture: the picture grows until the whole menu fits ---------- */
if (phone){
  const ps = [...document.querySelectorAll('main [class*="-panel"],main [class*="-over"],main [class*="-menu"]')].filter(e => e.offsetParent !== undefined && getComputedStyle(e).position === 'absolute' && e.parentElement);
  const fitP = () => { const need = new Map(); const was0 = root.classList.contains('ph-menu'), m0 = ps.some(p => p.offsetHeight > 0 && !p.hidden && p.children.length && getComputedStyle(p).visibility !== 'hidden'); root.classList.toggle('ph-menu', m0);
    if (was0 && !m0) setTimeout(() => { if (wide()) window.PHSHOW && PHSHOW(); else if (scrollY > 40) scrollTo(0, 0); }, 40);      // the long menu is gone: back up to the game
    for (const p of ps){ const box = p.parentElement; if (!need.has(box)) need.set(box, 0); if (p.hidden || !p.offsetHeight || !p.children.length) continue;
      const s = getComputedStyle(p); let a = 1e9, b = -1e9, sum = 0; const col = s.flexDirection === 'column' || s.display !== 'flex';
      for (const c of p.children){ const cs = getComputedStyle(c); if (cs.position === 'absolute' || cs.display === 'none') continue; const mt = parseFloat(cs.marginTop) || 0, mb = parseFloat(cs.marginBottom) || 0, h = Math.max(c.offsetHeight, c.scrollHeight + 4) + mt + mb; sum = col ? sum + h + (parseFloat(s.rowGap) || 0) : Math.max(sum, h); }
      need.set(box, Math.max(need.get(box), sum + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + 8)); }
    for (const [box, n] of need){ const was = box.style.minHeight; box.style.minHeight = ''; const grow = n > box.clientHeight + 2; if (grow) box.style.minHeight = Math.ceil(n + box.offsetHeight - box.clientHeight) + 'px'; box.classList.toggle('ph-grown', grow); if (was !== box.style.minHeight && !grow && wide() && window.PHSHOW) setTimeout(PHSHOW, 60); } };
  const grows = !/^(bloxorium|mathcrossword|hitthenumber|chickenarmy|motomania|chrono)$/.test(page);
  if (!grows){ const see = () => root.classList.toggle('ph-menu', ps.some(p => p.offsetHeight > 0)); for (const p of ps) new MutationObserver(see).observe(p, {attributes: true, childList: true}); see(); addEventListener('resize', see); }
  if (ps.length && grows){ let t = 0; const later = () => { if (!t) t = setTimeout(() => { t = 0; fitP(); }, 30); };
    const mo = new MutationObserver(later); for (const p of ps) mo.observe(p, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style']}); addEventListener('resize', later); addEventListener('load', later); if (document.fonts) document.fonts.ready.then(later); later(); }
}
if (phone){
  document.querySelectorAll('details.gi-box[open],.cy-page details[open]').forEach(d => d.removeAttribute('open'));
  /* ---------- header: one row. Short back button, the title fitted to the room, icons for sound ---------- */
  const bar = document.querySelector('.bar,.mo-bar,.chb-bar,.vih-bar,.ay-barr');
  if (bar){
    bar.classList.add('ph-bar');
    const icon = b => { const m = /^(Sound|Music): (on|off)/.exec(b.textContent.trim()); if (m){ b.dataset.ph = (m[1] === 'Music' ? '♫' : m[2] === 'on' ? '🔊' : '🔇'); b.classList.toggle('ph-off', m[2] === 'off'); b.setAttribute('aria-label', m[0]); } };
    bar.querySelectorAll('button').forEach(b => { icon(b); new MutationObserver(() => icon(b)).observe(b, {childList: true, characterData: true, subtree: true}); });
    const st = bar.querySelector('.stats'); if (st && st.querySelector('span:not(button span)')) bar.classList.add('ph-two');
    const h = bar.querySelector('h1');
    const fit = () => { if (!h) return; h.style.fontSize = ''; let s = Math.min(26, parseFloat(getComputedStyle(h).fontSize)); h.style.fontSize = s + 'px'; const room = h.clientWidth;
      while (s > 14 && (h.scrollWidth > h.clientWidth + 1 || h.offsetHeight > 46) && room){ s -= 1; h.style.fontSize = s + 'px'; } };
    fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit); addEventListener('load', fit);
  }
}

/* ---------- on-screen controls ---------- */
const NAMES = {' ': 'Space', ArrowLeft: 0, ArrowRight: 0, ArrowUp: 0, ArrowDown: 0, Enter: 0, Escape: 0, Shift: 'ShiftLeft'};
const code = k => k in NAMES ? NAMES[k] || k : /\d/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase();
const down = new Set();
function key(k, on){ if (on === down.has(k)) return; on ? down.add(k) : down.delete(k); document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', {key: k, code: code(k), bubbles: true, cancelable: true})); }
const L = 'ArrowLeft', R = 'ArrowRight', U = 'ArrowUp', D = 'ArrowDown', P = ['II', 'p', 'sm', 'Pause'];
/* a pad: after = the box it goes under; left / right = lists of buttons [label, key, class, spoken name], or 'dpad' (four ways), 'stick' (a thumb stick that calls PADFN) */
const PADS = {
  stickmanofgod: {help: 'arrows run, jump and dodge; the buttons punch, kick, grab, block and do the big moves.', after: '#sogwrap', left: 'dpad', right: [['Fists', 'q', 'sp'], ['Skull', 'w', 'sp'], ['Whirl', 'e', 'sp'], ['Punch', 'a', 'main'], ['Kick', 's', 'main'], ['Grab', 'd'], ['Block', 'f']], cols: 4, top: [P], names: {ArrowUp: 'jump', ArrowDown: 'dodge'}},
  scavenger: {help: 'arrows move, FIRE shoots.', after: '#sscab', left: 'dpad', right: [['FIRE', ' ', 'big']], top: [P]},
  marauders: {help: 'arrows move, FIRE shoots.', after: '#mrcab', left: [['◀', L, 'big'], ['▶', R, 'big']], right: [['FIRE', ' ', 'big']], top: [P]},
  impossible: {help: 'use either set of arrows, or drag a finger on the game.', after: '#tgiwrap', left: 'dpad8', right: 'dpad8', top: [P]},
  motomania: {help: 'the gas is always on. ◀ ▶ steer, hold DRIFT in turns, ITEM uses what you picked up.', after: '#moscreen', left: [['◀', L, 'big'], ['▶', R, 'big']], right: [['Brake', D], ['Item', 'x', 'main'], ['DRIFT', ' ', 'big']], top: [['II', 'Escape', 'sm', 'Pause']]},
  asteroidz: {help: 'left stick flies, right stick aims and fires. Rocket and Warp are the small buttons.', after: '#azframe', left: 'stick', right: 'stick', top: [['Rocket', 'fn:rocket', 'sm'], ['Warp', 'f', 'sm'], P]},
  chrono: {help: 'left stick runs, push it up to jump and down to crouch. Right stick aims and fires. Hold Wake beside a pod.', after: '#chbscreen', left: 'stick', right: 'stick', top: [['Jump', 'w', 'sm main'], ['Wake', 'e', 'sm'], ['Reload', 'r', 'sm'], ['Grenade', 'g', 'sm'], ['Gun', 'fn:gun', 'sm'], ['Gear', 'f', 'sm'], ['Slow', 'Shift', 'sm'], P]},
  apocalypseyesterday: {help: 'left stick walks (all the way up to sprint), a finger on the picture looks around, hold Use to buy, open and repair.', after: '#ayscreen', left: 'stick', right: [['Aim', 'fn:aim'], ['Use', 'e', 'main'], ['Reload', 'r'], ['FIRE', 'fn:fire', 'big']], top: [['Hit', 'v', 'sm'], ['Slide', 'c', 'sm'], ['Jump', ' ', 'sm'], ['Shove', 'f', 'sm'], ['Bomb', 'g', 'sm'], ['Gun', 'q', 'sm'], ['Rage', 'z', 'sm'], ['Turn', 'x', 'sm'], P]}
};
const WIDE = ['stickmanofgod', 'scavenger', 'impossible', 'motomania', 'asteroidz', 'chrono', 'apocalypseyesterday', 'chase', 'scribble', 'sodajet', 'quickdraw', 'legionofarrows', 'bombit', 'skyshield', 'findcountry', 'findstate', 'capitals', 'chickenarmy'];
const SIDE = ['motomania', 'chrono', 'apocalypseyesterday'];
const FN = window.PADFN = {};     // a game may add functions here: PADFN.left(x, y, held), PADFN.right(...), PADFN.rocket(held)...
let anchor = null, pad = null;
function el(cls, txt){ const e = document.createElement('div'); e.className = cls; if (txt) e.textContent = txt; return e; }
function button([label, k, cls, name]){
  const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'ph-b ' + (cls || ''); b.textContent = label; if (name) b.setAttribute('aria-label', name);
  const set = on => { b.classList.toggle('down', on); if (k.startsWith('fn:')){ const f = FN[k.slice(3)]; if (f) f(on); } else key(k, on); };
  hold(b, () => set(true), null, () => set(false)); return b;
}
function hold(b, start, move, end){     // one finger from touching to letting go, never seen by the game underneath
  let id = null;
  b.addEventListener('touchstart', e => e.preventDefault(), {passive: false});
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; try { b.setPointerCapture(id); } catch (x){} start(e); });
  b.addEventListener('pointermove', e => { e.stopPropagation(); if (e.pointerId === id && move) move(e); });
  const up = e => { e.stopPropagation(); if (e.pointerId !== id) return; id = null; end(e); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
}
function dpad(diag, names){
  const d = el('ph-d'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Direction buttons');
  const a = [['u', '▲', U], ['l', '◀', L], ['r', '▶', R], ['d', '▼', D]].map(([c, t, k]) => { const x = el('ph-a ' + c, t); if (names && names[k]) x.appendChild(el('ph-n', names[k])); d.appendChild(x); return [x, k]; });
  const show = ks => { for (const [x, k] of a){ x.classList.toggle('down', ks.includes(k)); if (!ks.includes(k)) key(k, false); } for (const k of ks) key(k, true); };
  const at = e => { const r = d.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, m = Math.hypot(x, y); if (m < 11) return show([]);
    const ks = []; if (diag){ if (Math.abs(x) > m * .383) ks.push(x < 0 ? L : R); if (Math.abs(y) > m * .383) ks.push(y < 0 ? U : D); } else ks.push(Math.abs(x) > Math.abs(y) ? (x < 0 ? L : R) : y < 0 ? U : D); show(ks); };
  hold(d, at, at, () => show([])); return d;
}
function stick(side, label){
  const s = el('ph-s'), t = el('ph-t'); s.appendChild(t); s.appendChild(el('ph-n', label));
  const at = e => { const r = s.getBoundingClientRect(), R2 = r.width / 2; let x = (e.clientX - r.x - R2) / (R2 * .62), y = (e.clientY - r.y - R2) / (R2 * .62); const m = Math.hypot(x, y); if (m > 1){ x /= m; y /= m; } t.style.transform = `translate(${x * R2 * .55}px,${y * R2 * .55}px)`; if (FN[side]) FN[side](x, y, true); };
  hold(s, at, at, () => { t.style.transform = ''; if (FN[side]) FN[side](0, 0, false); }); return s;
}
const cfg = PADS[page];
if (cfg && (anchor = document.querySelector(cfg.after))){
  root.classList.add('has-pad'); pad = el('ph-pad'); pad.id = 'phpad'; pad.dataset.g = page;
  const side = (s, name) => { const w = el('ph-' + name); if (s === 'dpad' || s === 'dpad8') w.appendChild(dpad(s === 'dpad8', cfg.names)); else if (s === 'stick') w.appendChild(stick(name, name === 'left' ? 'Move' : 'Aim + fire')); else { if (cfg.cols && name === 'right') w.style.setProperty('--n', cfg.cols); s.forEach(b => w.appendChild(button(b))); } return w; };
  if (cfg.top){ const t = el('ph-top'); cfg.top.forEach(b => t.appendChild(button(b))); pad.appendChild(t); }
  pad.appendChild(side(cfg.left, 'left')); pad.appendChild(side(cfg.right, 'right'));
  if (cfg.help){ const u = document.querySelector('.gi-box ul'); if (u){ const l = document.createElement('li'); l.innerHTML = '<b>On a phone:</b> ' + cfg.help; u.prepend(l); } }
  anchor.after(pad); if (phone) padH = pad.offsetHeight || 170;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { for (const e of es) pad.classList.toggle('away', e.intersectionRatio < .4); }, {threshold: [0, .4, 1]}).observe(anchor);
}
const drop = () => { for (const k of [...down]) key(k, false); }; addEventListener('blur', drop); document.addEventListener('visibilitychange', () => { if (document.hidden) drop(); });

/* ---------- sideways: the game fills the screen ---------- */
if (phone){
  const game = () => anchor || document.querySelector('.gi-main,.gi-layout,.stage canvas,.stage');
  const show = () => { if (!wide() || page === 'index') return; const g = game(); if (g) scrollTo(0, Math.max(0, g.getBoundingClientRect().top + scrollY - 3)); };
  window.PHSHOW = show; let was = wide(); addEventListener('resize', () => { if (wide() !== was){ was = wide(); setTimeout(show, 120); setTimeout(show, 500); } });
  addEventListener('load', () => setTimeout(show, 150));
  if (SIDE.includes(page) && anchor){     // these are too small to read upright: ask for sideways first
    const c = el('ph-ask'); c.innerHTML = '<b>⟳</b><p>This game is made for a wide screen.<br>Turn your phone sideways to play.</p><small>Nothing happens? Turn off the rotation lock on your phone.</small><button type="button">Play upright anyway</button>';
    c.querySelector('button').onclick = () => { c.remove(); root.classList.remove('ph-asking'); /* the menu under it counts as open from now on */ dispatchEvent(new Event('resize')); }; root.classList.add('ph-asking'); anchor.before(c);
  }
  if (WIDE.includes(page)) addEventListener('DOMContentLoaded', () => { const g = pad || game(); if (!g) return; const t = el('ph-turn', '⟳ Turn your phone sideways for a bigger game'); g.after(t); });
}
})();
