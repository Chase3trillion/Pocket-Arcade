/* Shared by several games (Dec 2026): the daily challenge (same level for everyone today, by the local date)
   and the brag bar (a short line about your result with a Copy button, to send to friends).
   PA.seed(game)        -> a number for today's challenge in this game (same on every computer today)
   PA.rng(seed)         -> random numbers from a seed
   PA.day()             -> challenge number (day 1 = 1 Dec 2026)
   PA.today(game)       -> {best, tries} for today's challenge
   PA.record(game, score, lowerIsBetter) -> {best, tries, isBest}
   PA.untilNext()       -> "5h 12m" until the next challenge
   PA.brag(el, line, page) -> fills el (a .dc-brag box) with the line and a Copy button; PA.unbrag(el) hides it */
window.PA = (() => {
  const pad = n => String(n).padStart(2, '0');
  const dateKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function day(){ const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 1)) / 864e5) + 1; }
  function seed(game){ let h = 2166136261; for (const ch of game + '|' + dateKey()){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(s){ s >>>= 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const all = () => { try { return JSON.parse(localStorage.getItem('paDaily') || '{}'); } catch (e) { return {}; } };
  function today(game){ const r = all()[game]; return r && r.date === dateKey() ? r : {date: dateKey(), best: null, tries: 0}; }
  function record(game, score, lower){
    const A = all(), r = today(game);
    r.tries++;
    const isBest = r.best == null || (lower ? score < r.best : score > r.best);
    if (isBest) r.best = score;
    A[game] = r; try { localStorage.setItem('paDaily', JSON.stringify(A)); } catch (e) {}
    return {best: r.best, tries: r.tries, isBest};
  }
  function untilNext(){ const d = new Date(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d, mins = Math.ceil(m / 6e4); return `${(mins / 60) | 0}h ${pad(mins % 60)}m`; }
  const SITE = 'https://chase3trillion.github.io/Pocket-Arcade/';
  function copy(text){
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); return Promise.resolve();
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  function brag(el, line, page){
    if (!el) return;
    const full = line + ' ' + SITE + page;
    el.innerHTML = `<span class="dc-line">${esc(line)}</span><button type="button" class="dc-copy">Copy</button>`;
    el.hidden = false; el.classList.remove('dc-in'); void el.offsetWidth; el.classList.add('dc-in');
    const b = el.querySelector('.dc-copy');
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.addEventListener('click', e => { e.stopPropagation(); copy(full).then(() => { b.textContent = 'Copied!'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1600); }); b.blur(); });
  }
  function unbrag(el){ if (el) el.hidden = true; }
  return {seed, rng, day, today, record, untilNext, brag, unbrag, copy};
})();
