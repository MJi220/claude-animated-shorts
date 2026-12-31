#!/bin/bash
# usage: scripts/join.sh out/final.mp4   Joins out/parts/*.mp4 without re-encoding and adds story/audio/mix.wav.
cd "$(dirname "$0")/.." || exit 1
for p in out/parts/[0-9]*.mp4; do echo "file '$PWD/$p'"; done > out/parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/parts/list.txt -i story/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$1"
n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$1"); [ "$n" = 1699 ] || { echo "INCOMPLETE: $n of 1699 frames, render the missing parts"; exit 1; }
