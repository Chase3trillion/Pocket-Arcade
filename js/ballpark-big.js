/* Ballpark: "How many?" questions you can work out, and the Curveballs (odd pairs for More or less).
   BP_BIG, one per line: emoji | question | answer | unit | first step (the hint) | how to get there (steps split by ;) | source
   The working must lead to about the same number as the answer. Only sums from firm numbers, or figures with a named source; nothing that changes much from year to year.
   Keep the order: the Daily goes through the list by day. Add new ones at the end. */
window.BP_BIG = `
❤️|How many times does your heart beat in one day?|100000|beats|A resting heart beats about 70 times a minute.|70 beats × 60 minutes = 4,200 an hour; × 24 hours = about 100,000|American Heart Association
🧱|How many bricks are in the Empire State Building?|10000000|bricks|It has 102 floors, and every outside wall is backed with brick.|102 floors with roughly 100,000 bricks each; 102 × 100,000 = about 10 million|esbnyc.com
🌳|How many trees are there on Earth?|3040000000000|trees|There are over 400 trees for every person.|8.2 billion people × about 400 trees = a little over 3 trillion|Yale study in Nature, 2015
👶|How many babies are born in the world in one day?|362000|babies|About 4 babies are born every second.|4.2 babies a second × 86,400 seconds in a day = about 362,000|UN World Population Prospects 2024
🎾|How many tennis balls would it take to fill an Olympic swimming pool?|10200000|balls|The pool holds 2.5 million litres. How many balls fit in a litre?|A ball is 6.7 cm across, about 0.157 litres; thrown in loosely they fill 64% of the space, so 4 balls a litre; 2.5 million litres × 4 = about 10 million|Worked out: 50 × 25 × 2 m pool, 6.7 cm ball
⚡|How many times does lightning flash around the world in one year?|1400000000|flashes|Satellites count about 44 flashes every second.|44 flashes × 31.5 million seconds in a year = 1.4 billion|NASA satellite counts
🥖|How many baguettes does France bake in a year?|6000000000|baguettes|France has about 68 million people.|68 million people × a quarter of a baguette a day = 17 million a day; × 365 = about 6 billion|French bakers' federation, UNESCO listing 2022
🚶|How many steps would it take to walk once around the Equator?|53000000|steps|The Equator is about 40,000 km long.|One step is about 75 cm, so 1,333 steps a kilometre; × 40,075 km = about 53 million|Worked out: 40,075 km, 75 cm steps
🐜|How many ants are alive on Earth right now?|20000000000000000|ants|There are about 2.5 million ants for every person.|8 billion people × 2.5 million ants = 20 quadrillion (a 2 with 16 zeros)|University of Hong Kong and Würzburg, 2022
🖍️|How many crayons does Crayola make in one day?|12000000|crayons|They make nearly 3 billion a year.|3 billion ÷ about 250 working days = 12 million|crayola.com
🌊|How many litres of water go over Niagara Falls every second in summer?|2800000|litres|A cubic metre is 1,000 litres, and the falls are about a kilometre wide.|1,000 m wide × nearly 1 m deep × about 3 m a second = roughly 2,800 cubic metres; × 1,000 litres = 2.8 million|Niagara Parks
🚕|How many yellow taxis is New York City allowed to have?|13587|taxis|The city sells a licence, a medallion, for every one. It has over 8 million people.|Most New Yorkers take the subway, so perhaps 1 cab for every 600 people; 8.3 million ÷ 600 = about 14,000|NYC Taxi and Limousine Commission
📚|How many words are in all seven Harry Potter books together?|1084170|words|The seven books are about 3,400 pages in the UK edition.|3,400 pages × about 320 words a page = 1.09 million|Word counts of the published books
🐝|How many flowers do bees visit to make one pound (450 g) of honey?|2000000|flowers|One bee makes only a twelfth of a teaspoon of honey in her life.|One trip visits 50 to 100 flowers; a pound takes tens of thousands of trips; 27,000 trips × 75 flowers = 2 million|NASA HoneyBeeNet and US farm services
🗼|How many rivets hold the Eiffel Tower together?|2500000|rivets|It is made of 18,038 iron pieces.|18,038 pieces × about 140 rivets for each = 2.5 million|toureiffel.paris
🚽|How many toilets are there in Wembley Stadium, the most of any stadium?|2618|toilets|It holds 90,000 people, and they all go at half time.|90,000 people ÷ about 35 for each toilet = 2,600|wembleystadium.com
🔍|How many Google searches are made every second?|158000|searches|Google handles about 5 trillion a year.|5 trillion ÷ 31.5 million seconds in a year = about 158,000|Google, 2025
🌙|If you could walk to the Moon without a break, how many days would it take?|3200|days|The Moon is 384,400 km away.|You walk about 5 km an hour, so 120 km in a full day; 384,400 ÷ 120 = 3,200 days, nearly 9 years|Worked out: 384,400 km at 5 km/h
🚌|How many yellow school buses are there in the United States?|480000|buses|They carry about 26 million children a day.|26 million children ÷ about 54 for each bus = 480,000|American School Bus Council
💵|How much would a million dollars in one-dollar bills weigh?|1000|kg|Every US bill weighs the same: about 1 gram.|1 million bills × 1 g = 1 million grams = 1,000 kg, as much as a small car|US Currency Education Program
🌭|How many hot dogs do Americans eat on the Fourth of July?|150000000|hot dogs|About 340 million people live in the US.|Not quite one hot dog for every two people; 340 million × 0.45 = about 150 million|National Hot Dog and Sausage Council
⏱️|How many seconds are there in one year?|31536000|seconds|One hour is 3,600 seconds.|3,600 × 24 = 86,400 a day; × 365 = 31.5 million|Worked out
🏛️|How many stone blocks are in the Great Pyramid of Giza?|2300000|blocks|It was built in about 20 to 25 years.|About 2.6 million cubic metres of stone, just over 1 cubic metre a block; that is some 300 blocks every day for 20 years|Britannica
🧍|If everyone in the world held hands in one line, how many times would it go around the Equator?|300|times|There are about 8.2 billion people, and the Equator is 40,000 km.|Arms out, a person covers about 1.5 m, counting children; 8.2 billion × 1.5 m = 12.3 million km; ÷ 40,075 km = about 300|Worked out: 8.2 billion people, 1.5 m each
🥚|How many eggs does an American laying hen lay in a year?|290|eggs|She lays most days, but not every day.|About 4 eggs in every 5 days; 365 × 0.8 = 290|US Department of Agriculture, 2024
🍵|How many cups of tea does the UK drink in one day?|100000000|cups|The UK has about 69 million people.|69 million people × about 1.5 cups = 100 million|UK Tea and Infusions Association
✈️|How many flights do US air traffic controllers handle in one day?|44000|flights|About 16 million flights a year.|16.2 million ÷ 365 = about 44,000|Federal Aviation Administration
🌉|How many kilometres of wire are in the two main cables of the Golden Gate Bridge?|129000|km|Each cable is a bundle of 27,572 wires, each about 2.3 km long.|27,572 wires × 2 cables × 2.33 km = about 129,000 km, three times around the Earth|goldengate.org
🐑|How many sheep are there in New Zealand?|23600000|sheep|About 5.3 million people live there.|There are 4.5 sheep for every person; 5.3 million × 4.5 = 23.6 million|Stats NZ, 2024
🧬|How many letters long is the code of human DNA?|3100000000|letters|Printed as books it would fill about 3,000 volumes.|3,000 volumes × 1,000 pages × 1,000 letters = about 3 billion|Human Genome Project
🏟️|How many people have a birthday in the United States today?|930000|people|Birthdays are spread fairly evenly over the year.|340 million people ÷ 365 days = about 930,000|Worked out: 340 million people
🎹|How many strings does a full-size piano have?|230|strings|It has 88 keys, and most notes have more than one string.|Low notes have 1 or 2, most have 3; 88 × about 2.6 = 230|Piano makers
📦|How many golf balls would fill a box one metre wide, deep and high?|15700|balls|A golf ball is 4.3 cm across.|One ball is about 41 cubic cm; the box is 1 million cubic cm; ÷ 41 = 24,500, but only 64% can be filled = 15,700|Worked out: 42.7 mm ball
🐔|How many chickens are alive in the world right now?|28000000000|chickens|There are over three for every person.|8.2 billion people × 3.4 = 28 billion|FAO figures for 2024
👀|How many times do you blink in a waking day?|14400|blinks|People blink about 15 times a minute.|15 × 60 = 900 an hour; × 16 hours awake = 14,400|Worked out: 15 blinks a minute
🏙️|How many windows does the Empire State Building have?|6514|windows|102 floors, but the tower gets narrow at the top.|About 85 full floors × some 75 windows a floor = 6,400|esbnyc.com
📏|A stack of one billion one-dollar bills: how high would it be?|109|km|A single bill is 0.11 mm thick.|0.109 mm × 1 billion = 109 million mm = 109 km, higher than the edge of space|Bureau of Engraving and Printing
🚲|How many times does a bicycle wheel turn in one kilometre?|475|turns|A road bike wheel is about 67 cm across.|Around the wheel is 67 cm × 3.14 = 2.1 m; 1,000 m ÷ 2.1 = 475|Worked out: 67 cm wheel
🧱|In how many different ways can six 2×4 toy bricks of the same colour be joined?|915103765|ways|Even two bricks fit together in 24 ways.|Each extra brick multiplies the ways by 25 to 40, and there are places beside each other as well as on top; a computer counted 915,103,765|Prof. Søren Eilers, Copenhagen
🚉|How many passengers use Shinjuku in Tokyo, the world's busiest station, in one day?|2700000|passengers|Greater Tokyo has about 37 million people, and most travel by train.|About 1 in 14 of them passes through; 37 million ÷ 14 = 2.7 million|Guinness World Records, 2022
🎂|How many days old are you on your 30th birthday?|10957|days|There are 365 days in a year, and a few leap days.|30 × 365 = 10,950; + 7 or 8 leap days = about 10,957|Worked out
💧|How many drops of water are in one litre?|20000|drops|20 drops make one millilitre.|20 × 1,000 millilitres = 20,000|Pharmacists' standard drop
🥇|All the gold ever mined, melted into one cube: how long would each side be?|22.5|metres|About 220,000 tonnes, and gold weighs 19.3 tonnes per cubic metre.|220,000 ÷ 19.3 = 11,400 cubic metres; the cube root of 11,400 is 22.5|World Gold Council, 2025
🏀|How many basketballs would cover an NBA court, laid in rows and touching?|7497|balls|The court is 28.7 by 15.2 metres.|A ball is 24 cm across: 119 in a row × 63 rows = 7,497|Worked out: 24 cm ball
🎵|How many three-minute songs would it take to play music for a whole year?|175200|songs|That is 20 songs an hour.|20 × 24 = 480 a day; × 365 = 175,200|Worked out
🍚|How many grains of rice are in a one-kilogram bag?|50000|grains|A grain weighs about 0.02 grams.|1,000 g ÷ 0.02 g = 50,000|Worked out: 20 mg a grain
🧠|How many nerve cells are in a human brain?|86000000000|cells|About ten for every person on Earth.|8.2 billion people × 10 = roughly 86 billion|Azevedo and others, 2009
🏢|How many steps is it from the street to the 102nd floor of the Empire State Building?|1860|steps|How many steps does one flight have?|102 floors × about 18 steps = 1,840|esbnyc.com
🌍|Everyone on Earth stands together, four people on each square metre. How many square kilometres do they need?|2050|km²|There are 8.2 billion people.|8.2 billion ÷ 4 = 2.05 billion square metres; ÷ 1 million = 2,050 km², smaller than Luxembourg|Worked out: 8.2 billion people
🛩️|How many parts does a Boeing 747 have, counting every rivet and bolt?|6000000|parts|Half of them are only there to hold the others together.|A car has about 30,000 parts; a jumbo has 200 times as many = 6 million|Boeing, NASA
📖|How many items does the Library of Congress in Washington hold?|175000000|items|It has been collecting since 1800 and adds about 10,000 a day.|10,000 × 250 working days = 2.5 million a year; 70 busy years of that = 175 million|Library of Congress
🐦|How many times does a hummingbird's heart beat in one minute of flying?|1200|beats|Yours manages about 70, and small animals have fast hearts.|A mouse is at 600; a hummingbird in flight doubles that = 1,200|Audubon
⚾|How many pitches are thrown in one Major League game, both teams together?|290|pitches|Each team needs 27 outs, or 24.|About 38 batters a team × 3.9 pitches each = 146; × 2 teams = about 290|Baseball-Reference, 2024
🧵|How many stitches are on a baseball? (Count both sides of the seam.)|216|stitches|They come in pairs, and they are sewn by hand.|108 double stitches × 2 = 216|Major League Baseball
🛏️|How many hours has a person slept by their 75th birthday?|219000|hours|That is about a third of every day.|8 hours × 365 = 2,920 a year; × 75 = 219,000 hours, 25 years|Worked out: 8 hours a night
🧻|How many sheets of A4 paper would it take to cover a football (soccer) pitch?|114500|sheets|The pitch is 105 by 68 metres.|105 × 68 = 7,140 square metres; 16 sheets cover one square metre; 7,140 × 16 = 114,000|Worked out: A4 is 1/16 of a square metre
🍬|How many teaspoons of sugar are in a 355 ml can of cola?|10|teaspoons|The can has 39 grams of sugar.|One teaspoon is about 4 grams; 39 ÷ 4 = nearly 10|Nutrition label: 39 g
🗽|How much copper is on the outside of the Statue of Liberty?|81300|kg|The skin is only as thick as two pennies.|About 3,800 square metres of skin × 2.4 mm thick = 9 cubic metres; × 8,900 kg = about 81,000 kg|US National Park Service
👣|How many times do both your feet hit the ground when you run a marathon?|42000|steps|A marathon is 42.2 km.|A runner's step is about 1 metre; 42,195 m ÷ 1 m = about 42,000|Worked out: 1 m steps
🇺🇸|How many babies are born in the United States in one day?|9900|babies|About 3.6 million are born in a year.|3.63 million ÷ 366 days = about 9,900|CDC, 2024
`.trim().split('\n').map(l => { const [e, q, a, u, h, w, s] = l.split('|'); return {e, q, a: +a, u, h, w: w.split(';').map(x => x.trim()), s}; });

