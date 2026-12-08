#!/usr/bin/env bash
# Encode the lossless PNG sequence into the delivery videos.
# usage: scripts/encode-final.sh FRAMES_DIR OUT_DIR X264_CRF VP9_CRF [SMALL_X264_CRF SMALL_VP9_CRF]
#   FRAMES_DIR holds element-000.png … (v6: the 2400×2000 master from render-frames.mjs LivingWorkspace2x).
#   Writes living-workspace.{mp4,webm} at 1200×1000 and, when the two SMALL CRFs are given, living-workspace-small.{mp4,webm}
#   at 720×600 for phones. Each size is downscaled straight from the master with lanczos (supersampled edges).
# RGB → YUV with the BT.709 matrix in TV range, tagged BT.709 (primaries, transfer, matrix, range), 4:2:0, no audio.
set -euo pipefail
IN="$1"; OUT="$2"; XCRF="$3"; VCRF="$4"; SXCRF="${5:-}"; SVCRF="${6:-}"
mkdir -p "$OUT"
# setparams: the frames must carry the tags too, otherwise primaries/transfer end up "unknown" in the stream
vf() { echo "scale=$1:$2:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"; }
TAGS=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
encode() { # W H X264_CRF VP9_CRF NAME
  local VF; VF="$(vf "$1" "$2")"
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN/element-%03d.png" -vf "$VF" \
    -c:v libx264 -preset veryslow -crf "$3" -profile:v high -x264-params aq-mode=3:aq-strength=1.0 \
    "${TAGS[@]}" -movflags +faststart -an "$OUT/$5.mp4"
  local PASSLOG="$OUT/vp9pass-$5"
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN/element-%03d.png" -vf "$VF" \
    -c:v libvpx-vp9 -crf "$4" -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 \
    "${TAGS[@]}" -pass 1 -passlogfile "$PASSLOG" -an -f webm /dev/null
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$IN/element-%03d.png" -vf "$VF" \
    -c:v libvpx-vp9 -crf "$4" -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 \
    "${TAGS[@]}" -pass 2 -passlogfile "$PASSLOG" -an "$OUT/$5.webm"
  rm -f "$PASSLOG"*
  ls -l "$OUT/$5.mp4" "$OUT/$5.webm"
}
encode 1200 1000 "$XCRF" "$VCRF" living-workspace
if [ -n "$SXCRF" ] && [ -n "$SVCRF" ]; then encode 720 600 "$SXCRF" "$SVCRF" living-workspace-small; fi
