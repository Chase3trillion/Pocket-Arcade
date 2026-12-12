/* World Geography Trivia: hand-written questions.
   One per line: category | question | right answer | wrong 1 | wrong 2 | wrong 3 | "Did you know?" fact
   Categories: M mountains & volcanoes, W rivers, lakes & seas, L lands & nature, B countries & borders,
   C cities, P people, languages & money, K landmarks. (Map questions are made in js/geotrivia.js.) */
const GT_Q = {
e: `
M|What is the tallest mountain on Earth above sea level?|Mount Everest|K2|Kilimanjaro|Mont Blanc|Everest is 8,849 m tall and sits on the border of Nepal and China.
W|What is the largest ocean on Earth?|Pacific Ocean|Atlantic Ocean|Indian Ocean|Arctic Ocean|The Pacific covers about a third of the planet: more than all the land put together.
L|What is the largest hot desert in the world?|Sahara|Gobi|Kalahari|Atacama|The Sahara is about as big as the whole United States.
B|Which is the largest country by area?|Russia|Canada|China|United States|Russia is so wide it spans 11 time zones.
B|Which continent is Egypt in?|Africa|Asia|Europe|South America|Most of Egypt is in Africa, but its Sinai Peninsula is in Asia.
W|Which famous river flows through Egypt?|Nile|Amazon|Danube|Ganges|Almost everyone in Egypt lives close to the Nile; the rest is mostly desert.
L|Which is the smallest continent?|Australia|Europe|Antarctica|South America|Australia is the only country that is also a whole continent.
B|How many continents are there (the usual count)?|7|5|6|8|Africa, Antarctica, Asia, Australia, Europe, North America and South America.
P|What language do most people speak in Brazil?|Portuguese|Spanish|French|Italian|Brazil was a Portuguese colony, so it is the only Portuguese-speaking country in the Americas.
K|In which city is the Eiffel Tower?|Paris|London|Rome|Brussels|It was built for a world fair in 1889 and was meant to be taken down after 20 years.
K|In which country are the Great Pyramids of Giza?|Egypt|Mexico|Peru|Iraq|The Great Pyramid was the tallest building on Earth for almost 4,000 years.
K|The Great Wall is in which country?|China|Japan|Mongolia|India|With all its branches, the wall is over 20,000 km long.
C|Which city is nicknamed the Big Apple?|New York City|Los Angeles|Chicago|Boston|New York is the biggest city in the United States.
L|Which continent is almost completely covered in ice?|Antarctica|Europe|North America|Australia|Antarctica's ice is up to 4 km thick and holds most of the world's fresh water.
B|Which country is shaped like a boot?|Italy|Greece|Spain|Portugal|The island of Sicily looks like a ball the boot is about to kick.
B|Which country lies directly north of the United States?|Canada|Mexico|Russia|Greenland|Their border is the longest between any two countries: 8,891 km.
B|Which country shares the southern border of the United States?|Mexico|Canada|Cuba|Guatemala|The border runs about 3,100 km from the Pacific to the Gulf coast.
W|Which ocean lies between Europe and North America?|Atlantic Ocean|Pacific Ocean|Indian Ocean|Arctic Ocean|The Atlantic is still getting wider, by about 2.5 cm a year.
K|In which city is the Statue of Liberty?|New York City|Washington, D.C.|Boston|Paris|The statue was a gift from France to the United States in 1886.
P|What is the main language of Mexico?|Spanish|Portuguese|English|French|Mexico has more Spanish speakers than any other country, Spain included.
L|Kangaroos live in the wild in which country?|Australia|New Zealand|South Africa|Argentina|There are more kangaroos in Australia than people.
C|What is the capital of the United Kingdom?|London|Manchester|Edinburgh|Dublin|London has been a big city since the Romans built it almost 2,000 years ago.
M|Which mountain range runs down the west side of South America?|Andes|Rocky Mountains|Alps|Himalayas|The Andes are the longest mountain range above water: about 7,000 km.
M|Mount Fuji is in which country?|Japan|China|South Korea|Nepal|Fuji is a volcano; it last erupted in 1707.
L|Which continent is India in?|Asia|Africa|Europe|Oceania|India sits on its own tectonic plate, which crashed into Asia and pushed up the Himalayas.
B|Which country has the most people?|India|China|United States|Indonesia|India passed China in 2023 and has over 1.4 billion people.
K|In which city is the Colosseum?|Rome|Athens|Istanbul|Paris|The Colosseum held up to 50,000 people watching gladiator fights.
K|Big Ben, the famous clock tower, is in which city?|London|Paris|Berlin|Dublin|Big Ben is really the name of the giant bell inside the tower.
L|Most of the Amazon rainforest is in which country?|Brazil|Peru|Colombia|Venezuela|About 60% of the Amazon is in Brazil.
M|The Alps are mountains in which continent?|Europe|Asia|South America|Africa|The Alps stretch across eight countries, from France to Slovenia.
C|What is the capital of Japan?|Tokyo|Kyoto|Osaka|Beijing|Tokyo was called Edo until 1868.
K|Which city has the Opera House with roofs shaped like sails?|Sydney|Melbourne|Auckland|Cape Town|The Sydney Opera House took 14 years to build.
W|Which sea is so salty that you float in it easily?|Dead Sea|Red Sea|Black Sea|Caspian Sea|The Dead Sea is almost ten times saltier than the ocean, so fish can't live in it.
L|What is the name of the imaginary line around the middle of the Earth?|Equator|Prime Meridian|Tropic of Cancer|Arctic Circle|The Equator is about 40,000 km long.
L|The North Pole is in the middle of which ocean?|Arctic Ocean|Atlantic Ocean|Pacific Ocean|Southern Ocean|There is no land at the North Pole, just floating sea ice.
K|Machu Picchu, the Inca city in the mountains, is in which country?|Peru|Mexico|Bolivia|Chile|It was built around 1450 and hidden from the outside world until 1911.
K|The Taj Mahal is in which country?|India|Pakistan|Iran|Bangladesh|An emperor built it as a tomb for his wife; it took about 20 years.
B|Which country is also a whole continent?|Australia|Greenland|Madagascar|Iceland|Australia is about as wide as the mainland United States.
L|What is the largest island in the world?|Greenland|Madagascar|Borneo|Iceland|Australia is bigger, but it counts as a continent. Greenland is mostly covered in ice.
W|Niagara Falls is on the border of the United States and which country?|Canada|Mexico|Greenland|Cuba|About 2,800 cubic metres of water go over the falls every second.
C|Which city is famous for its canals and gondolas?|Venice|Amsterdam|Florence|Prague|Venice is built on 118 small islands joined by about 400 bridges.
M|What do we call a mountain that can erupt with lava?|Volcano|Glacier|Geyser|Canyon|There are about 1,350 volcanoes on land that could erupt again.
B|Which country has a red maple leaf on its flag?|Canada|United States|Switzerland|Sweden|Canada makes about 70% of the world's maple syrup.
B|Which country is famous for tulips and windmills?|Netherlands|Denmark|Belgium|Germany|About a quarter of the Netherlands lies below sea level.
K|Mount Rushmore, with four presidents carved into the rock, is in which country?|United States|Canada|United Kingdom|Mexico|Each face is about 18 m tall.
C|Rio de Janeiro is in which country?|Brazil|Argentina|Portugal|Mexico|Rio is famous for its carnival and the Christ the Redeemer statue.
L|Giant pandas live in the wild in which country?|China|Japan|India|Thailand|Wild pandas live in mountain forests and eat bamboo for up to 14 hours a day.
L|On which continent do most wild lions live?|Africa|Asia|South America|Australia|A small group of wild lions also lives in India's Gir Forest.
B|Which is the largest country in South America?|Brazil|Argentina|Peru|Colombia|Brazil is so big it borders every South American country except Chile and Ecuador.
C|Which city is the capital of the United States?|Washington, D.C.|New York City|Los Angeles|Philadelphia|The D.C. stands for District of Columbia.
W|Which ocean lies between Africa and Australia?|Indian Ocean|Pacific Ocean|Atlantic Ocean|Southern Ocean|The Indian Ocean is the warmest ocean on Earth.
L|In which continent is the Sahara Desert?|Africa|Asia|Australia|South America|The Sahara covers parts of 11 countries.
K|In which country is the Leaning Tower of Pisa?|Italy|Spain|France|Greece|It started leaning while it was still being built, in the 1170s.
B|Which country is called the Land of the Rising Sun?|Japan|China|South Korea|Thailand|Japan's own name, Nippon, means "origin of the sun".
W|Which river flows through London?|Thames|Seine|Danube|Rhine|More than 200 bridges and tunnels cross the Thames.
W|Which river flows through Paris?|Seine|Thames|Rhine|Loire|Paris has 37 bridges over the Seine.
L|In which country is the Outback?|Australia|South Africa|Canada|Argentina|The Outback is the huge, dry inland part of Australia, with very few people.
B|Hawaii is part of which country?|United States|Japan|Australia|Mexico|Hawaii became the 50th US state in 1959.
B|Which long, thin country runs down the Pacific coast of South America?|Chile|Peru|Ecuador|Argentina|Chile is about 4,300 km long but only 177 km wide on average.
K|The Christ the Redeemer statue looks over which city?|Rio de Janeiro|São Paulo|Buenos Aires|Lima|The statue is 30 m tall, with arms 28 m across.
W|What do we call the place where a river flows into the sea?|Mouth|Source|Bank|Bed|The source is where a river starts; the mouth is where it ends.
K|Stonehenge, the ancient stone circle, is in which country?|United Kingdom|Ireland|France|Norway|Stonehenge was built about 5,000 years ago, in England.
L|Polar bears live in the wild around which pole?|North Pole|South Pole|Both poles|Neither pole|Penguins live in the south, so polar bears and penguins never meet in the wild.
C|What is the capital of Italy?|Rome|Milan|Venice|Naples|Rome is nicknamed the Eternal City.
B|Which country is home to the city of Sydney?|Australia|New Zealand|Canada|South Africa|Sydney is Australia's oldest city, but the capital is Canberra.
W|What do we call a large stream of water that flows across land to the sea?|River|Lake|Pond|Lagoon|The world's rivers hold only a tiny part of Earth's fresh water.
`,
m: `
W|What is the longest river in Europe?|Volga|Danube|Rhine|Dnieper|The Volga flows 3,530 km through Russia into the Caspian Sea.
M|Mount Kilimanjaro is in which country?|Tanzania|Kenya|Ethiopia|Uganda|Kilimanjaro is Africa's highest mountain and has snow on top, near the Equator.
W|What is the largest lake in Africa?|Lake Victoria|Lake Tanganyika|Lake Malawi|Lake Chad|Lake Victoria is shared by Uganda, Kenya and Tanzania.
B|Which is the largest country in Africa by area?|Algeria|DR Congo|Sudan|Libya|Sudan was the largest until South Sudan became its own country in 2011.
W|Which is the largest lake in the world by area?|Caspian Sea|Lake Superior|Lake Victoria|Lake Baikal|It is called a sea, but the Caspian is a lake: it has no link to the ocean.
W|Which is the deepest lake in the world?|Lake Baikal|Lake Tanganyika|Lake Superior|Crater Lake|Baikal, in Siberia, is 1,642 m deep and holds about a fifth of all the fresh lake water on Earth.
W|Which is the largest of North America's Great Lakes?|Lake Superior|Lake Michigan|Lake Huron|Lake Erie|Lake Superior could hold all the other Great Lakes, plus three more Lake Eries.
L|Which desert in Chile is one of the driest places on Earth?|Atacama|Gobi|Namib|Mojave|Some weather stations in the Atacama have never recorded rain.
L|The Gobi Desert is in China and which other country?|Mongolia|Kazakhstan|Russia|Afghanistan|The Gobi is a cold desert: winters can drop below -40 °C.
M|Which mountains are usually used as the border between Europe and Asia?|Ural Mountains|Caucasus|Carpathians|Alps|The Urals run about 2,500 km north to south through Russia.
M|Which is the highest mountain in North America?|Denali|Mount Logan|Mount Whitney|Pico de Orizaba|Denali, in Alaska, is 6,190 m tall.
M|Which is the highest mountain in South America?|Aconcagua|Chimborazo|Huascarán|Ojos del Salado|Aconcagua, in Argentina, is 6,961 m: the highest mountain outside Asia.
M|The Matterhorn sits on the border of Switzerland and which country?|Italy|France|Austria|Germany|Its sharp pyramid shape is said to have inspired the Toblerone logo.
B|Which two countries share the longest border in the world?|Canada and the United States|Russia and Kazakhstan|Chile and Argentina|China and Mongolia|The Canada–US border is 8,891 km long, including the part with Alaska.
B|Which is the smallest country in the world?|Vatican City|Monaco|San Marino|Liechtenstein|Vatican City is smaller than many city parks: just 0.44 km².
B|Which country has the longest coastline?|Canada|Norway|Russia|Australia|With its thousands of islands, Canada has over 200,000 km of coastline.
P|In which country is Afrikaans mainly spoken?|South Africa|Netherlands|Kenya|Australia|Afrikaans grew out of Dutch, brought by settlers in the 1600s.
P|Which language has the most native speakers?|Mandarin Chinese|English|Spanish|Hindi|Close to a billion people grow up speaking Mandarin.
C|Which city is split between Europe and Asia by the Bosphorus strait?|Istanbul|Ankara|Athens|Moscow|Istanbul is the only big city that sits on two continents.
C|Which city is nicknamed the City of Light?|Paris|Rome|Vienna|Las Vegas|Paris was one of the first cities to light its streets with gas lamps.
C|Which city was split in two by a wall from 1961 to 1989?|Berlin|Vienna|Prague|Warsaw|The Berlin Wall was about 155 km long and came down in November 1989.
K|Angkor Wat, the giant temple, is in which country?|Cambodia|Thailand|Vietnam|Laos|Angkor Wat is the largest religious building in the world and is on Cambodia's flag.
K|Petra, the city carved into pink rock, is in which country?|Jordan|Egypt|Israel|Saudi Arabia|Petra was carved more than 2,000 years ago.
K|Chichén Itzá, the Maya pyramid, is in which country?|Mexico|Guatemala|Peru|Belize|Clap at the foot of the pyramid and the echo sounds like a bird chirping.
K|The Acropolis is in which city?|Athens|Rome|Istanbul|Cairo|The Parthenon temple on top of the Acropolis is about 2,450 years old.
K|In which city is the Sagrada Família church?|Barcelona|Madrid|Lisbon|Seville|Work on it started in 1882 and it still isn't completely finished.
K|The Kremlin is in which city?|Moscow|St Petersburg|Kyiv|Warsaw|Kremlin means "fortress inside a city"; many old Russian towns have one.
W|Which river flows through Baghdad?|Tigris|Euphrates|Jordan|Nile|The land between the Tigris and Euphrates was called Mesopotamia, where early cities began.
W|Which river carved the Grand Canyon?|Colorado River|Mississippi River|Rio Grande|Missouri River|The Grand Canyon is up to 1,800 m deep.
W|Which river carries the most water in the world?|Amazon|Nile|Congo|Yangtze|The Amazon carries more water than the next seven biggest rivers put together.
W|Which is the longest river in Asia?|Yangtze|Mekong|Ganges|Yellow River|The Yangtze flows about 6,300 km across China.
W|Which river is holy to Hindus?|Ganges|Indus|Mekong|Brahmaputra|Millions of pilgrims bathe in the Ganges at the city of Varanasi.
W|Which strait separates Spain from Morocco?|Strait of Gibraltar|Bosphorus|Strait of Hormuz|Strait of Dover|At its narrowest, Europe and Africa are only 14 km apart here.
W|Which canal joins the Mediterranean Sea to the Red Sea?|Suez Canal|Panama Canal|Kiel Canal|Corinth Canal|The Suez Canal opened in 1869 and saves ships a trip around Africa.
W|The Panama Canal joins the Pacific Ocean with which ocean?|Atlantic Ocean|Indian Ocean|Arctic Ocean|Southern Ocean|Ships are lifted 26 m up by locks to cross Panama, then lowered again.
L|The Great Barrier Reef is off the coast of which Australian state?|Queensland|New South Wales|Western Australia|Victoria|The reef is the largest thing on Earth built by living creatures and can be seen from space.
L|Which country is made up of more than 17,000 islands?|Indonesia|Philippines|Japan|Greece|Indonesia stretches wider than the United States, from coast to coast.
L|Madagascar is an island off the coast of which continent?|Africa|Asia|Australia|South America|About 90% of Madagascar's animals and plants live nowhere else, like lemurs.
L|Which is the world's largest rainforest?|Amazon|Congo Basin|Daintree|Borneo|The Amazon covers about 5.5 million km² in nine countries.
B|Which country is completely surrounded by South Africa?|Lesotho|Eswatini|Botswana|Namibia|All of Lesotho is over 1,000 m above sea level, the highest low point of any country.
B|Which of these European countries is NOT in the European Union?|Norway|Sweden|Finland|Denmark|Norway's people voted no to joining in 1972 and again in 1994.
B|Greenland is part of which country's kingdom?|Denmark|Norway|Canada|Iceland|Greenland is about 50 times bigger than Denmark itself.
B|Which two countries share most of the Iberian Peninsula?|Spain and Portugal|Spain and France|Portugal and Italy|France and Andorra|Andorra and the British territory of Gibraltar are also on the peninsula.
B|Apart from Bolivia, which South American country has no coastline?|Paraguay|Uruguay|Ecuador|Guyana|Paraguay still has a navy that patrols its rivers.
L|What is the name of the line of longitude that passes through Greenwich, London?|Prime Meridian|Equator|International Date Line|Tropic of Capricorn|The Prime Meridian is 0° longitude; you can stand with one foot on each side of it.
L|The Equator passes through which of these countries?|Ecuador|Peru|Mexico|Egypt|Ecuador is even named after it: Ecuador is Spanish for equator.
L|What is a long, narrow sea inlet between steep cliffs, common in Norway, called?|Fjord|Delta|Lagoon|Estuary|Fjords were dug out by glaciers during the Ice Ages.
L|Most of the Serengeti is in which country?|Tanzania|Kenya|South Africa|Botswana|Every year about 1.5 million wildebeest walk in a huge circle through the Serengeti.
M|Mount Etna, one of the most active volcanoes on Earth, is on which island?|Sicily|Sardinia|Crete|Corsica|Etna is the tallest active volcano in Europe outside the Caucasus.
M|Which country has Mount Vesuvius, the volcano that buried Pompeii?|Italy|Greece|Iceland|Spain|Vesuvius erupted in the year 79 and covered Pompeii in ash.
C|Which city is home to the headquarters of the United Nations?|New York City|Geneva|Washington, D.C.|Brussels|The UN land in New York counts as international territory.
C|Which US city is nicknamed the Windy City?|Chicago|Boston|San Francisco|Seattle|Chicago is breezy, but the nickname may come from its long-winded politicians.
C|Cape Town is in which country?|South Africa|Australia|Namibia|Chile|Table Mountain, with its flat top, rises right behind the city.
C|What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver|Queen Victoria chose Ottawa in 1857, partly as a compromise between Toronto and Montreal.
C|What is the capital of Scotland?|Edinburgh|Glasgow|Aberdeen|Inverness|Edinburgh Castle sits on top of an old volcano.
P|What is the money of Japan called?|Yen|Won|Yuan|Ringgit|Japan's coins include the 5-yen coin, which has a hole in the middle.
P|What is the money of the United Kingdom called?|Pound sterling|Euro|Dollar|Krone|The pound is the oldest currency still in use, over 1,200 years old.
P|Which of these countries uses the rupee?|India|Bangladesh|Thailand|Vietnam|Pakistan, Sri Lanka and Nepal call their money the rupee too.
P|In which part of Africa is Swahili widely spoken?|East Africa|West Africa|North Africa|Southern Africa|Over 100 million people speak Swahili; "safari" is a Swahili word for journey.
B|What is the largest country entirely in Europe?|Ukraine|France|Spain|Germany|Russia is bigger, but most of Russia lies in Asia.
W|Which sea lies between Europe and Africa?|Mediterranean Sea|Red Sea|Black Sea|Caribbean Sea|Mediterranean means "in the middle of the land".
W|Which sea lies between Saudi Arabia and Africa?|Red Sea|Black Sea|Mediterranean Sea|Arabian Sea|The Red Sea is one of the saltiest seas joined to the ocean.
W|Victoria Falls is on the border of Zambia and which country?|Zimbabwe|Botswana|Mozambique|Malawi|The local name means "the smoke that thunders".
W|Angel Falls, the world's highest waterfall, is in which country?|Venezuela|Brazil|Colombia|Guyana|Its water drops 979 m, so most of it turns to mist before reaching the bottom.
K|The Golden Gate Bridge is in which city?|San Francisco|Los Angeles|Seattle|New York City|The bridge is painted "International Orange" so ships can see it in fog.
K|In which city is the Burj Khalifa, the world's tallest building?|Dubai|Abu Dhabi|Doha|Riyadh|The Burj Khalifa is 828 m tall, with 163 floors.
L|Which is the largest US state?|Alaska|Texas|California|Montana|Alaska is more than twice the size of Texas.
L|Tasmania is an island state of which country?|Australia|New Zealand|United Kingdom|Canada|Tasmania is home to the Tasmanian devil, which lives nowhere else in the wild.
B|Which country is nicknamed the Emerald Isle?|Ireland|Iceland|New Zealand|Scotland|Ireland's mild, rainy weather keeps it very green all year.
B|Which country used to be called Siam?|Thailand|Cambodia|Myanmar|Laos|Siam became Thailand in 1939; Thailand means "land of the free".
B|Which country used to be called Persia?|Iran|Iraq|Turkey|Afghanistan|Iran asked other countries to use its own name in 1935.
B|Which country used to be called Ceylon?|Sri Lanka|Maldives|Bangladesh|Myanmar|Ceylon tea is still sold under the old name.
B|Which country is also known as Burma?|Myanmar|Thailand|Laos|Cambodia|The government changed the name in English to Myanmar in 1989.
`,
h: `
B|Which country has the most time zones, counting its overseas lands?|France|Russia|United States|United Kingdom|Thanks to islands all around the world, France has 12 time zones.
B|Which is the only country with coasts on both the Atlantic and Indian Oceans?|South Africa|Australia|Namibia|Mozambique|The two oceans meet off Cape Agulhas, Africa's southernmost point.
B|Which European country is "doubly landlocked" (surrounded only by landlocked countries)?|Liechtenstein|Luxembourg|Switzerland|Andorra|To reach the sea from Liechtenstein, you have to cross two countries.
B|Which Asian country is doubly landlocked?|Uzbekistan|Mongolia|Afghanistan|Nepal|Uzbekistan and Liechtenstein are the only two doubly landlocked countries.
B|Apart from Vatican City, which country is completely surrounded by Italy?|San Marino|Monaco|Malta|Andorra|San Marino says it is the oldest republic in the world, from the year 301.
B|Which tiny country lies in the Pyrenees between France and Spain?|Andorra|Monaco|Liechtenstein|San Marino|Andorra has two princes at once: the President of France and a Spanish bishop.
B|Which country became independent in 2011, the newest widely recognised country?|South Sudan|Kosovo|East Timor|Montenegro|South Sudan split from Sudan after a vote where almost 99% chose independence.
B|Which is the largest landlocked country?|Kazakhstan|Mongolia|Chad|Bolivia|Kazakhstan is the ninth-largest country in the world, about as big as Western Europe.
W|Which big river crosses the Equator twice?|Congo|Amazon|Nile|Niger|The Congo is also the deepest river in the world, over 220 m in places.
W|Which river flows through or along the most countries?|Danube|Nile|Rhine|Amazon|The Danube touches 10 countries on its way to the Black Sea.
W|Which of these capital cities is NOT on the Danube?|Prague|Vienna|Budapest|Belgrade|Prague is on the Vltava river; Bratislava is the fourth capital on the Danube.
W|Lake Titicaca lies on the border of Peru and which country?|Bolivia|Chile|Ecuador|Argentina|At 3,812 m up, it is the highest lake that big boats can sail on.
W|Which sea has no coastline at all?|Sargasso Sea|Caspian Sea|Coral Sea|Aral Sea|The Sargasso Sea, in the Atlantic, is bordered only by ocean currents.
W|The Strait of Hormuz joins the Persian Gulf to which body of water?|Gulf of Oman|Red Sea|Caspian Sea|Mediterranean Sea|About a fifth of the world's oil passes through this narrow strait.
W|Where is the lowest point on dry land?|The shore of the Dead Sea|Death Valley|Lake Assal|The Caspian Sea shore|The Dead Sea shore is about 430 m below sea level, and it keeps getting lower.
M|Which mountain's peak is farthest from the centre of the Earth?|Chimborazo|Mount Everest|Kilimanjaro|Denali|The Earth bulges at the Equator, so Chimborazo in Ecuador beats Everest by about 2 km.
M|Which is the second-highest mountain on Earth?|K2|Kangchenjunga|Lhotse|Makalu|K2 is 8,611 m tall and much harder to climb than Everest.
M|Which mountain is the tallest from its base to its peak, mostly under the sea?|Mauna Kea|Mount Everest|Kilimanjaro|Denali|From the sea floor, Mauna Kea in Hawaii is over 10,000 m tall.
M|Mount Elbrus, often called Europe's highest mountain, is in which country?|Russia|Georgia|Turkey|Armenia|Elbrus is a sleeping volcano with two peaks, 5,642 m high.
M|In which mountain range is K2?|Karakoram|Himalayas|Hindu Kush|Pamir|The Karakoram has some of the longest glaciers outside the polar regions.
M|The Atlas Mountains run through Morocco, Algeria and which other country?|Tunisia|Libya|Egypt|Mali|The Atlas Mountains split the Mediterranean coast from the Sahara.
M|Which mountain range has the most peaks over 8,000 m?|Himalayas|Karakoram|Andes|Hindu Kush|10 of the 14 mountains over 8,000 m are in the Himalayas; the other 4 are in the Karakoram.
L|Which desert covers most of Botswana?|Kalahari|Namib|Sahara|Karoo|The Kalahari gets enough rain for grass and trees, so it is full of wildlife.
L|In which country is Salar de Uyuni, the world's largest salt flat?|Bolivia|Chile|Argentina|Peru|After rain it turns into a giant mirror reflecting the sky.
L|Which is the largest island in the Mediterranean Sea?|Sicily|Sardinia|Cyprus|Crete|Sicily is also home to Mount Etna.
L|Which is the largest island in Europe?|Great Britain|Iceland|Ireland|Sicily|Great Britain is the ninth-largest island in the world.
L|Which island is shared by Indonesia, Malaysia and Brunei?|Borneo|Sumatra|New Guinea|Java|Borneo is the only island split between three countries.
L|Which island is shared by Haiti and the Dominican Republic?|Hispaniola|Cuba|Puerto Rico|Jamaica|Christopher Columbus landed on Hispaniola in 1492.
L|Which island is shared by Indonesia and Papua New Guinea?|New Guinea|Borneo|Sumatra|Sulawesi|New Guinea is the second-largest island in the world, after Greenland.
L|Which country has the most lakes?|Canada|Finland|Russia|United States|Canada has more lakes than the rest of the world put together.
C|Which capital city is the highest seat of government in the world?|La Paz|Quito|Bogotá|Kathmandu|La Paz, in Bolivia, is about 3,640 m up: visitors often get short of breath.
C|Which is the northernmost capital of a country?|Reykjavik|Oslo|Helsinki|Stockholm|In midsummer, Reykjavik's sun sets only for a few hours.
C|Which is the southernmost capital of a country?|Wellington|Canberra|Buenos Aires|Montevideo|Wellington, New Zealand, is also known as the windiest capital in the world.
C|Which city was the capital of Brazil just before Brasília?|Rio de Janeiro|São Paulo|Salvador|Recife|Brasília was built from scratch in about four years and became the capital in 1960.
C|Which city was once called Constantinople?|Istanbul|Athens|Rome|Alexandria|It was named after the Roman emperor Constantine.
C|Which Indian city was formerly called Bombay?|Mumbai|Chennai|Kolkata|Delhi|Mumbai is home to Bollywood, India's huge Hindi film industry.
C|What was Ho Chi Minh City called before 1976?|Saigon|Hanoi|Huế|Da Nang|Many people there still call the city centre Saigon.
C|The ancient trading city of Timbuktu is in which country?|Mali|Niger|Mauritania|Chad|Timbuktu was a famous centre of learning, with hundreds of thousands of old handwritten books.
P|In which country is Catalan the only official language?|Andorra|Spain|France|Monaco|Catalan is also spoken in parts of Spain, France and Italy.
P|What is the main language of Iran?|Persian (Farsi)|Arabic|Turkish|Urdu|Iran is not an Arab country: Persian is related to English and Hindi.
P|Which country has the largest Muslim population?|Indonesia|Pakistan|Saudi Arabia|Egypt|Indonesia has more than 230 million Muslims.
P|Quechua, the language of the Inca, is still spoken mostly in which mountains?|Andes|Himalayas|Alps|Rockies|About 8 million people speak Quechua; "llama" and "puma" come from it.
P|Which country's money is the złoty?|Poland|Czech Republic|Hungary|Romania|Złoty means "golden" in Polish.
P|Which country's money is the rand?|South Africa|Namibia|Kenya|Nigeria|The rand is named after the Witwatersrand, the ridge where gold was found near Johannesburg.
P|Which country uses the baht?|Thailand|Laos|Cambodia|Myanmar|The baht was first a weight, used to measure silver.
K|In which country is the ancient city of Persepolis?|Iran|Iraq|Turkey|Syria|Persepolis was the grand capital of the Persian kings 2,500 years ago.
K|Easter Island, with its giant moai statues, belongs to which country?|Chile|Peru|France|Ecuador|The island is 3,500 km from Chile, and there are almost 1,000 moai.
K|In which country are the rock-cut churches of Lalibela?|Ethiopia|Egypt|Sudan|Eritrea|The 11 churches were carved down into solid rock about 800 years ago.
K|Borobudur, the world's largest Buddhist temple, is in which country?|Indonesia|Thailand|Cambodia|Myanmar|Borobudur, on the island of Java, has more than 500 Buddha statues.
K|Neuschwanstein, the fairy-tale castle, is in which country?|Germany|Austria|Switzerland|France|It inspired the castle in Disney's Sleeping Beauty.
B|Which of these countries does NOT border Germany?|Hungary|Austria|Poland|Czech Republic|Germany has nine neighbours: Denmark, Poland, Czechia, Austria, Switzerland, France, Luxembourg, Belgium and the Netherlands.
B|Which of these countries does NOT border Brazil?|Chile|Peru|Uruguay|Venezuela|Chile and Ecuador are the only South American countries that don't touch Brazil.
B|Mongolia lies between which two countries?|Russia and China|China and Kazakhstan|Russia and Kazakhstan|China and North Korea|Mongolia is the least crowded country in the world.
W|Which river forms much of the border between the United States and Mexico?|Rio Grande|Colorado River|Missouri River|Pecos River|In Mexico it is called the Río Bravo.
W|After the Nile, which is the longest river in Africa?|Congo|Niger|Zambezi|Orange|The Congo is about 4,700 km long.
L|Which is the largest country lying completely in the Southern Hemisphere?|Australia|Argentina|South Africa|Brazil|Brazil is bigger, but the Equator crosses its far north.
L|The Tropic of Capricorn passes through which of these countries?|Australia|India|Mexico|Egypt|India, Mexico and Egypt are crossed by the Tropic of Cancer instead.
L|In which country is the Okavango Delta?|Botswana|Namibia|Zambia|Angola|The Okavango river never reaches the sea: it spreads out and dries up in the Kalahari.
B|Zaire was the old name of which country?|DR Congo|Republic of the Congo|Zambia|Angola|There are two Congos side by side; DR Congo is the much bigger one.
B|Which country has the most land borders, shared with 14 neighbours?|China|India|Brazil|Germany|Russia also has 14 neighbours, but it isn't one of the options.
W|Which river flows through Budapest?|Danube|Vltava|Rhine|Elbe|Budapest was once two cities, Buda and Pest, on either side of the Danube.
W|What is the largest lake in Europe?|Lake Ladoga|Lake Geneva|Lake Balaton|Lake Como|Lake Ladoga, near St Petersburg, is almost 18,000 km².
M|Which is the highest mountain in Oceania (counting New Guinea)?|Puncak Jaya|Aoraki / Mount Cook|Mount Kosciuszko|Mount Wilhelm|Puncak Jaya, in Indonesian New Guinea, is 4,884 m and has small glaciers near the Equator.
M|Which is the highest mountain in Antarctica?|Vinson Massif|Mount Erebus|Mount Kirkpatrick|Mount Terror|Vinson Massif is 4,892 m tall and was first climbed in 1966.
C|Which country has the city of Marrakesh?|Morocco|Tunisia|Egypt|Algeria|Marrakesh's main square fills up every evening with food stalls and storytellers.
C|Which city is home to the world's oldest working subway, the Underground?|London|Paris|New York City|Budapest|The London Underground opened in 1863 with steam trains.
`
};
