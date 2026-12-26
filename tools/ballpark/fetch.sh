#!/bin/bash
# Gets the Wikipedia/Wikidata answers check.js asked for (.preview/need.txt: "name url" per line) into .preview/wcache/, one at a time
cd "$1" && mkdir -p wcache && n=0; for f in $(grep -L '^{' wcache/*.json 2>/dev/null); do rm "$f"; done
while read -r k u; do [ -s "wcache/$k.json" ] && continue
  for t in 1 2 3; do curl -s -m 40 --compressed -A "ballpark-fact-check/1.0" -o "wcache/$k.json" "$u"; head -c1 "wcache/$k.json" | grep -q '{' && break; rm -f "wcache/$k.json"; sleep 12; done
  n=$((n+1)); sleep 2
done < need.txt; echo "$n asked, $(ls wcache | wc -l) kept"
