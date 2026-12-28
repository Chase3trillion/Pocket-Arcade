/* Party Games: the five games. Each has: rules (what the host can change), how() (the short explanation), est() (seconds per round, for the plan) and play(r, E, info).
   A rule is {k, l: label, d: default, h: help} plus one of  b: on/off,  n: [min, max],  o: pick one,  m: pick several,  or nothing = a text box. E comes from host.js. */
(() => {
const YOURS = kind => [{k: 'src', l: 'Which questions', o: [['mix', 'Yours first, then ours'], ['own', 'Only yours']], d: 'mix'}, {k: 'own', l: 'Your own, one on each line', d: '', ph: kind}];
/* the host's own lines and what guests sent in come first, then our pile */
function draw(E, r, kind, ours){
  const own = [...E.lines(r.own), ...E.G.added[kind]].map(E.tame), used = E.G.mem[kind] = E.G.mem[kind] || new Set(), left = own.filter(x => !used.has(x)); if (left.length){ const c = E.some(left); used.add(c); return c; }
  return r.src === 'own' && own.length ? E.some(own) : E.deck(kind, E.lines(ours));
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), gap = (E, s, fill) => E.esc(s).replace(/_{3,}/, fill == null ? '<i class="gap"></i>' : `<mark>${E.esc(fill)}</mark>`);
const names = (E, a) => a.map(E.P).join(', ').replace(/, ([^,]*)$/, ' and $1'), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ================= Most Likely To ================= */
const most = {
  id: 'most', name: 'Most Likely To', short: 'Everybody votes in secret: which friend fits the question?', est: (r, n) => r.per * 26,
  how: r => ['You get a question like: who is most likely to fight a goose?', r.self ? 'Vote for a friend, or for yourself.' : 'Vote for a friend. Not for yourself!', r.pts === 'crowd' ? 'Vote the same as most people and you score.' : r.pts === 'star' ? 'The friend with the most votes scores.' : 'You score when you vote with the crowd, and when people vote for you.'],
  rules: [{k: 'per', l: 'Questions in a round', n: [1, 6], d: 2}, {k: 'pts', l: 'Who gets points', o: [['both', 'Both'], ['crowd', 'Whoever votes with the crowd'], ['star', 'Whoever gets the votes']], d: 'both'}, {k: 'show', l: 'Show who voted for whom', b: 1, d: 0, h: 'Off keeps every vote secret, so people dare more.'}, {k: 'self', l: 'You may vote for yourself', b: 1, d: 1}, ...YOURS('steal a traffic cone\nforget this party ever happened')],
  async play(r, E){
    const ps = E.here(); for (let k = 0; k < r.per; k++){
      const q = draw(E, r, 'most', PGC.MOST).replace(/[?.]+$/, ''), Q = `<p class="ld">Who is most likely to</p><h2 class="${E.size(q)}">${E.esc(q)}?</h2>`; E.all({k: 'wait', h: 'Listen…', p: 'Look at the big screen.'}); E.main(`<div class="pc">${Q}</div>`); E.sfx('whoosh'); await E.say(`Who is most likely to ${q}?`, 1600);
      const list = E.here().concat(ps.filter(p => !E.here().includes(p) && E.G.players.includes(p))), got = await E.ask(ps, p => ({k: 'pick', h: `Who is most likely to ${q}?`, o: list.filter(x => r.self || x !== p).map(x => ({i: list.indexOf(x), l: x === p ? 'Me!' : x.name, f: x.face}))}), {secs: 25});
      const v = list.map(() => []); got.forEach((a, p) => v[a] && v[a].push(p)); const top = Math.max(0, ...v.map(x => x.length)); E.all({k: 'wait', h: 'The votes are in!', p: 'Look at the big screen.', mood: 'wow'});
      E.main(`<div class="pc slim">${Q}</div><div class="votes k${list.length}">${list.map((p, i) => `<div class="v" data-i="${i}">${E.face(p, 'ok')}<b>${E.esc(p.name)}</b><div class="tok">${v[i].map(x => r.show ? E.face(x, 'ok', 'mini') : '<i></i>').join('')}</div></div>`).join('')}</div>`); E.sfx('roll'); await E.wait(1700);
      const el = document.querySelectorAll('.votes .v'); if (!top){ el.forEach(e => e.classList.add('open')); await E.say('Nobody voted. Shy group.', 1800); continue; }
      const star = list.filter((p, i) => v[i].length === top); el.forEach((e, i) => { e.classList.add('open'); if (v[i].length === top) e.classList.add('top'); }); E.sfx('tada');
      star.forEach(p => E.stat(p, 'likely', top)); if (r.pts !== 'star') got.forEach((a, p) => { if (v[a].length === top && got.size > 1 && top > 1) E.add(p, 500); }); if (r.pts !== 'crowd') list.forEach((p, i) => E.add(p, v[i].length * 100));
      await E.say(star.length > 1 ? `It's a tie between ${star.map(p => p.name).join(' and ')}!` : `${star[0].name}! ${E.some(['Of course.', 'Nobody is surprised.', 'We all knew it.', 'Congratulations, I think.', 'The people have spoken.'])}`, 2600); await E.next(1500);
    }
  }
};

/* ================= Fake Answer ================= */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, '').replace(/\b(a|an|the|some)\b/g, '').replace(/\s+/g, '');
function near(a, b){ a = norm(a); b = norm(b); if (!a || !b) return false; if (a === b || a + 's' === b || b + 's' === a) return true; if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); }
const facts = () => PGC.F = PGC.F || PGC.FACTS.trim().split('\n').map(l => { const [t, q, a, ...f] = l.replace(/^!/, '').split('|'); return {l, t, q, a: a.split(';'), f}; });
const fake = {
  id: 'fake', name: 'Fake Answer', short: 'A strange true fact with a word missing. Make up a fake, then find the real one.', est: (r, n) => r.per * (78 + n * 5),
  how: r => ['You see a strange fact that is really true, but one word is missing.', 'Everybody makes up a fake answer that sounds real.', 'Then find the true answer. You also score for everyone who falls for your fake.'],
  rules: [{k: 'per', l: 'Facts in a round', n: [1, 4], d: 1}, {k: 'topics', l: 'Topics', m: Object.entries(PGC.TOPICS), d: Object.keys(PGC.TOPICS)}, {k: 'pts', l: 'Points', o: [['even', 'Truth 1,000, each person fooled 500'], ['liar', 'Lying pays more: 500 and 1,000'], ['truth', 'Knowing pays more: 1,500 and 250']], d: 'even'}, {k: 'pad', l: 'Extra fakes made up by the game', n: [0, 3], d: 1, u: ['fake', 'fakes']}, {k: 'help', l: '"Give me one" button for people with no ideas', b: 1, d: 1}],
  async play(r, E){
    const [T, F] = {even: [1000, 500], liar: [500, 1000], truth: [1500, 250]}[r.pts], ps = E.here();
    for (let k = 0; k < r.per; k++){
      const line = E.deck('fact-' + [...r.topics].sort().join(''), facts().filter(f => r.topics.includes(f.t)).map(f => f.l)), f = facts().find(x => x.l.replace(/^!/, '') === line), art = /\b(a|an|the)\s*_{3}/i.test(f.q);
      const other = E.shuffle(facts().filter(x => x !== f && x.t === f.t && x.l[0] !== '!').map(x => x.f).flat()), pile = [...E.shuffle(f.f), ...other]; let at = 0; const lie = () => pile[at++ % pile.length], tidy = s => { s = s.replace(/[.!,;:"]+$/, '').replace(/^["']/, '').trim(); return (art ? s.replace(/^(a|an|the)\s+/i, '') : s).toUpperCase(); };
      E.all({k: 'wait', h: 'Listen…', p: 'Look at the big screen.'}); E.main(`<div class="pc"><h2 class="${E.size(f.q)}">${gap(E, f.q)}</h2></div>`); E.sfx('whoosh'); await E.say(f.q, 2600);
      const L = [], got = await E.ask(ps, p => ({k: 'text', h: f.q, p: 'Make up a fake answer that sounds real.', ph: 'Your fake answer', max: 40, fake: r.help, hint: p.bot ? [lie()] : 0}), {secs: 60, spare: () => { let s = lie(), n = 0; while (L.some(x => near(x.t, s)) && n++ < 9) s = lie(); return s; },
        check(p, a){ const t = tidy(a); if (!norm(t)) return 'Type a real word.'; if (f.a.some(x => near(t, x))) return 'Whoa, that is the real answer! Make up something else.'; if (L.some(x => near(x.t, t))) return 'Somebody already wrote that. Try something else.'; L.push({t, by: p}); }});
      let pad = L.length > 3 ? Math.min(r.pad, f.f.filter(x => !L.some(y => near(y.t, x))).length) : r.pad; if (L.length + pad < 2) pad = 2 - L.length; for (let g = 0; pad > 0 && g < 30; g++){ const t = tidy(f.f.find(x => !L.some(y => near(y.t, x))) || lie()); if (!L.some(x => near(x.t, t)) && !f.a.some(x => near(t, x))){ L.push({t, by: null}); pad--; } }
      const all = E.shuffle([...L, {t: tidy(f.a[0]), real: 1}]), ti = all.findIndex(x => x.real), Q = `<div class="pc slim"><h2 class="${E.size(f.q)}">${gap(E, f.q)}</h2></div>`;
      E.main(Q + `<div class="lies k${all.length}">${all.map((x, i) => `<div class="lie" style="--d:${i * .08}s"><span>${E.esc(x.t)}</span></div>`).join('')}</div>`); E.sfx('pop'); E.all({k: 'wait', h: 'Read them all', p: 'One of these is true.'}); await E.wait(1300 + all.length * 350);
      const vote = await E.ask(ps, p => ({k: 'pick', h: f.q, p: 'Which one is true?', right: ti, smart: .35, o: all.map((x, i) => ({i, l: x.t, x: x.by === p ? 'Yours' : ''}))}), {secs: 35}); E.all({k: 'wait', h: 'The votes are in!', p: 'Look at the big screen.', mood: 'wow'});
      const who = i => [...vote].filter(([, a]) => a === i).map(([p]) => p), els = [...document.querySelectorAll('.lie')];
      for (const [i, x] of all.map((x, i) => [i, x]).filter(([i, x]) => !x.real && who(i).length).sort((a, b) => who(a[0]).length - who(b[0]).length)){
        const w = who(i); els[i].classList.add('look'); els[i].insertAdjacentHTML('beforeend', `<div class="by">${w.map(p => E.face(p, 'ok', 'mini')).join('')}</div>`); E.sfx('roll'); await E.wait(1300); els[i].classList.remove('look'); els[i].classList.add('false'); els[i].insertAdjacentHTML('beforeend', `<em>${x.by ? 'Fake by ' + E.esc(x.by.name) : 'The game made it up'}</em>`); E.sfx('wrong');
        w.forEach(p => E.stat(p, 'fell')); if (x.by){ E.add(x.by, F * w.length); E.stat(x.by, 'fooled', w.length); } await E.wait(1700);
      }
      els.forEach((e, i) => { if (i !== ti) e.classList.add('dim'); }); els[ti].classList.add('look'); E.sfx('roll'); await E.wait(1100); const ok = who(ti); els[ti].classList.remove('look'); els[ti].classList.add('true'); els[ti].insertAdjacentHTML('beforeend', `<div class="by">${ok.map(p => E.face(p, 'win', 'mini')).join('')}</div><em>True!</em>`); E.sfx(ok.length ? 'tada' : 'boo'); ok.forEach(p => { E.add(p, T); E.stat(p, 'brain'); });
      document.querySelector('.pc h2').innerHTML = gap(E, f.q, f.a[0]); E.all(p => ({k: 'wait', h: ok.includes(p) ? 'You found it!' : 'It was: ' + f.a[0], mood: ok.includes(p) ? 'win' : 'sad'})); await E.say(ok.length ? `The real answer is ${f.a[0]}.` : `Nobody got it! The real answer is ${f.a[0]}.`, 2800); await E.next(1800);
    }
  }
};

/* ================= Trivia Showdown ================= */
const CAT = {A: 'Art and books', S: 'Science', P: 'Sports', E: 'Film, music, TV', G: 'Geography', H: 'History'}, SAB = {ice: ['Ice', 'smash the ice before you can answer'], jumble: ['Jumbled letters', 'the words are scrambled'], tiny: ['Tiny letters', 'the answers are very, very small'], run: ['Running answers', 'the buttons keep changing places']};
function bank(){ if (PGC.Q) return PGC.Q; const L = []; for (const c in CT_Q) CT_Q[c].trim().split('\n').forEach(l => { const [v, q, ...a] = l.split('|'); L.push({c, v, q, a: a.slice(0, 4)}); }); for (const v in GT_Q) GT_Q[v].trim().split('\n').forEach(l => { const [, q, ...a] = l.split('|'); L.push({c: 'G', v, q, a: a.slice(0, 4)}); }); return PGC.Q = L.filter(x => x.q && x.a.length === 4 && x.a.every(Boolean)); }
const trivia = {
  id: 'trivia', name: 'Trivia Showdown', short: 'A quiz where a wrong answer comes back to bite you.', est: (r, n) => r.per * (30 + (r.sab === 'pick' || r.sab === 'both' ? 9 : 0)),
  how: r => ['Pick the right answer on your phone.' + (r.speed ? ' Faster is worth more.' : ''), r.wrong === 'out' ? 'A wrong answer knocks you out until the next round.' : r.wrong === 'lose' ? 'A wrong answer costs you 300 points.' : 'A wrong answer costs you nothing. Well, almost nothing.', ...(r.sab === 'off' ? [] : [r.sab === 'wrong' ? 'And your phone gets sabotaged on the next question.' : r.sab === 'pick' ? 'The fastest right answer gets to sabotage somebody.' : 'Get it wrong and your next question is sabotaged. Be the fastest and you sabotage somebody else.'])],
  rules: [{k: 'per', l: 'Questions in a round', n: [1, 10], d: 3}, {k: 'topics', l: 'Topics', m: Object.entries(CAT), d: Object.keys(CAT)}, {k: 'level', l: 'How hard', o: [['e', 'Easy'], ['em', 'Easy and medium'], ['emh', 'Everything'], ['mh', 'Hard']], d: 'em'}, {k: 'wrong', l: 'A wrong answer', o: [['none', 'Costs nothing'], ['lose', 'Costs 300 points'], ['out', 'Knocks you out for the round']], d: 'none'}, {k: 'sab', l: 'Sabotage', o: [['both', 'Wrong answers and the fastest guest\'s pick'], ['wrong', 'Only for wrong answers'], ['pick', 'Only the fastest guest\'s pick'], ['off', 'None']], d: 'both'}, {k: 'kinds', l: 'Kinds of sabotage', m: Object.entries(SAB).map(([k, v]) => [k, v[0]]), d: Object.keys(SAB)}, {k: 'speed', l: 'Faster answers are worth more', b: 1, d: 1}],
  async play(r, E){
    const ps = E.here(), out = new Set(), hex = new Map();
    for (let k = 0; k < r.per; k++){
      let inn = ps.filter(p => !out.has(p) && E.G.players.includes(p)); if (!inn.some(p => p.on || p.bot)){ out.clear(); inn = ps.filter(p => E.G.players.includes(p)); }
      const pool = bank().filter(x => r.topics.includes(x.c) && r.level.includes(x.v)), text = E.deck('quiz' + [...r.topics].sort().join('') + r.level, pool.map(x => x.q)), q = pool.find(x => x.q === text), o = E.shuffle(q.a), ri = o.indexOf(q.a[0]);
      const Q = `<div class="pc quiz"><small>${CAT[q.c]}, question ${k + 1} of ${r.per}</small><h2 class="${E.size(q.q)}">${E.esc(q.q)}</h2></div>`; E.main(Q); E.sfx('whoosh'); E.all(p => ({k: 'wait', h: out.has(p) ? 'You are out this round' : 'Get ready…', p: hex.has(p) ? 'Careful: ' + SAB[hex.get(p)][1] + '!' : 'Listen to the question.', mood: hex.has(p) || out.has(p) ? 'sad' : 'ok'})); await E.say(q.q, 1500);
      E.main(Q + `<div class="ans">${o.map((a, i) => `<div class="a c${i}"><b>${'ABCD'[i]}</b><span>${E.esc(a)}</span></div>`).join('')}</div>${hex.size ? `<p class="foot">Sabotaged: ${[...hex].map(([p, s]) => `${E.P(p)} (${SAB[s][0].toLowerCase()})`).join(', ')}</p>` : ''}`);
      const got = await E.ask(inn, p => ({k: 'pick', h: q.q, right: ri, smart: .62, fx: hex.get(p), o: o.map((a, i) => ({i, l: a, c: i}))}), {secs: 20, rest: () => ({k: 'wait', h: 'You are out this round', p: 'You are back in the next round.', mood: 'sad'})}); hex.clear();
      const ok = [...got].filter(([, a]) => a === ri).map(([p]) => p).sort((a, b) => got.when.get(b) - got.when.get(a)), bad = inn.filter(p => !ok.includes(p)), els = [...document.querySelectorAll('.ans .a')]; E.all({k: 'wait', h: 'And the answer is…', p: 'Look at the big screen.', mood: 'wow'}); E.sfx('roll'); await E.wait(900);
      els.forEach((e, i) => { e.classList.add(i === ri ? 'right' : 'dim'); const w = [...got].filter(([, a]) => a === i).map(([p]) => p); e.insertAdjacentHTML('beforeend', `<div class="by">${w.map(p => E.face(p, i === ri ? 'win' : 'sad', 'mini')).join('')}</div>`); }); E.sfx(ok.length ? 'right' : 'wrong');
      ok.forEach(p => { E.add(p, r.speed ? 500 + 500 * got.when.get(p) : 800); E.stat(p, 'brain'); }); bad.forEach(p => { if (r.wrong === 'lose' && got.has(p)) E.add(p, -300 / E.G.x); if (r.wrong === 'out') out.add(p); });
      E.all(p => ({k: 'wait', h: ok.includes(p) ? 'Right!' : 'It was: ' + q.a[0], p: bad.includes(p) && r.wrong === 'out' ? 'You are out until the next round.' : '', mood: ok.includes(p) ? 'win' : 'sad'})); await E.say(ok.length ? q.a[0] + '.' : `Nobody! It was ${q.a[0]}.`, 2400);
      const more = k < r.per - 1, live = p => !out.has(p) && E.here().includes(p), kind = () => E.some(r.kinds); if (more && (r.sab === 'wrong' || r.sab === 'both')) bad.filter(live).forEach(p => hex.set(p, kind()));
      if (more && (r.sab === 'pick' || r.sab === 'both') && ok[0] && live(ok[0])){ const b = ok[0], t = ps.filter(p => p !== b && live(p) && !hex.has(p)); if (t.length){ E.main(`<div class="pc">${E.face(b, 'sly', 'huge')}<h2 class="z2">${E.esc(b.name)} was the fastest</h2><p class="ld">and may sabotage somebody</p></div>`); E.sfx('spy'); const g = await E.ask([b], () => ({k: 'pick', h: 'Whose phone do you want to sabotage?', o: t.map(p => ({i: ps.indexOf(p), l: p.name, f: p.face}))}), {secs: 12, fixed: 1, rest: () => ({k: 'wait', h: `${b.name} is picking a victim`, p: 'Try to look innocent.', mood: 'wow'})}); if (g.has(b)){ const v = ps[g.get(b)], s = kind(); hex.set(v, s); E.stat(b, 'cold'); E.main(`<div class="pc">${E.face(v, 'sad', 'huge')}<h2 class="z2">${E.esc(v.name)}: ${SAB[s][0].toLowerCase()}!</h2><p class="ld">Next question, ${SAB[s][1]}.</p></div>`); E.sfx('ice'); await E.wait(2200); } } }
      await E.next(more ? 600 : 1400);
    }
    if (r.wrong === 'out'){ const s = ps.filter(p => !out.has(p) && E.G.players.includes(p)); if (s.length && s.length < ps.length){ s.forEach(p => E.add(p, 500)); E.main(`<div class="pc"><h2 class="z2">Still standing</h2><div class="line">${s.map(p => E.face(p, 'win', 'mid')).join('')}</div><p class="ld">500 extra for ${names(E, s)}</p></div>`); E.sfx('tada'); await E.wait(2600); } }
  }
};

/* ================= Who's the Faker? ================= */
const faker = {
  id: 'faker', name: "Who's the Faker?", short: 'Everybody gets the same secret task, except one person, who has to bluff.', est: (r, n) => r.per * .8 * (42 + +r.argue),
  how: r => [(r.two ? 'Everybody gets the same secret task on their phone, except the fakers.' : 'Everybody gets the same secret task on their phone, except one: the faker.'), 'On GO, everybody does it at the same moment. The faker has to copy the others and act normal.', `Then talk it over and vote. The faker has to survive ${plural(r.per, 'task')}.`],
  rules: [{k: 'per', l: 'Tasks before the faker gets away', n: [1, 5], d: 3}, {k: 'kinds', l: 'Kinds of task', m: [['h', 'Hands up'], ['p', 'Point at someone'], ['f', 'Hold up fingers'], ['m', 'Make a face'], ['t', 'Type an answer']], d: ['h', 'p', 'f', 'm', 't'], h: 'Playing on a video call, or with robots? Then only "Type an answer" makes sense. With a robot in the room the game picks that by itself.'}, {k: 'two', l: 'Two fakers when there are six guests or more', b: 1, d: 0}, {k: 'argue', l: 'Time to argue', o: [['0', 'None'], ['20', '20 seconds'], ['40', '40 seconds'], ['90', 'A minute and a half']], d: '20'}, {k: 'rule', l: 'Caught when', o: [['most', 'The faker gets the most votes'], ['all', 'Everybody else agrees']], d: 'most'}],
  async play(r, E){
    const ps = E.here(), n = r.two && ps.length >= 6 ? 2 : 1, last = E.G.mem.fk || [], pick = E.shuffle(ps).sort((a, b) => last.filter(x => x === a.id).length - last.filter(x => x === b.id).length), F = pick.slice(0, n), isF = p => F.includes(p); E.G.mem.fk = [...last, ...F.map(p => p.id)]; const kinds = E.bots() ? ['t'] : E.shuffle(r.kinds), free = new Set(F); let caughtAll = false;
    for (let k = 0; k < r.per && !caughtAll; k++){
      if (F.every(p => !E.G.players.includes(p) || !(p.on || p.bot))){ E.main('<div class="pc"><h2 class="z2">The faker has left the building</h2></div>'); await E.wait(2200); break; }
      const kd = kinds[k % kinds.length], left = `<p class="foot">Task ${k + 1} of ${r.per}</p>`; let told = '', shown = '';
      if (kd !== 't'){
        const all = E.lines(PGC.DO).filter(l => l.replace(/^!/, '')[0] === kd), task = E.deck('do' + kd, all).split('|')[1], [nm, hint] = PGC.DOKIND[kd]; told = task;
        E.main(`<div class="pc"><p class="ld">${nm}</p><h2 class="z2">Read your phone. Keep it to yourself!</h2></div>${left}`); E.sfx('spy'); const mine = p => ({k: 'task', bad: isF(p), tag: isF(p) ? 'You are the faker' : 'Your secret task', h: isF(p) ? hint : task, p: isF(p) ? 'Copy them and act normal. Do it on GO!' : 'Wait for GO, then do it and stay like that!'});
        await E.ask(ps, p => ({k: 'pick', h: mine(p).h, p: isF(p) ? 'You are the faker! Copy the others and act normal.' : 'Your secret task. Do it on GO, not before.', o: [{i: 0, l: 'I have read it', c: 0}]}), {secs: 30, each: p => E.view(p, mine(p))}); ps.forEach(p => E.view(p, mine(p)));
        for (const c of ['3', '2', '1']){ E.main(`<div class="count">${c}</div>`); E.sfx('count'); await E.wait(850); } E.main('<div class="count go">GO!</div>'); E.sfx('go'); await E.wait(2600); E.main(`<div class="pc"><p class="ld">Freeze! Look around you.</p><h2 class="${E.size(task)}">${E.esc(task)}</h2></div>${left}`); await E.say('Freeze! Everybody was told: ' + task, 3200);
      } else {
        const [a, b, ga, gb] = E.deck('type', E.lines(PGC.TYPE)).split('|'), A = E.shuffle(ga.split(';')), B = E.shuffle(gb.split(';')); let i = 0; told = a; E.main(`<div class="pc"><h2 class="z2">Answer the question on your phone</h2><p class="ld">One of you has a different question.</p></div>${left}`); E.sfx('spy');
        const got = await E.ask(ps, p => ({k: 'text', h: isF(p) ? b : a, p: 'Keep it short. Everybody will see it.', ph: 'Your answer', max: 30, hint: p.bot ? [isF(p) ? B[0] : A[i++ % A.length]] : 0}), {secs: 40}); shown = `<div class="said k${ps.length}">${ps.filter(p => E.G.players.includes(p)).map((p, i) => `<div style="--d:${i * .15}s">${E.face(p, 'ok')}<p>${got.has(p) ? E.esc(got.get(p)) : '…'}</p><b>${E.esc(p.name)}</b></div>`).join('')}</div>`;
        E.main(`<div class="pc slim"><p class="ld">The question was</p><h2 class="${E.size(a)}">${E.esc(a)}</h2></div>${shown}`); E.all(p => ({k: 'wait', h: isF(p) ? 'You are the faker!' : 'Who had a different question?', p: isF(p) ? 'The others were asked: ' + a : 'Look at the answers on the big screen.', mood: isF(p) ? 'sly' : 'ok'})); await E.say('The question was: ' + a, 2600 + ps.length * 500);
      }
      if (+r.argue){ E.main(`<div class="pc slim"><p class="ld">Talk it over: who is faking?</p><h2 class="${E.size(told)}">${E.esc(told)}</h2><div class="fuse"><i style="animation-duration:${+r.argue / E.G.fast}s"></i></div></div>${shown}`); E.all(p => ({k: 'wait', h: isF(p) ? 'Talk your way out of it!' : 'Talk it over!', p: 'You vote in a moment.', mood: isF(p) ? 'sly' : 'ok'})); await E.wait(+r.argue * 1000); }
      const list = ps.filter(p => E.G.players.includes(p)); E.main(`<div class="pc slim"><h2 class="z2">Vote: who is the faker?</h2></div>${shown || `<div class="line">${list.map(p => E.face(p, 'sly', 'mid')).join('')}</div>`}`); const vote = await E.ask(ps, p => ({k: 'pick', h: 'Who is the faker?', right: E.some([...free].map(x => list.indexOf(x))), smart: isF(p) ? 0 : .5, o: list.filter(x => x !== p).map(x => ({i: list.indexOf(x), l: x.name, f: x.face}))}), {secs: 25});
      const v = list.map(() => []); vote.forEach((a, p) => v[a] && v[a].push(p)); const top = Math.max(0, ...v.map(x => x.length)), hot = list.filter((p, i) => v[i].length === top && top), good = [...vote.keys()].filter(p => !isF(p)); E.all({k: 'wait', h: 'The votes are in!', p: 'Look at the big screen.', mood: 'wow'});
      E.main(`<div class="pc slim"><h2 class="z2">The votes</h2></div><div class="votes k${list.length} open">${list.map((p, i) => `<div class="v open ${hot.includes(p) ? 'top' : ''}">${E.face(p, hot.includes(p) ? 'wow' : 'ok')}<b>${E.esc(p.name)}</b><div class="tok">${v[i].map(x => E.face(x, 'ok', 'mini')).join('')}</div></div>`).join('')}</div>`); E.sfx('pop'); await E.wait(2200);
      const cought = [...free].filter(p => { const i = list.indexOf(p); return i >= 0 && (r.rule === 'all' ? good.length && good.every(x => isF(vote.get(x) === undefined ? null : list[vote.get(x)])) && v[i].length : hot.length === 1 && hot[0] === p); });
      vote.forEach((a, p) => { if (!isF(p) && isF(list[a])){ E.add(p, cought.length ? 600 : 200); E.stat(p, 'spot'); } }); const sus = hot.length === 1 ? hot[0] : null;
      if (cought.length){ cought.forEach(p => free.delete(p)); caughtAll = !free.size; E.main(`<div class="pc">${cought.map(p => E.face(p, 'sad', 'huge')).join('')}<h2 class="z1">Caught!</h2><p class="ld">${names(E, cought)} ${cought.length > 1 ? 'were fakers' : n > 1 ? 'was a faker' : 'was the faker'}.${free.size ? ' There is one more!' : ''}</p></div>`); E.sfx('tada'); await E.say(`Caught! It was ${cought.map(p => p.name).join(' and ')}.`, 3000); }
      else { free.forEach(p => { E.add(p, 400); E.stat(p, 'faker'); }); const end = k === r.per - 1; E.main(`<div class="pc">${sus ? E.face(sus, 'sad', 'huge') : ''}<h2 class="z2">${sus ? E.esc(sus.name) + (isF(sus) ? ' looks guilty, but not everybody agrees' : ' is innocent!') : 'You could not agree'}</h2><p class="ld">${end ? 'And that was the last task.' : 'The faker is still among you.'}</p></div>`); E.sfx('boo'); await E.say(sus && !isF(sus) ? `${sus.name} is innocent!` : 'The faker is safe.', 2600); }
      if (!caughtAll) await E.next(500);
    }
    const safe = [...free].filter(p => E.G.players.includes(p)); if (safe.length){ safe.forEach(p => E.add(p, 600)); E.main(`<div class="pc">${safe.map(p => E.face(p, 'sly', 'huge')).join('')}<h2 class="z2">${names(E, safe)} fooled you all!</h2><p class="ld">600 extra for getting away with it</p></div>`); E.sfx('laugh'); await E.say(`It was ${safe.map(p => p.name).join(' and ')} all along!`, 3400); }
    await E.next(900);
  }
};

/* ================= Finish the Joke ================= */
const joke = {
  id: 'joke', name: 'Finish the Joke', short: 'Two guests finish the same silly line. Everybody votes for the funniest.', est: (r, n) => r.mode === 'duel' ? r.per * 42 + Math.max(1, Math.floor(n * r.per / 2)) * 21 : r.per * (70 + n * 3),
  how: r => r.mode === 'duel' ? ['You get the start of a joke on your phone. Finish it.', 'One other guest gets exactly the same line.', 'Everybody votes for the funniest one. More votes, more points.'] : ['Everybody gets the start of the same joke. Finish it on your phone.', 'All the answers go up on the big screen, without names.', 'Vote for the funniest one. Not your own!'],
  rules: [{k: 'mode', l: 'How to play', o: [['duel', 'One against one'], ['all', 'Everybody the same line']], d: 'duel'}, {k: 'per', l: 'Jokes each guest writes in a round', n: [1, 3], d: 1}, {k: 'sweep', l: '500 extra for getting every single vote', b: 1, d: 1}, ...YOURS('The worst thing to say to a clown.\nMy neighbour smells like ___')],
  async play(r, E){
    const ps = E.here(), M = [], robo = E.shuffle(E.lines(PGC.ROBOJOKES)); let ri = 0;
    for (let k = 0; k < r.per; k++){
      const s = E.shuffle(ps), g = []; if (r.mode === 'all') g.push(s); else { for (let i = 0; i + 1 < s.length; i += 2) g.push([s[i], s[i + 1]]); if (s.length % 2) g[g.length - 1].push(s[s.length - 1]); } const ms = g.map(a => ({a, q: draw(E, r, 'joke', PGC.JOKES), t: new Map()})), of = p => ms.find(m => m.a.includes(p)); M.push(...ms);
      E.main(r.mode === 'all' ? `<div class="pc"><p class="ld">Finish this</p><h2 class="${E.size(ms[0].q)}">${gap(E, ms[0].q)}</h2></div>` : `<div class="pc"><h2 class="z2">Finish the joke on your phone</h2><p class="ld">${r.per > 1 ? `Joke ${k + 1} of ${r.per}. ` : ''}Somebody else has the same one.</p></div>`); E.sfx('drum'); (await E.ask(ps, p => ({k: 'text', h: of(p).q, p: 'Make them laugh.', ph: 'The funniest thing you can think of', max: 70, hint: p.bot ? [robo[ri++ % robo.length]] : 0}), {secs: 75})).forEach((t, p) => of(p).t.set(p, t));
    }
    const show = r.mode === 'all' ? M : E.shuffle(M);
    for (const m of show){
      const w = E.shuffle([...m.t.keys()]).filter(p => E.G.players.includes(p)); E.all({k: 'wait', h: 'Listen…', p: 'Look at the big screen.'}); E.main(`<div class="pc slim"><h2 class="${E.size(m.q)}">${gap(E, m.q)}</h2></div><div class="jokes k${w.length}"></div>`); E.sfx('whoosh'); await E.say(m.q, 1700); const box = document.querySelector('.jokes');
      if (!w.length){ await E.say('Nobody wrote anything. That is the joke.', 2200); continue; } for (const p of w){ const t = m.t.get(p); box.insertAdjacentHTML('beforeend', `<div class="jk"><span class="${E.size(t)}">${E.esc(t)}</span></div>`); E.sfx('pop'); await E.say(t, w.length > 3 ? 1300 : 1700); } if (w.length === 1){ E.add(w[0], 500); box.firstChild.insertAdjacentHTML('beforeend', `<em>${E.esc(w[0].name)}, the only one who wrote something</em>`); E.sfx('laugh'); await E.next(2400); continue; }
      let vs = ps.filter(p => !w.includes(p) && E.here().includes(p)); if (!vs.length || r.mode === 'all') vs = ps; const vote = await E.ask(vs, p => ({k: 'pick', h: m.q, p: 'Which one is the funniest?', o: w.map((x, i) => ({i, l: m.t.get(x), x: x === p ? 'Yours' : ''}))}), {secs: 22, rest: p => w.includes(p) ? {k: 'wait', h: 'They are voting on yours', p: 'Act cool.', mood: 'wow'} : {k: 'wait', h: 'Hang on', p: 'The others are voting.'}});
      E.all({k: 'wait', h: 'The votes are in!', p: 'Look at the big screen.', mood: 'wow'}); const v = w.map((_, i) => [...vote].filter(([, a]) => a === i).map(([p]) => p)), n = vote.size, top = Math.max(...v.map(x => x.length)), els = [...box.children]; E.sfx('roll'); await E.wait(1000);
      els.forEach((e, i) => { if (v[i].length === top && top) e.classList.add('win'); e.insertAdjacentHTML('beforeend', `<div class="by">${v[i].map(p => E.face(p, 'win', 'mini')).join('')}</div><em>${E.esc(w[i].name)}</em>`); }); w.forEach((p, i) => { if (!v[i].length) return; E.add(p, r.mode === 'all' ? v[i].length * 300 + (v[i].length === top ? 300 : 0) : 1000 * v[i].length / n); E.stat(p, 'laughs', v[i].length); }); const sw = r.sweep && n > 1 && w.findIndex((_, i) => v[i].length === n); if (sw !== false && sw >= 0){ E.add(w[sw], 500); els[sw].insertAdjacentHTML('beforeend', '<strong>Every vote!</strong>'); }
      E.sfx(top ? 'laugh' : 'boo'); if (top) E.sfx('clap'); await E.wait(2600); await E.next(1400);
    }
  }
};
window.PGG = [most, fake, trivia, faker, joke];
window.PGT = {near, facts, bank};
})();
