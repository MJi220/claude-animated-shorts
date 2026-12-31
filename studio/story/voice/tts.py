# Voice-over: Kokoro-82M (Apache-2.0), run locally. Writes voice.wav (48 kHz mono) + words.json (word times taken from
# the model's own phoneme durations). Usage: python tts.py <model_dir> [voice] [speed]
import json, os, sys
import numpy as np, onnxruntime as ort, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx.tokenizer import Tokenizer

# (sentence, silence after it in seconds)
LINES = [
    ("In 1930, crowds gathered to watch a man sit on a pole.", .12),
    ("For forty-nine days.", .22),
    ("His name was Shipwreck Kelly, and sitting was his actual job.", .18),
    ("Because before the internet, people were really, really bored.", .28),
    ("In 1896, a Texas railroad crashed two empty trains head-on, just to give people something to watch.", .14),
    ("Forty thousand of them showed up.", .16),
    ("Then both boilers exploded, and chunks of train flew into the crowd.", .3),
    ("The man in charge was fired on the spot.", .14),
    ("And hired back the next day.", .28),
    ("In 1939, a Harvard student swallowed a live goldfish to win ten dollars.", .14),
    ("So a student at another college ate three.", .12),
    ("Soon, the record was twenty-four.", .28),
    ("In 1959, twenty-five students in South Africa squeezed into one phone booth.", .16),
    ("Then the phone rang.", .55),
    ("Nobody could reach it.", .3),
    ("You see, your brain hates having nothing to do.", .16),
    ("In one experiment, scientists left people alone in an empty room, with just a button that gave them an electric shock.", .2),
    ("Two thirds of the men pressed it.", .4),
    ("So you might think you'd never waste your time watching a man sit on a pole.", .3),
    ("But you just did.", .9),
]
NUM = {"1930": "nineteen thirty", "1896": "eighteen ninety-six", "1939": "nineteen thirty-nine", "1959": "nineteen fifty-nine"}
d = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else "am_michael"; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.12
s = ort.InferenceSession(os.path.join(d, "timestamped.onnx")); tk = Tokenizer()
styles = np.fromfile(os.path.join(d, voice + ".bin"), np.float32).reshape(-1, 1, 256)
SR, HOP = 24000, 600
out, words, t = [np.zeros(int(.06 * SR), np.float32)], [], .06
for text, gap in LINES:
    say = text
    for a, b in NUM.items(): say = say.replace(a, b)
    ph = tk.phonemize(say, "en-us").replace("ɔnðə", "ɔn ðə").replace("ʌvðə", "ʌv ðə").replace("ɪnðə", "ɪn ðə"); ids = tk.tokenize(ph)
    kept = [c for c in ph if c in tk.vocab]
    r = s.run(None, {"input_ids": np.array([[0, *ids, 0]], np.int64), "style": styles[len(ids)], "speed": np.array([speed], np.float32)})
    wav, dur = r[0].ravel(), r[1].ravel()
    k = len(wav) / dur.sum(); edge = np.concatenate([[0], np.cumsum(dur)]) * k / SR
    on = np.flatnonzero(np.abs(wav) > .008); a, b = max(0, on[0] - 240), min(len(wav), on[-1] + 960); wav = wav[a:b].copy()
    n = 120; wav[:n] *= np.linspace(0, 1, n); wav[-480:] *= np.linspace(1, 0, 480)
    # shorten pauses inside the sentence to MAXP seconds; T maps old sample -> new time
    MAXP = .13; env = np.convolve(np.abs(wav), np.ones(240) / 240, "same"); q = env < .006; keep = np.ones(len(wav), bool); i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j] == q[i]: j += 1
        m = int(MAXP * SR)
        if q[i] and j - i > m and i > 0 and j < len(q): keep[i + m // 2: j - m // 2] = False
        i = j
    cum = np.concatenate([[0], np.cumsum(keep)]) / SR; T = lambda sec: float(cum[min(len(wav), max(0, int(sec * SR) - a))])
    wav = wav[keep]
    groups, cur = [], []
    for i, c in enumerate(kept):
        if c == " ":
            if cur: groups.append(cur); cur = []
        elif c.isalpha() or c in "ˈˌːᵊ": cur.append(i)
    if cur: groups.append(cur)
    toks = say.split()
    if len(groups) != len(toks): print("WORD COUNT", len(groups), len(toks), ph)
    for w, g in zip(toks, groups):
        words.append({"w": w, "s": round(t + T(edge[g[0] + 1]), 3), "e": round(t + T(edge[g[-1] + 2]), 3)})
    out += [wav, np.zeros(int(gap * SR), np.float32)]; t += len(wav) / SR + int(gap * SR) / SR
x = np.concatenate(out); x = resample_poly(x, 2, 1); x *= .8 / np.abs(x).max()
here = os.path.dirname(os.path.abspath(__file__))
sf.write(os.path.join(here, f"voice.wav"), x, 48000, subtype="PCM_24"); json.dump(words, open(os.path.join(here, "words.json"), "w"), indent=0)
print("duration", len(x) / 48000, "frames", len(x) / 1600, "words", len(words), "w/s", len(words) / (len(x) / 48000))
for i, w in enumerate(words): print(f"{round(w['s']*30)}:{w['w']}", end="  ")
