/* Ballpark facts. Each category:
   id, name, icon, how ('more' = bigger wins, 'year' = earlier wins), cmp (compare question),
   est (estimate question with {n} for the item name, or per item q), unit (shown after numbers),
   min (smallest ratio between a compare pair, or smallest gap in years), note (where the numbers come from),
   items: 'name|value|emoji|question' (emoji and question optional).
   Keep every number checkable and stable; avoid facts that change often or that sources argue about. */
window.BP_CATS = [
{id: 'peaks', name: 'Mountains', icon: '🏔️', cmp: 'Which mountain is taller?', est: 'How tall is {n}?', unit: 'm', fmt: 'm', min: 1.12,
 note: 'Height above sea level, in metres.',
 items: ['Mount Everest|8849', 'K2|8611', 'Denali|6190', 'Aconcagua|6961', 'Kilimanjaro|5895', 'Mount Elbrus|5642', 'The Matterhorn|4478',
  'Mount Fuji|3776', 'Mount Whitney|4421', 'Mount Kosciuszko|2228', 'Ben Nevis|1345', 'Mount Olympus (Greece)|2918', 'Mount Vesuvius|1281',
  'Table Mountain|1085', 'Mount Kenya|5199', 'Aoraki / Mount Cook|3724', 'Mount St. Helens|2549', 'Vinson Massif (Antarctica)|4892']},

{id: 'tall', name: 'Tall Things', icon: '🏙️', cmp: 'Which is taller?', est: 'How tall is {n}?', unit: 'm', fmt: 'm', min: 1.12,
 note: 'Height in metres, to the top of the structure.',
 items: ['Burj Khalifa|828', 'Shanghai Tower|632', 'Tokyo Skytree|634', 'CN Tower|553', 'One World Trade Center|541', 'Taipei 101|508',
  'Petronas Towers|452', 'Eiffel Tower|330', 'The Shard|310', 'Space Needle|184', 'Statue of Liberty (with base)|93', 'Big Ben\'s tower|96',
  'Leaning Tower of Pisa|56', 'Great Pyramid of Giza|139', 'Washington Monument|169', 'Gateway Arch|192', 'Golden Gate Bridge towers|227',
  'Burj Al Arab|321']},

{id: 'pop', name: 'Populations', icon: '👥', cmp: 'Which country has more people?', est: 'How many people live in {n}?', unit: 'people', fmt: 'big', min: 1.15,
 note: 'Rounded UN estimates for 2024.',
 items: ['India|1450000000', 'United States|345000000', 'Indonesia|283000000', 'Pakistan|251000000', 'Nigeria|228000000', 'Brazil|212000000',
  'Bangladesh|174000000', 'Russia|144000000', 'Mexico|131000000', 'Japan|124000000', 'Egypt|116000000', 'Vietnam|101000000', 'Germany|84000000',
  'United Kingdom|69000000', 'France|66000000', 'Italy|59000000', 'South Africa|64000000', 'Canada|40000000', 'Australia|27000000',
  'Spain|48000000', 'Argentina|46000000', 'Poland|38000000', 'Netherlands|18000000', 'Sweden|10600000', 'Ireland|5300000',
  'New Zealand|5200000', 'Iceland|390000', 'Jamaica|2800000', 'Greece|10300000', 'Thailand|72000000']},

{id: 'area', name: 'Country Size', icon: '🗺️', cmp: 'Which country is bigger?', est: 'How big is {n}?', unit: 'km²', fmt: 'km2', min: 1.15,
 note: 'Total area in square kilometres.',
 items: ['Russia|17098246', 'Canada|9984670', 'Brazil|8515767', 'Australia|7692024', 'India|3287263', 'Argentina|2780400', 'Kazakhstan|2724900',
  'Algeria|2381741', 'Mexico|1964375', 'Egypt|1002450', 'Germany|357592', 'United Kingdom|243610', 'Japan|377975', 'Italy|301340', 'Spain|505990',
  'Ireland|70273', 'Iceland|103000', 'New Zealand|268021', 'Switzerland|41285', 'Belgium|30528', 'Jamaica|10991', 'Luxembourg|2586',
  'Malta|316', 'Cuba|109884', 'Sweden|450295', 'Turkey|783562', 'South Africa|1221037', 'Greece|131957', 'Portugal|92212', 'Monaco|2.02']},

{id: 'kg', name: 'Animal Weights', icon: '🐘', cmp: 'Which animal is heavier?', est: 'How much does {n} weigh?', unit: 'kg', fmt: 'kg', min: 1.6,
 note: 'A typical grown-up animal, in kilograms.',
 items: ['A blue whale|150000|🐋', 'An African elephant|6000|🐘', 'A hippo|1500|🦛', 'A giraffe|1000|🦒', 'A white rhino|2300|🦏', 'A polar bear|450|🐻‍❄️',
  'A lion|190|🦁', 'A gorilla|160|🦍', 'A horse|500|🐎', 'An ostrich|120|🐦', 'An emperor penguin|30|🐧', 'A red kangaroo|85|🦘', 'A house cat|4.5|🐈',
  'A chicken|2.5|🐔', 'A giant panda|100|🐼', 'A golden eagle|5|🦅', 'A hamster|0.13|🐹', 'A beaver|20|🦫', 'A dairy cow|650|🐄', 'A bison|800|🦬']},

{id: 'kmh', name: 'Animal Speed', icon: '🐆', cmp: 'Which is faster?', est: 'How fast can {n} go?', unit: 'km/h', fmt: 'kmh', min: 1.5,
 note: 'Top speed in kilometres per hour (running, swimming or flying).',
 items: ['A cheetah|110|🐆', 'A peregrine falcon (diving)|390|🦅', 'A lion|80|🦁', 'A greyhound|70|🐕', 'An ostrich|70|🐦', 'A grizzly bear|56|🐻',
  'An African elephant|40|🐘', 'Usain Bolt|44.7|🏃', 'A house cat|48|🐈', 'A chicken|14|🐔', 'A three-toed sloth|0.25|🦥', 'A garden snail|0.05|🐌',
  'A giant tortoise|0.3|🐢', 'A racing pigeon|90|🕊️', 'A bumblebee|25|🐝', 'A house mouse|13|🐁']},

{id: 'kcal', name: 'Food Calories', icon: '🍎', cmp: 'Which has more calories per 100 g?', est: 'How many calories are in 100 g of {n}?', unit: 'kcal', fmt: 'kcal', min: 1.25,
 note: 'Calories in 100 grams.',
 items: ['butter|717|🧈', 'sugar|387|🍬', 'olive oil|884|🫒', 'apple|52|🍎', 'banana|89|🍌', 'cucumber|15|🥒', 'cooked white rice|130|🍚',
  'white bread|265|🍞', 'cheddar cheese|403|🧀', 'milk chocolate|535|🍫', 'avocado|160|🥑', 'broccoli|34|🥦', 'boiled egg|155|🥚',
  'peanut butter|588|🥜', 'boiled potato|87|🥔', 'strawberries|32|🍓', 'almonds|579|🌰', 'honey|304|🍯', 'whole milk|61|🥛', 'carrot|41|🥕',
  'watermelon|30|🍉', 'cooked bacon|541|🥓']},

{id: 'year', name: 'When Was It?', icon: '📅', how: 'year', cmp: 'Which came first?', est: 'What year: {n}?', unit: '', fmt: 'year', min: 4,
 note: 'The year it happened.',
 items: ['People first walk on the Moon|1969|🌕', 'The Titanic sinks|1912|🚢', 'The Berlin Wall falls|1989|🧱', 'World War I begins|1914',
  'World War II ends|1945', 'The US Declaration of Independence|1776|📜', 'The first iPhone goes on sale|2007|📱', 'Google is founded|1998',
  'Facebook launches|2004', 'YouTube launches|2005|▶️', 'The first Harry Potter book comes out|1997|📚', 'Columbus reaches the Americas|1492|⛵',
  'The French Revolution begins|1789', 'The Wright brothers\' first flight|1903|✈️', 'The Eiffel Tower is finished|1889', 'Magna Carta is sealed|1215',
  'The Battle of Hastings|1066|⚔️', 'The Great Fire of London|1666|🔥', 'The first Star Wars film|1977|🎬', 'Penicillin is discovered|1928|💊',
  'Sputnik, the first satellite, is launched|1957|🛰️', 'Toy Story comes out|1995', 'Napoleon loses at Waterloo|1815', 'Disneyland opens|1955|🏰',
  'The first modern Olympics|1896|🏅', 'Euro notes and coins come in|2002|💶', 'The Chernobyl disaster|1986|☢️', 'Abraham Lincoln is assassinated|1865']},

{id: 'fly', name: 'Flight Distances', icon: '✈️', cmp: 'Which trip is longer, as the crow flies?', est: 'How far is it from {n}, as the crow flies?', unit: 'km', fmt: 'km', min: 1.15,
 note: 'Straight-line distance between the cities, in kilometres.',
 routes: ['London-New York', 'London-Paris', 'New York-Los Angeles', 'Tokyo-Sydney', 'London-Sydney', 'Paris-Rome', 'Cairo-Cape Town',
  'Moscow-Beijing', 'Rio de Janeiro-Buenos Aires', 'Toronto-Mexico City', 'Mumbai-Dubai', 'Singapore-Bangkok', 'Madrid-Berlin',
  'London-Reykjavik', 'Los Angeles-Honolulu', 'Chicago-New York', 'Istanbul-Moscow', 'New York-Rio de Janeiro', 'Tokyo-Beijing',
  'Paris-Cairo', 'Sydney-Singapore', 'London-Dubai', 'Toronto-Chicago', 'Berlin-Rome']},

{id: 'num', name: 'How Many?', icon: '🔢', cmp: 'Which number is bigger?', unit: '', fmt: 'n', min: 1.2,
 note: '',
 items: ['Keys on a piano|88|🎹|How many keys are on a standard piano?', 'Bones in an adult human|206|🦴|How many bones are in an adult human body?',
  'Squares on a chessboard|64|♟️|How many squares are on a chessboard?', 'Cards in a deck (no jokers)|52|🃏|How many cards are in a deck, without jokers?',
  'Member countries of the UN|193|🌐|How many countries are members of the United Nations?', 'Minutes in a day|1440|⏰|How many minutes are in a day?',
  'Seconds in an hour|3600|⏱️|How many seconds are in an hour?', 'Elements in the periodic table|118|⚗️|How many elements are in the periodic table?',
  'Legs on a spider|8|🕷️|How many legs does a spider have?', 'Hearts in an octopus|3|🐙|How many hearts does an octopus have?',
  'Stripes on the US flag|13|🇺🇸|How many stripes are on the US flag?', 'Pokémon in the first games|151|🎮|How many Pokémon were in the very first games?',
  'Lines in a sonnet|14|✒️|How many lines are in a sonnet?', 'Hours in a week|168|📆|How many hours are in a week?',
  'Feet in a mile|5280|📏|How many feet are in a mile?', 'Coloured squares on a Rubik\'s Cube|54|🧩|How many coloured squares are on a Rubik\'s Cube?',
  'Spaces on a Monopoly board|40|🎲|How many spaces are around a Monopoly board?', 'Dots on a dice|21|🎲|How many dots are on a normal dice, all sides added up?',
  'Teeth in an adult (with wisdom teeth)|32|🦷|How many teeth does an adult have, with wisdom teeth?', 'Stars on the EU flag|12|⭐|How many stars are on the European Union flag?',
  'Days in a leap year|366|📅|How many days are in a leap year?', 'Bones in the neck|7|🦒|How many bones (vertebrae) are in a human neck?',
  'Squares on a Scrabble board|225|🔤|How many squares are on a Scrabble board?', 'Players on a rugby union team|15|🏉|How many players does a rugby union team have on the field?']},

{id: 'space', name: 'Space Sizes', icon: '🪐', cmp: 'Which is bigger across?', est: 'How wide is {n}, in kilometres?', unit: 'km', fmt: 'km', min: 1.15,
 note: 'Diameter in kilometres.',
 items: ['The Sun|1392700|☀️', 'Jupiter|139820', 'Saturn|116460', 'Uranus|50724', 'Neptune|49244', 'Earth|12742|🌍', 'Venus|12104',
  'Mars|6779', 'Mercury|4879', 'The Moon|3475|🌕', 'Pluto|2377', 'Ganymede (Jupiter\'s biggest moon)|5268|🌑', 'Europa (a moon of Jupiter)|3122|🌑',
  'Ceres (dwarf planet in the asteroid belt)|940|🪨']},

{id: 'film', name: 'Movie Lengths', icon: '🎬', cmp: 'Which movie is longer?', est: 'How long is {n}, in minutes?', unit: 'min', fmt: 'min', min: 1.1,
 note: 'Running time of the cinema version, in minutes.',
 items: ['Titanic|194', 'Avatar|162', 'The Lion King (1994)|88', 'Toy Story|81', 'Frozen|102', 'Avengers: Endgame|181', 'The Godfather|175',
  'Jurassic Park|127', 'Star Wars (1977)|121', 'Finding Nemo|100', 'Shrek|90', 'The Dark Knight|152', 'Forrest Gump|142', 'Back to the Future|116',
  'Home Alone|103', 'The Return of the King|201', 'Spirited Away|125', 'Inception|148', 'Oppenheimer|180', 'Up|96', 'Gone with the Wind|238']},

{id: 'age', name: 'Famous Lives', icon: '⏳', cmp: 'Who lived longer?', est: 'How old was {n} when they died?', unit: 'years old', fmt: 'age', min: 1.12,
 note: 'Age when they died.',
 items: ['Mozart|35', 'Albert Einstein|76', 'Elvis Presley|42', 'Michael Jackson|50', 'William Shakespeare|52', 'Queen Elizabeth II|96',
  'Abraham Lincoln|56', 'Isaac Newton|84', 'Napoleon|51', 'John Lennon|40', 'Charles Darwin|73', 'Martin Luther King Jr.|39', 'Pablo Picasso|91',
  'Vincent van Gogh|37', 'Leonardo da Vinci|67', 'Nelson Mandela|95', 'Freddie Mercury|45', 'Walt Disney|65', 'Jane Austen|41', 'Mark Twain|74',
  'Bruce Lee|32', 'Mahatma Gandhi|78', 'Queen Victoria|81']}
];

/* city positions for the flight distances (latitude, longitude) */
window.BP_CITIES = {
  'London': [51.507, -0.128], 'Paris': [48.857, 2.352], 'New York': [40.713, -74.006], 'Los Angeles': [34.052, -118.244],
  'Tokyo': [35.690, 139.692], 'Sydney': [-33.869, 151.209], 'Rome': [41.903, 12.496], 'Cairo': [30.044, 31.236], 'Cape Town': [-33.925, 18.424],
  'Moscow': [55.756, 37.617], 'Beijing': [39.904, 116.407], 'Rio de Janeiro': [-22.907, -43.173], 'Buenos Aires': [-34.604, -58.382],
  'Toronto': [43.653, -79.383], 'Mexico City': [19.433, -99.133], 'Mumbai': [19.076, 72.878], 'Dubai': [25.205, 55.271], 'Singapore': [1.352, 103.820],
  'Bangkok': [13.756, 100.502], 'Madrid': [40.417, -3.704], 'Berlin': [52.520, 13.405], 'Reykjavik': [64.147, -21.942], 'Honolulu': [21.307, -157.858],
  'Chicago': [41.878, -87.630], 'Istanbul': [41.008, 28.978]
};
