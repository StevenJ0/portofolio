#!/usr/bin/env bash
# Assemble before (v2, left) / after (v3, right) images per v3 item from out/test/compare-v3/shots.
# Shots come from: PROPS="$(tsx scripts/compare-shots.ts vX)" node scripts/stills.mjs scripts/closeup/index.tsx Closeup out/test/compare-v3/shots vX- 0 … 9
set -euo pipefail
cd "$(dirname "$0")/../out/test/compare-v3"
S=shots
row() { # row <shot index> <out>
  local i; i=$(printf %03d "$1")
  ffmpeg -loglevel error -y -i "$S/v2-$i.png" -i "$S/v3-$i.png" -filter_complex "[0]scale=600:450,pad=606:450:0:0:color=0xcfc9bf[a];[1]scale=600:450[b];[a][b]hstack" "$2"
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
for i in $(seq 0 9); do row "$i" "rows/$i.png"; done
stack 01-komputer-dan-layar.png rows/0.png rows/1.png
stack 02-tangan.png rows/2.png rows/3.png rows/4.png
stack 03-postur-berdiri.png rows/5.png rows/6.png
stack 04-rambut.png rows/7.png rows/8.png rows/9.png
# 05: full frames — frame 0 at 1200×1000 (scaled) and frame 460 from the 600×500 test videos
ffmpeg -loglevel error -y -i ../../iterations/iter-13.png -i ../../stills-v3/v3-01-mengetik-f000.png -filter_complex "[0]scale=600:500,pad=606:500:0:0:color=0xcfc9bf[a];[1]scale=600:500[b];[a][b]hstack" rows/c0.png
ffmpeg -loglevel error -y -i ../living-workspace-test-600x500-v2.mp4 -vf "select=eq(n\,460)" -vsync vfr -frames:v 1 rows/v2-460.png
ffmpeg -loglevel error -y -i ../living-workspace-test-600x500-v3.mp4 -vf "select=eq(n\,460)" -vsync vfr -frames:v 1 rows/v3-460.png
ffmpeg -loglevel error -y -i rows/v2-460.png -i rows/v3-460.png -filter_complex "[0]pad=606:500:0:0:color=0xcfc9bf[a];[a][1]hstack" rows/c1.png
ffmpeg -loglevel error -y -i rows/c0.png -i rows/c1.png -filter_complex "[0]pad=1206:506:0:0:color=0xcfc9bf[a];[a][1]vstack" 05-komposisi.png
rm -r rows
ls -la
