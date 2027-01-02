# Sokoban test levels
On `sokoban-trial.html` (not linked, not in the sitemap), built by `node tools/sokoban/trial.js`. The number is the place on the page; keep the order, the records go by it.

## Round 1 (Dec 30, 2026): two per mechanic, first an easier one, then a real problem
| # | Mechanic | Name | Pushes / moves | You'd think..., but... | Owner / friends |
|---|---|---|---|---|---|
| 1 | crates | Off the X | 13 / 41 | the top crates can go straight to an X, but they block the third one, so one is parked in the corner first | Owner, Dec 30: great, but not one a newcomer gets right away |
| 2 | crates | The Spare Room | 22 / 59 | two crates start next to their X, but nobody can get round them, so the room above is for parking, and one crate leaves its X again | Owner, Dec 30: good; easier than 1, which is fine |
| 3 | ice | First Slide | 10 / 40 | the middle crate goes right, but the ice needs the right one gone first; the slide carries it onto the X | Owner, Dec 30: great, liked it a lot, keep; may overwhelm someone just starting |
| 4 | ice | One Tile of Ice | 18 / 48 | the upper crate only has to go up, but you can't get under it; pushed down it slides past, so the lower crate has to stand there as a brake, leave, and come back | Owner, Dec 30: quite easy, and right for that: a good level soon after ice is introduced, to learn how it works |
| 5 | holes | Mind the Gaps | 9 / 22 | the hole by the X is the only one that matters, but you need to stand on the other one to push the last crate up | Owner, Dec 30: "as easy as it should ever get": at most the very first hole level, then an actual challenge |
| 6 | holes | Two Rooms, One Road | 23 / 92 | a crate belongs on the X next to the hole, but then you can't get behind the others; the first crate goes over the X into the hole to make room for you | Owner, Dec 30: quite challenging, not too much: not obvious, but people can work it out. The hole at the top right does nothing and only confuses at the start |
| 7 | one-way | This Way Only | 9 / 27 | each crate goes up to the X above it, but one of them is needed on the other side of the arrow | Owner, Dec 30: quite good, one of the first arrow levels |
| 8 | one-way | A Single Arrow | 26 / 68 | the arrow shows a short cut to the left, but every crate belongs on the right; you use it to get behind them | Owner, Dec 30: solid, keep; not the easiest, took the longest |
| 9 | gates | Hold the Door | 9 / 22 | both crates stand next to an X, but you are on the wrong side; one holds the door while you go round | Owner, Dec 30: definitely too easy; gates need a more interesting first level |
| 10 | gates | Behind the Gate | 27 / 99 | one crate holds the door and one goes in, but the door crate has its own X, and the two have to swap jobs | Owner, Dec 30: good, keep; may stump some |

Found with `ideas.js` (about 190 candidates), then picked by hand. Tries: `SELECT * FROM tries WHERE g = 'sokoban-trial'`; votes: `g = 'sokoban-trial-vote'` (moves = how hard: 1 too easy, 2 just right, 3 too hard; x = fun: 1 boring, 2 OK, 3 fun; win = had solved it).

### What the owner said (Dec 30, 2026; after playing all ten)
- These are much better than the levels made before for 34-144.
- By difficulty: 2 is easier than 1. For ice, 4 comes before 3 (the other way round than planned).
- After a new mechanic comes a level that lets people understand how it works; that understanding is the tool they use on the harder ones. A hard level right away is too confusing.
- One easier level per mechanic is enough, and even that one has to be interesting. From level 30 on players know the game: don't baby them.
- Nothing on the board that does no real work, like the hole in level 6: it only confuses at the start.
- Best kind (level 6): not obvious, but people won't get stuck.
- The owner got better while playing, so a level that feels fine to them may still be too much for a beginner.

The owner's own tries (moves / least, time; all won): 1 63/41, third try. 2 72/59, 45 s. 3 64/40, 94 s. 4 50/48, 15 s. 5 26/22, 5 s. 6 166/92, 257 s. 7 55/27, 58 s. 8 second try, 82/68, after 293 s on the first. 9 24/22, 6 s. 10 109/99, 89 s.

