# Bloxorium: how levels are designed, and why

Read this before making, choosing or changing any Bloxorium level. It says what a good level is, how to judge one and why the rules
changed. `README.md` next to it explains the tools (how to run them). Where the two disagree about what makes a level good, this file wins.

**Keep it up to date:** when levels change, add a line to "What changed and why" at the end, with the reason. Mark what the owner decided
and what is only a proposal. Don't delete old entries: they stop us from trying the same thing twice.

## The goal (owner, Dec 29, 2026)
> "providing players with interesting, unique, and enjoyable problems to solve in the form of these puzzles"

The graphics are fine. The problems to solve are what has to get better.

## What the owner decided
1. **Judge a level by several things**, not only by how many moves it takes and whether it can be solved.
2. **Players must work WITH an obstacle to solve the level.** Getting it out of the way in a move is not a puzzle. That it has to be
   moved proves nothing about whether it is interesting. "Used at least once" is not enough: the whole point of a mechanic is that the
   player works with it and figures out how it makes the puzzle different now (owner, Dec 29, 2026).
3. **The board should help the player reason.** In the vast majority of levels the shape of the floor is a fair clue to the solution.
   Don't hide the answer behind decoy tiles just to make a level harder.
4. **Always give the player something logical to rely on.** Nobody should feel stuck with nothing to go on.
5. **Challenging every level, but not too hard.** Only the first two or three levels are dead easy; then difficulty climbs steadily,
   without filler, flat stretches or sudden jumps.
6. **Something people have not played before.**
7. **One new thing at a time**, introduced gently.
8. **Simple is often better.** Few moving parts and a small floor can still be a real challenge. Don't add pieces or floor to make a
   level harder; look for a better idea.
9. **No redundancy.** The player never does something only to undo it. The owner's example: the obelisk rolls onto a ÷ tile, splits, and
   all there is to do is stand on it again to join it. "That just makes the player go 'wtf, ok i guess'."
10. **A promise to the player holds in every level**, and it tells WHAT is needed, never HOW or WHEN (see "Things the player can count on").
11. **Each obstacle asks for a solution the player has not needed before.** "Otherwise it's just a chore. These obstacles are what make the
   levels different and is what keeps the game from just being the same thing over and over again. ... they are supposed to be interesting
   and force the player to find a solution that they have not needed to find until then" (owner, Dec 29, 2026). So check every new
   idea against the levels already in the game.
12. **Logic, not trying things out** (after playing the trial levels, Dec 29, 2026). The player must be able to work out what a move will do
   before making it. If the only way to learn a rule is to try it and fail, the rule must be made visible, stated on the plaque, or
   avoided. The owner's example: nobody can guess that a portal stops working while something stands on the other end; landing on top of
   the stone or under it would be just as reasonable.
13. **No free undo.** If repeating the last move twice puts everything right again, there is nothing to plan and nothing to work around.
14. **Meet it before you need it** (Dec 29, 2026, after a friend of the owner, new to this kind of game, got stuck on The Great Square without
   knowing the square could move). A new piece first gets an easy level where the only thing to learn is that it moves and what it does.
   Real problem solving with it comes after that. The plaque says which pieces the player can move.
15. **The player can see the whole board** (Dec 29, 2026). Pieces that hide tiles leave the player "in the dark"; that is not difficulty.
16. **No piece that may fall off** (Dec 29, 2026). The red block was the owner's idea, was tried, and was dropped by the owner.

How 3 and 5 fit together: the floor may show WHERE things happen. The challenge is working out HOW and IN WHAT ORDER: which way the
obelisk must lie, which piece goes first, what a block is for. A level where following the floor is enough has no puzzle in it.

## The view: exactly Bloxpath's (approved by the owner and in the game since Dec 29, 2026: "this view looks good, use it")
Owner, Dec 29, 2026: "make our view look exactly like bloxpath and bloxorz". Measured from pictures (`ideas/camera.py`):

| | Turned | Tilted | Perspective | Per level |
|---|---|---|---|---|
| Bloxpath | 25 degrees | 37 degrees | none | always the same |
| Bloxorz | 17 degrees | 30 degrees | none | always the same |
| ours until now | 20 | 46 | yes, close by | another side per level |
| tried and rejected by the owner the same day | 22 | 59 | yes | another side per level |

