# Play collector (Cloudflare)

The website is only files, so it has nowhere to store what players do. `worker.js` is a very small program that runs in the owner's own Cloudflare account
(where the domain already is) and writes every Bloxorium and Sokoban try into a database there (tables `plays` = Bloxorium, `tries` = every other game). Until it is set up, tries stay on each player's own computer and nothing is sent.

What is stored: day, level, its board, won or not, seconds, moves, falls, and the rolls with thinking times. Not stored: name, internet address, browser, or anything that says who played.

## Setting it up (once, in the browser)
1. Log in at dash.cloudflare.com. Find **Storage & databases > D1**, create a database called `plays`.
2. Find **Workers & Pages**, create a Worker called `plays` (the "Hello World" one), then **Edit code**: replace everything with the contents of `worker.js` and press Deploy.
3. In the Worker's settings, add a **binding**: type D1 database, variable name `DB`, database `plays`.
4. In the Worker's settings, add a **secret** called `READ_KEY`: any long password you make up. Never put it in this repository or in a chat.
5. In the Worker's **Domains** tab add the custom domain `plays.thinklabarcade.com`: the game sends there (`STATS_URL` in `js/bloxorium.js`), so the `workers.dev` address stays out of the code. Turn **Logs** off in the Worker's settings.
(Cloudflare moves its menus now and then; the names above may differ a little.)

## Using the answers
Get the tries (5000 at a time, `?after=ID` for the next lot) and let the tool replay them on each level's own graph:

    curl -H "Authorization: Bearer YOUR_READ_KEY" https://plays.thinklabarcade.com/plays > plays.json
    node ../bloxorium/plays.js plays.json

For Sokoban:

    curl -H "Authorization: Bearer YOUR_READ_KEY" "https://plays.thinklabarcade.com/tries?g=sokoban" > tries.json
    node ../sokoban/plays.js tries.json

Another game can use the same collector without a change to `worker.js`: send `{v: 2, g: 'page-name', n, b, min, win, again, nth, secs, moves, x, p}` like `recEnd` in `tools/sokoban/game.js`.

The Bloxorium tool prints the levels that are too hard or too easy for their place, the positions where most people turn the wrong way, fall or stop to think.
Anyone can send made-up tries to an open address like this, so look at the numbers before acting on them.

## Which games are popular, and why (table `visits`)
`js/visits.js` (on the homepage, and added to every game page by `js/related.js`) sends one record per page visit. Claude reads it through the owner's Cloudflare connector. Columns: `src` = `home:<category>`, `home:search`,
`game:<page>` ("you might also like"), `web:<site>`, `direct`, `reload`; `secs` = seconds really there; `ins` = clicks, taps and keys; `ph` = phone or tablet; `back` = same device played it on an earlier day;
`p` (homepage only, `g` = `index`) = categories opened | cards that were on the screen.

    SELECT g, count(*) opened, round(avg(secs >= 20 AND ins >= 5) * 100) played, round(avg(secs) / 60.0, 1) minutes, round(avg(back) * 100) came_back FROM visits WHERE g <> 'index' AND src <> 'reload' GROUP BY g ORDER BY opened DESC

Opened a lot but not played = a good card and a weak first minute. Rarely opened but long times and people coming back = a good game nobody finds. Compare opens with how often the card was on the screen before calling a game unpopular.
The owner's own devices are left out after opening any page once with `?notme`.

## Player profiles (Dec 2026)
The same program also keeps the player profiles (`js/me.js`, `profile.html`): `POST /p/new`, `/p/sync`, `/p/del` and `GET /p/avg`. It makes its own tables the first time: `profiles` (one row per player; `pid` is the SHA-256 of the secret code, never the code itself), `pscores` (one best score per row; key = game.id from `js/scores.js`), `pcache` (the comparison with all players, renewed at most every 6 hours) and `pwrong` (wrong codes per hour). `MINP` = how many players a game needs before the comparison shows (20). After changing `worker.js` it must be uploaded to Cloudflare again.

## Comments (Dec 2026)
The same program keeps the comments (`js/comments.js` under every game, `community.html`, and `moderate.html` for the people who run the site). Everybody reads, only a profile writes, likes and reports, and **nothing shows before one of the team approved it**.
- Routes: `GET /c/list?g=snake&s=best|new&o=0` (`g` empty = everything, `chat` = general chat), and with `{code, ...}` in a POST: `/c/list` (also: my likes, my waiting ones), `/c/post {g, t}`, `/c/like {id, on}`, `/c/report {id}`, `/c/del {id}`, `/c/mod {do: ok | no | ban | unban | ask, id}`.
- Tables (made the first time): `comments` (`st` 0 waiting, 1 shown, 2 hidden after 3 reports), `clikes`, `creps`, `cbans`, `cmods`. The profile's `pid` never leaves the server.
- Order "Best": likes, slowly counting less (half after two months), plus a small push for the first days (`BEST`).
- Refused with a friendly reason: links, email addresses, phone numbers, swearing (`BAD`, whole words, also l i k e  t h i s and sh1t), jumbles, over 400 letters. Limits: one per 20 seconds, 5 waiting at a time, 20 a day, 120 likes and 15 reports an hour.
- **Letting somebody check comments:** they make a profile, open `moderate.html`, press "Get my number" and tell Claude the number. Claude looks the number up through the owner's Cloudflare connector and, if the nickname fits, runs `UPDATE cmods SET ok = 1 WHERE num = 123456 AND ok = 0`. Only do this when the owner says so in the chat. Take it back with `DELETE FROM cmods WHERE name = '...'`. No password is involved, so there is nothing to leak in the code.

### Trying it on this computer
Run `powershell -NoProfile -ExecutionPolicy Bypass -File tools/stats/localdb.ps1` (a test database in memory, using the SQLite inside Windows) and open the site on `http://localhost:8765`. On localhost `js/me.js` loads `tools/stats/local.js`, which runs the real `worker.js` inside the page, so profiles and comments work there without touching the real ones.
**After every change to `worker.js`** load `tools/stats/check.js` in such a page and run `await statsCheck()`: `bad` must be empty. It empties the test database.