## Round 2 (Dec 30, 2026): after the owner's verdicts
| # | Mechanic | Name | Pushes / moves | You'd think..., but... | Owner / friends |
|---|---|---|---|---|---|
| 11 | crates | Four in a Column | 16 / 62 | three crates are on their X already, but they are the wall in your way, so they have to leave | Owner, Dec 30: definitely not too easy; probably harder than 12 |
| 12 | crates | Two Rooms | 18 / 68 | level 6 without its hole and spare crate: same rooms, only crates | Owner, Dec 30: definitely not too easy |
| 13 | holes | Bridge the Gap | 15 / 47 | first hole level with something to work out: one X lies behind the hole, so a crate is given up to make the road, but the crates are packed tight | Owner, Dec 30: fine as a first hole level, depending on where in the game it comes (its missing wall corner is fixed) |
| 14 | holes | Build the Road | 28 / 68 | one X behind two holes in a row: all three crates go the same way, and the order and the room to turn are the problem | Owner, Dec 30: even better than 13 to introduce holes: still needs a good solution, fills two holes, and simple because there is only one X |
| 15 | gates | The Doorkeeper | 18 / 40 | the plate crate opens the gate, but it has an X of its own, and there is hardly room to pass | Owner, Dec 30: alright, not too bad to introduce gates |
| 16 | gates | One Lets the Other In | 20 / 52 | the X on the left can only be filled from above, and the way there is through the gate, so the other crate has to stand on the plate first | Owner, Dec 30: a bit tough, but a good puzzle |
| 17 | ice | Two Tiles of Ice | 18 / 63 | the X's are close, but on the ice a crate only stops where another crate stands | Owner, Dec 30: good; not easy for sure, not a beginner puzzle; solved by intuition from how the crates stood and where there was room |
| 18 | one-way | Two Arrows | 30 / 92 | both arrows are needed to get behind the crates; the longest one | Owner, Dec 30: very hard, not solved yet; good to keep for a higher difficulty round |

**The curve (owner, Dec 30, 2026):** when a new mechanic comes in, only the first and probably the second level are easier than the levels just before it; then the difficulty picks up where it left off. How easy depends on how far into the game it is: the player is good by then, and a tip says what the tile does.

The owner's tries (moves / least, time of the win): 11 third try, 66/62, 35 s. 12 136/68, 173 s. 13 47/47, 104 s. 14 92/68, 57 s. 15 46/40, 36 s. 16 fourth try, 68/52, 31 s. 17 second try, 89/63, 71 s. 18 five tries, not solved.

Number 11 was copied from two photos the owner took of another Sokoban site (its game 5); the position in the second photo is reached in exactly 31 moves and 8 pushes, so it is copied right. It is someone else's level: settle that with the owner before it goes in the game.

    #########
    #   #   #
    #   .   #
    ## #*####
    #   * $ #
    #   * @ #
    #########

## Round 3 (Dec 30, 2026): big boards for sections 10, 11 and 12
Two small problems joined by one doorway, and at least one crate has to change rooms (`big.js`). Rising on purpose.
| # | Size | Name | Crates | Pushes / moves | What it is about | Owner / friends |
|---|---|---|---|---|---|---|
| 19 | 13 x 7 | Arrows and a Gate | 5 | 29 / 85 | arrows on the left, plate and gate on the right; a crate from the left has to go over | |
| 20 | 11 x 10 | The Way Round | 5 | 28 / 107 | only a plate and a gate, but the room at the top right has to be cleared first and the plate crate has to go up and out again | |
| 21 | 14 x 9 | Over and Across | 6 | 46 / 130 | two holes between the rooms: which crates become the road, and one crate has to travel all the way over it | |
| 22 | 15 x 8 | The Long Haul | 5 | 59 / 169 | the crates on the right make the road, then two of the others go the whole way to the left, past the gate | |

Owner on round 3 (Dec 30, 2026): "i like it all, put it all in". All four and the 14 liked smaller ones are in the real game now; which went where is in LEVEL-DESIGN.md.

