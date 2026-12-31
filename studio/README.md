# Studio

Remotion project for this fork. It holds three finished shorts (1080x1920 design, 30 fps):

| Short | Composition | Code | Story, voice, sound |
|---|---|---|---|
| **Before the Internet** (56.6 s) | `BoredShort` | `src/videos/bored/` | `story/` |
| **Same Order**, American meals in 1980 and now (52.1 s) | `PlateShort` | `src/videos/plate/` (reuses the look from `bored/`) | `story/plate/` |
| **Ten Thousand Steps**, 5,000 a day against 10,000 (50.6 s) | `StepsShort` | `src/videos/steps/` (reuses the look from `bored/`) | `story/steps/` |

## Run it
```bash
cd studio && npm ci
npm run dev                                   # Remotion Studio preview
npm run check                                 # type check
node scripts/stills.mjs out/s/ 60,440,1130    # single frames
node scripts/render.mjs out/final.mp4         # full 1440x2560 render plus sound
```
`render.mjs` uses one browser. Without a GPU, `scripts/parts.sh` is much faster (about 30 minutes on 4 cores): it runs four
browsers on 100-frame pieces. Then join them with `scripts/join.sh out/final.mp4`. After a fix, re-render only the pieces it
touches, for example `scripts/parts.sh 400-499`, and join again. Set `GL=angle` on a machine with a GPU, and
`CHROME=/path/to/chrome` to pick a browser.

The scripts default to `BoredShort`. For the others, set the environment first:
`export COMP=PlateShort FRAMES=1562 MIX=story/plate/audio/mix.wav` or `export COMP=StepsShort FRAMES=1519 MIX=story/steps/audio/mix.wav`.

## Where things are
| Path | What |
|---|---|
| `story/SCRIPT.md` | Facts and sources |
| `story/voice/tts.py` | Spoken text; makes `voice.wav` and `words.json` with Kokoro-82M (local, no key) |
| `story/audio/make.py` | Music, sound effects and mix; writes `mix.wav` |
| `src/videos/bored/story.ts` | Shot list, cameras, focus, event frames |
| `src/videos/bored/cast.ts`, `sets.ts`, `toon.ts` | Acting, places, character drawing |

The Python scripts need `numpy scipy soundfile onnxruntime kokoro-onnx`. Remotion is free for individuals and small teams; larger companies need a licence.
