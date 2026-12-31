#!/bin/bash
# usage: scripts/parts.sh [from-to ...]   Renders the film in 100-frame pieces (or just the given ones) into out/parts/.
# Software GL draws all tabs of one browser on one CPU thread, so this runs JOBS browsers (default 4) with one tab each.
cd "$(dirname "$0")/.." || exit 1
mkdir -p out/parts; [ $# -eq 0 ] && set -- $(for a in $(seq 0 100 1600); do e=$((a + 99)); echo "$a-$((e > 1698 ? 1698 : e))"; done)
printf '%s\n' "$@" | xargs -P "${JOBS:-4}" -I{} bash -c 'r={}; t=out/parts/.tmp-$r.mp4; node scripts/render.mjs $t "${SCALE:-1.3333}" 1 $r > out/parts/$r.log 2>&1 && mv $t out/parts/$(printf %04d ${r%-*}).mp4 && echo "ok $r" || echo "FAILED $r"'
