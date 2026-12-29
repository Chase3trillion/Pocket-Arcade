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

Owner's verdict: (waiting). Friends can try them on the unlisted page `bloxorium-trial.html` (owner asked for a link to share, Dec 29, 2026; `python3 trial.py site` makes it; delete it and `js/bloxorium-trial.js` when the trial is over).

**Tools** (`ideas/`): `node gen.js jam 3 45` searches 45 s for boards of one idea (list `IDEA`: `tag` marks the move the idea is about, `need` the conditions; seed 3),
`node top.js jam 6 14` prints the best 6 of at most 14 moves, `node show.js 'row/row/...'` any board with its solution. `python3 trial.py` builds the private trial page in `ideas/site/`.
