# Soundtrack of "Ten Thousand Steps": voice + original music (a walking tune that follows the two walkers) + synthesized SFX.
# Same synth kit and mix chain as ../../audio/make.py. Usage: python make.py
import json, os, sys
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../../../templates/audio"))
from dsp import *            # noqa
import instruments as I, sfx_gen as S
DUR = 1519 / 30; N = ns(DUR); F = lambda f: f / 30; R = rng(23)
music, sfx = np.zeros((2, N)), np.zeros((2, N))
v, sr = read_wav(os.path.join(HERE, "../voice/voice.wav")); assert sr == SR
voice = np.zeros(N); voice[: min(N, v.shape[1])] = v[0][:N]; voice = hp(voice, 70); voice = peq(voice, 3200, 1.5, .8); voice = st(voice)
VL = integrated(voice)

# ---------------------------------------------------------------- music
def put(x, t, g=1.0): place(music, x if np.ndim(x) == 2 else st(x), t, g)
CH = {"C": (36, [59, 64, 67, 71]), "Am": (33, [60, 64, 67, 71]), "Dm": (38, [60, 65, 69, 72]), "G": (31, [59, 65, 69, 71]), "F": (29, [60, 64, 65, 69])}
OLD = [(0, 79), (1.5, 76), (2, 74), (3, 72), (4, 74), (5.5, 76), (6, 72), (8, 77), (9.5, 74), (10, 72), (11, 69), (12, 71), (13.5, 74), (14, 79)]
def band(f0, f1, beat, big=False, seq=("C", "Am", "Dm", "G"), tune=True):
    t0, t1 = F(f0), F(f1); b = 0
    while t0 + b * beat < t1 - .1:
        root, tri = CH[seq[(b // 4) % len(seq)]]; t = t0 + b * beat; k = b % 4
        if k in (0, 2):
            m = root + (7 if k == 2 else 0)
            put(I.pluck(I.m2f(m), .8, rng(b), .6, .4), t, .5)
            if big: put(I.brass(I.m2f(m), beat * .8, .7, rng(b)), t, .38)
        if big: put(I.brush(.7, rng(b)), t, .3); (k in (1, 3)) and put(I.snare(.5, rng(b), .22), t, .2)
        else: put(pan(I.brush(.35, rng(b)), .3), t + beat / 2, .25)
        for o in ((0, 1.5) if k == 0 else (.5,) if k == 2 else ()):
            if t + o * beat < t1 - .1:
                for i, n in enumerate(tri): put(pan(I.vibes(I.m2f(n), .4, rng(n), .9), -.3 + .2 * i), t + o * beat, .13)
        b += 1
    if tune:
        L = 16
        for r in range(8):
            for x, m in TUNE:
                t = t0 + (r * L + x) * beat
                if t < t1 - .15: put(pan(I.vibes(I.m2f(m + 0), .7, rng(m + r), 1.1), .15), t, .3); big and put(I.brass(I.m2f(m - 12), beat * .7, .5, rng(m), "tuba"), t, .16)
def hit(f, notes=(36, 43, 48), g=.4):
    for n in notes: put(I.brass(I.m2f(n), .4, .9, rng(n)), F(f), g)
    put(I.timpani(I.m2f(36), .8, rng(f), 1.0), F(f), .45)
TUNE = [(0, 76), (1, 79), (2, 81), (2.5, 79), (3, 76), (4, 72), (5, 74), (6, 76), (8, 77), (9, 81), (10, 79), (10.5, 77), (11, 74), (12, 71), (13, 74), (14, 72)]
band(0, 69, .40); band(69, 222, .36, True); band(226, 322, .36, True, ("F", "C", "Dm", "G")); band(324, 398, .34, True); band(400, 470, .40, True, ("Am", "Dm"))
hit(480, (36, 43), .35)
band(507, 578, .46, False, ("Am", "Dm"), False); band(582, 758, .40, False, ("C", "Am", "Dm", "G")); band(762, 850, .42, False, ("Dm", "G"), False)
for f0, f1, ch in ((854, 926, (48, 55, 60, 64)), (926, 985, (50, 57, 62, 65)), (985, 1066, (53, 60, 65, 69))): put(I.pad([I.m2f(x) for x in ch], F(f1 - f0) + .4, .5, rng(f0), .3, .4), F(f0), .2)
for k in range(10): put(I.vibes(I.m2f([60, 62, 64, 65, 67, 69, 71, 72, 74, 76][k]), .7, rng(k), .8), F(930 + 5.5 * k), .3)  # climbing
for n in (72, 76, 79, 84): put(I.vibes(I.m2f(n), .8, rng(n), 1.6), F(985), .28)
put(I.vibes(I.m2f(84), .8, rng(1), 1.4), F(1109), .4); put(I.vibes(I.m2f(85), .7, rng(2), 1.2), F(1118), .35)  # one tiny step higher
band(1149, 1244, .42, False); band(1250, 1376, .40, True, ("F", "C", "Dm", "G")); band(1380, 1442, .40, False, ("C", "Am"))
hit(1466, (36, 43, 48), .38)
for i, n in enumerate((60, 64, 67, 72)): put(I.vibes(I.m2f(n), .8, rng(n), 1.4), F(1492 + 2 * i), .3)
put(I.brass(I.m2f(36), .45, .8, rng(2)), F(1498), .4)
music += .14 * convolve_st(music, make_ir(.7, 5))
# ---------------------------------------------------------------- SFX (level = LU relative to the voice, event maximum)
LOG = []
def ev(f, x, lu, name, p=0.0):
    x = np.asarray(x, float); x = pan(x, p) if x.ndim == 1 else x; LOG.append((f, name, lu)); place(sfx, norm_to(x, VL + lu), F(f))
def bed(a, b, x, lu, name, fi=.15, fo=.25): x = st(x)[:, : ns(F(b) - F(a))]; LOG.append((a, name, lu)); place(sfx, fades(norm_to(x, VL + lu, "integrated"), fi, fo), F(a))
sec = lambda a, b: F(b) - F(a)
def crowd(d, r, n_=9): return np.sum([pan(S.babble(d, r, r.uniform(100, 230), r.uniform(.85, 1.2)), r.uniform(-.8, .8)) for _ in range(n_)], 0)
def pop(f0=420, f1=900, d=.09): t = tt(d); return np.sin(phase(f0 + (f1 - f0) * t / d)) * np.exp(-t / .03) * np.minimum(1, t / .002)
def gulp(): t = tt(.34); return np.sin(phase(np.interp(t, [0, .1, .16, .34], [320, 130, 240, 90]))) * np.interp(t, [0, .01, .1, .13, .16, .34], [0, 1, .5, .15, .9, 0]) + .3 * pop(200, 500, .34) * 0
def whoosh(d=.45): return S.whoosh(d, R)

def boing(d=.4, up=True): t = tt(d); return np.sin(phase((220 + 260 * t / d if up else 480 - 260 * t / d) * (1 + .06 * np.sin(TAU * 17 * t)))) * np.exp(-t / .16) * np.minimum(1, t / .004)
def inflate(d=.45): t = tt(d); return np.sin(phase(140 + 520 * (t / d) ** 1.6 + 18 * np.sin(TAU * 26 * t))) * np.interp(t, [0, .03, d - .05, d], [0, 1, 1, 0]) * .7 + .25 * bp(R.standard_normal(len(t)), 500, 3000) * (t / d)
thud = lambda: S.push_thump(R); plate_ = lambda: S.clink(R, 1524, .3)
def steps(f0, f1, every, l=-14, p=0.0): [ev(int(round(f)), S.stroll_step(R), l, "steps", p) for f in np.arange(f0, f1, every)]
def tick(): return S.clink(R, 1900, .04)
def flap(): return S.creak(.16, R)
bed(0, 1519, lp(colored(N, R, 1.5), 500), -30, "room tone")
for a, b in ((0, 505), (854, 1519)): bed(a, b, st(S.bird_chirps(sec(a, b), R)), -24, "birds")
steps(2, 69, 16, -12); steps(70, 124, 9.6, -11); steps(124, 154, 16, -13, -.4); ev(157, S.creak(.35, R), -13, "sits down"); steps(178, 224, 8, -12, .2)
[ev(f, tick(), -15, "clock") for f in (*range(132, 172, 5), *range(182, 214, 4))]
steps(226, 322, 9.6, -13); [ev(330 + int(4.6 * k), pop(520 + 25 * k, 900 + 40 * k, .06), -13, "trail") for k in range(13)]
ev(426, inflate(.45), -8, "podiums rise"); ev(436, boing(.4), -11, "flex"); ev(471, S.whoosh(.32, R), -8, "drop"); ev(480, thud(), -2, "podium lands")
ev(505, whoosh(.3), -14, "cut"); ev(547, boing(.3, False), -10, "shrug"); ev(580, whoosh(.45), -8, "back to 1965"); ev(584, S.clink(R, 2300, .5), -10, "shop bell"); ev(617, pop(400, 900), -7, "step counter"); ev(622, plate_(), -11, "on the counter")
[ev(f, tick(), -10, "counter clicks") for f in range(712, 747, 3)]; ev(748, S.clink(R, 2300, .5), -8, "ding")
[ev(772 + 4 * k, thud(), -13, "paper lands") for k in range(15)]
steps(930, 984, 9, -13); ev(985, boing(.4), -9, "top of the hill"); ev(1072, whoosh(.5), -13, "along the hill"); [ev(f, S.stroll_step(R), -9, "tiny step") for f in (1101, 1110)]; ev(1110, pop(700, 1300), -10, "forty-eight")
steps(1149, 1200, 10, -11); steps(1203, 1244, 11, -14, .3); [ev(f, tick(), -13, "clock") for f in range(1332, 1358, 4)]; ev(1318, S.creak(.3, R), -13, "gets up"); steps(1322, 1374, 16, -12)
ev(1414, pop(500, 1000), -11, "a little higher"); [ev(f, flap(), -9, "shoe flaps") for f in (1448, 1454, 1460)]; ev(1466, thud(), -1, "shoe gives up"); ev(1467, S.creak(.5, R), -8, "rip"); ev(1471, thud(), -5, "other shoe"); ev(1482, boing(.4, False), -9, "wobble")
# ---------------------------------------------------------------- mix: music ducks 4 dB under speech, sits ~10 LU below the voice
import json
w = json.load(open(os.path.join(HERE, "../voice/words.json"))); key = np.zeros(int(DUR * 200) + 2)
for x in w: key[max(0, int((x["s"] - .08) * 200)): int((x["e"] + .1) * 200)] = 1
key = signal.filtfilt(*signal.butter(1, 3 / 100), key); duck = dbg(-4 * np.interp(np.arange(N) / SR, np.arange(len(key)) / 200, key))
music = norm_to(music, VL - 6.5, "integrated") * duck
sfx *= duck ** .8  # effects dip about 3 dB under speech
bus = voice + music + sfx
G = dbg(-14.5 - integrated(bus)); x = bus * G
def limit(x, ceil=dbg(-1.6)):
    pk = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)[: 4 * N].reshape(N, 4).max(1); g = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    k = ns(.004); return x * uniform_filter1d(minimum_filter1d(g, 2 * k + 1), 2 * k + 1)
for _ in range(3): y = limit(x); x = x * dbg(-14.5 - integrated(y))
y = fades(limit(x), 0, .12); write_wav(os.path.join(HERE, "mix.wav"), y)
for n_, s_ in (("voice", voice), ("music", music), ("sfx", sfx)): print(n_, round(integrated(s_ * G), 1), "LUFS")
print("mix", round(integrated(y), 2), "LUFS", round(true_peak(y), 2), "dBTP", y.shape[1] / SR, "s")
open(os.path.join(HERE, "cues.md"), "w").write("# Sound cues (all synthesized)\n\n| frame | sound | LU vs voice |\n|---|---|---|\n" + "".join(f"| {f} | {n_} | {l} |\n" for f, n_, l in sorted(LOG)))
