/* Guess My Person: the boards. Each: {id, name, bg: card colours, note, q: [[letter, question, group]], who: [[name, letters of every question whose answer is YES, face]]}.
   Every question must have a clear yes or no for every person: tools/guess/check.js checks the letters and that no two people have the same answers. Facts only; no questions that give away how a story ends.
   Boards with names get two more questions by themselves: first letter A to M, and more than one word. */
window.GMT = (() => {
const L = (q, who, x) => ({q, who: who.trim().split('\n').map(l => l.trim().split('|').map(s => s.trim())), ...x});
const T = [
{id: 'people', name: 'People', bg: ['#ffd98a', '#a9dff0', '#f7b9c4', '#bfe3a8'], looks: 1, ...L([
  ['g', 'Do they wear glasses?', 'Face'], ['b', 'Do they have a beard?', 'Face'], ['m', 'Do they have a moustache but no beard?', 'Face'], ['f', 'Do they have freckles?', 'Face'], ['n', 'Do they show their teeth?', 'Face'],
  ['k', 'Is their hair black?', 'Hair'], ['r', 'Is their hair red?', 'Hair'], ['y', 'Is their hair blond?', 'Hair'], ['w', 'Is their hair white or grey?', 'Hair'], ['l', 'Does their hair go past their shoulders?', 'Hair'], ['0', 'Are they bald?', 'Hair'],
  ['h', 'Do they have something on their head?', 'Clothes'], ['e', 'Do they wear earrings?', 'Clothes'], ['t', 'Do they wear a tie?', 'Clothes'], ['s', 'Do they wear a scarf?', 'Clothes']], `
  Alma|wge|p 2 bun white glasses earring #7c5ab8
  Bruno|kb|p 3 short black beard #d8703a
  Cleo|klen|p 4 long black earring grin #e0a526
  Dex|rfh|p 0 short red freckles cap #4a7fc0
  Elsie|yl|p 0 braids blond #5aa36a
  Frank|0m|p 1 bald brown tash #6b7280
  Gina|kg|p 2 bob black glasses #c8456a
  Hugo|yt|p 1 side blond tie #394a7a
  Ivy|rlf|p 0 wavy red freckles #3f8f6a
  Jamal|kn|p 5 crop black grin #e8b93a
  Kit|hs|p 1 crop brown beanie scarf #8a6fc0
  Lola|en|p 3 curly brown earring grin #e4667f
  Moe|0bg|p 2 none brown beard glasses #4d8f5a
  Nora|wl|p 1 long grey #3f7fa8
  Otto|wmt|p 0 side white tash tie #6f4a35
  Priya|kle|p 3 long black earring #d8574a
  Quinn|yhn|p 0 messy blond phones grin #38a39a
  Rosa|h|p 2 bob brown flower #f0913f
  Sam|bs|p 1 messy brown beard scarf #54709c
  Tess|ylg|p 1 long blond glasses #b05c9a
  Umar|kmh|p 3 short black tash hat #5c7a45
  Vera|rge|p 1 bob red glasses earring #2f6f8f
  Walt|0n|p 4 none black grin #c94f3a
  Zoe|kh|p 4 afro black phones #7f9f3a`)},
{id: 'monsters', name: 'Monsters', bg: ['#3b2f63', '#1f4d57', '#5a2a48', '#2f4a2f'], looks: 1, ...L([
  ['1', 'Does it have only one eye?', 'Face'], ['3', 'Does it have three eyes?', 'Face'], ['t', 'Does it show its teeth?', 'Face'], ['o', 'Is its tongue out?', 'Face'], ['a', 'Does it look angry?', 'Face'],
  ['h', 'Does it have horns, or one horn?', 'Body'], ['w', 'Does it have wings?', 'Body'], ['f', 'Is it furry?', 'Body'], ['s', 'Does it have spots?', 'Body'], ['z', 'Does it have stripes?', 'Body'], ['e', 'Does it have feelers on its head?', 'Body'], ['c', 'Is it wearing a party hat?', 'Body'],
  ['g', 'Is it green?', 'Colour'], ['b', 'Is it blue?', 'Colour'], ['p', 'Is it pink?', 'Colour'], ['r', 'Is it red or orange?', 'Colour'], ['u', 'Is it purple?', 'Colour']], `
  Blip|1eg|c #7ed957 one feelers
  Grub|3sr|c #f08a3c three spots
  Momo|fp|c #ff9ec4 fur
  Snarl|thar|c #e5482f teeth horns angry
  Dribble|ob|c #58a6f0 tongue
  Zug|1hu|c #9a6be0 one horn
  Flap|wg|c #55b86a wings
  Tango|zr|c #ff7a3a stripes tail
  Pip|3e|c #ffd84d three feelers
  Ruckus|taf|c #8a6a50 teeth angry fur
  Bibi|cp|c #ff86b5 hat
  Oona|1ob|c #4a8ee0 one tongue
  Thud|hsg|c #6cbf4a horns spots
  Wisp|wu|c #b58bff wings ears
  Crumb|sc|c #ffe08a spots hat ~d98a2e
  Fang|ztb|c #3f7fd0 stripes teeth
  Loop|3wp|c #ff7fae three wings
  Hex|1au|c #7a4fc0 one angry
  Tuft|foh|c #e8e2d0 fur tongue horns
  Gulp|tg|c #3fa565 teeth
  Yam|sfr|c #f2703a spots fur round
  Dot|esb|c #6cb8f5 feelers spots
  Vex|wahu|c #8f5ad8 wings angry horns
  Bop|cog|c #8ed95a hat tongue`)},
{id: 'space', name: 'Star Wars', bg: ['#1c2547', '#2a1f4a', '#123a4a', '#3a2438'], ...L([
  ['h', 'Are they human?', 'Who they are'], ['d', 'Are they a droid?', 'Who they are'], ['w', 'Are they a woman?', 'Who they are'], ['s', 'Are they much shorter than a grown-up human?', 'Who they are'], ['b', 'Do they usually have a beard?', 'Who they are'], ['m', 'Are they known for a helmet or mask that covers the face?', 'Who they are'], ['k', 'Are they a Skywalker or a Solo, by birth or by marriage?', 'Who they are'],
  ['j', 'Did they ever train as a Jedi or a Sith?', 'What they do'], ['r', 'Do they fight with a red lightsaber?', 'What they do'], ['f', 'Do they fly the Millennium Falcon as their own ship at some point?', 'What they do'], ['t', 'Did they start out as a stormtrooper?', 'What they do'], ['u', 'Are they a bounty hunter?', 'What they do'],
  ['1', 'Were they already in the first film, in 1977?', 'Where we know them from'], ['p', 'Did we first meet them in Episode 1, 2 or 3?', 'Where we know them from'], ['e', 'Did we first meet them in Episode 7, 8 or 9?', 'Where we know them from'], ['v', 'Is their story told mostly in shows, not films?', 'Where we know them from']], `
  Luke Skywalker|hkj1|p 0 side blond #e8dcc0
  Princess Leia|hwkj1|p 0 bun brown lips #f3f1ea
  Han Solo|hkf1|p 1 side brown #3c4152
  Darth Vader|hmkjr1|p 0 none black helmet ~23252e #1a1b22
  Obi-Wan Kenobi|hbj1|p 0 short grey beard lines #8a6a48
  Yoda|sj|p #8fb860 none grey longears lines noears #a08a62
  Chewbacca|f1|c #8a5a34 fur teeth
  R2-D2|ds1|r #3a6fd0
  C-3PO|d1|r #e6b43a tall
  The Emperor|hjr|p 0 none grey hood frown lines #2b2a33
  Boba Fett|hmu|p 2 none black helmet ~5f7a5a #6b7466
  Lando Calrissian|hf|p 4 short black tash grin #3f78c0
  Padmé Amidala|hwkp|p 0 topbuns brown lips #a32f3f
  Darth Maul|jrp|p #c93a2e none black horns frown paint ~2a1a22 #22212a
  Mace Windu|hjp|p 5 none black #9a7a55
  Qui-Gon Jinn|hbjp|p 1 long brown beard #8a6f4d
  Jar Jar Binks|p|c #d98d5e longears tongue
  Rey|hwjfe|p 0 topbuns brown #d9cfb6
  Finn|hte|p 5 crop black grin #7a5134
  Poe Dameron|he|p 2 curly dark stubble #e07a2e
  Kylo Ren|hmkjre|p 0 long black frown scar #24242c
  BB-8|dse|r #f0893a ball
  Ahsoka Tano|wjv|p #dd8a4a braids white paint ~fff3e0 #5a4a7a
  The Mandalorian|hmuv|p 2 none black helmet ~a9b3c0 #5a5f6e`)},
{id: 'office', name: 'The Office', bg: ['#cfd9e4', '#e6dcc6', '#c9dccb', '#d9cfe0'], note: 'The American show', ...L([
  ['w', 'Are they a woman?', 'Who they are'], ['0', 'Are they bald?', 'Who they are'], ['x', 'Do they marry somebody they work with?', 'Who they are'], ['o', 'Do they have a romance with Michael?', 'Who they are'], ['j', 'Do they love playing tricks on Dwight?', 'Who they are'], ['m', 'Were they ever in a band or a singing group?', 'Who they are'],
  ['a', 'Do they work in accounting?', 'Their job'], ['s', 'Were they in sales when we first met them?', 'Their job'], ['r', 'Were they the receptionist when we first met them?', 'Their job'], ['h', 'Do they work in human resources?', 'Their job'], ['b', 'Did they work in the warehouse when we first met them?', 'Their job'], ['c', 'Do they work in customer service?', 'Their job'], ['t', 'Did they start as the temp?', 'Their job'], ['u', 'Were they ever the boss of a Scranton branch manager?', 'Their job'],
  ['3', 'Did we first meet them in season 3 or later?', 'The show']], `
  Michael Scott|x|p 0 side dark tie grin #4a5470
  Dwight Schrute|xs|p 0 bowl brown glasses tie frown #c8a23f
  Jim Halpert|xsj|p 0 messy brown tie #7f9fc4
  Pam Beesly|wxjr|p 0 wavy brown #e79ab0
  Ryan Howard|tu|p 1 spiky dark tie #5c6370
  Andy Bernard|s3m|p 0 short brown tie grin #d96f6f
  Angela Martin|wxa|p 0 bun blond frown #d9d3c4
  Kevin Malone|0am|p 0 bald brown tie #8f9a6a
  Oscar Martinez|a|p 2 short black tie #7a6fa8
  Stanley Hudson|0s|p 5 bald grey tash tie frown #a8885a
  Phyllis Vance|ws|p 0 curly brown earring #9a5a8a
  Meredith Palmer|w|p 0 bob red lines #5a8a7a
  Creed Bratton|m|p 0 short white lines grin #6a6a72
  Kelly Kapoor|wc|p 3 long black lips earring #e0488a
  Toby Flenderson|h|p 0 short brown tie lines #a3a08a
  Darryl Philbin|bm|p 5 crop black tash #4f6f9a
  Erin Hannon|wr3|p 0 pony red grin #f0c04a
  Jan Levinson|wou|p 0 bob blond lips #3a3a48
  Holly Flax|wxoh3|p 0 wavy blond grin #7ab0d0
  Gabe Lewis|3|p 0 side dark tie #7f7f8f
  Robert California|u3|p 0 slick brown tie #2f3448
  Roy Anderson|b|p 0 short brown stubble #5a7a5a
  David Wallace|u|p 0 slick dark tie #3f4f7a
  Nellie Bertram|w3|p 0 long red lips #6a4a8a`)},
{id: 'chem', name: 'Breaking Bad', bg: ['#dfe8a8', '#cfe3c0', '#f1dfa0', '#d6d9c6'], ...L([
  ['w', 'Are they a woman?', 'Who they are'], ['f', 'Are they in the White or Schrader family?', 'Who they are'], ['x', 'Are they a Salamanca?', 'Who they are'], ['j', 'Are they a friend or girlfriend of Jesse?', 'Who they are'], ['c', 'Do they use a wheelchair or crutches for most of the show?', 'Who they are'], ['t', 'Do they love talking about Star Trek?', 'Who they are'],
  ['d', 'Do they work for the DEA?', 'What they do'], ['l', 'Are they a lawyer?', 'What they do'], ['b', 'Did they cook in the big lab under the laundry?', 'What they do'], ['g', 'Do they do jobs for Saul?', 'What they do'], ['n', 'Are they in Jack Welker\'s gang?', 'What they do'], ['s', 'Were they a trained chemist before the story starts?', 'What they do'],
  ['1', 'Are they in the very first episode?', 'The show'], ['5', 'Did we first meet them in season 4 or 5?', 'The show']], `
  Walter White|fbs1|p 0 none brown goatee glasses frown #6f7d4a
  Jesse Pinkman|b1|p 0 crop brown beanie stubble #d8b030
  Skyler White|wf1|p 0 long blond #7fa8c8
  Walter Jr.|fc1|p 0 messy brown #6a86b0
  Hank Schrader|fd1|p 0 none brown grin #d98a4a
  Marie Schrader|wf1|p 0 bob brown #8a55b0
  Saul Goodman|l|p 0 slick brown tie grin #d0a030
  Gus Fring||p 4 crop black glasses tie #e0c040
  Mike Ehrmantraut|g|p 0 none grey lines frown #4f4f58
  Tuco Salamanca|x|p 2 slick black goatee grin #a03a3a
  Hector Salamanca|xc|p 2 short white frown lines #b0a890
  Jane Margolis|wj|p 0 long black #3f3f4f
  Badger|jt|p 0 messy brown grin #5fa05f
  Skinny Pete|jt|p 0 crop brown beanie tash #6a5a7a
  Combo|j|p 1 short dark stubble cap #4a6ab0
  Todd Alquist|n5|p 0 side red #8f8f7a
  Lydia|w5|p 0 slick dark shades lips #3a3f5a
  Huell|g5|p 5 none black #b04a3a
  Steve Gomez|d1|p 2 short black tash #5a7a8a
  Gale Boetticher|bs|p 0 curly brown tash #9ab07a
  Krazy-8|1|p 2 short black #c8c8c0
  Ted Beneke||p 0 side brown tie #5f7f9f
  Jack Welker|n5|p 0 long brown stubble frown scar #4a3f3a
  Gretchen Schwartz|ws|p 0 wavy brown earring #c06a5a`)},
{id: 'thrones', name: 'Game of Thrones', bg: ['#8fa3b3', '#a8927a', '#7d8a78', '#9a7f86'], note: 'The show', ...L([
  ['w', 'Are they a woman or a girl?', 'Who they are'], ['s', 'Is their last name Stark?', 'Who they are'], ['l', 'Is their last name Lannister?', 'Who they are'], ['o', 'Did they grow up at Winterfell?', 'Who they are'], ['b', 'Do they come from north of the Wall?', 'Who they are'], ['v', 'Do they have a direwolf?', 'Who they are'], ['e', 'Do we first meet them across the Narrow Sea?', 'Who they are'], ['p', 'Do they lose a part of their body, before or during the show?', 'Who they are'],
  ['k', 'Were they called a king or a queen in the first five seasons?', 'What they do'], ['n', 'Did they join the Night\'s Watch?', 'What they do'], ['c', 'Do they sit on the king\'s council in season 1?', 'What they do'], ['g', 'Was guarding a king or a prince ever their job?', 'What they do'], ['m', 'Do we see their wedding?', 'What they do']], `
  Jon Snow|onv|p 0 curly black stubble armour #2f3038
  Daenerys Targaryen|wkme|p 0 long pale #7fa0c0
  Tyrion Lannister|lm|p 0 messy blond beard scar #7a2f35
  Cersei Lannister|wlk|p 0 long blond crown lips #9a2f3a
  Jaime Lannister|lgp|p 0 side blond armour #b8933f
  Arya Stark|wsov|p 0 messy dark #6a5a48
  Sansa Stark|wsovm|p 0 braids red #5a6f8a
  Bran Stark|sov|p 0 bowl brown #5a5048
  Ned Stark|soc|p 0 long dark beard lines #4f4a48
  Catelyn Stark|ws|p 0 wavy red #4a5f78
  Robb Stark|sovkm|p 0 curly brown stubble armour #55606a
  Joffrey|km|p 0 short blond crown frown #a8483a
  Brienne of Tarth|wg|p 0 crop blond armour #4a6a9a
  The Hound|g|p 1 long dark scar beard armour #45403c
  Samwell Tarly|n|p 0 messy dark stubble #2f2f33
  Theon Greyjoy|op|p 0 messy brown stubble #4f5a5a
  Melisandre|w|p 0 long red lips hood #a8262f
  Khal Drogo|me|p 3 long black beard chin frown paint ~3a5a8a #8a5a3a
  Varys|cp|p 0 none brown #8a6a9a
  Littlefinger|c|p 0 side dark goatee #4a5a48
  Ygritte|wb|p 0 messy red #a89a85
  Tormund|b|p 0 messy red beard #8a7a68
  Margaery Tyrell|wkm|p 0 wavy brown flower #5f9a8a
  The Night King|bk|p #a9cde0 none white horns frown #3a4a58`)},
{id: 'pocket', name: 'Pokémon', bg: ['#ffe07a', '#a8ddf5', '#ffb9a0', '#bfe8a8'], it: 1, note: 'Drawn as little monsters of our own', ...L([
  ['w', 'Is it a Water type?', 'Type'], ['f', 'Is it a Fire type?', 'Type'], ['e', 'Is it an Electric type?', 'Type'], ['y', 'Is it a Flying type?', 'Type'], ['p', 'Is it a Psychic type?', 'Type'], ['n', 'Is it a Normal type?', 'Type'], ['d', 'Is it a Dragon type?', 'Type'], ['2', 'Does it have two types?', 'Type'],
  ['l', 'Is it legendary or mythical?', 'About it'], ['v', 'Can it still evolve?', 'About it'], ['s', 'Is it one of the three you choose from in Red and Blue?', 'About it'], ['1', 'Is it one of the first 151?', 'About it'], ['h', 'Does it weigh more than 100 kilos (220 pounds)?', 'About it'], ['q', 'Does it look like a fish or a sea monster?', 'About it']], `
  Pikachu|ev1|c #ffd93b longears @bolt
  Charizard|fy21|c #f08a3c horns wings ~4aa0b0 @fire
  Bulbasaur|2vs1|c #6fc7a8 round spots ~3f9f7f @grass
  Squirtle|wvs1|c #7cc4ea belly ~f5e0a8 @water
  Eevee|nv1|c #c08a50 longears belly ~f5e6c4 @star
  Jigglypuff|n2v1|c #ffb0cf ears @star
  Snorlax|n1h|c #3f7f8f belly round ~f5e6c4 @star
  Gengar|21|c #7a5aa8 spines teeth ~7a5aa8 @ghost
  Mewtwo|pl1h|c #cfc3da round tail angry @mind
  Mew|pl1|c #ffc0d4 ears tail @mind
  Psyduck|wv1|c #ffdf5a beak @water
  Magikarp|wv1q|c #f0663a fins sad ~ffe07a @water
  Gyarados|wy21hq|c #3f7fd0 spines fins teeth angry ~f5e6c4 @water
  Dragonite|dy21h|c #f5b04a wings feelers belly ~5fb0a0 @dragon
  Lapras|w21hq|c #5a9fe0 horn fins ~e8e0c8 @water
  Articuno|y2l1|c #7fc0f0 wings beak ~5a9fe0 @ice
  Zapdos|ey2l1|c #ffd93b wings beak spines ~e0a820 @bolt
  Moltres|fy2l1|c #ffb83a wings beak ~f0602a @fire
  Lucario|2|c #4f7fd0 ears stripes ~2f3448 @fist
  Greninja|w2|c #3f6fb8 round tongue @water
  Garchomp|d2|c #4a5fa0 fins teeth horn ~d85a4a @dragon
  Gardevoir|p2|c #f3f5f0 feelers ~6fbf7a @mind
  Umbreon||c #3a3a48 longears stripes ~ffd93b @dark
  Charmander|fvs1|c #f59a50 tail belly ~ffe6a0 @fire`)},
{id: 'ninja', name: 'Naruto', bg: ['#ffc98a', '#c9dfa8', '#f0b0a0', '#b8d0e8'], ...L([
  ['w', 'Are they a woman or a girl?', 'Who they are'], ['c', 'Is their last name Uchiha or Hyuga?', 'Who they are'], ['e', 'Do they fight with special eyes?', 'Who they are'], ['b', 'Did they ever have a tailed beast inside them?', 'Who they are'], ['p', 'Do they always have a dog or insects with them?', 'Who they are'],
  ['7', 'Are they in Team 7 at the start?', 'Teams'], ['g', 'Are they in Team Guy?', 'Teams'], ['t', 'Are they in Team 8 or Team 10?', 'Teams'], ['l', 'Do they lead a team of young ninja at the start?', 'Teams'], ['s', 'Are they from the Sand Village?', 'Teams'], ['a', 'Did they ever wear an Akatsuki ring?', 'Teams'],
  ['3', 'Are they one of the three Sannin?', 'Rank'], ['k', 'Were they ever Hokage or Kazekage?', 'Rank']], `
  Naruto|7bk|p 1 spiky blond band grin #ef8432
  Sasuke|7ce|p 0 messy black band frown #4a5fa0
  Sakura|w7|p 0 bob pink band #d8456a
  Kakashi|7elk|p 0 spiky grey band mask #4f6a55
  Hinata|wtce|p 0 bob black blush #b8a8d0
  Neji|gce|p 0 long dark band #d9d3c0
  Shikamaru|t|p 1 pony black earring #6f8a5a
  Ino|wt|p 0 pony blond earring #7a55a8
  Choji|t|p 1 messy brown band blush #5a9a5a
  Rock Lee|g|p 1 bowl black grin #3f9a55
  Might Guy|gl|p 1 bowl black grin lines #2f7a45
  Tenten|wg|p 1 topbuns brown band #f0b0c0
  Kiba|tp|p 2 messy brown band grin paint ~c0392b #6a6a72
  Shino|tp|p 1 spiky dark shades band #8a9a7a
  Gaara|sbk|p 0 messy red frown #8a3a35
  Temari|ws|p 1 topbuns blond band #c8b8d8
  Kankuro|s|p 1 none brown hood paint #33303f
  Itachi|ace|p 0 long black band frown #8a2f35
  Jiraiya|3|p 1 long white grin lines #7a8a5a
  Tsunade|w3k|p 0 long blond lips #6fa07f
  Orochimaru|a3|p #f4f0e6 long black frown #b8a86a
  Pain|ae|p 0 spiky orange band frown #33303a
  Killer Bee|b|p 5 slick pale shades beard chin #8a8f9a
  Kisame|a|p #7fa3c0 spiky blue band teeth frown #33303a`)}
];
T.forEach(t => { if (!t.looks) t.q.push(['A', `Does ${t.it ? 'its' : 'their'} name start with a letter from A to M?`, 'The name'], ['W', 'Is the name on the card more than one word?', 'The name']); t.who = t.who.map(([n, f, s]) => ({n, f: t.looks ? f : f + (/^[A-M]/i.test(n) ? 'A' : '') + (/ /.test(n) ? 'W' : ''), s})); t.q = t.q.filter(([c]) => { const n = t.who.filter(w => w.f.includes(c)).length; return n && n < 24; }); });
return T;
})();