The game has Bloxpath's angles, about a fifth closer in (owner: "zoom in on the playing area a little bit more"; `scale` in `fitView`). The same board gives the same picture to within a pixel per tile. Why that angle works (our reading of it):
- **No perspective:** every tile and block has the same size everywhere, so distances can be counted and no block looms over the board.
- **Low tilt:** a block's height is easy to see, so standing and lying can't be mixed up. Steeper hides less floor but flattens the blocks.
- **Turned a little, not 45 degrees:** right on the keys is clearly right on the screen and down is clearly down, and three faces show.
- **Always the same angle:** the player learns the directions once. Only which of its four sides a board shows is chosen by the game (`chooseCam`: the one
  where pieces and steps hide the least floor), which is the same as laying the board another way round. For new levels lay the board well yourself
  (`node ideas/orient.js` lists the clearest of the eight ways).
- **Thin boards:** the sides fade after about a tile and a half, so a gap in the floor looks like a gap.
- **Long, narrow, open boards:** a standing block hides the 2 to 3 tiles straight behind it. In those games there is mostly nothing there. A compact
  block of tiles is hard to see under this camera: prefer long shapes for new levels.

## Lessons from three levels the owner finds interesting (Bloxpath, seen Dec 29, 2026)
Three pictures, read off by eye and solved with a small program; lessons only, no board is copied. Each has just two blocks on a plain floor.

| Picture | Tiles | Shortest | One block alone | Times you switch blocks | Positions with no way back |
|---|---|---|---|---|---|
| two blocks, two wells at opposite ends | 22 to 24 (two tiles are hidden) | 31 to 43 | not measured | 4 to 17 | none |
| two rooms, a corridor one tile wide, the other block standing in it | 25 | 27 | 8, straight ahead | 2 | none |
| a narrow winding floor, both blocks at the start | 17 | 35 | 16 | 9 | none |

1. **The second block IS the puzzle.** Alone, the walk is easy and the player can see that. One block in the way turns 8 moves into 27, though
   that block itself moves only 3 times. The question is where it should wait.
2. **No way to ruin it.** A wrong turn costs moves, never the level, so players keep trying ideas instead of starting over. A trap has to
   earn its place.
3. **No special tiles.** The width of the floor is the obstacle: a corridor can't be passed, a room is the only place to turn or wait.
4. **The goal's shape is information.** A long well says "arrive lying down, along this line", so the player can work backwards from it.
5. **Long is fine when it is one idea.** 27 to 43 moves, much of it walking. Our limit of 14 for the trials was a choice, not a rule.

## What was wrong with the old method (measured Dec 29, 2026, all 144 levels)
Boards were changed at random and kept when a simulated player needed many moves. That measures wandering, not thinking. Nobody had
decided what the player was meant to work out.

| Measured | Result | What it means |
|---|---|---|
| A program rolling at random that never falls off (200 runs, 60 rolls, takes a win when next to one) | wins 67 of 144 levels at least 25% of the time, 37 levels at least 50% | many levels need no thought |
| Shortest solution, typical level of each island | 12 to 16 moves on all twelve islands (longest level: 22) | later levels don't ask for more |
| Positions from which the level can't be won any more | under 5% in 120 levels | mistakes rarely matter |
| Recorded wins (levels 12 to 28) | 3 of 18 had a pause over 10 seconds | players hardly stop to think. Far too few plays, by unknown people, to prove anything alone |

The old check `worth()` ("every obstacle must matter") proves that an obstacle is NEEDED, not that it is INTERESTING.

### Redundancy in the ÷ levels (shortest solution found by the solver, Dec 29, 2026)
22 levels have ÷ tiles. In **49, 53, 73 and 74** the obelisk splits, rolls one square away and straight back, and is joined again on the same
tile: nothing has changed. In **50, 52, 56, 58 and 128** it is joined again after 2 or 3 rolls: look at each by hand, being split may do too
little. In **75 and 78** it splits and drops into the twin wells with the very next roll. The old check only asked whether the level can be
solved without ÷ tiles, so all of these passed. These are the first to replace.

**The test for every change of state** (split, bridge out, portal, piece moved): what can the player do now that they could not do before,
and do they do it before it is undone? If nothing, the step is redundant. Rolling back the same way is fine when something really changed
in between (a bridge opened, a plug fell in).

### What only the split obelisk can do (use one of these, or don't use the split tile)
1. Its middle needs no floor: it walks on two rails, or falls across a gap.
2. It is in two places: one half on a plate, the other on that plate's bridge. Make the WHOLE lane plates, or rolling back breaks it in a way nobody can foresee.
3. It is three long, so it comes down on tiles the whole obelisk always steps past.
4. It is too long for a portal and can stand on one.
5. It climbs two steps that stand two apart, and only both halves together go through twin wells.
Its beam of light goes through anything: a single block or stone may stand between the two halves (owner, Dec 30, 2026; the old rule said the opposite). The game draws the light through the block.

