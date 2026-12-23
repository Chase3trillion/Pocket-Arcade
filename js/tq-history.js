/* History Quizzes. Line formats: see js/quiz.js */
(() => {
const PR = `George Washington|1789
John Adams|1797
Thomas Jefferson|1801
James Madison|1809
James Monroe|1817
John Quincy Adams|1825
Andrew Jackson|1829
Martin Van Buren|1837
William Henry Harrison|1841
John Tyler|1841
James K. Polk|1845
Zachary Taylor|1849
Millard Fillmore|1850
Franklin Pierce|1853
James Buchanan|1857
Abraham Lincoln|1861
Andrew Johnson|1865
Ulysses S. Grant|1869
Rutherford B. Hayes|1877
James A. Garfield|1881
Chester A. Arthur|1881
Grover Cleveland|1885
Benjamin Harrison|1889
William McKinley|1897
Theodore Roosevelt|1901
William Howard Taft|1909
Woodrow Wilson|1913
Warren G. Harding|1921
Calvin Coolidge|1923
Herbert Hoover|1929
Franklin D. Roosevelt|1933
Harry S. Truman|1945
Dwight D. Eisenhower|1953
John F. Kennedy|1961
Lyndon B. Johnson|1963
Richard Nixon|1969
Gerald Ford|1974
Jimmy Carter|1977
Ronald Reagan|1981
George H. W. Bush|1989
Bill Clinton|1993
George W. Bush|2001
Barack Obama|2009
Donald Trump|2017
Joe Biden|2021`.split('\n').map(l => l.split('|'));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), extra = {'John Quincy Adams': ['Quincy Adams', 'JQ Adams'], 'William Henry Harrison': ['William Harrison', 'WH Harrison'], 'Franklin D. Roosevelt': ['FDR', 'Franklin Roosevelt', 'Franklin Delano Roosevelt'], 'Theodore Roosevelt': ['Teddy Roosevelt', 'Teddy'], 'John F. Kennedy': ['JFK', 'Kennedy', 'John Kennedy'], 'Lyndon B. Johnson': ['LBJ', 'Lyndon Johnson'], 'George H. W. Bush': ['HW Bush', 'George Bush Sr', 'Bush Sr'], 'George W. Bush': ['W Bush', 'George Bush Jr', 'Dubya'], 'Bill Clinton': ['Clinton'], 'Martin Van Buren': ['Van Buren'], 'Dwight D. Eisenhower': ['Eisenhower', 'Ike'], 'Ulysses S. Grant': ['Grant']}, dup = ['Adams', 'Harrison', 'Johnson', 'Roosevelt', 'Bush'];
const prList = PR.map(([n], i) => { const last = n.split(' ').pop(), a = [n, ...(extra[n] || [])]; a.push(last); return `${i + 1}${n === 'Grover Cleveland' ? ' & 24' : ''}|${a.join(';')}`; }).map((l, i) => i > 21 ? l.replace(/^(\d+)/, (m, d) => +d + 1) : l).map(l => l.replace(/^45\|/, '45 & 47|')).join('\n');
const prO = PR.map(([n, y], i) => ({t: n, v: i, l: y}));
TQ.add('US Presidents', 'The most-played history topic on the internet, by a mile.', [
{id: 'presidents', name: 'US Presidents', g: '1–47', kind: 'list', data: prList, mins: 6, ph: 'Type a president', desc: 'Name all 45 people who have been president. Last names are fine; for shared last names, the next empty one fills in first.'},
{id: 'pres-pics', name: 'Presidents by Picture', pic: 'pr-abraham-lincoln', kind: 'pairs', k: 4, n: 20, ask: 'Which president is this?', pairs: PR.map(([n], i) => ({q: '@pr-' + slug(n), a: n, g: i})), near: 16},
{id: 'pres-order', name: 'Presidents in Order', g: '1→', kind: 'order', from: 'first', to: 'most recent', n: 12, items: prO, desc: 'Twelve presidents, shuffled. Click them from first to most recent.'},
{id: 'pres-order-late', name: 'Presidents in Order: Since 1900', g: '20th', kind: 'order', from: 'first', to: 'most recent', n: 14, items: prO.slice(24), desc: 'Fourteen presidents since 1900, in order.'},
{id: 'pres-which', name: 'Which President?', g: '❓', kind: 'pairs', k: 6, n: 15, ask: 'Which president...', data: `issued the Emancipation Proclamation?|Abraham Lincoln
bought the Louisiana Territory from France?|Thomas Jefferson
is the only one to have resigned?|Richard Nixon
won four presidential elections?|Franklin D. Roosevelt
died after only a month in office?|William Henry Harrison
was a Hollywood actor first?|Ronald Reagan
set up the first national forests and lent his name to the teddy bear?|Theodore Roosevelt
proposed the League of Nations?|Woodrow Wilson
commanded the Allied forces on D-Day?|Dwight D. Eisenhower
said "Ask not what your country can do for you"?|John F. Kennedy
said "Mr. Gorbachev, tear down this wall"?|Ronald Reagan
was peanut farmer from Georgia?|Jimmy Carter
never married?|James Buchanan
later became Chief Justice?|William Howard Taft
kept a sign saying "The buck stops here"?|Harry S. Truman
signed the Civil Rights Act of 1964?|Lyndon B. Johnson
was the first Black president?|Barack Obama
was the main author of the Declaration of Independence?|Thomas Jefferson
is called the Father of the Constitution?|James Madison
gave his name to a doctrine about keeping Europe out of the Americas?|James Monroe
served two terms with a gap in the 1800s?|Grover Cleveland
was in office when the stock market crashed in 1929?|Herbert Hoover
led the Union army before becoming president?|Ulysses S. Grant
became president without ever being elected president or vice president?|Gerald Ford
was impeached in 1868 and survived by one vote?|Andrew Johnson`.replace('was peanut', 'was a peanut')},
{id: 'pres-or-not', name: 'President or Not?', g: '🎩', kind: 'sort', ask: 'Was this person ever US president?', bins: ['President', 'Never president'], n: 20, data: `Benjamin Franklin|1
Alexander Hamilton|1
John Hancock|1
Al Gore|1
Millard Fillmore|0
Aaron Burr|1
Chester A. Arthur|0
Robert E. Lee|1
Franklin Pierce|0
William Jennings Bryan|1
Rutherford B. Hayes|0
Henry Clay|1
James K. Polk|0
Daniel Webster|1
Zachary Taylor|0
Jefferson Davis|1
Warren G. Harding|0
Thomas Paine|1
John Tyler|0
Dick Cheney|1
Benjamin Harrison|0
Paul Revere|1
Gerald Ford|0
Barry Goldwater|1
Calvin Coolidge|0
Adlai Stevenson|1
James Buchanan|0
Patrick Henry|1
Grover Cleveland|0
Hubert Humphrey|1
Martin Van Buren|0
Samuel Adams|1`}
]);
const EV = `Great Pyramid of Giza finished|-2560|c. 2560 BC
First recorded Olympic Games|-776|776 BC
Traditional founding of Rome|-753|753 BC
Battle of Marathon|-490|490 BC
Death of Socrates|-399|399 BC
Death of Alexander the Great|-323|323 BC
China unified under its first emperor|-221|221 BC
Assassination of Julius Caesar|-44|44 BC
Vesuvius buries Pompeii|79|AD 79
Fall of the Western Roman Empire|476|476
Hagia Sophia completed|537|537
Charlemagne crowned emperor|800|800
Norman conquest of England|1066|1066
First Crusade launched|1095|1095
Magna Carta sealed|1215|1215
Black Death reaches Europe|1347|1347
Constantinople falls to the Ottomans|1453|1453
Columbus reaches the Americas|1492|1492
Luther posts his 95 Theses|1517|1517
Magellan's crew completes the first trip around the world|1522|1522
Spanish Armada defeated|1588|1588
Mayflower lands at Plymouth|1620|1620
Great Fire of London|1666|1666
Declaration of Independence|1776|1776
French Revolution begins|1789|1789
Battle of Waterloo|1815|1815
Queen Victoria takes the throne|1837|1837
California Gold Rush begins|1848|1848
American Civil War begins|1861|1861
Suez Canal opens|1869|1869
Telephone patented|1876|1876
Eiffel Tower opens|1889|1889
Wright brothers' first flight|1903|1903
Titanic sinks|1912|1912
First World War begins|1914|1914
Russian Revolution|1917|1917
Tutankhamun's tomb found|1922|1922
Wall Street Crash|1929|1929
Second World War begins|1939|1939
D-Day landings|1944|1944
Indian independence|1947|1947
Everest first climbed|1953|1953
Sputnik launched|1957|1957
Berlin Wall built|1961|1961
First people on the Moon|1969|1969
Nixon resigns|1974|1974
Chernobyl disaster|1986|1986
Berlin Wall falls|1989|1989
Hong Kong returned to China|1997|1997
September 11 attacks|2001|2001
First iPhone released|2007|2007
COVID-19 declared a pandemic|2020|2020`;
const evs = f => EV.split('\n').filter(l => f(+l.split('|')[1])).join('\n'), EVO = (id, name, g, data, n, gap, desc) => ({id, name, g, kind: 'order', from: 'earliest', to: 'latest', data, n, gap, desc});
TQ.add('Timelines', 'Put events in order. Every game is a different mix.', [
EVO('timeline', 'All of History in Order', '⏳', EV, 10, 8, 'Ten moments from the pyramids to the pandemic. Earliest first.'),
EVO('timeline-ancient', 'Ancient and Medieval Order', '🏛️', evs(y => y < 1500), 10, 0, 'Everything here happened before 1500.'),
EVO('timeline-modern', 'The Last 250 Years in Order', '🚂', evs(y => y > 1770), 10, 4),
EVO('timeline-20', 'The 20th Century in Order', '1900s', `Wright brothers' first flight|1903
San Francisco earthquake|1906
Titanic sinks|1912
First World War begins|1914
Russian Revolution|1917
US women win the vote|1920
Penicillin discovered|1928
Wall Street Crash|1929
Hindenburg disaster|1937
Second World War begins|1939
Attack on Pearl Harbor|1941
D-Day landings|1944
Berlin Airlift begins|1948
Everest first climbed|1953
Sputnik launched|1957
Berlin Wall built|1961
Assassination of John F. Kennedy|1963
First people on the Moon|1969
Watergate break-in|1972
Fall of Saigon|1975
Mount St. Helens erupts|1980
Challenger disaster|1986
Berlin Wall falls|1989
Nelson Mandela elected president|1994
Death of Princess Diana|1997`, 12, 2),
EVO('inventions', 'Inventions in Order', '💡', `Printing press (Gutenberg)|1440|c. 1440
Telescope|1608
Steam engine (Newcomen)|1712
Hot air balloon|1783
Smallpox vaccine|1796
Photograph|1826
Telephone|1876
Practical car (Benz)|1885|1885
Aeroplane|1903
Television demonstrated|1926
Penicillin|1928
Atomic bomb|1945
Transistor|1947
Satellite|1957
Mobile phone call|1973
World Wide Web|1989
DVD|1996
Smartphone with a touch screen: iPhone|2007`, 9, 5, 'From the printing press to the iPhone, oldest first.')
]);
const HP = `kiss|A sailor and a stranger celebrate the end of the war|Times Square, 1945|The end of Prohibition|New Year's Eve, 1929|D-Day
mother|Migrant Mother|The Great Depression|The First World War|The Irish Famine|The Gold Rush
dday||D-Day, Normandy|Dunkirk|Iwo Jima|Gallipoli
wright||The Wright brothers' first flight|Lindbergh crosses the Atlantic|Blériot crosses the Channel|Amelia Earhart's last flight
hinden||The Hindenburg disaster|The Tunguska explosion|The R101 maiden flight|The Blitz
moon||Apollo 11 on the Moon|Apollo 13|Gemini 4 spacewalk|The first space shuttle flight
earthrise||Earthrise, from Apollo 8|The Blue Marble, from Apollo 17|Voyager's Pale Blue Dot|Sputnik's first photo
spike||The first transcontinental railroad is finished|The opening of the Panama Canal|The California Gold Rush|The Oklahoma Land Rush
pearl||The attack on Pearl Harbor|The Battle of Jutland|The sinking of the Bismarck|The Battle of Midway
yalta||The Yalta Conference|The Treaty of Versailles|The Munich Agreement|The Camp David Accords
wall||The fall of the Berlin Wall|The Prague Spring|VE Day in Paris|The Hungarian Revolution
titanic||The Titanic sets sail|The Lusitania is torpedoed|The Mayflower departs|The Bismarck is launched
quake||The San Francisco earthquake and fire|The Great Fire of London|The Great Chicago Fire|The London Blitz
dream||The March on Washington|The Gettysburg Address|The Montgomery bus boycott|The Selma march
chall||The Challenger disaster|The launch of Apollo 11|The Hindenburg disaster|The first atomic test
dust||The Dust Bowl|Mount St. Helens erupts|The Johnstown Flood|The Tunguska explosion
lbj||Lyndon B. Johnson sworn in aboard Air Force One|Gerald Ford pardons Nixon|Truman takes over from Roosevelt|Eisenhower's inauguration
delaware||Washington crosses the Delaware|Columbus lands in the Bahamas|The Boston Tea Party|The Battle of Trafalgar
bastille||The storming of the Bastille|The Great Fire of London|The fall of Constantinople|The Gunpowder Plot`.split('\n').map(l => l.split('|')).map(p => ({q: '@hi-' + p[0], ask: 'What does this picture show?', a: p[2], w: p.slice(3), note: ''}));
HP[0] = {q: '@hi-kiss', ask: 'What are they celebrating?', a: 'The end of the war with Japan, 1945', w: ['The end of Prohibition, 1933', 'The Moon landing, 1969', 'The armistice of 1918']};
HP[1] = {q: '@hi-mother', ask: 'This famous photo came to stand for which time?', a: 'The Great Depression', w: ['The First World War', 'The Irish Famine', 'The Gold Rush']};
const FA = ['Cleopatra', 'Julius Caesar', 'Napoleon', 'Elizabeth I', 'Henry VIII', 'Albert Einstein', 'Marie Curie', 'Mahatma Gandhi', 'Winston Churchill', 'Rosa Parks', 'Amelia Earhart', 'William Shakespeare', 'Nikola Tesla', 'Charles Darwin', 'Isaac Newton', 'Galileo Galilei', 'Leonardo da Vinci', 'Genghis Khan', 'Queen Victoria', 'Harriet Tubman', 'Florence Nightingale', 'Nelson Mandela', 'Che Guevara', 'Catherine the Great'];
const WOM = ['Cleopatra', 'Elizabeth I', 'Marie Curie', 'Rosa Parks', 'Amelia Earhart', 'Queen Victoria', 'Harriet Tubman', 'Florence Nightingale', 'Catherine the Great'], isW = n => WOM.includes(n);
TQ.add('History by picture', '', [
{id: 'moments', name: 'History in One Photo', pic: 'hi-moon', qs: HP, n: 15, desc: 'The most famous pictures of the last few centuries. What are you looking at?'},
{id: 'faces', name: 'Faces of History', pic: 'fa-albert-einstein', n: 16, count: 16, kn: 'Picture quiz', make: (r, T) => T.shuffle(FA).slice(0, 16).map(a => ({q: '@fa-' + slug(a), ask: 'Who is this?', a, w: T.shuffle(FA.filter(b => b !== a && isW(b) === isW(a))).slice(0, 3)}))}
]);
TQ.add('Name them all', '', [
{id: 'colonies', name: 'The 13 Original Colonies', g: '13', kind: 'list', mins: 2, ph: 'Type a colony', data: 'Connecticut\nDelaware\nGeorgia\nMaryland\nMassachusetts\nNew Hampshire\nNew Jersey\nNew York\nNorth Carolina\nPennsylvania\nRhode Island\nSouth Carolina\nVirginia'},
{id: 'wonders', name: 'Seven Wonders of the Ancient World', g: 'VII', kind: 'list', mins: 2, ph: 'Type a wonder', data: `Egypt|Great Pyramid of Giza;Great Pyramid;Pyramid of Giza;Pyramids of Giza;Pyramids;Pyramid
Mesopotamia|Hanging Gardens of Babylon;Hanging Gardens;Gardens of Babylon
Greece|Statue of Zeus at Olympia;Statue of Zeus;Zeus
Ephesus|Temple of Artemis;Temple of Diana;Artemis
Asia Minor|Mausoleum at Halicarnassus;Mausoleum;Tomb of Mausolus;Mausoleum of Halicarnassus
Aegean Sea|Colossus of Rhodes;Colossus
Egypt|Lighthouse of Alexandria;Lighthouse;Pharos of Alexandria;Pharos`},
{id: 'henry-wives', name: 'The Wives of Henry VIII', g: '♛6', kind: 'list', mins: 2, ph: 'Type a name', data: `Divorced|Catherine of Aragon;Katherine of Aragon;Aragon
Beheaded|Anne Boleyn;Boleyn
Died|Jane Seymour;Seymour
Divorced|Anne of Cleves;Cleves
Beheaded|Catherine Howard;Katherine Howard;Kathryn Howard;Howard
Survived|Catherine Parr;Katherine Parr;Parr`},
{id: 'pms', name: 'UK Prime Ministers Since 1940', g: 'No.10', kind: 'list', mins: 4, ph: 'Type a prime minister', data: `1940|Winston Churchill;Churchill
1945|Clement Attlee;Attlee
1955|Anthony Eden;Eden
1957|Harold Macmillan;Macmillan
1963|Alec Douglas-Home;Douglas-Home;Home
1964|Harold Wilson;Wilson
1970|Edward Heath;Ted Heath;Heath
1976|James Callaghan;Callaghan;Jim Callaghan
1979|Margaret Thatcher;Thatcher
1990|John Major;Major
1997|Tony Blair;Blair
2007|Gordon Brown;Brown
2010|David Cameron;Cameron
2016|Theresa May;May
2019|Boris Johnson;Johnson
2022|Liz Truss;Truss
2022|Rishi Sunak;Sunak
2024|Keir Starmer;Starmer`, desc: 'Everyone who has moved into Number 10 since 1940, up to and including the 2024 election. Last names are fine.'},
{id: 'monarchs', name: 'Kings and Queens of England', g: '👑', kind: 'order', from: 'earliest', to: 'latest', n: 12, data: `William the Conqueror|1066
Henry I|1100
Stephen|1135
Henry II|1154
Richard the Lionheart|1189
John|1199
Henry III|1216
Edward I|1272
Edward II|1307
Edward III|1327
Richard II|1377
Henry V|1413
Richard III|1483
Henry VII|1485
Henry VIII|1509
Mary I|1553
Elizabeth I|1558
James I|1603
Charles I|1625
Charles II|1660
William III and Mary II|1689
Anne|1702
George I|1714
George III|1760
Victoria|1837
Edward VII|1901
George V|1910
George VI|1936
Elizabeth II|1952
Charles III|2022`, desc: 'Twelve monarchs since 1066, shuffled. Click them in order.'}
]);
TQ.add('Who, what and when', '', [
{id: 'said-it', name: 'Who Said It?', g: '\u201c \u201d', kind: 'pairs', board: 1, n: 14, ask: 'Whose words are these?', data: `"I have a dream."|Martin Luther King Jr.
"I came, I saw, I conquered."|Julius Caesar
"We shall fight on the beaches."|Winston Churchill
"That's one small step for man..."|Neil Armstrong
"Give me liberty, or give me death!"|Patrick Henry
"I think, therefore I am."|René Descartes
"The only thing we have to fear is fear itself."|Franklin D. Roosevelt
"Float like a butterfly, sting like a bee."|Muhammad Ali
"I know that I have the body of a weak and feeble woman; but I have the heart and stomach of a king."|Elizabeth I
"Four score and seven years ago..."|Abraham Lincoln
"God does not play dice with the universe."|Albert Einstein
"Ich bin ein Berliner."|John F. Kennedy
"I am not a crook."|Richard Nixon
"Religion is the opium of the people."|Karl Marx`},
{id: 'ancient', name: 'The Ancient World', g: '🏺', data: `Who was the first emperor of Rome?|Augustus|Julius Caesar|Nero|Constantine
Which city was destroyed along with Pompeii?|Herculaneum|Carthage|Ostia|Troy
What did the ancient Egyptians write on?|Papyrus|Vellum|Silk|Bamboo
Which general crossed the Alps with elephants?|Hannibal|Scipio|Alexander the Great|Pyrrhus
Which Greek city was famous for its warriors?|Sparta|Corinth|Delphi|Thebes
Who taught Alexander the Great?|Aristotle|Plato|Socrates|Homer
Which stone unlocked Egyptian hieroglyphs?|The Rosetta Stone|The Blarney Stone|The Stone of Scone|The Narmer Palette
Which queen ruled Egypt with Mark Antony at her side?|Cleopatra VII|Nefertiti|Hatshepsut|Nefertari
Which people built Machu Picchu?|The Inca|The Aztecs|The Maya|The Olmecs
Which river did ancient Egypt depend on?|The Nile|The Euphrates|The Tigris|The Jordan
What was the marketplace of a Greek city called?|Agora|Forum|Acropolis|Stadion
Which writing system came from Mesopotamia?|Cuneiform|Linear B|Runes|Ogham
Whose terracotta army guards his tomb?|Qin Shi Huang|Kublai Khan|Confucius|Sun Tzu
Which month is named after Julius Caesar?|July|August|June|January
Which slave led a famous revolt against Rome?|Spartacus|Crassus|Brutus|Cato
Which wall did the Romans build across northern England?|Hadrian's Wall|The Antonine Wall|Offa's Dyke|The Aurelian Wall
Who was stabbed on the Ides of March?|Julius Caesar|Caligula|Nero|Pompey
Which law code said "an eye for an eye"?|The Code of Hammurabi|The Twelve Tables|The Magna Carta|The Code of Justinian`},
{id: 'ww2', name: 'The Second World War', g: '✪', data: `Which country was invaded in September 1939?|Poland|France|Belgium|Norway
What was the code name for the D-Day invasion?|Overlord|Barbarossa|Market Garden|Torch
Which battle stopped the German advance deep in the Soviet Union in 1942-43?|Stalingrad|Kursk|Leningrad|Minsk
Where did the Yalta Conference take place?|Crimea|Potsdam|Tehran|Casablanca
What was the German invasion of the Soviet Union called?|Barbarossa|Sea Lion|Overlord|Citadel
Where were German codes broken in Britain?|Bletchley Park|Hut Hill|Porton Down|Biggin Hill
Which machine made those codes?|Enigma|Colossus|Ultra|Purple
Which plane dropped the bomb on Hiroshima?|Enola Gay|Memphis Belle|Bockscar|Spirit of St. Louis
Which 1942 battle turned the war in the Pacific?|Midway|Coral Sea|Leyte Gulf|Okinawa
Which US general said "I shall return"?|Douglas MacArthur|George Patton|Omar Bradley|Dwight Eisenhower
Who was the Desert Fox?|Erwin Rommel|Heinz Guderian|Bernard Montgomery|Karl Dönitz
From which beaches were Allied troops rescued in 1940?|Dunkirk|Dieppe|Calais|Normandy
What was the project to build the atomic bomb called?|The Manhattan Project|The Trinity Project|Project Alberta|The Brooklyn Project
Which country switched sides in 1943?|Italy|Japan|Spain|Bulgaria
Who led the Free French from London?|Charles de Gaulle|Philippe Pétain|Jean Moulin|François Mitterrand
In which city were Nazi leaders tried after the war?|Nuremberg|Berlin|Munich|The Hague`},
{id: 'decades', name: 'Name the Decade', g: "'60s", ask: 'Which decade?', data: `The Beatles land in America. The Moon landing.|1960s|1950s|1970s|1980s
Prohibition. Jazz. The first talking pictures.|1920s|1910s|1930s|1900s
The Berlin Wall falls. MTV begins.|1980s|1970s|1990s|1960s
Disco. Watergate. Star Wars.|1970s|1960s|1980s|1950s
Dolly the sheep. Friends. The Euro Tunnel opens.|1990s|1980s|2000s|1970s
Facebook, YouTube and the iPhone all begin.|2000s|1990s|2010s|1980s
The Dust Bowl. Snow White. The Hindenburg.|1930s|1920s|1940s|1910s
The United Nations is founded. Israel is founded.|1940s|1930s|1950s|1960s
Elvis. Everest is climbed. Sputnik.|1950s|1940s|1960s|1930s
The Titanic sinks. The First World War.|1910s|1900s|1920s|1930s
The first powered flight. The first Nobel Prizes.|1900s|1890s|1910s|1920s
Brexit vote. Pokémon Go. Instagram.|2010s|2000s|2020s|1990s
Rubik's Cube craze. Pac-Man. Chernobyl.|1980s|1970s|1990s|1960s
Woodstock. The Cuban Missile Crisis.|1960s|1950s|1970s|1940s
The Eiffel Tower opens. Jack the Ripper.|1880s|1860s|1900s|1910s`},
{id: 'first-people', name: 'First Person to...', g: '🥇', kind: 'pairs', k: 5, n: 14, ask: 'Who was the first person to...', data: `walk on the Moon?|Neil Armstrong
travel into space?|Yuri Gagarin
fly solo across the Atlantic?|Charles Lindbergh
reach the South Pole?|Roald Amundsen
win two Nobel Prizes?|Marie Curie
run a mile in under four minutes?|Roger Bannister
break the sound barrier in level flight?|Chuck Yeager
lead an expedition that sailed right around the world (but died on the way)?|Ferdinand Magellan
discover penicillin?|Alexander Fleming
patent the telephone?|Alexander Graham Bell
print the Bible with movable type in Europe?|Johannes Gutenberg
be woman in space?|Valentina Tereshkova
fly solo across the Atlantic, as a woman?|Amelia Earhart
transplant a human heart?|Christiaan Barnard
give a vaccine against smallpox?|Edward Jenner
become US president?|George Washington
crack the Enigma code at Bletchley with a machine called the Bombe?|Alan Turing`.replace('be woman in space?', 'be a woman in space?')},
{id: 'countries-then', name: 'What Is It Called Now?', g: '🗺️', kind: 'pairs', k: 5, n: 14, ask: 'What is this place called today?', data: `Constantinople|Istanbul
Persia|Iran
Siam|Thailand
Ceylon|Sri Lanka
Burma|Myanmar
Rhodesia|Zimbabwe
Abyssinia|Ethiopia
New Amsterdam|New York
Saigon|Ho Chi Minh City
Leningrad|Saint Petersburg
Upper Volta|Burkina Faso
East Pakistan|Bangladesh
Bombay|Mumbai
Gold Coast|Ghana
Formosa|Taiwan
Mesopotamia (mostly)|Iraq
Dutch East Indies|Indonesia
Edo|Tokyo
Van Diemen's Land|Tasmania
Zaire|DR Congo
Swaziland|Eswatini
Peking|Beijing
Christiania|Oslo
British Honduras|Belize`}
]);
window.TQ_CREDS = 'Pictures: public domain and free-licence images via Wikimedia Commons.';
})();
