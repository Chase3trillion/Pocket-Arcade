#!/bin/bash
# Plays each bot against the next one up (node match.js), 4 pairs at a time. ./ladder.sh [games] [outdir]
G=${1:-20}; OUT=${2:-/tmp/chess-ladder}; mkdir -p "$OUT"; cd "$(dirname "$0")"
for i in 1 2 3 4 5 6 7 8 9; do
  node match.js $((i+1)) $i $G $i > "$OUT/$i.txt" 2>&1 &
  while [ "$(jobs -r | wc -l)" -ge 4 ]; do wait -n; done
done
wait; grep -h TOTAL "$OUT"/*.txt
