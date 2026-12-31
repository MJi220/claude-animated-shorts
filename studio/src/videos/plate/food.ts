// The food: procedural models at "1980 serving" size (metres, about 2x life so they read on a phone) and where every item is per frame.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../bored/build";
import { twoTone } from "../bored/shade";
import { BAGEL, MOCHA, L1450, SAME, DOUBLE, EXTRA, TWICE, SWELL, clamp01, seg, smooth } from "./story";

export type Food = "bagel" | "coffee" | "mocha" | "burger" | "fries" | "bottle" | "cup" | "pasta" | "meal" | "bag";
export type Item = { k: Food; x: number; y: number; z: number; s: number; sy?: number; ry?: number; rz?: number };
export const TOP = 0.76; // table top

const mats = new Map<string, THREE.Material>();
export const shiny = (c: string) => { let m = mats.get(c); if (!m) mats.set(c, (m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: "#9a9a9a", shininess: 45 }), 0.15))); return m; };
export const flat = (c: string) => lam("c" + c, () => ({ color: c }));
export const T = (x: number, y: number, z: number, ry = 0, rz = 0, rx = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
export const cyl = (r0: number, r1: number, h: number, n = 28) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r: number, sy = 1, n = 18) => new THREE.SphereGeometry(r, n, 12).scale(1, sy, 1);
const lathe = (pts: number[][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28);
const hh = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const plate = (b: Batch, r: number) => { b.add(lathe([[0, 0], [r * 0.6, 0], [r, r * 0.12], [r, r * 0.15], [r * 0.62, r * 0.05], [0, r * 0.05]]), shiny("#f6f3ea")); };

export const makeFood = (k: Food) => {
  const g = new THREE.Group(), b = new Batch();
  if (k === "bagel") {
    b.add(new THREE.TorusGeometry(0.075, 0.046, 16, 52).rotateX(Math.PI / 2).scale(1, 0.95, 1), flat("#c98238"), T(0, 0.045, 0));
    b.add(new THREE.TorusGeometry(0.075, 0.03, 12, 52).rotateX(Math.PI / 2), flat("#dfa254"), T(0, 0.066, 0));
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.075 + (hh(i, 1) - 0.5) * 0.05; b.add(ball(0.0055, 0.6, 6), flat("#f7ecca"), T(Math.cos(a) * r, 0.0945 - Math.abs(r - 0.075) * 0.38, Math.sin(a) * r)); }
  } else if (k === "coffee") {
    b.add(cyl(0.062, 0.055, 0.12), shiny("#e8e0cc"), T(0, 0.062, 0)); b.add(cyl(0.054, 0.054, 0.004), flat("#7a4a26"), T(0, 0.1225, 0));
    b.add(new THREE.TorusGeometry(0.034, 0.01, 10, 20), shiny("#e8e0cc"), T(0.073, 0.064, 0)); b.add(cyl(0.0635, 0.062, 0.022), flat("#b5553a"), T(0, 0.092, 0));
  } else if (k === "mocha") {
    b.add(cyl(0.078, 0.056, 0.26), shiny("#f7f4ec"), T(0, 0.13, 0)); b.add(cyl(0.0755, 0.066, 0.11), flat("#2f8a72"), T(0, 0.125, 0)); b.add(cyl(0.083, 0.083, 0.018), shiny("#ffffff"), T(0, 0.264, 0));
    [[0.074, 0.29], [0.056, 0.335], [0.036, 0.375], [0.017, 0.408]].forEach(([r, y]) => b.add(ball(r, 0.62), flat("#fff8ea"), T(0, y, 0)));
    for (let i = 0; i < 5; i++) b.add(new THREE.TorusGeometry(0.052 - i * 0.004, 0.006, 6, 14, 1.3), flat("#6b3a1e"), T(0, 0.315 + i * 0.014, 0, i * 1.4, 0, 1.45));
    b.add(cyl(0.008, 0.008, 0.3, 10), flat("#2f8a72"), T(0.045, 0.41, 0, 0, -0.2));
  } else if (k === "burger") {
    b.add(cyl(0.112, 0.1, 0.034), flat("#d99a4a"), T(0, 0.017, 0)); b.add(cyl(0.118, 0.118, 0.03), flat("#6b3a22"), T(0, 0.049, 0));
    b.add(new THREE.BoxGeometry(0.19, 0.008, 0.19), flat("#ffc02e"), T(0, 0.068, 0, 0.6)); 
    { const s = new THREE.CylinderGeometry(0.128, 0.128, 0.012, 40, 1), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + 0.007 * Math.sin(a * 9)); } b.add(s, flat("#6fb53a"), T(0, 0.081, 0)); }
    b.add(cyl(0.108, 0.108, 0.012), flat("#e0402f"), T(0, 0.093, 0)); b.add(new THREE.SphereGeometry(0.116, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1), flat("#d99a4a"), T(0, 0.099, 0));
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.02 + 0.075 * Math.sqrt(i / 16); b.add(ball(0.007, 0.7, 6), flat("#fff2cf"), T(Math.cos(a) * r, 0.1 + 0.72 * Math.sqrt(0.116 ** 2 - r * r), Math.sin(a) * r)); }
  } else if (k === "fries") {
    b.add(boxGeo(V(-0.07, 0, -0.03), V(0.07, 0.11, 0.03), 0, true), shiny("#d8322b")); b.add(new THREE.SphereGeometry(0.026, 18, 10).scale(1, 1, 0.15), flat("#ffd23e"), T(0, 0.055, 0.031));
    for (let i = 0; i < 19; i++) b.add(new THREE.BoxGeometry(0.0145, 0.12, 0.0145), flat(i % 3 ? "#ffd052" : "#f2b838"), T(-0.058 + (i % 7) * 0.0193, 0.115 + 0.035 * hh(i, 2), -0.017 + Math.floor(i / 7) * 0.017, 0, (3 - (i % 7)) * 0.045 + (hh(i, 3) - 0.5) * 0.14));
  } else if (k === "bottle") {
    b.add(lathe([[0, 0], [0.036, 0], [0.038, 0.02], [0.033, 0.07], [0.037, 0.11], [0.03, 0.145], [0.0145, 0.185], [0.0145, 0.21], [0, 0.21]]), shiny("#5a2a1c")); b.add(cyl(0.0175, 0.0175, 0.014), shiny("#e0402f"), T(0, 0.213, 0)); b.add(cyl(0.0365, 0.0355, 0.036), flat("#e0402f"), T(0, 0.092, 0)); b.add(cyl(0.0372, 0.0365, 0.009), flat("#fff6e6"), T(0, 0.092, 0));
  } else if (k === "cup") {
    b.add(cyl(0.068, 0.05, 0.22), shiny("#e0402f"), T(0, 0.11, 0)); b.add(cyl(0.0655, 0.0605, 0.05), flat("#fff6e6"), T(0, 0.135, 0)); b.add(cyl(0.072, 0.072, 0.015), shiny("#ffffff"), T(0, 0.226, 0)); b.add(cyl(0.007, 0.007, 0.16, 10), flat("#ffffff"), T(0.012, 0.3, 0, 0, -0.14)); b.add(cyl(0.0074, 0.0074, 0.03, 10), flat("#e0402f"), T(0.012, 0.31, 0, 0, -0.14));
  } else if (k === "pasta") {
    plate(b, 0.19); b.add(ball(0.12, 0.5), flat("#e8b84c"), T(0, 0.022, 0));
    for (let i = 0; i < 30; i++) { // strands: tilted rings lying on the mound
      const a = i * 2.4, r = 0.075 * Math.sqrt(i / 30), R = 0.045 + 0.03 * hh(i, 1);
      b.add(new THREE.TorusGeometry(R, 0.0075, 7, 22, 4.6 + hh(i, 4)).rotateX(Math.PI / 2), flat(i % 3 ? "#f6d06a" : "#eec055"), T(Math.cos(a) * r, 0.076 - r * 0.42 + 0.006 * hh(i, 5), Math.sin(a) * r, a, (hh(i, 2) - 0.5) * 0.35, (hh(i, 3) - 0.5) * 0.35));
    }
    b.add(ball(0.082, 0.36), flat("#cf3a22"), T(0, 0.085, 0)); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.add(ball(0.024, 0.5), flat("#cf3a22"), T(Math.cos(a) * 0.078, 0.076, Math.sin(a) * 0.078)); }
    [[-0.034, 0.118, 0.034], [0.04, 0.116, 0.024], [0.0, 0.122, -0.04]].forEach(([x, y, z]) => b.add(ball(0.036), flat("#7a4326"), T(x, y, z)));
    b.add(ball(0.013, 0.4), flat("#5fa83c"), T(0.004, 0.137, 0.018, 0.5));
  } else if (k === "meal") { // a home-cooked plate: chop, peas, mash
    plate(b, 0.13); b.add(ball(0.05, 0.38), flat("#9a5a30"), T(-0.03, 0.028, 0.022)); b.add(ball(0.036, 0.75), flat("#fff0c4"), T(0.042, 0.026, 0.026));
    for (let i = 0; i < 12; i++) b.add(ball(0.0115, 1, 8), flat("#63b03c"), T(-0.03 + (i % 5) * 0.017, 0.018 + (i > 9 ? 0.015 : 0), -0.03 - Math.floor(i / 5) * 0.017));
  } else {
    b.add(boxGeo(V(-0.085, 0, -0.055), V(0.085, 0.23, 0.055), 0, true), flat("#c9985c")); b.add(boxGeo(V(-0.0855, 0.215, -0.0555), V(0.0855, 0.245, 0.0555), 0, true), flat("#b5834a"));
    b.add(ball(0.045, 1).scale(1, 1, 0.1), flat("#e0402f"), T(0, 0.115, 0.056)); b.add(new THREE.TorusGeometry(0.032, 0.006, 8, 18, Math.PI), flat("#8a5f30"), T(0, 0.243, 0));
  }
  b.build(g); return g;
};

