# ThinkLab Arcade

A static games website. No build step: open index.html in a browser to try it.

## Files
- index.html: homepage with a card for each game
- snake.html, memory.html, tictactoe.html: one page per game
- style.css: shared look for every page
- js/: one script per game
- sitemap.xml, robots.txt: help Google find your pages

## Add a new game
1. Copy memory.html to a new name (for example pong.html) and edit the title, description and heading.
2. Create js/pong.js and point the page's <script src="..."> at it.
3. Copy a card in index.html and link it to pong.html.
4. Add the new page to sitemap.xml.

## Before publishing
Replace YOUR-SITE-ADDRESS in sitemap.xml and robots.txt with your real address
(for example yourname.github.io/arcade), then upload everything.
