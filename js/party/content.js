/* Party Games: everything that gets read out. All written for this game. Trivia Showdown takes its questions from js/classictrivia-data.js and js/geotrivia-data.js.
   A line that starts with ! is a bit cheeky: it only shows up when the host turns "Family friendly" off. */
window.PGC = {
/* topic | true fact with ___ | the real answer; other spellings that also count as the real answer | made-up answers the game can use */
TOPICS: {a: 'Animals', h: 'History', w: 'Weird world', s: 'Science and words', p: 'Famous stuff'},
FACTS: `
a|A group of flamingos is called a ___.|flamboyance|pinkness|wobble|ballet
a|Wombats are the only animals known to make poop shaped like ___.|cubes;cube;a cube;dice;squares|little pears|stars|rugby balls
a|A group of owls is called a ___.|parliament|midnight|stare|committee
a|An octopus has three ___.|hearts;heart|stomachs|best friends|noses
a|Sea otters sometimes hold ___ while they sleep so they don't drift apart.|hands;hand;paws|a rock|seaweed rope|their breath
a|A penguin at Edinburgh Zoo has an official rank in the Norwegian ___.|army;kings guard;the army;military|post office|royal choir|coast guard
a|Butterflies taste things with their ___.|feet;foot;legs|wings|eyelashes|elbows
a|Researchers found that cows are calmer when they are next to their ___.|best friend;best friends;friend;friends|reflection|favourite bucket|farmer's radio
a|A male gentoo penguin wins over his partner by giving her a ___.|pebble;stone;rock;a stone|fish head|feather|long bow
a|The tongue of a blue whale can weigh as much as an ___.|elephant;an elephant|ice cream truck|upright piano|orca
a|The pupils of a goat's eyes are shaped like ___.|rectangles;rectangle;a rectangle|hearts|triangles|question marks
a|In winter, a reindeer's eyes change colour from gold to ___.|blue|bright red|silver|green
a|A group of porcupines is called a ___.|prickle|ouch|pincushion|needlework
a|A group of pugs is called a ___.|grumble|wheeze|cushion|snort
a|A group of ferrets is called a ___.|business|sock drawer|wiggle|noodle
a|A group of jellyfish is called a ___.|smack|wobble|sandwich|sting
a|A group of rhinos is called a ___.|crash|stampede|tank|thunder
a|A baby puffin is called a ___.|puffling|puffet|muffin|puffkin
a|A baby hedgehog is called a ___.|hoglet|hedgeling|spikelet|prickler
a|When it's in danger, the horned lizard can squirt ___ out of its eyes.|blood|hot sauce|purple ink|stinky tears
a|In 1932, the Australian army went to war against ___, and lost.|emus;emu;birds|kangaroos|rabbits|one very big crocodile
a|Under all that white fur, a polar bear's skin is ___.|black|bright pink|striped|see-through
a|A sloth climbs down from its tree about once a week, just to ___.|poop;poo;go to the toilet;go to the bathroom|stretch its legs|visit its mother|drink
a|Farmers in Kenya keep elephants away from their crops with fences made of ___.|beehives;bees;bee hives|old mirrors|chilli peppers and string|car horns
a|New Zealand's kakapo is the only ___ in the world that can't fly.|parrot|owl|bat|duck
a|Dolphins call out to each other using ___.|names;name;their names;whistles|rude words|clapping|rhymes
a|For about 20 years, the honorary mayor of Talkeetna, Alaska was a ___.|cat|snowman|moose|retired clown
a|Lobsters pee out of their ___.|faces;face;heads;head;eyes|tails|left claw|knees
a|Hippos ooze a natural sunscreen that is coloured ___.|red;pink;reddish|green|bright blue|orange
a|Baby flamingos are born ___.|grey;gray;white|spotty|bald|bright orange
h|In 1919, a street in Boston was wrecked by a giant wave of ___.|molasses;syrup;treacle|beer|baked beans|clam chowder
h|In 1923, jockey Frank Hayes won a horse race even though he was ___.|dead|asleep|facing backwards|riding a cow
h|In 1518, hundreds of people in the city of Strasbourg couldn't stop ___.|dancing;dance|laughing|sneezing|barking
h|Before alarm clocks were common, a woman in London woke people up by shooting ___ at their windows.|peas;dried peas;pea|snowballs|tiny arrows|marbles
h|In the 1830s, ketchup was sold as ___.|medicine;a medicine|shampoo|red paint|bait for fishing
h|The ancient Romans whitened their clothes with ___.|urine;pee;wee|goat's milk|crushed teeth|vinegar and snow
h|Abraham Lincoln has a place in the National ___ Hall of Fame.|wrestling|bowling|pancake|beard
h|The shortest war in history, in 1896, lasted about 40 ___.|minutes;minute|hours|seconds|sneezes
h|At the first modern Olympics in 1896, the winners' medals were made of ___.|silver|chocolate|wood|marble
h|From 1900 to 1920, you could win an Olympic medal in ___.|tug of war;tug-of-war|sack racing|juggling|hide and seek
h|After Australia's prime minister Harold Holt vanished while swimming in the sea, Melbourne named a ___ after him.|swimming pool;pool;swimming centre;swim centre|shark|lighthouse|life jacket
h|When the first men on the Moon came home, they had to fill in a ___.|customs form;customs declaration;form|complaints card|parking ticket|dream diary
h|In 1971, an astronaut played ___ on the Moon.|golf|the trumpet|frisbee|hopscotch
h|In 1325, two Italian cities went to war, and the story says it was over a stolen ___.|bucket;wooden bucket|meatball recipe|church bell|goat
h|A famous story says that Napoleon once had to run away from a crowd of angry ___.|rabbits;bunnies;rabbit|geese|bakers|choirboys
h|When he was 11, Benjamin Franklin invented an early kind of ___.|swim fins;flippers;fins;swimming fins;swimming flippers|yo-yo|sandwich toaster|whoopee cushion
h|A surprising number of Christmas cards in the 1800s had pictures of ___ on them.|dead birds;dead bird;dead robins|angry cows|empty chairs|teeth
h|For hundreds of years, most carrots were ___.|purple|used as candles|poisonous|bright blue
h|In the 1200s, the Tower of London had a pet that went fishing in the river Thames. It was a ___.|polar bear;bear|giant otter|swan in a hat|lion
h|In the 1930s, some city families hung their babies outside the ___ in cages.|window;windows|bakery|butcher's shop|train
h|In the 1950s, the US drew up a secret plan to set off a nuclear bomb on the ___.|moon|north pole|bottom of the sea|town of Las Vegas
h|In the 1960s, the CIA spent millions trying to turn a ___ into a spy.|cat;a cat|vacuum cleaner|parrot|garden gnome
h|In the Second World War, the US tested bombs filled with live ___.|bats;bat|bees|skunks|chickens
h|In 1974, the first thing ever sold with a barcode was a pack of ___.|chewing gum;gum|toilet paper|batteries|frozen peas
h|In the 1904 Olympic marathon, the first man to cross the finish line had done part of it in a ___.|car;automobile|wheelbarrow|rowing boat|horse costume
h|The man who invented the Pringles can had some of his ashes buried in a ___.|pringles can;pringles tube;pringle can|potato field|biscuit tin|tennis ball tube
h|Nintendo started in 1889 as a company that made ___.|playing cards;cards|kimonos|wooden trains|noodles
h|Play-Doh was first sold as something for cleaning ___.|wallpaper;walls|horses|false teeth|piano keys
h|Bubble wrap was first meant to be ___.|wallpaper|a raincoat|a mattress for cats|a musical instrument
h|The microwave oven was invented after a scientist's ___ melted in his pocket.|chocolate bar;candy bar;chocolate;candy;peanut bar|comb|cheese sandwich|spare crayons
h|Before it made sports cars, Lamborghini made ___.|tractors;tractor|pasta machines|prams|church bells
h|Long before mobile phones, the company Nokia made ___.|toilet paper;paper;rubber boots;boots|sleds|pickled fish|accordions
w|In Switzerland, it's against the law to own just one ___.|guinea pig;guinea pigs|cuckoo clock|ski|goldfish-sized bathtub
w|The national animal of Scotland is the ___.|unicorn|highland cow|haggis|otter
w|Finland holds a world championship in carrying your ___.|wife;wives;partner|grandmother|fridge|own bodyweight in fish
w|Every year in Gloucestershire, England, people throw themselves down a steep hill to chase a ___.|cheese;wheel of cheese;cheese wheel|greased pig|barrel of cider|runaway pram
w|Every August in Buñol, Spain, thousands of people throw ___ at each other.|tomatoes;tomato|custard|wet socks|old bread
w|In Japan, a very popular Christmas dinner is ___.|kfc;fried chicken;kentucky fried chicken|cold pizza|instant noodles|a boiled egg with a hat
w|In Finland, the price of a speeding ticket depends on your ___.|income;salary;pay;wage;wealth;earnings|age|haircut|star sign
w|There is a village in Norway called ___, and in winter it freezes over.|hell|oops|bathroom|nope
w|Lake Hillier in Australia is bright ___.|pink|orange|purple|white like milk
w|Canada has more ___ than all other countries put together.|lakes;lake|dentists|maple trees|hockey pucks
w|Once a year, the Thai city of Lopburi puts on a huge buffet for its ___.|monkeys;monkey|ghosts|taxi drivers|cats
w|Iceland's phone book puts people in order by their ___.|first name;first names;given name;given names|shoe size|street number|nickname
w|On the island of La Gomera, people can talk across the valleys by ___.|whistling;whistle|banging pots|yodelling|waving flags
w|On Christmas Island, there are special bridges just for ___.|crabs;red crabs;crab|santa claus|snails|jogging tourists
w|In summer, the Eiffel Tower gets about 15 centimetres ___.|taller;higher|narrower|closer to London|deeper
w|In France, with special permission, you can marry someone who is ___.|dead|a cartoon|already your wife|invisible
w|The small country of Bhutan measures its Gross National ___.|happiness|sandwich|bedtime|snoring
w|In 2005, the city of Rome banned round ___.|fishbowls;fish bowls;goldfish bowls;fishbowl|pizzas on Sundays|sunglasses|doorbells
w|The official state sport of Maryland is ___.|jousting|cup stacking|crab racing|arm wrestling
w|The village of Rabbit Hash, Kentucky keeps electing a ___ as mayor.|dog;dogs|rabbit|ten-year-old|scarecrow
w|There is a road in Lancaster, California that ___ when you drive over it.|plays music;sings;plays a song;makes music|giggles|glows green|smells of bread
w|Singapore is famous for banning the sale of ___.|chewing gum;gum|whistles|yellow umbrellas|left-handed scissors
w|In the Welsh village of Llanwrtyd Wells, people race each other through a muddy ___ with snorkels on.|bog;ditch;swamp;trench|car wash|cellar|wedding tent
w|Every year in the English village of Willaston, people compete to charm ___ out of the ground.|worms;worm;earthworms|moles|potatoes|buried treasure
w|In Finland, people travel from all over the world to win the championship in ___.|air guitar;playing air guitar|staring at paint|loud snoring|snowball knitting
w|There is a real sport where you go up a mountain or under water and do some ___.|ironing|hoovering|homework|tooth brushing
w|There is a real sport that mixes boxing with ___.|chess|ballet|baking|karaoke
w|England has a world championship where people wrestle with their ___.|toes;toe;big toe;feet|moustaches|bagpipes|bellies tied together
w|The world's most stolen food is ___.|cheese|chips|grapes|ketchup packets
!w|There is a small town in Newfoundland, Canada called ___.|dildo|fartville|bumbottom|nipple harbour
s|Bananas are berries, but ___ are not.|strawberries;strawberry;raspberries|grapes|tomatoes|blue ones
s|Newborn babies don't have bony ___ yet.|kneecaps;knee caps;kneecap;knees|elbows|opinions|chins
s|You are about one centimetre taller in the ___.|morning;mornings|bath|dark|countryside
s|The smallest bone in your body is in your ___.|ear;ears;middle ear|little toe|nose|belly button
s|On the planet Venus, a ___ is longer than a year.|day|sneeze|month|weekend
s|Astronauts say that space smells a bit like ___.|burnt steak;steak;burnt meat;seared steak;gunpowder;hot metal;metal|old library books|toothpaste|wet dog
s|Hippopotomonstrosesquippedaliophobia is the fear of ___.|long words;long word;big words|fat hippos|square feet|spelling tests
s|Arachibutyrophobia is the fear of ___ sticking to the roof of your mouth.|peanut butter|spiders|toffee|your own tongue
s|The little plastic tip on a shoelace is called an ___.|aglet|endlet|orbit|eyelid
s|The dot on top of a small letter i is called a ___.|tittle|dotlet|hat|speck
s|The lovely smell after it rains is called ___.|petrichor|puddlescent|drizzlemint|mudfume
s|The # sign has a secret proper name. It is the ___.|octothorpe|crosshatchet|noughtgate|tictacle
s|In 1957, the BBC fooled people with a film about ___ growing on trees.|spaghetti;pasta|sausages|marshmallows|teacups
s|Apples float because a quarter of every apple is ___.|air|sugar|sadness|foam
s|There is a giant storm at Saturn's north pole in the shape of a ___.|hexagon|banana|smiley face|corkscrew
s|There is a faraway planet where it rains sideways, and the rain is made of ___.|glass|diamonds|hot gravy|soap
s|Fortune cookies most likely come from ___.|japan|Mexico|a prison in Ohio|Norway
s|Froot Loops come in lots of colours, and every colour tastes ___.|the same;same|slightly of fish|better backwards|like yellow
s|After a few weeks in space, astronauts are a little bit ___.|taller|purple|ruder|better at singing
s|A snap of the pistol shrimp's claw makes a bubble that is, for a moment, almost as hot as the ___.|sun;suns surface;surface of the sun|inside of a volcano|world's spiciest chilli|deck of a steamship
s|A small fluffy cloud can weigh as much as 100 ___.|elephants;elephant|ping-pong balls|apples|grandpas
p|Barbie's full name is Barbara Millicent ___.|roberts|Dollworth|Malibu|Plastico
p|When Mr. Potato Head first went on sale, you had to bring your own ___.|potato;real potato;potatoes;vegetable|glue|moustache|batteries
p|Nicolas Cage bought a ___ and later had to give it back to Mongolia.|dinosaur skull;dinosaur;t rex skull;dinosaur head;skull|haunted yacht|flying carpet|camel named Kevin
p|Singer Ed Sheeran loves ___ so much that he has a tattoo of it.|ketchup;heinz ketchup;tomato ketchup|mashed potato|his own guitar case|the number 7 bus
p|Chewbacca's voice in Star Wars was made partly from the sounds of a ___.|bear;bears;black bear|broken tuba|hungry cow|vacuum cleaner
p|In the film Psycho, the blood in the shower was really ___.|chocolate syrup;chocolate sauce;chocolate|raspberry jam|soy sauce|beetroot soup
p|The very first video on YouTube is a man at the zoo talking about ___.|elephants;elephant|his ex-girlfriend|penguin feet|ice cream prices
p|In 2014, a man asked the internet for 10 dollars to make a ___, and got 55,000.|potato salad;salad|grilled cheese|snowman|hat for his cat
p|In his first game, Mario wasn't called Mario. He was called ___.|jumpman;jump man|Barrel Bob|Captain Pipe|Pizza Boy
p|The Creeper in Minecraft was made by accident when its maker tried to build a ___.|pig;a pig|cactus|door|zombie dog
p|Scooby-Doo's full first name is ___.|scoobert|Scoobington|Scoobadiah|Kevin
p|Cookie Monster once said that his real first name is ___.|sid;sidney|Crumbert|Oatis|Gary
p|The man on the Monopoly box is called Rich Uncle ___.|pennybags|Moneyworth|Bankley|Dollarton
p|In 2004, somebody paid 28,000 dollars for a ten-year-old ___ because it seemed to have a face on it.|grilled cheese sandwich;grilled cheese;sandwich;toastie;cheese sandwich;toast|bath mat|bar of soap|baked potato
p|In 2024, a ___ taped to a wall was sold for 6.2 million dollars.|banana|sock|five-dollar bill|fried egg
p|In 2006, Star Trek actor William Shatner sold his own ___ for 25,000 dollars.|kidney stone|wig|toenails|laugh, on a tape
p|Roy Sullivan was hit by lightning seven times. His job was park ___.|ranger|sweeper|bench painter|ice cream man
p|Cawker City, Kansas is proud of its giant ball of ___.|twine;string|hair|chewing gum|socks
p|Daniel Radcliffe wore the same clothes every day for months to annoy the ___.|photographers;paparazzi;press|director|laundry lady|owls
p|The inventor of Pac-Man said the shape came to him while he was looking at a ___.|pizza;a pizza|yawning dog|moon|door hinge
`,

/* Who's the Faker, played for real in one room. h = hands up, p = point at someone, f = hold up fingers, m = make a face */
DO: `
h|Raise your hand if you have eaten something off the floor this month.
h|Raise your hand if you have pretended not to see someone you know.
h|Raise your hand if you sing in the shower.
h|Raise your hand if you have blamed a fart on someone else.
h|Raise your hand if you are scared of spiders.
h|Raise your hand if you have cried at a cartoon.
h|Raise your hand if you have walked into a glass door.
h|Raise your hand if you have worn the same socks two days in a row.
h|Raise your hand if you have ever fallen asleep in a cinema.
h|Raise your hand if you like pineapple on pizza.
h|Raise your hand if you talk to animals in a silly voice.
h|Raise your hand if you have waved back at someone who wasn't waving at you.
h|Raise your hand if you have laughed so much that a drink came out of your nose.
h|Raise your hand if you have a snack hidden somewhere.
h|Raise your hand if you still sleep with a stuffed animal, or would like to.
h|Raise your hand if you have sent a message to the wrong person.
h|Raise your hand if you have ever got lost in a shop.
h|Raise your hand if you would eat a bug for 100 dollars.
h|Raise your hand if you have pretended to be ill to stay home.
h|Raise your hand if you believe in ghosts.
h|Raise your hand if you have forgotten someone's name while talking to them.
h|Raise your hand if you have clapped when a plane landed.
!h|Raise your hand if you have peed in a swimming pool.
!h|Raise your hand if you have stalked an ex online this year.
!h|Raise your hand if you have kissed someone and regretted it the same night.
p|Point at the person who would survive the longest on a desert island.
p|Point at the person who takes the longest in the bathroom.
p|Point at the person you would call if you had to hide something.
p|Point at the person who would be the worst babysitter.
p|Point at the person with the best hair today.
p|Point at the person who would cry first in a scary film.
p|Point at the person who would get lost with a map in their hand.
p|Point at the person who would eat the last slice without asking.
p|Point at the person who would win a dance battle.
p|Point at the person who tells the longest stories.
p|Point at the person who would laugh at a funeral.
p|Point at the person who would be the best teacher.
p|Point at the person who snores the loudest, you think.
p|Point at the person who would make friends with a bear.
p|Point at the person who is most like a cat.
p|Point at the person who would forget their own birthday.
!p|Point at the person who is the best kisser, you guess.
!p|Point at the person who would be thrown out of a bar first.
f|Hold up fingers: how many cups of coffee or tea do you drink in a day?
f|Hold up fingers: how many pillows do you sleep with?
f|Hold up fingers: how many times have you moved house?
f|Hold up fingers: how many slices of pizza can you eat?
f|Hold up fingers: how many days could you live without your phone?
f|Hold up fingers: how many alarms do you set in the morning?
f|Hold up fingers: how many pets have you had?
f|Hold up fingers: how many songs could you sing all the way through right now?
f|Hold up fingers: how many times have you looked at your phone this hour?
f|Hold up fingers: how good a driver are you, or would you be, out of 10?
f|Hold up fingers: how many pairs of shoes do you really need?
f|Hold up fingers: how brave are you, out of 10?
f|Hold up fingers: how clean is your room right now, out of 10?
!f|Hold up fingers: how many people in this room have you had a crush on?
!f|Hold up fingers: how was your worst date ever, out of 10?
m|Make the face you make when somebody takes your parking spot.
m|Make the face you make when you smell bad milk.
m|Make the face of a goat that has just heard bad news.
m|Make the face you make when a baby stares at you.
m|Make the face you make when you get socks for your birthday.
m|Make the face of someone holding in a sneeze.
m|Make the face you make in a passport photo.
m|Make the face of a fish that has forgotten something.
m|Make the face you make when your phone is at one percent.
m|Make the face you make when you step in something wet with socks on.
m|Make the face of a very proud chicken.
m|Make the face you make when the food you ordered walks past to another table.
`,
DOKIND: {h: ['Hands up', 'Everyone else is about to raise a hand, or keep it down.'], p: ['Point', 'Everyone else is about to point at someone in the room.'], f: ['Fingers', 'Everyone else is about to hold up some fingers, 0 to 10.'], m: ['Make a face', 'Everyone else is about to make a face.']},
/* Who's the Faker, typed on the phone (also works on a video call): what everybody gets | what the faker gets | what robots say | what a robot faker says */
TYPE: `
How many hours do you like to sleep?|How many biscuits could you eat in a row?|8;9;7;10;8 and a half|6;14;9;20
What is a good present for a grandmother?|What would you take to a desert island?|Slippers;A photo of me;Flowers;A teapot;A warm blanket|A knife;A good book;Chocolate
Name something you'd find in a kitchen.|Name something you could use as a weapon against a zombie.|Spoon;Toaster;Fridge;Oven glove;Salt|Frying pan;Rolling pin;A chair
Name an animal you'd like as a pet.|Name an animal that would be a terrible driver.|Dog;Red panda;Otter;Parrot;Pony|Goose;Giraffe;Goldfish
Name a food you could eat every day.|Name a food that is messy to eat.|Pasta;Pizza;Toast;Rice;Cheese|Tacos;Ribs;Spaghetti
How old were you when you learned to ride a bike?|How old were you when you stopped believing in magic?|5;6;4;7;8|11;9;I still do;10
Name something people do at a party.|Name something people do when they are bored.|Dance;Drink;Sing badly;Eat crisps;Play games|Yawn;Look at their phone;Eat snacks
Name a reason to be late for work.|Name a reason to leave a party early.|Traffic;I overslept;The bus;Flat tyre;Lost my keys|I'm tired;The babysitter called;My ex is here
What would you buy with a million dollars?|What do you want for your next birthday?|A house;An island;A castle;A fast car;A boat|A cake;New shoes;A watch
Name a place where you must be quiet.|Name a place where you wouldn't want to meet your boss.|Library;Church;Cinema;Museum;Hospital|The sauna;A job interview;The beach
What is something you always lose?|What is something you'd never lend to anyone?|Keys;Socks;My phone;Pens;The remote|My toothbrush;My car;My phone
Name a job that is harder than it looks.|Name a job you would never want.|Teacher;Waiter;Baker;Nurse;Clown|Dentist;Toilet cleaner;Lion tamer
Name something that is better when it's cold.|Name something you'd find in a fridge.|Lemonade;Water;Ice cream;Watermelon;Pizza, honestly|Butter;Milk;Old lettuce
What do you shout when you stub your toe?|What do you shout when your team wins?|Ouch!;Aaargh!;Who put that there?!;Owww;Not again!|Yes!;Woohoo!;Come on!
Name something people do in a car.|Name something people do in the bathroom.|Sing;Drive;Honk;Complain;Argue about the map|Look in the mirror;Read;Sing
Name something round.|Name something you can throw.|A wheel;The moon;A pizza;A plate;A coin|A ball;A frisbee;A party
How many times a day do you look in the mirror?|How many times a day do you say sorry?|4;3;6;2;10|1;12;Never;5
Name something you'd see at a wedding.|Name something you'd see at a circus.|A cake;A bride;Flowers;Crying uncle;Rings|A clown;A tent;People falling over
What would you say to an alien?|What would you say to a burglar?|Welcome to Earth;Nice ship;Take me with you;Do you have wifi?;Hello?|Please leave;Who are you?;Take the sofa
Name something soft.|Name something you could sleep on in an emergency.|A pillow;A kitten;A cloud;A blanket;Cotton wool|A sofa;The carpet;A pile of coats
What makes a good neighbour?|What makes a good dog?|Being quiet;Lending me sugar;Friendly;Not using a drill;Says hello|Loyal;Doesn't bark;Likes me
Name something you do every morning.|Name something you do before a long trip.|Brush my teeth;Coffee;Shower;Snooze;Get dressed|Pack;Go to the toilet;Check my passport
Name something that smells good.|Name something you'd find in a garden.|Fresh bread;Coffee;Roses;Clean sheets;Vanilla|Grass;Roses;A shed
What is a good name for a goldfish?|What is a good name for a pirate?|Bubbles;Goldie;Finn;Splash;Kevin|Captain Hook;One-eyed Jim;Blackbeard
Name something you put on bread.|Name something sticky.|Butter;Cheese;Jam;Peanut butter;Ham|Honey;Jam;Glue
Name something people collect.|Name something you'd find in an attic.|Stamps;Coins;Football cards;Shells;Vinyl records|Old photos;Boxes;Dust
How much money would you need to eat a worm?|How much money do you spend on lunch?|100 dollars;1,000 dollars;50 dollars;A million;500|10 dollars;Too much;8 dollars
Name something that makes a baby cry.|Name something that makes you angry.|Being hungry;A loud noise;No nap;A wet nappy;Losing its toy|Slow wifi;Loud chewing;Traffic
Name a song everybody knows.|Name a song you'd sing at karaoke.|Happy Birthday;Jingle Bells;Twinkle Twinkle;Baby Shark;The alphabet song|Dancing Queen;Bohemian Rhapsody;Wonderwall
What do people do on the first day of a holiday?|What do people do on a rainy Sunday?|Unpack;Go to the beach;Find the hotel;Swim;Get sunburnt|Watch films;Stay in bed;Bake
What is the worst thing to step on?|What is the worst thing to find in your soup?|A toy brick;Dog poo;A plug;A snail;A nail|A hair;A fly;A plaster
Name something you'd hear on a farm.|Name something you'd hear at three in the morning.|Moo;A tractor;A rooster;Oink;Sheep|A cat fight;Snoring;Drunk people
What is a good excuse for not doing your homework?|What is a good excuse for being naked in public?|The dog ate it;I was ill;My printer broke;I forgot;The internet was down|It's art;I lost a bet;My towel fell
Name something you'd need for camping.|Name something you'd need to rob a bank.|A tent;Sleeping bag;Bug spray;A torch;Marshmallows|A mask;Rope;A fast car
Name something tall.|Name something you'd be scared to climb.|A giraffe;A tower;A tree;A basketball player;A skyscraper|A mountain;A crane;A wobbly ladder
What would a dog say if it could talk?|What would your best friend say about you?|Throw the ball!;Are you eating that?;I love you;Walk? Walk?;Squirrel!|Always late;Very funny;Eats too much
!Name something you'd find in a bedroom.|Name something you'd hide from your parents.|A bed;Pillows;A lamp;Dirty socks;Handcuffs|My diary;Bad grades;A tattoo
!What is a good reason to break up with someone?|What is a good reason to move to another country?|Cheating;They snore;No spark;They hate dogs;Rude to waiters|Better weather;A new job;The food
!What is the first thing you notice about a person you like?|What is the first thing you'd steal in a museum?|Eyes;The smile;Hair;Their laugh;Shoes|A crown;Something shiny;The big painting
`,
/* Finish the Joke */
JOKES: `
The worst thing to say to a police officer who stops you.
A terrible name for a baby.
A terrible name for a boat.
What the dog is really thinking.
The real reason dinosaurs died out.
Something you should never say at a wedding.
Something you should never say on a first date.
The least scary ghost only ever says: ___
The worst flavour of ice cream.
A bad thing to hear from your pilot.
A bad thing to hear from your dentist.
A bad thing to hear from your surgeon as you fall asleep.
The worst superpower.
The rejected eighth dwarf in Snow White.
What aliens will say after one day on Earth.
The secret ingredient in Grandma's soup.
A terrible slogan for a restaurant.
A terrible slogan for an airline.
The title of the most boring book in the world.
What Santa does on the 26th of December.
The worst thing to find in your shoe.
A sign you have been playing games for too long.
What the cat has been planning all these years.
The worst thing to shout in a library.
The worst thing to shout in a lift full of people.
A new Olympic sport that should not exist.
The real reason the chicken crossed the road.
What is inside a black hole?
The worst prize to win on a game show.
A bad thing to put on your CV.
The last line of the worst love song ever.
What a snowman is afraid of.
What the moon thinks about us.
What fish say when we're not listening.
A new rule for tonight's party.
The worst thing about being a vampire.
The worst thing about being a king.
What a horse would post online.
How to get out of doing the dishes.
An honest name for Monday.
What is really in a hot dog?
A bad place to fall asleep.
The first thing a time traveller from the year 3000 will ask.
A bad reason to call 911.
The worst theme for a birthday party.
A very bad idea for a tattoo.
Something you'd find in a wizard's bathroom.
What the teacher does during the summer.
The worst way to say hello.
A surprising use for mashed potato.
If toilets could talk, they would say: ___
A bad name for a hospital.
A bad name for a hair salon.
The worst thing to whisper to a stranger.
What is written on the back of the Moon?
The headline of tomorrow's newspaper.
A new smell for a scented candle that nobody will buy.
A warning label that should come with your best friend.
What a pirate is embarrassed about.
How the world will really end.
The worst thing a parrot could learn to say.
The worst thing about living in a castle.
Something you shouldn't do in a hot-air balloon.
The most useless invention of the year.
What the lion at the zoo says about the visitors.
A bad thing to say after you break something expensive.
What penguins do at night.
The strangest thing to find in a birthday cake.
What a robot dreams about.
The secret behind Mona Lisa's smile.
The worst item on a school lunch menu.
A bad last-minute Halloween costume.
Something a superhero would never admit.
The worst advice a fortune cookie could give you.
The worst thing to hear through the bathroom door.
What Bigfoot is really hiding from.
Why the last explorer never came back.
The worst thing to bring to a picnic.
What a grumpy cloud would say.
The name of a pop band made up of accountants.
The name of a gym for people who hate sport.
What your fridge says about you behind your back.
The worst way to win an argument.
What the tooth fairy does with all those teeth.
Why the goldfish is staring.
The worst thing to be allergic to.
What happens if you press the big red button.
The first line of a very bad horror story.
What a ghost does on its day off.
The best way to scare a burglar.
!A bad thing to say in bed.
!The worst thing to text your boss at 2 in the morning.
!The worst thing to wake up next to.
!A terrible name for a perfume.
!A line that will get you thrown out of a bar.
!What people really do in the office supply room.
!The worst thing to say while meeting your partner's parents.
!The title of a romantic film nobody asked for.
!The least sexy thing you can say in a sexy voice.
!Something you should never do naked.
`,
/* lines the robots tell (they are not very funny, and they know it) */
ROBOJOKES: `
Seventeen angry geese
Soup, but it's looking at you
My uncle Dave
Have you tried turning it off and on again?
A very small hat
More cheese
Free wifi
It was the cat
A sandwich with legs
Please hold, your call is important to us
Three raccoons in a coat
Just screaming
Warm milk and regret
Beep boop, that is illegal
The bill
A suspicious potato
Tax paperwork
Grandma, on a motorbike
Nothing. And that's the problem
Butter. Everywhere.
One wet sock
"Trust me, I'm a doctor"
A trombone at 4 in the morning
Crab
Error 404: joke not found
My mother was a toaster
Whatever is under the sofa
Another meeting
A haunted yoghurt
Gary
Socks and sandals
The other left
Bees, but polite
Oops
A discount parachute
`,
/* Most Likely To: "Who is most likely to ..." */
MOST: `
fall asleep at a party
become famous by accident
survive a zombie attack
get lost in their own neighbourhood
laugh at the wrong moment
talk their way out of a speeding ticket
adopt ten cats
forget why they walked into a room
win a hot dog eating contest
cry at a dog food advert
become president
join the circus
text back three days later
eat something that fell on the floor
start singing in the supermarket
buy something useless at three in the morning
get into an argument with a parrot
be late for their own wedding
move to another country next week
get banned from a zoo
burn water while cooking
make friends with a complete stranger on the bus
own a private island one day
believe a really silly lie
be a secret superhero
break something in a museum
trip over nothing
spend all their money on snacks
win the lottery and lose the ticket
scream the loudest on a roller coaster
name their child after a pizza
be the first to find out about everything
fight a goose
wear pyjamas all day
write a book about their own life
get stuck in a revolving door
dance like nobody is watching, while everybody is
have a room full of unopened packages
turn into a grumpy old person
send a message to the wrong group
be caught talking to themselves
do anything for a free T-shirt
ask a question that was answered one minute ago
get a silly tattoo
keep a plant alive for ten years
kill a plastic plant
become a teacher
plan a perfect crime and then tell everyone
pack five bags for a two-day trip
forget to pack underwear
be a spy
be chased by ducks
win an Oscar for being dramatic
be on their phone right now if this wasn't a game
sleep through an earthquake
lose at a game and ask for a rematch
start a cult by accident
read the instructions
never, ever read the instructions
have a whole conversation on mute
be the last one to leave the party
eat dessert before dinner
save the day
still know all the words of a song from ten years ago
bring up something embarrassing from years ago
put an empty carton back in the fridge
get scared by their own reflection
become best friends with their boss
go viral for something stupid
sell their friends for a sandwich
give the best hugs
win an argument they know they are wrong about
fall into a fountain
be mistaken for a famous person
run away from a butterfly
open a shop that sells only one thing
fix everything with tape
take 400 photos of their food
call their teacher or boss "Mum"
live in a tent by choice
hide during a scary film
wake up early for fun
be the first one to walk on Mars
eat the whole cake and blame the dog
!get thrown out of a bar tonight
!kiss a stranger tonight
!text their ex at midnight
!have the weirdest search history
!marry for money
!wake up in another city with no idea how
!flirt their way out of trouble
!have a secret second phone
!skinny dip in a hotel pool
!lie about how many people they have dated
`
};
