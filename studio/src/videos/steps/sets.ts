// Sets of "Ten Thousand Steps". Ground at y = 0. pose(id, f) moves the few parts that act.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, house, prop } from "../bored/build";
import { grassHD, beam } from "../bored/paint";
import { T, cyl, flat, shiny } from "../plate/food";
import { SetName, SINK, RISE, GADGET, PILE, FLAP, BURST, UP, SHOTS, HX, HY, clamp01, seg, smooth } from "./story";

type B = Batch;
const ground = (b: B, x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, tile = 4) => b.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile), m);
const lawn = () => lam("grassHD", () => ({ map: grassHD() })), oak = () => lam("wood", () => ({ map: beam() }));
const ball = (r: number, sy = 1, n = 20) => new THREE.SphereGeometry(r, n, 14).scale(1, sy, 1);
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0, true);
const face = (r: number, h: number) => cyl(r, r, h, 48).rotateX(Math.PI / 2);
const grp = (parent: THREE.Object3D, fill: (b: B) => void) => { const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); parent.add(g); return g; };
const pop = (f: number, f0: number, d = 12) => { const u = clamp01((f - f0) / d); return u <= 0 ? 0.0001 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; };

const homes = (b: B, z: number, n = 4) => { for (let i = -n; i <= n; i++) house(b, i * 9.4, z, 0, 9, 8, [8.4, 7, 9.8][(i + 9) % 3], [0, 5, 2, 4, 6, 1, 3][(i + 14) % 7]); };
const street = (R: THREE.Group) => {
  grp(R, (b) => {
    ground(b, -300, 300, -300, 60, 0, lawn()); ground(b, -80, 80, -1.6, 1.5, 0.012, flat("#e6d6b8")); ground(b, -80, 80, 1.7, 9, 0.012, flat("#8d94a3"));
    b.add(box(-80, 0, 1.5, 80, 0.06, 1.7), flat("#f4ead6")); for (let i = -40; i < 40; i++) ground(b, i * 2 - 0.012, i * 2 + 0.012, -1.6, 1.5, 0.018, flat("#b8a684"));
    homes(b, -12, 5);
    for (const [n, x, z, h] of [["tree_oak", -18, -5.5, 5.6], ["tree_fat", -9.6, -5.4, 5], ["tree_oak", -4.4, -5.4, 5.4], ["tree-high-round", 4.4, -5.6, 5.4], ["tree_fat", 9.5, -5.5, 5]] as const) prop(b, {}, n, x, 0, z, h);
    // bench
    const w = shiny("#b5703a"), iron = shiny("#3f4a56"); for (let i = 0; i < 3; i++) b.add(box(-0.95, 0.42, -1.16 + i * 0.17, 0.95, 0.47, -1.02 + i * 0.17), w); for (let i = 0; i < 3; i++) b.add(box(-0.95, 0.62 + i * 0.17, -1.28, 0.95, 0.75 + i * 0.17, -1.23), w);
    for (const x of [-0.82, 0.82]) { b.add(box(x - 0.04, 0, -1.26, x + 0.04, 1.1, -1.19), iron); b.add(box(x - 0.04, 0, -0.74, x + 0.04, 0.42, -0.67), iron); }
    // street clock
    b.add(cyl(0.05, 0.08, 2.4), iron, T(1.32, 1.2, -1.1)); b.add(cyl(0.16, 0.2, 0.14), iron, T(1.32, 0.07, -1.1)); b.add(face(0.5, 0.16), iron, T(1.32, 2.72, -1.1)); b.add(face(0.43, 0.02), flat("#fffaf0"), T(1.32, 2.72, -1.01));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.add(new THREE.BoxGeometry(i % 3 ? 0.018 : 0.034, i % 3 ? 0.05 : 0.085, 0.01), flat("#3a3442"), new THREE.Matrix4().makeRotationZ(-a).setPosition(1.32 + 0.365 * Math.sin(a), 2.72 + 0.365 * Math.cos(a), -0.995)); }
  });
  const hand = (w: number, l: number, c: string, z: number) => { const g = grp(R, (b) => b.add(box(-w, -0.05, 0, w, l, 0.012), flat(c))); g.position.set(1.32, 2.72, z); return g; };
  const hr = hand(0.022, 0.2, "#3a3442", -0.985), mn = hand(0.016, 0.33, "#d8402f", -0.968);
  // two pairs of shoes for the last shot
  const shoe = (c: string, worn: boolean) => {
    const g = new THREE.Group(), up = grp(g, (b) => {
      const m = flat(c); b.add(ball(0.1, 0.62).scale(1.5, 1, 0.82), m, T(0.1, 0.075, 0)); b.add(ball(0.095, 1).scale(1.15, 1, 0.85), m, T(-0.09, 0.09, 0)); b.add(cyl(0.062, 0.078, 0.08), m, T(-0.1, 0.17, 0)); b.add(cyl(0.05, 0.05, 0.01), flat("#3a2c2c"), T(-0.1, 0.212, 0));
      for (let i = 0; i < 4; i++) b.add(box(-0.012, -0.006, -0.042, 0.012, 0.006, 0.042), flat("#fffaf0"), T(-0.005 + i * 0.034, 0.168 - i * 0.012, 0, 0, -0.35));
      if (worn) { b.add(ball(0.03, 0.7), flat("#4a2f2a"), T(0.215, 0.085, 0.03)); b.add(ball(0.021), flat("#c98f66"), T(0.232, 0.087, 0.033)); b.add(box(-0.05, 0.06, 0.082, 0.03, 0.115, 0.087), flat("#7a86a0")); b.add(box(0.06, 0.05, 0.08, 0.1, 0.09, 0.088), flat("#d9b25a")); }
    });
    const sole = grp(g, (b) => { b.add(ball(0.1, 0.2).scale(2.55, 1, 0.92), flat(worn ? "#c9b896" : "#ffffff"), T(0.235, 0, 0)); if (worn) for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.012, 0.03, 8), flat("#fffaf0"), T(0.3 + i * 0.03, 0.022, i % 2 ? 0.03 : -0.03)); }); sole.position.set(-0.215, 0.02, 0);
    R.add(g); return { g, up, sole };
  };
  const old = [shoe("#d8402f", true), shoe("#d8402f", true)], fresh = [shoe("#4f7fc2", false), shoe("#4f7fc2", false)];
  return (id: number, f: number) => {
    const m = id === 14 ? 20 * smooth(seg(f, UP + 14, 1357)) : 50 * smooth(seg(f, 130, 172)) + 50 * smooth(seg(f, 181, 214)); // minutes after twelve
    mn.rotation.z = -m * Math.PI / 30; hr.rotation.z = -m * Math.PI / 360;
    old.forEach((s, i) => { s.g.visible = id === 16; const b = Math.max(0, f - BURST - i * 5), open = f < FLAP ? 0.05 : 0.2 + 0.2 * Math.sin((f - FLAP) * 0.62 + i * 2.2);
      s.g.position.set(-14.52 + i * 0.1, 0.02, 0.62 + i * 0.46); s.g.scale.setScalar(1.9); s.g.rotation.y = 0.12 - i * 0.1;
      s.sole.rotation.z = b ? 0 : -0.02; s.up.rotation.z = b ? 0.5 * Math.exp(-b / 9) * Math.cos(b * 0.5) : open; s.up.position.set(0, b ? 0.03 + 0.26 * Math.sin(Math.PI * clamp01(b / 13)) : 0.012, 0); s.up.scale.set(1, b > 13 ? 0.5 + 0.12 * Math.exp(-(b - 13) / 5) * Math.cos(b) : 1, 1); if (b) { s.sole.position.x = -0.215 + 0.16 * smooth(b / 14); } else s.sole.position.x = -0.215; });
    fresh.forEach((s, i) => { s.g.visible = id === 16; s.g.position.set(-13.56 + i * 0.1, 0.02, 0.62 + i * 0.46); s.g.scale.setScalar(1.75); s.g.rotation.y = -0.1; });
  };
};
const road = (R: THREE.Group) => { grp(R, (b) => {
  ground(b, -300, 300, -300, 60, 0, lawn()); ground(b, -1.5, 1.5, -200, 40, 0.012, flat("#e6d6b8"), 3); for (const s of [-1, 1]) b.add(box(s * 1.55 - 0.06, 0, -200, s * 1.55 + 0.06, 0.05, 40), flat("#f4ead6"));
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { prop(b, {}, ["tree_oak", "tree_fat", "tree-high-round"][(i + (s > 0 ? 1 : 0)) % 3], s * (4.6 + (i * 7 % 5) * 0.7), 0, 6 - i * 4.6, 4.4 + (i * 3 % 4) * 0.6); }
  for (let i = -14; i < 8; i++) b.add(box(1.75, 0, i * 6, 1.9, 0.5, i * 6 + 0.15), flat("#ffffff"));
}); return () => {}; };
const map = (R: THREE.Group) => {
  grp(R, (b) => {
    ground(b, -400, 400, -400, 20, -0.1, flat("#7fc0e6"));
    const s = new THREE.Shape(); ([[-3.6, -1.7], [-1.2, -2.1], [0.6, -1.5], [2.0, -1.75], [2.75, -0.8], [2.5, 0.2], [3.0, 1.2], [1.7, 1.9], [0, 1.6], [-1.6, 2.1], [-3.7, 1.6]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    b.add(new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.05, bevelSegments: 2 }).rotateX(-Math.PI / 2), flat("#8fcf5a"), T(0, -0.18, 0)); // land
    b.add(cyl(0.42, 0.42, 0.02, 40).scale(0.75, 1, 1.9), flat("#7fc0e6"), T(-1.05, 0.04, -1.05)); // the lake beside Chicago
    const tower = (x: number, z: number, w: number, h: number, c: string) => { b.add(box(x - w, 0.02, z - w, x + w, h, z + w), flat(c)); for (let r = 0; r < Math.floor(h / 0.15) - 1; r++) for (const k of [-0.5, 0.5]) b.add(box(x + k * w - 0.026, 0.12 + r * 0.15, z + w, x + k * w + 0.026, 0.2 + r * 0.15, z + w + 0.006), flat("#fff2b8")); };
    ([[2.0, -0.55, 0.13, 1.15, "#c98f66"], [1.62, -0.75, 0.12, 0.85, "#e2c49a"], [2.36, -0.4, 0.12, 0.8, "#9fb0c0"], [1.8, -0.1, 0.11, 0.6, "#d9826a"]] as const).forEach(([x, z, w, h, c]) => tower(x, z, w, h, c));
    tower(2.02, -0.95, 0.15, 1.7, "#b9c3cc"); b.add(box(1.93, 1.7, -1.04, 2.11, 1.95, -0.86), flat("#b9c3cc")); b.add(new THREE.ConeGeometry(0.06, 0.5, 12), flat("#8d99a6"), T(2.02, 2.2, -0.95));
    b.add(cyl(0.12, 0.15, 0.2), flat("#d8c8a8"), T(2.62, 0.1, 0.55)); b.add(cyl(0.04, 0.1, 0.42), flat("#6fb8a0"), T(2.62, 0.4, 0.55)); b.add(ball(0.055), flat("#6fb8a0"), T(2.62, 0.65, 0.55)); b.add(cyl(0.018, 0.018, 0.3), flat("#6fb8a0"), T(2.71, 0.72, 0.55, 0, -0.25)); b.add(ball(0.045), flat("#ffcf3e"), T(2.75, 0.9, 0.55)); // the statue in the harbor
    ([[-2.5, -0.5, 0.13, 1.0, "#9fb0c0"], [-1.95, -0.45, 0.12, 0.75, "#d9b27a"], [-2.8, -0.15, 0.12, 0.65, "#c98f66"], [-2.2, -0.1, 0.11, 0.5, "#e2c49a"]] as const).forEach(([x, z, w, h, c]) => tower(x, z, w, h, c));
    tower(-2.22, -0.85, 0.17, 1.55, "#4a5162"); tower(-2.3, -0.9, 0.09, 1.85, "#4a5162"); for (const x of [-2.34, -2.24]) b.add(cyl(0.012, 0.016, 0.5, 8), flat("#fffaf0"), T(x, 2.08, -0.9)); // two antennas
  });
  const dots = Array.from({ length: 13 }, (_, i) => { const g = grp(R, (b) => b.add(cyl(0.075, 0.075, 0.02, 16), flat("#fffaf0"))); g.position.set(1.45 - i * 0.24, 0.05, 0.62); return g; });
  return (_: number, f: number) => dots.forEach((g, i) => g.scale.setScalar(pop(f, 330 + i * 4.6, 6)));
};
const podium = (R: THREE.Group) => {
  grp(R, (b) => { ground(b, -300, 300, -300, 40, 0, lawn()); homes(b, -24, 3); for (const [n, x, z, h] of [["tree_oak", -5, -9, 6.4], ["tree_fat", 5.2, -9.5, 6], ["tree-high-round", 1.4, -15, 6]] as const) prop(b, {}, n, x, 0, z, h); });
  const cols = ["#e2b23c", "#d8402f"].map((c, i) => { const g = grp(R, (b) => { b.add(cyl(0.6, 0.66, 3), flat("#f2ead8"), T(0, -1.5, 0)); b.add(cyl(0.7, 0.7, 0.12), shiny(c), T(0, -0.06, 0)); for (let k = 0; k < 9; k++) { const a = k * 0.7; b.add(cyl(0.035, 0.035, 3, 8), flat("#d8ccb2"), T(0.62 * Math.sin(a), -1.55, 0.62 * Math.cos(a))); } }); g.position.x = i ? 0.82 : -0.82; return g; });
  return (id: number, f: number) => cols.forEach((g, i) => { g.position.y = podY(i, id, f); });
};
/** podium heights: the neighbor's shoots up to double, then drops to only a little higher */
export const podY = (i: number, id: number, f: number) => {
  const up = i ? 1.9 : 0.95; if (id === 15) return i ? 1.07 + 0.05 * pop(f, 1414, 10) : 0.95;
  const r = 0.2 + (up - 0.2) * pop(f, RISE + (i ? 6 : 0), 14); if (!i || f < SINK) return r;
  const u = clamp01((f - SINK) / 9); return up + (1.1 - up) * u * u + (f > SINK + 9 ? 0.08 * Math.exp(-(f - SINK - 9) / 5) * Math.sin((f - SINK - 9) * 0.9) : 0);
};
const room = (b: B, wall: string, a: string, trim: string) => { ground(b, -8, 8, -3, 14, 0, flat(a)); b.add(box(-8, 0, -3.1, 8, 7, -3), flat(wall)); b.add(box(-8, 0, -3, 8, 0.14, -2.96), flat(trim)); };
const desk = (b: B, top: string, front: THREE.Material) => { b.add(box(-1.25, 0, -0.3, 1.25, 0.72, 0.45), front); b.add(box(-1.32, 0.72, -0.38, 1.32, 0.79, 0.53), flat(top)); };
const clinic = (R: THREE.Group) => { grp(R, (b) => {
  room(b, "#bfe0dc", "#e6ebea", "#ffffff"); b.add(box(0.75, 1.55, -3, 1.65, 2.5, -2.7), flat("#ffffff")); b.add(box(1.13, 1.72, -2.7, 1.27, 2.33, -2.67), flat("#d8402f")); b.add(box(0.89, 1.95, -2.7, 1.51, 2.1, -2.67), flat("#d8402f"));
  b.add(box(-1.75, 1.2, -3, -0.75, 2.6, -2.95), flat("#ffffff")); for (let r = 0; r < 5; r++) for (let k = 0; k < r + 1; k++) { const w = 0.17 - r * 0.022; b.add(new THREE.CircleGeometry(w / 2, 20), flat("#3a3442"), T(-1.25 + (k - r / 2) * (w + 0.05), 2.42 - r * 0.24, -2.94)); } // eye chart (dots, no letters)
  b.add(box(-2.4, 0, -2.6, -1.1, 0.62, -1.7), flat("#8fb8c9")); b.add(box(-2.45, 0.62, -2.65, -1.05, 0.78, -1.65), shiny("#4f8fa8"));
}); return () => {}; };
const gadget = (b: B, c: string) => { // the step counter: round case, ten marks, belt clip
  b.add(face(0.3, 0.13), shiny(c)); b.add(face(0.265, 0.02), flat("#fffaf0"), T(0, 0, 0.066)); b.add(new THREE.TorusGeometry(0.285, 0.024, 12, 48), shiny("#f0f2f4"), T(0, 0, 0.066));
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; b.add(new THREE.BoxGeometry(i ? 0.014 : 0.03, i ? 0.045 : 0.07, 0.008), flat(i ? "#3a3442" : "#d8402f"), new THREE.Matrix4().makeRotationZ(-a).setPosition(0.215 * Math.sin(a), 0.215 * Math.cos(a), 0.078)); }
  b.add(box(-0.07, 0.29, -0.03, 0.07, 0.38, 0.03), shiny("#f0f2f4")); b.add(box(-0.1, 0.36, -0.045, 0.1, 0.4, 0.045), shiny("#f0f2f4"));
};
const shop = (R: THREE.Group) => {
  grp(R, (b) => {
    room(b, "#e9c98c", "#b9804a", "#8a5a30"); desk(b, "#f4e2b8", oak());
    for (const y of [1.25, 2.1, 2.95]) { b.add(box(-2.3, y, -2.98, 2.3, y + 0.06, -2.55), oak()); for (let i = 0; i < 6; i++) { const x = -1.95 + i * 0.78, c = ["#c9652e", "#3f8f8a", "#d9a83e", "#7a86a0"][(i + Math.round(y * 3)) % 4]; if ((i + Math.round(y)) % 3 === 0) b.add(box(x - 0.2, y + 0.06, -2.9, x + 0.2, y + 0.42, -2.6), flat(c)); else { b.add(face(0.2, 0.12), shiny(c), T(x, y + 0.27, -2.72)); b.add(face(0.165, 0.02), flat("#fffaf0"), T(x, y + 0.27, -2.655)); b.add(box(x - 0.012, y + 0.27, -2.645, x + 0.012, y + 0.4, -2.64), flat("#3a3442")); } } }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(0.17, 18, 12).scale(1, 1.15, 1), shiny("#f08a5a"), T(s * 1.35, 3.6 - i * 0.02 + (i - 1) * 0.0, -1.9 + i * 0.3));
  });
  const g = grp(R, (b) => gadget(b, "#3f8f8a")), n = grp(g, (b) => { b.add(box(-0.011, -0.05, 0, 0.011, 0.19, 0.01), flat("#d8402f")); b.add(face(0.028, 0.02), flat("#3a3442")); }); n.position.z = 0.086;
  return (id: number, f: number) => { const k = pop(f, GADGET, 12); g.position.set(id === 9 ? 0.2 : 0.36, 0.79 + 0.3 * k + 0.012 * Math.sin(f * 0.3), 0.22); g.scale.setScalar(k * (id === 9 ? 1.15 : 1.05)); g.rotation.z = 0.05 * Math.sin(f * 0.35);
    n.rotation.z = -Math.PI * 2 * (id === 9 ? smooth(seg(f, 712, 746)) : 0) - 0.02 * Math.floor(f / 6 % 2); };
};
const lab = (R: THREE.Group) => {
  grp(R, (b) => { room(b, "#c9d3e8", "#d9d2c2", "#ffffff"); desk(b, "#e6c79a", flat("#a8703f")); for (const y of [1.3, 2.05, 2.8]) { b.add(box(-2.2, y, -2.98, 2.2, y + 0.06, -2.6), oak()); for (let i = 0; i < 26; i++) { const x = -2.1 + i * 0.162, h = 0.36 + (i * 7 % 5) * 0.035; if ((i + Math.round(y * 4)) % 9) b.add(box(x, y + 0.06, -2.94, x + 0.13, y + 0.06 + h, -2.66), flat(["#d9826a", "#4f8fa8", "#e2b23c", "#7a9a5a", "#8a6aa8"][(i * 3 + Math.round(y)) % 5])); } } });
  const n = 30, papers = Array.from({ length: n }, (_, i) => { const g = grp(R, (b) => { b.add(box(-0.2, 0, -0.14, 0.2, 0.05, 0.14), flat("#fffaf0")); b.add(box(-0.205, 0.05, -0.145, 0.205, 0.06, 0.145), flat(["#d9826a", "#4f8fa8", "#e2b23c", "#7a9a5a"][i % 4])); }); return g; });
  return (_: number, f: number) => papers.forEach((g, i) => { const c = i % 3, r = Math.floor(i / 3), u = clamp01((f - (PILE - 24 + i * 2)) / 7); g.visible = u > 0; g.position.set([-0.78, 0.02, 0.8][c] + 0.02 * Math.sin(i * 5), 0.79 + r * 0.062 + 1.5 * (1 - u * u), 0.14); g.rotation.y = 0.16 * Math.sin(i * 3.1); });
};
const hill = (R: THREE.Group) => {
  grp(R, (b) => {
    ground(b, -300, 300, -300, 40, 0, lawn()); for (const [n, x, z, h] of [["tree_oak", -7, -10, 6], ["tree_fat", 6.6, -12, 6], ["tree-high-round", -2.6, -16, 6.4], ["tree_oak", 11, -14, 7], ["tree_fat", -13, -14, 7]] as const) prop(b, {}, n, x, 0, z, h);
    const s = new THREE.Shape(), pts: [number, number][] = []; for (let i = 0; i <= 60; i++) { const k = 2 + (i / 60) * 9.2; pts.push([HX(k), HY(k)]); }
    s.moveTo(HX(2), 0); pts.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(HX(11.2), 0);
    b.add(new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }), flat("#c08a58"), T(0, 0, -1.3));
    for (let i = 0; i < 60; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; b.add(quad(V(x0, y0 + 0.02, 0.95), V(x1, y1 + 0.02, 0.95), V(x1, y1 + 0.02, -1.35), V(x0, y0 + 0.02, -1.35)), flat("#8fcf4a")); b.add(quad(V(x0, y0 + 0.03, 0.55), V(x1, y1 + 0.03, 0.55), V(x1, y1 + 0.03, -0.5), V(x0, y0 + 0.03, -0.5)), flat("#ecdcb8")); b.add(quad(V(x0, Math.max(0, y0 - 0.2), 0.915), V(x1, Math.max(0, y1 - 0.2), 0.915), V(x1, y1 + 0.02, 0.95), V(x0, y0 + 0.02, 0.95)), flat("#6fb53a")); }
    for (let k = 2; k <= 11; k++) { b.add(cyl(0.025, 0.025, 0.55, 10), flat("#fffaf0"), T(HX(k), HY(k) + 0.27, -0.85)); b.add(ball(0.06), flat(k % 5 === 2 || k === 10 ? "#d8402f" : "#fffaf0"), T(HX(k), HY(k) + 0.57, -0.85)); } // one post per thousand steps; 2, 7 and 10 are red
    for (let i = 0; i < 16; i++) { const x = HX(3.6 + i * 0.47), top = HY(3.6 + i * 0.47); if (top > 1) b.add(ball(0.05 + 0.03 * (i % 3), 0.7), flat("#9a6a42"), T(x, 0.3 + (top - 0.8) * ((i * 37 % 100) / 100), 0.9)); }
  }); return () => {};
};
export const buildSets = (root: THREE.Group) => {
  const all: Record<SetName, (g: THREE.Group) => (id: number, f: number) => void> = { street, road, map, podium, clinic, shop, lab, hill };
  const sets = {} as Record<SetName, THREE.Group>, act = {} as Record<SetName, (id: number, f: number) => void>;
  for (const n of Object.keys(all) as SetName[]) { const g = new THREE.Group(); g.visible = false; act[n] = all[n](g); root.add(g); sets[n] = g; }
  return { sets, pose: (id: number, f: number) => act[SHOTS[id - 1].set](id, f) };
};
