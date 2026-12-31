# Bloxorium level tools

**Read `LEVEL-DESIGN.md` first:** it says what makes a level good and why (newer than this file). The scores and picks below are only checks.

These tools build and check the levels (now 144, plus the daily puzzles) in `js/bloxorium.js`. They load the game's own rules (the block between
`@@RULES-START` and `@@RULES-END` in `js/bloxorium.js`), so they always use exactly the same physics as the game.
They need Node.js. `playtest.js` also needs Playwright and Python 3.

## How difficulty is measured (`analyze.js`)
Move count alone is a poor measure: a 40-move corridor is easy, and a 15-move level whose obvious first move is wrong is hard.
So every level is measured like this:

1. Every position the player can reach is mapped, along with the moves between positions. Positions that can no longer lead to a win are dead ends.
2. A simulated player solves the level 48 times. It never rolls off an edge on purpose and prefers new positions. It leans toward
   moves that bring an obelisk closer to a pit, spots a win up to 3 moves ahead, and undoes when every move leads somewhere it has been.
   This "simulated solver" approach comes from puzzle-difficulty research on games like Sokoban and Sudoku.
3. **Score** = log2 of the average number of moves it needs. +1 means twice as much work. The game runs from about 4 (level 1) to about 12.5 (the last level).

`node analyze.js` prints the score of every level now in the game.

## How levels are made (`gen.js`)
Search-based level design: each run starts from one of the region's current levels or a random board, then makes thousands of
small changes. A change can add or remove a tile, move the pit or a piece, or change a tile's type. A change is kept when it brings the level
closer to a target score with fewer tiles. A level is only accepted when the region's idea is really needed (`need()` in `gen.js`):

| Region | The level must... |
|---|---|
| 2 Cracked Causeway | be harder than it would be if the cracked tiles were plain stone |
| 3 Stone Steps | make the obelisk climb a step |
| 4 Stone Garden | be impossible without moving the stone block |
| 5 Sunken Sockets | need a stone block stood in a socket |
| 6 Bridgeworks | be impossible without the bridges and without the plates |
| 7 The Split | be impossible without splitting |
| 8 Twin Spires | make the two obelisks get in each other's way, or need one to help the other |
| 9 Tower Yard | need every one of its stone blocks |
| 10 The Summit | need at least two different ideas |

Tiles that nothing can ever touch are removed. Every level and its score go into `pools/<region>.json`, which is not committed.

`node gen.js <region> <minutes> [seed]` adds to that region's pool. More minutes give more choice.

## How the 100 are chosen (`pick.js`) and written (`write.js`)
Each region has a start and end score (`lo` and `hi` in `REG` in `gen.js`). The 10 levels of a region get evenly spaced targets
between them. Every level must be harder than the one before and must not be a near-copy of an earlier level in the region.
Each region starts a little easier than the previous one ended, so a new idea gets a gentle start, and ends harder.
`node pick.js` writes `chosen.json`. `node write.js` puts it into `js/bloxorium.js`.

## Checking in the browser (`playtest.js`)
`node playtest.js` serves the site locally, then plays every level's shortest solution through the game's own controls.
It checks each level ends with the level-complete box and the right move count, and that no errors appear.
A screenshot of each level goes to `/tmp/bx-shots`.

## To change the difficulty curve
Edit `lo` and `hi` in `REG` (in `gen.js`), then run `node pick.js && node write.js && node playtest.js`.

## The browser lab (Dec 2026, no Node needed)

`lab.html` (open it through the local preview server) runs `labworker.js` in the background with the game's own rules:

- `LAB.run(minutes)` makes boards of every kind (`LAB.run(4, ['roll', 'sq'])` for some kinds only), `LAB.save()` / `LAB.load()` keep them in `.preview/bxpools.json`.
- Every board is trimmed until a shortest solution uses every tile (kinds ending in D keep some decoy parts), and every idea on it (block, square, portal, cracked tile...) must really be needed.
- The score is log2 of how many moves a simulated player needs. The first ten levels run from 2.3 to 4.6; the old level 8, where people gave up, was about 6.5.
- Then load `labpick.js`: `PICK(3)` chooses 1-50 along the curve in `SLOTS` and `PICK(3, new Set(), SLOTS2, 50)` 51-100 (`SLOTS2`; jobs from `sw` on, `LAB.run(minutes, NEW)`) and avoids look-alikes, `SHOWPICK(p)` prints them, `LINES(p)` gives the lines for `LEVELS` in `js/bloxorium.js`. Levels 31, 32, 43 and 44 were chosen by hand from the pools.
- After changing levels: `solve(compile(LEVELS[i])).len` must equal `min` for all of them, and no level may score far above its neighbours.

