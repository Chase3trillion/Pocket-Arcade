/* Music Quizzes. Grammy quizzes are built from js/trivia-champs.js. Song titles and artists only, never lyrics. Tunes are out-of-copyright melodies, played by the browser (see playTune in js/quiz.js). */
(() => {
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*\)/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const tunes = s => s.trim().split('\n').map(l => { const [a, by, t] = l.split('|'); return {q: '', a, note: by, tune: t}; });
const CL = tunes(`Ode to Joy|Beethoven, from the Ninth Symphony|120 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2
Für Elise|Beethoven|140 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5
Beethoven's Fifth Symphony|Beethoven|108 G4:.5 G4:.5 G4:.5 Eb4:2.5 R:.5 F4:.5 F4:.5 F4:.5 D4:3
Eine kleine Nachtmusik|Mozart|130 G4 R:.5 D4:.5 G4 R:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5 R C5 R:.5 A4:.5 C5 R:.5 A4:.5 C5:.5 A4:.5 F#4:.5 A4:.5 D4:2
William Tell Overture|Rossini|140 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 D5:.5 E5:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 E5:.25 E5:.25 D5:.5 B4:.5 G4:.5
Swan Lake|Tchaikovsky|96 E5:2 A4:.5 B4:.5 C5:.5 D5:.5 E5:1.5 C5:.5 E5:1.5 C5:.5 E5:1.5 A4:.5 C5:.5 A4:.5 F4:.5 C5:.5 A4:3
Canon in D|Pachelbel|84 F#5:1.5 E5:1.5 D5:1.5 C#5:1.5 B4:1.5 A4:1.5 B4:1.5 C#5:1.5
The Blue Danube|Johann Strauss II|170 C4 C4 E4 G4 G4:2 G5 G5:2 E5 E5:2 C4 C4 E4 G4 G4:2 G5 G5:2 F5 F5:2
Bridal Chorus ("Here Comes the Bride")|Wagner|84 G4 C5:.75 C5:.25 C5:2 G4 D5:.75 B4:.25 C5:2
Toreador Song|Bizet, from Carmen|112 C5 D5:.75 C5:.25 A4 A4 A4:.75 G4:.25 A4:.75 Bb4:.25 A4:2 Bb4 G4:.75 C5:.25 A4:2
In the Hall of the Mountain King|Grieg|130 A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4 D#4:.5 B3:.5 D#4 D4:.5 Bb3:.5 D4 A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 G4:.5 E4:.5 C4:.5 E4:.5 G4:2
The Can-Can|Offenbach|190 C4:2 D4:.5 F4:.5 E4:.5 D4:.5 G4 G4 G4:.5 A4:.5 E4:.5 F4:.5 D4 D4 D4:.5 F4:.5 E4:.5 D4:.5 C4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 C4
Rondo alla Turca|Mozart|126 B4:.25 A4:.25 G#4:.25 A4:.25 C5 D5:.25 C5:.25 B4:.25 C5:.25 E5 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:2
Spring, from The Four Seasons|Vivaldi|108 C5:.5 E5:.5 E5:.5 E5:.5 D5:.25 C5:.25 G5:1.5 G5:.25 F5:.25 E5:.5 E5:.5 E5:.5 D5:.25 C5:.25 G5:1.5
The Entertainer|Scott Joplin|150 D4:.5 D#4:.5 E4:.5 C5 E4:.5 C5 E4:.5 C5:2.5 C5:.5 D5:.5 D#5:.5 E5:.5 C5:.5 D5:.5 E5 B4:.5 D5 C5:2
Toccata and Fugue in D minor|Bach|70 A4:.2 G4:.2 A4:2 R:.4 G4:.2 F4:.2 E4:.2 D4:.2 C#4:.7 D4:2`);
const SO = tunes(`Happy Birthday to You||110 G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2
Jingle Bells||190 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4
Twinkle, Twinkle, Little Star||120 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2
Amazing Grace||88 G3 C4:2 E4:.5 C4:.5 E4:2 D4 C4:2 A3 G3:2 G3 C4:2 E4:.5 C4:.5 E4:2 D4 G4:4
Auld Lang Syne||104 C4 F4:1.5 F4:.5 F4 A4 G4:1.5 F4:.5 G4 A4 F4:1.5 F4:.5 A4 C5 D5:3
When the Saints Go Marching In||170 C4 E4 F4 G4:4 R C4 E4 F4 G4:4 R C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4
Yankee Doodle||210 C4 C4 D4 E4 C4 E4 D4 G3 C4 C4 D4 E4 C4:2 B3:2
Oh! Susanna||170 C4:.5 D4:.5 E4 G4 G4:1.5 A4:.5 G4 E4 C4:1.5 D4:.5 E4 E4 D4 C4 D4:3
The Star-Spangled Banner||100 G4:.75 E4:.25 C4 E4 G4 C5:2 E5:.75 D5:.25 C5 E4 F#4 G4:2
God Save the King||100 F4 F4 G4 E4:1.5 F4:.5 G4 A4 A4 Bb4 A4:1.5 G4:.5 F4 G4 F4 E4 F4:3
La Marseillaise|The French national anthem|116 D4:.25 D4:.75 D4:.25 G4 G4 A4 A4 D5:1.5 B4:.5 G4:.75 G4:.25 B4:.75 G4:.25 E4 C5:2 A4:.75 F#4:.25 G4:2
Frère Jacques||160 C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2
London Bridge Is Falling Down||150 G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2
Mary Had a Little Lamb||150 E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2
Row, Row, Row Your Boat||110 C4 C4 C4:.67 D4:.33 E4 E4:.67 D4:.33 E4:.67 F4:.33 G4:2
Old MacDonald Had a Farm||170 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3
Greensleeves||120 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:2
Silent Night||84 G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3`);
const tq = (id, name, g, A, desc) => ({id, name, g, kn: 'Listen', count: 12, n: 12, desc, make: (r, T) => T.shuffle(A).slice(0, 12).map(x => ({...x, ask: 'Name that tune', w: T.shuffle(A.filter(o => o !== x)).slice(0, 3).map(o => o.a)}))});
const ART = ['Elvis Presley', 'Johnny Cash', 'Freddie Mercury', 'David Bowie', 'Madonna', 'Prince', 'Michael Jackson', 'Dolly Parton', 'Taylor Swift', 'Beyoncé', 'Bob Marley', 'Jimi Hendrix', 'Aretha Franklin', 'Elton John', 'Billie Eilish', 'Kendrick Lamar', 'Louis Armstrong', 'Ella Fitzgerald', 'Stevie Wonder', 'Bob Dylan', 'Whitney Houston', 'Adele', 'Janis Joplin', 'Bruce Springsteen'], FEM = ['Madonna', 'Dolly Parton', 'Taylor Swift', 'Beyoncé', 'Aretha Franklin', 'Billie Eilish', 'Ella Fitzgerald', 'Whitney Houston', 'Adele', 'Janis Joplin'], isF = a => FEM.includes(a);
const INS = ['Oboe', 'Bassoon', 'Ukulele', 'Sitar', 'Harp', 'Cello', 'French horn', 'Tuba', 'Accordion', 'Bagpipes', 'Didgeridoo', 'Xylophone', 'Lute', 'Mandolin', 'Harpsichord', 'Theremin', 'Saxophone', 'Clarinet', 'Balalaika', 'Hurdy-gurdy', 'Castanets'];
TQ.add('Listen and look', 'Turn your sound up for the first two.', [
tq('tunes', 'Name That Tune: Songs Everyone Knows', '♪', SO, 'A few notes on a music box. Name the song. Sound on!'), tq('tunes-classical', 'Name That Tune: Classical', '𝄞', CL, 'You know them all. But do you know what they\u2019re called? Sound on!'),
{id: 'artists-pics', name: 'Music Legends by Picture', pic: 'mu-jimi-hendrix', kn: 'Picture quiz', count: 16, n: 16, make: (r, T) => T.shuffle(ART).slice(0, 16).map(a => ({q: '@mu-' + slug(a), ask: 'Who is this?', a, w: T.shuffle(ART.filter(b => b !== a && isF(b) === isF(a))).slice(0, 3)}))},
{id: 'instruments', name: 'Name the Instrument', pic: 'in-sitar', kind: 'pairs', k: 4, n: 15, ask: 'What is this instrument?', pairs: INS.map(a => ({q: '@in-' + slug(a), a}))}
]);
const DEC = [1960, 1970, 1980, 1990, 2000, 2010, 2020], par = l => { const p = l.split('|'); return {y: +p[0], L: p.slice(1).map(x => { const ok = x[0] === '*' ? 1 : 0, [t, s] = x.replace(/^\*/, '').split('~'); return {t, s, ok}; })}; };
const GR = {gaoty: ['Album of the Year', CHAMPS_D.gaoty.map(par)], groty: ['Record of the Year', CHAMPS_D.groty.map(par)]}, gl = [], grid = {rows: [], cols: DEC.map(d => String(d).slice(d < 2000 ? 2 : 0) + 's'), ids: []};
for (const k in GR){ const [nm, A] = GR[k], row = []; grid.rows.push(nm); for (const d of DEC){ const Y = A.filter(e => e.y >= d && e.y < d + 10 && e.L.filter(o => o.ok).length === 1), id = `grammys-${k === 'gaoty' ? 'album' : 'record'}-${d}s`; row.push(id); gl.push({id, name: `${nm}: ${d}s`, desc: `One question for each Grammy ceremony from ${Y[0].y} to ${Y[Y.length - 1].y}. The choices are the real nominees from that night.`, kn: 'Grammys', count: Y.length, n: Y.length, secs: 30, nomix: d < 1980, make: (r, T) => Y.map(e => { const w = e.L.find(o => o.ok); return {q: String(e.y), ask: `Which won ${nm}?`, a: w.t, opts: T.shuffle(e.L), note: ''}; })}); } grid.ids.push(row); }
gl.grid = grid; TQ.add('The Grammys, decade by decade', 'Years are the ceremony year. Record of the Year is for one song\u2019s recording; Album of the Year is the big one.', gl);
const sg = (id, name, g, data) => ({id, name, g, kind: 'pairs', k: 4, n: 15, ask: 'Who had the hit?', data});
TQ.add('Who sang it?', 'Hits by decade. Pick yours, then pick your parents\u2019.', [
sg('songs-60s', 'Hits of the 60s', '60s', `Respect|Aretha Franklin
Hey Jude|The Beatles
(I Can't Get No) Satisfaction|The Rolling Stones
Good Vibrations|The Beach Boys
My Girl|The Temptations
Like a Rolling Stone|Bob Dylan
Light My Fire|The Doors
California Dreamin'|The Mamas & the Papas
The Sound of Silence|Simon & Garfunkel
Stop! In the Name of Love|The Supremes
Purple Haze|The Jimi Hendrix Experience
Ring of Fire|Johnny Cash
I'm a Believer|The Monkees
Be My Baby|The Ronettes
Fortunate Son|Creedence Clearwater Revival
You Really Got Me|The Kinks
Son of a Preacher Man|Dusty Springfield
Piece of My Heart|Big Brother and the Holding Company
What a Wonderful World|Louis Armstrong
Crying|Roy Orbison`),
sg('songs-70s', 'Hits of the 70s', '70s', `Bohemian Rhapsody|Queen
Dancing Queen|ABBA
Stayin' Alive|Bee Gees
Hotel California|Eagles
Stairway to Heaven|Led Zeppelin
I Will Survive|Gloria Gaynor
Superstition|Stevie Wonder
Imagine|John Lennon
Jolene|Dolly Parton
Dreams|Fleetwood Mac
Piano Man|Billy Joel
Tiny Dancer|Elton John
Let's Stay Together|Al Green
Heart of Glass|Blondie
Smoke on the Water|Deep Purple
American Pie|Don McLean
Sweet Home Alabama|Lynyrd Skynyrd
Go Your Own Way|Fleetwood Mac
September|Earth, Wind & Fire
What's Going On|Marvin Gaye
Born to Run|Bruce Springsteen
Bridge over Troubled Water|Simon & Garfunkel`),
sg('songs-80s', 'Hits of the 80s', '80s', `Billie Jean|Michael Jackson
Like a Prayer|Madonna
Purple Rain|Prince
Sweet Child o' Mine|Guns N' Roses
Livin' on a Prayer|Bon Jovi
Take On Me|a-ha
Every Breath You Take|The Police
Girls Just Want to Have Fun|Cyndi Lauper
Africa|Toto
Wake Me Up Before You Go-Go|Wham!
I Wanna Dance with Somebody|Whitney Houston
Don't Stop Believin'|Journey
With or Without You|U2
Sweet Dreams (Are Made of This)|Eurythmics
Eye of the Tiger|Survivor
Never Gonna Give You Up|Rick Astley
What's Love Got to Do with It|Tina Turner
Jump|Van Halen
Fast Car|Tracy Chapman
Karma Chameleon|Culture Club
Come On Eileen|Dexys Midnight Runners
Tainted Love|Soft Cell`),
sg('songs-90s', 'Hits of the 90s', '90s', `Smells Like Teen Spirit|Nirvana
Wannabe|Spice Girls
Wonderwall|Oasis
...Baby One More Time|Britney Spears
Vogue|Madonna
Losing My Religion|R.E.M.
No Scrubs|TLC
Creep (1992)|Radiohead
My Heart Will Go On|Celine Dion
Under the Bridge|Red Hot Chili Peppers
I Want It That Way|Backstreet Boys
Zombie|The Cranberries
Nothing Compares 2 U|Sinéad O'Connor
You Oughta Know|Alanis Morissette
Gangsta's Paradise|Coolio
Black Hole Sun|Soundgarden
Believe|Cher
U Can't Touch This|MC Hammer
Torn|Natalie Imbruglia
Fantasy|Mariah Carey
Bitter Sweet Symphony|The Verve
Livin' la Vida Loca|Ricky Martin
Killing Me Softly with His Song (1996)|Fugees`),
sg('songs-00s', 'Hits of the 2000s', '00s', `Crazy in Love|Beyoncé
Hey Ya!|OutKast
Lose Yourself|Eminem
Mr. Brightside|The Killers
Umbrella|Rihanna
Toxic|Britney Spears
Seven Nation Army|The White Stripes
Clocks|Coldplay
Hips Don't Lie|Shakira
Rehab|Amy Winehouse
Since U Been Gone|Kelly Clarkson
Gold Digger|Kanye West
Poker Face|Lady Gaga
I Gotta Feeling|The Black Eyed Peas
Chasing Cars|Snow Patrol
Complicated|Avril Lavigne
In the End|Linkin Park
Fallin'|Alicia Keys
Bad Day|Daniel Powter
Hot in Herre|Nelly
Bleeding Love|Leona Lewis
Can't Get You Out of My Head|Kylie Minogue
Boulevard of Broken Dreams|Green Day`),
sg('songs-10s', 'Hits of the 2010s', '10s', `Rolling in the Deep|Adele
Blank Space|Taylor Swift
Uptown Funk|Mark Ronson ft. Bruno Mars
Get Lucky|Daft Punk
Royals|Lorde
Old Town Road|Lil Nas X
Happy|Pharrell Williams
Shape of You|Ed Sheeran
Gangnam Style|PSY
Call Me Maybe|Carly Rae Jepsen
Somebody That I Used to Know|Gotye
Take Me to Church|Hozier
Hotline Bling|Drake
Bad Guy|Billie Eilish
Despacito|Luis Fonsi
Thank U, Next|Ariana Grande
Radioactive|Imagine Dragons
Stressed Out|Twenty One Pilots
Can't Feel My Face|The Weeknd
Alright|Kendrick Lamar
Shallow|Lady Gaga and Bradley Cooper
Truth Hurts|Lizzo
All About That Bass|Meghan Trainor`),
sg('songs-20s', 'Hits of the 2020s', '20s', `Blinding Lights|The Weeknd
Drivers License|Olivia Rodrigo
As It Was|Harry Styles
Flowers|Miley Cyrus
Anti-Hero|Taylor Swift
Levitating|Dua Lipa
Espresso|Sabrina Carpenter
Not Like Us|Kendrick Lamar
Good Luck, Babe!|Chappell Roan
Break My Soul|Beyoncé
About Damn Time|Lizzo
Heat Waves|Glass Animals
Kill Bill|SZA
Dynamite|BTS
Butter|BTS
Birds of a Feather|Billie Eilish
Houdini (2024)|Eminem
Easy on Me|Adele
Beautiful Things|Benson Boone
A Bar Song (Tipsy)|Shaboozey
Paint the Town Red|Doja Cat
Bad Habits|Ed Sheeran
APT.|Rosé and Bruno Mars`)
]);
const p = (id, name, g, ask, k, n, data, x) => ({id, name, g, kind: 'pairs', ask, k, n, data, ...x});
TQ.add('Bands and artists', '', [
p('lead-singers', 'Lead Singers', '🎤', 'Which band?', 5, 15, `Freddie Mercury|Queen
Mick Jagger|The Rolling Stones
Kurt Cobain|Nirvana
Debbie Harry|Blondie
Bono|U2
Chris Martin|Coldplay
Thom Yorke|Radiohead
Robert Plant|Led Zeppelin
Axl Rose|Guns N' Roses
Jim Morrison|The Doors
Gwen Stefani|No Doubt
Liam Gallagher|Oasis
Damon Albarn|Blur
Michael Stipe|R.E.M.
Hayley Williams|Paramore
Morrissey|The Smiths
Roger Daltrey|The Who
Steven Tyler|Aerosmith
Dave Grohl|Foo Fighters
Billie Joe Armstrong|Green Day
Eddie Vedder|Pearl Jam
Anthony Kiedis|Red Hot Chili Peppers
Annie Lennox|Eurythmics
Dolores O'Riordan|The Cranberries
Brandon Flowers|The Killers
James Hetfield|Metallica
Robert Smith|The Cure
David Byrne|Talking Heads`),
p('the-bands', 'Finish the Band Name', 'The…', 'Which word finishes the name?', 4, 15, `The Rolling ___|Stones
The Beach ___|Boys
Led ___|Zeppelin
Pink ___|Floyd
Red Hot ___ Peppers|Chili
Guns N' ___|Roses
Fleetwood ___|Mac
Arctic ___|Monkeys
Foo ___|Fighters
Iron ___|Maiden
Black ___|Sabbath
Def ___|Leppard
Earth, Wind & ___|Fire
Tame ___|Impala
Vampire ___|Weekend
Daft ___|Punk
Destiny's ___|Child
Backstreet ___|Boys'
Spice ___|Girls
Pearl ___|Jam
The Black Eyed ___|Peas
Grateful ___|Dead
Deep ___|Purple
Imagine ___|Dragons`.replace("Backstreet ___|Boys'\n", '')),
p('real-names', 'Stage Name, Real Name', '🎭', 'Who is this really?', 5, 14, `Stefani Germanotta|Lady Gaga
Marshall Mathers|Eminem
Farrokh Bulsara|Freddie Mercury
Reginald Dwight|Elton John
Robert Zimmerman|Bob Dylan
Shawn Carter|Jay-Z
Calvin Broadus|Snoop Dogg
David Jones|David Bowie
Curtis Jackson|50 Cent
Abel Tesfaye|The Weeknd
Peter Hernandez|Bruno Mars
Katheryn Hudson|Katy Perry
Alecia Moore|P!nk
Paul Hewson|Bono
Gordon Sumner|Sting
Anna Mae Bullock|Tina Turner
Ella Yelich-O'Connor|Lorde
Elizabeth Grant|Lana Del Rey
Stevland Morris|Stevie Wonder
Eunice Waymon|Nina Simone
Destiny Hope Cyrus|Miley Cyrus
Onika Maraj|Nicki Minaj`),
p('albums', 'Who Made the Album?', '💿', 'Whose album is it?', 5, 15, `The Dark Side of the Moon|Pink Floyd
Thriller|Michael Jackson
Rumours|Fleetwood Mac
Abbey Road|The Beatles
Pet Sounds|The Beach Boys
Back to Black|Amy Winehouse
OK Computer|Radiohead
Nevermind|Nirvana
Lemonade|Beyoncé
Jagged Little Pill|Alanis Morissette
London Calling|The Clash
Purple Rain|Prince
Born in the U.S.A.|Bruce Springsteen
Blue|Joni Mitchell
Songs in the Key of Life|Stevie Wonder
To Pimp a Butterfly|Kendrick Lamar
The Joshua Tree|U2
Ziggy Stardust|David Bowie
Exile on Main St.|The Rolling Stones
The Miseducation of Lauryn Hill|Lauryn Hill
Kind of Blue|Miles Davis
Tapestry|Carole King
Appetite for Destruction|Guns N' Roses
Back in Black|AC/DC
1989|Taylor Swift
21|Adele
Blonde|Frank Ocean
Highway 61 Revisited|Bob Dylan
Horses|Patti Smith
Graceland|Paul Simon`),
{id: 'swift-order', name: 'Taylor Swift Albums in Order', g: '1989', kind: 'order', from: 'first', to: 'latest', n: 12, data: `Taylor Swift|1|2006
Fearless|2|2008
Speak Now|3|2010
Red|4|2012
1989|5|2014
Reputation|6|2017
Lover|7|2019
Folklore|8|2020
Evermore|9|2020
Midnights|10|2022
The Tortured Poets Department|11|2024
The Life of a Showgirl|12|2025`, desc: 'All twelve studio albums, first to latest. Re-recordings don\u2019t count.'},
{id: 'beatles-order', name: 'Beatles Albums in Order', g: '🪲', kind: 'order', from: 'first', to: 'last', n: 11, data: `Please Please Me|1|March 1963
With the Beatles|2|November 1963
A Hard Day's Night|3|1964
Beatles for Sale|4|December 1964
Help!|5|August 1965
Rubber Soul|6|December 1965
Revolver|7|1966
Sgt. Pepper's Lonely Hearts Club Band|8|1967
The Beatles (the White Album)|9|1968
Yellow Submarine|10|January 1969
Abbey Road|11|September 1969
Let It Be|12|1970`, desc: 'Eleven of the UK studio albums, by release date.'}
]);
const TS = `Love Story|Shake It Off|Blank Space|Cardigan|Willow|Style|Cruel Summer|Fortnight|August|The Archer|Mirrorball|Karma|Ivy|Mine|Fearless`, NOT = `Teenage Dream|Complicated|Drivers License|Espresso|Green Light|Ribs|Thinking of You|Supercut|Vampire|Heartless|Bubbly|Mercy|Breakaway|Diamonds|Halo`;
TQ.add('Quick-fire', '', [
{id: 'swift-or-not', name: 'Taylor Swift or Not?', g: '🫶', kind: 'sort', ask: 'Is it a Taylor Swift song?', bins: ['Taylor Swift', 'Somebody else'], n: 24, secs: 6, items: TS.split('|').map(t => ({t, b: 0})).concat(NOT.split('|').map(t => ({t, b: 1})))},
{id: 'beatles-stones', name: 'Beatles or Stones?', g: '🥁', kind: 'sort', bins: ['The Beatles', 'The Rolling Stones'], n: 24, secs: 6, data: `Paint It Black|1
Help!|0
Let It Be|0
Gimme Shelter|1
Angie|1
Come Together|0
Ruby Tuesday|1
Eleanor Rigby|0
Wild Horses|1
Blackbird|0
Start Me Up|1
Penny Lane|0
Brown Sugar|1
Something|0
Miss You|1
Yesterday|0
Sympathy for the Devil|1
Day Tripper|0
Honky Tonk Women|1
Ticket to Ride|0
Beast of Burden|1
Here Comes the Sun|0
Jumpin' Jack Flash|1
Paperback Writer|0
Under My Thumb|1
Helter Skelter|0
Street Fighting Man|1
Lady Madonna|0
19th Nervous Breakdown|1
Get Back|0`},
{id: 'kpop', name: 'K-pop: Boys or Girls?', g: 'K', kind: 'sort', ask: 'Boy group or girl group?', bins: ['Boy group', 'Girl group'], n: 22, secs: 6, data: `BTS|0
BLACKPINK|1
EXO|0
TWICE|1
Stray Kids|0
Red Velvet|1
SEVENTEEN|0
NewJeans|1
BIGBANG|0
Girls' Generation|1
SHINee|0
LE SSERAFIM|1
ATEEZ|0
aespa|1
NCT 127|0
ITZY|1
TXT|0
2NE1|1
ENHYPEN|0
MAMAMOO|1
MONSTA X|0
(G)I-DLE|1
Super Junior|0
IVE|1
GOT7|0
Wonder Girls|1`},
{id: 'composer', name: 'Who Composed It?', g: '🎼', kind: 'pairs', k: 4, n: 14, ask: 'Who composed it?', data: `The Magic Flute|Mozart
Moonlight Sonata|Beethoven
The Four Seasons|Vivaldi
The Nutcracker|Tchaikovsky
Messiah|Handel
Brandenburg Concertos|Bach
La Traviata|Verdi
Madama Butterfly|Puccini
The Planets|Holst
Boléro|Ravel
Clair de lune|Debussy
Carmen|Bizet
Peer Gynt|Grieg
The Rite of Spring|Stravinsky
Peter and the Wolf|Prokofiev
Rhapsody in Blue|Gershwin
The Barber of Seville|Rossini
New World Symphony|Dvořák
Ride of the Valkyries|Wagner
Pomp and Circumstance|Elgar
Pictures at an Exhibition|Mussorgsky
Flight of the Bumblebee|Rimsky-Korsakov
Appalachian Spring|Copland`},
{id: 'music-terms', name: 'Music Class', g: '♯♭', data: `How many keys on a full-size piano?|88|76|96|61
How many strings on a standard violin?|4|6|5|8
What does "forte" mean?|Loud|Fast|Soft|Slow
What does "allegro" mean?|Fast|Quiet|Sad|Smooth
How many lines in a music staff?|5|4|6|7
Which of these is a woodwind instrument?|Clarinet|Trumpet|Viola|Timpani
What is the highest singing voice?|Soprano|Alto|Tenor|Baritone
How many musicians in a string quartet?|4|3|5|8
What raises a note by half a step?|A sharp|A flat|A natural|A rest
What does "a cappella" mean?|Without instruments|In a church|Very slowly|With a choir and piano
How many beats does a whole note last in 4/4?|4|2|1|8
Which family does the French horn belong to?|Brass|Woodwind|Strings|Percussion
What does "crescendo" mean?|Getting louder|Getting faster|Getting quieter|Stopping suddenly
How many notes in an octave of the chromatic scale, before it repeats?|12|8|7|10
What does "pianissimo" mean?|Very soft|On the piano|Very fast|Slightly loud
What sets the speed of a piece of music?|Tempo|Timbre|Key|Pitch`}
]);
window.TQ_CREDS = 'Pictures: Wikimedia Commons. Tunes are out-of-copyright melodies. Not connected with the Recording Academy or any artist.';
})();
