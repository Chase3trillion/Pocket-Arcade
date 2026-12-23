/* Science Quizzes. */
(() => {
const slug = s => s.toLowerCase().replace(/\(.*\)/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const EL = 'H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Cesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson'.split(',').map((x, i) => { const [s, n] = x.split(' '); return {s, n, z: i + 1}; });
const EA = {Aluminum: 'Aluminium', Sulfur: 'Sulphur', Cesium: 'Caesium'}, near = (e, T, f) => T.shuffle(EL.filter(o => o !== e && o.z < 100)).sort((a, b) => (b.n[0] === e.n[0]) - (a.n[0] === e.n[0])).slice(0, 3).map(f);
const COMMON = 'H He Li C N O F Ne Na Mg Al Si P S Cl Ar K Ca Ti Cr Mn Fe Co Ni Cu Zn As Br Kr Ag Sn I Xe Ba W Pt Au Hg Pb Rn Ra U Pu'.split(' ');
TQ.add('The periodic table', '', [
{id: 'elements', name: 'Every Element', g: '118', kind: 'list', cls: 'pt', mins: 12, ph: 'Type an element', data: EL.map(e => `${e.z} ${e.s}|${e.n}${EA[e.n] ? ';' + EA[e.n] : ''}`).join('\n'), desc: 'All 118 elements in 12 minutes. The symbols are there to help you, because we\u2019re not monsters.'},
{id: 'elements-20', name: 'The First 20 Elements', g: '1–20', kind: 'list', cls: 'pt', mins: 3, ph: 'Type an element', data: EL.slice(0, 20).map(e => `${e.z}|${e.n}`).join('\n'), desc: 'Hydrogen to calcium, with no symbols to help.'},
{id: 'symbols', name: 'Element Symbols', g: 'Fe', kn: 'Multiple choice', count: 20, n: 20, make: (r, T) => T.shuffle(COMMON).slice(0, 20).map(s => { const e = EL.find(x => x.s === s); return {q: s, ask: 'Which element is this?', a: e.n, w: near(e, T, o => o.n)}; }), desc: 'Twenty symbols. Watch out for the Latin ones.'},
{id: 'symbols-back', name: 'What\u2019s Its Symbol?', g: 'Pb?', kn: 'Multiple choice', count: 20, n: 20, make: (r, T) => T.shuffle(EL.slice(0, 94)).slice(0, 20).map(e => ({q: e.n, ask: 'What is its symbol?', a: e.s, w: T.shuffle(EL.filter(o => o !== e && o.s[0] === e.n[0])).concat(T.shuffle(EL.filter(o => o !== e))).slice(0, 3).map(o => o.s)})), desc: 'The other way round, and harder.'},
{id: 'element-or-not', name: 'Element or Made Up?', g: '⚛', kind: 'sort', ask: 'Is it a real element?', bins: ['Real element', 'Not an element'], n: 24, secs: 6, data: `Vibranium|1|!That one is from Marvel comics.
Kryptonite|1|!That one is Superman's problem.
Krypton|0
Adamantium|1|!Wolverine's claws, but not real.
Unobtanium|1|!A joke name, used in Avatar.
Mithril|1|!Middle-earth only.
Dilithium|1|!In Star Trek, it's a crystal that runs starships.
Bronze|1|!A mix of copper and tin.
Brass|1|!A mix of copper and zinc.
Steel|1|!Mostly iron with some carbon.
Californium|0
Einsteinium|0
Berkelium|0
Tennessine|0
Yttrium|0
Beskar|1|!Star Wars armour.
Hafnium|0
Pewter|1|!Mostly tin.
Promethium|0
Bismuth|0
Newtonium|1|!He got a unit, not an element.
Europium|0
Darwinium|1
Quartz|1|!A mineral: silicon and oxygen.
Osmium|0
Americium|0
Titanium|0
Ammonium|1|!An ion of nitrogen and hydrogen.
Francium|0
Polonium|0
Germanium|0
Diamond|1|!Just carbon.
Neptunium|0
Asbestos|1|!A group of minerals.`},
{id: 'element-uses', name: 'Guess the Element', g: '🔋', kind: 'pairs', k: 5, n: 14, ask: 'Which element?', data: `Makes party balloons float|Helium
Liquid metal once used in thermometers|Mercury
The metal in table salt|Sodium
Added to swimming pools to kill germs|Chlorine
Makes your bones hard|Calcium
The filament in old light bulbs|Tungsten
In your phone's rechargeable battery|Lithium
What diamonds and pencil "lead" are made of|Carbon
Carries oxygen in your blood|Iron
Most of the air you breathe|Nitrogen
Glowing red shop signs|Neon
Computer chips are made of it|Silicon
Heavy metal that blocks X-rays|Lead
Fuel for nuclear power stations|Uranium
The Statue of Liberty's skin|Copper
Coats steel to stop it rusting|Zinc
Famously found in bananas|Potassium
Drinks cans|Aluminum
Fuel of the Sun|Hydrogen
In toothpaste, to protect your teeth|Fluorine
The heads of matchboxes: the striking strip|Phosphorus
Old Victorian poison|Arsenic`.replace('The heads of matchboxes: the striking strip', 'On the striking strip of a matchbox')}
]);
const PL = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Moon', 'Io', 'Europa', 'Titan', 'Ceres'];
TQ.add('Space', '', [
{id: 'planets-order', name: 'Planets From the Sun', g: '☉→', kind: 'order', from: 'closest to the Sun', to: 'furthest', n: 8, data: 'Mercury|1|58 million km\nVenus|2|108 million km\nEarth|3|150 million km\nMars|4|228 million km\nJupiter|5|778 million km\nSaturn|6|1.4 billion km\nUranus|7|2.9 billion km\nNeptune|8|4.5 billion km', saylate: 'is further out'},
{id: 'planets-size', name: 'Planets by Size', g: '●•', kind: 'order', from: 'smallest', to: 'biggest', n: 8, data: 'Mercury|4.9|4,900 km across\nMars|6.8|6,800 km\nVenus|12.1|12,100 km\nEarth|12.7|12,700 km\nNeptune|49.2|49,200 km\nUranus|50.7|50,700 km\nSaturn|116|116,500 km\nJupiter|140|139,800 km', saylate: 'is bigger'},
{id: 'space-pics', name: 'Worlds by Picture', pic: 'sp-jupiter', kind: 'pairs', k: 4, n: 14, ask: 'Which world is this?', pairs: PL.map(a => ({q: '@sp-' + slug(a), a: a === 'Moon' ? 'The Moon' : a})), desc: 'Planets, moons and dwarf planets, straight from the telescopes and probes.'},
{id: 'space', name: 'Space Quiz', g: '🚀', data: `Which planet has the most moons?|Saturn|Jupiter|Uranus|Neptune
Which planet is the hottest?|Venus|Mercury|Mars|Jupiter
What is the closest star to Earth?|The Sun|Proxima Centauri|Sirius|Polaris
What galaxy do we live in?|The Milky Way|Andromeda|The Whirlpool|The Sombrero
About how long does sunlight take to reach Earth?|8 minutes|8 seconds|1 hour|1 day
Which planet spins on its side?|Uranus|Neptune|Saturn|Venus
What is Jupiter's Great Red Spot?|A storm|A crater|A volcano|A moon's shadow
Which was the first artificial satellite?|Sputnik 1|Explorer 1|Vostok 1|Telstar
What was the first living creature to orbit Earth?|A dog called Laika|A chimp called Ham|A cat called Félicette|A mouse called Albert
Where is the biggest volcano in the solar system?|Mars|Venus|Io|Earth
Which telescope launched on Christmas Day 2021?|James Webb|Hubble|Kepler|Spitzer
What is a group of stars making a picture called?|A constellation|A galaxy|A nebula|A cluster
How many people have walked on the Moon?|12|2|6|24
What do we call a star that has exploded?|A supernova|A pulsar|A quasar|A red giant
Which planet would float in a big enough bath?|Saturn|Jupiter|Uranus|Neptune
What is at the centre of our galaxy?|A supermassive black hole|A giant star|A white dwarf|Nothing
Which planet's day is longer than its year?|Venus|Mercury|Mars|Neptune
What is the asteroid belt between?|Mars and Jupiter|Earth and Mars|Jupiter and Saturn|Venus and Earth`}
]);
const AN = ['Axolotl', 'Pangolin', 'Okapi', 'Capybara', 'Platypus', 'Quokka', 'Tapir', 'Aye-aye', 'Shoebill', 'Red panda', 'Fennec fox', 'Manatee', 'Kiwi', 'Tarsier', 'Komodo dragon', 'Blue-footed booby', 'Proboscis monkey', 'Meerkat', 'Echidna', 'Numbat', 'Saiga antelope', 'Cassowary', 'Aardvark'];
const p = (id, name, g, ask, k, n, data, x) => ({id, name, g, kind: 'pairs', ask, k, n, data, ...x});
TQ.add('Animals', '', [
{id: 'animals', name: 'Weird Animals by Picture', pic: 'an-shoebill', kind: 'pairs', k: 4, n: 16, ask: 'What is this animal?', pairs: AN.map(a => ({q: '@an-' + slug(a), a}))},
p('collective', 'What Do You Call a Group of...?', '🐦‍⬛', 'What do you call a group of...', 5, 14, `Lions|A pride
Crows|A murder
Wolves|A pack
Owls|A parliament
Fish|A school
Bees|A swarm
Geese (on the ground)|A gaggle
Flamingos|A flamboyance
Whales|A pod
Giraffes|A tower
Kangaroos|A mob
Ravens|An unkindness
Zebras|A dazzle
Rhinos|A crash
Hippos|A bloat
Penguins (walking)|A waddle
Ferrets|A business
Peacocks|An ostentation
Porcupines|A prickle`),
p('babies', 'Baby Animals', '🐣', 'What is the baby called?', 5, 14, `Kangaroo|Joey
Goat|Kid
Swan|Cygnet
Hare|Leveret
Deer|Fawn
Horse|Foal
Eel|Elver
Eagle|Eaglet
Fish|Fry
Fox|Kit
Frog|Tadpole
Goose|Gosling
Owl|Owlet
Pig|Piglet
Seal|Pup
Sheep|Lamb
Cow|Calf
Oyster|Spat
Hedgehog|Hoglet
Platypus|Puggle
Lion|Cub`),
{id: 'mammal-not', name: 'Mammal, Bird, Reptile or Fish?', g: '🦎', kind: 'sort', bins: ['Mammal', 'Bird', 'Reptile', 'Fish'], n: 24, secs: 7, data: `Dolphin|0
Bat|0
Platypus|0
Penguin|1
Ostrich|1
Seahorse|3
Tortoise|2
Komodo dragon|2
Whale shark|3
Orca|0
Echidna|0
Kiwi|1
Gecko|2
Moray eel|3
Manatee|0
Emu|1
Iguana|2
Stingray|3
Armadillo|0
Puffin|1
Crocodile|2
Anchovy|3
Pangolin|0
Albatross|1
Python|2
Great white shark|3
Sloth|0
Cassowary|1
Chameleon|2
Tuna|3
Hippo|0
Toucan|1`},
{id: 'fastest', name: 'Fastest Animals in Order', g: '🐆', kind: 'order', from: 'slowest', to: 'fastest', n: 9, data: `Garden snail|0.05|0.05 km/h
Giant tortoise|0.3|0.3 km/h
House mouse|12|12 km/h
Human (sprint record)|44.7|about 45 km/h
House cat|48|48 km/h
Grizzly bear|56|56 km/h
Ostrich|70|70 km/h
Pronghorn|88|88 km/h
Cheetah|110|about 110 km/h
Peregrine falcon (diving)|320|over 320 km/h`, saylate: 'is faster'}
]);
TQ.add('The human body', '', [
{id: 'body-3', name: 'Three-Letter Body Parts', g: 'EAR', kind: 'list', mins: 2, ph: 'Type a body part', data: 'Arm;Arms\nEar;Ears\nEye;Eyes\nGum;Gums\nHip;Hips\nJaw\nLeg;Legs\nLip;Lips\nRib;Ribs\nToe;Toes', desc: 'There are ten clean ones. Two minutes. It looks easy until you\u2019re stuck on eight.'},
p('bones', 'Bones', '🦴', 'What is its everyday name?', 5, 13, `Cranium|Skull
Clavicle|Collarbone
Scapula|Shoulder blade
Femur|Thigh bone
Patella|Kneecap
Tibia|Shin bone
Mandible|Jawbone
Sternum|Breastbone
Vertebrae|Backbone
Coccyx|Tailbone
Phalanges|Fingers and toes
Carpals|Wrist
Tarsals|Ankle
Humerus|Upper arm
Calcaneus|Heel
Pelvis|Hips`),
{id: 'body', name: 'The Human Body', g: '🫀', data: `What is the largest organ?|The skin|The liver|The lungs|The brain
How many bones does an adult have?|206|186|226|306
Which organ makes insulin?|The pancreas|The liver|The spleen|The kidneys
How many chambers in the heart?|4|2|3|6
What is the smallest bone in the body?|The stapes, in the ear|The little toe|The nose bone|The kneecap
Which blood type can be given to almost anyone?|O negative|AB positive|A positive|B negative
What carries blood away from the heart?|Arteries|Veins|Capillaries|Nerves
Which part of the eye is coloured?|The iris|The pupil|The retina|The cornea
What do red blood cells carry?|Oxygen|Sugar|Antibodies|Hormones
How many teeth in a full adult set?|32|28|30|36
Which organ filters your blood to make urine?|The kidneys|The bladder|The liver|The spleen
What is the longest bone?|The femur|The tibia|The humerus|The spine
Which vitamin does sunlight help your skin make?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
Which joins muscle to bone?|A tendon|A ligament|Cartilage|A nerve
What is the main job of white blood cells?|Fighting infection|Carrying oxygen|Clotting|Digesting food
How many pairs of chromosomes in most human cells?|23|46|22|12
What is your voice box called?|The larynx|The pharynx|The trachea|The uvula
Which part of the brain handles balance?|The cerebellum|The brain stem|The frontal lobe|The hippocampus`}
]);
TQ.add('Mind-benders', '', [
{id: 'myths', name: 'Science Fact or Myth?', g: '🤔', kind: 'sort', ask: 'Fact or myth?', bins: ['Fact', 'Myth'], n: 20, secs: 12, data: `Bananas are slightly radioactive.|0
Lightning never strikes the same place twice.|1|!It does. The Empire State Building is hit about 20 times a year.
Humans use only 10% of their brains.|1|!Scans show we use all of it.
Octopuses have three hearts.|0
Goldfish have a three-second memory.|1|!They can remember things for months.
Honey found in ancient tombs could still be edible.|0
The Great Wall of China is easy to see from the Moon.|1|!You can't see it from there at all.
A day on Venus is longer than its year.|0
Bulls hate the colour red.|1|!They can't see red. It's the waving they mind.
Bats are blind.|1|!All bats can see.
Sharks are older than trees.|0
Cracking your knuckles gives you arthritis.|1|!Studies have found no link.
Wombats do cube-shaped poo.|0
Sugar makes children hyperactive.|1|!Careful studies found no effect.
Your stomach gets a new lining every few days.|0
Chameleons change colour mainly to match the background.|1|!Mostly it's mood, temperature and showing off.
There is no sound in space.|0
A penny dropped from a skyscraper could kill you.|1|!Air slows it down too much.
Water can boil and freeze at the same time.|0|!At the triple point it does.
Dropped food is safe for five seconds.|1|!Germs move across straight away.
Botanically, a banana is a berry and a strawberry isn't.|0
Glass is a slow-moving liquid.|1|!It's a solid. Old windows were just made uneven.
Some turtles can breathe through their bottoms.|0
You lose most of your body heat through your head.|1|!Only about its share: roughly 10%.
Mount Everest grows a little every year.|0`},
p('ologies', 'The -ologies', '🔬', 'What do they study?', 5, 14, `Entomology|Insects
Ornithology|Birds
Seismology|Earthquakes
Cardiology|The heart
Dermatology|Skin
Mycology|Fungi
Herpetology|Reptiles and amphibians
Ichthyology|Fish
Meteorology|Weather
Palaeontology|Fossils
Haematology|Blood
Volcanology|Volcanoes
Neurology|The nervous system
Cetology|Whales and dolphins
Etymology|Word origins
Oncology|Cancer
Toxicology|Poisons
Arachnology|Spiders
Dendrology|Trees
Ophthalmology|Eyes`),
p('phobias', 'Name That Fear', '😱', 'It\u2019s the fear of...', 5, 14, `Arachnophobia|Spiders
Claustrophobia|Small spaces
Acrophobia|Heights
Ophidiophobia|Snakes
Coulrophobia|Clowns
Aerophobia|Flying
Cynophobia|Dogs
Nyctophobia|The dark
Trypanophobia|Needles
Astraphobia|Thunder and lightning
Triskaidekaphobia|The number 13
Glossophobia|Public speaking
Hydrophobia|Water
Germophobia|Germs
Ailurophobia|Cats
Trypophobia|Clusters of small holes
Dentophobia|Dentists
Pyrophobia|Fire`),
p('everyday-chem', 'Kitchen Chemistry', '🧂', 'What is it better known as?', 5, 12, `H₂O|Water
Sodium chloride|Table salt
Sodium bicarbonate|Baking soda
Acetic acid in water|Vinegar
Sucrose|Sugar
Solid carbon dioxide|Dry ice
Nitrous oxide|Laughing gas
Iron oxide|Rust
Calcium carbonate|Chalk
Acetylsalicylic acid|Aspirin
Ethanol|Drinking alcohol
Sodium hypochlorite|Bleach
Iron pyrite|Fool's gold
Ascorbic acid|Vitamin C`),
p('inventors', 'Who Came Up With It?', '💡', 'Who was it?', 5, 14, `Theory of relativity|Albert Einstein
Laws of motion and gravity|Isaac Newton
Evolution by natural selection|Charles Darwin
The periodic table|Dmitri Mendeleev
Dynamite|Alfred Nobel
Penicillin|Alexander Fleming
Radium and polonium|Marie Curie
The World Wide Web|Tim Berners-Lee
The planets go round the Sun|Nicolaus Copernicus
A vaccine for polio|Jonas Salk
Pasteurisation|Louis Pasteur
The first computer program|Ada Lovelace
The uncertainty principle|Werner Heisenberg
A cat that's both alive and dead|Erwin Schrödinger
"Eureka!" in the bath|Archimedes
Laws of inheritance, from pea plants|Gregor Mendel
The telephone patent|Alexander Graham Bell
The electric battery|Alessandro Volta
X-rays|Wilhelm Röntgen
Dynamite's opposite: the lightning rod|Benjamin Franklin`.replace("Dynamite's opposite: the lightning rod", 'The lightning rod')),
{id: 'dino-med', name: 'Dinosaur or Medicine?', g: '🦕💊', kind: 'sort', ask: 'Which is it?', bins: ['Dinosaur', 'Medicine'], n: 22, secs: 8, data: `Amoxicillin|1
Allosaurus|0
Oviraptor|0
Omeprazole|1
Minmi|0
Metformin|1
Gallimimus|0
Gabapentin|1
Baryonyx|0
Atorvastatin|1
Maiasaura|0
Prednisone|1
Deinonychus|0
Doxycycline|1
Troodon|0
Tramadol|1
Coelophysis|0
Citalopram|1
Giganotosaurus|0
Losartan|1
Microraptor|0
Levothyroxine|1
Therizinosaurus|0
Furosemide|1
Kentrosaurus|0
Ibuprofen|1
Carnotaurus|0
Sertraline|1
Edmontonia|0
Naproxen|1`, desc: 'Harder than it has any right to be.'},
{id: 'temps', name: 'Coldest to Hottest', g: '🌡️', kind: 'order', from: 'coldest', to: 'hottest', n: 9, data: `Absolute zero|-273|−273 °C
Liquid nitrogen boils|-196|−196 °C
Dry ice|-78|−78 °C
Water freezes|0|0 °C
Human body|37|37 °C
Water boils|100|100 °C
Paper catches fire|233|about 233 °C
Lead melts|327|327 °C
Fresh lava|1150|about 1,150 °C
Iron melts|1538|1,538 °C
Surface of the Sun|5500|5,500 °C
A lightning bolt|30000|about 30,000 °C
Centre of the Sun|15000000|15 million °C`, saylate: 'is hotter'},
{id: 'science-mix', name: 'General Science', g: '🧪', data: `What gas do plants take in to make food?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
What is the hardest natural material?|Diamond|Quartz|Steel|Granite
What force keeps you on the ground?|Gravity|Friction|Magnetism|Inertia
What is the unit of electrical resistance?|Ohm|Volt|Amp|Watt
What is the part of the cell that makes energy?|The mitochondrion|The nucleus|The ribosome|The membrane
What does DNA stand for?|Deoxyribonucleic acid|Dinitrogen acid|Dynamic nuclear acid|Double nitrogen array
What does pH measure?|How acidic something is|How hot something is|How heavy something is|How bright something is
How fast does light travel, roughly?|300,000 km per second|30,000 km per second|3,000 km per second|3 million km per second
What is a material that lets electricity through called?|A conductor|An insulator|A resistor|A capacitor
Which layer of the air protects us from ultraviolet light?|The ozone layer|The troposphere|The mesosphere|The cloud layer
What type of rock comes from cooled lava?|Igneous|Sedimentary|Metamorphic|Chalk
Which particle has a negative charge?|Electron|Proton|Neutron|Photon
What is the green stuff in leaves called?|Chlorophyll|Cellulose|Carotene|Sap
Which of these is not a state of matter?|Energy|Plasma|Gas|Liquid
What do you call an animal that eats only plants?|A herbivore|A carnivore|An omnivore|A detritivore
What scale measures wind?|Beaufort|Richter|Kelvin|Mohs
What is the study of how things move in the air?|Aerodynamics|Acoustics|Optics|Hydraulics
At which temperature are Celsius and Fahrenheit the same?|−40°|0°|−100°|32°`}
]);
window.TQ_CREDS = 'Pictures: NASA and Wikimedia Commons.';
})();
