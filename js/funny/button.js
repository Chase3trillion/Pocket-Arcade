/* Don't Press the Button. The story is written as chapters: `await press()` waits for the button, the rest says what happens next.
   sign(text) changes the paper sign, log(text) adds a consequence, say(who, text) is a speech bubble, pick([...]) gives choices. The player's place is saved per chapter. */
(() => {
'use strict';
const $ = id => document.getElementById(id), stage = $('dbstage'), KEY = 'dbSave';
let S = {ch: 0, n: 0, log: [], secs: 0, hams: 0, honks: 0, flags: {}}, over = 0, waiting = null, idleT = 0, idleN = 0, run = 0, lastPress = 0, FAST = 0;
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.ch >= 0 && Array.isArray(s.log)) return Object.assign({ch: 0, n: 0, log: [], secs: 0, hams: 0, honks: 0, flags: {}}, s); } catch (e) {} return null; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
class Stop extends Error {}
const alive = r => { if (r !== run) throw new Stop(); };
const wait = ms => { const r = run; return new Promise((ok, no) => setTimeout(() => r === run ? ok() : no(new Stop()), FAST ? 4 : ms)); };

stage.innerHTML = DBA.room() + `<div class="db-window" id="dbwin"></div><div class="db-pin" id="dbpin" hidden></div><div class="db-sign" id="dbsign"><p id="dbtext" aria-live="polite"></p></div>
  <div class="db-stand" id="dbstand"><div class="db-ped"></div><button class="db-btn" id="dbbtn" aria-label="The button"><span class="db-cap" id="dbcap"></span></button><div id="dbextra"></div></div><div class="db-cast" id="dbcast"></div><div class="db-note" id="dbnote" hidden></div><div class="db-layer" id="dblayer" hidden></div>`;
const btn = $('dbbtn'), layer = $('dblayer'), cast = $('dbcast'), stand = $('dbstand');

/* ---------- words ---------- */
function sign(t, c){ const s = $('dbsign'); s.className = 'db-sign ' + (c || ''); s.hidden = !t; $('dbtext').innerHTML = t || ''; const p = $('dbtext'), n = p.textContent.length; p.style.setProperty('--k', c === 'big' ? 1 : n < 32 ? 1 : n < 62 ? .74 : n < 105 ? .58 : .48); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
const gary = t => sign(t, 'gary');
function log(t){ S.log.push(t); draw(); FN.play('type'); const l = $('dblog').firstElementChild; if (l) l.classList.add('new'); }
function draw(){ $('dbn').textContent = S.n; const l = $('dblog'); l.innerHTML = S.log.length ? S.log.slice().reverse().map(x => `<li>${esc(x)}</li>`).join('') : '<li class="none">None yet. Let\'s keep it like that.</li>'; }
function note(t){ const n = $('dbnote'); n.hidden = !t; n.textContent = t || ''; }
const IDLE = [[9, 'Good.'], [17, 'This is going well.'], [26, 'Gary has opened his lunch box.'], [36, 'You\'re doing it. You\'re not doing it.'], [47, 'We\'re proud of you. Don\'t make it weird.']];

/* ---------- waiting for the button ---------- */
function press(o){
  const r = run; o = o || {}; save(); idleT = 0; idleN = 0; stage.classList.add('ready');
  return new Promise((ok, no) => { waiting = {r, no, ok: () => { waiting = null; stage.classList.remove('ready'); note(''); S.n++; draw(); ok(); }, quiet: o.quiet, before: o.before}; });
}
function hit(){ if (!waiting) return; const t = Date.now(); if (t - lastPress < 330 && !FAST) return; if (waiting.before && waiting.before() === false) return; lastPress = t; btn.classList.add('in'); setTimeout(() => btn.classList.remove('in'), 130); FN.play('press'); waiting.ok(); }
btn.addEventListener('click', hit);
addEventListener('keydown', e => { if (e.key === 'm' && !e.ctrlKey && !e.metaKey) $('fnsound').click(); });
setInterval(async () => {
  if (document.hidden || over) return; S.secs++; if (!waiting || waiting.quiet) return; idleT++;
  if (idleN < IDLE.length && idleT >= IDLE[idleN][0]) note(IDLE[idleN++][1]);
  if (idleT >= 60 && !S.flags.good){ S.flags.good = 1; save(); note(''); const w = waiting; waiting = null; try { await goodEnding(); } catch (e) { if (!(e instanceof Stop)) console.error(e); return; } waiting = w; idleT = 0; idleN = IDLE.length; }
}, 1000);

/* ---------- things on top of the stage ---------- */
function show(h, c){ layer.className = 'db-layer ' + (c || ''); layer.innerHTML = h; layer.hidden = false; }
const hide = () => { layer.hidden = true; layer.innerHTML = ''; };
function pick(list, box){ const r = run; return new Promise((ok, no) => { const d = document.createElement('div'); d.className = 'db-picks'; list.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { FN.play('tick'); d.remove(); r === run ? ok(i) : no(new Stop()); }; d.appendChild(b); }); (box || layer.querySelector('.db-talk') || layer).appendChild(d); }); }
async function talk(pic, name, text, choices, c){ show(`<div class="db-talk ${c || ''}"><div class="db-pic">${pic}</div><div class="db-say"><b>${name}</b><p>${text}</p></div></div>`, 'dim'); return pick(choices || ['Okay']); }
function actor(id, html, c){ let a = $(id); if (!a){ a = document.createElement('div'); a.id = id; cast.appendChild(a); } a.className = 'db-actor ' + (c || ''); a.innerHTML = html; return a; }
const gone = id => { const a = $(id); if (a) a.remove(); };
function bubble(id, t){ const a = $(id); if (!a) return; let b = a.querySelector('.db-bub'); if (!b){ b = document.createElement('div'); b.className = 'db-bub'; a.appendChild(b); } b.textContent = t; clearTimeout(b.t); b.t = setTimeout(() => b.remove(), 2600); }
function look(c, cap){ btn.className = 'db-btn ' + (c || ''); $('dbcap').innerHTML = cap || ''; btn.hidden = false; stand.style.transform = ''; $('dbextra').innerHTML = ''; }
function win(h){ $('dbwin').innerHTML = h || ''; $('dbwin').hidden = !h; }
function shakeIt(){ stage.classList.remove('quake'); void stage.offsetWidth; stage.classList.add('quake'); }
const HONK = ['HONK.', 'Honk?', 'HONK!', 'Honk (sarcastic).', 'H O N K', 'She has nothing to say to you.', 'Honk. That was about your haircut.'];
function deborah(x){ const g = actor('goose', `<button class="db-goose" aria-label="Deborah the goose">${DBA.goose(x)}</button>`, 'goosein'); g.firstChild.onclick = () => { FN.play('honk'); bubble('goose', HONK[S.honks++ % HONK.length]); }; return g; }
function setting(){       // puts back what belongs there when somebody comes back to a later chapter
  hide(); cast.innerHTML = ''; note(''); look(); win(S.flags.moon ? `<div class="db-moon m1">${DBA.moon('cross')}</div>` : '<div class="db-sky"></div>'); stage.className = 'db-stage'; $('dbpin').hidden = !S.flags.pin; if (S.flags.pin) $('dbpin').innerHTML = PIN; if (S.flags.goose) deborah(S.flags.goose === 2 ? 'tie' : '').classList.add('still'); }
