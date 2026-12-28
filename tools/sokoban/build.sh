#!/bin/sh
# Joins the parts into js/sokoban.js. Edit the parts, then run: sh tools/sokoban/build.sh
cd "$(dirname "$0")" && { echo "/* Sokoban: 144 levels in 12 lands on a 3D world map (js/sokoban-world.js). Built from tools/sokoban/levels.js + rules.js + art.js + game.js by build.sh: edit those, not this file. */"; cat levels.js rules.js art.js game.js; } > ../../js/sokoban.js
