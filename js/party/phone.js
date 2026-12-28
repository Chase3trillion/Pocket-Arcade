/* Party Games: what a guest sees on their phone. new PGPhone(box, {code, connect, name, face, quick}). It only shows what the big screen tells it to and sends back what is tapped or typed.
   Views (v.k): lobby, wait, text, pick, task, end. All text from others goes through esc(). */
window.PGPhone = function(root, opt = {}){
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])), LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } };
let C = null, me = null, V = null, sent = false, left = 0, t0 = 0, tm = 0, fxT = 0, joined = false, name = opt.name || LS('pgName'), face = opt.face == null ? +LS('pgFace') || Math.floor(Math.random() * PGA.GUESTS.length) : opt.face, code = (opt.code || '').toUpperCase(), paused = false;
root.classList.add('pp'); const q = s => root.querySelector(s), set = (h, cls = '') => { clearInterval(fxT); root.className = 'pp' + (opt.quick ? ' pp-in' : '') + (cls ? ' ' + cls : ''); root.innerHTML = h; };
const buzz = n => { try { if (!opt.quick) navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

/* ---------- coming in ---------- */
function joinForm(err = '', busy = false){
  joined = false; set(`<form class="pp-join"><h2>Join the party</h2>${err ? `<p class="pp-err" role="alert">${esc(err)}</p>` : ''}
    <label>Room code<input id="ppcode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code)}"></label>
    <label>Your name<input id="ppname" maxlength="12" autocomplete="off" placeholder="Name" value="${esc(name)}"></label>
    <p class="pp-lab">Who are you tonight?</p><div class="pp-faces">${PGA.GUESTS.map((g, i) => `<button type="button" data-f="${i}" aria-label="${g[0]}" class="${i === face ? 'on' : ''}">${PGA.face(i, i === face ? 'win' : 'ok')}</button>`).join('')}</div>
    <button class="pp-go" ${busy ? 'disabled' : ''}>${busy ? 'Knocking on the door…' : 'Come in'}</button></form>`, 'g-lobby');
  root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { face = +b.dataset.f; name = q('#ppname').value; code = q('#ppcode').value.toUpperCase(); const f = document.activeElement; joinForm(err); });
  q('form').onsubmit = e => { e.preventDefault(); code = q('#ppcode').value.toUpperCase().replace(/[^A-Z]/g, ''); name = q('#ppname').value.trim(); if (code.length !== 4) return joinForm('The room code is the four letters on the big screen.'); if (!name) return joinForm('Type your name first.'); LS('pgName', name); LS('pgFace', face); joinForm('', true); enter(); };
}
function enter(){
  if (C) C.stop(); let id = LS('pgMe'); if (!/^[a-z0-9]{24}/.test(id)){ id = PGN.secret() + PGN.secret().slice(0, 9); LS('pgMe', id); }
  C = PGN.phone(code, id, {open(){ C && hi(); setTimeout(hi, 0); }, msg: got, drop(){ if (joined) q('.pp-off') || root.insertAdjacentHTML('beforeend', '<div class="pp-off">Finding the party again…</div>'); }, host(on){ if (!on && joined) root.insertAdjacentHTML('beforeend', '<div class="pp-off">The big screen went away. Waiting for it…</div>'); else { const o = q('.pp-off'); o && o.remove(); if (on) hi(); } },
    dead(c){ C = null; joinForm({4001: '', 4002: 'There is no party with that code. Check the letters on the big screen.', 4003: 'That room is full.', 4004: 'The host asked you to leave this party.', 4005: 'You opened the party in another tab. Play there, or come in again here.', 4006: 'The party is over. Thanks for coming!'}[c] || 'I can\'t reach that room. Check your internet and try again.'); }});
}
const hi = () => C && C.send({t: 'hi', name, face, page: 'party'});

/* ---------- messages from the big screen ---------- */
function got(m){
  if (m.t === 'me'){ me = m; joined = true; const o = q('.pp-off'); o && o.remove(); return; }
  if (m.t === 'go'){ if (['headbands', 'whoami', 'werewolf', 'bingo', 'dontsayit', 'charades', 'surveysays', 'categories', 'neverhaveiever', 'wouldyourather'].includes(m.page)) location.href = m.page + '.html?go=1&r=' + code + (/server=local/.test(location.search) ? '&server=local' : ''); return; }
  if (m.t === 'no'){ C && C.stop(); C = null; return joinForm(m.why); }
  if (m.t === 'pts'){ if (me) me.pts = m.pts; const e = q('.pp-pts'); if (e) e.textContent = m.pts.toLocaleString('en-US'); return; }
  if (m.t === 'err'){ sent = false; const e = q('.pp-err'); if (e){ e.textContent = m.msg; e.hidden = false; } root.querySelectorAll('.pp-body button,.pp-body input,.pp-body textarea').forEach(b => { if (!b.dataset.x) b.disabled = false; }); buzz(60); return; }
  if (m.t === 'fill'){ const i = q('.pp-in1'); if (i){ i.value = m.text; count(); } return; }
  if (m.t === 'now'){ if (V && V.k === 'text' && !sent) submit(true); return; }
  if (m.t === 'pause'){ paused = m.on; root.classList.toggle('pp-paused', paused); if (m.left != null){ left = m.left; t0 = performance.now(); } return; }
  if (m.t === 'v') show(m);
}
const send = o => C && C.send(o), answer = a => { if (sent || paused) return; sent = true; send({t: 'a', n: V.n, a}); PGS && opt.quick !== 2 && PGS.play('lock'); buzz(25); };
function top(){ return `<header class="pp-top"><span class="pp-me">${me ? PGA.face(me.face) + `<b>${esc(me.name)}</b>` : ''}</span><span class="pp-clock" hidden></span><span class="pp-pts">${me && me.pts != null ? me.pts.toLocaleString('en-US') : ''}</span></header>`; }
const boss = v => v.boss ? `<footer class="pp-boss">${v.boss.map(([c, l]) => `<button data-c="${c}">${esc(l)}</button>`).join('')}</footer>` : '';
const big = s => { const n = (s || '').length; return n > 110 ? 'xs' : n > 60 ? 's' : n > 28 ? 'm' : 'l'; };
function show(v){
  V = v; sent = false; left = v.tl || 0; t0 = performance.now(); paused = !!v.paused; let b = ''; const H = v.h ? `<h2 class="${big(v.h)}">${esc(v.h).replace(/_{3,}/g, '<i class="pp-gap"></i>')}</h2>` : '', T = v.p ? `<p class="pp-sub">${esc(v.p)}</p>` : '', E = '<p class="pp-err" role="alert" hidden></p>';
  if (v.k === 'lobby') b = `<div class="pp-mid">${PGA.face(me ? me.face : face, 'win', 'pf')}</div>${H}${T}${v.add ? `<details class="pp-add"><summary>Add your own question</summary><form><label>Kind<select id="ppkind"><option value="most">Who is most likely to…</option><option value="joke">Start of a joke</option></select></label><label>Your text<input id="ppadd" maxlength="90" autocomplete="off" placeholder="steal a traffic cone"></label><button>Add it</button><p class="pp-ok" hidden></p></form></details>` : ''}`;
  else if (v.k === 'wait') b = `<div class="pp-mid">${PGA.face(me ? me.face : face, v.mood || 'ok', 'pf')}</div>${H}${T}`;
  else if (v.k === 'text') b = `${H}${T}<form class="pp-text"><textarea class="pp-in1" rows="2" maxlength="${v.max || 45}" placeholder="${esc(v.ph || 'Type here')}" enterkeyhint="send" autocomplete="off"></textarea><small class="pp-count"></small>${E}<button class="pp-go">${esc(v.btn || 'Send it')}</button>${v.fake ? '<button type="button" class="pp-alt">Give me one</button>' : ''}</form>`;
  else if (v.k === 'pick') b = `${H}${T}${E}<div class="pp-opts ${v.o.some(o => o.f != null) ? 'faces' : ''} ${v.fx ? 'fx-' + v.fx : ''}">${v.o.map((o, i) => `<button data-i="${o.i}" ${o.x ? 'disabled data-x="1"' : ''} class="c${o.c == null ? i % 8 : o.c}">${o.f != null ? PGA.face(o.f) : ''}<span>${esc(v.fx === 'jumble' ? jumble(o.l) : o.l)}</span>${o.x ? `<em>${esc(o.x)}</em>` : ''}</button>`).join('')}</div>${v.fx === 'ice' ? '<button class="pp-ice" aria-label="Break the ice"><b>Frozen!</b><span>Tap to smash the ice</span></button>' : ''}`;
  else if (v.k === 'task') b = `<div class="pp-task ${v.bad ? 'bad' : ''}"><small>${esc(v.tag || '')}</small>${H}${T}</div>`;
  else if (v.k === 'end') b = `<div class="pp-mid">${PGA.face(me ? me.face : face, v.place === 1 ? 'win' : v.place > 3 ? 'sad' : 'ok', 'pf')}</div><h2 class="l">${esc(v.h)}</h2>${T}${(v.aw || []).map(a => `<p class="pp-award">${esc(a)}</p>`).join('')}`;
  set(top() + `<div class="pp-body k-${v.k}">${b}</div>` + boss(v), 'g-' + (v.g || 'lobby') + (paused ? ' pp-paused' : '')); wire(v);
}
const jumble = s => s.split(' ').map(w => { if (w.length < 4) return w; const a = [...w.slice(1, -1)]; for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return w[0] + a.join('') + w.slice(-1); }).join(' ');
function count(){ const i = q('.pp-in1'), c = q('.pp-count'); if (i && c) c.textContent = `${i.value.length}/${i.maxLength}`; }
function submit(auto){ const i = q('.pp-in1'); if (!i) return; const t = i.value.replace(/\s+/g, ' ').trim(); if (!t){ if (!auto) i.focus(); return; } if (sent) return; answer(t); q('.pp-text').querySelectorAll('button,textarea').forEach(b => b.disabled = true); }
function wire(v){
  root.querySelectorAll('.pp-boss button').forEach(b => b.onclick = () => { send({t: 'lead', c: b.dataset.c}); b.disabled = true; setTimeout(() => b.disabled = false, 1200); });
  if (v.k === 'text'){ const f = q('.pp-text'), i = q('.pp-in1'); count(); i.oninput = count; i.onkeydown = e => { if (e.key === 'Enter'){ e.preventDefault(); submit(); } }; f.onsubmit = e => { e.preventDefault(); submit(); }; const a = q('.pp-alt'); if (a) a.onclick = () => send({t: 'fakeit', n: v.n}); if (!opt.quick) i.focus({preventScroll: true}); }
  if (v.k === 'pick'){
    const box = q('.pp-opts'); box.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.disabled || sent) return; answer(+b.dataset.i); box.classList.add('done'); b.classList.add('chosen'); box.querySelectorAll('button').forEach(x => x.disabled = true); });
    if (v.fx === 'ice'){ let n = 7; const ice = q('.pp-ice'); ice.onclick = () => { n--; ice.style.setProperty('--n', 7 - n); ice.classList.remove('hit'); void ice.offsetWidth; ice.classList.add('hit'); PGS && PGS.play('crack'); buzz(15); if (n <= 0) ice.remove(); }; }
    if (v.fx === 'run'){ const bs = [...box.children], mix = () => { if (!sent && !paused) bs.forEach(b => b.style.order = Math.random() * 100 | 0); }; mix(); fxT = setInterval(mix, 1500); }
  }
  const add = q('.pp-add form'); if (add){ const inp = q('#ppadd'), kind = q('#ppkind'); kind.onchange = () => inp.placeholder = kind.value === 'most' ? 'steal a traffic cone' : 'The worst thing to say to a clown.'; add.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t.length < 4) return; send({t: 'add', kind: kind.value, text: t}); inp.value = ''; const ok = q('.pp-ok'); ok.hidden = false; ok.textContent = 'Added to the pile for tonight.'; }; }
}
tm = setInterval(() => { const c = q('.pp-clock'); if (!c || !left || paused) return; const s = Math.max(0, Math.ceil(left - (performance.now() - t0) / 1000)); c.hidden = false; c.textContent = s; c.classList.toggle('low', s <= 5); }, 200);
if (opt.connect){ C = opt.connect({msg: got, dead(){ set('<div class="pp-body"><h2>Bye!</h2></div>', 'g-lobby'); }}); setTimeout(hi, 30); } else joinForm();
this.stop = () => { clearInterval(tm); clearInterval(fxT); C && C.stop(); root.innerHTML = ''; };
};
