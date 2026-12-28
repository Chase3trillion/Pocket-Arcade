// Checks the words and questions of the group games (js/group/data-*.js): node tools/group/check.js
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '../../js/group/'); global.window = global; let bad = 0; const no = (f, t) => { bad++; console.log(f + ': ' + t); }, dup = (f, a) => { const s = new Set(); a.forEach(x => { const k = x.toLowerCase().trim(); if (!k) no(f, 'empty'); if (s.has(k)) no(f, 'twice: ' + x); s.add(k); }); };
for (const f of fs.readdirSync(D)) if (/^data-/.test(f)) (0, eval)(fs.readFileSync(D + f, 'utf8'));
dup('dontsayit', GKD_SAY.map(c => c.w)); GKD_SAY.forEach(c => { if (c.no.length !== 5) no('dontsayit', c.w + ' has ' + c.no.length + ' words'); dup('dontsayit ' + c.w, c.no); });
GKD_ACT.forEach(p => dup('charades ' + p.id, p.w)); GKD_NEVER.forEach(p => p.w.length < 20 && no('never', p.id)); dup('never', GKD_NEVER.flatMap(p => p.w)); GKD_WOULD.forEach(p => p.w.forEach(w => { if (w.length !== 2 || w[0] === w[1]) no('would', w.join('|')); })); dup('would', GKD_WOULD.flatMap(p => p.w.map(w => w.join('|'))));
dup('categories', [...GKD_CAT.bots.split('\n').map(l => l.split('|')[0]), ...GKD_CAT.more.split('\n')]);
/* every answer (and other wording) of a survey question has to be found as itself */
const src = fs.readFileSync(D + 'survey.js', 'utf8'), find = new Function(src.slice(src.indexOf('const norm = s'), src.indexOf('window.GKFIND')) + ';return find')(); dup('survey', GKD_SURVEY.map(q => q.q));
GKD_SURVEY.forEach(q => { q.a.forEach((a, j) => { if (j && a.p > q.a[j - 1].p) no('survey', q.q + ': points not in order'); [a.t, ...a.al].forEach(t => { if (find(q, t) !== j) no('survey', `${q.q}: "${t}" is taken for another answer`); }); }); });
console.log(bad ? bad + ' problems' : 'all fine', GKD_SAY.length, 'cards,', GKD_ACT.flatMap(p => p.w).length, 'to act,', GKD_NEVER.flatMap(p => p.w).length, 'nevers,', GKD_WOULD.flatMap(p => p.w).length, 'rathers,', GKD_SURVEY.length, 'surveys'); process.exit(bad ? 1 : 0);
