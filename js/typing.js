const $ = id => document.getElementById(id);
const DURATION = 60;   // seconds, fixed like a classic one-minute test

const WORDS = ('the be to of and a in that have it for not on with he as you do at this but his by from they we say her she ' +
  'or an will my one all would there their what so up out if about who get which go me when make can like time no just him ' +
  'know take people into year your good some could them see other than then now look only come its over think also back ' +
  'after use two how our work first well way even new want because any these give day most us is are was were been has had ' +
  'did said each tell very much where help through before line right too mean old same boy follow came show around form ' +
  'three small set put end another large must big such turn here why ask went men read need land different home move try ' +
  'kind hand again change off play air away animal house point page letter mother answer found study still learn should ' +
  'world high every near add food between own below country plant last school father keep tree never start city earth ' +
  'eyes light head under story saw left few while along might close something seem next hard open example begin life ' +
  'always those both paper together group often run important until children side feet car mile night walk white sea ' +
  'grow took river four carry state once book hear stop without second later idea enough eat face watch far real almost ' +
  'let above girl sometimes mountain cut young talk soon list song leave family ' +
  'curious ordinary whisper umbrella strange adventure creature observe passenger perhaps neighbor discover journey kitchen machine wonder silver village weather window forward imagine history picture planet special station stretch suddenly thousand yesterday understand').split(' ');

// Cumulative % of test-takers scoring at or below each CPM, from 30 to 600 in steps of 10.
// Rough figures from the public statistics at typing-speed-test.aoeu.eu (Oct 2024).
const CUM = [0,0,1,1,3,4,6,8,11,14,17,21,24,28,32,36,40,43,47,50,54,57,60,63,66,68,71,73,75,77,79,81,83,84,86,87,89,90,91,92,93,94,94,95,96,96,97,97,98,98,98,99,99,99,99,99,99,100];

let words, idx, rawChars, okChars, okWords, tried, started, timer, endAt, last = null, best = null;
try {
  last = JSON.parse(localStorage.getItem('typing60Last') || 'null');
  best = JSON.parse(localStorage.getItem('typing60Best') || 'null');
} catch (e) {}

function percentile(cpm){
  if (cpm < 30) return 0;
  const i = (cpm - 30) / 10, lo = Math.floor(i);
  if (lo >= CUM.length - 1) return 100;
  return Math.round(CUM[lo] + (CUM[lo + 1] - CUM[lo]) * (i - lo));
}

function showSaved(){
  $('tlast').textContent = last ? `Most recent score: ${last.cpm} CPM (${last.wpm} WPM)` : 'Most recent score: ?';
  $('tbest').textContent = best ? `Your best: ${best.cpm} CPM (${best.wpm} WPM)` : 'Your best: ?';
}

function newTest(){
  clearInterval(timer);
  words = [];
  while (words.length < 300){
    const w = WORDS[Math.random() * WORDS.length | 0];
    if (w !== words[words.length - 1]) words.push(w);   // never the same word twice in a row
  }
  idx = rawChars = okChars = okWords = tried = 0; started = false;
  $('tw').innerHTML = '';
  words.forEach(w => { const s = document.createElement('span'); s.textContent = w; $('tw').appendChild(s); });
  $('tw').scrollTop = 0; mark();
  $('tt').textContent = DURATION;
  ['rc', 'cc', 'rw'].forEach(id => $(id).textContent = '?');
  $('tr').hidden = true; $('th').hidden = false;
  $('ti').disabled = false; $('ti').value = ''; $('ti').focus();
  showSaved();
}

// highlight the current word and keep it on the second line of the box
function mark(){
  const box = $('tw'), s = box.children[idx];
  s.className = 'cur';
  box.scrollTop = Math.max(0, s.offsetTop - 12 - parseFloat(getComputedStyle(box).lineHeight));
}

function start(){
  started = true; endAt = Date.now() + DURATION * 1000; $('th').hidden = true;
  timer = setInterval(() => {
    $('tt').textContent = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    if (Date.now() >= endAt) finish(); else liveWpm();
  }, 100);
}

// WPM shown while playing: correct characters so far, divided by 5, over the time used (at least 3 seconds, so the first words don't spike)
function liveWpm(){
  const used = Math.max(3, DURATION - (endAt - Date.now()) / 1000);
  $('rw').textContent = Math.round(okChars / 5 / (used / 60));
}

function submit(v){
  $('ti').value = '';
  if (!v) return;
  const s = $('tw').children[idx];
  s.textContent = words[idx];
  tried++; rawChars += v.length + 1;                       // +1 for the space
  if (v === words[idx]){ okWords++; okChars += v.length + 1; s.className = 'ok'; }
  else s.className = 'no';
  idx++; mark();
  liveWpm();
}

function finish(){
  SFX('end'); clearInterval(timer); $('ti').disabled = true; $('tt').textContent = 0;
  const v = $('ti').value.trim();                          // a half-typed last word still counts toward raw CPM
  if (v){ tried++; rawChars += v.length; if (v === words[idx]){ okWords++; okChars += v.length; } }
  const cpm = okChars, wpm = Math.round(cpm / 5);
  $('rc').textContent = rawChars; $('cc').textContent = cpm; $('rw').textContent = wpm;
  $('rbig').textContent = wpm;
  $('rd').textContent = `${okWords} of ${tried} words typed correctly.`;
  const p = percentile(cpm);
  $('rp').textContent = p <= 1
    ? 'Keep practising. Most people who take this test score higher.'
    : `About ${p}% of test-takers score at or below your speed.`;
  $('tr').hidden = false;
  last = {cpm, wpm};
  if (!best || cpm > best.cpm) best = {cpm, wpm};
  try {
    localStorage.setItem('typing60Last', JSON.stringify(last));
    localStorage.setItem('typing60Best', JSON.stringify(best));
  } catch (e) {}
  showSaved();
}

$('ti').addEventListener('input', e => {
  SFX(e.data === ' ' ? 'space' : 'key');
  const v = $('ti').value;
  if (!started && v.trim()) start();
  if (v.endsWith(' ')) return submit(v.trim());
  paint(v);
});

// show each letter of the current word as right (yellow) or wrong (red) while it's being typed
function paint(v){
  const s = $('tw').children[idx], w = words[idx];
  if (!v){ s.textContent = w; return; }
  const esc = c => c === '<' ? '&lt;' : c === '&' ? '&amp;' : c;
  let h = '';
  for (let i = 0; i < Math.max(w.length, v.length); i++){
    if (i >= v.length) h += esc(w[i]);
    else if (i >= w.length) h += `<i class="x">${esc(v[i])}</i>`;           // extra letters past the end of the word
    else h += `<i class="${v[i] === w[i] ? 'y' : 'n'}">${esc(w[i])}</i>`;
  }
  s.innerHTML = h;
}
$('ti').addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') newTest(); });
$('trestart').onclick = newTest;

newTest();
