// Timeline of "Before the Internet": shots timed to story/voice/words.json (30 fps), cameras, lens blur, impact kicks.
export const FPS = 30;
export const TOTAL = 1699;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
/** 0..1 progress between two frames */
export const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

// ---------------- story events (frames) ----------------
export const IMPACT = 424, BOOM = 572, SWALLOW = 849, ATE3 = 943, RING = 1167, PRESS = 1512, WINK = 1650;
export const SEAT = 13; // flagpole seat height (m)

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type SetName = "pier" | "street" | "texas" | "campus" | "room";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 136, light: "day", set: "pier" },
  { id: 2, a: 136, b: 224, light: "day", set: "pier" },
  { id: 3, a: 224, b: 312, light: "day", set: "street", sunAz: 128, sunEl: 42 },
  { id: 4, a: 312, b: 492, light: "day", set: "texas", sunAz: 110 },
  { id: 5, a: 492, b: 543, light: "day", set: "texas", sunAz: 120 },
  { id: 6, a: 543, b: 646, light: "day", set: "texas", sunAz: 110 },
  { id: 7, a: 646, b: 709, light: "golden", set: "texas", sunAz: -100, sunEl: 26 },
  { id: 8, a: 709, b: 756, light: "day", set: "texas", sunAz: 115 },
  { id: 9, a: 756, b: 892, light: "day", set: "campus", sunAz: 122, sunEl: 44 },
  { id: 10, a: 892, b: 958, light: "day", set: "campus", sunAz: 122, sunEl: 44 },
  { id: 11, a: 958, b: 1008, light: "day", set: "campus", sunAz: 122, sunEl: 44 },
  { id: 12, a: 1008, b: 1143, light: "day", set: "street", sunAz: 128, sunEl: 40 },
  { id: 13, a: 1143, b: 1228, light: "day", set: "street", sunAz: 128, sunEl: 40 },
  { id: 14, a: 1228, b: 1297, light: "day", set: "room", sunAz: 130, sunEl: 50 },
  { id: 15, a: 1297, b: 1474, light: "day", set: "room", sunAz: 130, sunEl: 50 },
  { id: 16, a: 1474, b: 1532, light: "day", set: "room", sunAz: 130, sunEl: 50 },
  { id: 17, a: 1532, b: TOTAL, light: "golden", set: "pier", sunAz: -24, sunEl: 9 },
];
export const XFADE: Record<number, number> = { 4: 8, 7: 8, 8: 8, 9: 8, 12: 8, 14: 8, 17: 8 };
export const FLASH_AT = 224;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
/** cut = hard cut on f; otherwise a smootherstep glide of dur frames starting at f */
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
/** push-in: the lens slides toward the look point ~rate per frame from f0 */
const dolly = (f0: number, pos: V3, look: V3, rate: number, rest: Partial<Cam> = {}) => (f: number): Shot => {
  const k = Math.exp(-rate * Math.max(0, f - f0));
  return { pos: pos.map((v, i) => look[i] + (v - look[i]) * k) as V3, look, ...rest };
};
/** nose of train A (heads to +x) while it charges; B mirrors it */
export const trainX = (f: number) => (f < 384 ? -46 + (f - 312) * 0.3 : -0.55 * Math.max(0, IMPACT - f));
const K = SEAT;
const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: dolly(0, [1.3, 1.0, 4.2], [0.25, 1.75, -1.6], 0.003, { fov: 48, roll: 0.03 }) },
    { f: 38, dur: 42, s: dolly(60, [1.5, K + 0.3, 5.6], [0, K + 0.55, 0], 0.002, { fov: 40, roll: -0.03 }) },
    { f: 97, cut: true, s: dolly(97, [-0.5, K + 0.75, 3.6], [0, K + 0.62, 0], 0.0035, { fov: 38, roll: 0.03 }) },
  ],
  2: [
    { f: 136, s: dolly(136, [2.6, K + 4.6, 5.0], [0, K - 2.4, -0.9], 0.002, { fov: 52, roll: 0.05 }) },
    { f: 179, cut: true, s: dolly(179, [0.6, K + 0.5, 4.5], [0.14, K + 0.42, 0], 0.003, { fov: 38 }) },
  ],
  3: [
    { f: 220, s: dolly(220, [0.6, 1.35, 5.2], [0, 1.15, -3], 0.002, { fov: 42 }) },
    { f: 271, cut: true, s: dolly(271, [0.25, 1.15, 0.6], [0, 1.02, -3], 0.0015, { fov: 38 }) },
    { f: 286, cut: true, s: dolly(286, [0.05, 1.12, -0.9], [0, 1.1, -3], 0.004, { fov: 32, roll: 0.03 }) },
  ],
  4: [
    { f: 308, s: (f) => ({ pos: [trainX(f) + 9.5, 1.0, 4.6], look: [trainX(f) - 1.5, 2.3, 0], fov: 46, roll: -0.04 }) },
    { f: 384, cut: true, s: (f) => ({ pos: [trainX(f) - 9, 6.6, 2.4], look: [trainX(f) + 9, 1.4, -0.4], fov: 52, roll: 0.03 }) },
    { f: 417, cut: true, s: dolly(417, [0.8, 2.0, 15.5], [0, 2.9, 0], 0.003, { fov: 50 }) },
    { f: 440, cut: true, s: dolly(440, [0.6, 1.9, -3.2], [0, 2.0, -12], 0.003, { fov: 42, roll: -0.03 }) },
  ],
  5: [{ f: 492, s: (f) => { const u = glide(seg(f, 484, 560)); return { pos: [2 + 3 * u, 5.5 + 10 * u, 6 + 14 * u], look: [0, 4.6 + 0.6 * u, -22], fov: 50, roll: 0.02 }; } }],
  6: [
    { f: 543, s: dolly(543, [3.6, 1.7, 9.4], [0, 2.7, 0], 0.005, { fov: 44, roll: 0.03 }) },
    { f: BOOM, cut: true, s: dolly(BOOM, [1.5, 2.2, 24], [0, 6.6, 0], 0.0025, { fov: 50 }) },
    { f: 598, cut: true, s: dolly(598, [-0.8, 1.6, -4.4], [0, 2.3, -12], 0.0025, { fov: 46, roll: -0.05 }) },
  ],
  7: [
    { f: 642, s: dolly(642, [9.4, 1.5, 13.6], [8.8, 1.35, 8], 0.002, { fov: 42 }) },
    { f: 684, cut: true, s: dolly(684, [8.7, 1.45, 12.8], [8.82, 1.32, 8], 0.004, { fov: 51, roll: -0.04 }) },
  ],
  8: [{ f: 705, s: dolly(705, [9.0, 1.5, 13.8], [8.85, 1.35, 8], 0.0035, { fov: 40, roll: 0.02 }) }],
  9: [
    { f: 752, s: dolly(752, [1.3, 1.7, 5.4], [0, 1.35, 0], 0.002, { fov: 42 }) },
    { f: 821, cut: true, s: dolly(821, [0.25, 1.75, 2.5], [0.02, 1.72, -0.6], 0.003, { fov: 36, roll: -0.03 }) },
    { f: 863, cut: true, s: dolly(863, [-0.6, 1.6, 3.6], [0, 1.4, -0.6], 0.003, { fov: 40, roll: 0.03 }) },
  ],
  10: [
    { f: 892, s: dolly(892, [-0.7, 1.6, 4.0], [0, 1.45, -0.6], 0.0025, { fov: 40 }) },
    { f: 932, cut: true, s: dolly(932, [0.2, 1.72, 2.6], [0, 1.66, -0.6], 0.004, { fov: 38, roll: 0.03 }) },
  ],
  11: [{ f: 958, s: (f) => { const u = glide(seg(f, 950, 1002)); return { pos: [0.5 + 0.5 * u, 1.5 + 1.0 * u, 2.4 + 2.6 * u], look: [0, 1.4 - 0.1 * u, -0.6], fov: 42, roll: 0 }; } }],
  12: [
    { f: 1004, s: dolly(1004, [15.8, 1.7, 5.6], [14.3, 1.35, -2], 0.002, { fov: 42 }) },
    { f: 1098, dur: 24, s: dolly(1098, [14.3, 1.45, 2.4], [14, 1.35, -2], 0.002, { fov: 40, roll: 0.03 }) },
  ],
  13: [
    { f: 1143, s: dolly(1143, [13.8, 1.7, 1.2], [14, 1.6, -2], 0.0025, { fov: 40 }) },
    { f: RING - 1, cut: true, s: dolly(RING - 1, [14.1, 2.0, 0.4], [14, 1.95, -2], 0.002, { fov: 38, roll: -0.04 }) },
    { f: 1194, cut: true, s: dolly(1194, [14.1, 1.9, 0.75], [14.08, 1.85, -2], 0.0025, { fov: 38, roll: 0.03 }) },
  ],
  14: [
    { f: 1224, s: dolly(1224, [0.9, 1.3, 4.0], [0, 0.95, 0], 0.002, { fov: 42 }) },
    { f: 1262, cut: true, s: dolly(1262, [0.1, 1.15, 2.4], [0, 0.98, 0], 0.003, { fov: 38, roll: -0.03 }) },
  ],
  15: [
    { f: 1293, s: dolly(1293, [1.7, 2.0, 5.6], [0.4, 1.2, -0.6], 0.0015, { fov: 46 }) },
    { f: 1364, cut: true, s: dolly(1364, [-1.0, 1.7, 3.9], [0, 1.1, -0.3], 0.002, { fov: 42 }) },
    { f: 1408, cut: true, s: dolly(1408, [0.35, 1.45, 1.55], [0, 0.88, 0.1], 0.0025, { fov: 38, roll: 0.03 }) },
    { f: 1446, cut: true, s: dolly(1446, [0.1, 1.45, 2.7], [0, 1.2, -0.5], 0.003, { fov: 40, roll: -0.03 }) },
  ],
  16: [
    { f: 1474, s: dolly(1474, [0, 2.3, 7.4], [0, 1.15, -0.4], 0.002, { fov: 46 }) },
    { f: 1509, cut: true, s: dolly(1509, [0.2, 1.7, 6.6], [0, 1.25, -0.4], 0.002, { fov: 48, roll: 0.02 }) },
  ],
  17: [
    { f: 1528, s: dolly(1528, [2.6, 1.0, 10], [0, 6.1, 0], 0.0015, { fov: 72, roll: -0.03 }) },
    { f: 1578, dur: 44, s: dolly(1590, [1.4, K + 0.2, 6.0], [0, K + 0.5, 0], 0.002, { fov: 42, roll: -0.03 }) },
    { f: 1645, cut: true, s: dolly(1645, [0.15, K + 0.85, 3.25], [0, K + 0.8, 0], 0.003, { fov: 34 }) },
  ],
};
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** frames of the camera cuts, for the sound mix and QA */
export const CUTS = [...SHOTS.slice(1).map((s) => s.a), ...Object.values(CAMS).flatMap((ks) => ks.filter((k) => k.cut).map((k) => k.f))].sort((a, b) => a - b);

