// The five sets of "Before the Internet", each a group that world.ts shows only in its own shots. Ground at y = 0.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, house, prop } from "./build";
import { ctex, rep, planksHD, beam, cobbleHD, grassHD, stoneHD, brick } from "./paint";
import { twoTone } from "./shade";
import { SEAT, SetName } from "./story";

const T = (x: number, y: number, z: number, ry = 0, rz = 0, rx = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const metal = new Map<string, THREE.Material>();
const met = (c: string) => { let m = metal.get(c); if (!m) metal.set(c, (m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: "#9a9a9a", shininess: 50 }), 0.15))); return m; };
const ground = (x0: number, x1: number, z0: number, z1: number, tile: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const cyl = (r0: number, r1: number, h: number, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
const wood = () => lam("wood", () => ({ map: beam() })), grass = () => lam("grassHD", () => ({ map: grassHD() }));
const cobble = () => lam("cobbleHD", () => ({ map: cobbleHD() })), cope = () => lam("copeHD", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
const kit = {};
const lamp = (b: Batch, x: number, z: number) => {
  const m = met("#2f4a48");
  b.add(cyl(0.05, 0.09, 3.2, 10), m, T(x, 1.6, z)); b.add(cyl(0.16, 0.2, 0.3, 12), m, T(x, 0.15, z));
  b.add(new THREE.SphereGeometry(0.24, 16, 12), col("#fff3cf"), T(x, 3.42, z)); b.add(cyl(0.05, 0.2, 0.18, 12), m, T(x, 3.72, z));
};
const stripes = (a: string, c: string) => ctex("stripe" + a + c, 256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : c; g.fillRect(i * 32, 0, 32, 64); } });
/** striped beach kiosk with a pointed roof */
const kiosk = (b: Batch, x: number, z: number, a: string) => {
  const m = lam("kiosk" + a, () => ({ map: rep(stripes(a, "#f6efdf"), 2, 1) }));
  b.add(cyl(1.5, 1.5, 2.5, 24), m, T(x, 1.25, z)); b.add(new THREE.ConeGeometry(2.0, 1.5, 24), m, T(x, 3.25, z)); b.add(new THREE.SphereGeometry(0.16, 12, 10), col("#e8c45a"), T(x, 4.05, z));
  b.add(boxGeo(V(-0.8, 1.0, 1.35), V(0.8, 1.95, 1.56)), col("#3a3442"), T(x, 0, z)); b.add(boxGeo(V(-0.95, 0.85, 1.35), V(0.95, 1.0, 1.75)), wood(), T(x, 0, z));
};

const pier = (R: THREE.Group) => {
  const b = new Batch();
  b.add(ground(-40, 40, -11, 34, 4), lam("planksHD", () => ({ map: planksHD() })));
  b.add(boxGeo(V(-40, -0.7, -11.3), V(40, 0.05, -11), 3), wood());
  const white = col("#f3eee0");
  for (let x = -39; x < 40; x += 1.5) b.add(boxGeo(V(x - 0.06, 0, -10.9), V(x + 0.06, 1.1, -10.78)), white);
  for (const y of [0.55, 1.05]) b.add(boxGeo(V(-40, y, -10.92), V(40, y + 0.09, -10.76)), white);
  for (const x of [-9, 9, -18, 18]) lamp(b, x, -9.6);
  kiosk(b, -7.8, -8.2, "#d6493f"); kiosk(b, 7.6, -8.6, "#3f86b5"); kiosk(b, 14, -7, "#e2a93c"); kiosk(b, -15, -7, "#4f9a6a");
  // the pole: stepped plinth, tapered mast with joint rings, gold cap and the seat
  b.add(cyl(0.75, 0.85, 0.3, 28), cope(), T(0, 0.15, 0)); b.add(cyl(0.45, 0.55, 0.35, 28), cope(), T(0, 0.45, 0));
  const mast = met("#e9e6dc"); b.add(cyl(0.075, 0.15, SEAT - 0.1, 18), mast, T(0, SEAT / 2, 0));
  for (const y of [2.6, 6, 9.4]) b.add(cyl(0.17, 0.17, 0.12, 18), met("#c9a24e"), T(0, y, 0));
  b.add(cyl(0.34, 0.3, 0.09, 28), col("#b5653f"), T(0, SEAT - 0.02, 0)); b.add(cyl(0.12, 0.09, 0.3, 16), met("#c9a24e"), T(0, SEAT - 0.2, 0));
  for (const s of [-1, 1]) { const g = cyl(0.012, 0.012, 14.6, 6); g.rotateZ(s * 0.5); b.add(g, met("#6b7078"), T(s * 3.45, 6.3, -0.4)); } // guy wires
  // hotel front behind the lens (seen from above)
  for (let i = -3; i <= 3; i++) house(b, i * 9.3, 38, Math.PI, 9, 8, 9.8, (i + 10) % 8);
  b.build(R);
};

const street = (R: THREE.Group) => {
  const b = new Batch();
  b.add(ground(-60, 60, -4.2, 40, 4), cobble());
  b.add(boxGeo(V(-60, -0.1, -7.4), V(60, 0.12, -4.2 + 3.6), 2), cope()); // pavement
  b.add(ground(-300, 300, -300, -7, 4, -0.02), grass());
  let x = -34; const w = [7, 9, 7, 9, 9, 7, 9, 7, 9, 7], h = [7, 8.4, 9.8, 7, 8.4, 9.8, 7, 8.4, 7, 9.8];
  for (let i = 0; i < 10; i++) { house(b, x + w[i] / 2, -11.4, 0, w[i], 8, h[i], [0, 5, 2, 4, 6, 1, 3, 2, 0, 7][i], 0.12); x += w[i] + 0.3; b.add(boxGeo(V(x - 0.42, 0, -8), V(x + 0.12, 9.5, -7.36)), col("#d8c7a6")); } // quoins hide the slits between houses
  for (let i = 0; i < 7; i++) house(b, -40 + i * 13, -30, 0, 9, 8, 9.8, (i * 3) % 8);
  // the bench
  for (const y of [0, 1]) for (const k of [0, 1]) b.add(boxGeo(V(-1.75, y ? 0.72 + k * 0.17 : 0.45, y ? -3.36 : -3.28 + k * 0.23), V(1.75, y ? 0.85 + k * 0.17 : 0.52, y ? -3.3 : -3.08 + k * 0.23)), wood());
  for (const s of [-1.5, 0, 1.5]) { b.add(boxGeo(V(s - 0.05, 0.12, -3.3), V(s + 0.05, 0.46, -2.9)), met("#3d414c")); b.add(boxGeo(V(s - 0.05, 0.45, -3.42), V(s + 0.05, 1.05, -3.35)), met("#3d414c")); }
  lamp(b, 3.6, -4.6); lamp(b, 18.5, -4.4); lamp(b, -6, -4.6);
  for (const [n, px, pz, ph] of [["tree_oak", -4, -5.6, 5.2], ["tree_fat", 10.6, -5.4, 4.6], ["tree_default", 20.6, -5.5, 5.5]] as const) prop(b, kit, n, px, 0.1, pz, ph);
  // the phone booth at x = 14, z = -2: red frame, glazing bars, domed roof (the crammed students are a card inside)
  const red = met("#c62f2f"), X = 14, Z = -2, box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, m = red) => b.add(boxGeo(V(X + x0, y0, Z + z0), V(X + x1, y1, Z + z1), 0, true), m);
  box(-0.62, 0.62, 0.12, 0.24, -0.62, 0.62, met("#5a5560"));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * 0.56 - 0.06, sx * 0.56 + 0.06, 0.2, 2.5, sz * 0.56 - 0.06, sz * 0.56 + 0.06);
  box(-0.64, 0.64, 2.32, 2.66, -0.64, 0.64); box(-0.5, 0.5, 2.4, 2.58, 0.6, 0.67, col("#f6efdc"));
  b.add(new THREE.SphereGeometry(0.9, 24, 8, 0, Math.PI * 2, 0, 0.78).translate(0, -0.64, 0), red, T(X, 2.66, Z));
  box(-0.56, 0.56, 0.2, 0.36, 0.52, 0.58);
  for (const y of [0.92, 1.42, 1.92]) box(-0.52, 0.52, y - 0.016, y + 0.016, 0.54, 0.575);
  for (const s of [-1, 1]) { box(s * 0.3 - 0.013, s * 0.3 + 0.013, 0.3, 2.34, 0.54, 0.575); for (const y of [0.92, 1.42, 1.92]) box(s * 0.56 - 0.02, s * 0.56 + 0.02, y - 0.016, y + 0.016, -0.52, 0.52); }
  box(-0.56, 0.56, 0.2, 2.4, -0.58, -0.54, met("#a02626"));
  b.build(R);
};

