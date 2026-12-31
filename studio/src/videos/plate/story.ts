// Timeline of "Same Order". Frames come from story/plate/voice/words.json (30 fps).
import { V3, clamp01, smooth, easeOut, seg, glide } from "../bored/story";
export type { V3 };
export { clamp01, smooth, easeOut, seg, glide };
export const FPS = 30, TOTAL = 1562;
/** event frames */
export const FLASH_AT = 100, BAGEL = 374, MOCHA = 423, B700 = 458, SAME = 641, L1450 = 675, DOUBLE = 838, EXTRA = 1017, TWICE = 1097, C15 = 1205, C40 = 1297, SWELL = 1513;
export type Light = "day" | "golden";
export type SetName = "k80" | "know" | "d80" | "dnow" | "park";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; sunAz?: number; sunEl?: number; night?: boolean };
const inside = { light: "day" as Light, sunAz: 130, sunEl: 50 }, out = { light: "day" as Light, sunAz: 122, sunEl: 46 };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 100, set: "k80", ...inside }, { id: 2, a: 100, b: 148, set: "know", ...inside },
  { id: 3, a: 148, b: 350, set: "k80", ...inside }, { id: 4, a: 350, b: 484, set: "know", ...inside },
  { id: 5, a: 484, b: 636, set: "d80", ...inside }, { id: 6, a: 636, b: 718, set: "dnow", ...inside },
  { id: 7, a: 718, b: 816, set: "k80", night: true, ...inside }, { id: 8, a: 816, b: 874, set: "know", night: true, ...inside },
  { id: 9, a: 874, b: 950, set: "know", ...inside }, { id: 10, a: 950, b: 1088, set: "park", ...out },
  { id: 11, a: 1088, b: 1170, set: "know", ...inside }, { id: 12, a: 1170, b: 1278, set: "park", ...out },
  { id: 13, a: 1278, b: 1349, set: "park", ...out }, { id: 14, a: 1349, b: 1452, set: "know", ...inside },
  { id: 15, a: 1452, b: TOTAL, set: "k80", ...inside },
];
export const XFADE: Record<number, number> = { 3: 8, 5: 8, 7: 8, 10: 8, 11: 8, 12: 8, 14: 8 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) { const x = XFADE[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mixC = (a: Cam, b: Cam, k: number): Cam => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3, fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const dolly = (f0: number, pos: V3, look: V3, rate: number, rest: Partial<Cam> = {}) => (f: number): Shot => { const k = Math.exp(-rate * Math.max(0, f - f0)); return { pos: pos.map((v, i) => look[i] + (v - look[i]) * k) as V3, look, ...rest }; };
// the "then" and "now" shots of each meal share one framing, so the cut between them only changes the food and the decade
const TABLE = (f0: number) => dolly(f0, [0.35, 2.05, 4.15], [0, 1.16, -0.1], 0.0018, { fov: 41 });
const PLATE = (f0: number, x = 0, z = 0.12) => dolly(f0, [x + 0.14, 1.82, z + 2.75], [x, 1.06, z - 0.15], 0.0022, { fov: 42, roll: 0.025 });
const FACE = (f0: number, roll = -0.03) => dolly(f0, [-0.25, 1.62, 2.15], [0, 1.18, -0.4], 0.003, { fov: 40, roll });
const CROWD = (f0: number) => dolly(f0, [0.2, 8.6, 10.6], [0, 0.55, -1.0], 0.0016, { fov: 42 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: TABLE(0) }], 2: [{ f: 100, s: TABLE(60) }],
  3: [{ f: 144, s: dolly(144, [-0.9, 1.75, 4.0], [0, 1.15, -0.3], 0.002, { fov: 43 }) }, { f: 200, cut: true, s: PLATE(200) }, { f: 284, cut: true, s: FACE(284) }],
  4: [{ f: 350, s: PLATE(300) }, { f: 452, cut: true, s: FACE(452, 0.03) }],
  5: [{ f: 480, s: TABLE(480) }, { f: 516, cut: true, s: PLATE(516) }, { f: 590, cut: true, s: FACE(590) }],
  6: [{ f: 636, s: PLATE(590) }, { f: 672, cut: true, s: TABLE(640) }],
  7: [{ f: 714, s: FACE(714, 0.03) }, { f: 736, cut: true, s: PLATE(736) }],
  8: [{ f: 816, s: PLATE(760) }, { f: 851, cut: true, s: FACE(851) }],
  9: [{ f: 874, s: TABLE(874) }],
  10: [{ f: 946, s: dolly(946, [0.9, 1.95, 7.2], [0, 1.35, 0], 0.002, { fov: 42 }) }, { f: 1008, cut: true, s: dolly(1008, [-0.4, 1.8, 7.1], [0, 1.4, 0], 0.002, { fov: 44, roll: 0.02 }) }],
  11: [{ f: 1084, s: dolly(1084, [0.2, 2.35, 4.2], [0, 1.02, -0.1], 0.002, { fov: 42, roll: -0.02 }) }],
  12: [{ f: 1166, s: CROWD(1166) }], 13: [{ f: 1278, s: CROWD(1210) }],
  14: [{ f: 1345, s: dolly(1345, [0.3, 1.6, 2.5], [0, 1.2, -0.4], 0.002, { fov: 40, roll: 0.02 }) }, { f: 1401, cut: true, s: dolly(1401, [-0.45, 1.75, 3.7], [0, 1.15, -0.1], 0.0025, { fov: 42 }) }],
  15: [{ f: 1452, s: TABLE(1452) }],
};
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (f < k.f) break; cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24))); }
  return cur;
};
const KICKS: [number, number][] = [[112, 1.4], [B700, 1.4], [467, 1], [L1450, 1.8], [688, 1], [844, 0.7], [855, 1.4], [EXTRA + 10, 1.2], [TWICE + 3, 0.7], [1536, 2]];
const kickAt = (f: number) => { let a = 0; for (const [f0, g] of KICKS) { const n = Math.floor(f - f0); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; } return a; };
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f); if (!a) return c;
  const L = Math.hypot(...c.look.map((v, i) => v - c.pos[i])), m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] + m, c.look[1] + 0.8 * m, c.look[2]], roll: c.roll + a * 0.004 };
};