// ---------------- where the food is ----------------
/** 0 -> 1 with a springy overshoot */
const pop = (f: number, f0: number, d = 11) => { const u = clamp01((f - f0) / d); return u <= 0 ? 0 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };
/** a -> b in springy steps, like a balloon being pumped */
const grow = (f: number, f0: number, a: number, b: number, d = 14) => a + (b - a) * pop(f, f0, d);
const bob = (f: number, k: number, a = 0.012) => 1 + a * Math.sin(f * 0.21 + k * 1.9);
/** beam angle of the balance: level, then the extra burger lands and it settles with a swing */
export const scaleTilt = (f: number) => { const u = f - (EXTRA + 9); return u < 0 ? 0.01 * Math.sin(f * 0.12) : -0.2 * (1 - Math.exp(-u / 7) * Math.cos(u * 0.34)); };

const day = (f: number, big: number, at = [-99, -99, -99], small = 1): Item[] => {
  const s = (i: number) => pop(f, at[i]) * bob(f, i) * small, k = 1 + (big - 1);
  return [
    { k: "bagel", x: -0.5, y: TOP, z: 0.32, s: s(0) * 1.25 * (big > 1 ? 1.7 : 1), ry: 0.4 }, { k: big > 1 ? "mocha" : "coffee", x: -0.56, y: TOP, z: -0.12, s: s(0) * (big > 1 ? 1.35 : 1.35) },
    { k: "burger", x: -0.02, y: TOP, z: 0.34, s: s(1) * 1.2 * k }, { k: "fries", x: 0.17, y: TOP, z: 0.04, s: s(1) * 1.2 * k, ry: -0.3 }, { k: big > 1 ? "cup" : "bottle", x: -0.2, y: TOP, z: 0.02, s: s(1) * 1.25 * (big > 1 ? 1.5 : 1) },
    { k: "pasta", x: 0.5, y: TOP, z: 0.26, s: s(2) * 1.05 * k, ry: 0.5 },
  ];
};
export const foodAt = (id: number, f: number): Item[] => {
  switch (id) {
    case 1: { const l = day(f, 1); l.forEach((o, i) => { const u = seg(f, [48, 48, 72, 74, 76, 87][i], [60, 60, 84, 86, 88, 99][i]); o.y += 0.2 * Math.sin(Math.PI * u); o.s *= 1 + 0.18 * Math.sin(Math.PI * u); }); return l; } // on the table from frame 0; each meal hops when it is named
    case 2: return day(f, 1.42, [104, 109, 114]);
    case 3: { const sip = f >= 284; return [{ k: "bagel", x: -0.14, y: TOP, z: 0.2, s: 1.35 * pop(f, 214) * bob(f, 1), ry: 0.3 }, { k: "coffee", x: 0.24, y: TOP, z: 0.08, s: sip ? 0 : 1.5 * pop(f, 243) * bob(f, 2), ry: 0.5 }]; }
    case 4: { const m = f >= MOCHA; return [{ k: "bagel", x: -0.16, y: TOP, z: 0.18, s: grow(f, BAGEL, 1.35, 2.7, 16) * bob(f, 1), ry: 0.3 },
      { k: m ? "mocha" : "coffee", x: 0.29, y: TOP, z: 0.0, s: m ? 1.5 * (0.55 + 0.45 * pop(f, MOCHA, 14)) : 1.5 * bob(f, 2), sy: m ? 0.6 + 0.4 * pop(f, MOCHA + 2, 16) : 1 + 0.1 * seg(f, MOCHA - 6, MOCHA), ry: 0.5 }]; }
    case 5: return [{ k: "burger", x: -0.21, y: TOP, z: 0.18, s: 1.35 * pop(f, 521) * bob(f, 1) }, { k: "fries", x: 0.06, y: TOP, z: 0.06, s: 1.35 * pop(f, 546) * bob(f, 2), ry: -0.2 }, { k: "bottle", x: 0.27, y: TOP, z: 0.14, s: 1.35 * pop(f, 572) * bob(f, 3) }];
    case 6: { const c = f >= SAME + 16; return [{ k: "burger", x: -0.25, y: TOP, z: 0.16, s: grow(f, SAME, 1.35, 2.05) * bob(f, 1) }, { k: "fries", x: 0.06, y: TOP, z: 0.02, s: grow(f, SAME + 8, 1.35, 2.0) * bob(f, 2), ry: -0.2 },
      { k: c ? "cup" : "bottle", x: 0.33, y: TOP, z: 0.14, s: c ? 2.0 * (0.6 + 0.4 * pop(f, SAME + 16)) : 1.35, sy: f >= L1450 ? 1 + 0.12 * Math.exp(-(f - L1450) / 6) * Math.sin(f) : 1 }]; }
    case 7: return [{ k: "pasta", x: 0, y: TOP, z: 0.16, s: 1.35 * pop(f, 738) * bob(f, 1), ry: 0.4 }];
    case 8: return [{ k: "pasta", x: 0, y: TOP, z: 0.16, s: grow(f, DOUBLE, 1.35, 1.95, 16) * bob(f, 1), sy: grow(f, DOUBLE + 4, 1, 1.3, 14), ry: 0.4 }];
    case 9: return day(f, 1.42);
    case 10: { const out: Item[] = [], a = scaleTilt(f);
      for (const [side, n] of [[-1, 6], [1, 7]] as const) for (let i = 0; i < n; i++) {
        const px = side * 0.95 * Math.cos(a), py = 1.95 + side * 0.95 * Math.sin(a) - 0.98, row = i < 3 ? 0 : i < 5 ? 1 : i < 6 ? 2 : 3, x = [-0.27, 0, 0.27, -0.135, 0.135, 0, 0][i];
        const drop = i === 6 ? 1.5 * (1 - Math.min(1, seg(f, EXTRA, EXTRA + 9)) ** 2) : 0; if (i === 6 && f < EXTRA) continue;
        out.push({ k: "burger", x: px + x, y: py + row * 0.205 + drop, z: 0, s: 1.08 * (i === 6 ? 1 : pop(f, 958 + i * 4 + (side > 0 ? 2 : 0))) });
      } return out; }
    case 11: return Array.from({ length: 6 }, (_, i) => { const x = (i % 3 - 1) * 0.48, z = i < 3 ? -0.08 : 0.34, bag = i === 1 || (i === 5 && f >= TWICE + 3); // 1 of 6 meals (17 %) -> 2 of 6 (34 %)
      return { k: bag ? "bag" : "meal", x, y: TOP, z, s: bag ? 1.25 * (i === 5 ? pop(f, TWICE + 3) : 1) : 1.45 * (i === 5 ? 1 - smooth(seg(f, TWICE - 2, TWICE + 3)) : 1), ry: 0.3 * (i - 2) * 0.4 } as Item; });
    case 14: return f < 1401 ? [] : [{ k: "burger", x: 0.42, y: TOP, z: 0.12, s: 3.1 * bob(f, 1, 0.02) * (1 + 0.08 * Math.exp(-Math.max(0, f - 1427) / 5) * (f >= 1427 ? Math.sin((f - 1427) * 1.1) : 0)) }, { k: "cup", x: -0.55, y: TOP, z: -0.1, s: 2.7 }, { k: "fries", x: -0.42, y: TOP, z: 0.25, s: 2.2, ry: 0.3 }];
    case 15: { const l = day(f, 1), steps = [SWELL, SWELL + 7, SWELL + 14].reduce((a, s0) => a + 0.62 * pop(f, s0, 9), 0); // pumped up in three beats on "the plate didn't"
      l.forEach((o, i) => { o.s *= 1 + steps * [0.75, 0.3, 1.1, 0.35, 0.1, 0.75][i]; }); return l; }
  }
  return [];
};
