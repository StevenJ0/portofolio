#!/usr/bin/env bash
# Assemble before (v1, left) / after (v2, right) images per fix from out/test/compare/shots.
# Shots come from: PROPS="$(tsx scripts/compare-shots.ts vX)" node scripts/stills.mjs scripts/closeup/index.tsx Closeup out/test/compare/shots vX- 0 … 15
set -euo pipefail
cd "$(dirname "$0")/../out/test/compare"
S=shots
row() { # row <shot index> <out>
  local i; i=$(printf %03d "$1")
  ffmpeg -loglevel error -y -i "$S/v1-$i.png" -i "$S/v2-$i.png" -filter_complex "[0]scale=600:450,pad=606:450:0:0:color=0xcfc9bf[a];[1]scale=600:450[b];[a][b]hstack" "$2"
}
stack() { # stack <out> <row files...>
  local out=$1; shift
  if [ $# -eq 1 ]; then cp "$1" "$out"; return; fi
  local inputs=() f=""; for r in "$@"; do inputs+=(-i "$r"); done
  for k in $(seq 0 $(($# - 1))); do f+="[$k]pad=1206:456:0:0:color=0xcfc9bf[p$k];"; done
  for k in $(seq 0 $(($# - 1))); do f+="[p$k]"; done
  ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "${f}vstack=$#" "$out"
}
mkdir -p rows
for i in $(seq 0 15); do row "$i" "rows/$i.png"; done
stack 01-karakter.png rows/0.png rows/1.png rows/2.png
stack 02-kaki.png rows/3.png rows/4.png rows/5.png rows/6.png
stack 03-kursi.png rows/7.png rows/8.png rows/9.png
stack 04-berdiri-di-meja.png rows/10.png rows/11.png
stack 05-mengetik.png rows/12.png
stack 06-aliran-kopi.png rows/13.png
stack 07-material.png rows/14.png rows/15.png
# 08: full frames at frame 0, scaled
ffmpeg -loglevel error -y -i ../frame-000.png -i ../../iterations/iter-13.png -filter_complex "[0]scale=600:500,pad=606:500:0:0:color=0xcfc9bf[a];[1]scale=600:500[b];[a][b]hstack" 08-komposisi.png
rm -r rows
ls -la
