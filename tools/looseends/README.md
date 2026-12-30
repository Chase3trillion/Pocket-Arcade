# Loose Ends: levels, checks, pictures

Join every pair of dots, never cross a line, fill the whole board. Everything here runs in the browser (no Node): start the local preview and open `tools/looseends/lab.html`.

- `core.js` (`LE`): the solver (`solve`, counts answers), the difficulty meter (`think`), the board maker (`make`: random full boards, kept only if there is exactly one answer) and `climb` (keeps changing a board while it stays unique and gets harder).
- `worker.js`, `lab.html`: `await LAB.run([[w, h, colours, ms for climbing, stop at this hard], ...], seconds, workers)`, `LAB.save()` / `LAB.load()` (`.preview/lepool.json`, saved by itself every 15 s), `LAB.stats()`.
- `pick.js`: `await LAB.pick(182)` chooses the 150 levels and 26 weeks of dailies and writes `.preview/looseends-levels.js`; copy it to `js/looseends-levels.js`.
- `check.js`: in looseends.html after core.js: `leCheck(0, 50)`, `leCheck(50, 100)`, `leCheck(100, 150)`, `leCheck('daily')` must all give an empty list.
- `card.js`: `await leCard(11)` makes the homepage card and the link picture.

## What makes a board hard
Not its size and not the number of colours. `think` solves a board the way a careful person does: first the lines that are forced, then "what if this went the other way?" and how far that must be followed before it breaks.
- `free` = share of the board that is forced from the start. `work` = all the what-ifs added up. `wild` = times nothing short helps and you must really see further ahead.
- `hard = work + 18 * wild` decides the order. A random board mostly solves itself; that is why the boards are pushed uphill with `climb`.
- `twist` = share of squares where a line bends. Below about .28 a board is full of long boring straight lines; the picker avoids those, and very short lines too.

## The level plan (the owner's wish)
A few easy ones to get the idea, a handful of medium ones, then it gets serious: Loosen Up 5, Tighten Up 8, Tangled 37, Knotted 50, Gordian 50. Don't add easy filler. Don't reorder a published file: saves go by level number, dailies by day.