const campus = (R: THREE.Group) => {
  const b = new Batch();
  b.add(ground(-300, 300, -300, 40, 4), grass());
  b.add(ground(-2.2, 2.2, -16, -2.6, 2, 0.012), cobble()); b.add(ground(-40, 40, -8.4, -6, 2, 0.014), cobble());
  // brick college hall: long wings, white-trimmed centre block with a cupola
  for (const s of [-1, 1]) { house(b, s * 10.2, -20, 0, 9, 8, 8.4, 7); house(b, s * 19.6, -20, 0, 9, 8, 8.4, 7); }
  house(b, 0, -19.4, 0, 9, 8, 9.8, 7);
  const w = col("#f4efe2");
  for (const x of [-1.9, -0.7, 0.7, 1.9]) b.add(cyl(0.17, 0.2, 4.4, 14), w, T(x, 2.2, -14.4));
  b.add(boxGeo(V(-2.5, 4.4, -15.4), V(2.5, 4.85, -14.1)), w); b.add(boxGeo(V(-2.6, 0, -15.4), V(2.6, 0.25, -14.0)), cope());
  b.add(boxGeo(V(-1.1, 12.5, -20.5), V(1.1, 15.4, -18.3)), w); b.add(new THREE.SphereGeometry(1.25, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), met("#5a9a8a"), T(0, 15.4, -19.4)); b.add(cyl(0.02, 0.07, 1.6, 8), met("#c9a24e"), T(0, 17.3, -19.4));
  for (const [n, x, z, h] of [["tree_oak", -6.5, -9.5, 7.5], ["tree_fat", 7, -10, 6.6], ["tree_default", -13, -7, 8], ["tree_oak", 13.5, -6.5, 8.4], ["tree-high-round", 4.4, -13.5, 6], ["tree-high-round", -4.4, -13.5, 6], ["tree_oak", 24, -14, 9], ["tree_oak", -24, -12, 9]] as const) prop(b, kit, n, x, 0, z, h);
  for (const x of [-3.2, 3.2, -5.2, 5.2]) prop(b, kit, "plant_bush", x, 0, -8.9, 0.9);
  // the table
  b.add(boxGeo(V(-1.15, 0.75, -0.42), V(1.15, 0.82, 0.62), 2, true), wood());
  for (const x of [-1.02, 1.02]) for (const z of [-0.32, 0.5]) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.75, z + 0.05)), wood());
  b.build(R);
};

