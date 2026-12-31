#!/bin/bash
# usage: [COMP=PlateShort FRAMES=1526] scripts/parts.sh [from-to ...]   Renders a film in 100-frame pieces (or just the given
# ones) into out/parts-$COMP/. Software GL draws all tabs of one browser on one CPU thread, so this runs JOBS browsers
# (default 4) with one tab each. A piece that fails (browsers starting together can race) is tried once more.
cd "$(dirname "$0")/.." || exit 1
export COMP="${COMP:-BoredShort}" D="out/parts-${COMP:-BoredShort}"; N="${FRAMES:-1699}"
mkdir -p "$D"; [ $# -eq 0 ] && set -- $(for a in $(seq 0 100 $((N - 1))); do e=$((a + 99)); echo "$a-$((e > N - 1 ? N - 1 : e))"; done)
printf '%s\n' "$@" | xargs -P "${JOBS:-4}" -I{} bash -c 'r={}; t=$D/.tmp-$r.mp4; go() { node scripts/render.mjs $t "${SCALE:-1.3333}" 1 $r > $D/$r.log 2>&1 && [ -s $t ]; }; { go || { sleep 5; go; }; } && mv $t $D/$(printf %04d ${r%-*}).mp4 && echo "ok $r" || echo "FAILED $r"'
