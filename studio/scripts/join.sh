#!/bin/bash
# usage: [COMP=PlateShort FRAMES=1526 MIX=story/plate/audio/mix.wav] scripts/join.sh out/final.mp4
# Joins out/parts-$COMP/*.mp4 without re-encoding and adds the sound mix.
# TNS is off: ffmpeg's AAC encoder can add a loud click with it (seen at frame 73 of StepsShort).
cd "$(dirname "$0")/.." || exit 1
D="out/parts-${COMP:-BoredShort}"
for p in "$D"/[0-9]*.mp4; do echo "file '$PWD/$p'"; done > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i "${MIX:-story/audio/mix.wav}" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -aac_tns 0 -aac_pns 0 -aac_is 0 -ar 48000 -movflags +faststart "$1"
n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$1"); [ "$n" = "${FRAMES:-1699}" ] || { echo "INCOMPLETE: $n of ${FRAMES:-1699} frames, render the missing parts"; exit 1; }