## Round 4 (Dec 30, 2026): for the 18 weak levels before land 10
All in the game since Jan 2, 2027 (where: LEVEL-DESIGN.md, point 8); the owner played 23, 24 and 26 and trusts the others. "For" = the level it was made to replace, by the old numbers. D = difficulty by `think.js`. Found with `ideas.js`, which got mixes of two and three mechanics; every special tile was tried as floor and as wall, and changes the level both times.
| # | For | Mechanic | Name | Pushes / moves | D | What it is about | Owner / friends |
|---|---|---|---|---|---|---|---|
| 23 | 54 | gates | Hold It Open | 16 / 55 | 91 | both X's are behind the gate: one crate keeps it open while you walk round to send the other one over, then they swap | Owner, Jan 2, 2027: likes it quite a bit |
| 24 | 64 | ice | Slippery Middle | 16 / 57 | 99 | two ice tiles in the middle: crates get in each other's way there, and one has to stop another | Owner, Jan 2, 2027: good too |
| 25 | 74 | arrow and gate | Left Turn Only | 15 / 65 | 93 | the plate crate has to come off again, and the arrow lets you through one way only | |
| 26 | 77 | ice and gate | Stop Right There | 18 / 73 | 93 | a single ice tile in the only wide spot: a crate pushed onto it goes one further than you want, and both crates have to pass by the gate | Owner, Jan 2, 2027: good |
| 27 | 78 | arrow and gate | The Short Way Down | 18 / 68 | 96 | the arrow is your short cut to get behind the crates, the gate crate has to be used twice | |
| 28 | 79 | ice and gate | Back Over the Ice | 18 / 68 | 98 | the crate on the plate has an X of its own, across the ice | |
| 29 | 81 | arrows and hole | Up, Down, Gone | 21 / 63 | 120 | one crate fills the hole so you can stand there, the arrows decide which side you come out on | |
| 30 | 85 | hole and gate | Four Crates, One Gone | 18 / 44 | 110 | the hole blocks the way behind the gate, so one crate goes through the gate first to fill it | |
| 31 | 86 | hole and gate | Corner Shop | 19 / 65 | 112 | the X in the corner can only be filled over the filled hole, through the gate | |
| 32 | 88 | arrow and gate | Taking Turns | 20 / 71 | 107 | only two crates, but they change places on the plate again and again | |
| 33 | 89 | arrows and gate | Round and Round | 23 / 77 | 109 | two arrows make a one-way road round the board; the lower crate has to go up and hold the gate | |
| 34 | 91 | arrow and gate | The Side Door | 23 / 72 | 116 | three crates packed together, and one X outside that you reach only through the gate | |
| 35 | 95 | ice and arrow | Three in a Row | 27 / 78 | 138 | three X's side by side: which one is filled first; the arrow and the ice carry the crates up one after the other | |
| 36 | 96 | hole and gate | Down the Stairs | 28 / 91 | 147 | four crates, one for the hole and three down to the corner; the gate shuts whenever the plate crate leaves | |
| 37 | 98 | ice and gate | Thin Ice | 20 / 87 | 107 | only two crates; one has to stop the other on the ice, and one of them ends below, past the plate | |
| 38 | 100 | ice, hole and gate | Tiny but Tricky | 19 / 74 | 115 | the smallest board with three mechanics: one crate for the hole, one for the gate, and hardly any room | |
| 39 | 103 | ice, hole and gate | The Long Shelf | 24 / 72 | 125 | the crate for the hole has to come first, and the gate leads round to the other side | |
| 40 | 104 | ice and gate | Two Below | 27 / 97 | 133 | two X's below the ice and one above; every crate has to cross the middle | |