const texas = (R: THREE.Group) => {
  const b = new Batch(), dry = lam("dryGrass", () => ({ map: grassHD(), color: new THREE.Color(2.0, 0.72, 1.9) }));
  b.add(ground(-300, 300, -9.4, 60, 6), dry);
  const S = 0.24, top = (z: number) => (-z - 9.4) * S; // the spectators' hillside
  b.add(quad(V(-300, 0, -9.4), V(300, 0, -9.4), V(300, top(-75), -75), V(-300, top(-75), -75), 100, 11), dry);
  b.add(quad(V(-300, top(-75), -75), V(300, top(-75), -75), V(300, top(-75) - 8, -300), V(-300, top(-75) - 8, -300), 100, 40), dry);
  b.add(ground(-150, 150, -1.7, 1.7, 2, 0.015), lam("ballast", () => ({ map: cobbleHD(), color: "#c8b298" })));
  for (let x = -90; x < 90; x += 0.75) b.add(boxGeo(V(x, 0.01, -1.3), V(x + 0.26, 0.1, 1.3)), wood());
  for (const z of [-0.78, 0.78]) { b.add(boxGeo(V(-150, 0.1, z - 0.05), V(150, 0.22, z + 0.05)), met("#6d727c")); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (13 + i * 9), z = 9 + (i % 2) * 5; if (Math.abs(x) > 20) prop(b, kit, "plant_bush", x, 0, z, 1); }
  // a roped-off line for the crowd
  for (let x = -40; x <= 40; x += 2) b.add(boxGeo(V(x + 0.96, 0, -9.75), V(x + 1.04, 0.62, -9.67)), wood());
  b.add(boxGeo(V(-40, 0.52, -9.73), V(40, 0.56, -9.69)), col("#d9c08a"));
  b.build(R);
};

