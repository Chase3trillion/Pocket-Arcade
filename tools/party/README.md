# Party Games room server

Passes messages between the big screen and the phones in Party Games. It keeps no names, answers or scores, only the key of an open room, and wipes that when the party is over.

## One-time set-up on Cloudflare (free plan)

1. Cloudflare dashboard, **Workers & Pages**, **Create**, **Import a repository** (it may be called "Connect to Git"). Connect GitHub and allow only the Pocket-Arcade repository.
2. Pick the repository. Name: `party`. Production branch: `main`. Under the advanced settings, **Root directory**: `tools/party`. Leave the build command empty; the deploy command stays `npx wrangler deploy`.
3. Press **Deploy**. The address party.thinklabarcade.com is made by itself, because it stands in `wrangler.jsonc`.
4. Check: https://party.thinklabarcade.com should say "ThinkLab Arcade party rooms".

After that, every push to main that changes this folder is deployed by itself.

## Limits

16 connections in a room (the game lets in 10 guests), only pages on thinklabarcade.com may connect, and a room that has lost its big screen closes within 20 minutes.