**Travel split (owner, Dec 30, 2026).** Most split levels must be a journey in the split form: split early (or start split, `r`), a long way over the map with single blocks passing between the halves, and end in twin wells without joining up again. "I really want to get the players to have to roll the obelisk through the map in it's divided state." Levels that split only to reach one square and then join again: a few at most. The owner's example (a Bloxpath level): a solid floor with single blocks spread evenly over it. Checks: it can't be won without a block between the halves, no dead ends, no block hides a ÷, portal or well (`ideas/seen.js`), nobody climbs the blocks. Searches: `ideas/journey.js` (loose floors, portals, cracks), `ideas/lattice.js` (even fields of blocks).

## How to make a level
1. **Look for a surprise in the rules.** Play with one or two pieces and look for a moment where the obvious plan fails for ONE clear
   reason. The computer may search for such moments; it does not decide which are good.
2. **Write the idea down first**, in this form:
   *"You'd think you should ___, but ___, so you have to ___."*
   No sentence, no level. Two levels with the same sentence: keep the better one, unless the second is a real twist on the first.
3. **Build the smallest clear board around it.** Everything on it serves the idea or helps to see it. Then take parts away, one at a time,
   until the idea breaks; put the last one back.
4. **Walk through the solution** and give every step a reason. Steps that only undo an earlier one mean: redesign.
5. **Check for shortcuts.** Every solution, not only the shortest, must use the idea. If one gets round it, fix the board or drop the level.
6. **Judge it** with the list below.
7. **Let people play it** before it goes live. Throwing levels away is normal.

Within an island: **teach** the idea simply, **twist** it, then **combine** it with ideas from earlier islands.

### Level card (fill in one for every new level)
```
Name / place:
Idea:         You'd think you should ___, but ___, so you have to ___.
New here:     (new piece, new use of a known piece, or a mix)
Clue:         what on the board lets the player work it out
First wrong plan, and how the player sees why it fails:
Working with the obstacle: what the player DOES with it, and how often it comes into play
Changes the puzzle: with the mechanic the player now has to think about ___
Checks:       shortest solution / shortcuts / random rolling / dead ends
People:       tries, wins, time, give-ups, what they said
Verdict:      keep / change / drop, and why
```

## How to judge a level
**A. The idea (a person decides; most important)**
- Is there one clear thing to work out, and can it be said in a sentence?
- Does the player use the obstacle (as a step, bridge, weight, plug, or by timing it) and not just shove it aside?
- **How does the mechanic change the puzzle?** Picture the same board without it: what does the player have to think about now that they
  didn't before? Write the answer on the level card. "They have to go over it" is not an answer.
- Is it different from the levels around it?
- Does the solution feel clever afterwards, not like luck or a chore?
- Can a player know what every roll will do, from the board and the plaque alone?
- Could the same idea work with fewer parts or less floor? Then make it that way.
- Does any step only undo an earlier one? Then it fails.

**B. Fairness (a person decides)**
- Can a player point at something on the board and reason from it?
- When the first plan fails, is it clear why?
- Are all the rules it needs already taught?

