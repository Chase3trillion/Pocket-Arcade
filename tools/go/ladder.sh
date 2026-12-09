#!/bin/sh
# Measures the difficulty ladder on 9x9: each level against the next, then the top levels against GNU Go level 0.
cd "$(dirname "$0")"
{ for p in "2 1" "3 2" "4 3" "5 4" "6 5" "7 6"; do echo "$p 24"; done
  for l in 8 9 10; do echo "$l gnu0 12"; done; echo "8 7 12"; } |
  xargs -P 4 -L 1 sh -c 'node match.js $0 $1 $2 9' > ladder-results.txt
cat ladder-results.txt
