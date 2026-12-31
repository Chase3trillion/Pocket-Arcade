# Trial levels (Dec 29, 2026)

First levels made the way `LEVEL-DESIGN.md` asks: idea first, computer second, people decide. NOT in the game: the owner plays them on a
private page first. Every solution of each level was checked to need its idea (without that one move the level can't be solved).
"Random" = a program rolling at random without falling off wins within 60 rolls.

| | Level | Board | Idea | Moves | Random | Tiles | Seen before? |
|---|---|---|---|---|---|---|---|
| 1 | Left Holding the Door | `...../1a1.S/.1a../  G` | You'd think you need something to leave on the plate, but you are alone, so one half of the obelisk holds the next plate while the other half lies on the bridge. | 12 | 15% | 16 | no |
| 2 | Three Switches | `auu G/..a ./... ./ u.Sa` | You'd think every visit to the switches changes the bridges, but two touched at once cancel out, so you can cross there without losing the bridge. | 14 | 5% | 16 | level 61 needs it |
| 3 | The Great Square | ` ./Q.S/.../###G` | You'd think the square is in your way, but the ledge can't be climbed from the floor, so it is your ramp: flat, then up on its edge. | 14 | 2% | 11 | level 27 needs the flat part |
| 4 | One Step Off | ` ...T/T.../ . ./ ..SG` | You'd think you need room to turn, but there is none, so you change your length and come down on squares the whole obelisk always steps past. | 14 | 10% | 14 | other ÷ levels, never on purpose |
| 5 | The Lonely Portal | `.h. P/..P/ ../ G./  S` | You'd think the portal is the way out, but it leads to a tile you can't leave, so you send the stone through: the portal is jammed and you can stand on it. | 14 | 2% | 12 | no |

Dropped: "one stone, two jobs" (a step first, then the plug of a socket). Levels 42-48 already work that way.

**Owner's verdict on round 1 (Dec 29, 2026)**
1. "Not too bad", but it should make sense why the obelisk breaks when it rolls from plain tiles onto a plate and its bridge, and not when it comes from a plate.
2. Not good: roll on the switches, and if it is wrong just repeat the last move twice. No plan to make, no problem to solve.
3. "Very good and I like it a lot": simple, needs a cool solution, nothing on it that isn't necessary.
4. "Actually pretty good too. simple but requires a unique solution, I actually really like it."
5. "Not too too bad", but how the shut portal works can't be worked out, only tried.

What 3 and 4 share: everything is visible, every roll is predictable, and the hard part is purely how the pieces lie and fit. Make more like those.

**Round 2 (same link)**
| | Level | Board | What changed | Moves | Random |
|---|---|---|---|---|---|
| 1 | Left Holding the Door | `1aG/1./.../.S./...` | same idea, one bridge, two plates; the odd break can't happen; clearer plaque | 14 | 8% |
| 2 | The Last Plank | `.../...WW/.W.G./  S` | new: the only way into the well is over the plank beside it, so turn round on the other two and save that one for last. Probably the hardest (score 7.0, the others 4.3-5.1): a wasted plank loses the level | 14 | 0.1% |
| 5 | The Lonely Portal | same board | a portal closes visibly while something is on the other one; the plaque says so | 14 | 2% |

Friends can play them on the unlisted page `bloxorium-trial.html` (`python3 trial.py site` makes it, `#7` at the end of the address opens level 7; delete it and `js/bloxorium-trial.js` when the trial is over).
**Owner's verdict on round 2 (Dec 29, 2026):** all five "make a lot more sense now" and the direction is good. The owner's friend, new to this kind
of game, could not solve 3: he did not know that the square can be moved, and once told, still could not work it out. For the owner it was a proper puzzle.
So level 3 is a good puzzle in the wrong place: the square needs an easy level of its own first.

**Round 3 (levels 6 to 10, same page, first shown Dec 29, 2026)**: five different things. Every plaque says which pieces can be moved.
| | Level | Board | What is new | Idea | Moves | Random | Positions with no way back |
|---|---|---|---|---|---|---|---|
| 6 | Lie Down | `..../..LL/..S` | a long well (LL): the obelisk must end up lying in it | lying or standing depends on where you last turned | 9 | 23% (meant as an easy first meeting) | none |
| 7 | The Red Block | `..R/../.G#S` | the owner's red block (R): may fall without penalty, but then it is gone | bridge over the well first, then a lid you must drop off the edge. Can't be won without it, nor without losing it | 9 | 0.2% | 8% |
| 8 | A Leg Up | `.S./..S/##G/  G` | two obelisks that need each other | one lies down as a step for the other | 14 | 1.4% | 21% |
| 9 | In the Way | `../.G./.hS/....` | nothing: one stone, 12 tiles | 6 moves without the stone, 22 with it. Where should it wait, and when? | 22 | 0% | none |
| 10 | To Each Their Own | `  g/G ./.S../.../.s.` | the blue obelisk (s) and its own well (g) | 9 and 8 moves alone, 23 together: they are in each other's way | 23 | 0.1% | none |

The long well and the blue obelisk are only in `ideas/newrules.js`, their looks in `ideas/trial_new.py`; the live game does not have them.
**Owner's verdict on round 3 (Dec 29, 2026)**
- 6 Lie Down: the long well must look like one hole, without a line in the middle and without the blue bars. Done.
- 7 The Red Block: "scratch that one". Taken out, with its rules. Don't bring back a piece that may fall off.
- 8 A Leg Up: likes that two single wells stay separate and that a filled well takes the obelisk's colour. Keep both.
- 9 In the Way: "a solid puzzle and it does what we need it to do", but the blocks hide the board.
- 10 To Each Their Own: "pretty good and I like it", same problem with the view.

**Round 4 (same page):** levels 8, 9 and 10 are now 7, 8 and 9. New view for all nine (see "The view" in LEVEL-DESIGN.md). Verdict: "does not look good either". Must look exactly like Bloxpath and Bloxorz.

**Round 5 (same nine levels):** Bloxpath's camera, boards turned or mirrored to suit it, thin boards. Verdict: "yes this view looks good, use it, but zoom in on the playing area a little bit more". Done, in the game too.

**Round 6 (levels 10 to 19 on the trial page, shown Dec 29, 2026):** replacements for the 11 weakest split levels (owner: "Replace weak levels"). Boards, checks and
solutions: `node ideas/picks.js`. No level can be won without its idea, every split tile, plate, bridge, plank, portal, step and socket is needed, and nothing is split and joined on
the same tile. One exception: the first plate of level 12 is only there so that a half can't land on a missing bridge.
| Trial | For level | Name | What the split is for | Moves (old level) | Random | No way back |
|---|---|---|---|---|---|---|
| 10 | 49 | Two Rails | straddles the gap between two rows (easy, first meeting) | 8 (12) | 28% | none |
| 11 | 50 | Stepping Stones | falls across gaps, loose bits become a loop | 14 (10) | 10% | none |
| 4 | 52 | One Step Off (round 1, the owner likes it) | changes its length | 14 (17) | 10% | none |
| 12 | 53 | Two Places at Once | one half holds the plates, the other walks the bridge | 17 (17) | 5% | none |
| 13 | 56 | Too Long for the Door | a split piece can stand on a portal without being taken | 16 (12) | 8% | none |
| 14 | 58 | Once Through, Once Past | leave by the portal, come back and stand on it again | 20 (13) | 1% | none |
| 15 | 73 | Three Tiles Long | needs room to turn before it fits the twin wells | 13 (11) | 8% | none |
| 16 | 74 | Over the Wall | climbs two steps at once | 15 (13) | 4% | none |
| 17 | 75 | Over the Finish Line | whole, it walks over the twin wells to reach the split tile | 18 (16) | 4% | none |
| 18 | 78 | The Missing Rail | the stone fills a socket and becomes floor for the second half | 20 (13) | 0.5% | none |
| 19 | 128 | The Plank You Broke | stands with a half on each side of the hole a plank left | 17 (17) | 2% | 5% |

Verdict (Dec 30, 2026): keep 15, 16, 18 (with a smoother slide of the stone into the socket, its top still visible) and 19: now levels 73, 74, 78 and 128 of the game. The rest: not too many levels that split and join again only to reach one square.

**Round 7 (levels 20 to 26, Dec 30, 2026):** travel split. None can be won without a block passing between the halves; every ÷, portal and well is in plain sight.
| Trial | For level | Name | What is new | Moves | Random |
|---|---|---|---|---|---|
| 20 | 49 | Around the Block | first meeting: roll over blocks with a half on each side | 9 | 5% |
| 21 | 50 | One on Each Side | choosing which block goes between the halves | 14 | 1.3% |
| 22 | 53 | The Stone Garden | starts split, field like the owner's picture | 20 | 0.1% |
| 23 | 56 | No Way Back | out by the portal, back on foot | 20 | 0.2% |
| 24 | - | Never on End | cracks forbid standing up in places (1 of 96 positions has no way back) | 22 | <0.1% |
| 25 | 58 | The Other Side | portal out, then back across blocks and gaps | 24 | <0.1% |
| 26 | 75 | So Close | wells next to the ÷, but you face the wrong way | 33 | <0.1% |

Verdict (Dec 30, 2026): "Put all seven in". Now levels 49, 50, 51 (Stone Garden), 53 (Never on End), 56, 58 and 77 (So Close, the challenge of its half island). The old 77 moved to 75.

**Round 8 (levels 27 to 38, Dec 30, 2026):** owner: "make some trial levels with the switches, also make trial levels that involve any of the other functions that I have not tested yet". Made with `ideas/parts.js`, cut down with `ideas/trimparts.js`. Every part is needed.
| Trial | Name | Part | Moves | Random | No way back |
|---|---|---|---|---|---|
| 27 | There and Back | switch, crossed three times | 12 | 9% | none |
| 28 | One Foot on the Switch | switch + split | 16 | 4% | none |
| 29 | Taking Turns | switch + stone | 17 | 2% | none |
| 30 | No Second Chance | one-time switch (new, letter U) | 13 | 11% | none |
| 31 | Out and In Again | two one-time switches | 19 | 1% | none |
| 32 | Three Shards | shards + a crack | 17 | 3% | none |
| 33 | Two Collectors | shards + split | 26 | <0.1% | none |
| 34 | Opposite Ways | echo | 16 | 2% | 8% |
| 35 | A Step That Moves | pillar, steps, socket | 16 | 0.5% | none |
| 36 | The Long Arm | pillar + plate | 17 | 1% | none |
| 37 | Now You Don't | backwards bridge | 16 | 2% | none |
| 38 | Only Standing Up | X plate + stone | 17 | 0.1% | none |

An ordinary switch can always be flipped back by rolling off and on again (93 to 100% of touches on the boards found), so 27 to 29 only make sure that this gives no shortcut. The one-time switch is the way out if the owner finds that weak. Spikes are left out: for the rules they are a hole.

Verdict: 29 is a lot harder than 27 and 28 ("ok but you need to know that"). Round switch (30, 31): not an interesting challenge; may stay in a few levels only, unless it gets a more interesting use. 34: likes the idea and that white = opposite, but a black twin that moves the SAME way must come first, and two obelisks after the same tile must both be stopped. 35: ideas good, level not great; the socket off on its own looks like a mistake; the pillar must stay in for good once it is in. 37: hard to see what needs doing, not satisfying. Every part needs much easier first levels.

**Round 9 (levels 39 to 52, Dec 30, 2026):** answers to round 8. New rules in the game itself: `clash` (two obelisks after the same tile: neither moves, they lean and rock back) and nothing leaves a socket. Those made 4 levels and 7 daily puzzles impossible (they only worked because one obelisk grabbed the tile); `ideas/repair.js` found the smallest changes. Trial 34 got a new board for the same reason (17 moves).
| Trial | Name | Part | Moves | Random |
|---|---|---|---|---|
| 39 / 40 / 41 | My Twin / Two of a Kind / Side by Side | black twin (new, letter N) | 7 / 13 / 20 | 23% / 7% / 1% |
| 42 / 43 (then 34) | Hello, Opposite / Out of Step | white opposite | 7 / 13 | 15% / 13% |
| 44 / 45 / 46 | The Missing Step / Make Room / Tight Quarters | pillar as the missing step in a wall (`ideas/pillarstep.js`) | 8 / 11 / 19 | 78% / 5% / <0.1% |
| 47 / 48 | Mind the Plate / Let Me Through | backwards bridge right in front of the well | 9 / 18 | 14% / 0.3% |
| 49 / 50 / 51 / 52 | First Switch / A Friend Over There / First Shards / Stand on the X | easy first levels | 7 / 9 / 9 / 7 | 39% / 12% / 29% / 11% |

Verdict: "Keep all fourteen". In the game since Dec 30, 2026, each easy one opening its part's section: 39 → 133, 40 → 134, 41 → 135, 42 → 136, 43 → 137, 44 → 97, 45 → 98, 46 → 101, 47 → 66, 48 → 71, 49 → 61, 50 → 62, 51 → 109, 52 → 37. The old 101 moved to 100. 

Later that day: "I like all of those trial levels so add them all, then replace those old switch levels". In the game: 27 → 63, 28 → 64, 29 → 65, 32 → 111, 33 → 113, 34 → 138, 36 → 104, 38 → 41. The old 113 moved to 112.

**Round 10 (levels 53 to 61, Dec 30, 2026):** new boards for the old switch levels that are left. Each joins the switch to the part its island is about.
| Trial | Name | Part | Meant for | Moves | Random | No way back |
|---|---|---|---|---|---|---|
| 53 | Doors and Portals | portals | 68 | 14 | 2% | 2% |
| 54 | Mind the Gap | split | 79 | 15 | 1% | 3% |
| 55 | The Long Way Round | split | 81 | 20 | 0.7% | none |
| 56 | One Opens, One Goes | two obelisks | 91 | 15 | 1% | 4% |
| 57 | After You | two obelisks | 94 | 19 | 0.7% | none |
| 58 | The Pillar Helps | pillar | 102 | 10 | 9% | none |
| 59 | Doorkeeper | pillar | 105 | 17 | 1% | none |
| 60 | Shift Change | pillar | 107 | 18 | 0.6% | none |
| 61 | One Plank Left | plank | 127 | 15 | 1% | 9% |

A switch can still be flipped back by rolling off and on (only the plank level limits it). These levels ask when it is flipped and by whom instead.

**Owner's verdict on round 10 (Dec 31, 2026), said about 57, 59 and 61:** 57 "too ambiguous". 59 "I quite like, simple but decent". 61 "quite easy": only one possible first roll, and the switch and the
plank "don't really serve any purpose". **The switch is the owner's least favourite part of all**: "it does create a challenge that needs to be thought about but it is not that fun, less of them compared to the other
mechanics would be better". So 59 is now level 105 of the game, and the other eight places get boards without a switch (round 11). 53-56, 58 and 60 got no word of their own; they stay on the page but are not planned for the game.

**Round 11 (levels 62 to 69, Dec 31, 2026):** no switches. New demands in `ideas/parts.js`: at least two or three different first rolls (`open`), few positions so the aim stays clear (`cap`; 57 had 815), small boards. `ideas/odd.js` finds unfair breaks (none).
| Trial | Name | Part | Meant for | Moves | Random | No way back |
|---|---|---|---|---|---|---|
| 62 | Changing Places | backwards bridges + stone | 68 | 19 | 0.4% | none |
| 63 | Around the Bend | travel split, blocks between the halves | 79 | 16 | 4% | none |
| 64 | The Far Side | same | 81 | 17 | 2% | none |
| 65 | Stepping Stone | two obelisks, one climbs over the other | 91 | 16 | 0.5% | 5% |
| 66 | Hold It for Me | two obelisks + a plate | 94 | 19 | <0.1% | 9% |
| 67 | Build the Stairs | pillar + socket | 102 | 17 | 0.1% | none |
| 68 | Both at Once | the pillar lies on two plates at once | 107 | 17 | 0.8% | none |
| 69 | Save a Plank | shards + planks | 127 | 18 | 0.5% | 45% (planks) |

Tried and not found: a travel split with a plate, and one with a stone to move.

**Outcome (Dec 31, 2026):** the owner asked to put the good trial levels in without a new round. In the game: 62, 65, 66 and 67 (67 slightly changed). Not used: 63 and 64 (only one possible first roll), 68 (one of its bridges
did nothing), 69 (too small for the big islands and too easy to lose). Boards made new took their places.

**Tools** (`ideas/`): `node gen.js jam 3 45` searches 45 s for boards of one idea (list `IDEA`: `tag` marks the move the idea is about, `need` the conditions; seed 3),
`node top.js jam 6 14` prints the best 6 of at most 14 moves, `node show.js 'row/row/...'` any board with its solution. `python3 trial.py` builds the private trial page in `ideas/site/`.