## The "aha" pick (Dec 2026, what the game uses now)
`LAB.run(min, ALL)` makes more levels (add 'roll' for plain ones), `await LAB.measure([{rows}, ...])` measures any boards (score, luck, aha, trap), and `PICKAHA(LV0)` in `labpick.js` picks all 100 (`LV0` = the levels now in the game; a third argument bans boards). Decoy levels then had the tiles no piece can ever reach removed. After writing new levels into `js/bloxorium.js`, update `STAYED` and the progress keys there.

## 12 islands of 12, and the daily puzzles (Dec 27, 2026, what the game uses now)
`SLOTS4` in `labpick.js` lists the 144 places (job + target score); `PICKAHA(LV0, 5, new Set(), SLOTS4)` picks them, already in playing order. The daily boards were picked the same way
from what was left (pass the 144 as the `ban` set): 7 target scores a week, 4.0 (Monday) to 6.6 (Sunday), every kind of board in turn. After a pick: remove squares no piece can ever touch from the
decoy boards, write the lines into `LEVELS` / `BX_DAILY`, fill `CARRY` (old index -> new index of identical boards) and use new progress keys. Then check that every board solves in exactly `min`
moves and plays through with the real keys. (`LINES` belongs to the older set of 100.)

## Every obstacle must matter (Dec 27, 2026, second pass)
`worth()` in `labworker.js` rejects boards where a second piece is only nudged aside once, where spikes are never in the way, or where cracked tiles change nothing. `node.js` runs the lab without a browser:
`node node.js audit` checks the levels in the game (nothing may say BAD), `node node.js run OUT.json SECONDS SEED block:4.1:5.6,spikeF,...` makes boards (score range optional; run a few at once with different seeds).
Jobs starting with `spike` build a board round a spike. Before writing a board into the game run its rows through `spiked()`: it puts `^` where spikes are worth having.

## Ratings, limits and graphs (Dec 27, 2026, idea from the owner's friend)
`rate()` in `labworker.js` counts over ALL shortest solutions: **moves** (fewest rolls), **paths** (how many different shortest solutions) and **choke** points (moves every one of them has to make).
`limits(n)`: levels 1-10 take 6-12 moves, 2+ paths, at most 2 choke points; from 11 on a little more is allowed with every level. `node node.js run OUT.json SECONDS SEED roll:3.8:4.3:8` makes boards for level 8
inside its limits (pool `L8`). With one shortest solution every move is a choke point, so those three don't separate hard from easy by themselves. `rateMore()` adds forks and wrong turns on the way,
gates (positions every win passes, however long) and the number of positions; against the simulated player positions and wrong turns follow difficulty best, paths and choke points hardly.

`node node.js graphs` stores every level as a graph in `graphs/NNN.json` (positions, rolls, fewest rolls left, choke points) and all ratings in `graphs/ratings.json`. Run it after every level change; it must say 0 outside the limits.

`node plays.js FILE.json` replays recorded tries of real people on those graphs: where they turn wrong, fall or stop to think, and which levels are out of place. Where the tries come from: `../stats/README.md`.
Once there are 10+ tries per level, trust these over the simulated player when picking levels.

## The fast finder (`ideas/find.cpp`, Dec 31, 2026)
The game's rules again in C++, with raised ground, about a hundred times faster. Build: `g++ -O3 -march=native -o /tmp/find ideas/find.cpp`.
- `find gen key=value ...` looks for boards; the settings used for every level are in `ideas/places.txt` and `ideas/places-big.txt` (`from=FILE` starts from good boards in a file).
- `find eval` reads boards (`row/row|height/height`) and prints moves, luck, lost positions, first rolls and which part is not needed.
- `node ideas/find-check.js /tmp/find [file]` compares it with the real rules in `js/bloxorium.js`. Run it after every change to the rules. With a twin or an opposite it may count fewer positions (it joins equal ones); the moves must be the same.