/* Curveballs: how | question | thing A | value | emoji | thing B | value | emoji | unit | the story behind it.   how: more (bigger wins) or year (earlier wins) */
window.BP_CURVE = `
more|Which is there more of?|Trees on Earth|3040000000000|🌳|Stars in the Milky Way|400000000000|🌌||Even the highest estimate for the Milky Way is 400 billion stars. We have 3 trillion trees.
more|Which is the longer time?|From the Great Pyramid to Cleopatra's birth|2490|🔺|From Cleopatra's birth to the Moon landing|2037|🌙|years|Cleopatra lived closer to the Moon landing than to the building of the Great Pyramid.
more|Which is the longer time?|From Stegosaurus to T. rex|80000000|🦕|From T. rex to you|66000000|🦖|years|T. rex lived closer to us than to Stegosaurus.
more|Which lasts longer?|One turn of Venus (its day)|243|🌗|One trip of Venus round the Sun (its year)|225|☀️|Earth days|Venus turns so slowly that its day is longer than its year.
more|Which is older?|Sharks|450000000|🦈|Trees|385000000|🌲|years|Sharks were in the sea about 65 million years before the first trees.
year|Which came first?|Teaching at Oxford University|1096|🎓|The Aztec capital, Tenochtitlan|1325|🏯||Oxford had been teaching for over 200 years when the Aztecs founded their city.
year|Which came first?|The fax machine is patented|1843|📠|The American Civil War starts|1861|🎖️||Alexander Bain patented an "electric printing telegraph" in 1843.
year|Which came first?|Nintendo is founded|1889|🎴|Vincent van Gogh dies|1890|🌻||Nintendo began in September 1889, making playing cards.
year|Which came first?|The last guillotine execution in France|1977|⚖️|First people on the Moon|1969|🌙||France last used the guillotine in September 1977, the year Star Wars came out.
year|Which came first?|Harvard is founded|1636|🏫|Newton publishes his law of gravity|1687|🍎||Harvard is older than the law of gravity, at least on paper.
year|Which came first?|Swiss women can vote in national elections|1971|🗳️|First people on the Moon|1969|🌙||Switzerland gave women the national vote only in 1971.
more|Which number is bigger?|Google searches in a day|14000000000|🔍|People on Earth|8200000000|👥||That is nearly two searches a day for everyone alive.
more|Which number is bigger?|Bones in a newborn baby|270|👶|Bones in a grown-up|206|🦴||Babies have more: many bones grow together later.
more|Which number is bigger?|Ways to join six 2×4 toy bricks|915103765|🧱|People in the United States|342000000|🇺🇸||A computer had to count them: 915,103,765.
more|Which number is bigger?|Sheep in New Zealand|23600000|🐑|People in Australia|27000000|🇦🇺||In 1982 New Zealand had 70 million sheep. It is down to under 24 million.
more|Which is longer?|Canada's coastline|202080|🇨🇦|Four trips round the Equator|160300|🌍|km|All its islands and inlets give Canada the longest coastline of any country.
more|Which has more surface?|Russia|17098246|🇷🇺|Pluto|17740000|🪐|km²|Nearly a tie. Pluto is only a little bigger than Russia.
more|Which has more surface?|The Moon|37900000|🌕|Asia|44600000|🌏|km²|Asia could wrap up the whole Moon, with some left over.
more|Which is further?|Down to the deepest point of the sea|10935|🌊|Up to the top of Mount Everest|8849|🏔️|m|Put Everest in the Mariana Trench and there would still be 2 km of water on top.
more|Which climb has more steps?|Eiffel Tower, bottom to top|1665|🗼|Empire State Building, street to 102nd floor|1860|🏢|steps|The Eiffel Tower's upper stairs are closed to visitors. The lift is quicker anyway.
more|Which is heavier?|A fair-weather cloud|500000|☁️|A fully loaded jumbo jet|396900|✈️|kg|A cloud a kilometre wide holds about 500 tonnes of tiny drops.
more|Which number is bigger?|Your heartbeats in a day|100000|❤️|Seconds in a day|86400|⏱️||A little more than one beat a second, all day.
more|Which number is bigger?|Minutes in a week|10080|🗓️|Hours in a year|8760|📅||7 × 24 × 60 against 24 × 365.
more|Which number is bigger?|Words in the Harry Potter books|1084170|📚|Minutes in two years|1051200|⏳||Reading one word a minute would take you just over two years.
more|Which is wider?|Australia, west to east|4000|🇦🇺|The Moon|3474|🌕|km|Australia would hang over both edges of the Moon.
more|Which is longer?|The Great Wall of China, all branches|21196|🧱|Half way round the Earth|20038|🌍|km|China measured every section in 2012: 21,196 km.
more|Which is hotter?|A bolt of lightning|30000|⚡|The surface of the Sun|5500|☀️|°C|Lightning heats the air to about five times the Sun's surface.
more|Which has more caffeine?|A single espresso|63|☕|A mug of filter coffee|95|🫖|mg|Espresso is stronger by the sip, but the mug is much bigger.
more|Which number is bigger?|Rivets in the Eiffel Tower|2500000|🗼|Blocks in the Great Pyramid|2300000|🔺||2.5 million against 2.3 million.
more|Which is more water?|Olympic swimming pool|2500000|🏊|One second of Niagara Falls in summer|2800000|🌊|litres|Niagara would fill the pool in less than a second.
more|Which number is bigger?|Ants on Earth|20000000000000000|🐜|Seconds since the Big Bang|435000000000000000|💥||20 quadrillion ants, but over 400 quadrillion seconds.
more|Which number is bigger?|Nerve cells in one brain|86000000000|🧠|People who have ever lived|117000000000|👣||About 117 billion people have been born so far.
more|Which is heavier?|All the gold ever mined|220000|🥇|The Empire State Building|331000|🏢|tonnes|All that gold would make a cube only 22.5 metres high.
more|Which is further?|From the ground up to the Space Station|400|🛰️|From London to Paris|344|🚄|km|If your car could drive straight up, space is a morning's drive.
more|Which is bigger?|Vatican City|0.49|⛪|Central Park, New York|3.41|🌳|km²|You could fit nearly seven Vatican Cities into Central Park.
more|Which has more stations?|The New York subway|472|🚇|The London Underground|272|🚇|stations|London had the first underground line, in 1863. New York has 200 more stations.
more|Which moves faster?|The Earth round the Sun|107000|🌍|The Space Station round the Earth|28000|🛰️|km/h|You are riding along at 107,000 km an hour right now.
`.trim().split('\n').map(l => { const [how, cmp, an, av, ae, bn, bv, be, unit, story] = l.split('|');
  const cat = {id: 'curve', name: 'Curveball', icon: '🌀', how, cmp, unit, note: 'A pair you would never think to compare.', story, fmt: how === 'year' ? 'year' : 'big', min: 1};
  return {cat, a: {name: an, v: +av, e: ae, cat}, b: {name: bn, v: +bv, e: be, cat}}; });
