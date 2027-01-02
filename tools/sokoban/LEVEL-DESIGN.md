# Sokoban: how levels are designed, and why

Read this before making, choosing or changing any Sokoban level. The test levels and what people said about them are in `TRIALS.md`.
**Keep it up to date:** when levels change, add a line to "What changed and why", with the reason. Mark what the owner decided and what is only a proposal. Don't delete old entries.

## What the owner decided (Dec 30, 2026)
1. **The first 33 old levels are good.** "I have beaten them all and I know they are good." Never change those boards. They are now levels 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 20, 24, 34, 35, 36, 47, 48, 54, 55, 58, 59, 69, 71, 84, 88, 99, 101, 102, 104, 108.
2. **Old levels 8, 11 and 16 were too hard for their place** and moved back (now 24, 36 and 35), so that difficulty climbs properly.
3. **A mechanic has to be needed.** In many levels after 33 the obstacles are "completely useless ... they dont even need to be used to solve the puzzle".
4. **No dummy easy levels.** "Some of the puzzles are just beyond dummy easy, no fun at all." Named as bad: 61 and 62.
5. **The Bloxorium rules count here too** ("pretty much all of the logic and points I brought up regarding the bloxorium level generation should mostly apply"). In `tools/bloxorium/LEVEL-DESIGN.md` in full; for Sokoban they mean:
   - The player works WITH a mechanic and has to work out what it changes. "Used once" is not enough.
   - The board is a fair clue. Simple is often better: few parts, a small floor.
   - Never do something only to undo it. Pushing a crate back is fine when something changed in between.
   - Logic, not trying things out: every push can be foreseen from the board and the tip.
   - One new thing at a time, first in a much easier level, then the real problem. Easier is not the same as empty: it still has one thing to work out.
   - Every special tile on the board has a job. No decoys.
   - A promise to the player (every tile has a job) holds in every level; it says WHAT is needed, never HOW or WHEN.
   - Difficulty is not the number of pushes. Know which levels are a jump.
   - After playing the test levels: **one** easier level per mechanic, and even that one must be interesting ("dummy easy" is out); the next is a real problem. From level 30 on players know the game: don't baby them.
   - **After a new mechanic, only the first and probably the second level are easier than the ones before it; then the difficulty picks up where it left off.** How easy depends on the place in the game (owner, Dec 30, 2026, after test levels 11-18).
   - Nothing that only confuses at the start. A hole that just swallows a spare crate is a bin, not a mechanic (test level 6).
6. **Two test levels per mechanic**, for the owner and friends to play, "so you have proper feedback".

7. **Lands 10, 11 and 12 (109-144) get bigger boards** (Dec 30, 2026), so the view is zoomed out a little to fit everything in; the difficulty must be scaled properly, because size can make it explode.

8. **The order of the map (owner, Jan 2, 2027; newer than everything here about which land has which tile):** land 2 = Great Wave Harbour brings in the holes, 3 = Snow Country the ice, 4 = Bamboo Forest plates and gates, 5 = Cherry Blossom Park one-way tiles, **each with that one tile and no other**. "Only after these sections should the player be introduced to the levels that have more than one special game mechanic": first two at a time, later "maybe 3 or something, as long as the difficulty scales appropriately". Levels without any special tile are fine in every land, "especially in the beginning". The difficulty climbs inside every land and over the whole map. `node tools/sokoban/order.js` checks the tiles, `order.js climb` the difficulty.

Where every level came from (a number = its number before that day, t = test level):
| Land | Name and tiles | Levels in order |
|---|---|---|
| 1 | Mountain Village | nothing (only crates) | 1 2 3 4 5 6 7 8 9 10 11 12 |
| 2 | Great Wave Harbour | holes, nothing else | 13 40 42 41 39 38 43 16 23 37 28 17 |
| 3 | Snow Country | ice, nothing else | 61 62 63 67 t24 69 66 70 71 35 15 14 |
| 4 | Bamboo Forest | plates and gates, nothing else | 49 50 53 t23 51 55 57 56 59 58 22 47 |
| 5 | Cherry Blossom Park | one-way tiles, nothing else | 32 65 33 52 34 24 19 68 45 20 36 108 |
| 6 | Maple Temple | two kinds together | 73 99 76 87 44 t27 102 90 27 t33 21 106 |
| 7 | Lantern Festival | two kinds together | t26 t25 101 t32 80 t31 82 46 t29 72 83 18 |
| 8 | Ninja Castle | two kinds together | t28 t30 t37 25 t34 105 93 60 94 92 t40 t35 |
| 9 | Ghost Graveyard | three kinds together | 75 97 30 t38 29 31 t39 26 84 t36 107 48 |
| 10 | Demon Volcano | big boards | t41 t43 t46 t44 t47 t49 t45 117 t42 t48 t50 120 |
| 11 | Neon City | big boards | t52 t53 t51 t56 t58 t57 132 t61 t55 t54 t59 t60 |
| 12 | Golden Heaven | big boards, the hardest | t62 t64 t63 143 t66 t68 t65 t67 t69 t70 t71 t72 |

