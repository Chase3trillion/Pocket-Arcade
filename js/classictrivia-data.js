/* Classic Trivia: hand-written questions in 6 categories.
   One per line: level (e easy, m medium, h hard) | question | right answer | wrong 1 | wrong 2 | wrong 3 */
const CT_Q = {
A: `
e|Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Raphael|Vincent van Gogh
e|Which famous painter cut off part of his own ear?|Vincent van Gogh|Pablo Picasso|Claude Monet|Salvador Dalí
e|Who wrote Romeo and Juliet?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain
e|What are the three primary colours in painting?|Red, yellow and blue|Red, green and blue|Orange, green and purple|Black, white and grey
e|Who wrote the Harry Potter books?|J.K. Rowling|Roald Dahl|C.S. Lewis|J.R.R. Tolkien
e|Which artist painted The Starry Night?|Vincent van Gogh|Claude Monet|Edvard Munch|Paul Cézanne
e|In which story does a girl named Alice fall down a rabbit hole?|Alice's Adventures in Wonderland|Peter Pan|The Wizard of Oz|Mary Poppins
e|Who wrote The Cat in the Hat?|Dr. Seuss|Roald Dahl|Beatrix Potter|Maurice Sendak
e|What do we call a painting of a person?|Portrait|Landscape|Still life|Mural
e|Who wrote Charlie and the Chocolate Factory?|Roald Dahl|Dr. Seuss|E.B. White|Lewis Carroll
e|Which famous statue by Michelangelo shows a young man holding a sling?|David|The Thinker|Venus de Milo|The Discus Thrower
e|What is the name of the wooden puppet whose nose grows when he lies?|Pinocchio|Geppetto|Gulliver|Oliver Twist
e|Who wrote The Hobbit?|J.R.R. Tolkien|C.S. Lewis|J.K. Rowling|Philip Pullman
e|In which museum does the Mona Lisa hang?|The Louvre|The British Museum|The Prado|The Uffizi
e|What colour do you get when you mix blue and yellow paint?|Green|Purple|Orange|Brown
e|Who created the detective Sherlock Holmes?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Charles Dickens
m|Who painted the ceiling of the Sistine Chapel?|Michelangelo|Leonardo da Vinci|Raphael|Sandro Botticelli
m|Which artist is famous for his paintings of water lilies?|Claude Monet|Edgar Degas|Pierre-Auguste Renoir|Henri Matisse
m|Who painted The Scream?|Edvard Munch|Vincent van Gogh|Gustav Klimt|Egon Schiele
m|Which art style did Pablo Picasso help to invent?|Cubism|Impressionism|Surrealism|Pop Art
m|Who painted the melting clocks in The Persistence of Memory?|Salvador Dalí|René Magritte|Joan Miró|Max Ernst
m|Who wrote Pride and Prejudice?|Jane Austen|Charlotte Brontë|Emily Brontë|Mary Shelley
m|Who wrote the novel 1984?|George Orwell|Aldous Huxley|Ray Bradbury|H.G. Wells
m|Which author created Ebenezer Scrooge?|Charles Dickens|Mark Twain|Oscar Wilde|Thomas Hardy
m|Who wrote Frankenstein?|Mary Shelley|Bram Stoker|Edgar Allan Poe|Jane Austen
m|Which artist made famous pictures of Campbell's soup cans?|Andy Warhol|Roy Lichtenstein|Jackson Pollock|Keith Haring
m|In the novel Moby-Dick, what is Moby Dick?|A white whale|A shark|A giant squid|A sea serpent
m|Who wrote The Adventures of Tom Sawyer?|Mark Twain|Jack London|Herman Melville|John Steinbeck
m|Who painted Girl with a Pearl Earring?|Johannes Vermeer|Rembrandt|Frans Hals|Jan van Eyck
m|Which ancient Greek poet is said to have written the Iliad and the Odyssey?|Homer|Plato|Sophocles|Aristotle
m|How many lines does a sonnet have?|14|10|12|16
m|Who made the sculpture The Thinker?|Auguste Rodin|Michelangelo|Donatello|Antonio Canova
h|Which Dutch artist painted The Night Watch?|Rembrandt|Johannes Vermeer|Vincent van Gogh|Hieronymus Bosch
h|Who wrote One Hundred Years of Solitude?|Gabriel García Márquez|Jorge Luis Borges|Isabel Allende|Pablo Neruda
h|Which artist made "drip" paintings by flinging paint onto canvas laid on the floor?|Jackson Pollock|Mark Rothko|Willem de Kooning|Paul Klee
h|Who painted The Birth of Venus, with Venus standing on a giant shell?|Sandro Botticelli|Titian|Raphael|Caravaggio
h|Who wrote War and Peace?|Leo Tolstoy|Fyodor Dostoevsky|Anton Chekhov|Ivan Turgenev
h|Which painter made Guernica, about the bombing of a Spanish town?|Pablo Picasso|Salvador Dalí|Francisco Goya|Joan Miró
h|In which city is Michelangelo's statue of David displayed?|Florence|Rome|Venice|Milan
h|What is a Japanese poem of three lines with 5, 7 and 5 syllables called?|Haiku|Tanka|Sonnet|Limerick
h|Who wrote The Divine Comedy, with its journey through Hell?|Dante Alighieri|Giovanni Boccaccio|Petrarch|Virgil
h|Who painted The Kiss, covered in gold leaf?|Gustav Klimt|Egon Schiele|Alphonse Mucha|Edvard Munch
h|Who wrote Don Quixote?|Miguel de Cervantes|Lope de Vega|Federico García Lorca|Gabriel García Márquez
h|Which Spanish artist painted Las Meninas?|Diego Velázquez|El Greco|Francisco Goya|Bartolomé Murillo
h|In which novel does Captain Nemo command the submarine Nautilus?|Twenty Thousand Leagues Under the Seas|Treasure Island|The Time Machine|Robinson Crusoe
h|Who wrote Crime and Punishment?|Fyodor Dostoevsky|Leo Tolstoy|Nikolai Gogol|Alexander Pushkin
h|Claude Monet's painting "Impression, Sunrise" gave its name to which art movement?|Impressionism|Expressionism|Romanticism|Realism
h|What is a painting made on wet plaster called?|Fresco|Tempera|Gouache|Encaustic
`,
S: `
e|Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury
e|Which gas do plants take in from the air to make their food?|Carbon dioxide|Oxygen|Nitrogen|Helium
e|How many legs does a spider have?|8|6|10|12
e|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
e|What is H₂O better known as?|Water|Salt|Hydrogen peroxide|Air
e|What is the closest star to Earth?|The Sun|Proxima Centauri|Sirius|The North Star
e|Which organ pumps blood around your body?|Heart|Lungs|Liver|Brain
e|What is the hardest natural substance?|Diamond|Gold|Iron|Quartz
e|How many bones are in an adult human body?|206|186|226|306
e|What sweet food do bees make?|Honey|Jam|Syrup|Sugar
e|What is the largest animal that has ever lived?|Blue whale|African elephant|Tyrannosaurus rex|Giraffe
e|What force keeps us on the ground?|Gravity|Magnetism|Friction|Electricity
e|At what temperature does water freeze, in Celsius?|0 °C|32 °C|10 °C|−10 °C
e|Which planet is famous for its big, bright rings?|Saturn|Mars|Venus|Mercury
e|What does a caterpillar turn into?|A butterfly or moth|A bee|A beetle|A dragonfly
e|At what temperature does water boil at sea level, in Celsius?|100 °C|90 °C|120 °C|212 °C
m|What is the chemical symbol for gold?|Au|Ag|Go|Gd
m|What is the smallest planet in our solar system?|Mercury|Mars|Pluto|Venus
m|Which part of a plant cell uses sunlight to make food?|Chloroplast|Nucleus|Mitochondrion|Vacuole
m|Who came up with the theory of relativity?|Albert Einstein|Isaac Newton|Niels Bohr|Galileo Galilei
m|What is the most common gas in the air we breathe?|Nitrogen|Oxygen|Carbon dioxide|Argon
m|How many teeth does an adult usually have, including wisdom teeth?|32|28|30|36
m|Roughly how fast does light travel?|300,000 km per second|30,000 km per second|3,000 km per second|3 million km per second
m|Which blood cells fight infections?|White blood cells|Red blood cells|Platelets|Nerve cells
m|What is the chemical symbol for sodium?|Na|So|Sd|S
m|Who discovered penicillin in 1928?|Alexander Fleming|Louis Pasteur|Marie Curie|Edward Jenner
m|What kind of animal is a Komodo dragon?|A lizard|A snake|A crocodile|A dinosaur
m|Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
m|What do we call animals that eat only plants?|Herbivores|Carnivores|Omnivores|Insectivores
m|Which scientist is famous for a falling apple and the laws of motion?|Isaac Newton|Galileo Galilei|Albert Einstein|Charles Darwin
m|What is the largest organ of the human body?|Skin|Liver|Brain|Lungs
m|How many planets are in our solar system?|8|9|7|10
h|What is the chemical symbol for iron?|Fe|Ir|In|I
h|What is the most common element in the universe?|Hydrogen|Helium|Oxygen|Carbon
h|Which scientist explained evolution by natural selection in On the Origin of Species?|Charles Darwin|Gregor Mendel|Jean-Baptiste Lamarck|Alfred Wegener
h|Which part of a cell is known as its "powerhouse"?|Mitochondrion|Ribosome|Nucleus|Golgi body
h|What is the atomic number of carbon?|6|12|8|14
h|Which planet spins on its side, almost lying flat?|Uranus|Neptune|Saturn|Venus
h|Who was the first woman to win a Nobel Prize?|Marie Curie|Rosalind Franklin|Dorothy Hodgkin|Ada Lovelace
h|What is the unit of electrical resistance?|Ohm|Volt|Ampere|Watt
h|Which is the nearest large spiral galaxy to our Milky Way?|Andromeda|Triangulum|Sombrero|Whirlpool
h|Which element has the chemical symbol K?|Potassium|Krypton|Calcium|Phosphorus
h|What does DNA stand for?|Deoxyribonucleic acid|Diribonucleic acid|Deoxynitric acid|Dual nucleic acid
h|At what temperature are Celsius and Fahrenheit the same?|−40°|0°|−32°|100°
h|Which part of the brain controls balance and coordination?|Cerebellum|Cerebrum|Hippocampus|Medulla
h|What was the supercontinent called that existed about 300 million years ago?|Pangaea|Gondwana|Laurasia|Rodinia
h|Which planet has a giant storm called the Great Red Spot?|Jupiter|Mars|Saturn|Neptune
h|Who made the first vaccine, against smallpox, in 1796?|Edward Jenner|Louis Pasteur|Jonas Salk|Robert Koch
h|What is the pH of pure water?|7|0|5|14
`,
P: `
e|How many players does a soccer team have on the field?|11|9|10|12
e|In which sport do you score a touchdown?|American football|Baseball|Basketball|Tennis
e|How many rings are on the Olympic flag?|5|4|6|7
e|In which sport do you hit a shuttlecock?|Badminton|Tennis|Squash|Table tennis
e|What colour is the centre of an archery target?|Gold|Red|Blue|Black
e|How many points is a basketball shot from behind the arc worth?|3|2|4|5
e|In which sport do players shoot a puck into a net?|Ice hockey|Field hockey|Curling|Lacrosse
e|In tennis, what is a score of zero called?|Love|Nil|Duck|Zip
e|How many holes are played in a standard round of golf?|18|9|12|21
e|In which sport can you hit a home run?|Baseball|Cricket|Golf|Tennis
e|Which sport is played at Wimbledon?|Tennis|Golf|Cricket|Rugby
e|How many players does a basketball team have on the court?|5|6|7|4
e|What shape is a rugby ball?|Oval|Round|Square|Flat like a disc
e|In which sport would you do a slam dunk?|Basketball|Volleyball|Handball|Water polo
e|Sumo wrestling comes from which country?|Japan|China|South Korea|Mongolia
e|How often are the Summer Olympics held?|Every 4 years|Every 2 years|Every year|Every 5 years
m|How long is a marathon?|About 42 km (26.2 miles)|About 26 km (16 miles)|About 50 km (31 miles)|About 32 km (20 miles)
m|In golf, what is one stroke under par called?|Birdie|Eagle|Bogey|Albatross
m|The Stanley Cup is the big prize in which sport?|Ice hockey|Basketball|Baseball|American football
m|How many players does a volleyball team have on the court?|6|5|7|8
m|Which martial art's name means "the gentle way"?|Judo|Karate|Taekwondo|Kung fu
m|In which sport do you use a foil, an épée or a sabre?|Fencing|Archery|Polo|Kendo
m|In which city were the first modern Olympic Games held?|Athens|Paris|London|Rome
m|What is the highest possible score in a game of ten-pin bowling?|300|200|250|500
m|In snooker, how many points is the black ball worth?|7|5|6|10
m|In which sport might a bowler throw a "googly"?|Cricket|Baseball|Bowling|Darts
m|How many players does a rugby union team have on the field?|15|13|11|12
m|In which country is the Tour de France cycling race held?|France|Italy|Spain|Belgium
m|In tennis, what are the four biggest tournaments called together?|The Grand Slam|The Masters|The Triple Crown|The Big Four
m|Muhammad Ali was a champion in which sport?|Boxing|Wrestling|Basketball|Running
m|Which sport uses the words "strike" and "spare"?|Bowling|Baseball|Cricket|Golf
m|How many squares are on a chessboard?|64|48|72|100
h|In which year were the first modern Olympic Games held?|1896|1900|1888|1912
h|Which country won the first FIFA World Cup, in 1930?|Uruguay|Brazil|Argentina|Italy
h|How long is an Olympic swimming pool?|50 m|25 m|100 m|75 m
h|The Ryder Cup is played in which sport?|Golf|Tennis|Sailing|Cricket
h|What is Canada's official national summer sport?|Lacrosse|Ice hockey|Curling|Baseball
h|How many players does a baseball team have on the field when defending?|9|10|8|11
h|In which sport was Sir Donald Bradman a legend?|Cricket|Rugby|Tennis|Golf
h|In American football, how many points is a field goal worth?|3|2|6|1
h|In which country did judo begin?|Japan|China|South Korea|Brazil
h|Which athlete has won the most Olympic medals ever?|Michael Phelps|Usain Bolt|Larisa Latynina|Carl Lewis
h|In which city is the famous Maracanã football stadium?|Rio de Janeiro|São Paulo|Buenos Aires|Montevideo
h|In darts, what is the highest score you can get with three darts?|180|150|160|200
h|Which horse race is NOT part of the US Triple Crown?|Melbourne Cup|Kentucky Derby|Preakness Stakes|Belmont Stakes
h|How long is a cricket pitch?|22 yards (20.1 m)|20 yards (18.3 m)|25 yards (22.9 m)|18 yards (16.5 m)
h|How many players does an ice hockey team have on the ice, including the goalie?|6|5|7|11
h|In which sport would you perform a "Fosbury flop"?|High jump|Diving|Pole vault|Gymnastics
`,
E: `
e|What is the name of Mickey Mouse's girlfriend?|Minnie Mouse|Daisy Duck|Clarabelle Cow|Betty Boop
e|Which superhero is called the Man of Steel?|Superman|Batman|Iron Man|Captain America
e|In The Lion King, what is the name of Simba's father?|Mufasa|Scar|Rafiki|Timon
e|Which band sang "Hey Jude" and "Let It Be"?|The Beatles|The Rolling Stones|Queen|The Beach Boys
e|What colour is the Hulk?|Green|Blue|Red|Purple
e|What is the name of the cowboy toy in Toy Story?|Woody|Buzz|Jessie|Rex
e|Which video game plumber wears a red cap with an M on it?|Mario|Luigi|Wario|Sonic
e|In Frozen, what is the name of the talking snowman?|Olaf|Sven|Kristoff|Hans
e|Which musical instrument has 88 keys?|Piano|Guitar|Violin|Harp
e|Who is known as the King of Pop?|Michael Jackson|Elvis Presley|Prince|Justin Timberlake
e|Who is known as the King of Rock and Roll?|Elvis Presley|Chuck Berry|Little Richard|Buddy Holly
e|What is Batman's real name?|Bruce Wayne|Clark Kent|Peter Parker|Tony Stark
e|In Finding Nemo, what kind of fish is Nemo?|Clownfish|Goldfish|Angelfish|Pufferfish
e|Which Disney princess loses a glass slipper?|Cinderella|Snow White|Aurora|Belle
e|What is the name of the fairy in Peter Pan?|Tinker Bell|Thumbelina|Flora|Glinda
e|How many strings does a standard guitar have?|6|4|5|8
m|Which film series features the line "May the Force be with you"?|Star Wars|Star Trek|The Matrix|Guardians of the Galaxy
m|Who directed the film Jurassic Park?|Steven Spielberg|James Cameron|George Lucas|Ridley Scott
m|What is the name of the wizard school in Harry Potter?|Hogwarts|Durmstrang|Beauxbatons|Ilvermorny
m|Freddie Mercury was the lead singer of which band?|Queen|The Who|Led Zeppelin|Pink Floyd
m|In which city does the TV show Friends take place?|New York City|Los Angeles|Chicago|Boston
m|Who played Jack in the 1997 film Titanic?|Leonardo DiCaprio|Brad Pitt|Matt Damon|Johnny Depp
m|Which composer wrote the "Moonlight Sonata"?|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Frédéric Chopin
m|In the 1939 film The Wizard of Oz, what colour are Dorothy's slippers?|Ruby red|Silver|Gold|Emerald green
m|Which video game stars a fast blue hedgehog?|Sonic the Hedgehog|Crash Bandicoot|Spyro|Kirby
m|What is the name of the town where The Simpsons live?|Springfield|Shelbyville|Quahog|South Park
m|Which superhero is secretly Peter Parker?|Spider-Man|Batman|Ant-Man|The Flash
m|Who sang the song "Thriller"?|Michael Jackson|Prince|Madonna|Stevie Wonder
m|In which year did the first Toy Story film come out?|1995|1990|1999|2001
m|How many members were in The Beatles?|4|3|5|6
m|Which falling-blocks video game was created in the Soviet Union?|Tetris|Pac-Man|Space Invaders|Pong
m|Which singer is often called the "Queen of Pop"?|Madonna|Whitney Houston|Mariah Carey|Lady Gaga
h|Which film won the very first Academy Award for Best Picture?|Wings|Sunrise|The Jazz Singer|Metropolis
h|Who composed the music for the Star Wars films?|John Williams|Hans Zimmer|Howard Shore|Danny Elfman
h|Which Alfred Hitchcock film has a famous shower scene?|Psycho|Vertigo|The Birds|Rear Window
h|In which year did the music TV channel MTV launch?|1981|1975|1985|1990
h|What was Disney's first full-length animated feature film?|Snow White and the Seven Dwarfs|Pinocchio|Fantasia|Bambi
h|Which composer wrote the opera The Magic Flute?|Wolfgang Amadeus Mozart|Giuseppe Verdi|Richard Wagner|Giacomo Puccini
h|Who gave Darth Vader his deep voice in the original Star Wars films?|James Earl Jones|Morgan Freeman|Christopher Lee|Patrick Stewart
h|Which band released the album The Dark Side of the Moon?|Pink Floyd|Led Zeppelin|The Doors|Genesis
h|Which company made the arcade game Pac-Man?|Namco|Atari|Nintendo|Sega
h|Which superhero film is set mostly in the made-up country of Wakanda?|Black Panther|Aquaman|Thor|Doctor Strange
h|Who directed the film 2001: A Space Odyssey?|Stanley Kubrick|Steven Spielberg|George Lucas|Ridley Scott
h|Which musical features the song "Memory"?|Cats|Les Misérables|The Phantom of the Opera|Evita
h|Which TV series follows chemistry teacher Walter White?|Breaking Bad|The Sopranos|Ozark|Mad Men
h|In which country did the pop group BTS form?|South Korea|Japan|China|Thailand
h|Which instrument did jazz legend Louis Armstrong famously play?|Trumpet|Saxophone|Clarinet|Trombone
h|Which Italian composer wrote The Four Seasons?|Antonio Vivaldi|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini
`,
G: `
e|What is the capital of France?|Paris|Lyon|Marseille|Nice
e|Which is the largest ocean?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean
e|On which continent is Kenya?|Africa|Asia|South America|Australia
e|What is the capital of Spain?|Madrid|Barcelona|Seville|Lisbon
e|In which country is the city of Toronto?|Canada|United States|Australia|United Kingdom
e|What is the longest river in Africa?|Nile|Congo|Niger|Zambezi
e|Which US state is a chain of islands in the Pacific Ocean?|Hawaii|Alaska|Florida|California
e|What is the capital of Germany?|Berlin|Munich|Frankfurt|Vienna
e|On which continent is Brazil?|South America|Africa|North America|Europe
e|Which country is famous for pizza and pasta?|Italy|Greece|France|Spain
e|Which desert covers much of northern Africa?|Sahara|Gobi|Atacama|Mojave
e|What is the tallest mountain in the world?|Mount Everest|K2|Kilimanjaro|Mont Blanc
e|Whose flag is a red circle on a white background?|Japan|China|South Korea|Bangladesh
e|In which country is the city of Moscow?|Russia|Ukraine|Poland|Kazakhstan
e|Which ocean lies along the west coast of the United States?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean
e|Which is the largest continent?|Asia|Africa|North America|Europe
m|What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
m|What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
m|Which river flows through Rome?|Tiber|Po|Arno|Seine
m|Which African country has the most people?|Nigeria|Egypt|Ethiopia|South Africa
m|In which country is the city of Istanbul?|Turkey|Greece|Russia|Iran
m|What is the capital of Argentina?|Buenos Aires|Santiago|Lima|Montevideo
m|Which sea lies between Italy and the Balkans?|Adriatic Sea|Aegean Sea|Black Sea|Baltic Sea
m|In which mountain range is Mount Everest?|Himalayas|Andes|Alps|Rockies
m|What is the capital of Egypt?|Cairo|Alexandria|Luxor|Giza
m|Which US city is nicknamed the Motor City?|Detroit|Chicago|Cleveland|Pittsburgh
m|What is the capital of Turkey?|Ankara|Istanbul|Izmir|Antalya
m|The island of Bali is part of which country?|Indonesia|Thailand|Philippines|Malaysia
m|On which continent are the Rocky Mountains?|North America|South America|Europe|Asia
m|What is the capital of South Korea?|Seoul|Busan|Pyongyang|Tokyo
m|Which is the largest Scandinavian country by area?|Sweden|Norway|Denmark|Iceland
m|Which Canadian province is mostly French-speaking?|Quebec|Ontario|Manitoba|Nova Scotia
h|What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Queenstown
h|What is the capital of Morocco?|Rabat|Casablanca|Marrakesh|Fez
h|What is the capital of Kazakhstan?|Astana|Almaty|Tashkent|Bishkek
h|What is the deepest known point in the oceans?|Challenger Deep|Puerto Rico Trench|Java Trench|Tonga Trench
h|What is the capital of Vietnam?|Hanoi|Ho Chi Minh City|Da Nang|Huế
h|Which European capital is built on 14 islands?|Stockholm|Copenhagen|Amsterdam|Helsinki
h|The Strait of Magellan is at the southern tip of which continent?|South America|Africa|Asia|Australia
h|Which lake is the main source of the White Nile?|Lake Victoria|Lake Tanganyika|Lake Chad|Lake Malawi
h|What is the capital of Nigeria?|Abuja|Lagos|Kano|Ibadan
h|Which country has the most ancient pyramids?|Sudan|Egypt|Mexico|Peru
h|What is the capital of Switzerland?|Bern|Zurich|Geneva|Basel
h|What is the capital of Peru?|Lima|Cusco|Quito|La Paz
h|Which line in the Pacific Ocean separates one calendar day from the next?|International Date Line|Prime Meridian|Equator|Tropic of Cancer
h|Which country has the most natural lakes?|Canada|Finland|Russia|United States
h|Which river flows through Vienna, Budapest and Belgrade?|Danube|Rhine|Elbe|Vistula
h|Which is the smallest country in the world?|Vatican City|Monaco|San Marino|Liechtenstein
`,
H: `
e|Who was the first President of the United States?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
e|Which ancient people built the pyramids of Giza?|The Egyptians|The Romans|The Greeks|The Aztecs
e|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|John Glenn
e|In which year did World War II end?|1945|1939|1918|1950
e|Which ship sank in 1912 after hitting an iceberg?|Titanic|Lusitania|Britannic|Queen Mary
e|Which wall in Germany came down in 1989?|The Berlin Wall|The Great Wall|Hadrian's Wall|The Western Wall
e|Which queen of ancient Egypt was allied with Julius Caesar and Mark Antony?|Cleopatra|Nefertiti|Hatshepsut|Boudica
e|Who sailed across the Atlantic in 1492 and reached the Americas?|Christopher Columbus|Vasco da Gama|Ferdinand Magellan|James Cook
e|Which Roman town was buried by the volcano Vesuvius?|Pompeii|Athens|Troy|Carthage
e|What were the Scandinavian sea raiders of around 800–1100 called?|Vikings|Saxons|Celts|Huns
e|Julius Caesar was a leader of which ancient civilisation?|Rome|Greece|Egypt|Persia
e|What did the Wright brothers build and fly in 1903?|An airplane|A car|A hot-air balloon|A helicopter
e|Which US president is on the one-dollar bill?|George Washington|Abraham Lincoln|Benjamin Franklin|Thomas Jefferson
e|Who led India's peaceful fight for independence from Britain?|Mahatma Gandhi|Jawaharlal Nehru|Nelson Mandela|Indira Gandhi
e|Who was the first person to travel into space?|Yuri Gagarin|Neil Armstrong|Alan Shepard|John Glenn
e|Who was the British Prime Minister for most of World War II?|Winston Churchill|Neville Chamberlain|Clement Attlee|Margaret Thatcher
m|In which year did World War I begin?|1914|1912|1918|1939
m|Who was the first woman to fly solo across the Atlantic Ocean?|Amelia Earhart|Bessie Coleman|Harriet Quimby|Jacqueline Cochran
m|Which civilisation built Machu Picchu?|The Inca|The Maya|The Aztecs|The Olmecs
m|Who was the main author of the US Declaration of Independence?|Thomas Jefferson|Benjamin Franklin|John Adams|George Washington
m|Which French emperor was defeated at Waterloo in 1815?|Napoleon Bonaparte|Louis XIV|Charles de Gaulle|Louis XVI
m|Which of the Seven Wonders of the Ancient World still stands today?|The Great Pyramid of Giza|The Lighthouse of Alexandria|The Colossus of Rhodes|The Hanging Gardens of Babylon
m|Who became South Africa's first Black president in 1994?|Nelson Mandela|Desmond Tutu|Thabo Mbeki|Jacob Zuma
m|Who was US president during the American Civil War?|Abraham Lincoln|George Washington|Ulysses S. Grant|Andrew Jackson
m|Which ship carried the Pilgrims to America in 1620?|Mayflower|Santa María|Endeavour|Beagle
m|Which country gave the Statue of Liberty to the United States?|France|United Kingdom|Spain|Italy
m|Which ancient Greek city-state was famous for its fierce warriors?|Sparta|Athens|Corinth|Thebes
m|What was the first artificial satellite, launched in 1957?|Sputnik 1|Explorer 1|Vostok 1|Apollo 1
m|Which revolution began in 1789 with the storming of the Bastille?|The French Revolution|The American Revolution|The Russian Revolution|The Industrial Revolution
m|In which city was US President John F. Kennedy shot in 1963?|Dallas|Washington, D.C.|Houston|Chicago
m|In which year did humans first land on the Moon?|1969|1965|1972|1959
m|Who was the first female Prime Minister of the United Kingdom?|Margaret Thatcher|Theresa May|Indira Gandhi|Golda Meir
h|In which year was the Battle of Hastings?|1066|1215|1415|1666
h|Which document did King John of England agree to in 1215?|Magna Carta|The Bill of Rights|The Domesday Book|The Act of Union
h|Who founded the Mongol Empire?|Genghis Khan|Kublai Khan|Attila the Hun|Tamerlane
h|Which empire was ruled from Constantinople for about 1,000 years?|The Byzantine Empire|The Ottoman Empire|The Holy Roman Empire|The Persian Empire
h|Who united China in 221 BC and became its first emperor?|Qin Shi Huang|Kublai Khan|Genghis Khan|Confucius
h|Which British queen reigned for over 63 years in the 1800s?|Queen Victoria|Queen Elizabeth I|Queen Anne|Queen Mary II
h|What was the deadly plague that swept through Europe in the 1340s called?|The Black Death|The Spanish flu|The Great Plague of London|Cholera
h|Which ancient people invented the cuneiform style of writing?|The Sumerians|The Egyptians|The Phoenicians|The Chinese
h|Whose expedition was the first to sail all the way around the world, finishing in 1522?|Ferdinand Magellan's|Francis Drake's|James Cook's|Vasco da Gama's
h|Who led the Soviet Union during most of World War II?|Joseph Stalin|Vladimir Lenin|Nikita Khrushchev|Leon Trotsky
h|Which Aztec city stood where Mexico City is today?|Tenochtitlan|Teotihuacan|Cusco|Chichén Itzá
h|The Hundred Years' War was fought between England and which country?|France|Spain|Scotland|The Netherlands
h|Who built a printing press with movable type in Europe around 1440?|Johannes Gutenberg|Leonardo da Vinci|Galileo Galilei|William Caxton
h|In which year did the Soviet Union break up?|1991|1989|1993|1985
h|Who was the first Roman emperor?|Augustus|Julius Caesar|Nero|Caligula
h|Which war ended with the Treaty of Versailles in 1919?|World War I|World War II|The Crimean War|The Franco-Prussian War
`
};
