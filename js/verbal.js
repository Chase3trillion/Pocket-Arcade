/* Verbal Memory: one word at a time, say whether you've seen it before in this test. 3 lives. */
(() => {
const $ = id => document.getElementById(id);

/* everyday words (no rare or tricky ones) */
const WORDS = (
'apple anchor animal answer arrow artist autumn bakery balloon banana bandage barrel basket battery beach beaver bedroom ' +
'beetle bicycle biscuit blanket blossom bottle boulder bracelet branch breakfast breeze bridge bubble bucket budget buffalo ' +
'butter button cabin cactus camera camel candle canoe canyon carpet carrot castle cattle ceiling cellar cereal chair ' +
'channel chapter charcoal cheese cherry chicken chimney chocolate circle circus citizen clock closet cloud clover coast ' +
'cobweb coconut coffee collar comet compass concert cookie copper corner cottage cotton cousin cowboy crayon cricket ' +
'crystal cucumber cupboard curtain cushion dancer daisy desert diamond dinner dinosaur doctor dolphin donkey doorbell ' +
'dragon drawer dream dresser drummer eagle earring easel echo elbow elephant elevator emerald engine envelope eraser ' +
'evening fabric falcon farmer feather fence festival fiddle finger firework flame flannel flower forest fossil fountain ' +
'freezer fridge garden garlic giant ginger giraffe glacier glove goblin goose gorilla grandma grape grass gravel ' +
'guitar hammer hamster harbor harvest hatchet helmet hermit highway hockey honey horizon hornet hospital hotel hunter ' +
'iceberg igloo island ivory jacket jaguar jelly jewel journey judge jungle kangaroo kettle kitchen kitten knight ' +
'ladder lantern laptop lemon leopard letter library lighthouse lizard lobster locket lumber magnet mailbox mango ' +
'marble market meadow melon mermaid meteor mirror monkey monster mountain muffin museum mushroom napkin necklace needle ' +
'nephew noodle notebook ocean octopus office onion orange orchard ostrich otter oven oyster paddle painter palace ' +
'pancake panda paper parade parrot pasta peanut pebble pelican pencil penguin pepper piano pickle picnic pillow pilot ' +
'pirate planet pocket poem pony popcorn potato pottery puddle pumpkin puppet puzzle pyramid quarter queen rabbit ' +
'raccoon radio rainbow raisin reindeer ribbon river robot rocket rooster sailor salad saddle sandwich saucer scarf ' +
'scissors scooter sculpture seagull shadow shelf shovel singer skeleton sledge slipper snail snowman soccer sofa soldier ' +
'spider spinach sponge spoon squirrel stable statue stomach strawberry stream student submarine sugar suitcase sunset ' +
'swamp sweater tablet teacher teapot telescope tennis tent thunder ticket tiger toaster tomato tornado tortoise towel ' +
'tower tractor treasure trumpet tulip tunnel turkey turtle umbrella unicorn valley vampire vase velvet village violin ' +
'volcano waffle wagon walnut walrus wardrobe warrior wasp waterfall whale wheel whistle window wizard wolf yogurt zebra ' +
'zipper acorn alley almond amber angle ankle apron arch attic avocado badge bagel bamboo banjo barn beard bench berry ' +
'blender blizzard bonnet bowl brick broom buckle bunny burger cable cage cake canal captain cargo carton cave chalk ' +
'cheetah chess chin clam cliff coat comb cork costume crab crane crown crumb cube cup daisy dart deer denim dentist ' +
'dime dish dock doll dome dove dragonfly drum duck dust eel egg elk fairy fan fawn ferry fig film fist flag flute fog ' +
'fork fox frog fudge gate gem ghost glass goat gold grill gum hair hall harp hat hawk hay heart hedge hen hill hive ' +
'hook horn hose hut ink iron jam jar jeep kayak key kite knot lamb lamp lawn leaf lily lime lion lock loaf map mask ' +
'mast match maze medal mint mitten mole moon moose moth mouse mud mug nail nest net nut oak oar owl pail palm pan ' +
'park path peach pear pearl pen pie pig pin pine pipe plum pond pool pot quilt rake ring road rock roof rope rose ' +
'rug ruler sack sail salt sand seal seed sheep shell ship shoe silk sink skate sled smoke snake sock soup spade ' +
'spark star steam stool storm stove string sun swan swing sword table tail tank tea thorn thread tie toad toe tooth ' +
'torch toy train tray tree truck tuba van vest vine wall wand wave web well wing wire wool yacht yarn ' +
'brave bright calm clever cozy crisp curly dusty eager fancy fierce fluffy frozen fuzzy gentle giant glossy golden ' +
'grumpy hairy happy heavy hollow honest humble hungry icy jolly lazy lively lonely loud lucky magic mellow merry ' +
'messy mighty misty muddy narrow noisy plain polite proud quick quiet rapid rare rough rusty salty scary shiny silent ' +
'silly simple sleepy slimy smooth sneaky soft sour spicy steep sticky stormy strange sturdy sunny sweet swift tall ' +
'tame tidy tiny tired tough tricky ugly vivid warm wild windy wise witty wooden young zesty ' +
'answer bake balance bounce build carry catch chase cheer climb collect cook crawl dance dig dive draw dream drift ' +
'escape explore fetch float fold gallop gather giggle glide grab grow hide hop hug hum invent jog juggle jump kick ' +
'knit laugh launch march melt mix nibble paint plant play pour race relax repair rescue ride roar roll run sail ' +
'scrub search shout sing skip sleep slide sneeze sparkle splash sprint squeeze stretch swim swirl tickle travel ' +
'tumble twirl wander wash whisper wiggle wink write yawn yell zoom ' +
'adventure airport alarm album alphabet ambulance anthem apartment aquarium astronaut audience avenue backpack ' +
'balcony ballet bandana barber baseball bathtub beehive birthday blueberry bookcase boomerang bowling butterfly ' +
'calendar campfire candy capital caravan cardboard carnival cartoon cathedral champion chandelier checkers ' +
'chopsticks classroom cocoa compass computer cornfield crocodile crossword cupcake daylight detective diploma ' +
'doghouse doorway downtown driveway eggshell electric emperor eyebrow fireplace fireman flashlight football ' +
'footprint fortune freckle frisbee galaxy gazebo goldfish grasshopper greenhouse grocery hairbrush halloween ' +
'handshake headphones hedgehog helicopter homework horseshoe hurricane jellyfish jigsaw keyboard kingdom ladybug ' +
'landscape lemonade lifeguard limousine lollipop luggage lullaby macaroni magazine mailman marathon meatball ' +
'microphone midnight milkshake motorcycle moonlight necktie newspaper nightmare nutmeg oatmeal orchestra ' +
'overalls paintbrush pajamas pancake paperclip parachute password peacock peppermint pineapple pinwheel ' +
'playground porcupine postcard pretzel princess quicksand raincoat rattlesnake recipe referee restaurant ' +
'rollercoaster sailboat sandcastle saxophone scarecrow seashell shipwreck sidewalk skateboard skyscraper ' +
'snowflake spaceship spaghetti stadium starfish staircase stopwatch sunflower sunglasses supermarket ' +
'swimsuit tadpole tangerine teddy television thermos thimble thumbtack toothbrush tortilla trampoline ' +
'treehouse typewriter vacation vanilla vegetable waiter watermelon weekend wheelbarrow wildflower windmill ' +
'woodpecker wristwatch yesterday'
).split(' ').filter((w, i, a) => w && a.indexOf(w) === i);

/* ---------- saved stuff ---------- */
let best = parseInt(localStorage.getItem('vmBest') || '0', 10) || 0;
let muted = localStorage.getItem('vmMute') === '1';

/* ---------- sound ---------- */
let AC = null;
function tone(f, len, type, vol, slide, delay){
  if (muted) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
}
const SND = {
  right(){ tone(660, .08, 'sine', .06, 1.3); tone(990, .1, 'triangle', .04, 1, .05); },
  wrong(){ tone(200, .32, 'triangle', .09, .55); },
  over(){ [440, 370, 294].forEach((f, i) => tone(f, .24, 'triangle', .07, 1, i * .14)); }
};
function setSound(){ $('vmsound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); }
$('vmsound').addEventListener('click', () => { muted = !muted; localStorage.setItem('vmMute', muted ? '1' : '0'); setSound(); $('vmsound').blur(); });
setSound();

/* ---------- game ---------- */
let phase = 'menu', lives = 3, score = 0, seen = new Set(), fresh = [], word = '', wasSeen = false, recent = [], busy = false;
const card = $('vmcard'), panel = $('vmpanel');

function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickWord(){
  // about half the time (once a few words are in) show one you've already seen
  const pool = [...seen].filter(w => !recent.includes(w));
  const pSeen = seen.size < 3 ? .15 : seen.size < 8 ? .4 : .5;
  if (pool.length && (Math.random() < pSeen || !fresh.length)){ wasSeen = true; return pool[Math.floor(Math.random() * pool.length)]; }
  wasSeen = false; return fresh.pop();
}
function show(){
  word = pickWord();
  recent.push(word); if (recent.length > 2) recent.shift();
  $('vmword').textContent = word; $('vmtag').textContent = ''; card.className = 'vm-card';
  void card.offsetWidth; card.classList.add('in');
  busy = false;
}
function drawHud(){
  $('vmlives').innerHTML = [0, 1, 2].map(i => `<i class="${i < lives ? 'on' : ''}">♥</i>`).join('');
  $('vmscore').textContent = score;
}
function answer(saidSeen){
  if (phase !== 'play' || busy) return;
  busy = true;
  const right = saidSeen === wasSeen;
  seen.add(word);
  $(saidSeen ? 'vmseen' : 'vmnew').classList.add('press');
  setTimeout(() => $(saidSeen ? 'vmseen' : 'vmnew').classList.remove('press'), 150);
  if (right){
    score++; SND.right(); drawHud();
    const s = $('vmscore'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
    card.classList.add(saidSeen ? 'out-l' : 'out-r');
    setTimeout(show, 190);
  } else {
    lives--; SND.wrong(); drawHud();
    card.classList.add('bad');
    $('vmtag').textContent = wasSeen ? 'You had seen this one!' : 'This one was new!';
    const h = $('vmlives').children[lives]; if (h){ h.classList.add('lost'); }
    if (lives <= 0){ setTimeout(over, 1000); }
    else setTimeout(() => { card.classList.add(saidSeen ? 'out-l' : 'out-r'); setTimeout(show, 190); }, 950);
  }
}
const RANKS = [[120, 'Walking dictionary'], [80, 'Elephant memory'], [55, 'Great memory'], [35, 'Good memory'], [15, 'Getting there'], [0, 'Goldfish memory']];
function over(){
  phase = 'over'; SND.over();
  const isBest = score > best; if (isBest){ best = score; localStorage.setItem('vmBest', best); }
  document.body.classList.remove('vm-playing');
  panel.className = 'vm-panel on';
  panel.innerHTML = `<div class="vm-res">
    <p class="vm-lbl">Words remembered</p><p class="vm-big">${score}</p>
    <p class="vm-rank">${RANKS.find(r => score >= r[0])[1]}${isBest ? ' <span class="vm-newb">New best!</span>' : ''}</p>
    <p class="vm-sub">${seen.size} different words &nbsp;·&nbsp; Best: ${best}</p>
    <button class="btn vm-go" id="vmgo" disabled>Play again</button></div>`;
  $('vmgo').onclick = start;
  setTimeout(() => { const b = $('vmgo'); if (b) b.disabled = false; }, 700);
}
function start(){
  phase = 'play'; lives = 3; score = 0; seen = new Set(); recent = []; fresh = shuffle(WORDS.slice());
  panel.className = 'vm-panel'; panel.innerHTML = '';
  document.body.classList.add('vm-playing');
  drawHud(); show();
}
function menu(){
  phase = 'menu'; drawHud();
  panel.className = 'vm-panel on';
  panel.innerHTML = `<div class="vm-res vm-intro">
    <div class="vm-icon"><span>apple</span><span>rocket</span><span>apple</span></div>
    <p class="vm-title">Have you seen this word before?</p>
    <p class="vm-sub">Words show up one at a time. Say <b>Seen</b> if it came up earlier, <b>New</b> if it didn't. 3 lives.</p>
    <button class="btn vm-go" id="vmgo">Start</button>
    <p class="vm-sub vm-small">${best ? 'Your best: ' + best + ' words' : '&nbsp;'}</p></div>`;
  $('vmgo').onclick = start;
}

$('vmseen').addEventListener('click', () => answer(true));
$('vmnew').addEventListener('click', () => answer(false));
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('summary')) return;
  const k = e.key.toLowerCase();
  if (k === 'm') $('vmsound').click();
  else if (phase === 'play' && (k === 's' || k === 'arrowleft')){ e.preventDefault(); answer(true); }
  else if (phase === 'play' && (k === 'n' || k === 'arrowright')){ e.preventDefault(); answer(false); }
  else if (k === 'enter' && phase !== 'play'){ const b = $('vmgo'); if (b && !b.disabled){ e.preventDefault(); b.click(); } }
});

/* ---------- layout ---------- */
function size(){
  const vw = document.documentElement.clientWidth;
  let w = Math.min(640, vw - 32);
  const room = (vw - w) / 2, stack = room < 250 + 28 + 16;
  $('vmlayout').classList.toggle('stack', stack);
  $('vmside').style.width = stack ? Math.min(Math.max(w, 300), 620) + 'px' : '';
  $('vmwrap').style.width = w + 'px';
}
size(); window.addEventListener('resize', size);
menu();
window.VM = {WORDS, get state(){ return {phase, lives, score, word, wasSeen, seen: seen.size}; }, answer};
})();