- Lands 1-5 hold what the owner asked for; the rest of the placing is Claude's: by `D` from `think.js`, with the owner's own verdicts on the test levels going first (t14 and t13 for holes, t4 before t3 for ice, t15 for gates, t7 for arrows).
- Level 13 stays at 13 because the owner had put it there that same day. Old 47 is now 48; old 48 has three kinds of tiles and so had to leave the forties: it ends land 9 (108).
- There are only 7 good levels with nothing but one-way tiles, so land 5 has 5 levels with only crates. More arrow levels would be the first thing to make.
- To look at again: in 103 (t39) and 131 (t59) the way to win goes through the gate, but the gate happens to be open already, so it changes next to nothing (`worth.js`); 122 (t53) the same for its arrows. `judge.js` passes all three.
- One level each with only holes, ice or gates was left over and stands in lands 7 and 8.

### Big boards: how the difficulty is kept in hand (owner, Dec 30, 2026, about the four test boards and this plan: "i like it all, put it all in")
- Two small problems with one doorway between them. A player can think about one room at a time.
- At least one crate must change rooms, so it is one puzzle and not two glued together. `turns` = how often the solution goes from one room to the other.
- What goes up step by step: first the crates and the rooms, then pushes and `turns`. Not all at once. About 28 pushes at the start of land 10, about 60 at the end of land 12 (*proposal*).
- At most 15 x 11 squares, or the squares get too small on a phone.

### What is different from Bloxorium
- **A push can't be taken back** (only one undo per try), and a crate in a corner is lost. So dead ends belong to Sokoban, but they must be easy to see. The old good levels have them too: 14% to 79% of the reachable positions are lost.
- **The target squares are an extra clue** and an extra trap: a crate that stands on one may have to leave it again.
- **The crates are the tools.** Brake, plug, weight, wall: ask which job each crate has.

## What was wrong with the levels after 33 (measured Dec 30, 2026 with `judge.js`)
| Middle value | the 33 old levels | the other 111 |
|---|---|---|
| pushes | 31 | 18 |
| floor squares | 33 | 24 |

Both kinds switch crates about as often (7 times), so the newer ones are the same sort of puzzle cut short.
- **A special tile that can be ignored (26 levels):** 32, 45, 56, 61, 62, 66, 68, 74, 77, 78, 79, 81, 88, 89, 91, 95, 98, 104, 109, 123, 124, 125, 127, 128, 133, 142. In 61 and 62 the shortest solution never touches the ice.
- **Too easy, though the tile is needed (10 more):** 40, 49, 52, 53, 54, 64, 65, 85, 86, 110: a simulated beginner who just pushes crates towards the targets wins more than 25% of the tries.
- **Why the old check let them through:** `worth.js` turned the tile into plain floor and looked whether the solution got shorter. A patch of ice that is only something to walk round passes that test. The question has to be: *what happens if the player refuses to use it?*
- Two tiles of the first 33 can be ignored as well, and four of those levels are easy for the simulated beginner (1, 2 and the old 6 and 32). The owner likes them; they stay. So the computer never overrules the owner.

These 36 are the first to replace, once the test levels are approved.

