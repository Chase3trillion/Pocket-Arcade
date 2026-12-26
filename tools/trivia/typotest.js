/* Checks js/typo.js inside movies.html: every line of MISSPELLED must be taken as its title, every line of WRONG must not be. */
window.typoMovies = function(){
  const T = (id, s, got) => { const q = MV_QUIZZES.find(x => x.id === id), r = MV.near(id, s, got); return r.i >= 0 && r.why !== 'have' ? q.items[r.i][1] : r.why; };
  const OK = `pixar|ratatooey|Ratatouille
pixar|ratatoullie|Ratatouille
pixar|ratatouile|Ratatouille
pixar|monsters inc|Monsters, Inc.
pixar|monster inc|Monsters, Inc.
pixar|incredables|The Incredibles
pixar|the incredibles 2|Incredibles 2
pixar|incredables 2|Incredibles 2
pixar|toystory 3|Toy Story 3
pixar|toy story three|Toy Story 3
pixar|the good dinasaur|The Good Dinosaur
pixar|a bugs life|A Bug's Life
pixar|finding neemo|Finding Nemo
pixar|walle|WALL-E
pixar|monsters univercity|Monsters University
pixar|light year|Lightyear
mcu|guardians of the galaxy vol 2|Guardians of the Galaxy Vol. 2
mcu|gaurdians of the galaxy 3|Guardians of the Galaxy Vol. 3
mcu|gaurdians of the galaxy|Guardians of the Galaxy
mcu|thor ragnorok|Thor: Ragnarok
mcu|ragnorak|Thor: Ragnarok
mcu|thor dark world|Thor: The Dark World
mcu|avengers endgame|Avengers: Endgame
mcu|avengers end game|Avengers: Endgame
mcu|avengers age of altron|Avengers: Age of Ultron
mcu|spider man no way home|Spider-Man: No Way Home
mcu|spiderman farfrom home|Spider-Man: Far From Home
mcu|captian america civil war|Captain America: Civil War
mcu|captain america winter solider|Captain America: The Winter Soldier
mcu|dr strange multiverse of maddness|Doctor Strange in the Multiverse of Madness
mcu|doctor strang|Doctor Strange
mcu|ant man and the wasp quantamania|Ant-Man and the Wasp: Quantumania
mcu|antman and wasp|Ant-Man and the Wasp
mcu|shang chi and the legend of the 10 rings|Shang-Chi and the Legend of the Ten Rings
mcu|deadpool and wolverine|Deadpool & Wolverine
mcu|deadpool and wolvereen|Deadpool & Wolverine
mcu|thunder bolts|Thunderbolts*
mcu|fantastic for|The Fantastic Four: First Steps
mcu|black panther wakanda for ever|Black Panther: Wakanda Forever
mcu|captain marval|Captain Marvel
mcu|etternals|Eternals
disney|pocahantas|Pocahontas
disney|alladin|Aladdin
disney|aladin|Aladdin
disney|emporers new groove|The Emperor's New Groove
disney|lilo and stich|Lilo & Stitch
disney|lilo stitch|Lilo & Stitch
disney|princess and the frog|The Princess and the Frog
disney|reck it ralph|Wreck-It Ralph
disney|big hero six|Big Hero 6
disney|hunchback of notredame|The Hunchback of Notre Dame
disney|beuty and the beast|Beauty and the Beast
disney|frozen two|Frozen II
disney|hercuiles|Hercules
disney|incanto|Encanto
bestpic|slumdog millionare|Slumdog Millionaire
bestpic|the kings speach|The King's Speech
bestpic|openheimer|Oppenheimer
bestpic|12 years slave|12 Years a Slave
bestpic|no country for old man|No Country for Old Men
bestpic|every thing everywhere all at once|Everything Everywhere All at Once
bestpic|gladiater|Gladiator
bestpic|parisite|Parasite
bestpic|return of the king|The Lord of the Rings: The Return of the King
bond|dr no|Dr. No
bond|octopusy|Octopussy
bond|gold finger|Goldfinger
bond|liscence to kill|Licence to Kill
bond|on her majestys secret servise|On Her Majesty's Secret Service
bond|quantum of solice|Quantum of Solace
bond|casino royal|Casino Royale
bond|the man with golden gun|The Man with the Golden Gun
starwars|the fantom menace|The Phantom Menace
starwars|empire strikes back|The Empire Strikes Back
starwars|star wars a new hope|A New Hope
starwars|star wars episode 4 a new hope|A New Hope
starwars|revenge of the sif|Revenge of the Sith
starwars|rise of sky walker|The Rise of Skywalker
starwars|rouge one|Rogue One: A Star Wars Story
starwars|rogue 1|Rogue One: A Star Wars Story
wizard|harry potter and the prisoner of askaban|Harry Potter and the Prisoner of Azkaban
wizard|prisoner of azcaban|Harry Potter and the Prisoner of Azkaban
wizard|harry poter chamber of secrets|Harry Potter and the Chamber of Secrets
wizard|order of the pheonix|Harry Potter and the Order of the Phoenix
wizard|halfblood prince|Harry Potter and the Half-Blood Prince
wizard|deathly hollows part 2|Harry Potter and the Deathly Hallows – Part 2
wizard|harry potter and the deathly hallows pt 1|Harry Potter and the Deathly Hallows – Part 1
wizard|crimes of grindlewald|Fantastic Beasts: The Crimes of Grindelwald
wizard|secrets of dumbldore|Fantastic Beasts: The Secrets of Dumbledore
fast|2 fast 2 furius|2 Fast 2 Furious
fast|two fast two furious|2 Fast 2 Furious
fast|tokio drift|The Fast and the Furious: Tokyo Drift
fast|hobs and shaw|Hobbs & Shaw
fast|fate of the furius|The Fate of the Furious
nolan|intersteller|Interstellar
nolan|dunkerk|Dunkirk
nolan|insomia|Insomnia
nolan|dark night rises|The Dark Knight Rises
nolan|the dark night|The Dark Knight
jurassic|jurasic park|Jurassic Park
jurassic|jurrasic world fallen kingdom|Jurassic World: Fallen Kingdom
jurassic|jurasic park 3|Jurassic Park III
jurassic|the lost world|The Lost World: Jurassic Park
middle|fellowship of the rings|The Lord of the Rings: The Fellowship of the Ring
middle|lord of the rings 2 towers|The Lord of the Rings: The Two Towers
middle|desolation of smog|The Hobbit: The Desolation of Smaug
middle|an unexpected jorney|The Hobbit: An Unexpected Journey
spidey|into the spiderverse|Spider-Man: Into the Spider-Verse
spidey|across the spider verse|Spider-Man: Across the Spider-Verse
spidey|amazing spiderman two|The Amazing Spider-Man 2
spidey|spiderman home coming|Spider-Man: Homecoming`.split('\n').map(l => l.split('|'));
  const NO = `pixar|toy story 5
pixar|cars 4
pixar|shrek
pixar|moana
pixar|frozen
mcu|batman
mcu|superman
mcu|avengers 7
mcu|iron man 4
mcu|captain planet
disney|shrek
disney|moana 3
disney|coco
nolan|batman
nolan|gravity
starwars|star trek
jurassic|jurassic park 4
bond|skyscraper
spidey|spiderman 4
wizard|harry potter 9`.split('\n').map(l => l.split('|'));
  const bad = [];
  OK.forEach(([q, s, want]) => { const g = T(q, s); if (g !== want) bad.push(`${q}: "${s}" -> ${g} (want ${want})`); });
  NO.forEach(([q, s]) => { const g = T(q, s); if (g !== 'no') bad.push(`${q}: "${s}" -> ${g} (want nothing)`); });
  // every accepted name still gives its own film, and one-letter slips never give a different film
  let own = 0, slips = 0, took = 0; const wrong = [];
  MV_QUIZZES.forEach(q => q.items.forEach((it, i) => it.slice(1).forEach(nm => { own++; const g = T(q.id, nm); if (g !== it[1]) wrong.push(`${q.id}: ${nm} -> ${g}`);
    if (nm === it[1]) for (let p = 1; p < nm.length; p++){ if (!/[a-z]/i.test(nm[p])) continue; for (const s of [nm.slice(0, p) + nm.slice(p + 1), nm.slice(0, p) + 'e' + nm.slice(p + 1), nm.slice(0, p) + nm[p] + nm.slice(p)]){ slips++; const r = T(q.id, s); if (r === it[1]) took++; else if (r !== 'no' && r !== 'close') wrong.push(`${q.id}: ${s} -> ${r}`); } } })));
  return {listed: OK.length + NO.length, bad, own, slips, took, wrong: wrong.slice(0, 30), nWrong: wrong.length};
};
/* The same idea in any page with TQ quizzes: slips in every answer of every typed list. */
window.typoLists = function(){
  const out = {}; Object.values(TQ.Q).filter(q => q.kind === 'list').forEach(q => {
    const avoid = [], T = TYPO.make(q.items.map(x => x.s), {avoid}), wrong = []; let n = 0, took = 0, close = 0;
    q.items.forEach((x, i) => { const nm = x.t; const same = j => j === i || q.items[j].k.some(k => x.k.includes(k)); if (!same(T.find(nm).i)) wrong.push(nm + ' ITSELF');
      for (let p = 1; p < nm.length; p++){ if (!/[a-z]/i.test(nm[p])) continue; for (const s of [nm.slice(0, p) + nm.slice(p + 1), nm.slice(0, p) + 'e' + nm.slice(p + 1), nm.slice(0, p) + nm[p] + nm.slice(p)]){ n++; const r = T.find(s); if (r.i >= 0 && same(r.i)) took++; else if (r.i >= 0) wrong.push(s + ' -> ' + q.items[r.i].t + ' (' + r.why + ')'); else if (r.why === 'close') close++; } } });
    out[q.id] = {n, took, close, nWrong: wrong.length, wrong: wrong.slice(0, 12)}; });
  return out;
};
