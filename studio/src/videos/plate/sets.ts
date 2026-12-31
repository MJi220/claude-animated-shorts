// Sets of "Same Order": one kitchen and one diner, each built twice (1980 / now) with identical layout, plus a park. Ground at y = 0.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, house, prop } from "../bored/build";
import { ctex, rep, beam, grassHD } from "../bored/paint";
import { SetName } from "./story";
import { TOP, T, cyl, flat, shiny } from "./food";

const ground = (x0: number, x1: number, z0: number, z1: number, tile: number, y = 0) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const checker = (a: string, c: string, line: string) => lam(`chk${a}${c}`, () => ({ map: ctex(`chk${a}${c}`, 512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : c; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } }) }));
const oak = () => lam("wood", () => ({ map: beam() }));
/** 1970s-80s wallpaper: rings and petals in mustard and orange */
const paper = () => lam("paper80", () => ({ map: rep(ctex("paper80", 256, 256, (g) => {
  g.fillStyle = "#f0d9a4"; g.fillRect(0, 0, 256, 256);
  for (const [x, y] of [[64, 64], [192, 192], [64 + 256, 64], [192, -64], [-64, 192]]) for (const [r, c] of [[56, "#e0973c"], [42, "#f0d9a4"], [32, "#c9652e"], [16, "#f6c65a"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const [x, y] of [[192, 64], [64, 192]]) for (let k = 0; k < 4; k++) { g.fillStyle = "#a9a04a"; g.beginPath(); g.ellipse(x + 16 * Math.cos(k * 1.571), y + 16 * Math.sin(k * 1.571), 15, 7, k * 1.571, 0, 7); g.fill(); }
}), 1, 1) }));
const wallWithHole = (w: Batch, m: THREE.Material, x0: number, x1: number, y0: number, y1: number) => {
  const s = new THREE.Shape([[-8, 0], [8, 0], [8, 7], [-8, 7]].map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))));
  w.add(new THREE.ShapeGeometry(s), m, T(0, 0, -3));
};
const table = (b: Batch, m: THREE.Material, leg: THREE.Material, edge: THREE.Material) => {
  b.add(boxGeo(V(-1.08, TOP - 0.055, -0.36), V(1.08, TOP, 0.56), 2, true), m); b.add(boxGeo(V(-1.09, TOP - 0.045, -0.37), V(1.09, TOP - 0.012, 0.57), 0, true), edge);
  for (const x of [-0.96, 0.96]) for (const z of [-0.26, 0.46]) b.add(cyl(0.032, 0.024, TOP - 0.05, 12), leg, T(x, (TOP - 0.05) / 2, z));
};
const kitchen = (R: THREE.Group, old: boolean) => {
  const b = new Batch(), w = new Batch(), white = flat("#fbf7ee"), cab = old ? oak() : flat("#f2f1ec"), metal = shiny(old ? "#c9a24e" : "#8d99a6");
  b.add(ground(-8, 8, -3, 14, 2.4), old ? checker("#e8c98a", "#c98a4a", "#8a5a30") : checker("#dfe3e6", "#c5cdd3", "#9aa5ae"));
  wallWithHole(w, old ? paper() : flat("#a9cfd6"), -0.95, 0.95, 1.55, 2.75);
  for (const s of [-1, 1]) w.add(boxGeo(V(s < 0 ? -5.12 : 5, 0, -3), V(s < 0 ? -5 : 5.12, 7, 14)), old ? flat("#eccf94") : flat("#a9cfd6"));
  // window
  for (const y of [1.48, 2.72]) w.add(boxGeo(V(-1.05, y, -3.03), V(1.05, y + 0.1, -2.86)), white);
  for (const x of [-1.05, 0.95]) w.add(boxGeo(V(x, 1.48, -3.03), V(x + 0.1, 2.82, -2.86)), white);
  w.add(boxGeo(V(-0.025, 1.55, -3.0), V(0.025, 2.75, -2.94)), white); w.add(boxGeo(V(-0.95, 2.13, -3.0), V(0.95, 2.18, -2.94)), white);
  if (old) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.add(cyl(0.075, 0.095, 1.3, 10), flat(i % 2 ? "#d9702e" : "#e88a3c"), T(s * (0.62 + i * 0.125), 2.13, -2.82)); // orange curtains
  // counter, cupboards, stove, fridge
  b.add(boxGeo(V(-2.6, 0, -2.98), V(1.42, 0.92, -2.3), 1.5), cab); b.add(boxGeo(V(-2.65, 0.92, -3), V(1.45, 1.0, -2.24), 0, true), old ? flat("#d9b25a") : flat("#4a5560"));
  for (let i = 0; i < 6; i++) { const x = -2.5 + i * 0.65; b.add(boxGeo(V(x, 0.14, -2.3), V(x + 0.55, 0.84, -2.27), 0, true), old ? flat("#a8672f") : flat("#ffffff")); b.add(boxGeo(V(x + 0.24, 0.7, -2.27), V(x + 0.31, 0.75, -2.24), 0, true), metal); }
  for (const x0 of [-2.6, 1.2]) { b.add(boxGeo(V(x0, 1.85, -2.98), V(x0 + 1.35, 2.95, -2.55), 1.5, true), cab); for (const k of [0.06, 0.7]) b.add(boxGeo(V(x0 + k, 1.93, -2.55), V(x0 + k + 0.58, 2.87, -2.52), 0, true), old ? flat("#a8672f") : flat("#ffffff")); }
  const fr = shiny(old ? "#8f9a45" : "#b9c3cc"); b.add(boxGeo(V(1.5, 0, -2.98), V(2.5, 1.8, -2.2), 0, true), fr); b.add(boxGeo(V(1.53, 1.2, -2.2), V(2.47, 1.24, -2.18)), flat("#3a3442")); b.add(boxGeo(V(1.6, 0.75, -2.2), V(1.65, 1.12, -2.13), 0, true), metal); b.add(boxGeo(V(1.6, 1.32, -2.2), V(1.65, 1.6, -2.13), 0, true), metal);
  // counter things: 1980 = canisters and a kettle; now = coffee machine and a plant
  if (old) { [["#c9652e", 0.17], ["#e0973c", 0.14], ["#8f9a45", 0.11]].forEach(([c, r], i) => { b.add(cyl(r as number, r as number, (r as number) * 2), shiny(c as string), T(-1.9 + i * 0.36, 1 + (r as number), -2.65)); b.add(cyl((r as number) * 0.25, (r as number) * 0.25, 0.05, 12), oak(), T(-1.9 + i * 0.36, 1.02 + 2 * (r as number), -2.65)); }); b.add(new THREE.SphereGeometry(0.16, 18, 10).scale(1, 0.8, 1), shiny("#d9493a"), T(1.1, 1.13, -2.62)); }
  else { b.add(boxGeo(V(-1.95, 1, -2.85), V(-1.55, 1.5, -2.45), 0, true), shiny("#3a4450")); b.add(boxGeo(V(-1.88, 1.04, -2.45), V(-1.62, 1.3, -2.44), 0, true), flat("#8d99a6")); b.add(cyl(0.11, 0.09, 0.18), flat("#f2f1ec"), T(1.1, 1.09, -2.62)); for (let i = 0; i < 7; i++) b.add(new THREE.SphereGeometry(0.07, 10, 8).scale(0.6, 1.7, 0.6), flat("#4f9a5a"), T(1.1 + 0.09 * Math.cos(i), 1.28 + 0.03 * (i % 3), -2.62 + 0.07 * Math.sin(i), i, 0.4 * Math.cos(i))); }
  table(b, old ? flat("#f0dcae") : flat("#e6c79a"), metal, old ? shiny("#c9652e") : flat("#c9a06a"));
  b.build(R); w.build(R, false);
};
const diner = (R: THREE.Group, old: boolean) => {
  const b = new Batch(), w = new Batch(), chrome = shiny("#c3ccd4"), seat = shiny(old ? "#c9443a" : "#4a5a86"), trim = old ? flat("#f6e6c4") : flat("#f2f1ec");
  b.add(ground(-8, 8, -3, 14, 2.4), old ? checker("#f4ead2", "#3f8f8a", "#2f6a66") : checker("#e6e6e2", "#b9bfc6", "#8d949c"));
  wallWithHole(w, old ? flat("#f0c98a") : flat("#dfe5e4"), -2.3, 2.3, 1.5, 2.7);
  for (const s of [-1, 1]) w.add(boxGeo(V(s < 0 ? -5.12 : 5, 0, -3), V(s < 0 ? -5 : 5.12, 7, 14)), old ? flat("#f0c98a") : flat("#dfe5e4"));
  for (const y of [1.42, 2.67]) w.add(boxGeo(V(-2.4, y, -3.03), V(2.4, y + 0.1, -2.86)), chrome); for (const x of [-2.4, -0.8, 0.75, 2.3]) w.add(boxGeo(V(x, 1.42, -3.03), V(x + 0.08, 2.77, -2.86)), chrome);
  for (let i = 0; i < 3; i++) w.add(boxGeo(V(-5, 0.9 + i * 0.13, -3), V(5, 0.96 + i * 0.13, -2.96)), old ? flat("#c9443a") : flat("#4a5a86"));
  w.add(boxGeo(V(-5, 3.0, -3), V(5, 3.3, -2.9)), old ? flat("#3f8f8a") : flat("#e0703a"));
  b.add(ground(-30, 30, -30, -3.2, 6, -0.02), flat("#9aa5ae")); house(b, -6, -16, 0, 9, 8, 8.4, 2); house(b, 4, -16, 0, 9, 8, 9.8, 5); // across the street
  // booth: tall padded back behind the man, then the table
  b.add(boxGeo(V(-1.0, 0.16, -1.2), V(1.0, 0.5, -0.55), 0, true), seat); b.add(boxGeo(V(-1.05, 0.16, -1.42), V(1.05, 1.42, -1.2), 0, true), seat); b.add(boxGeo(V(-1.07, 1.4, -1.44), V(1.07, 1.48, -1.18), 0, true), trim);
  for (let i = 1; i < 6; i++) b.add(boxGeo(V(-1.05 + i * 0.35 - 0.012, 0.52, -1.2), V(-1.05 + i * 0.35 + 0.012, 1.38, -1.175)), flat(old ? "#8f2a2a" : "#33406a"));
  table(b, trim, chrome, chrome);
  b.build(R); w.build(R, false);
};
const park = (R: THREE.Group) => {
  const b = new Batch(), kit = {};
  b.add(ground(-300, 300, -300, 40, 4), lam("grassHD", () => ({ map: grassHD() })));
  for (let i = -3; i <= 3; i++) house(b, i * 9.4, -24, 0, 9, 8, [8.4, 7, 9.8][(i + 3) % 3], [0, 5, 2, 4, 6, 1, 3][i + 3]);
  for (const [n, x, z, h] of [["tree_oak", -7, -11, 7], ["tree_fat", 7.6, -12, 6.4], ["tree_default", -13, -9, 8], ["tree_oak", 14, -9, 8], ["tree-high-round", 2.4, -16, 6], ["tree-high-round", -3, -16.5, 6]] as const) prop(b, kit, n, x, 0, z, h);
  b.build(R);
};
export const buildSets = (root: THREE.Group) => {
  const sets = {} as Record<SetName, THREE.Group>;
  for (const [n, fn] of [["k80", (g: THREE.Group) => kitchen(g, true)], ["know", (g: THREE.Group) => kitchen(g, false)], ["d80", (g: THREE.Group) => diner(g, true)], ["dnow", (g: THREE.Group) => diner(g, false)], ["park", park]] as const) { const g = new THREE.Group(); g.visible = false; fn(g); root.add(g); sets[n] = g; }
  // evening sky behind the kitchen window
  const night = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: "#27345f", fog: false })); night.position.set(0, 2, -4.2); night.visible = false; root.add(night);
  // the balance: brass post, beam, two pans hanging on three chains each
  const scale = new THREE.Group(), beam_ = new THREE.Group(), brass = shiny("#d9a83e"), b = new Batch(), bb = new Batch();
  b.add(cyl(0.34, 0.42, 0.12), oak(), T(0, 0.06, 0)); b.add(cyl(0.045, 0.07, 1.9), brass, T(0, 1.0, 0)); b.add(new THREE.SphereGeometry(0.085, 18, 12), brass, T(0, 2.06, 0)); b.build(scale);
  bb.add(boxGeo(V(-0.98, -0.03, -0.03), V(0.98, 0.03, 0.03), 0, true), brass); for (const x of [-0.95, 0.95]) bb.add(new THREE.SphereGeometry(0.05, 14, 10), brass, T(x, 0, 0)); bb.build(beam_); beam_.position.y = 1.95; scale.add(beam_);
  const pans = [0, 1].map(() => { const g = new THREE.Group(), p = new Batch(); p.add(cyl(0.46, 0.38, 0.05), brass, T(0, -1.005, 0)); for (const [x, z] of [[-0.43, 0], [0.43, 0], [0, -0.43]]) { const L = Math.hypot(x, z, 0.98), c = cyl(0.009, 0.009, L, 6); c.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-x, 0.98, -z).normalize()))); p.add(c, brass, T(x / 2, -0.49, z / 2)); } p.build(g); scale.add(g); return g; });
  root.add(scale); scale.visible = false;
  return { sets, night, scale, beam: beam_, pans };
};
