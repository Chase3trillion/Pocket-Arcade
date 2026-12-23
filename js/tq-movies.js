/* Movie Quizzes. Oscar quizzes are built from js/trivia-oscars.js (every nominee, by film year); see js/quiz.js for the line formats. */
(() => {
const DEC = [1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020], AW = {picture: ['Best Picture', 'Which film won Best Picture?'], actor: ['Best Actor', 'Who won Best Actor?'], actress: ['Best Actress', 'Who won Best Actress?'], director: ['Best Director', 'Who won Best Director?'], cine: ['Best Cinematography', 'Which film won Best Cinematography?']};
/* "1994|*Forrest Gump|..." -> {y, kind, L: [{t, s, ok}]} */
const parse = l => { const p = l.split('|'), m = p[0].match(/^(\d+)([bc]?)$/); return {y: +m[1], k: m[2], L: p.slice(1).map(x => { const ok = x[0] === '*', [t, s] = x.replace(/^\*/, '').split('~'); return {t: t.replace(/ \((Dramatic|Comedy) Picture\)/, ''), s, ok}; })}; };
const O = {}; for (const a in OSCARS){ const by = {}; for (const l of OSCARS[a]){ const e = parse(l); (by[e.y] = by[e.y] || []).push(e); } O[a] = Object.keys(by).map(y => { let v = by[y]; const big = v.filter(e => e.L.length >= 3); if (big.length) v = big; else if (v.length > 1) v = [{y: +y, k: '', L: v.flatMap(e => e.L)}]; return {y: +y, v}; }); }
const qOf = (a, e, T) => ({q: String(e.y), ask: AW[a][1] + (e.k ? e.k === 'b' ? ' (black-and-white films)' : ' (colour films)' : ''), a: e.L.filter(o => o.ok).map(o => o.t).join(' / '), opts: T.shuffle(e.L).map(o => ({...o, ok: o.ok ? 1 : 0})), note: e.L.filter(o => o.ok).length > 1 ? 'Two winners that year, either one counts.' : ''});
const yrs = (a, d) => O[a].filter(e => d === 1930 ? e.y >= 1929 && e.y < 1940 : e.y >= d && e.y < d + 10).sort((x, y) => x.y - y.y);
const osc = [], G = {rows: [], cols: DEC.map(d => String(d).slice(d < 2000 ? 2 : 0) + 's'), ids: []};
for (const a in AW){ G.rows.push(AW[a][0]); const row = []; for (const d of DEC){ const Y = yrs(a, d), id = `oscars-${a}-${d}s`; row.push(id); osc.push({id, name: `${AW[a][0]}: ${d}s`, desc: `One question for every year from ${Y[0].y} to ${Y[Y.length - 1].y}. The choices are everyone nominated that year. Years are when the films came out; the ceremony is early the next year.`, kn: 'Oscars', count: Y.length, secs: 30, nomix: d < 1960, make: (r, T) => yrs(a, d).map(e => qOf(a, e.v[T.pick(e.v.length)], T))}); } G.ids.push(row); }
osc.grid = G;
TQ.add('The Oscars, decade by decade', 'Every nominee, every year. Pick an award and a decade: one question per year, and you choose the winner from the real list of nominees.', osc);

const all = (a, name, g) => ({id: `oscars-${a}-all`, name, g, kn: 'Multiple choice', count: 15, secs: 30, nomix: 1, desc: 'Fifteen years picked at random from the whole history of the award. Different every time.', make: (r, T) => T.shuffle(O[a]).slice(0, 15).map(e => qOf(a, e.v[T.pick(e.v.length)], T))});
const bp = O.picture.map(e => ({t: e.v[0].L.find(o => o.ok).t, v: e.y, l: String(e.y)}));
TQ.add('More Oscars', '', [
all('picture', 'Best Picture: Any Year', '🏆'), all('actor', 'Best Actor: Any Year', '🕴️'), all('actress', 'Best Actress: Any Year', '💃'),
{id: 'bp-order', name: 'Best Picture Winners in Order', g: '1→', kind: 'order', from: 'oldest', to: 'newest', gap: 3, n: 10, items: bp.filter(x => x.v >= 1960), desc: 'Ten Best Picture winners since 1960. Click them oldest to newest.'},
{id: 'bp-or-not', name: 'Best Picture, or Snubbed?', g: '✓✗', kind: 'sort', ask: 'Did it win Best Picture?', bins: ['Won it', 'Didn\u2019t win'], n: 24, data: `Citizen Kane|1|!How Green Was My Valley won that year.
Star Wars|1|!Annie Hall won.
The Shawshank Redemption|1|!Forrest Gump won.
Pulp Fiction|1|!Forrest Gump won.
Goodfellas|1|!Dances with Wolves won.
E.T. the Extra-Terrestrial|1|!Gandhi won.
Jaws|1|!One Flew Over the Cuckoo's Nest won.
Raging Bull|1|!Ordinary People won.
Saving Private Ryan|1|!Shakespeare in Love won.
Brokeback Mountain|1|!Crash won.
La La Land|1|!Moonlight won, after the wrong envelope was read out.
Avatar|1|!The Hurt Locker won.
Fargo|1|!The English Patient won.
Taxi Driver|1|!Rocky won.
Apocalypse Now|1|!Kramer vs. Kramer won.
The Social Network|1|!The King's Speech won.
Dr. Strangelove|1|!My Fair Lady won.
The Graduate|1|!In the Heat of the Night won.
Titanic|0
Gladiator|0
Rocky|0
Braveheart|0
Schindler's List|0
The Silence of the Lambs|0
Unforgiven|0
Rain Man|0
Platoon|0
Chicago|0
No Country for Old Men|0
Parasite|0
Oppenheimer|0
The Godfather|0
The Sting|0
Casablanca|0
Ben-Hur|0
West Side Story|0
Crash|0
Argo|0`},
{id: 'oscar-lore', name: 'Oscar Records and Oddities', g: '🎙️', data: `How many Oscars did Titanic win?|11|9|10|14
Which film swept the "Big Five" awards in 1991?|The Silence of the Lambs|Thelma & Louise|Dances with Wolves|JFK
Which actress has won the most acting Oscars, with four?|Katharine Hepburn|Meryl Streep|Ingrid Bergman|Bette Davis
Which was the first film not in English to win Best Picture?|Parasite|Roma|Life Is Beautiful|Crouching Tiger, Hidden Dragon
Who is the only person to win Best Actor three times?|Daniel Day-Lewis|Jack Nicholson|Marlon Brando|Tom Hanks
Which was the first animated film nominated for Best Picture?|Beauty and the Beast|The Lion King|Snow White and the Seven Dwarfs|Up
Who was the first woman to win Best Director?|Kathryn Bigelow|Sofia Coppola|Jane Campion|Greta Gerwig
Which film was read out as Best Picture by mistake in 2017?|La La Land|Moonlight|Arrival|Hidden Figures
Who won Best Supporting Actor after his death for The Dark Knight?|Heath Ledger|Peter Finch|James Dean|River Phoenix
Who won back-to-back Best Actor awards for Philadelphia and Forrest Gump?|Tom Hanks|Denzel Washington|Anthony Hopkins|Al Pacino
Which film won the first Best Picture award?|Wings|Sunrise|The Jazz Singer|Metropolis
Which film won all 11 Oscars it was nominated for?|The Lord of the Rings: The Return of the King|Titanic|Ben-Hur|West Side Story
Which composer has more than 50 Oscar nominations?|John Williams|Hans Zimmer|Ennio Morricone|Max Steiner
Which was the first sequel to win Best Picture?|The Godfather Part II|The Return of the King|The Silence of the Lambs|Terms of Endearment
Who won Best Actress for Monster in 2003?|Charlize Theron|Nicole Kidman|Naomi Watts|Diane Keaton
Which film won the first Best Animated Feature award?|Shrek|Monsters, Inc.|Jimmy Neutron: Boy Genius|Toy Story 2`}
]);

const scenes = `psycho|Psycho
vertigo|Vertigo
sd-northwest2|North by Northwest
northwest|North by Northwest
birds|The Birds
birds2|The Birds
rear|Rear Window
rear2|Rear Window
casablanca|Casablanca
casablanca2|Casablanca
sd-gwtw|Gone with the Wind
sd-gwtw2|Gone with the Wind
2001|2001: A Space Odyssey
2001b|2001: A Space Odyssey
sd-benhur|Ben-Hur
benhur2|Ben-Hur
tiffany|Breakfast at Tiffany's
tiffany2|Breakfast at Tiffany's
bride|Bride of Frankenstein
dracula|Dracula
forbidden|Forbidden Planet
sd-giant|Giant
highnoon|High Noon
snatchers|Invasion of the Body Snatchers
wonderful|It's a Wonderful Life
lawrence|Lawrence of Arabia
rebel|Rebel Without a Cause
rebel2|Rebel Without a Cause
roman|Roman Holiday
singin|Singin' in the Rain
singin2|Singin' in the Rain
hot|Some Like It Hot
klaatu|The Day the Earth Stood Still
falcon|The Maltese Falcon
ten|The Ten Commandments
ten2|The Ten Commandments
oz|The Wizard of Oz
mock|To Kill a Mockingbird
mock2|To Kill a Mockingbird
blondes|Gentlemen Prefer Blondes
itch|The Seven Year Itch
queen|The African Queen
dialm|Dial M for Murder
searchers|The Searchers
cleo|Cleopatra
double|Double Indemnity
eve|All About Eve
apartment|The Apartment
worlds|The War of the Worlds
worlds2|The War of the Worlds
kwai|The Bridge on the River Kwai
angry|12 Angry Men
snow|Snow White and the Seven Dwarfs
snow2|Snow White and the Seven Dwarfs
bambi|Bambi
dictator|The Great Dictator
sd-metropolis|Metropolis
stranger|Strangers on a Train
inferno|The Towering Inferno`.split('\n').map(l => l.split('|')).map(([i, a]) => ({q: '@' + (/^sd-/.test(i) ? i : 'sc-' + i), a}));
const hard = /klaatu|double|dialm|searchers|apartment|stranger|snatchers|giant|forbidden|highnoon|queen|worlds|falcon|hot|roman|angry|mock|eve|cleo|ten|inferno|rebel|metropolis/;
const post = `jaws|Jaws;kong|King Kong;oz|The Wizard of Oz;creature|Creature from the Black Lagoon;mummy|The Mummy;dracula|Dracula;frank|Frankenstein;kane|Citizen Kane;klaatu|The Day the Earth Stood Still;forbidden|Forbidden Planet;godzilla|Godzilla;hot|Some Like It Hot;wss|West Side Story;tiffany|Breakfast at Tiffany's;sunset|Sunset Boulevard;birds|The Birds;singin|Singin' in the Rain;wonderful|It's a Wonderful Life;rear|Rear Window;times|Modern Times;snow|Snow White and the Seven Dwarfs;worlds|The War of the Worlds;sting|The Sting;cleo|Cleopatra;roman|Roman Holiday;shrink|The Incredible Shrinking Man;rebel|Rebel Without a Cause;seven|The Magnificent Seven`.split(';').map(x => x.split('|')).map(([i, a]) => ({q: '@pt-' + i, a}));
const mini = TQ_POSTERS.map(x => ({a: x.a, html: `<div class="tq-svg">${x.svg}</div>`}));
TQ.add('Guess the movie from a picture', 'Real frames from the original trailers, real posters with the title painted off, and our own one-object posters for newer films.', [
{id: 'scenes', name: 'Movies by Scene', pic: 'sc-singin', kind: 'pairs', pairs: scenes.filter(x => !hard.test(x.q)), n: 20, desc: 'One frame each. Which classic is it from?'},
{id: 'scenes-2', name: 'Movies by Scene II: Film Buff', pic: 'sc-kwai', kind: 'pairs', pairs: scenes.filter(x => hard.test(x.q)), n: 20, desc: 'The harder half of the reel. For people who own films on more than one format.'},
{id: 'posters', name: 'Posters Without the Title', pic: 'pt-jaws', kind: 'pairs', pairs: post, n: 14, desc: 'Original posters with the title painted off. Name the film.'},
{id: 'mini-posters', name: 'Minimalist Posters', thumb: TQ_POSTERS[8].svg, kind: 'pairs', pairs: mini.map(m => ({q: '', a: m.a, html: m.html})), n: 14, make: (r, T) => T.shuffle(mini).map(m => ({q: '', ask: 'Which movie?', html: m.html, a: m.a, w: T.shuffle(mini.filter(o => o !== m)).slice(0, 5).map(o => o.a)})).slice(0, 14), desc: 'One object. No words. Which movie is it?'},
{id: 'emoji-movies', name: 'Emoji Movies', g: '🦁👑', kind: 'pairs', k: 6, n: 15, data: `🦁👑|The Lion King
🚢🧊💔|Titanic
👻🔫🚫|Ghostbusters
🕷️👦🏙️|Spider-Man
🐀👨‍🍳🍲|Ratatouille
🧸🤠🚀|Toy Story
🏠😱🎄👦|Home Alone
🦈🏖️🩸|Jaws
👽📞🏠🚲|E.T. the Extra-Terrestrial
🐼🥋|Kung Fu Panda
❄️👸⛄|Frozen
🎈🏠👴|Up
🐠🔍🌊|Finding Nemo
💍🌋🧙|The Lord of the Rings
🦖🏝️🧬|Jurassic Park
🤡🎈🌧️|It
🏴‍☠️⚓🌊|Pirates of the Caribbean
🧪🐵🌍|Planet of the Apes
🥊🇺🇸🏃|Rocky
👠👿📖|The Devil Wears Prada
🍫🏭🎩|Charlie and the Chocolate Factory
🌪️👠🦁🤖|The Wizard of Oz
⏰🚗⚡|Back to the Future
🐝🎬|Bee Movie
🦇👨🌃|Batman
👦⚡🪄🦉|Harry Potter
🤖❤️🌱|WALL-E
🐧💃|Happy Feet
💣🧑‍🔬⚛️|Oppenheimer
👱‍♀️🎀🏖️🚗|Barbie
🐷🕸️🕷️|Charlotte's Web
🧜‍♀️🌊🦀|The Little Mermaid
🔪🚿🏨|Psycho
👨‍🚀🥔🔴|The Martian`}
]);

const quotes = [`"Here's looking at you, kid."|Rick Blaine|!Casablanca
"I'll be back."|The Terminator|!The Terminator
"Why so serious?"|The Joker|!The Dark Knight
"You can't handle the truth!"|Colonel Jessup|!A Few Good Men
"There's no place like home."|Dorothy Gale|!The Wizard of Oz
"I'm the king of the world!"|Jack Dawson|!Titanic
"To infinity and beyond!"|Buzz Lightyear|!Toy Story
"I see dead people."|Cole Sear|!The Sixth Sense
"Here's Johnny!"|Jack Torrance|!The Shining
"My precious."|Gollum|!The Lord of the Rings
"Just keep swimming."|Dory|!Finding Nemo
"Yo, Adrian!"|Rocky Balboa|!Rocky
"Say hello to my little friend!"|Tony Montana|!Scarface
"I'm gonna make him an offer he can't refuse."|Vito Corleone|!The Godfather
"Houston, we have a problem."|Jim Lovell|!Apollo 13`,
`"You talkin' to me?"|Travis Bickle|!Taxi Driver
"I find your lack of faith disturbing."|Darth Vader|!Star Wars
"Do, or do not. There is no try."|Yoda|!The Empire Strikes Back
"Life was like a box of chocolates."|Forrest Gump|!Forrest Gump
"And don't call me Shirley."|Dr. Rumack|!Airplane!
"Inconceivable!"|Vizzini|!The Princess Bride
"You're gonna need a bigger boat."|Chief Brody|!Jaws
"I love the smell of napalm in the morning."|Colonel Kilgore|!Apocalypse Now
"Where we're going, we don't need roads."|Doc Brown|!Back to the Future
"You shall not pass!"|Gandalf|!The Fellowship of the Ring
"As if!"|Cher Horowitz|!Clueless
"Nobody puts Baby in a corner."|Johnny Castle|!Dirty Dancing
"Snakes. Why'd it have to be snakes?"|Indiana Jones|!Raiders of the Lost Ark
"I know kung fu."|Neo|!The Matrix
"Wax on, wax off."|Mr. Miyagi|!The Karate Kid`,
`"They'll never take our freedom!"|William Wallace|!Braveheart
"Are you not entertained?"|Maximus|!Gladiator
"That'll do, pig."|Farmer Hoggett|!Babe
"I wish I knew how to quit you."|Jack Twist|!Brokeback Mountain
"So you're telling me there's a chance."|Lloyd Christmas|!Dumb and Dumber
"That rug really tied the room together."|The Dude|!The Big Lebowski
"Come out to the coast, we'll get together, have a few laughs."|John McClane|!Die Hard
"Frankly, my dear, I don't give a damn."|Rhett Butler|!Gone with the Wind
"Stella!"|Stanley Kowalski|!A Streetcar Named Desire
"I'm ready for my close-up."|Norma Desmond|!Sunset Boulevard
"Get busy living, or get busy dying."|Andy Dufresne|!The Shawshank Redemption
"I drink your milkshake!"|Daniel Plainview|!There Will Be Blood
"On Wednesdays we wear pink."|Karen Smith|!Mean Girls
"It's not personal, Sonny. It's strictly business."|Michael Corleone|!The Godfather
"Wilson! I'm sorry!"|Chuck Noland|!Cast Away`];
TQ.add('Quotes, taglines and plots', '', [
...quotes.map((data, i) => ({id: 'quotes' + (i ? '-' + (i + 1) : ''), name: 'Movie Characters by Quote' + ['', ' II', ' III'][i], g: '\u201c' + ['I', 'II', 'III'][i] + '\u201d', kind: 'pairs', board: 1, ask: 'Who said it?', data, desc: 'All fifteen characters are on the board. Match each famous line to the one who said it.'})),
{id: 'badly', name: 'Movies Explained Badly', g: '🤷', kind: 'pairs', k: 6, n: 15, ask: 'Which movie is this?', data: `Rich man goes to enormous trouble to dress as a flying animal.|Batman Begins
Dad crosses an ocean because his kid touched a boat.|Finding Nemo
Family forgets one thing on the way to the airport.|Home Alone
Nine walkers spend three films returning some jewellery.|The Lord of the Rings
Old man uses party supplies to avoid moving into a retirement home.|Up
Billionaire's petting zoo has a very bad opening weekend.|Jurassic Park
Teenager nearly erases himself by being too attractive to his mum.|Back to the Future
Woman falls for a man on a cruise, then won't budge over on a door.|Titanic
Employee gets a new computer and it's hard to turn off.|2001: A Space Odyssey
Man goes to work, comes home, and learns everyone he knows is an actor.|The Truman Show
A rat gets a job, and the critics love it.|Ratatouille
Boss's shoes are more important than your birthday.|The Devil Wears Prada
Weatherman has the same bad day several thousand times.|Groundhog Day
Office worker loses soap, gains a hobby, makes an imaginary friend.|Fight Club
Boy stranded at sea with a very large cat.|Life of Pi
Man talks to a ball. The ball is the best character.|Cast Away
Caretaker takes a quiet winter job to finish his book. He doesn't.|The Shining
Child psychologist is slow to notice something about himself.|The Sixth Sense
A nanny arrives by umbrella and refuses to explain anything.|Mary Poppins
Local shark spoils the long weekend.|Jaws
Man in a box keeps a diary to remember what he did five minutes ago.|Memento
A fish out of water trades her voice for legs to meet a man she saw once.|The Little Mermaid
Twelve strangers want to go home. One of them won't let them.|12 Angry Men
A pig gets very good at someone else's job.|Babe
People fall asleep inside a dream inside a dream inside a dream.|Inception
Botanist grows potatoes in the worst possible place.|The Martian
Boxer loses the big fight. Everybody cheers.|Rocky
Toys have a full breakdown whenever the kid leaves the room.|Toy Story
Hacker takes a red pill from a man in sunglasses and gives up steak.|The Matrix
Writer's biggest fan really wants a different ending.|Misery
Ogre just wants everyone out of his swamp.|Shrek
A beauty queen's family pushes a yellow van across America.|Little Miss Sunshine`},
{id: 'taglines', name: 'Movies by Tagline', g: '“…”', kind: 'pairs', k: 6, n: 15, ask: 'Whose poster said this?', data: `In space no one can hear you scream.|Alien
Just when you thought it was safe to go back in the water...|Jaws 2
They're here.|Poltergeist
Be afraid. Be very afraid.|The Fly
An adventure 65 million years in the making.|Jurassic Park
The mission is a man.|Saving Private Ryan
You'll believe a man can fly.|Superman
Love is a force of nature.|Brokeback Mountain
Family isn't a word. It's a sentence.|The Royal Tenenbaums
The night he came home.|Halloween
A long time ago in a galaxy far, far away...|Star Wars
Nice planet. We'll take it!|Mars Attacks!
His whole life was a million-to-one shot.|Rocky
The first casualty of war is innocence.|Platoon
Mischief. Mayhem. Soap.|Fight Club
Whoever wins... we lose.|Alien vs. Predator
There are 3.7 trillion fish in the ocean. They're looking for one.|Finding Nemo
Eight legs, two fangs and an attitude.|Arachnophobia
Escape or die frying.|Chicken Run
He is afraid. He is alone. He is three million light years from home.|E.T. the Extra-Terrestrial
Man has made his match... now it's his problem.|Blade Runner
Houston, we have a problem.|Apollo 13
Collide with destiny.|Titanic
Your mind is the scene of the crime.|Inception
Everyone's blessed with one special thing.|Boogie Nights
Fear can hold you prisoner. Hope can set you free.|The Shawshank Redemption
The coast is toast.|Volcano
You don't get to 500 million friends without making a few enemies.|The Social Network`}
]);

const by = (id, name, g, ask, k, n, data, x) => ({id, name, g, kind: 'pairs', ask, k, n, data, ...x});
TQ.add('Characters, actors and directors', '', [
by('three-films', 'Three Films, One Actor', '🎞️3', 'Who was in all three?', 6, 15, `Big, Cast Away, Philadelphia|Tom Hanks
Pretty Woman, Erin Brockovich, Notting Hill|Julia Roberts
Heat, Taxi Driver, Meet the Parents|Robert De Niro
Scarface, Serpico, Scent of a Woman|Al Pacino
Titanic, The Revenant, Inception|Leonardo DiCaprio
Sophie's Choice, Mamma Mia!, The Iron Lady|Meryl Streep
Training Day, Malcolm X, Flight|Denzel Washington
Top Gun, Jerry Maguire, Rain Man|Tom Cruise
Fargo, Nomadland, Moonrise Kingdom|Frances McDormand
Black Swan, V for Vendetta, Thor|Natalie Portman
Speed, The Matrix, John Wick|Keanu Reeves
Speed, Gravity, The Blind Side|Sandra Bullock
The Mask, The Truman Show, Liar Liar|Jim Carrey
Se7en, Fight Club, Moneyball|Brad Pitt
American Psycho, The Fighter, The Dark Knight|Christian Bale
Alien, Ghostbusters, Avatar|Sigourney Weaver
Star Wars, Blade Runner, The Fugitive|Harrison Ford
Pulp Fiction, Kill Bill, Gattaca|Uma Thurman
Pulp Fiction, Unbreakable, Snakes on a Plane|Samuel L. Jackson
La La Land, Easy A, Poor Things|Emma Stone
La La Land, Drive, The Notebook|Ryan Gosling
Chinatown, The Shining, Batman|Jack Nicholson
Rocky, First Blood, Cliffhanger|Sylvester Stallone
Good Will Hunting, The Martian, The Bourne Identity|Matt Damon
Lost in Translation, Marriage Story, Lucy|Scarlett Johansson
Lost in Translation, Groundhog Day, Caddyshack|Bill Murray
Titanic, The Reader, Revolutionary Road|Kate Winslet
Elizabeth, Carol, Tár|Cate Blanchett
Dead Poets Society, Jumanji, Mrs. Doubtfire|Robin Williams
Walk the Line, Legally Blonde, Wild|Reese Witherspoon`),
by('directors', 'Who Directed It?', '🎬', 'Who directed it?', 4, 15, `Jaws|Steven Spielberg
Psycho|Alfred Hitchcock
The Shining|Stanley Kubrick
Pulp Fiction|Quentin Tarantino
Goodfellas|Martin Scorsese
The Dark Knight|Christopher Nolan
Titanic|James Cameron
Alien|Ridley Scott
The Godfather|Francis Ford Coppola
Fargo|Joel and Ethan Coen
Fight Club|David Fincher
The Grand Budapest Hotel|Wes Anderson
Edward Scissorhands|Tim Burton
Lady Bird|Greta Gerwig
Get Out|Jordan Peele
The Lord of the Rings|Peter Jackson
Pan's Labyrinth|Guillermo del Toro
Parasite|Bong Joon Ho
Do the Right Thing|Spike Lee
Mulholland Drive|David Lynch
Star Wars (1977)|George Lucas
Annie Hall|Woody Allen
Seven Samurai|Akira Kurosawa
Citizen Kane|Orson Welles
Dune (2021)|Denis Villeneuve
There Will Be Blood|Paul Thomas Anderson
The Hurt Locker|Kathryn Bigelow
Lost in Translation|Sofia Coppola
Spirited Away|Hayao Miyazaki
La La Land|Damien Chazelle
Unforgiven|Clint Eastwood
The Sixth Sense|M. Night Shyamalan
Gravity|Alfonso Cuarón
Halloween (1978)|John Carpenter
Some Like It Hot|Billy Wilder`),
by('who-played', 'Who Played Them?', '🎭', 'Who played this character?', 4, 15, `Hannibal Lecter in The Silence of the Lambs|Anthony Hopkins
Clarice Starling in The Silence of the Lambs|Jodie Foster
Ellen Ripley in Alien|Sigourney Weaver
Neo in The Matrix|Keanu Reeves
Captain Jack Sparrow|Johnny Depp
Willy Wonka in 1971|Gene Wilder
Iron Man|Robert Downey Jr.
The Bride in Kill Bill|Uma Thurman
Maximus in Gladiator|Russell Crowe
Wolverine in X-Men|Hugh Jackman
Katniss Everdeen|Jennifer Lawrence
The Joker in The Dark Knight|Heath Ledger
Holly Golightly|Audrey Hepburn
Mary Poppins in 1964|Julie Andrews
John McClane|Bruce Willis
Sarah Connor in The Terminator|Linda Hamilton
Hermione Granger|Emma Watson
Rhett Butler|Clark Gable
Norman Bates in Psycho|Anthony Perkins
Ferris Bueller|Matthew Broderick
Marty McFly|Michael J. Fox
Regina George in Mean Girls|Rachel McAdams
Black Panther|Chadwick Boseman
Princess Leia|Carrie Fisher
Atticus Finch|Gregory Peck
Morpheus in The Matrix|Laurence Fishburne
Miranda Priestly|Meryl Streep
Gollum|Andy Serkis
Annie Wilkes in Misery|Kathy Bates
Cruella de Vil in 1996|Glenn Close
Dr. Frank-N-Furter|Tim Curry
Anton Chigurh|Javier Bardem`),
by('disney-villains', 'Disney Villains', '😈', 'Which film are they in?', 6, 14, `Scar|The Lion King
Ursula|The Little Mermaid
Maleficent|Sleeping Beauty
Jafar|Aladdin
Gaston|Beauty and the Beast
Cruella de Vil|One Hundred and One Dalmatians
Captain Hook|Peter Pan
Hades|Hercules
Shere Khan|The Jungle Book
Lady Tremaine|Cinderella
The Queen of Hearts|Alice in Wonderland
Dr. Facilier|The Princess and the Frog
Mother Gothel|Tangled
Prince Hans|Frozen
Governor Ratcliffe|Pocahontas
Professor Ratigan|The Great Mouse Detective
Yzma|The Emperor's New Groove
Prince John|Robin Hood
Judge Frollo|The Hunchback of Notre Dame
Shan Yu|Mulan
Clayton|Tarzan
Stromboli|Pinocchio`, {board: 0}),
by('sidekicks', 'Animated Sidekicks', '🐒', 'Which film are they in?', 6, 14, `Mushu the dragon|Mulan
Timon and Pumbaa|The Lion King
Sebastian the crab|The Little Mermaid
Olaf the snowman|Frozen
Abu the monkey|Aladdin
Jiminy Cricket|Pinocchio
Thumper the rabbit|Bambi
Timothy Q. Mouse|Dumbo
Tinker Bell|Peter Pan
Gus and Jaq|Cinderella
Pascal the chameleon|Tangled
Hei Hei the rooster|Moana
Baloo the bear|The Jungle Book
Lumiere the candlestick|Beauty and the Beast
Donkey|Shrek
Dug the dog|Up
Toothless the dragon|How to Train Your Dragon
Mike Wazowski|Monsters, Inc.
Scrat the squirrel|Ice Age
Kevin, Stuart and Bob|Minions
Baymax|Big Hero 6
Meeko the raccoon|Pocahontas`),
by('places', 'Made-up Places', '🗺️', 'Which movie takes you there?', 6, 14, `Mos Eisley|Star Wars
The Overlook Hotel|The Shining
Rivendell|The Lord of the Rings
Isla Nublar|Jurassic Park
Bedford Falls|It's a Wonderful Life
Pride Rock|The Lion King
The Bates Motel|Psycho
Arendelle|Frozen
Hill Valley|Back to the Future
Amity Island|Jaws
The Emerald City|The Wizard of Oz
Wakanda|Black Panther
Pandora|Avatar
Nakatomi Plaza|Die Hard
The Temple of Gozer|Ghostbusters
Platform Nine and Three-Quarters|Harry Potter
Radiator Springs|Cars
Rick's Café Américain|Casablanca
Shawshank State Prison|The Shawshank Redemption
Halloween Town|The Nightmare Before Christmas
Motunui|Moana
Arrakis|Dune
Panem|The Hunger Games`)
]);

const MV = id => MV_QUIZZES.find(q => q.id === id).items, ord = (id, src, name, g, n) => ({id, name, g, kind: 'order', from: 'oldest', to: 'newest', n: n || 10, items: MV(src).map((x, i) => ({t: x[1], v: i, l: String(x[0])})), desc: 'A fresh mix every time you play. Click them in the order they came out.'});
TQ.add('Which came first?', 'Click them oldest to newest. Three lives, or go for One Miss.', [
ord('mcu-order', 'mcu', 'Marvel Movies in Order', 'MCU', 12), ord('pixar-order', 'pixar', 'Pixar Movies in Order', '💡'), ord('disney-order', 'disney', 'Disney Animated Movies in Order', '🏰'), ord('bond-order', 'bond', 'James Bond Films in Order', '007', 12), ord('starwars-order', 'starwars', 'Star Wars Movies by Release', '✦', 9), ord('wizard-order', 'wizard', 'Wizarding World in Order', '⚡', 9),
{id: 'classics-order', name: 'Movie History in Order', g: '1927→', kind: 'order', from: 'oldest', to: 'newest', gap: 3, n: 10, data: `Metropolis|1927
King Kong|1933
Snow White and the Seven Dwarfs|1937
The Wizard of Oz|1939
Casablanca|1942
It's a Wonderful Life|1946
Sunset Boulevard|1950
Singin' in the Rain|1952
Rear Window|1954
Vertigo|1958
Psycho|1960
Lawrence of Arabia|1962
Mary Poppins|1964
The Graduate|1967
2001: A Space Odyssey|1968
The Godfather|1972
Jaws|1975
Star Wars|1977
Alien|1979
E.T. the Extra-Terrestrial|1982
Back to the Future|1985
Die Hard|1988
Goodfellas|1990
Jurassic Park|1993
Toy Story|1995
Titanic|1997
The Matrix|1999
Shrek|2001
Finding Nemo|2003
Brokeback Mountain|2005
The Dark Knight|2008
Inception|2010
Frozen|2013
Mad Max: Fury Road|2015
Black Panther|2018
Dune|2021
Oppenheimer|2023`}
]);

TQ.add('Quick-fire', 'Fast ones. No reading, just instinct.', [
{id: 'pixar-dreamworks', name: 'Pixar or DreamWorks?', g: '🐟🐼', kind: 'sort', bins: ['Pixar', 'DreamWorks'], n: 20, secs: 6, data: `Shrek|1
Finding Nemo|0
Madagascar|1
Ratatouille|0
Kung Fu Panda|1
A Bug's Life|0
Antz|1
How to Train Your Dragon|1
Brave|0
Shark Tale|1
Monsters, Inc.|0
Megamind|1
Up|0
Cars|0
Bee Movie|1
Inside Out|0
Trolls|1
Coco|0
The Boss Baby|1
Onward|0
Over the Hedge|1
Soul|0
The Croods|1
Luca|0
Puss in Boots|1
Elemental|0
Turning Red|0
The Bad Guys|1
Monsters vs. Aliens|1
WALL-E|0`},
{id: 'marvel-dc', name: 'Marvel or DC?', g: '🦸', kind: 'sort', bins: ['Marvel', 'DC'], n: 20, secs: 6, data: `Iron Man|0
Wonder Woman|1
Aquaman|1
Thor|0
Deadpool|0
Shazam|1
Doctor Strange|0
The Flash|1
Wolverine|0
Harley Quinn|1
Black Widow|0
Catwoman|1
Hawkeye|0
Green Arrow|1
Daredevil|0
Swamp Thing|1
Ghost Rider|0
Blue Beetle|1
Ant-Man|0
Green Lantern|1
Venom|0
Lex Luthor|1
Thanos|0
Darkseid|1
Loki|0
Bane|1
Magneto|0
The Penguin|1
Blade|0
Cyborg|1`},
{id: 'wars-trek', name: 'Star Wars or Star Trek?', g: '🖖', kind: 'sort', bins: ['Star Wars', 'Star Trek'], n: 20, secs: 6, data: `Lando Calrissian|0
Jean-Luc Picard|1
Tatooine|0
Romulans|1
Ewoks|0
Klingons|1
Vulcan|1
Endor|0
Montgomery Scott|1
Boba Fett|0
The Borg|1
Hoth|0
Ferengi|1
Padmé Amidala|0
Data|1
Darth Maul|0
Tribbles|1
Khan|1
Mace Windu|0
Deanna Troi|1
Mandalore|0
Nyota Uhura|1
Jabba the Hutt|0
Holodeck|1
Coruscant|0
Tricorder|1
Wookiees|0
Starfleet|1
Grand Moff Tarkin|0
Hikaru Sulu|1`},
{id: 'potter-ring', name: 'Hogwarts or Middle-earth?', g: '🧙', kind: 'sort', bins: ['Harry Potter', 'Lord of the Rings'], n: 20, secs: 6, data: `Faramir|1
Fawkes|0
Shadowfax|1
Luna Lovegood|0
Gríma Wormtongue|1
Peter Pettigrew|0
Dobby|0
Éowyn|1
Aragog|0
Shelob|1
Buckbeak|0
Gimli|1
Galadriel|1
Bellatrix|0
Isengard|1
Azkaban|0
Rohan|1
Hogsmeade|0
Saruman|1
Remus Lupin|0
Treebeard|1
Nagini|0
Elrond|1
Hagrid|0
Boromir|1
Dolores Umbridge|0
Mithril|1
Quidditch|0
Mordor|1
Slughorn|0`},
{id: 'numbers', name: 'The Missing Number', g: '#', ask: 'Which number is missing from the title?', data: `___ Angry Men|12|10|7|13
The ___ Blows (Truffaut)|400|300|500|40
Ocean's ___ (2001)|Eleven|Twelve|Ten|Thirteen
___ Mile (Eminem)|8|9|7|10
The ___ Sense|Sixth|Fifth|Seventh|Ninth
___ Monkeys|12|10|7|101
___ Hours (James Franco, trapped arm)|127|48|72|24
___ Days Later (Danny Boyle)|28|30|21|7
___ First Dates|50|100|500|40
(___) Days of Summer|500|400|100|365
The Magnificent ___|Seven|Six|Eight|Five
District ___|9|13|12|7
Apollo ___|13|11|8|12
The Hateful ___|Eight|Seven|Six|Nine
The ___ Steps (Hitchcock)|39|29|13|49
The ___ Year-Old Virgin|40|30|50|33
___ (Spartans, 2006)|300|500|1917|600
___ (World War I, Sam Mendes)|1917|1914|1918|1941
Super ___ (J. J. Abrams)|8|7|9|6
___ Dalmatians|101|100|99|102
Blade Runner ___|2049|2099|2077|2019
Fahrenheit ___ (Truffaut)|451|911|541|412`}
]);
window.TQ_CREDS = 'Movie stills are from original trailers and posters in the public domain, via Wikimedia Commons. Nominees from the public record of the Academy Awards. Not connected with the Academy or any studio.';
})();
