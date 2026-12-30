# Sokoban test levels
On `sokoban-trial.html` (not linked, not in the sitemap), built by `node tools/sokoban/trial.js`. The number is the place on the page; keep the order, the records go by it.

## Round 1 (Dec 30, 2026): two per mechanic, first an easier one, then a real problem
| # | Mechanic | Name | Pushes / moves | You'd think..., but... | Owner / friends |
|---|---|---|---|---|---|
| 1 | crates | Off the X | 13 / 41 | the top crates can go straight to an X, but they block the third one, so one is parked in the corner first | Owner, Dec 30: great, but not one a newcomer gets right away |
| 2 | crates | The Spare Room | 22 / 59 | two crates start next to their X, but nobody can get round them, so the room above is for parking, and one crate leaves its X again | Owner, Dec 30: good; easier than 1, which is fine |
| 3 | ice | First Slide | 10 / 40 | the middle crate goes right, but the ice needs the right one gone first; the slide carries it onto the X | Owner, Dec 30: great, liked it a lot, keep; may overwhelm someone just starting |
| 4 | ice | One Tile of Ice | 18 / 48 | the upper crate only has to go up, but you can't get under it; pushed down it slides past, so the lower crate has to stand there as a brake, leave, and come back | Owner, Dec 30: quite easy, and right for that: a good level soon after ice is introduced, to learn how it works |
| 5 | holes | Mind the Gaps | 9 / 22 | the hole by the X is the only one that matters, but you need to stand on the other one to push the last crate up | |
| 6 | holes | Two Rooms, One Road | 23 / 92 | a crate belongs on the X next to the hole, but then you can't get behind the others; the first crate goes over the X into the hole to make room for you | |
| 7 | one-way | This Way Only | 9 / 27 | each crate goes up to the X above it, but one of them is needed on the other side of the arrow | |
| 8 | one-way | A Single Arrow | 26 / 68 | the arrow shows a short cut to the left, but every crate belongs on the right; you use it to get behind them | |
| 9 | gates | Hold the Door | 9 / 22 | both crates stand next to an X, but you are on the wrong side; one holds the door while you go round | |
| 10 | gates | Behind the Gate | 27 / 99 | one crate holds the door and one goes in, but the door crate has its own X, and the two have to swap jobs | |

Found with `ideas.js` (about 190 candidates), then picked by hand. Tries: `SELECT * FROM tries WHERE g = 'sokoban-trial'`; votes: `g = 'sokoban-trial-vote'` (moves = how hard: 1 too easy, 2 just right, 3 too hard; x = fun: 1 boring, 2 OK, 3 fun; win = had solved it).

### What the owner said (Dec 30, 2026; levels 5-10 still to be played, nothing new to be made before that)
- These are much better than the levels made before for 34-144.
- By difficulty: 2 is easier than 1. For ice, 4 comes before 3 (the other way round than planned).
- After a new mechanic comes a level that lets people understand how it works; that understanding is the tool they use on the harder ones. A hard level right away is too confusing.
- The owner got better while playing, so a level that feels fine to them may still be too much for a beginner.

### Asked for by the owner, not made yet
From two photos of another Sokoban site (its game 5). Only crates; three of the four start on a target. Checked: solvable in 62 moves, and the position in the second photo is reached in exactly 31 moves and 8 pushes, so the board is copied right. It is someone else's level: settle that with the owner before it goes in the game.

    #########
    #   #   #
    #   .   #
    ## #*####
    #   * $ #
    #   * @ #
    #########