**C. Computer checks (they can fail a level, never pass one)**
- It can be solved, and every solution uses the idea.
- No free undo: no position where rolling back and forth changes something (`rock` test: same pieces, other switches).
- No redundant steps: nothing splits, moves or opens only to be put back unused.
- A small floor or a short solution is never a reason to reject a level.
- Random rolling seldom wins. Proposed limit after the first three levels: under 10% within 60 rolls. Try it on real levels first.
- Dead ends are allowed when the player can see what went wrong. A level that is lost long before anyone could notice is unfair.
- Moves, number of shortest solutions and choke points (the friend's numbers in `README.md`) are kept as information. They do not
  say that a level is good.

**D. Real players (decide difficulty)**
- Time, wrong turns, falls and give-ups from the play records (`plays.js`). Wait for about 10 first-time players of a level.
- What players say in `bloxorium.html?playtest`. "Got lucky" is as bad as "Too easy".
- Where people and the simulated player disagree, people are right.

## Giving the player something to reason with
- **The floor:** a 2x3 patch says "turn round here", a lone square says "stand here", a low block says "climb".
- **Every part keeps one meaning.** The same tile never works differently in another level.
- **Working backwards:** it should be visible from where the obelisk can stand up into the well.
- **Early failure teaches:** the first wrong plan should fail soon and show the reason.
- *Proposals, not decided:* a hint in steps (first the question to ask, then where to look, never the whole answer at once); a step-back
  button (since Dec 29, 2026 a fall starts the level over, which the owner asked for).

## Known problems in the levels of today (measured Dec 29, 2026)
- **Switches can always be undone for free:** roll off and back on, and the bridges flip again. True in all 17 levels that have them
  (61-65, 68, 78, 79, 81, 91, 94, 102, 104, 105, 107, 127, 137). Look at these with the ÷ levels first. Plates (held or not) and planks (gone for good) don't have this problem.
- **A break that seems unfair:** half of a piece lands on a plate and the other half on that plate's own missing bridge. The bridge has to be
  out before the roll, so it breaks, but from two plates the same roll is fine. Possible in 17 of 31 plate levels (37, 39, 41, 60, 66, 70-72, 83,
  90, 92, 93, 96, 108, 117, 136, 141). New boards must not allow it (`odd()` in `ideas/gen.js`), and the plaque says "It has to be out already when you roll onto it".
- **Shut portals look open.** The trial page shows closed blades while something is on the other portal (`drawShut` in `ideas/trial.py`). Not in the live game yet.

## Things the player can count on (proposals, the owner picks)
Asked for by the owner (Dec 29, 2026): more ideas like the floor. Because players know the floor is needed, the floor itself becomes a tool
for finding the solution. Each idea below is a promise the game always keeps, so the player can turn it into a question.

| # | Promise | Question it gives the player |
|---|---|---|
| 1 | **Every piece has a job.** No stone, plate, portal or cracked tile is there for show. | "What is this for?" |
| 2 | **The well only takes a standing obelisk.** Already a rule. The squares it can tip in from are few and easy to see. | "Where must I stand up last?" Then work backwards. |
| 3 | **Shapes match.** A gap, socket or step has the size of the piece that belongs there. | "Which piece fits here?" |
| 4 | **The start is a clue.** A piece starts where its first job can be worked out, never at random. | "Why does it start here?" |
| 5 | **The island's idea is always used.** The line above the board names it. | "Where can I use the new thing?" |

Limits (**decided**, the owner agreed Dec 29, 2026): a promise must hold in every level, or players stop trusting it. It may say WHAT is needed, never HOW or WHEN; that part stays the
puzzle. So 1 works best when a piece has two jobs, or a job that is not the obvious one. Boards with decoy parts (kinds ending in D) break 1.

## Still open (the owner has not decided)
- Which of the promises under "Things the player can count on" become fixed rules.
- Whether the trial levels (first nine made Dec 29, 2026, see `TRIALS.md`) are better, and whether the long well and the blue obelisk
  join the game. They stay off the live site until the owner says so.
- Having fewer, better levels (about 50 was suggested) in place of 144.
- Outside tools: looked at Dec 29, 2026. "Claude Code Game Studios" is a set of roles and checklists, Unreal an engine for 3D games whose
  generator places scenery. Nothing was found in either that designs puzzles. Worth borrowing: a separate, critical look at every level.

## What changed and why
| Date | Change | Why |
|---|---|---|
| Dec 2026 | Levels made by random changes, scored by a simulated player | move count alone said little about difficulty |
| Dec 2026 | Picked for "aha" and less luck, 144 levels on 12 islands | levels felt like wandering |
| Dec 27, 2026 | 58 levels replaced, every obstacle must be needed (`worth()`) | owner: a second block only had to tip over once, spikes were never in the way |
| Dec 27, 2026 | 21 levels replaced, limits on moves, solutions and choke points | the owner's friend asked for measured difficulty |
| Dec 29, 2026 | This file. Ideas come first, computer checks second, people decide | owner: many levels are still too easy and their challenge feels pointless; the process itself had to change |
| Dec 29, 2026 | Simple boards are welcome; steps that only undo something are not allowed | owner: small levels can be hard too, and pointless steps (split, then join again) confuse the player |
| Dec 29, 2026 | Logic instead of trial and error, no free undo | owner played the trial: the shut portal could not be worked out, switches are undone by repeating a move |
| Dec 29, 2026 | The floor stays a clue; hiding the way was dropped as a goal | owner: players need something logical to work from, or they just feel stuck |
| Dec 29, 2026 | A new piece gets an easy level first; plaques name the pieces that can move | a newcomer did not know the great square could move |
| Dec 29, 2026 | Search aims at "easy alone, hard together" with no dead ends; new test pieces: red block, long well, blue obelisk | the owner's idea for the red block and the three Bloxpath levels the owner likes |
| Dec 29, 2026 | New view on the trial page: steeper, further, best side per level, tiles shine through pieces | owner: the blocks hide the board, "you don't know where exactly" the tiles are |
| Dec 29, 2026 | Red block dropped | owner: "take away the idea of the pink block and it falling off" |
| Dec 29, 2026 | The steep view was dropped for Bloxpath's exact camera, one fixed side, thin boards | owner: the steep one "does not look good either", it must look exactly like those games |
| Dec 29, 2026 | The new view went into the real game, all 144 levels and the daily puzzle, a bit closer in | owner approved it on the trial page |
| Dec 29, 2026 | Ten new split levels on the trial page, for 49, 50, 53, 56, 58, 73-75, 78 and 128 (52 gets One Step Off) | owner asked to replace the weak levels; in the old ones the split changed little or nothing |
| Dec 29, 2026 | No blue bars on any well, in the game and on the trial page; the text says that a whole obelisk stands on top of twin wells | owner: "dont have those blue bars on any of the black holes, i think people can get the idea without them there" |
| Dec 30, 2026 | Four trial levels went into the game: 73 Three Tiles Long, 74 Over the Wall, 78 The Missing Rail, 128 The Plank You Broke | owner liked them |
| Dec 30, 2026 | A stone slides slowly into a socket and its yellow top stays visible | owner: "smoother like its sliding into it, and you can see the top of the block still after it is in" |
| Dec 30, 2026 | New kind of split level: travel split, blocks pass between the halves; trial 20 to 26 | owner: not too many levels that split and join again just to reach one square |
| Dec 30, 2026 | The side a level is seen from now counts what blocks and pieces hide; ÷, portals, plates and wells come first | blocks were counted as flat by mistake, a ÷ was hidden on a new board |
| Dec 30, 2026 | Trial 20 to 26 went into the game: 49, 50, 51, 53, 56, 58, 77 (the old 77 is now 75) | owner: "Put all seven in"; placed so that each group climbs and ends on its hardest |
| Dec 31, 2026 | Fewer switches: the old switch levels 68, 79, 81, 91, 94, 102, 107, 127 are to get boards without one (trial 62 to 69); 105 is now trial 59 | owner: the switch is their least favourite part, "less of them compared to the other mechanics" |
| Dec 31, 2026 | A board needs more than one sensible first roll, and an aim that can be seen | owner: 61 had "only 1 option for your first move", 57 was "too ambiguous" |
| Dec 31, 2026 | **The big rework.** Levels 1-12 untouched. Of 13-144, 49 boards stay (23 of them at a new number) and 83 are new: every board that broke one of the rules, and all of 109-144. Each idea group now climbs from easy to hard | owner: "go over all of the levels after that with this new understanding", none of the things they called bad may be left |
| Dec 31, 2026 | **Raised ground** (`up` beside `rows`): 46 levels, first in 33 to 36. The obelisk climbs one cube at a time; higher walls need a yellow block laid down as a step, sometimes two of them | owner: "raised sections or even multiple raised sections", move blocks into place and "hop the obelisk up", the black hole at the top; "a super cool feature" |
| Dec 31, 2026 | Islands 10-12 (109-144) have bigger boards: 24 to 42 tiles where levels 13-108 have about 18 on average, 14 to 30 rolls; the picture zooms out by itself | owner: bigger "just like in sokoban", but not "exponentially or extremely difficult" |

## What every new board was checked for (Dec 31, 2026; `ideas/find.cpp`)
- At least two different first rolls; a random fiddler almost never solves it; few or no lost positions (planks are the exception: they break for good, so 121, 122 and 125 can be lost from about half of their positions).
- Every part is needed: take away any crack, portal, plate, bridge, shard or block and the board gets shorter or impossible.
- No tiles off on their own, nothing important hidden at the start, no switches, no piece that starts half over an edge.
- **Not checked by a person yet:** the 83 new boards were picked by these checks and by looking at pictures. The owner's play decides.
- Kept although only one first roll is possible, because the owner liked them as trial levels: 52, 58, 97; also 60 and 74 (the owner's own picks or older boards that passed everything else). Switch levels left: 61-65 and 103.

## Owner's notes on round 8 (Dec 30, 2026)
- Order of the pieces: the black twin (moves the same way) comes before the white opposite.
- Every part gets a much easier first level, then one in the middle, then the real problem. Two obstacles that can both be steered (29) are a big jump in difficulty, more than the move count shows.
- What has to be done should be visible: put the bridge in front of the well, the hole in the path. A socket or tile off on its own looks like a mistake.
- What goes into a socket stays there. Two obelisks can never go for the same tile.
- One-time switch: rarely, or not at all.
- Put in the game the same day (15 boards, see the end of round 9 in TRIALS.md). The last island now goes twin (133-135), opposite (136, 137, own text `OPPOSITE`), then the mix. Taken out: old 100 (its socket lay off on its own) and 14 more, first of all the ones where a part was met for the first time in a level that was too hard.