// ---------------- lens blur ----------------
const FOOD: V3 = [0, 0.9, 0.15], MAN: V3 = [0, 1.2, -0.45];
const DOF: { f: number; cInf: number; focus?: V3 }[] = [
  { f: 0, cInf: 4, focus: FOOD }, { f: 200, cInf: 12, focus: FOOD }, { f: 284, cInf: 8, focus: MAN }, { f: 350, cInf: 12, focus: FOOD }, { f: 452, cInf: 8, focus: MAN },
  { f: 484, cInf: 4, focus: FOOD }, { f: 516, cInf: 12, focus: FOOD }, { f: 590, cInf: 8, focus: MAN }, { f: 636, cInf: 12, focus: FOOD }, { f: 672, cInf: 4, focus: FOOD },
  { f: 718, cInf: 8, focus: MAN }, { f: 736, cInf: 12, focus: FOOD }, { f: 851, cInf: 8, focus: MAN }, { f: 874, cInf: 4, focus: FOOD }, { f: 950, cInf: 6, focus: [0, 1.4, 0] },
  { f: 1088, cInf: 4, focus: FOOD }, { f: 1170, cInf: 0 }, { f: 1349, cInf: 8, focus: MAN }, { f: 1401, cInf: 4, focus: FOOD }, { f: 1452, cInf: 4, focus: FOOD },
];
export const dofAt = (f: number) => { let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++; return { cInf: DOF[i].cInf, focus: DOF[i].focus }; };
