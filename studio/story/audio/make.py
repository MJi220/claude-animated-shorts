# Soundtrack of "Before the Internet": voice + original ragtime score + synthesized SFX, all timed to story.ts frames.
# Reuses the repo's own synth kit (templates/audio/{dsp,instruments,sfx_gen}.py). Writes mix.wav (48 kHz stereo).
# Usage: python make.py
import os, sys
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../../templates/audio"))
from dsp import *            # noqa
import instruments as I, sfx_gen as S
DUR = 1699 / 30; N = ns(DUR); F = lambda f: f / 30; R = rng(7)
music, sfx = np.zeros((2, N)), np.zeros((2, N))
v, sr = read_wav(os.path.join(HERE, "../voice/voice.wav")); assert sr == SR
voice = np.zeros(N); voice[: min(N, v.shape[1])] = v[0][:N]; voice = hp(voice, 70); voice = peq(voice, 3200, 1.5, .8); voice = st(voice)
VL = integrated(voice)

# ---------------------------------------------------------------- music
def piano(m, vel=.7, dur=.9, p=0.0):  # slightly out-of-tune saloon upright
    a = I.pluck(I.m2f(m), vel, rng(m), dur, .55, .13); b = I.pluck(I.m2f(m + .07), vel, rng(m + 99), dur, .5, .12); n = min(len(a), len(b))
    return pan(a[:n] + .8 * b[:n], p)
def put(x, t, g=1.0): place(music, x, t, g)
def bars(t0, beat, chords, melody, vel=.7, tuba=True, up=0, drums=True, stop=None):
    """chords: one (bass, fifth, [triad]) per half bar (2 beats); melody: (beat, dur, midi) with ragtime syncopation"""
    for i, (b, triad) in enumerate(chords):
        t = t0 + i * 2 * beat
        if stop and t >= stop: break
        if tuba: put(st(I.brass(I.m2f(b + up), beat * .7, .55, rng(i))), t, .30)
        put(piano(b + 12 + up, .7, .5, -.2), t, .30)
        for n in triad: put(piano(n + up, .5, .35, -.15), t + beat, .20)
        if drums: put(pan(I.brush(.5, rng(i + 50)), .25), t + beat, .35)
    for b, d, m in melody:
        t = t0 + b * beat
        if stop and t >= stop: break
        for k, g in ((0, .46), (12, .20)): put(piano(m + k + up, vel, max(.35, d * beat * 1.6), .15), t, g)