**State on Dec 30, 2026 (evening):** 14 of the 41 are replaced by liked test levels, and four big boards are in. Game level <- test level: 32<-7, 37<-14, 40<-13, 45<-8, 49<-15, 52<-1, 53<-16, 56<-10, 61<-4, 62<-3, 65<-12, 66<-17, 68<-2, 108<-18, 117<-20, 120<-19, 132<-21, 143<-22. Test level 11 stays out (someone else's design).
Still to replace before land 10: 54, 64, 74, 77, 78, 79, 81, 85, 86, 88, 89, 91, 95, 96, 98, 100, 103, 104. Lands 10-12: everything but 117, 120, 132 and 143 still needs a big board (32 levels).

## What each mechanic can do that nothing else can (build a level on one of these)
| Mechanic | Ideas |
|---|---|
| Only crates | A crate leaves its target again to let another through. A room to park a crate. Who goes first. |
| Ice | A crate stops where you could never push it. It slides PAST the place you want, so another crate has to stand there as a brake. Once it slid to the wall it can't come back. |
| Holes | A crate turns into floor: a road for the others, or the spot you have to stand on. Which crate do you give up, and when? |
| One-way tiles | A place you can enter but not leave. A road that is open for a crate and shut for you on the way back. |
| Plates and gates | Somebody has to hold the door. The crate on the plate is needed elsewhere too, so the crates take turns. The door shuts behind you. |

## How to make a level
1. **Look for boards where the idea is forced:** `ideas.js`. Each idea has a "must": when that thing is forbidden, the level can't be won. It finds candidates, it doesn't choose.
2. **Walk through the solution** push by push and say the idea in one sentence: *"You'd think you should ___, but ___, so you have to ___."* No sentence, no level.
3. **Every special tile alone:** made into floor or into wall, the level must change. If not, take it off.
4. **Same idea twice?** Keep the better one.
5. **Let people play it** on the test page before it goes into the game.

## Computer checks (`judge.js`: they can fail a level, never pass one)
- `need` is 0 for every special tile: refuse to use it and the level can't be won.
- `must.road` is 0 when there is a hole: someone has to cross a filled hole. If not, the hole is only a bin. In the game this fails 37, 45, 86, 96, 100, 103, 108 and 123 (and 31, which is the owner's and stays); 37, 96, 100, 103 and 108 are new on the list to replace, which makes 41.
- `sense` (tries out of 100 that a simulated beginner wins): under 10 for the first level of a mechanic, under 1 for the real ones. *Proposal, from the levels the owner likes.*
- `long` (pushes that only exist because things are in each other's way) above 0; pushes 9 to 14 for a first level, about 18 to 40 for a real one. *Proposal.*
- Not too much walking: moves under about 4 times the pushes.
- Real players decide: tries, wins, time, give-ups (`plays.js`) and the two questions on the test page.

## Still open (the owner has not decided)
- Which old levels the liked test levels replace.
- Where lands start: today each land begins easy again.
- More than one undo per try. It would make long levels friendlier: one slip near the end costs everything now.

## What changed and why
| Date | Change | Why |
|---|---|---|
| Dec 28, 2026 | 144 levels, 1-33 the old ones, difficulty measured by `think.js` | level 5 was five times as hard as level 1 |
| Dec 28, 2026 | 60 levels replaced, `worth.js` | owner, about two gate levels: "you literally dont even need to do anything to beat it" |
| Dec 30, 2026 | This file, `judge.js` and `ideas.js` | owner: the mechanics are still useless in many levels; the way of making levels had to change |
| Dec 30, 2026 | 8, 11, 16 are now 24, 36, 35; the levels in between moved up; wins and bests moved along (`MOVED` in `game.js`) | owner: harder than their place |
| Dec 30, 2026 | Ten test levels on `sokoban-trial.html` | owner asked for two per mechanic, to play with friends |
| Dec 30, 2026 | `rules.js`: the solver now lets crates cross a filled hole | the game always allowed it, the solver thought it was a dead end |
| Dec 30, 2026 | `judge.js`: new check `must.road` | owner about test level 6: the hole "doesnt provide anything really and it just confuses the player"; the old check passed it because a crate had to go in |
| Dec 30, 2026 | Bug fixed in `judge.js` and `rules.js`: a stuck crate was always counted as lost, also when there are more crates than X's and it is a spare | test level 6 can be won in 21 pushes without touching its hole, just as the owner said. Two new hole levels with the same fault were thrown out before anybody saw them. The least moves shown in the game were not affected |
| Dec 30, 2026 | Eight more test levels, 11-18 | owner's verdicts on the first ten |
| Dec 30, 2026 | `trial.js` refuses a board with a gap in its wall; test level 13 got its corner | owner: "why is there no corner for the wall" |
| Dec 30, 2026 | `big.js`, four big test levels (19-22) | owner: lands 10-12 at a bigger scale |
| Dec 30, 2026 | 18 levels swapped in (list above), their old wins dropped once (`SWAPPED2` in `game.js`) | owner: "i like it all, put it all in" |
| Dec 30, 2026 | `think.js`: a spare crate in a corner is no longer a loss | it stopped on level 32 |
| Dec 30, 2026 | Neon City: lighter purple walls, and `calm` in `art.js`: fewer, faded things outside the walls, no pink specks, less rain | owner: the stuff outside was distracting, and "I dont like it when colors of things are too similar to the color of another thing [it] is touching, that makes things seem too blurry at a glance" |
| Dec 30, 2026 | `ideas.js`: mixes with ice + arrows, hole + gate, ice + hole + gate; hole ideas must also cross the filled hole. 18 test levels, 23-40, for the weak levels 54-104 | owner chose to fix the weak levels before making more big boards |
| Dec 30, 2026 | 32 big test boards, 41-72, for the rest of 109-144. Pushes climb from 24 to 64; from 121 on at least 3 room changes. `big.js` leaves more open floor | owner: "Make more big boards" |
| Jan 2, 2027 | Five pairs changed places, boards untouched: 3 and 4, 8 and 12, 10 and 13, 23 and 47, 28 and 48. Wins and bests moved along (`sokobanOrder` 2 in `game.js`). Level numbers in older lines are the ones from before | owner: 4 comes before 3; 8 and 10 belong at 12 and 13; 23 and 28 "should be moved up into the 40's". The exact places 47 and 48 are Claude's choice: the two measured hardest of the forties (D 174 and 176) close land 4, and the old 47 and 48 (D 108 and 121) fit between the neighbours of 23 and 28 |
| Jan 2, 2027 | **The whole map in a new order** (see point 8). Test levels 23-72 are in the game, the 50 weak levels they were made for are out. Wins and bests moved along (`CAME`, `sokobanOrder` 3 in `game.js`) | owner: one mechanic per section first, mixes only after section 5; about the test levels: 23 "quite a bit", 24 "good too", 26 "good", the rest not played, "but I think that they are good" |
