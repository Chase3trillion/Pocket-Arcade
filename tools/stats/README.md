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
