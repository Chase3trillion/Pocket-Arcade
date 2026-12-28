# Party Games room server

Passes messages between the big screen and the phones in Party Games. It keeps no names, answers or scores, only the key of an open room, and wipes that when the party is over.

## How it is set up on Cloudflare (free plan)

Set up on Dec 28, 2026 through Claude's Cloudflare connector: Worker `party`, address party.thinklabarcade.com, workers.dev address and logs off. https://party.thinklabarcade.com says "ThinkLab Arcade party rooms" when it runs.

**A push to GitHub does not update it.** When `worker.js` changes, upload it again: through the connector (PUT `workers/scripts/party` with the settings from `wrangler.jsonc`, but without the `migrations` part, because `v1` is already done), or with `npx wrangler deploy` in this folder. New games and rules on the pages need no change here.

To test locally: `npx wrangler dev --var DEV:1` in this folder, then open the page on localhost with `?server=local`.

## Limits

16 connections in a room (the game lets in 10 guests), only pages on thinklabarcade.com may connect, and a room that has lost its big screen closes within 20 minutes.
