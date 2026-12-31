// Timeline of "Ten Thousand Steps". Frames come from story/steps/voice/words.json (30 fps).
import { V3, clamp01, smooth, easeOut, seg, glide } from "../bored/story";
export type { V3 };
export { clamp01, smooth, easeOut, seg, glide };
export const FPS = 30, TOTAL = 1519;
/** event frames */
export const FLASH_AT = 580, SIT = 156, RISE = 426, SINK = 471, GADGET = 617, PILE = 790, C47 = 985, C48 = 1109, UP = 1318, FLAP = 1446, BURST = 1466;
export type Light = "day" | "golden";
export type SetName = "street" | "road" | "map" | "podium" | "clinic" | "shop" | "lab" | "hill";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName; sunAz?: number; sunEl?: number };
const inside = { light: "day" as Light, sunAz: 130, sunEl: 50 }, out = { light: "day" as Light, sunAz: 122, sunEl: 46 };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 69, set: "street", ...out }, { id: 2, a: 69, b: 124, set: "street", ...out }, { id: 3, a: 124, b: 226, set: "street", ...out },
  { id: 4, a: 226, b: 324, set: "road", ...out }, { id: 5, a: 324, b: 400, set: "map", ...out }, { id: 6, a: 400, b: 505, set: "podium", ...out },
  { id: 7, a: 505, b: 580, set: "clinic", ...inside }, { id: 8, a: 580, b: 692, set: "shop", ...inside }, { id: 9, a: 692, b: 760, set: "shop", ...inside },
  { id: 10, a: 760, b: 854, set: "lab", ...inside }, { id: 11, a: 854, b: 1066, set: "hill", light: "day", sunAz: -118, sunEl: 48 }, { id: 12, a: 1066, b: 1147, set: "hill", light: "day", sunAz: -118, sunEl: 48 },
  { id: 13, a: 1147, b: 1246, set: "hill", light: "day", sunAz: -118, sunEl: 48 }, { id: 14, a: 1246, b: 1376, set: "street", ...out }, { id: 15, a: 1376, b: 1442, set: "podium", ...out },
  { id: 16, a: 1442, b: TOTAL, set: "street", ...out },
];
export const XFADE: Record<number, number> = { 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 10: 8, 11: 8, 14: 8, 15: 8 };
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) { const x = XFADE[s.id]; if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }]; }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** walking positions shared by cast and camera */
export const walk1 = (f: number) => -13 + (1.5 / FPS) * f, walk2 = (f: number) => -9 + (2.5 / FPS) * (f - 69);
export const aheadZ = (f: number) => -26 + (0.3 * (f - 222)); // the neighbor walks toward us, the other man stays behind
/** the study's curve as a hill: steps (thousands) -> metres. 2 -> 0, 7 -> 47 %, 10 -> 48 % lower risk */
export const HX = (s: number) => (s - 6) * 0.8;
export const HY = (s: number) => { const r = s <= 2 ? 0 : s <= 7 ? 47 * (1 - (1 - (s - 2) / 5) ** 1.7) : 47 + Math.min(1, (s - 7) / 3); return r * 0.082; };

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mixC = (a: Cam, b: Cam, k: number): Cam => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3, fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k });
const dolly = (f0: number, pos: V3, look: V3, rate: number, rest: Partial<Cam> = {}) => (f: number): Shot => { const k = Math.exp(-rate * Math.max(0, f - f0)); return { pos: pos.map((v, i) => look[i] + (v - look[i]) * k) as V3, look, ...rest }; };
const track = (x: (f: number) => number, off: V3, look: V3, rest: Partial<Cam> = {}) => (f: number): Shot => ({ pos: [x(f) + off[0], off[1], off[2]], look: [x(f) + look[0], look[1], look[2]], ...rest });
const POD = (f0: number) => dolly(f0, [0.3, 1.9, 8.8], [0, 1.95, 0], 0.0016, { fov: 42 });
const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: track(walk1, [0.5, 1.5, 4.9], [0.1, 1.12, 0], { fov: 41 }) }],
  2: [{ f: 69, s: track(walk2, [0.9, 1.3, 4.2], [0.1, 1.18, 0], { fov: 42, roll: -0.03 }) }],
  3: [{ f: 120, s: dolly(120, [0.75, 1.75, 7.1], [0.5, 1.5, -0.9], 0.0016, { fov: 41 }) }],
  4: [{ f: 222, s: (f) => ({ pos: [0.5, 1.85, aheadZ(f) + 4.4], look: [0, 1.3, aheadZ(f)], fov: 44 }) }],
  5: [{ f: 320, s: dolly(320, [0.2, 6.2, 13.2], [-0.1, 0.75, 0], 0.0022, { fov: 42 }) }],
  6: [{ f: 396, s: POD(396) }], 7: [{ f: 501, s: dolly(501, [0.3, 1.7, 4.2], [0, 1.2, -0.4], 0.0022, { fov: 42 }) }],
  8: [{ f: 580, s: dolly(580, [-0.3, 1.95, 4.3], [0, 1.18, -0.2], 0.0022, { fov: 42 }) }],
  9: [{ f: 692, s: dolly(692, [-0.1, 1.6, 3.2], [0, 1.17, 0.1], 0.003, { fov: 42, roll: 0.03 }) }],
  10: [{ f: 756, s: dolly(756, [0.35, 2.1, 4.6], [0, 1.25, -0.2], 0.0022, { fov: 42 }) }],
  11: [{ f: 850, s: dolly(850, [HX(2) + 0.3, 1.9, 6.4], [HX(2) + 0.05, 1.3, 0], 0.002, { fov: 42 }) }, { f: 926, cut: true, s: (f) => { const k = smooth(seg(f, 926, C47)), u = Math.max(0, f - 1000), z = 0.011 * (u - 12 * (1 - Math.exp(-u / 12))); return { pos: [HX(2 + 5 * k) + 0.7 - 0.1 * z, 2.2 + 3.1 * k, 7.6 - z], look: [HX(2 + 5 * k) + 0.1, 1.2 + 3.4 * k, 0], fov: 42 }; } }],
  12: [{ f: 1066, s: dolly(1066, [HX(7) + 0.7, 5.3, 7.0], [HX(7) + 0.1, 4.7, 0], 0.001, { fov: 42 }) }, { f: 1072, dur: 26, s: dolly(1072, [HX(10) - 0.5, 5.4, 6.2], [HX(10) - 0.15, 4.85, 0], 0.002, { fov: 42 }) }],
  13: [{ f: 1147, s: dolly(1147, [0.9, 5.6, 21], [0.5, 2.9, 0], 0.0012, { fov: 40 }) }],
  14: [{ f: 1242, s: dolly(1242, [0.75, 1.75, 7.1], [0.5, 1.5, -0.9], 0.0014, { fov: 41 }) }],
  15: [{ f: 1372, s: POD(1372) }],
  16: [{ f: 1442, s: dolly(1442, [-13.85, 1.35, 5.9], [-14, 0.95, 0], 0.0013, { fov: 42 }) }],
};
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (f < k.f) break; cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24))); }
  return cur;
};
const KICKS: [number, number][] = [[RISE + 14, 0.7], [SINK + 9, 1.6], [GADGET + 5, 1.1], [C47, 1], [C48 + 6, 0.6], [BURST, 1.6]];
const kickAt = (f: number) => { let a = 0; for (const [f0, g] of KICKS) { const n = Math.floor(f - f0); if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; } return a; };
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(f); if (!a) return c;
  const L = Math.hypot(...c.look.map((v, i) => v - c.pos[i])), m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] + m, c.look[1] + 0.8 * m, c.look[2]], roll: c.roll + a * 0.004 };
};

// ---------------- lens blur ----------------
const DOF: Record<number, [number, V3?]> = { 1: [5], 2: [5], 3: [4], 4: [2], 5: [0], 6: [5], 7: [6], 8: [5], 9: [12, [0, 1.1, 0.25]], 10: [5], 11: [4], 12: [4], 13: [0], 14: [4], 15: [5], 16: [8, [-14, 0.4, 0.75]] };
export const dofAt = (f: number) => { const [cInf, focus] = DOF[shotAt(f).id]; return { cInf, focus }; };