## Round 5 (Dec 30, 2026): 32 big boards, so all of 109-144 is big
All in the game since Jan 2, 2027 (where: LEVEL-DESIGN.md, point 8); the owner played 23, 24 and 26 and trusts the others. "For" = the level it was made to replace, by the old numbers; 117, 120, 132 and 143 are the big ones that are in already. Made by `big.js`, 288 candidates, 274 passed the tile checks; picked for a steady climb, different mechanics and no room used twice. "Rooms" = how often the solution goes from one room to the other. The solutions were NOT walked through one by one, so there is no one-line idea yet: ask the owner what each one felt like.
| # | For | Mechanic | Name | Size | Crates | Pushes / moves | Rooms | Owner / friends |
|---|---|---|---|---|---|---|---|---|
| 41 | 109 | only crates | Low Road, High Road | 15 x 9 | 6 | 24 / 87 | 2 | |
| 42 | 110 | ice and gate | Upstairs Slide | 14 x 10 | 6 | 25 / 99 | 3 | |
| 43 | 111 | holes and gate | Past the Hole | 11 x 9 | 5 | 25 / 74 | 6 | |
| 44 | 112 | only crates | Three Corners | 15 x 9 | 6 | 23 / 115 | 2 | |
| 45 | 113 | ice and holes | Ice in the Annex | 13 x 9 | 6 | 25 / 82 | 5 | |
| 46 | 114 | gate and arrows | Two Arms | 13 x 8 | 5 | 25 / 72 | 3 | |
| 47 | 115 | holes and arrows | The Back Corridor | 15 x 9 | 6 | 26 / 114 | 2 | |
| 48 | 116 | ice and holes | Bottleneck | 13 x 7 | 6 | 28 / 87 | 3 | |
| 49 | 118 | only crates | The Long Hall | 15 x 6 | 6 | 26 / 63 | 3 | |
| 50 | 119 | holes, gate and arrows | Staircase | 14 x 10 | 5 | 28 / 90 | 3 | |
| 51 | 121 | gate and arrows | Gate in the Gap | 13 x 9 | 5 | 29 / 86 | 4 | |
| 52 | 122 | ice and holes | Upper and Lower | 7 x 11 | 6 | 30 / 66 | 6 | |
| 53 | 123 | holes, gate and arrows | Around the Middle | 12 x 10 | 6 | 31 / 73 | 3 | |
| 54 | 124 | gate | The Drawbridge | 13 x 10 | 5 | 35 / 134 | 3 | |
| 55 | 125 | gate | Tower and Cellar | 11 x 10 | 5 | 34 / 129 | 4 | |
| 56 | 126 | ice and gate | Three Halls | 13 x 9 | 5 | 35 / 109 | 4 | |
| 57 | 127 | holes | The Crooked Corridor | 12 x 10 | 6 | 39 / 127 | 3 | |
| 58 | 128 | gate | The Winding Way | 13 x 9 | 5 | 40 / 106 | 5 | |
| 59 | 129 | holes, gate and arrows | Uphill Arrow | 12 x 11 | 5 | 39 / 150 | 3 | |
| 60 | 130 | gate | The Courtyard | 13 x 7 | 5 | 40 / 149 | 3 | |
| 61 | 131 | holes and gate | Back and Forth | 14 x 8 | 5 | 44 / 135 | 8 | |
| 62 | 133 | gate | Deep Cellar | 11 x 10 | 5 | 43 / 123 | 4 | |
| 63 | 134 | holes | Two Pits | 13 x 10 | 6 | 46 / 148 | 3 | |
| 64 | 135 | ice and gate | Ice Wing | 14 x 9 | 5 | 46 / 154 | 4 | |
| 65 | 136 | ice and holes | The Far Room | 15 x 8 | 6 | 47 / 131 | 4 | |
| 66 | 137 | holes and gate | The Last Plank | 15 x 10 | 5 | 52 / 154 | 4 | |
| 67 | 138 | ice, holes and gate | Frozen Gate | 12 x 10 | 6 | 50 / 139 | 7 | |
| 68 | 139 | holes and gate | The Long Way Down | 15 x 10 | 6 | 54 / 141 | 5 | |
| 69 | 140 | ice and gate | The Fishhook | 10 x 11 | 6 | 54 / 157 | 9 | |
| 70 | 141 | holes and gate | Hidden Workshop | 12 x 10 | 6 | 55 / 184 | 3 | |
| 71 | 142 | holes | Six Crates | 14 x 9 | 6 | 61 / 196 | 5 | |
| 72 | 144 | holes | The Last Warehouse | 13 x 9 | 6 | 64 / 188 | 4 | |
