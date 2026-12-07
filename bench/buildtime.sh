#!/bin/bash
# usage: buildtime.sh <repo> <runs>  -> prints wall seconds of cold `npm run build` per run
cd "$1"
for i in $(seq 1 ${2:-3}); do
  rm -rf dist .output .vinxi node_modules/.tmp node_modules/.vite node_modules/.vite-temp
  s=$(date +%s.%N); npm run build >/dev/null 2>&1 || echo FAIL; e=$(date +%s.%N)
  echo "$e - $s" | bc
done