const PIN = `<div>${DBA.gary('happy')}</div><span>Gary, Tuesday</span>`;

/* ---------- the story ---------- */
const STORY = [
async function theSign(){
  sign('Please do not press the button.'); await press();
  sign('You pressed it. That\'s fine. Maybe you didn\'t see the sign.'); await press();
  sign('WE MADE THE SIGN BIGGER.', 'big'); await press();
  sign('So you can read. That\'s actually worse.'); await press();
  sign('Every time you press it, something bad happens to a man called Gary.'); log('Gary dropped his sandwich.'); await press();
  sign('That was his backup sandwich. He made two because of last time.'); log('Gary dropped his backup sandwich.'); await press();
  S.flags.pin = 1; $('dbpin').hidden = false; $('dbpin').innerHTML = PIN; FN.play('stamp'); sign('This is Gary. That photo is from Tuesday. He was happy on Tuesday.'); await press();
  $('dbpin').classList.add('tilt'); log('Gary\'s photo is crooked now. He used a ruler to hang it.'); sign('What do you WANT?');
  await wait(500); show('<div class="db-talk plain"></div>', 'low'); const a = await pick(['To press the button', 'Respect', 'A sandwich']); hide();
  sign(['At least you\'re honest. So is a car crash.', 'From a button? In THIS economy?', 'Gary had two.'][a]); await press();
},
async function theGlass(){
  let hits = 0; $('dbextra').innerHTML = '<button class="db-glass" id="dbglass" aria-label="Glass cover"><span>BREAK ONLY IN AN EMERGENCY</span></button>'; sign('There. We\'ve put glass over it. This is not an emergency.');
  await new Promise((ok, no) => { const r = run; $('dbglass').onclick = e => { if (r !== run) return no(new Stop()); hits++; e.currentTarget.classList.add('c' + hits); if (hits < 3){ FN.play('crack'); sign(hits === 1 ? 'That\'s a knock. You\'re KNOCKING.' : 'Is it an emergency? Is somebody on fire? Are YOU on fire?'); } else { FN.play('glass'); shakeIt(); ok(); } }; });
  $('dbextra').innerHTML = ''; sign('That glass was $400. We took it out of Gary\'s pay.'); log('Gary: minus $400.'); await press();
  stand.style.transform = 'translateX(26px)'; FN.play('squeak'); sign('New plan. We\'ve moved the button. You\'ll never find it now.'); await press();
  sign('HOW.', 'big'); log('Our head of security has resigned. He\'s gone to live with sheep.'); await press();
  stand.style.transform = ''; stage.classList.add('dark'); FN.play('tick'); sign('We\'ve turned off the lights. Good luck, Columbus.'); await press();
  stage.classList.remove('dark'); sign('You pressed it in the DARK. That\'s not curiosity any more. That\'s a lifestyle.'); log('Gary walked into a door. (It was dark.)'); await press();
},
async function don(){
  look('don', DBA.don()); FN.play('boing'); sign('The button has gone home. This is Don. Don is a man.'); await press();
  sign('DON!!', 'big'); FN.play('gasp'); log('Don (46) was pressed.'); await press();
  let kids = 0; const L = ['That was Tiny Don. He\'s four. He collects stickers.', 'That was Linda. Don\'s WIFE.', 'Grandma Don survived a war for this.'];
  $('dbextra').innerHTML = `<div class="db-fam">${['s', 'm', 'g'].map((c, i) => `<button class="db-kid ${c}" data-i="${i}" aria-label="A member of Don's family">${c === 'm' ? '' : DBA.don()}</button>`).join('')}</div>`; $('dbextra').onclick = e => { const b = e.target.closest('.db-kid'); if (b && !b.classList.contains('in')){ b.classList.add('in'); kids++; S.n++; draw(); FN.play('press'); sign(L[b.dataset.i]); } };
  sign('Don\'s family came as soon as they heard.'); await press(); $('dbextra').onclick = null;
  sign(kids ? 'You pressed Don AND ' + (kids > 1 ? 'most of his family' : 'a relative') + '. It\'s a full set you want, is it?' : 'In front of his KIDS.'); log(kids ? 'Don\'s family photo now has a fingerprint in it.' : 'Don\'s children have questions.'); await press();
  $('dbextra').innerHTML = ''; sign('Don has forgiven you. That\'s the kind of man you keep pressing.'); log('Don says it\'s fine. Don always says it\'s fine.'); await press(); look();
},
async function paperwork(){
  sign('Enough. Security check.'); await wait(900); const Q = ['a bicycle', 'a tattoo of a bicycle', 'soup', 'the second soup', 'a canoe on a small roof', 'karaoke, 2 a.m.', 'your cousin\'s podcast', 'a normal pigeon', 'bangs, cut at home'];
  show(`<div class="db-card cap"><h3>Prove that you're a responsible adult</h3><p>Select every square that contains <b>regret</b>.</p><div class="db-grid">${Q.map(t => `<button aria-pressed="false">${t}</button>`).join('')}</div></div>`, 'dim');
  layer.querySelector('.db-grid').onclick = e => { const b = e.target.closest('button'); if (b){ b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); FN.play('tick'); } }; await pick(['Verify'], layer.querySelector('.db-card'));
  const all = [...layer.querySelectorAll('[aria-pressed]')], pig = all[7].getAttribute('aria-pressed') === 'true', every = all.every(b => b.getAttribute('aria-pressed') === 'true'); FN.play('buzz');
  layer.querySelector('.db-card').innerHTML = `<h3>${every ? 'Correct. All of them.' : 'Wrong. It was all of them.'}</h3><p>${every ? 'You didn\'t even hesitate. Are you all right?' : pig ? 'Good eye on the pigeon, though. That pigeon has seen things.' : 'Even the pigeon. ESPECIALLY the pigeon.'}</p>`; await pick(['I see'], layer.querySelector('.db-card'));
  layer.querySelector('.db-card').innerHTML = '<h3>Slide to show how sorry you are</h3><div class="db-slide"><input type="range" min="0" max="100" value="0" id="dbsorry" aria-label="How sorry you are"><div><span>Not at all</span><span>Very</span></div></div><p id="dbsorryt">&nbsp;</p>';
  await new Promise((ok, no) => { const r = run, s = $('dbsorry'); let t = 0; const iv = setInterval(() => { if (r !== run || !s.isConnected){ clearInterval(iv); return no(new Stop()); } if (+s.value > 0) s.value = +s.value - 2.4; if (+s.value > 88) s.value = 71; if (+s.value > 30 || FAST) t++; $('dbsorryt').textContent = t > 42 ? 'It keeps going back on its own. That\'s you doing that.' : t > 12 ? 'Hm.' : '\u00a0'; if (t > 70 || (FAST && t > 2)){ clearInterval(iv); ok(); } }, 50); });
  await pick(['That\'s as sorry as I get'], layer.querySelector('.db-card'));
  show(`<div class="db-card terms"><h3>Please read this carefully</h3><div class="db-scroll" tabindex="0"><p>1. "The Button" means the button. "You" means you, unfortunately.</p><p>2. You agree not to press The Button. You agree that you already have.</p><p>3. Gary isn't invited to this agreement. Gary hasn't been invited to anything since March.</p><p>4. By reading this far, you accept full custody of one (1) goose.</p><p>5. The goose is not a gift. The goose is a consequence.</p><p>6. If the moon contacts you, do not make eye contact.</p><p>7. Soup is not covered.</p><p>8. No, we will not be discussing clause 7.</p><p>9. You may leave at any time. You won't, though. Look at you.</p></div></div>`, 'dim');
  const a = await pick(['I agree', 'I agree, but loudly', 'Wait, what goose?'], layer.querySelector('.db-card')); hide(); log(a === 2 ? 'You own a goose. You asked one question and it was too late.' : 'You own a goose now. It\'s in clause 4.'); sign(a === 1 ? 'THANK YOU. The goose is on her way.' : 'Thank you. The goose is on her way.'); await press();
},
async function goose(){
  S.flags.goose = 1; deborah(); FN.play('honk'); sign('This is Deborah. She\'s yours. She has three ex-husbands and no regrets.'); await press();
  sign('Deborah saw that.'); bubble('goose', 'Honk.'); FN.play('honk'); log('Deborah is keeping a list. It has one name on it. It\'s in pen.'); await press();
  $('goose').classList.add('sit'); btn.disabled = true; sign('Deborah is on her break. The button is under Deborah. Say something nice to her.'); let bored = 0;
  while (!bored){ show('<div class="db-talk plain"></div>', 'low'); const L = S.flags.bread ? ['Compliment her neck', 'Explain how taxes work'] : ['Compliment her neck', 'Offer her bread', 'Explain how taxes work'], k = L[await pick(L)]; hide();
    if (/neck/.test(k)){ sign('She knows.'); FN.play('honk'); } else if (/bread/.test(k)){ S.flags.bread = 1; deborah('bread').classList.add('still', 'sit'); sign('Now she has the bread AND the button.'); } else bored = 1; if (!bored) await wait(700); }
  $('goose').classList.remove('sit'); $('goose').classList.add('leave'); btn.disabled = false; sign('You bored a goose. She has left the room. She\'s FREE, and that\'s more than Gary can say.'); log('You explained taxes to a goose. She has moved her money abroad.'); await press();
  S.flags.goose = 2; deborah('tie'); FN.play('honk'); sign('Deborah is back. She\'s your supervisor now.'); log('Deborah was promoted over Gary. She interviewed well.'); await press();
},
async function meeting(){
  sign('We held a meeting about you.'); await wait(900); const B = [['the glass', 18], ['Don', 44], ['sandwich', 60], ['other sandwich', 72], ['Gary', 100]];
  show(`<div class="db-card slide"><h3>Things you've ruined, by how loudly they cried</h3><div class="db-chart">${B.map(([n, h]) => `<div><i style="height:${h}%"></i><span>${n}</span></div>`).join('')}</div><p>Any questions? No? Good. Gary, stop leaning on the projector.</p></div>`, 'dim'); await pick(['Next slide', 'Ask about the soup'], layer.querySelector('.db-card')).then(async a => { if (a){ layer.querySelector('.db-card').innerHTML = '<h3>We do not talk about the soup.</h3><p>The meeting is over. It was four hours long and mostly eye contact.</p>'; await pick(['Sorry'], layer.querySelector('.db-card')); } }); hide();
  sign('We hope that changed something in you.'); await press();
  sign('It didn\'t.'); await wait(500); show(`<div class="db-card loyal"><h3>Loyalty card</h3><div class="db-stamps">${'<i>●</i>'.repeat(9)}<i class="free">FREE</i></div><p>You've pressed it so often that your next one is <b>free</b>.</p></div>`, 'dim'); await pick(['Ooh'], layer.querySelector('.db-card')); hide(); await press();
  sign('That one was free. Gary still paid.'); log('Gary\'s car was sold for parts. He was in it.'); FN.play('sad'); await press();
  sign('We asked 100 people if you should press it again.'); await wait(700); show(`<div class="db-card poll"><h3>Should they press it again?</h3>${[['No', 97], ['Honk', 2], ['Ha ha yes', 1]].map(([n, v]) => `<div class="db-bar"><span>${n}</span><i><b style="width:${v}%"></b></i><em>${v}%</em></div>`).join('')}<p>That last one is you.</p></div>`, 'dim'); await pick(['Ha ha yes'], layer.querySelector('.db-card')); hide(); sign('You\'re the one per cent. Not the good one.'); await press();
},
async function moon(){
  win(`<div class="db-moon m1">${DBA.moon('flat')}</div>`); FN.play('hum'); sign('The moon has asked us to ask you to stop.'); await press();
  win(`<div class="db-moon m2">${DBA.moon('cross')}</div>`); FN.play('doom'); sign('The moon would like to know who raised you.'); await press();
  win(`<div class="db-moon m3">${DBA.moon('cross')}</div>`); FN.play('doom'); shakeIt(); log('The tide came in. It came in through the front door.'); sign('It\'s getting closer. This is how you get ocean in your kitchen.'); await press();
  FN.play('doom'); const M = f => DBA.moon(f);
  await talk(M('talk'), 'The Moon', 'Hi. It\'s me. The moon.', ['Hello, moon'], 'huge'); await talk(M('flat'), 'The Moon', 'I\'ve watched your planet for four billion years. I saw the dinosaurs. I LIKED the dinosaurs.', ['Okay'], 'huge');
  const a = await talk(M('cross'), 'The Moon', 'They also didn\'t listen.', ['I\'m sorry, moon', 'It was Gary', 'You\'re a rock'], 'huge'); if (a === 1) S.flags.blame = 1;
  await talk(M(a === 2 ? 'hurt' : 'cross'), 'The Moon', ['No you\'re not. I can see your house from here.', 'Gary. GARY. I\'ll remember that name.', 'And yet I\'M the one with feelings. Think about that when you\'re out walking.'][a], ['...'], 'huge');
  const b = await talk(M('talk'), 'The Moon', 'I want to speak to whoever is in charge.', ['That\'s Deborah', 'That\'s Gary'], 'huge'); await talk(M('flat'), 'The Moon', b ? 'Then Gary is in charge. I\'ll be watching Gary.' : 'I\'m not talking to Deborah again. She knows why. Put Gary in charge.', ['Fine'], 'huge'); hide();
  S.flags.moon = 1; win(`<div class="db-moon m1">${DBA.moon('cross')}</div>`); log('Gary is now in charge. Nobody has told him yet.'); sign('We\'ve told Gary. He sat down very slowly.'); await press();
},
async function garyRuns(){
  gary('hi. gary here. im the manager now?? ok. please dont press the button. thank you. gary'); await press();
  gary('ok so you pressed it. thats ok. i wrote please but maybe you didnt see the please. gary'); await press();
  gary('my wife says i should be more firm. so. NO!! (sorry). gary'); log('Gary\'s wife is disappointed in both of you.'); await press();
  let early = 0; gary('i made a sticker chart. if you dont press it for 5 seconds you get a sticker. i bought so many stickers'); await wait(1600);
  const p = press({quiet: 1}).then(() => { early = 1; }, e => { if (!(e instanceof Stop)) throw e; early = 2; }); for (let i = 5; i > 0 && !early; i--){ note(i + '...'); FN.play('tick'); await wait(1000); }
  if (early === 2) throw new Stop(); if (early){ gary('oh. ok. 0 stickers then. i can take them back to the shop. they said no returns but i can ask'); log('Gary has 400 stickers and nobody to give them to.'); }
  else { note(''); waiting && (waiting.quiet = 0); $('dbpin').insertAdjacentHTML('beforeend', '<em class="db-star">⭐</em>'); FN.play('tada'); gary('YOU DID IT!! im telling my wife!! im telling EVERYONE!! i knew you could do it. gary'); log('Gary believes in you now. (That\'s going to make this worse.)'); await p; if (early === 2) throw new Stop(); $('dbpin').querySelector('.db-star').remove(); gary('oh.'); FN.play('sad'); log('Gary took the sticker down himself. He did it slowly.'); }
  await press(); gary('i quit. its not you. its you. gary'); log('Gary has gone to find himself. He took a sandwich.'); await press();
},
async function update(){
  const L = [[4, 'Installing consequences'], [31, 'Emailing your old teachers'], [30, 'Losing progress because of your attitude'], [12, 'Reading your diary'], [58, 'Reading it again, with voices'], [99, 'Nearly done'], [99, 'Nearly done'], [99, 'This part is just to annoy you'], [100, 'Done (part 1 of 40)']];
  show('<div class="db-upd"><div class="db-ring"></div><h3 id="dbul"></h3><p id="dbup"></p><small>Do not turn off your conscience</small></div>', 'full'); for (const [p, t] of L){ $('dbul').textContent = t; $('dbup').textContent = p + '%'; await wait(1150); } await pick(['Skip the other 39'], layer.querySelector('.db-upd')); hide(); log('Your diary was read out in a meeting. People had notes.'); sign('Oh, and your phone\'s ringing.');
  FN.play('phone'); await wait(1300); show('<div class="db-phone"><header>Mom</header><div class="db-chat" id="dbchat"></div></div>', 'dim'); const ph = layer.querySelector('.db-phone'), msg = async (t, me) => { $('dbchat').insertAdjacentHTML('beforeend', `<p class="${me ? 'me' : ''}">${t}</p>`); $('dbchat').scrollTop = 9999; FN.play(me ? 'type' : 'ding'); await wait(me ? 700 : 1100); }, ask = async a => { const i = await pick(a, ph); await msg(a[i], 1); return i; };
  await msg('hi sweetie its mom'); await msg('are you pressing a button'); const a = await ask(['No', 'What button', 'New phone, who is this']); await msg(['a goose sent me a video', 'the red one sweetie. the goose sent a video', 'its the person who pays for that phone'][a]); await msg('she seems nice. very direct');
  const b = await ask(['The goose is lying', 'I can explain']); await msg(b ? 'your father said the same thing about the boat' : 'geese cant lie sweetie. they dont have the mouth for it'); await msg('ok love you. dont press it'); await msg('ps do you have my big tupperware'); await ask(['No', '...maybe']); await msg('i knew it'); await pick(['Put the phone away'], ph); hide(); log('Your mom knows. She also knows about the tupperware.');
  sign('Listen to your mother.'); await press(); sign('Your MOTHER. She carried you. She\'s still carrying you. That was her tupperware.'); await press();
},
async function court(){
  sign('That\'s it. We\'re suing.'); FN.play('gavel'); await wait(1100); const J = `<div class="db-jury">${DBA.goose().repeat(12)}</div>`, M = DBA.moon('cross', 1), c = (t, l) => { show(`<div class="db-court">${J}<div class="db-judge">${M}</div><div class="db-say"><b>Judge Moon</b><p>${t}</p></div></div>`, 'full'); return pick(l, layer.querySelector('.db-say')); };
  await c('Case 4,118: Everybody against You.', ['Good morning']); await c(`You're charged with ${S.n} counts of pressing, harm to two sandwiches, and something in clause 7 that we can't discuss.`, ['The soup?', 'I\'d like a lawyer']);
  const p = await c('How do you plead?', ['Guilty', 'Not guilty', 'HONK']); if (p === 2) FN.play('honk'); await c(['Finally. Somebody write down the time.', 'We have it on video. It\'s good. Somebody put music on it.', 'That is the most beautiful thing I have ever heard. There isn\'t a dry beak in the room.'][p], ['Go on']); await wait(200); FN.play('honk'); await c('The jury has reached a verdict. The verdict is "honk".', ['Is that good?']); FN.play('gavel'); await c('No. I sentence you to four seconds in prison.', ['FOUR?!']);
  show(`<div class="db-jail"><div class="db-cell"><button class="db-btn don" tabindex="-1" disabled>${DBA.don()}</button><p id="dbj">Well, well, well. Look who's getting pressed NOW.</p></div><b id="dbjt">4</b><div class="db-bars"></div></div>`, 'full'); FN.play('jail'); await wait(2300);
  for (const [n, t] of [[3, 'You learn things in here. I can fold a shirt.'], [2, 'I had a wife, you know. She does still visit. It\'s only been a day.'], [1, 'Don\'t forget me, kid.']]){ $('dbjt').textContent = n; $('dbj').textContent = t; FN.play('tick'); await wait(2100); }
  hide(); log('You did four seconds. Don got eleven years. Nobody told him why.'); sign('You\'re free. You\'ve paid for what you did. Go and live a good life.'); await press(); sign('ONE SECOND. You were out for ONE SECOND.'); await press();
},
async function chase(){
  look('legs', '<i class="l"></i><i class="r"></i>'); sign('The button has grown legs. It\'s scared of you. Look what you\'ve done.'); let d = 0, t = 0; const MAX = 6, L = ['It\'s fast! For a button.', 'It went to school with your legs.', 'It\'s begging. We don\'t speak button, but it\'s begging.', 'It has a family. (Don. It\'s Don.)', 'It\'s wheezing.', 'It has to sit down. It smokes.'];
  const flee = () => { if (d >= MAX || Date.now() - t < 260) return; t = Date.now(); sign(L[d]); d++; FN.play('squeak'); const w = stage.clientWidth, m = w / 2 - Math.min(110, w * .22), x = (d % 2 ? 1 : -1) * m * (.45 + Math.random() * .55); stand.style.transform = d >= MAX ? 'translateX(0)' : `translate(${x}px,${-Math.random() * stage.clientHeight * .12}px)`; if (d >= MAX) btn.classList.add('tired'); };
  btn.onpointerenter = e => { if (e.pointerType === 'mouse') flee(); }; try { await press({before: () => { if (d < MAX){ flee(); return false; } }, quiet: 1}); } finally { btn.onpointerenter = null; }
  look(); sign('You chased a button until it couldn\'t breathe. Put THAT on your résumé.'); log('You outran something the size of a cake.'); await press();
  stand.style.opacity = 0; await wait(300); show('<div class="db-far"><svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="640" fill="#8fd0ee"/><circle cx="820" cy="110" r="52" fill="#fff3b0"/><path d="M0 330l180-150 150 130 190-190 220 210 140-90 120 90v310H0z" fill="#7fa9b8"/><path d="M0 380c200-70 380-40 520-10s320 20 480-30v300H0z" fill="#86bf5f"/><path d="M0 470c260-60 500-20 1000-50v220H0z" fill="#6aa648"/></svg><p>The button has moved to another country. It has a new name. It\'s safe now.</p><button class="db-dot" aria-label="A small red dot on the hill"><i></i></button></div>', 'full');
  await new Promise((ok, no) => { const r = run; layer.querySelector('.db-dot').onclick = () => { FN.play('press'); S.n++; r === run ? ok() : no(new Stop()); }; }); hide(); stand.style.opacity = ''; sign('It had a GARDEN. It was called Philippe. It was learning to bake.'); log('Philippe\'s bakery is closed until further notice.'); await press();
  sign('Fine. One of these is the button. The others are hams.'); btn.disabled = true; stand.style.opacity = 0; await wait(700); show(`<div class="db-hams">${Array.from({length: 12}, (_, i) => `<button data-i="${i}" aria-label="Button or ham ${i + 1}"><i></i></button>`).join('')}<p id="dbh">Choose carefully.</p></div>`, 'half');
  let n = 0; const H = ['Ham.', 'Also ham.', 'That\'s a ham.', 'You\'re very good at finding hams.', 'Ham. Are you even trying?', 'That ham was somebody\'s favourite.', 'Ham. Please wash your hands.', 'Ham again. They\'re starting to talk about you.']; await new Promise((ok, no) => { const r = run; layer.querySelector('.db-hams').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (r !== run) return no(new Stop()); b.disabled = true; if (n < 5 || (n < 8 && Math.random() < .6)){ b.innerHTML = DBA.ham(); $('dbh').textContent = H[n++]; FN.play('splat'); } else { FN.play('press'); S.n++; ok(); } }; });
  S.hams += n; hide(); btn.disabled = false; stand.style.opacity = ''; sign(`There it is. And all it cost was ${n} hams.`); log(`${n} hams had to be thrown away. Gary is a vegetarian now. It wasn't a choice.`); await press();
},
async function feelings(){
  look('face', '<i></i><i></i><u></u>'); const F = `<div class="db-btn face big"><span class="db-cap"><i></i><i></i><u></u></span></div>`; sign('The button would like to say something.'); await wait(1100); let cut = 0; for (const t of ['Hi. Nobody ever asks how I feel.', 'I wanted to be a doorbell. People are HAPPY when you press a doorbell.', 'My father was the "close door" button in an elevator. He never did anything either.', 'You know what? This is nice. I feel like we\'re really connecting.']){ const l = /connecting/.test(t) ? ['Press it', 'Press it, but gently'] : ['Go on', 'Press it']; const a = await talk(F, 'The Button', t, l, 'btalk'); if (l[a] !== 'Go on'){ cut = /connecting/.test(t) ? 1 : 2; break; } }
  hide(); FN.play('press'); S.n++; draw(); sign(cut === 2 ? 'It was in the middle of a SENTENCE.' : 'Wow.', cut === 2 ? '' : 'big'); log('The button is in therapy. You come up a lot.'); await press();
  look('gone'); btn.hidden = true; $('dbextra').innerHTML = '<button class="db-lever" id="dblever" aria-label="A lever"><i></i></button>'; FN.play('thud'); sign('The button has resigned. This is a lever. You can\'t PRESS a lever, so we\'re done here.');
  const go = id => new Promise((ok, no) => { const r = run; $(id).onclick = () => { if (r !== run) return no(new Stop()); S.n++; draw(); ok(); }; }); await go('dblever'); $('dblever').classList.add('on'); FN.play('jail'); shakeIt(); sign('WHY IS THAT WORSE.', 'big'); log('All the water in Belgium is warm now. We don\'t know how to stop it.'); await wait(1900);
  $('dbextra').innerHTML = `<button class="db-fish" id="dbfish" aria-label="A fish">${DBA.fish()}</button>`; FN.play('splat'); sign('This is a fish. Nobody on earth would press a fish.'); await go('dbfish'); $('dbfish').innerHTML = DBA.fish(1); $('dbfish').classList.add('sq'); FN.play('splat'); sign('You looked that fish right in the eye.'); log('The fish has hired a lawyer. It\'s Deborah.'); await wait(500); await go('dbfish'); $('dbfish').classList.remove('sq'); void $('dbfish').offsetWidth; $('dbfish').classList.add('sq'); FN.play('splat'); sign('The fish says it\'s fine. The fish is not fine.'); await wait(500); await go('dbfish');
  look(); FN.play('thud'); sign('The button is back. It couldn\'t watch you do that to a fish.'); await press();
},
async function wild(){
  stage.classList.add('doc'); sign(''); const D = t => { note(t); }; D('Here we see an adult human. It has been told not to do this ' + S.n + ' times.'); await wait(2600); D('It knows. Deep down, it knows. Quiet, now. Watch its hand.'); await press({quiet: 1}); note('And there it goes. Magnificent. Stupid, but magnificent.'); log('You\'re in a nature documentary. You\'re the part where people look away.'); await wait(3000); note(''); stage.classList.remove('doc');
  win(`<div class="db-sky"></div><div class="db-rocket"><svg viewBox="0 0 60 130"><path d="M30 0c18 22 20 52 16 84H14C10 52 12 22 30 0z" fill="#f4f4f0" stroke="#9aa" stroke-width="2"/><circle cx="30" cy="42" r="10" fill="#8fd0ee" stroke="#567" stroke-width="3"/><path d="M14 64L0 92l15-6zM46 64l14 28-15-6z" fill="#e0201b"/><path class="fl" d="M18 86h24l-12 40z" fill="#ffb21f"/></svg></div>`); sign('This time the button is connected to something. Really. Please. Gary is standing very close to it.'); await press();
  $('dbwin').querySelector('.db-rocket').classList.add('go'); FN.play('boom'); shakeIt(); await wait(1700); sign('Gary is in space.', 'big'); log('Gary: in space. He\'d only come back to get his mug.'); win('<div class="db-sky night"></div>'); await press();
  sign(S.flags.blame ? 'Remember when you told the moon that it was Gary? He\'s heading for the moon.' : 'He\'s heading for the moon. The moon wanted to speak to him anyway.'); await press();
},
async function sandwich(){
  sign('A postcard came.'); await wait(1000); show(`<div class="db-post"><div><p>hi. its gary. im on the moon. its quiet here. there are no buttons.</p><p>the moon was angry but then we talked. we both like soup.</p><p>i made a sandwich. its the best one i ever made. im going to eat it when the sun goes down. thats in 14 days here. i can wait. im happy.</p><p>gary</p></div><aside>${DBA.sandwich()}<span>The Moon</span></aside></div>`, 'dim'); await pick(['Oh, Gary'], layer.querySelector('.db-post')); hide();
  win(`<div class="db-sky night"></div><div class="db-moon m2 calm">${DBA.moon('flat')}<div class="db-tiny">${DBA.gary('happy')}</div><div class="db-swich" id="dbsw">${DBA.sandwich()}</div></div>`); FN.play('hum'); sign('He\'s happy. After everything. He\'s finally happy. Please.'); await wait(900); let sure = 0; const Q = ['Think about the sandwich.', 'He cut it into triangles.', 'He said it was the best one he ever made.'];
  await press({quiet: 1, before: () => { if (sure < 3){ note(Q[sure++]); FN.play('tick'); lastPress = Date.now(); return false; } }}); sign(''); note(''); await wait(1300); $('dbsw').classList.add('fall'); await wait(2600); FN.play('sad'); log('Gary dropped his sandwich.'); await wait(2200); sign('The gravity is low up there. It\'s still falling. He has to watch.'); await press();
},
async function theEnd(){
  sign('Everybody\'s here. They\'d like to talk to you.'); await wait(1200); const F = `<div class="db-btn face big"><span class="db-cap"><i></i><i></i><u></u></span></div>`, D = `<div class="db-btn don big">${DBA.don()}</div>`;
  await talk(D, 'Don', 'They let me out for this. You pressed me in front of my kids. Tiny Don presses people now.', ['Oh no'], 'btalk'); await talk('<div class="db-mom">Mom</div>', 'Mom (on the phone)', 'Nobody\'s angry, sweetie. We\'re only here about the tupperware.', ['Okay, Mom'], 'btalk'); await talk(DBA.fish(1), 'The fish', '...', ['I know'], ''); FN.play('honk'); await talk(DBA.goose('tie'), 'Deborah', 'Honk.', ['That\'s fair'], ''); await talk(DBA.moon('hurt'), 'The Moon', 'I loved those dinosaurs. You\'re worse, and I still came.', ['Thank you, moon'], ''); await talk(DBA.gary(), 'Gary (from space)', 'its still falling', ['...'], '');
  const a = await talk(F, 'The Button', 'I forgive you. All I ask is one thing. You know what it is.', ['I\'m sorry. I\'ll stop.', 'Press it'], 'btalk'); hide(); if (!a){ FN.play('clap'); sign('They\'re hugging you. All of them. Even the fish. Come in, everybody. Closer.'); await wait(3300); sign('Wait. Whose elbow is that?', ''); await wait(2000); }
  S.n++; draw(); FN.play('press'); show('<div class="db-white"></div>', 'full'); await wait(250); FN.play('boom'); await wait(2300); log(a ? 'The button is gone.' : 'The button is gone. It was a very good hug.'); btn.hidden = true;
  show('<div class="db-grave"><svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1000" height="640" fill="#7d8b95"/><path d="M0 470c300-50 700-50 1000 0v170H0z" fill="#4b6b45"/><g stroke="#c7d2d9" stroke-width="3" class="rain">' + Array.from({length: 40}, (_, i) => `<path d="M${(i * 137) % 1000} ${(i * 211) % 600}l-6 30"/>`).join('') + '</g></svg><div class="db-stone"><small>Here lies</small><b>THE BUTTON</b><q>Ow.</q><button id="dbstone" hidden aria-label="A small red button on the gravestone"></button></div><p id="dbg">It\'s over. There\'s nothing left to press.</p></div>', 'full'); FN.play('sad'); await wait(4200);
  $('dbstone').hidden = false; $('dbg').textContent = 'Don\'t.'; await new Promise((ok, no) => { const r = run; $('dbstone').onclick = () => r === run ? ok() : no(new Stop()); }); FN.play('press'); S.n++; draw(); $('dbg').textContent = 'WHO PUT A BUTTON ON THE GRAVE?'; await wait(2300); $('dbg').textContent = 'It was Deborah. She says it\'s good for business.'; FN.play('honk'); await wait(2700); finish();
}];

