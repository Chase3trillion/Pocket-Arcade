/* Fetches the free pictures for the picture quizzes from Wikimedia Commons, shrinks them and saves .preview/tvp-ID.webp plus the credits.
   PICS.start() in a local page; PICS.S = progress. F = exact Commons files, W = the lead picture of a Wikipedia article. */
window.PICS = (() => {
const F = `sc-psycho|Alfred Hitchcock's Psycho trailer.png
sc-vertigo|Vertigo 1958 trailer Kim Novak at Golden Gate Bridge.jpg
sc-northwest|North by Northwest movie trailer screenshot (23).jpg
sc-northwest2|North by Northwest movie trailer screenshot (34).jpg
sc-birds|The Birds (1963) Trailer - Phone booth.png
sc-birds2|The Birds (1963) Trailer - Tippi Hedren attacked.png
sc-rear|Rearwindow trailer 1.jpg
sc-rear2|Rearwindow trailer 2.jpg
sc-casablanca|Ingrid Bergman in Casablanca trailer.jpg
sc-casablanca2|Principal Cast in Casablanca Trailer.jpg
sc-gwtw|Vivien Leigh as Scarlett OHara in Gone With the Wind trailer.jpg
sc-gwtw2|Clark Gable in Gone With the Wind trailer.jpg
sc-2001|Discovery One from trailer of 2001 A Space Odyssey (1968).png
sc-2001b|2001 A Space Odyssey (1968) - Trailer - Spacecraft.jpg
sc-benhur|Stephen Boyd in Ben Hur trailer.jpg
sc-benhur2|Charlton Heston in Ben Hur trailer.jpg
sc-tiffany|Audrey Hepburn in Breakfast at Tiffany's trailer screenshot.jpg
sc-tiffany2|Breakfast at Tiffany's trailer screenshot.jpg
sc-bride|Boris Karloff as The Monster in Bride of Frankenstein film trailer.jpg
sc-strangelove|Stanley Kubrick in Dr. Strangelove Trailer (4).jpg
sc-strangelove2|Dr. Strangelove poster.png
sc-dracula|Dracula (1931) trailer - Bela Lugosi 1.png
sc-forbidden|Forbidden Planet (1956) trailer 4.jpg
sc-giant|Elizabeth Taylor in Giant trailer.jpg
sc-highnoon|GraceKellyHighNoonTrailerScreenshot1952.jpg
sc-snatchers|Invasion of the Body Snatchers (1956) trailer - Pod.jpg
sc-wonderful|Wonderfullife trailer 1.jpg
sc-lawrence|Lawrence of Arabia train attack (from trailer) 1.jpg
sc-notld|Night Of The Living Dead trailer screenshot.jpg
sc-rebel|James Dean in Rebel Without a Cause trailer.jpg
sc-rebel2|James Dean and Natalie Wood in Rebel Without a Cause trailer.jpg
sc-roman|Gregory Peck, Audrey Hepburn and Eddie Albert in Roman Holiday trailer.jpg
sc-singin|Singin' in the Rain trailer.jpg
sc-singin2|Singin' in the Rain trailer screenshot.jpg
sc-hot|Marilyn Monroe in Some Like It Hot trailer.jpg
sc-klaatu|Klaatu - screenshot from trailer for Day the Earth Stood Still.jpg
sc-falcon|SamSpadeMaltFalc1941Trailer.jpg
sc-ten|The Ten Commandments (1956) trailer 13.jpg
sc-ten2|The Ten Commandments (1956) trailer 12.jpg
sc-oz|Judy Garland in The Wizard of Oz trailer 4.jpg
sc-mock|To Kill a Mockingbird (1962) trailer 1.jpg
sc-mock2|To Kill a Mockingbird (1962) trailer 2.jpg
sc-blondes|Gentlemen Prefer Blondes Movie Trailer Screenshot (34).jpg
sc-itch|Monroe's skirt blows up in The Seven Year Itch trailer 1.jpg
sc-queen|Hepburn-Bogart in The African Queen trailer.jpg
sc-dialm|Dial M for Murder (1954) trailer 3.jpg
sc-searchers|The searchers Ford Trailer screenshot (13).jpg
sc-cleo|1963 Cleopatra trailer screenshot (33).jpg
sc-double|Double indemnity screenshot 3.jpg
sc-eve|Bette Davis in All About Eve trailer.jpg
sc-apartment|The apartment trailer 1.JPG
sc-worlds|The War of the Worlds (1953) trailer 1.jpg
sc-worlds2|The War of the Worlds (1953) trailer - Martian machine.jpg
sc-50ft|Yvette Vickers and William Hudson in Attack of the 50 Foot Woman trailer.jpg
sc-kwai|The Bridge on the River Kwai (trailer screenshot).jpg
sc-angry|12 Angry Men trailer screenshot (2).jpg
sc-snow|Snow white 1937 trailer screenshot (4).jpg
sc-snow2|Snow white 1937 trailer screenshot (1).jpg
sc-bambi|Bambi 1942 trailer- 00 min 29 s.png
sc-dictator|The Great Dictator (screenshot).jpg
sc-duck|The Four Marx Brothers - Duck Soup trailer.jpg
sc-metropolis|Metropolis (1927) - US Lobby Card.jpg
sc-stranger|Alfred Hitchcock's Strangers on a Train Trailer Tennis Walker.png
sc-inferno|The Towering Inferno trailer, the tower.jpg
po-jaws|Jaws movie poster.jpg
po-kong|Kingkongposter.jpg
po-oz|WIZARD OF OZ ORIGINAL POSTER 1939.jpg
po-creature|Creature from the Black Lagoon poster.jpg
po-mummy|The Mummy 1932 film poster.jpg
po-dracula|Dracula (1931 film poster - Style A).jpg
po-frank|Frankenstein poster 1931.jpg
po-kane|Citizen Kane poster, 1941 (Style B, unrestored).jpg
po-klaatu|The Day the Earth Stood Still (1951 poster).jpeg
po-forbidden|Forbiddenplanetposter.jpg
po-godzilla|Godzilla King of the Monsters poster.jpg
po-hot|Some Like It Hot (1959 poster).png
po-wss|West Side Story 1961 film poster.jpg
po-tiffany|Breakfast at Tiffany's (1961 poster).jpg
po-sunset|Sunset Boulevard (1950 poster).jpg
po-birds|The Birds original poster.jpg
po-singin|Singin' in the Rain (1952 poster).jpg
po-wonderful|It's a Wonderful Life (1946 poster).jpeg
po-rear|Rear Window film poster.jpg
po-bonnie|Bonnie and Clyde (1967 teaser poster).jpg
po-times|Modern Times poster.jpg
po-snow|Snow White and the Seven Dwarfs (Style B) poster.jpg
po-bambi|Walt Disney's Bambi Poster.jpg
po-worlds|The War of the Worlds (1953 film poster).jpg
po-sting|The Sting (1973 alt poster).jpeg
po-cleo|Cleopatra poster.jpg
po-roman|Roman Holiday (1953 poster).jpg
po-shrink|IncredibleShrinkingMan-poster.jpg
po-rebel|Rebel Without a Cause (1955 poster).jpg
po-seven|The Magnificent Seven (1960 poster).jpg
hi-kiss|Kissing the War Goodbye.jpg
hi-mother|Lange-MigrantMother02.jpg
hi-dday|Into the Jaws of Death 23-0455M edit.jpg
hi-wright|First flight2.jpg
hi-hinden|Hindenburg disaster.jpg
hi-moon|Aldrin Apollo 11.jpg
hi-earthrise|NASA-Apollo8-Dec24-Earthrise.jpg
hi-spike|1869-Golden Spike.jpg
hi-pearl|The USS Arizona (BB-39) burning after the Japanese attack on Pearl Harbor - NARA 195617 - Edit.jpg
hi-yalta|Yalta Conference (Churchill, Roosevelt, Stalin) (B&W).jpg
hi-wall|Thefalloftheberlinwall1989.JPG
hi-titanic|RMS Titanic 3.jpg
hi-dewey|Dewey Defeats Truman (AFL).jpg
hi-quake|San francisco fire 1906.jpg
hi-dream|Martin Luther King - March on Washington.jpg
hi-chall|Challenger explosion.jpg
hi-dust|Dust-storm-Texas-1935.png
hi-lbj|Lyndon B. Johnson taking the oath of office, November 1963.jpg
hi-delaware|Washington Crossing the Delaware by Emanuel Leutze, MMA-NYC, 1851.jpg
hi-bastille|Prise de la Bastille.jpg`;
const W = `pr-|George Washington;John Adams;Thomas Jefferson;James Madison;James Monroe;John Quincy Adams;Andrew Jackson;Martin Van Buren;William Henry Harrison;John Tyler;James K. Polk;Zachary Taylor;Millard Fillmore;Franklin Pierce;James Buchanan;Abraham Lincoln;Andrew Johnson;Ulysses S. Grant;Rutherford B. Hayes;James A. Garfield;Chester A. Arthur;Grover Cleveland;Benjamin Harrison;William McKinley;Theodore Roosevelt;William Howard Taft;Woodrow Wilson;Warren G. Harding;Calvin Coolidge;Herbert Hoover;Franklin D. Roosevelt;Harry S. Truman;Dwight D. Eisenhower;John F. Kennedy;Lyndon B. Johnson;Richard Nixon;Gerald Ford;Jimmy Carter;Ronald Reagan;George H. W. Bush;Bill Clinton;George W. Bush;Barack Obama;Donald Trump;Joe Biden
fa-|Cleopatra;Julius Caesar;Napoleon;Elizabeth I;Henry VIII;Albert Einstein;Marie Curie;Mahatma Gandhi;Winston Churchill;Rosa Parks;Amelia Earhart;William Shakespeare;Nikola Tesla;Charles Darwin;Isaac Newton;Galileo Galilei;Leonardo da Vinci;Genghis Khan;Queen Victoria;Harriet Tubman;Florence Nightingale;Nelson Mandela;Che Guevara;Catherine the Great
an-|Axolotl;Pangolin;Okapi;Capybara;Platypus;Quokka;Tapir;Aye-aye;Shoebill;Red panda;Fennec fox;Manatee;Kiwi (bird);Tarsier;Komodo dragon;Blue-footed booby;Proboscis monkey;Meerkat;Echidna;Numbat;Saiga antelope;Cassowary;Aardvark;Dugong
sp-|Mercury (planet);Venus;Earth;Mars;Jupiter;Saturn;Uranus;Neptune;Pluto;Moon;Io (moon);Europa (moon);Titan (moon);Ceres (dwarf planet)
in-|Oboe;Bassoon;Banjo;Ukulele;Sitar;Harp;Cello;French horn;Tuba;Accordion;Bagpipes;Didgeridoo;Xylophone;Lute;Mandolin;Harpsichord;Theremin;Saxophone;Clarinet;Balalaika;Hurdy-gurdy;Castanets
mu-|Elvis Presley;Johnny Cash;Freddie Mercury;David Bowie;Madonna;Prince (musician);Michael Jackson;Dolly Parton;Taylor Swift;Beyoncé;Bob Marley;Jimi Hendrix;Aretha Franklin;Elton John;Billie Eilish;Kendrick Lamar;Louis Armstrong;Ella Fitzgerald;Stevie Wonder;Bob Dylan;Whitney Houston;Adele;Janis Joplin;Bruce Springsteen
la-|Petra;Angkor Wat;Machu Picchu;Neuschwanstein Castle;Hagia Sophia;Moai;Mont-Saint-Michel;Stonehenge;Chichen Itza;Taj Mahal;Sagrada Família;Christ the Redeemer (statue);CN Tower;Sydney Opera House;Great Sphinx of Giza;Potala Palace;Uluru;Table Mountain;Matterhorn;Mount Fuji;Saint Basil's Cathedral;Victoria Falls;Ha Long Bay;Salar de Uyuni;Borobudur;Parthenon
at-|Michael Jordan;Muhammad Ali;Pelé;Babe Ruth;Serena Williams;Roger Federer;Usain Bolt;Michael Phelps;LeBron James;Lionel Messi;Cristiano Ronaldo;Tom Brady;Wayne Gretzky;Tiger Woods;Simone Biles;Kobe Bryant;Rafael Nadal;Lewis Hamilton;Jackie Robinson;Jesse Owens;Stephen Curry;Shohei Ohtani;Patrick Mahomes;Billie Jean King`;
const S = {done: 0, total: 0, bad: [], credits: {}, log: ''}, wait = ms => new Promise(r => setTimeout(r, ms)), slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*\)/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const api = async (host, q) => { for (let i = 0; i < 4; i++){ const r = await fetch(`https://${host}/w/api.php?format=json&formatversion=2&origin=*&` + q); if (r.ok) return r.json(); await wait(3000 * (i + 1)); } throw 'api'; };
async function start(only){
  let jobs = F.split('\n').map(l => l.split('|')).map(([id, f]) => ({id, f}));
  for (const l of W.split('\n')){ const [p, a] = l.split('|'), T = a.split(';'); for (let i = 0; i < T.length; i += 40){ const B = T.slice(i, i + 40), r = await api('en.wikipedia.org', 'action=query&redirects=1&prop=pageimages&piprop=name&pilimit=50&titles=' + encodeURIComponent(B.join('|'))), red = {}; for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) red[x.from] = x.to;
      for (const t of B){ let k = t; while (red[k]) k = red[k]; const pg = r.query.pages.find(q => q.title === k); if (pg && pg.pageimage) jobs.push({id: p + slug(t), f: pg.pageimage, name: t}); else S.bad.push(t + ': no picture'); } } }
  if (only) jobs = jobs.filter(j => only.test(j.id)); S.total = jobs.length;
  for (let i = 0; i < jobs.length; i += 25){ const B = jobs.slice(i, i + 25), r = await api('commons.wikimedia.org', 'action=query&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=640&iiextmetadatafilter=LicenseShortName|Artist&titles=' + encodeURIComponent(B.map(j => 'File:' + j.f).join('|')));
    const norm = {}; for (const x of r.query.normalized || []) norm[x.from] = x.to;
    for (const j of B){ const pg = r.query.pages.find(q => q.title === (norm['File:' + j.f] || 'File:' + j.f)), ii = pg && pg.imageinfo && pg.imageinfo[0]; if (!ii){ S.bad.push(j.id + ': not on Commons ' + j.f); continue; }
      const m = ii.extmetadata, d = new DOMParser().parseFromString((m.Artist || {value: ''}).value, 'text/html').body.textContent.replace(/\s+/g, ' ').trim().slice(0, 70); j.url = ii.thumburl || ii.url; j.lic = (m.LicenseShortName || {}).value || '?'; j.by = d; } }
  const Q = jobs.filter(j => j.url); async function work(){ while (Q.length){ const j = Q.shift(); try { let b; for (let i = 0; i < 5; i++){ const r = await fetch(j.url); if (r.ok){ b = await r.blob(); break; } await wait(4000 * (i + 1)); } if (!b) throw 'http';
      const im = await createImageBitmap(b), k = Math.min(1, 600 / im.width, 620 / im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      const w = await new Promise(q => c.toBlob(q, 'image/webp', .74)); await fetch('/__save?name=tvp-' + j.id + '.webp', {method: 'POST', body: w}); S.credits[j.id] = [j.name || '', j.f, j.by, j.lic, c.width, c.height]; S.done++; } catch (e) { S.bad.push(j.id + ': ' + e); } await wait(350); } }
  await Promise.all([work(), work()]); S.log = 'finished'; await fetch('/__save?name=tvp-credits.json', {method: 'POST', body: JSON.stringify(S.credits)}); }
return {start, S, slug};
})();