const KICKS: [number, number][] = [[IMPACT, 2.6], [BOOM, 3], [612, 1], [686, 0.8], [SWALLOW + 3, 0.6], [1112, 1.2], [RING, 0.6], [RING + 12, 0.5], [1461, 1], [PRESS, 1.6]];
const kickAt = (f: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) { const n = Math.floor(f - f0); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens blur (px at 1080 wide for infinity; 0 = sharp) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 0 }, { f: 38, dur: 42, cInf: 7, focus: [0, K + 0.6, 0] }, { f: 97, cInf: 10, focus: [0, K + 0.6, 0] },
  { f: 136, cInf: 0 }, { f: 179, cInf: 9, focus: [0, K + 0.5, 0] },
  { f: 224, cInf: 0 }, { f: 271, cInf: 9, focus: [0, 1.1, -3] }, { f: 286, cInf: 14, focus: [0, 1.1, -3] },
  { f: 312, cInf: 0 }, { f: 440, cInf: 8, focus: [0, 1.8, -10.4] }, { f: 492, cInf: 0 }, { f: 598, cInf: 0 },
  { f: 646, cInf: 8, focus: [8.8, 1.4, 8] }, { f: 684, cInf: 11, focus: [9.3, 1.4, 8] }, { f: 709, cInf: 8, focus: [8.8, 1.4, 8] },
  { f: 756, cInf: 5, focus: [0, 1.5, -0.6] }, { f: 821, cInf: 13, focus: [0, 1.7, -0.6] }, { f: 863, cInf: 9, focus: [0, 1.5, -0.6] },
  { f: 892, cInf: 8, focus: [0, 1.5, -0.6] }, { f: 932, cInf: 12, focus: [0, 1.7, -0.6] }, { f: 958, cInf: 6, focus: [0, 1.4, -0.6] },
  { f: 1008, cInf: 5, focus: [14, 1.4, -1.5] }, { f: 1143, cInf: 8, focus: [14, 1.6, -1.5] },
  { f: 1228, cInf: 3, focus: [0, 1, 0] }, { f: 1297, cInf: 0 }, { f: 1408, cInf: 12, focus: [0, 0.9, 0.1] }, { f: 1446, cInf: 8, focus: [0, 1.4, -0.5] }, { f: 1474, cInf: 0 },
  { f: 1532, cInf: 0 }, { f: 1578, dur: 44, cInf: 6, focus: [0, K + 0.6, 0] }, { f: 1645, cInf: 11, focus: [0, K + 0.8, 0] },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)], k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
