# Studio

Remotion project for this fork. It holds one finished short, **Before the Internet** (`BoredShort`, 1080x1920, 30 fps, 56.6 s).

## Run it
```bash
cd studio && npm ci
npm run dev                                   # Remotion Studio preview
npm run check                                 # type check
node scripts/stills.mjs out/s/ 60,440,1130    # single frames
node scripts/render.mjs out/final.mp4         # full 1440x2560 render plus sound
```
Rendering without a GPU takes over an hour. Set `GL=angle` on a machine with a GPU, and `CHROME=/path/to/chrome` to pick a browser.
To re-render only some shots: `scripts/parts.sh 0-223 224-311 ...`, then `scripts/join.sh out/final.mp4`.
`join.sh` needs `out/parts/` to cover every frame, 0 to 1698.

## Where things are
| Path | What |
|---|---|
| `story/SCRIPT.md` | Facts and sources |
| `story/voice/tts.py` | Spoken text; makes `voice.wav` and `words.json` with Kokoro-82M (local, no key) |
| `story/audio/make.py` | Music, sound effects and mix; writes `mix.wav` |
| `src/videos/bored/story.ts` | Shot list, cameras, focus, event frames |
| `src/videos/bored/cast.ts`, `sets.ts`, `toon.ts` | Acting, places, character drawing |

The Python scripts need `numpy scipy soundfile onnxruntime kokoro-onnx`. Remotion is free for individuals and small teams; larger companies need a licence.