const plaster = (c: string) => col(c);
const room = (R: THREE.Group) => {
  const b = new Batch(), w = new Batch();
  b.add(ground(-8, 8, -3, 14, 2.4), lam("tiles", () => ({ map: ctex("tiles", 512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#d8cfb8" : "#a9b8a8"; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = "rgba(60,50,60,.35)"; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } }) })));
  const wall = plaster("#e6dcc0"), dado = plaster("#6fa39a"), trim = col("#f4efe2");
  // back wall with a wide observation window (x -1.35..1.35, y 1.25..2.55)
  const part = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => w.add(boxGeo(V(x0, y0, -3.12), V(x1, y1, -3)), m);
  part(-8, 8, 0, 1.05, dado);
  { const s = new THREE.Shape([[-8, 1.05], [8, 1.05], [8, 7], [-8, 7]].map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(new THREE.Path([[-1.35, 1.25], [-1.35, 2.55], [1.35, 2.55], [1.35, 1.25]].map(([x, y]) => new THREE.Vector2(x, y)))); w.add(new THREE.ShapeGeometry(s), wall, T(0, 0, -3)); } // one sheet with a hole: no seams for the ink pass to catch
  w.add(boxGeo(V(-8, 1.02, -3.02), V(8, 1.12, -2.86)), trim); w.add(boxGeo(V(-8, 0, -3.02), V(8, 0.14, -2.86)), trim);
  for (const y of [1.2, 2.52]) w.add(boxGeo(V(-1.45, y, -3.03), V(1.45, y + 0.09, -2.84)), trim);
  for (const x of [-1.45, 1.36]) w.add(boxGeo(V(x, 1.2, -3.03), V(x + 0.09, 2.6, -2.84)), trim);
  w.add(boxGeo(V(-3, 0, -5), V(3, 4, -4.9)), col("#5b6b86")); w.add(boxGeo(V(-3, 0, -4.9), V(3, 0.5, -3.12)), col("#5b6b86"));
  for (const s of [-1, 1]) w.add(boxGeo(V(s < 0 ? -5.12 : 5, 0, -3), V(s < 0 ? -5 : 5.12, 7, 14)), wall);
  b.build(R); w.build(R, false);
};
/** desk with the big red button, and a chair behind it, at x */
const desk = (x: number) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxGeo(V(x - 0.5, 0.68, -0.32), V(x + 0.5, 0.75, 0.42), 2, true), wood());
  for (const sx of [-0.43, 0.43]) for (const z of [-0.25, 0.35]) b.add(boxGeo(V(x + sx - 0.035, 0, z - 0.035), V(x + sx + 0.035, 0.68, z + 0.035)), met("#4a4f5a"));
  b.add(boxGeo(V(x - 0.17, 0.75, -0.06), V(x + 0.17, 0.83, 0.26)), met("#d8d3c4")); b.add(cyl(0.125, 0.135, 0.03, 28), met("#3a3d47"), T(x, 0.845, 0.1));
  b.add(new THREE.SphereGeometry(0.105, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), met("#e0302a"), T(x, 0.85, 0.1));
  chair(b, x, -0.7); b.build(g); return g;
};
const chair = (b: Batch, x: number, z: number) => {
  b.add(boxGeo(V(x - 0.26, 0.44, z - 0.24), V(x + 0.26, 0.5, z + 0.2), 1, true), wood());
  for (const sx of [-0.23, 0.23]) { b.add(boxGeo(V(x + sx - 0.025, 0, z + 0.14), V(x + sx + 0.025, 0.44, z + 0.19)), wood()); b.add(boxGeo(V(x + sx - 0.025, 0, z - 0.24), V(x + sx + 0.025, 1.0, z - 0.19)), wood()); }
  for (const y of [0.7, 0.88]) b.add(boxGeo(V(x - 0.24, y, z - 0.23), V(x + 0.24, y + 0.1, z - 0.2)), wood());
};

// ---------------- trains ----------------
export type Train = { g: THREE.Group; wheels: THREE.Object3D[]; cars: THREE.Group[]; engine: THREE.Group };
/** toy-like 1890s 4-4-0: nose at x = 0, facing +x, with a tender and two box cars behind */
export const train = (main: string, trim: string): Train => {
  const g = new THREE.Group(), engine = new THREE.Group(), wheels: THREE.Object3D[] = [], b = new Batch(), M = met(main), Tm = met(trim), K = met("#33353f"), gold = met("#d2a544");
  const h = (r: number, len: number, x: number, y: number, m: THREE.Material, r2 = r) => { const c = cyl(r, r2, len, 28); c.rotateZ(-Math.PI / 2); b.add(c, m, T(x, y, 0)); };
  h(0.86, 4.4, -3.6, 2.15, M); h(0.92, 0.9, -1.2, 2.15, K); h(0.6, 0.1, -0.72, 2.15, Tm); h(0.2, 0.14, -0.66, 2.15, gold);
  for (const x of [-1.9, -3.4, -4.9]) h(0.89, 0.12, x, 2.15, gold);
  b.add(cyl(0.24, 0.3, 0.9, 18), K, T(-1.2, 3.35, 0)); b.add(cyl(0.6, 0.26, 0.55, 18), K, T(-1.2, 4.0, 0)); b.add(cyl(0.5, 0.6, 0.18, 18), Tm, T(-1.2, 4.36, 0));
  b.add(cyl(0.34, 0.4, 0.5, 18), gold, T(-2.7, 3.15, 0)); b.add(new THREE.SphereGeometry(0.35, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold, T(-2.7, 3.4, 0)); b.add(cyl(0.3, 0.36, 0.42, 18), Tm, T(-4.2, 3.1, 0));
  b.add(boxGeo(V(-1.05, 3.05, -0.27), V(-0.55, 3.6, 0.27), 0, true), Tm); h(0.2, 0.1, -0.52, 3.32, lam("lens", () => ({ color: "#fff2b8" }))); // headlamp
  b.add(boxGeo(V(-7.3, 1.2, -1.05), V(-5.7, 2.35, 1.05)), M); b.add(boxGeo(V(-7.5, 3.55, -1.25), V(-5.5, 3.72, 1.25), 0, true), Tm); // cab
  for (const x of [-7.25, -5.8]) for (const z of [-1, 0.9]) b.add(boxGeo(V(x, 2.3, z), V(x + 0.1, 3.6, z + 0.1)), M);
  b.add(boxGeo(V(-5.85, 2.3, -1.0), V(-5.75, 3.6, 1.0)), M); b.add(boxGeo(V(-7.4, 0.95, -0.9), V(-0.5, 1.22, 0.9), 0, true), Tm); // frame
  { const c = new THREE.CylinderGeometry(0.1, 1.15, 1.3, 4, 1); c.rotateY(Math.PI / 4); c.rotateZ(-Math.PI / 2); c.scale(1, 0.62, 1.1); b.add(c, Tm, T(-0.15, 0.62, 0)); } // cowcatcher
  b.build(engine);
  const wheel = (r: number, x: number, z: number, m: THREE.Material, parent: THREE.Object3D) => {
    const w = new THREE.Group(), wb = new Batch();
    wb.add(new THREE.TorusGeometry(r - 0.06, 0.075, 8, 28), m); wb.add(cyl(0.13, 0.13, 0.16, 12).rotateX(Math.PI / 2), gold);
    for (let i = 0; i < 4; i++) wb.add(new THREE.BoxGeometry(0.07, 2 * r - 0.12, 0.06), m, T(0, 0, 0, 0, (i * Math.PI) / 4));
    wb.build(w); w.position.set(x, r + 0.22, z); w.userData.r = r; wheels.push(w); parent.add(w);
  };
  for (const z of [-0.98, 0.98]) { wheel(0.82, -4.3, z, Tm, engine); wheel(0.82, -6.15, z, Tm, engine); wheel(0.42, -1.1, z, Tm, engine); wheel(0.42, -2.1, z, Tm, engine); }
  for (const z of [-1.1, 1.1]) { const r = new Batch(); r.add(boxGeo(V(-6.2, 0.98, z - 0.04), V(-4.2, 1.1, z + 0.04)), met("#b9bdc6")); r.build(engine); }
  g.add(engine);
  const cars: THREE.Group[] = [];
  [[2.9, 1.55, main], [5.6, 2.3, "#b5653f"], [5.6, 2.3, "#8a6a4a"]].forEach(([len, hh, c], i) => {
    const cg = new THREE.Group(), cb = new Batch(), L = len as number, H = hh as number;
    cb.add(boxGeo(V(-L, 0.95, -1.05), V(0, 0.95 + H, 1.05), i ? 2 : 0, true), i ? lam("car" + c, () => ({ map: rep(planksHD(), 1, 1), color: c as string })) : met(c as string));
    cb.add(boxGeo(V(-L - 0.1, 0.93 + H, -1.15), V(0.1, 1.05 + H, 1.15)), i ? col("#6b5a5a") : Tm); if (!i) cb.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.5, 0.85), K, T(-L / 2, 0.98 + H, 0));
    if (i) cb.add(boxGeo(V(-L / 2 - 0.7, 1.05, 1.05), V(-L / 2 + 0.7, 3.05, 1.12)), col("#7d4f33"));
    cb.build(cg); for (const z of [-0.95, 0.95]) for (const x of [-0.6, -L + 0.6]) wheel(0.4, x, z, K, cg);
    cg.userData.x0 = [-7.7, -10.9, -16.8][i]; cg.position.x = cg.userData.x0; cars.push(cg); g.add(cg);
  });
  return { g, wheels, cars, engine };
};
/** things that fly when the boilers go: [mesh, start, velocity, spin] */
export const debris = (R: THREE.Group) => {
  const out: { m: THREE.Object3D; v: number[]; s: number[]; o: number[]; land: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const g = new THREE.Group(), b = new Batch(), k = i % 5, c = ["#3f7a54", "#b8433a", "#33353f", "#d2a544"][i % 4];
    if (k === 0) { b.add(new THREE.TorusGeometry(0.5, 0.08, 8, 24), met(c)); for (let j = 0; j < 3; j++) b.add(new THREE.BoxGeometry(0.07, 0.95, 0.07), met(c), T(0, 0, 0, 0, (j * Math.PI) / 3)); }
    else if (k === 1) b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.9, 14, 1, true, 0, 2.4), twoSide(c));
    else if (k === 2) b.add(new THREE.BoxGeometry(0.2, 1.7, 0.12), wood()); else if (k === 3) b.add(cyl(0.1, 0.1, 1.3, 10), met("#d2a544")); else b.add(new THREE.BoxGeometry(0.8, 0.55, 0.08), met(c));
    b.build(g); g.visible = false; R.add(g);
    const a = i * 2.399, sp = 3 + (i % 4) * 1.6, toCrowd = i % 2 === 0;
    out.push({ m: g, o: [Math.cos(a), 2.4, 0.4 * Math.sin(a)], v: [Math.cos(a) * sp * (toCrowd ? 0.35 : 1), 8 + (i % 5) * 1.5, toCrowd ? -5.5 - (i % 3) * 1.2 : 3 * Math.sin(a) + 2], s: [i % 3 + 2, (i * 2) % 5, 4 - (i % 7)], land: 0.3 });
  }
  return out;
};
const two = new Map<string, THREE.Material>();
const twoSide = (c: string) => { let m = two.get(c); if (!m) two.set(c, (m = twoTone(new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })))); return m; };

export const buildSets = (root: THREE.Group) => {
  const G = {} as Record<SetName, THREE.Group>;
  for (const [n, fn] of [["pier", pier], ["street", street], ["texas", texas], ["campus", campus], ["room", room]] as const) { const g = new THREE.Group(); g.visible = false; fn(g); root.add(g); G[n] = g; }
  const desks = [-1.22, 0, 1.22].map((x) => { const d = desk(x); G.room.add(d); return d; });
  const brainChair = new THREE.Group(), bb = new Batch(); chair(bb, 0, -0.1); bb.build(brainChair); G.room.add(brainChair);
  void brick;
  return { G, desks, brainChair };
};