C, G7, F_, A7, D7, Cm = (36, [60, 64, 67]), (31, [59, 62, 65]), (41, [60, 65, 69]), (33, [61, 64, 67]), (38, [60, 62, 66]), (36, [60, 63, 67])
THEME = [(0, .5, 76), (.5, .5, 72), (.75, .5, 74), (1.25, .5, 76), (1.75, .25, 79), (2, 1, 76), (3, .5, 72), (3.5, .5, 69), (4, .5, 71), (4.5, .25, 74), (4.75, .5, 77), (5.25, .5, 74), (5.75, .25, 71), (6, .75, 72), (6.75, .25, 67), (7, 1, 64)]
THEME2 = [(0, .5, 81), (.5, .25, 79), (.75, .5, 76), (1.25, .5, 73), (1.75, .25, 76), (2, .5, 78), (2.5, .25, 74), (2.75, .5, 72), (3.25, .75, 69), (4, .25, 71), (4.25, .25, 72), (4.5, .25, 73), (4.75, .5, 74), (5.25, .5, 77), (5.75, .25, 74), (6, .5, 76), (6.5, .5, 72), (7, 1, 72)]
bt = .467
bars(0, bt, [C, A7, G7, C] * 2, THEME + [(b + 8, d, m) for b, d, m in THEME2], stop=F(221))
# bored: the band runs out of steam
for i, (t, m) in enumerate([(F(230), 43), (F(249), 42), (F(270), 41), (F(289), 36)]): put(st(I.brass(I.m2f(m), .5 + .12 * i, .5, rng(i), scoop=-60, fall=0.0)), t, .32)
for k in range(5): put(pan(S.clink(rng(k), 1900 if k % 2 else 1500, .06), .4), F(232) + k * .5, .25)
# the trains: minor gallop that tightens into the crash
g0 = F(312); n = 0; t = g0
while t < F(422):
    b = .26 - .11 * (t - g0) / (F(422) - g0); m = [36, 48, 43, 48][n % 4] + (n // 16)
    put(st(I.pluck(I.m2f(m), .9, rng(n), .4, .4)), t, .42); put(pan(I.snare(.3 + .5 * (t - g0) / 3.7, rng(n), .2), .2), t, .16)
    if n % 4 == 0: [put(piano(q + (n // 16), .7, .5, .1), t, .24) for q in (60, 63, 67)]
    t += b; n += 1
put(I.pad([I.m2f(x) for x in (48, 55, 60, 63)], F(422) - g0, .5, rng(3), 2.4, .1), g0, .12)
bars(F(434), .40, [C, G7, C, D7, G7, C], [(b * 1.0, d, m) for b, d, m in THEME2 if b < 7] + [(8, .5, 79), (8.5, .5, 77), (9, .5, 74), (9.5, .5, 71), (10, .5, 72)], up=2, stop=F(540))
for k, m in enumerate((38, 39, 40, 41)): put(st(I.timpani(I.m2f(m), .4 + .13 * k, rng(k), .9)), F(546) + k * .2, .4)
# fired (sad trombone), hired back (ta-da)
for k, m in enumerate((55, 54, 53, 52)): put(st(I.brass(I.m2f(m), .26 if k < 3 else .8, .7, rng(k), "tuba", -40)), F(684) + k * .29 if k < 3 else F(684) + .87, .30)
for k, q in enumerate(([60, 64, 67], [60, 64, 67], [64, 67, 72])): [put(piano(x + 5, .8, .8), F(717) + [0, .16, .32][k], .3) for x in q]
bars(F(735), .467, [F_], [], up=0)
# goldfish + booth: the rag again, a step higher each time
bt = .45; t1 = F(757)
bars(t1, bt, [C, A7, G7, C] * 2, THEME + [(b + 8, d, m) for b, d, m in THEME2], up=0, stop=F(820))
for k in range(6): put(st(I.pluck(I.m2f([48, 49, 50, 51, 52, 53][k]), .7, rng(k), .4)), F(822) + k * .15, .4)  # tiptoe up to the gulp
bars(F(864), bt, [C, G7, C, C, A7, D7, G7, C, C, G7, C], [(b, d, m) for b, d, m in THEME2] + [(b + 8, d, m) for b, d, m in THEME2 if b < 2], up=2, stop=F(1006))
bars(F(1010), .41, [C, A7, G7, C] * 3, THEME2 + [(b + 8, d, m) for b, d, m in THEME], up=4, stop=F(1146))
# brain / experiment: sneaky vibes and pizzicato
seq = [57, 60, 64, 63, 57, 60, 62, 59]; t = F(1234); k = 0
while t < F(1500):
    if not (F(1452) < t < F(1482)):
        put(pan(I.pluck(I.m2f(seq[k % 8] - 12), .7, rng(k), .5, .3), -.2), t, .42)
        if k % 2: put(pan(I.vibes(I.m2f(seq[(k + 3) % 8] + 12), .5, rng(k), 1.2), .3), t, .22)
    t += .30; k += 1
# finale: music box version of the theme over a warm pad, then a full button ending on "did."
put(I.pad([I.m2f(x) for x in (48, 55, 60, 64)], 1.9, .5, rng(5), .6, .8), F(1534), .16); put(I.pad([I.m2f(x) for x in (43, 53, 59, 62)], 1.5, .5, rng(6), .5, .8), F(1590), .16)
for b, d, m in THEME:
    if b * .5 + F(1538) < F(1636): put(pan(I.musicbox(I.m2f(m + 12), .6, rng(m), 1.4), .1), F(1538) + b * .5, .30)
for k, q in enumerate(([59, 62, 65, 67], [60, 64, 67, 72])): [put(piano(x, .9, 1.4), F(1674) + k * .22, .34) for x in q]
put(st(I.brass(I.m2f(43), .16, .7, rng(1))), F(1674), .4); put(st(I.brass(I.m2f(36), .3, .8, rng(2))), F(1674) + .22, .45); put(st(I.cymbal(.5, rng(3), 1.0)), F(1674) + .22, .12)
ir = make_ir(.7, 5); music += .14 * convolve_st(music, ir)

# ---------------------------------------------------------------- SFX (level = LU relative to the voice, event maximum)
LOG = []
def ev(f, x, lu, name, p=0.0):
    x = np.asarray(x, float); x = pan(x, p) if x.ndim == 1 else x; LOG.append((f, name, lu)); place(sfx, norm_to(x, VL + lu), F(f))
def bed(a, b, x, lu, name, fi=.15, fo=.25): x = st(x)[:, : ns(F(b) - F(a))]; LOG.append((a, name, lu)); place(sfx, fades(norm_to(x, VL + lu, "integrated"), fi, fo), F(a))
sec = lambda a, b: F(b) - F(a)
def surf(d, r): n_ = ns(d); return widen(lp(colored(n_, r, 1.2), 2200) * (.6 + .4 * smooth_noise(n_, r, .35)), r)
def gull(r): t = tt(.32); return np.concatenate([np.sin(phase(1500 + 500 * np.sin(np.pi * (t / .32) ** .6) - 500 * t)) * np.sin(np.pi * t / .32) ** .7 * (1 + .5 * np.sin(TAU * 38 * t)) for _ in range(3)])
def crowd(d, r, n_=9): return np.sum([pan(S.babble(d, r, r.uniform(100, 230), r.uniform(.85, 1.2)), r.uniform(-.8, .8)) for _ in range(n_)], 0)
def cheer(d, r, n_=16):
    o = np.zeros((2, ns(d)))
    for _ in range(n_): place(o, pan(S.hurrah(r, r.uniform(110, 240), r.uniform(.85, 1.2)), r.uniform(-.8, .8)), r.uniform(0, d * .6))
    a = S.applause(d, r); return o + a[:, : o.shape[1]] * .6 * (np.abs(o).max() / (np.abs(a).max() + 1e-9))
def pop(f0=420, f1=900, d=.09): t = tt(d); return np.sin(phase(f0 + (f1 - f0) * t / d)) * np.exp(-t / .03) * np.minimum(1, t / .002)
def gulp(): t = tt(.34); return np.sin(phase(np.interp(t, [0, .1, .16, .34], [320, 130, 240, 90]))) * np.interp(t, [0, .01, .1, .13, .16, .34], [0, 1, .5, .15, .9, 0]) + .3 * pop(200, 500, .34) * 0
def whistle_(d): t = tt(d); e = np.interp(t, [0, .06, d - .2, d], [0, 1, .9, 0]); return e * (sum(np.sin(phase(f0 * (1 - .05 * np.exp(-t / .08)) * np.ones(len(t)))) for f0 in (466, 554, 698, 830)) * .25 + .25 * bp(R.standard_normal(len(t)), 700, 4000))
def chuffs(a, b, r0, r1):
    d = sec(a, b); o = np.zeros(ns(d)); t = 0.0
    while t < d - .1:
        u = t / d; c = lp(colored(ns(.16), R, .8), 1800) * np.exp(-tt(.16) / .045); i = ns(t); m = min(len(c), len(o) - i); o[i:i + m] += c[:m] * (.5 + .5 * u); t += r0 + (r1 - r0) * u
    return o
def boom(d=2.6, big=1.0): t = tt(d); return widen(1.4 * np.sin(phase(28 + 70 * np.exp(-t / .09))) * np.exp(-t / .5) + lp(colored(len(t), R, 1.0), 900) * np.exp(-t / .45) * 1.1 + hp(R.standard_normal(len(t)), 1500) * np.exp(-t / .05) * .5 + .25 * colored(len(t), R, 1.6) * np.exp(-t / 1.0), R)
def crash(d=1.8): t = tt(d); m = modal(d, [(f, 1 / (1 + i * .3), .5 / (1 + i * .25)) for i, f in enumerate((183, 271, 416, 607, 893, 1310, 1977, 2890))], R); return boom(d) * .7 + widen(m * .5 + S.rattle(d, R, 60, np.exp(-t * 2.5), True) * .8, R)
def ring_(d): t = tt(d); g = (np.sin(TAU * 21 * t) > 0) * 1.0; g = lp(g, 220, 1); return g * (np.sin(TAU * 1180 * t) + .8 * np.sin(TAU * 1475 * t) + .3 * np.sin(TAU * 2950 * t) + .2 * np.sin(TAU * 4130 * t)) * np.interp(t, [0, .01, d - .15, d], [0, 1, 1, 0])
def zap(d): t = tt(d); return np.tanh(3 * signal.sawtooth(TAU * 96 * t) * (1 + smooth_noise(len(t), R, 40))) * .5 * np.exp(-t / (d * .7)) + hp(R.standard_normal(len(t)), 2500) * (R.random(len(t)) > .7) * np.exp(-t / (d * .5)) * .7
def whoosh(d=.45): return S.whoosh(d, R)
def buzz(d): t = tt(d); return signal.sawtooth(phase(205 + 25 * smooth_noise(len(t), R, 3))) * (.5 + .5 * smooth_noise(len(t), R, 1.6))
def fire(f, d): pass

bed(0, 224, surf(sec(0, 224), R), -21, "surf"); bed(0, 60, crowd(2.0, R), -17, "crowd murmur"); ev(8, gull(R), -16, "gull", .5); ev(92, gull(R), -15, "gull", -.5)
ev(38, whoosh(.9), -13, "crane up"); [ev(97 + 9 * k, pop(500 + 90 * k, 900 + 110 * k), -11, "beard grows") for k in range(4)]; ev(124, pop(900, 400), -11, "gull lands"); ev(127, gull(R), -13, "gull")
ev(136, whoosh(), -14, "cut"); ev(182, S.swing_squeak(R), -13, "bucket pulley", .4); ev(194, S.swing_squeak(R, 1, False), -14, "bucket pulley", .4); ev(202, S.clink(R, 2400), -14, "mug")
bed(226, 312, S.crickets(sec(226, 312), R), -20, "crickets"); bed(271, 311, buzz(sec(271, 311)), -17, "fly"); ev(226, whoosh(1.3), -19, "tumbleweed")
bed(312, 424, chuffs(312, 424, .24, .10), -9, "engine chuffs", .1, .01); ev(330, whistle_(1.0), -9, "steam whistle", -.3); ev(388, whistle_(1.1), -7, "steam whistle", .3)
ev(IMP := 424, crash(), 0, "trains collide"); ev(436, cheer(2.0, R), -7, "crowd cheers"); bed(488, 545, cheer(1.95, R, 24), -13, "huge crowd")
bed(543, 572, st(S.chain_groan(sec(543, 572), R, .5, 1)), -7, "boilers strain", .05, .01); bed(543, 572, hp(R.standard_normal(ns(sec(543, 572))), 2500) * np.linspace(.2, 1, ns(sec(543, 572))), -15, "steam", .1, .01)
ev(572, boom(3.2), 3, "boilers explode")
for k in range(9): ev(596 + k * 5 + int(R.integers(3)), S.whoa(R) if k % 2 else S.oof(R, "oh"), -10, "crowd yells", R.uniform(-.7, .7))
[ev(f, S.clink(R, R.uniform(500, 1200), .4), -9, "debris lands", R.uniform(-.6, .6)) for f in (600, 608, 612, 621, 629, 636)]; ev(612, S.hammer_hit(R, 1.4), -7, "wheel lands")
bed(646, 709, S.breeze(sec(646, 709), R), -22, "wind"); ev(684, whoosh(.3), -8, "point!"); ev(686, S.push_thump(R), -6, "hat knocked off"); ev(717, pop(500, 1000), -11, "handshake"); bed(709, 756, st(S.bird_chirps(sec(709, 756), R)), -21, "birds")
bed(756, 1008, st(S.bird_chirps(sec(756, 1008), R)), -23, "birds"); bed(756, 822, crowd(sec(756, 822), R, 5), -19, "students"); ev(796, whoosh(.35), -13, "fish lifted")
[ev(f, S.bubbles(.3, R, 30), -14, "fish wriggles") for f in (824, 834, 843)]; ev(849, whoosh(.25), -11, "fish drops"); ev(853, gulp(), -4, "gulp"); ev(864, cheer(1.0, R, 8), -9, "friends cheer")
[ev(f, gulp(), -6 + k, "gulp") for k, f in enumerate((943, 948, 953))]; ev(958, whoosh(), -14, "pull back"); [ev(966 + 2 * k, S.clink(R, 1700 + 60 * k, .15), -17, "bowls") for k in range(12)]; ev(998, S.vox(np.linspace(95, 60, ns(.35)), S.vowel_track(ns(.35), [(0, "o"), (.35, "u")]) if False else np.tile([450., 800., 2400., 3300.], (ns(.35), 1)), np.interp(tt(.35), [0, .05, .3, .35], [0, 1, .7, 0]), R, jitter=.12), -8, "burp")
bed(1008, 1143, crowd(sec(1008, 1143), R, 7), -16, "students"); [ev(1046 + int(3.3 * k), pop(360 + 24 * k, 700 + 30 * k, .07), -12, "one more in", (-1) ** k * .3) for k in range(20)]
[ev(1014 + 10 * k, S.stroll_step(R), -14, "steps", .4) for k in range(9)]; ev(1112, S.push_thump(R), -4, "squeeze"); ev(1114, S.creak(.6, R), -10, "booth creaks"); ev(1130, S.oof(R), -9, "oof")
[ev(1167 + 26 * k, ring_(16 / 30), -5 - k, "phone rings") for k in range(3)]; [ev(1196 + 9 * k, S.oof(R, "ugh"), -10, "straining", .3) for k in range(3)]
[ev(1230 + 14 * k, S.stroll_step(R), -14, "brain taps foot") for k in range(5)]; bed(1230, 1474, lp(colored(ns(sec(1230, 1474)), R, 1.5), 400), -26, "room tone")
[ev(1342 + 9 * k, S.stroll_step(R), -12, "scientists leave", .2 + .15 * k) for k in range(3)]; ev(1368, S.hammer_hit(R, .7), -11, "door shuts", .6)
[ev(1370 + 15 * k, S.clink(R, 1800 if k % 2 else 1400, .05), -16, "clock") for k in range(9)]; ev(1408, whoosh(), -12, "button"); ev(1459, S.clink(R, 700, .1), -8, "click"); ev(1461, zap(.45), -4, "zap")
[ev(1476 + 9 * k, S.clink(R, 1800 if k % 2 else 1400, .05), -15, "clock") for k in range(4)]; ev(1510, S.clink(R, 700, .1), -7, "click"); ev(1512, zap(.65), -2, "double zap"); ev(1515, S.whoa(R), -8, "yelp", -.4); ev(1518, S.oof(R, "ow"), -8, "yelp")
bed(1532, 1699, surf(sec(1532, 1699), R), -20, "surf"); ev(1560, gull(R), -17, "gull", -.4); ev(1580, whoosh(1.0), -14, "crane up"); ev(1660, pop(1100, 1800, .12), -8, "wink"); ev(1662, I.triangle(.5, R, .9), -13, "wink sparkle")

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
