# The pictures on the homepage category buttons (img/cat/*.webp)
Owner, Dec 29, 2026: no emojis, no cheap goofy look, a classic chess knight for Strategy, and everything 2D. Inked, flat-coloured drawings, seen straight on.
How they are made (Python 3.13, `pip install bpy shapely scipy scikit-image opencv-python-headless pillow`; everything in a work folder outside the repo, called W):
1. `prep.py W` draws the globe's map (needs `W/earth/c.json` = Natural Earth 50m countries, public domain) and unpacks the brain's shape (`W/brain/...` = fsaverage5 pial surface from the nilearn package; FreeSurfer average brain, FreeSurfer software licence).
2. `knight.py W` carves the knight (our own shape) into `W/chess/kn.npz`.
3. `all.sh W mind strategy puzzle word geo trivia arcade` (scripts in `W/scripts`): `flat.py` sets up each object and saves colour, direction and distance; `ink.py` turns those into ink lines and three flat tones -> `W/flat/NAME.png`. Then trim, 216x216, webp 88.
All other shapes are our own.

Party (four friends laughing at their phones) and Just for fun ("lol..." and a laughing face, wider than the others) are drawn by hand in `draw.py FOLDER` (SVG); `draw.js`, put in the same folder, turns them into PNG. Both are what the owner asked for (not a disco ball, rubber duck or chicken).