async function goodEnding(){
  sign('You haven\'t pressed it for a whole minute.'); FN.play('hum'); await wait(2800); sign('Gary ate a sandwich. A whole one. He\'s crying. It\'s the good kind.'); await wait(3600); sign('This is the good ending. Hardly anybody gets it. You\'ve won. Here\'s your prize.'); FN.play('tada'); await wait(3600); sign('It\'s a button. We didn\'t think this through. Please don\'t press it.'); S.log.push('Gary had one good minute.'); draw();
}
function finish(){
  over = 1; S.ch = STORY.length; save(); const m = Math.max(1, Math.round(S.secs / 60)), r = S.n < 64 ? 'Did it on purpose' : S.n < 67 ? 'A danger to sandwiches' : 'Banned from elevators'; FN.play('tada');
  show(`<div class="db-cert"><h2>Certificate of Not Listening</h2><p>This certifies that <b>you</b> were asked not to press the button, and pressed it</p><div class="db-big">${S.n} times</div><p>in ${m} minute${m > 1 ? 's' : ''}, in front of everybody.</p><dl><div><dt>Hams touched</dt><dd>${S.hams}</dd></div><div><dt>Sandwiches lost</dt><dd>3</dd></div><div><dt>Honks received</dt><dd>${S.honks + 7}</dd></div><div><dt>Lessons learned</dt><dd>0</dd></div></dl><p class="rank">${r}</p><p class="sig">Signed, <span>Deborah</span> (supervisor)</p><div class="db-picks"><button id="dbcopy">Copy my result</button><button id="dbagain">Do it all again</button></div><small id="dbcs">Gary is still up there. It's still falling.</small></div>`, 'full scroll');
  $('dbagain').onclick = again; $('dbcopy').onclick = async () => { const t = `I was asked not to press the button. I pressed it ${S.n} times. ${S.hams} hams, 3 sandwiches, 0 lessons learned. thinklabarcade.com/dontpressthebutton.html`; try { await navigator.clipboard.writeText(t); $('dbcs').textContent = 'Copied. Go and tell people what you did.'; } catch (e) { $('dbcs').textContent = t; } };
}
function again(){ run++; if (waiting){ waiting.no(new Stop()); waiting = null; } S = {ch: 0, n: 0, log: [], secs: 0, hams: 0, honks: 0, flags: {}}; save(); play(0); }
async function play(from){
  over = 0; const r = ++run; S.ch = from; draw(); setting(); try { for (let i = from; i < STORY.length; i++){ alive(r); S.ch = i; save(); await STORY[i](); } } catch (e) { if (!(e instanceof Stop)) console.error(e); }
}
$('dbreset').onclick = () => { if ($('dbreset').dataset.sure){ delete $('dbreset').dataset.sure; $('dbreset').textContent = 'Start over'; again(); } else { $('dbreset').dataset.sure = 1; $('dbreset').textContent = 'Really? Gary just calmed down'; setTimeout(() => { delete $('dbreset').dataset.sure; $('dbreset').textContent = 'Start over'; }, 3500); } };
const old = load();
if (old && old.ch >= STORY.length){ S = old; draw(); finish(); }
else if (old && old.n > 2){ S = old; draw(); setting(); sign('You came back. Gary heard the page load and lay down on the floor.'); show('<div class="db-talk plain"></div>', 'low'); run++; pick(['Where were we?', 'Start from the beginning']).then(i => i ? again() : play(S.ch)).catch(() => {}); }
else play(0);
window.DBG = {play, again, get S(){ return S; }, set fast(v){ FAST = v; }, get waiting(){ return waiting; }, STORY, goodEnding, idle(n){ idleT = n; }};
})();
