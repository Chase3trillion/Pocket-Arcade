/* Movie Marathon quizzes. Each: id, name, blurb, icon, colour, prefixes (words a player may type in front of a title that we ignore),
   items: [year, title shown, extra accepted answers...].  The part after a colon (and before it, if no other film shares it)
   is accepted automatically, so only list other spellings / nicknames here.  Lists stop at 2025 so they stay complete. */
var MV_QUIZZES = [
{id: 'pixar', name: 'Pixar Movies', blurb: 'Every Pixar feature film, 1995 to 2025', icon: '🧸', col: '#4fb3ff', prefixes: ['pixars', 'pixar', 'disney pixars', 'disney pixar'], items: [
  [1995, 'Toy Story', 'toy story 1'], [1998, 'A Bug\'s Life', 'bugs life'], [1999, 'Toy Story 2'], [2001, 'Monsters, Inc.', 'monsters incorporated', 'monsters inc'],
  [2003, 'Finding Nemo'], [2004, 'The Incredibles', 'incredibles 1'], [2006, 'Cars', 'cars 1'], [2007, 'Ratatouille'], [2008, 'WALL-E', 'walle', 'wall e'],
  [2009, 'Up'], [2010, 'Toy Story 3'], [2011, 'Cars 2'], [2012, 'Brave'], [2013, 'Monsters University', 'monsters u'], [2015, 'Inside Out', 'inside out 1'],
  [2015, 'The Good Dinosaur'], [2016, 'Finding Dory'], [2017, 'Cars 3'], [2017, 'Coco'], [2018, 'Incredibles 2', 'the incredibles 2'], [2019, 'Toy Story 4'],
  [2020, 'Onward'], [2020, 'Soul'], [2021, 'Luca'], [2022, 'Turning Red'], [2022, 'Lightyear'], [2023, 'Elemental'], [2024, 'Inside Out 2'], [2025, 'Elio']]},

{id: 'mcu', name: 'Marvel Cinematic Universe', blurb: 'Every MCU movie, Iron Man (2008) to 2025', icon: '🦸', col: '#ff4d4d', prefixes: ['marvels', 'marvel'], items: [
  [2008, 'Iron Man', 'iron man 1'], [2008, 'The Incredible Hulk', 'hulk'], [2010, 'Iron Man 2'], [2011, 'Thor', 'thor 1'], [2011, 'Captain America: The First Avenger', 'captain america 1'],
  [2012, 'The Avengers', 'avengers', 'avengers 1', 'marvels the avengers'], [2013, 'Iron Man 3'], [2013, 'Thor: The Dark World', 'thor 2'], [2014, 'Captain America: The Winter Soldier', 'captain america 2'],
  [2014, 'Guardians of the Galaxy', 'guardians of the galaxy 1', 'gotg'], [2015, 'Avengers: Age of Ultron', 'avengers 2', 'ultron'], [2015, 'Ant-Man', 'antman', 'ant man 1'],
  [2016, 'Captain America: Civil War', 'captain america 3'], [2016, 'Doctor Strange', 'dr strange', 'doctor strange 1'], [2017, 'Guardians of the Galaxy Vol. 2', 'guardians of the galaxy 2', 'guardians of the galaxy volume 2', 'gotg 2', 'gotg vol 2'],
  [2017, 'Spider-Man: Homecoming', 'spiderman homecoming'], [2017, 'Thor: Ragnarok', 'thor 3'], [2018, 'Black Panther', 'black panther 1'], [2018, 'Avengers: Infinity War', 'avengers 3'],
  [2018, 'Ant-Man and the Wasp', 'antman and the wasp', 'ant man 2'], [2019, 'Captain Marvel'], [2019, 'Avengers: Endgame', 'avengers 4', 'end game'], [2019, 'Spider-Man: Far From Home', 'spiderman far from home'],
  [2021, 'Black Widow'], [2021, 'Shang-Chi and the Legend of the Ten Rings', 'shang chi', 'shangchi', 'legend of the ten rings'], [2021, 'Eternals', 'the eternals'],
  [2021, 'Spider-Man: No Way Home', 'spiderman no way home'], [2022, 'Doctor Strange in the Multiverse of Madness', 'multiverse of madness', 'doctor strange 2', 'dr strange 2', 'dr strange in the multiverse of madness'],
  [2022, 'Thor: Love and Thunder', 'thor 4'], [2022, 'Black Panther: Wakanda Forever', 'black panther 2'], [2023, 'Ant-Man and the Wasp: Quantumania', 'antman quantumania', 'ant man 3', 'quantumania'],
  [2023, 'Guardians of the Galaxy Vol. 3', 'guardians of the galaxy 3', 'guardians of the galaxy volume 3', 'gotg 3', 'gotg vol 3'], [2023, 'The Marvels'], [2024, 'Deadpool & Wolverine', 'deadpool 3'],
  [2025, 'Captain America: Brave New World', 'captain america 4'], [2025, 'Thunderbolts*', 'thunderbolts', 'the new avengers'], [2025, 'The Fantastic Four: First Steps', 'fantastic four', 'fantastic 4', 'the fantastic 4']]},

{id: 'disney', name: 'Disney Animated Movies', blurb: 'Walt Disney Animation, The Little Mermaid (1989) to 2025', icon: '🏰', col: '#c08bff', prefixes: ['disneys', 'disney'], items: [
  [1989, 'The Little Mermaid'], [1990, 'The Rescuers Down Under'], [1991, 'Beauty and the Beast'], [1992, 'Aladdin'], [1994, 'The Lion King'], [1995, 'Pocahontas'],
  [1996, 'The Hunchback of Notre Dame', 'hunchback'], [1997, 'Hercules'], [1998, 'Mulan'], [1999, 'Tarzan'], [1999, 'Fantasia 2000'], [2000, 'Dinosaur'],
  [2000, 'The Emperor\'s New Groove', 'emperors new groove'], [2001, 'Atlantis: The Lost Empire'], [2002, 'Lilo & Stitch', 'lilo and stitch'], [2002, 'Treasure Planet'],
  [2003, 'Brother Bear'], [2004, 'Home on the Range'], [2005, 'Chicken Little'], [2007, 'Meet the Robinsons'], [2008, 'Bolt'], [2009, 'The Princess and the Frog'],
  [2010, 'Tangled'], [2011, 'Winnie the Pooh'], [2012, 'Wreck-It Ralph', 'wreck it ralph'], [2013, 'Frozen', 'frozen 1'], [2014, 'Big Hero 6'], [2016, 'Zootopia', 'zootropolis'],
  [2016, 'Moana', 'moana 1', 'vaiana'], [2018, 'Ralph Breaks the Internet', 'wreck it ralph 2'], [2019, 'Frozen II', 'frozen 2'], [2021, 'Raya and the Last Dragon', 'raya'],
  [2021, 'Encanto'], [2022, 'Strange World'], [2023, 'Wish'], [2024, 'Moana 2', 'vaiana 2'], [2025, 'Zootopia 2', 'zootropolis 2']]},

{id: 'bestpic', name: 'Best Picture Winners', blurb: 'Every Oscar Best Picture winner for films from 2000 to 2024', icon: '🏆', col: '#ffcf4a', prefixes: [], items: [
  [2000, 'Gladiator'], [2001, 'A Beautiful Mind'], [2002, 'Chicago'], [2003, 'The Lord of the Rings: The Return of the King', 'lotr return of the king', 'lord of the rings 3'],
  [2004, 'Million Dollar Baby'], [2005, 'Crash'], [2006, 'The Departed'], [2007, 'No Country for Old Men'], [2008, 'Slumdog Millionaire'], [2009, 'The Hurt Locker'],
  [2010, 'The King\'s Speech', 'kings speech'], [2011, 'The Artist'], [2012, 'Argo'], [2013, '12 Years a Slave', 'twelve years a slave'], [2014, 'Birdman'],
  [2015, 'Spotlight'], [2016, 'Moonlight'], [2017, 'The Shape of Water'], [2018, 'Green Book'], [2019, 'Parasite'], [2020, 'Nomadland'], [2021, 'CODA'],
  [2022, 'Everything Everywhere All at Once', 'everything everywhere'], [2023, 'Oppenheimer'], [2024, 'Anora']]},

{id: 'bond', name: 'James Bond Films', blurb: 'All 25 official 007 films', icon: '🍸', col: '#e8e8e8', prefixes: ['james bond', 'bond', '007'], items: [
  [1962, 'Dr. No', 'doctor no'], [1963, 'From Russia with Love'], [1964, 'Goldfinger'], [1965, 'Thunderball', 'thunder ball'], [1967, 'You Only Live Twice'],
  [1969, 'On Her Majesty\'s Secret Service', 'ohmss', 'on her majestys secret service'], [1971, 'Diamonds Are Forever'], [1973, 'Live and Let Die'], [1974, 'The Man with the Golden Gun'],
  [1977, 'The Spy Who Loved Me'], [1979, 'Moonraker'], [1981, 'For Your Eyes Only'], [1983, 'Octopussy'], [1985, 'A View to a Kill'], [1987, 'The Living Daylights'],
  [1989, 'Licence to Kill', 'license to kill'], [1995, 'GoldenEye', 'golden eye'], [1997, 'Tomorrow Never Dies'], [1999, 'The World Is Not Enough'], [2002, 'Die Another Day'],
  [2006, 'Casino Royale'], [2008, 'Quantum of Solace'], [2012, 'Skyfall', 'sky fall'], [2015, 'Spectre', 'specter'], [2021, 'No Time to Die']]},

{id: 'starwars', name: 'Star Wars Movies', blurb: 'All 11 live-action Star Wars films', icon: '🌌', col: '#7ee0ff', prefixes: ['star wars episode i', 'star wars episode ii', 'star wars episode iii', 'star wars episode iv', 'star wars episode v', 'star wars episode vi', 'star wars episode vii', 'star wars episode viii', 'star wars episode ix', 'star wars episode 1', 'star wars episode 2', 'star wars episode 3', 'star wars episode 4', 'star wars episode 5', 'star wars episode 6', 'star wars episode 7', 'star wars episode 8', 'star wars episode 9', 'star wars'], items: [
  [1977, 'A New Hope', 'star wars', 'new hope', 'episode 4', 'episode iv'], [1980, 'The Empire Strikes Back', 'empire strikes back', 'episode 5', 'episode v'],
  [1983, 'Return of the Jedi', 'episode 6', 'episode vi'], [1999, 'The Phantom Menace', 'episode 1', 'episode i'], [2002, 'Attack of the Clones', 'episode 2', 'episode ii'],
  [2005, 'Revenge of the Sith', 'episode 3', 'episode iii'], [2015, 'The Force Awakens', 'episode 7', 'episode vii'], [2016, 'Rogue One: A Star Wars Story', 'rogue one', 'rogue 1'],
  [2017, 'The Last Jedi', 'episode 8', 'episode viii'], [2018, 'Solo: A Star Wars Story', 'solo'], [2019, 'The Rise of Skywalker', 'episode 9', 'episode ix']]},

{id: 'wizard', name: 'Wizarding World', blurb: 'The 8 Harry Potter films and 3 Fantastic Beasts films', icon: '⚡', col: '#ffb347', prefixes: ['harry potter and the', 'harry potter', 'fantastic beasts and the', 'fantastic beasts'], items: [
  [2001, 'Harry Potter and the Philosopher\'s Stone', 'philosophers stone', 'sorcerers stone', 'harry potter and the sorcerers stone', 'harry potter 1'],
  [2002, 'Harry Potter and the Chamber of Secrets', 'chamber of secrets', 'harry potter 2'], [2004, 'Harry Potter and the Prisoner of Azkaban', 'prisoner of azkaban', 'harry potter 3'],
  [2005, 'Harry Potter and the Goblet of Fire', 'goblet of fire', 'harry potter 4'], [2007, 'Harry Potter and the Order of the Phoenix', 'order of the phoenix', 'harry potter 5'],
  [2009, 'Harry Potter and the Half-Blood Prince', 'half blood prince', 'harry potter 6'], [2010, 'Harry Potter and the Deathly Hallows – Part 1', 'deathly hallows part 1', 'deathly hallows 1', 'deathly hallows pt 1', 'harry potter 7'],
  [2011, 'Harry Potter and the Deathly Hallows – Part 2', 'deathly hallows part 2', 'deathly hallows 2', 'deathly hallows pt 2', 'harry potter 8'],
  [2016, 'Fantastic Beasts and Where to Find Them', 'fantastic beasts', 'where to find them', 'fantastic beasts 1'], [2018, 'Fantastic Beasts: The Crimes of Grindelwald', 'crimes of grindelwald', 'fantastic beasts 2'],
  [2022, 'Fantastic Beasts: The Secrets of Dumbledore', 'secrets of dumbledore', 'fantastic beasts 3']]},

{id: 'fast', name: 'Fast & Furious', blurb: 'All 11 films, Hobbs & Shaw included', icon: '🏎️', col: '#ff8a3d', prefixes: ['fast and furious presents', 'the fast saga'], items: [
  [2001, 'The Fast and the Furious', 'fast and the furious 1', 'fast 1'], [2003, '2 Fast 2 Furious', 'too fast too furious', 'fast 2'], [2006, 'The Fast and the Furious: Tokyo Drift', 'fast and furious tokyo drift', 'fast 3'],
  [2009, 'Fast & Furious', 'fast and furious 4', 'fast 4'], [2011, 'Fast Five', 'fast 5', 'fast and furious 5'], [2013, 'Fast & Furious 6', 'fast 6', 'furious 6'],
  [2015, 'Furious 7', 'fast 7', 'fast and furious 7'], [2017, 'The Fate of the Furious', 'fast 8', 'f8', 'fast and furious 8'], [2019, 'Hobbs & Shaw', 'hobbs and shaw'],
  [2021, 'F9', 'f9 the fast saga', 'fast 9', 'fast and furious 9'], [2023, 'Fast X', 'fast 10', 'fast and furious 10']]},

{id: 'nolan', name: 'Christopher Nolan Films', blurb: 'All 12 of his films, 1998 to 2023', icon: '🎞️', col: '#9fb4ff', prefixes: [], items: [
  [1998, 'Following'], [2000, 'Memento'], [2002, 'Insomnia'], [2005, 'Batman Begins'], [2006, 'The Prestige'], [2008, 'The Dark Knight', 'dark knight'],
  [2010, 'Inception'], [2012, 'The Dark Knight Rises', 'dark knight rises'], [2014, 'Interstellar'], [2017, 'Dunkirk'], [2020, 'Tenet'], [2023, 'Oppenheimer']]},

{id: 'jurassic', name: 'Jurassic Park & World', blurb: 'All 7 dinosaur films', icon: '🦖', col: '#9ee06a', prefixes: [], items: [
  [1993, 'Jurassic Park', 'jurassic park 1'], [1997, 'The Lost World: Jurassic Park', 'jurassic park 2', 'lost world'], [2001, 'Jurassic Park III', 'jurassic park 3'],
  [2015, 'Jurassic World', 'jurassic world 1'], [2018, 'Jurassic World: Fallen Kingdom', 'jurassic world 2'], [2022, 'Jurassic World Dominion', 'jurassic world 3', 'dominion'],
  [2025, 'Jurassic World Rebirth', 'rebirth', 'jurassic world 4']]},

{id: 'middle', name: 'Middle-earth Movies', blurb: 'The Lord of the Rings and The Hobbit trilogies', icon: '💍', col: '#e6c36a', prefixes: ['the lord of the rings', 'lord of the rings', 'lotr', 'the hobbit', 'hobbit'], items: [
  [2001, 'The Lord of the Rings: The Fellowship of the Ring', 'fellowship', 'lord of the rings 1'], [2002, 'The Lord of the Rings: The Two Towers', 'two towers', 'lord of the rings 2'],
  [2003, 'The Lord of the Rings: The Return of the King', 'return of the king', 'lord of the rings 3'], [2012, 'The Hobbit: An Unexpected Journey', 'unexpected journey', 'hobbit 1'],
  [2013, 'The Hobbit: The Desolation of Smaug', 'desolation of smaug', 'hobbit 2'], [2014, 'The Hobbit: The Battle of the Five Armies', 'battle of the five armies', 'battle of the 5 armies', 'hobbit 3']]},

{id: 'spidey', name: 'Spider-Man Movies', blurb: 'Every Spider-Man film, live-action and Spider-Verse, 2002 to 2025', icon: '🕷️', col: '#ff5a6e', prefixes: ['marvels', 'marvel'], items: [
  [2002, 'Spider-Man', 'spider man 1'], [2004, 'Spider-Man 2'], [2007, 'Spider-Man 3'], [2012, 'The Amazing Spider-Man', 'amazing spider man 1'], [2014, 'The Amazing Spider-Man 2'],
  [2017, 'Spider-Man: Homecoming'], [2018, 'Spider-Man: Into the Spider-Verse', 'spider verse 1'], [2019, 'Spider-Man: Far From Home'], [2021, 'Spider-Man: No Way Home'],
  [2023, 'Spider-Man: Across the Spider-Verse', 'spider verse 2']]}
];
