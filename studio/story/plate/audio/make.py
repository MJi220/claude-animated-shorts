# Soundtrack of "Same Order": voice + original music (easy 70s-80s lounge that turns into a heavier now) + synthesized SFX.
# Same synth kit and mix chain as ../../audio/make.py. Usage: python make.py
import json, os, sys
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../../../templates/audio"))
from dsp import *            # noqa
import instruments as I, sfx_gen as S
DUR = 1562 / 30; N = ns(DUR); F = lambda f: f / 30; R = rng(11)
music, sfx = np.zeros((2, N)), np.zeros((2, N))
v, sr = read_wav(os.path.join(HERE, "../voice/voice.wav")); assert sr == SR
voice = np.zeros(N); voice[: min(N, v.shape[1])] = v[0][:N]; voice = hp(voice, 70); voice = peq(voice, 3200, 1.5, .8); voice = st(voice)
VL = integrated(voice)

# ---------------------------------------------------------------- music: 1980 = light bossa on electric-piano vibes, now = same tune, tuba and drums
def put(x, t, g=1.0): place(music, x if np.ndim(x) == 2 else st(x), t, g)
CH = {"C": (36, [59, 64, 67, 71]), "Am": (33, [60, 64, 67, 71]), "Dm": (38, [60, 65, 69, 72]), "G": (31, [59, 65, 69, 71])}
TUNE = [(0, 79), (1.5, 76), (2, 74), (3, 72), (4, 74), (5.5, 76), (6, 72), (8, 77), (9.5, 74), (10, 72), (11, 69), (12, 71), (13.5, 74), (14, 79)]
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
band(0, 100, .42); band(108, 146, .40, True); band(150, 350, .46); band(352, 456, .42, True); hit(458); band(484, 636, .44); band(637, 672, .42, True); hit(675); band(718, 816, .46, seq=("Am", "Dm")); band(817, 853, .42, True); hit(855)
band(876, 1010, .44); hit(1026, (36, 43), .3); band(1034, 1168, .44, True)
# the obesity numbers: the band steps back to a soft pad and single notes
for f0, f1, ch in ((1170, 1278, (48, 55, 60, 64)), (1278, 1354, (45, 52, 57, 60)), (1349, 1454, (50, 57, 60, 65))): put(I.pad([I.m2f(x) for x in ch], F(f1 - f0) + .4, .5, rng(f0), .4, .5), F(f0), .2)
for k in range(3): put(I.vibes(I.m2f([72, 76, 79][k]), .8, rng(k), 1.4), F(1205 + 6 * k), .4)
for k in range(5): put(I.vibes(I.m2f([74, 77, 79, 81, 84][k]), .8, rng(k), 1.4), F(1297 + 3 * k), .4)
band(1454, 1496, .40)
for k in range(3): hit(1525 + 7 * k, (36 + k, 43 + k, 48 + k), .28)
for n in (60, 64, 67, 72): put(I.vibes(I.m2f(n), .8, rng(n), 1.6), F(1540), .28)
put(I.brass(I.m2f(36), .5, .8, rng(2)), F(1540), .4)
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
bed(0, 1562, lp(colored(N, R, 1.5), 500), -30, "room tone")
for f in (48, 72, 87): ev(f, pop(420, 900), -9, "food lands"); ev(f + 4, plate_(), -14, "plate")
ev(100, whoosh(), -9, "now!"); [ev(f, thud(), -5, "big food lands") for f in (106, 111, 117)]
bed(148, 350, st(S.bird_chirps(sec(148, 350), R)), -25, "morning birds"); ev(214, pop(400, 850), -9, "bagel"); ev(243, plate_(), -9, "mug"); ev(300, gulp(), -12, "sip"); ev(350, whoosh(.3), -13, "cut to now")
ev(374, inflate(.5), -7, "bagel inflates"); ev(423, inflate(.4), -7, "coffee stretches"); ev(437, pop(300, 1200, .12), -9, "cream"); ev(458, thud(), -3, "seven"); ev(467, thud(), -3, "hundred"); [ev(f, gulp(), -12, "chewing") for f in (474,)]
bed(484, 718, crowd(sec(484, 718), R, 5), -21, "diner murmur"); ev(521, pop(380, 800), -9, "burger"); ev(546, pop(450, 950), -9, "fries"); ev(572, plate_(), -9, "bottle"); ev(606, gulp(), -13, "bite")
[ev(f, inflate(.3), -8, "order grows") for f in (641, 649, 657)]; ev(675, thud(), -2, "slam"); ev(688, thud(), -4, "slam"); ev(676, S.clink(R, 900, .4), -9, "glasses rattle")
bed(718, 874, S.crickets(sec(718, 874), R), -25, "evening crickets"); ev(738, plate_(), -8, "plate"); ev(838, inflate(.55), -7, "pasta grows"); ev(855, thud(), -3, "thousand")
ev(876, boing(.5, False), -10, "stuffed"); [ev(904 + 8 * k, whoosh(.2), -17, "shakes head") for k in range(4)]
bed(950, 1088, st(S.bird_chirps(sec(950, 1088), R)), -22, "park"); [ev(958 + 4 * k, pop(400 + 40 * k, 760 + 60 * k, .06), -13, "burgers stack") for k in range(6)]; ev(1014, whoosh(.35), -11, "burger falls"); ev(1026, thud(), -3, "scale tips"); ev(1028, S.creak(.7, R), -9, "beam creaks")
[ev(f, S.stroll_step(R), -13, "steps", .5) for f in (1086, 1091, 1096)]; ev(1100, S.clink(R, 600, .05), -15, "bag"); ev(1101, pop(300, 600), -8, "takeout bag")
bed(1170, 1349, st(S.bird_chirps(sec(1170, 1349), R)), -24, "park"); [ev(1205 + 6 * k, pop(500 + 80 * k, 900 + 120 * k), -8, "steps forward") for k in range(3)]; [ev(1297 + 3 * k, pop(500 + 80 * k, 900 + 120 * k), -9, "steps forward") for k in range(5)]
[ev(1354 + 15 * k, S.clink(R, 1800 if k % 2 else 1424, .05), -16, "clock") for k in range(4)]; ev(1401, whoosh(.3), -10, "reveal"); ev(1403, thud(), -5, "giant burger"); ev(1427, boing(.4), -9, "wobble")
[ev(1513 + 7 * k, inflate(.24), [-17, -13, -6][k], "plate grows") for k in range(3)]; ev(1536, thud(), -3, "table thud"); ev(1538, S.creak(.6, R), -8, "table creaks")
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
