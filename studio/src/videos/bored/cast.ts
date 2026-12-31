// Cast of "Before the Internet": the repo's canvas pool / lit cards / contact blobs (from templates/bridge/cast.ts) plus
// this story's acting: stage(id, f, cam) returns every character and effect card for shot `id` at frame f.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, FOLKS, student, SKINS, Outfit, Expr, FrontOpts, SideOpts, fxShadow, fxContact, fxStars, fxCreak, fxCram, fxBrain, fxBoom,
  fxSmoke, fxBowl, fxFish, fxZap, fxGull, fxTumble, fxBucket, fxPuff,
} from "./toon";
import { FPS, SEAT, IMPACT, BOOM, SWALLOW, ATE3, RING, PRESS, WINK, V3, Light, clamp01, smooth, easeOut, seg } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; yawOnly?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3; light: Light };

export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const q = (v: number, n = 120) => Math.round(v * n) / n;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light + life ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: Light = "day";
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

const LID = [0.5, 1, 1, 0.5];
/** eyelid 0 open .. 1 shut: 4-frame blinks every 0.5-2.3 s, seeded per character */
export const lidAt = (f: number, i: number) => {
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
export type Stage = { places: Place[]; fx: FxPlace[] };
/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};


// ---------------- helpers ----------------
export type Ctx = { f: number; t: number; cam: CamInfo; out: Stage };
type PO = { side?: boolean; mirror?: boolean; scale?: number; shadow?: number; roll?: number; raw?: boolean };
const outfitIds = new Map<Outfit, number>();
const oid = (o: Outfit) => { let i = outfitIds.get(o); if (i === undefined) outfitIds.set(o, (i = outfitIds.size)); return i; };
/** a character at (x, y, z); fo = front pose, or a side pose with po.side. seed also picks the blink rhythm */
export const actor = (c: Ctx, o: Outfit, seed: number, x: number, y: number, z: number, fo: Omit<FrontOpts, "mode"> & Omit<SideOpts, "mode"> & { mode?: FrontOpts["mode"] | SideOpts["mode"] }, po: PO = {}) => {
  const sc = po.scale ?? 1, d = c.cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / sc, [w, h, k] = tier(d);
  const op = { blink: lidAt(c.f, seed), ...fo, light: light2D(c.cam, !!po.mirror), seed: (seed % 7) + 1 };
  c.out.places.push({ key: `${po.side ? "S" : "F"}|${oid(o)}|${fkey(op)}`, x, y, z, scale: sc, mirror: po.mirror, roll: po.roll, size: [w, h, k],
    draw: (p) => (po.side ? bodySide(p, o, op as SideOpts) : bodyFront(p, o, op as FrontOpts)) });
  if (po.shadow !== 0) blob(c.out, x, y, z, sc, po.shadow ?? 1);
};
export const card = (c: Ctx, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: Partial<FxPlace> = {}) =>
  c.out.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
/** pool canvases drawn at k x design size, for cards seen close up */
export const hd = (k: number, draw: (p: Pen) => void) => (p: Pen) => { p.g.scale(k, k); draw(p); };

// ---------------- the cast ----------------
const KELLY: Outfit = { jacket: "#d04a35", pants: "#3b4a6b", boots: "#3a2c2c", hat: "hair", hair: "#6b3f22", buttons: "#f1e6c8" };
const BEARDS = [0, 0.15, 0.4, 0.7, 1].map((beard) => ({ ...KELLY, beard: beard || undefined }) as Outfit);
const CRUSH: Outfit = { jacket: "#4a5a86", pants: "#33384a", boots: "#2a2024", hat: "tophat", moustache: "#5a3b2a", skin: SKINS[0] };
const CRUSH_BARE: Outfit = { ...CRUSH, hat: "hair", hair: "#5a3b2a" };
const BOSS: Outfit = { jacket: "#6f2f3a", pants: "#2f2a36", boots: "#2a2024", hat: "tophat", moustache: "#d8d2c8", skin: SKINS[1], build: "stout", sash: "#d9b25a" };
const HARV: Outfit = { jacket: "#a8242f", pants: "#6b6250", boots: "#3a2c2c", hat: "hair", hair: "#c98a3c", buttons: "#f1e6c8" };
const PAL = [student(1, "#e8dfc8"), student(3, "#4f6f8f"), student(4, "#6a7a4a"), student(6, "#c08a4a")];
const FRANK: Outfit = { jacket: "#2f5fae", pants: "#6b6250", boots: "#3a2c2c", hat: "hair", hair: "#2b2222", skin: SKINS[1], buttons: "#f1e6c8" };
const IRV: Outfit = { jacket: "#a8242f", pants: "#6b6250", boots: "#3a2c2c", hat: "hair", hair: "#3a2c2c", skin: "#cfe0a4", glasses: true, buttons: "#f1e6c8" };
const SCI = [0, 1].map((i) => ({ jacket: "#f4f4f0", pants: "#4a4a5c", boots: "#2a2024", hat: "hair", hair: ["#8f8f96", "#5a3b2a"][i], glasses: true, skin: SKINS[i * 3], dress: "#f4f4f0", buttons: "#9aa0a8" }) as Outfit);
const VOL: Outfit[] = [
  { jacket: "#4f9a8f", pants: "#4a4a5c", boots: "#3a2c2c", hat: "hair", hair: "#5a3b2a", skin: SKINS[1] },
  { jacket: "#e2a23c", pants: "#4a4a5c", boots: "#3a2c2c", hat: "hair", hair: "#2b2222", skin: SKINS[0] },
  { jacket: "#5a78c2", pants: "#4a4a5c", boots: "#3a2c2c", hat: "hair", hair: "#2a201a", skin: SKINS[3] },
];
const STU = Array.from({ length: 10 }, (_, i) => student(i));

// ---------------- scenes ----------------
const PIERFOLK: Outfit[] = [...FOLKS, ...FOLKS.map((o, i) => ({ ...o, jacket: FOLKS[(i + 3) % 8].jacket, dress: o.dress && ["#c96f4a", "#8fb4c9", "#e2b23c"][i % 3], skin: SKINS[(i + 2) % 4] }) as Outfit)];
const pierCrowd = (c: Ctx, n: number) => {
  for (let i = 0; i < n; i++) {
    const row = i % 4, per = Math.ceil(n / 4), x = (((i >> 2) + 0.5) / per - 0.5) * (7.6 + row * 2.2) + (row % 2) * 0.45 + (hh(i, 1) - 0.5) * 0.35, z = -1.25 - row * 1.1 - hh(i, 2) * 0.4;
    const pt = i % 5 === 2, hop = i % 7 === 3 ? 0.06 * Math.abs(Math.sin(c.t * 5 + i)) : 0;
    actor(c, PIERFOLK[(i * 5 + 3 + (i >> 3)) % PIERFOLK.length], i, x, hop, z, { mode: "stand", lookY: 1, look: x > 0 ? -0.6 : 0.6, headTilt: x > 0 ? -5 : 5,
      expr: (["shock", "smile", "relief_open", "neutral", "grin"] as Expr[])[i % 5], hands: pt ? [null, [0.15, -0.95]] : i % 6 === 1 ? [[0.1, -0.3], [0.1, -0.3]] : undefined });
  }
};
const kelly = (c: Ctx, beard: number, fo: FrontOpts, gull = false) => {
  const sway = Math.sin(c.t * 1.7);
  actor(c, BEARDS[beard], 3, 0, SEAT - 0.4, 0.12, { mode: "chair", dangle: 0.5 * Math.sin(c.t * 2.6), tilt: 1.4 * sway, expr: "neutral", ...fo }, { shadow: 0 });
  if (gull) card(c, `gull${Math.floor(c.f / 14) % 2}`, 320, 300, (p) => fxGull(p, Math.floor(c.f / 14) % 2 ? 1 : -1), 0.012 * sway + 0.02, SEAT + 1.13, 0.16, 0.42, 0.39);
};
const flyingGull = (c: Ctx, k: number, x: number, y: number, z: number) =>
  card(c, `gullfly${Math.floor(c.f / 4 + k) % 2}`, 320, 220, (p) => { p.stroke([[20, Math.floor(c.f / 4 + k) % 2 ? 40 : 150], [110, 90], [160, 120], [210, 90], [300, Math.floor(c.f / 4 + k) % 2 ? 40 : 150]], 22); p.stroke([[24, Math.floor(c.f / 4 + k) % 2 ? 44 : 148], [110, 90], [160, 120], [210, 90], [296, Math.floor(c.f / 4 + k) % 2 ? 44 : 148]], 11, "#ffffff"); }, x, y, z, 1.2, 0.8);

const pier = (id: number, c: Ctx) => {
  const { f, t } = c;
  if (id === 1) {
    pierCrowd(c, 40);
    const b = f < 97 ? 0 : Math.min(4, 1 + Math.floor((f - 97) / 9)); // forty-nine days of beard
    kelly(c, b, { hands: [[0.12, 0.62], [0.12, 0.62]], expr: f < 97 ? "neutral" : "stern" }, f >= 124);
  } else if (id === 2) {
    pierCrowd(c, 40);
    const up = f >= 179, by = SEAT - 1.8 + 2.0 * easeOut(seg(f, 182, 206));
    kelly(c, 0, up ? { hands: [[0.1, 0.62], [0.38, f > 200 ? -0.02 : 0.35]], hold: [null, f > 200 ? "mug" : null], expr: f > 205 ? "smile_closed" : "neutral", look: f < 200 ? 0.8 : 0 } : { hands: [[0.12, 0.62], [0.12, 0.62]] });
    if (up) card(c, "bucket", 300, 300, fxBucket, 0.62 + 0.03 * Math.sin(t * 4), by, 0.1, 0.42, 0.42);
  } else {
    pierCrowd(c, 40);
    const w = f >= WINK;
    kelly(c, 2, { hands: [[0.12, 0.62], w && f > WINK + 16 ? [0.35, -0.55 + 0.05 * Math.sin(t * 9)] : [0.12, 0.62]], look: w ? 0 : -0.8, headTilt: w ? 4 : 0, facing: w ? 0 : -1, expr: f < WINK ? "neutral" : f >= WINK + 10 && f < WINK + 26 ? "wink" : "smile", blink: f >= WINK - 5 && f < WINK ? 1 : f < 1645 ? undefined : 0 }, true);
  }
  if (id !== 1 || f < 97) for (let k = 0; k < 3; k++) flyingGull(c, k * 3, -14 + ((f * 0.09 + k * 9) % 30), SEAT + 1.5 + k * 1.6, -16 - k * 4);
};

const street = (id: number, c: Ctx) => {
  const { f, t } = c;
  if (id === 3) {
    const zz = f >= 286;
    const seats: [Outfit, number, Expr, FrontOpts][] = [[FOLKS[0], 1, "neutral", {}], [FOLKS[4], 4, "stern", {}], [FOLKS[1], 6, "neutral", {}]];
    seats.forEach(([o, s, e], i) => actor(c, { ...o, dress: undefined, jacket: i === 2 ? "#d9a441" : o.jacket }, s, (i - 1) * 0.98, 0.09, -2.92,
      { mode: "chair", expr: e, hands: i === 1 ? [[0.1, 0.6], [0.1, 0.6]] : i ? [null, [-0.28, 0.02]] : [[-0.28, 0.02], null], headTilt: (i === 0 ? 7 : i === 2 ? -8 : 0) + 1.2 * Math.sin(t * 1.3 + i), tilt: i === 1 ? 0 : i ? 3 : -3,
        blink: zz && i === 1 ? (f > 300 ? 1 : 0.5) : lidAt(f, s) > 0 ? 1 : i === 1 ? 0 : 0.5 }, { shadow: 0.6 }));
    if (f < 271) card(c, "tumble", 300, 300, fxTumble, -3.4 + (f - 224) * 0.13, 0.4 + 0.35 * Math.abs(Math.sin((f - 224) * 0.2)), -0.6, 0.75, 0.75, { rot: -(f - 224) * 0.22 });
    if (f >= 271) { const a = t * 5; card(c, `fly${f % 2}`, 60, 60, (p) => { p.ell(20, 18, 14, f % 2 ? 6 : 10, "#dfe8f2", 3); p.ell(40, 18, 14, f % 2 ? 6 : 10, "#dfe8f2", 3); p.dot(30, 32, 10); }, 0.36 * Math.sin(a), 1.42 + 0.13 * Math.sin(a * 1.7), -2.55, 0.085, 0.085); }
    return;
  }
  const bx = 14, bz = -2, w = Math.floor(f / 3) / 20;
  const n = id === 13 ? 25 : f < 1046 ? 5 : Math.min(25, 5 + Math.floor((f - 1046) / 3.3)), rung = f >= RING && (f - RING) % 26 < 16;
  const cw = 1000, ch = 2200, shake = f >= 1100 && f < 1124 ? 0.02 * Math.sin(f * 2.2) : 0;
  const reach = f >= 1194 ? 0.55 + 0.45 * Math.sin(Math.min(1, seg(f, 1194, 1206)) * 1.57) * (0.75 + 0.25 * Math.abs(Math.sin(t * 5))) : 0;
  card(c, `cram${n}|${w % 1}|${rung ? f : 0}|${q(reach, 40)}`, cw, ch, (p) => fxCram(p, n, rung ? f / 30 : 0, reach, w % 1), bx + shake, 1.22, bz + 0.36, 1.02, 2.2, { yawOnly: true });
  if (rung) card(c, `ring${f % 6}`, 300, 300, (p) => fxCreak(p, (f % 6) / 6), bx + 0.42, 2.25, bz + 0.55, 0.42, 0.42, { rot: -0.7 }), card(c, `ring${f % 6}`, 300, 300, (p) => fxCreak(p, (f % 6) / 6), bx - 0.42, 2.25, bz + 0.55, 0.42, 0.42, { rot: 0.7 });
  if (id === 12) for (let i = 0; i < 6; i++) { // a queue of students jogs in from the right and disappears into the booth
    const x = bx + 0.75 + i * 0.85 - (f - 1012) * 0.046; if (x < bx + 0.66) continue;
    actor(c, STU[i], i, x, 0.12, bz + 0.45 - (i % 2) * 0.3, { mode: "march", phase: (f / 20 + i * 0.37) % 1, expr: i % 2 ? "grin" : "laugh", stride: 0.9 }, { side: true, mirror: true });
  }
  if (id === 12) for (let i = 0; i < 2; i++) actor(c, STU[7 + i], 7 + i, bx - 1.25 - i * 0.7, 0.12, bz + 0.3 - i * 0.25, { mode: "stand", expr: "laugh", facing: 1, look: 0.8, hands: i ? undefined : [null, [0.3, -0.15]] });
  if (id === 13 && f >= 1194) for (const s of [-1, 1]) actor(c, STU[s > 0 ? 7 : 8], 7, bx + s * 1.05, 0.12, bz + 0.3, { mode: "stand", expr: "nervous", facing: s > 0 ? -1 : 1, look: -s * 0.8 });
};

const texas = (id: number, c: Ctx) => {
  const { f, t } = c;
  const cheer = f >= IMPACT + 4, boom = f >= BOOM;
  if (id <= 6) for (let i = 0; i < 26; i++) { // front rows (the hillside behind is instanced in world.ts)
    const row = i % 2, x = (Math.floor(i / 2) - 6) * 0.95 + row * 0.45, z = -10.6 - row * 0.9, gy = (-z - 9.4) * 0.24;
    const o = CROWD96[(i * 5 + (i >> 3)) % 8], jump = cheer && !boom ? 0.16 * Math.abs(Math.sin(t * 7 + i * 1.3)) : 0;
    const panic = boom && f > 594, duck = panic && i % 3 === 0;
    actor(c, o, i, x + (panic ? 0.05 * Math.sin(f * 1.3 + i) : 0), gy + jump, z, {
      mode: "stand", lookY: panic ? 0.6 : 0, expr: panic ? (i % 4 === 1 ? "nervous" : "shock") : cheer ? (["laugh", "grin", "relief_open"] as Expr[])[i % 3] : i % 3 ? "smile" : "grin",
      hands: duck ? [[-0.15, -0.72], [-0.15, -0.72]] : panic ? [[0.25, -0.75 - 0.08 * Math.sin(f + i)], [0.25, -0.75 + 0.08 * Math.sin(f + i)]]
        : cheer ? [i % 3 ? [0.22, -0.85 + 0.1 * Math.sin(t * 9 + i)] : null, i % 4 ? [0.22, -0.85 - 0.1 * Math.sin(t * 9 + i)] : null] : undefined,
    }, { shadow: jump ? 0.5 : 1 });
  }
  if (f >= IMPACT && f < IMPACT + 26 && id === 4) { const u = q((f - IMPACT) / 26, 26); card(c, `boomA${u}`, 1000, 1000, (p) => fxBoom(p, 0.25 + u * 0.75), 0, 2.4, 1.6, 7, 7); }
  if (boom && f < BOOM + 26 && id === 6) { const u = q((f - BOOM) / 30, 30); for (const [x, y, s, d] of [[-2.4, 3.2, 12, 0], [2.8, 3.8, 13, 0.08], [0, 8, 11, 0.16]]) { const v = u - d; if (v > 0) card(c, `boom${q(v, 60)}`, 1000, 1000, (p) => fxBoom(p, v), x, y, 2.5 + d * 5, s, s); } }
  if (id === 6 && !boom) for (let k = 0; k < 6; k++) { const u = (f / 16 + k / 6) % 1, s = k % 2 ? 1 : -1; card(c, `steam${k % 3}`, 400, 400, (p) => fxSmoke(p, k % 3, "#f4f4f8"), s * (1.2 + u * 2.4), 3 + u * 2.6, 1.7, 0.6 + 1.3 * u, 0.6 + 1.3 * u); }
  if (id === 5 || id === 7 || id === 8 || (id === 4 && f > IMPACT + 12) || (id === 6 && f >= BOOM + 14)) for (let k = 0; k < 8; k++) {
    const u = (t * 0.32 + k / 8) % 1, s = (1.2 + u * 3.4) * (id >= 7 ? 0.8 : 1); card(c, `smk${k % 3}`, 400, 400, (p) => fxSmoke(p, k % 3, ["#8f8a94", "#a5a0aa", "#79747f"][k % 3]), (k % 3 - 1) * 0.9 + u * 2.6, 2.6 + u * 7, -0.6 - (k % 2), s * 0.75, s * 0.75);
  }
  if (id === 7) {
    const hit = f >= 684, k = easeOut(seg(f, 684, 690));
    actor(c, BOSS, 2, 7.95, 0, 8, { mode: "stand", facing: 1, expr: hit ? "stern" : "pained", tilt: 5 * k, look: 0.6, hands: [[0.25, 0.55], [0.35 + 0.62 * k, 0.1 - 0.16 * k]] });
    actor(c, hit ? CRUSH_BARE : CRUSH, 5, 9.55 + 0.12 * k, 0, 8, { mode: "stand", facing: -1, expr: hit ? "shock" : "nervous", tilt: 6 * k, look: -0.5, hands: hit ? undefined : [[-0.2, 0.42], [-0.2, 0.42]] });
    if (hit) { const u = Math.min(1.05, (f - 684) / 30); card(c, "flyhat", 260, 240, (p) => { p.ol = 7; p.poly([[70, 30], [190, 30], [184, 180], [76, 180]], "#2e2a36"); p.poly([[75, 140], [185, 140], [184, 172], [76, 172]], "#4a5a86", 4); p.ell(130, 186, 112, 20, "#1d1b22"); }, 9.7 + u * 0.75, 1.72 + 2.1 * u - 3.3 * u * u, 8.05, 0.46, 0.42, { rot: -u * 5 }); }
  }
  if (id === 8) {
    const sh = 0.07 * Math.sin((f - 709) * 0.75);
    actor(c, BOSS, 2, 8.3, 0, 8, { mode: "stand", facing: 1, expr: "smile_closed", look: 0.6, hands: [null, [0.42, 0.32 + sh]] });
    actor(c, CRUSH, 5, 9.4, 0, 8, { mode: "stand", facing: -1, expr: "grin", look: -0.5, hands: [[0.32, 0.34 + sh], null] });
  }
};
const CROWD96 = FOLKS.map((o) => ({ ...o, hat: o.hat === "fedora" ? "tophat" : o.hat === "cloche" ? "bonnet" : o.hat }) as Outfit);

const TABLE_Y = 0.82;
const bowl = (c: Ctx, x: number, z: number, fish: number | null, s = 0.36) =>
  card(c, `bowl${fish === null ? "x" : q(fish, 24)}`, 600, 600, hd(2, (p) => fxBowl(p, fish === null ? null : q(fish, 24))), x, TABLE_Y + s * 0.44, z, s, s);
const campus = (id: number, c: Ctx) => {
  const { f, t } = c;
  if (id === 9) {
    const cu = f >= 821 && f < 863, gone = f >= SWALLOW, won = f >= 863;
    PAL.forEach((o, i) => actor(c, o, 10 + i, [-1.05, 1.1, -1.75, 1.85][i], 0, [-1.15, -1.25, -1.7, -1.8][i], { mode: "stand", facing: i % 2 ? -1 : 1, look: i % 2 ? -0.7 : 0.7,
      expr: won ? (i % 2 ? "laugh" : "shock") : cu ? "nervous" : i % 2 ? "grin" : "smile", hands: won && i % 2 ? [null, [0.2, -0.8 + 0.08 * Math.sin(t * 10)]] : undefined }));
    const g = seg(f, SWALLOW, SWALLOW + 6), inn = f >= SWALLOW + 5, gulp = inn && !won ? 1 - 0.75 * smooth(seg(f, SWALLOW + 7, SWALLOW + 14)) : 0;
    actor(c, HARV, 3, 0, 0, -0.6, won ? { mode: "stand", expr: "grin", hands: [[0.1, 0.5], [0.3, -0.42 + 0.04 * Math.sin(t * 8)]], hold: [null, "cash"], headTilt: -4 }
      : { mode: "stand", lookY: inn ? 0 : f > 795 ? 0.85 : 0, expr: inn ? "pained" : f > 795 ? "shock" : "smile", cheeks: q(gulp, 12) || undefined, hands: [[0.1, 0.5], f > 795 ? [0.02 - q(0.42 * smooth(seg(f, 836, SWALLOW)), 40), -1.95 + 0.22 + 1.2 * smooth(seg(f, SWALLOW + 3, SWALLOW + 13))] : [0.25, -0.35]], hold: [null, null] });
    if (!inn) {
      const hold = f > 795, wag = Math.sin(f * 0.9), y = hold ? 1.93 - (gone ? g * g * 0.62 : 0) : 1.33, x = hold ? 0.235 - 0.2 * smooth(seg(f, 836, SWALLOW)) : 0.4;
      card(c, `fish${Math.floor(f / 2) % 4}`, 620, 620, hd(2, (p) => fxFish(p, [0, 1, 0, -1][Math.floor(f / 2) % 4])), x, y, -0.5, 0.42 * (1 - 0.45 * g), 0.42 * (1 - 0.45 * g), { rot: 0.12 * wag });
    }
    bowl(c, -0.5, 0.1, f < 800 ? t * 0.4 % 1 : null, 0.4);
  } else if (id === 10) {
    const ate = f >= ATE3, k = smooth(seg(f, 926, 940)), g = 1 - 0.7 * smooth(seg(f, 948, 957));
    actor(c, FRANK, 1, 0, 0, -0.6, { mode: "stand", lookY: ate ? 0 : 0.8 * k, expr: ate ? "smile_closed" : k > 0.5 ? "shock" : "stern", cheeks: ate ? q(g, 10) : undefined,
      hands: [[0.1, 0.45], ate ? [0.1, -0.1] : [0.3 - 0.62 * k, -0.4 - 1.62 * k]], hold: [null, ate ? null : "fish3"] });
    [STU[2], STU[5], STU[8]].forEach((o, i) => actor(c, o, 20 + i, [-1.3, 1.25, 2.1][i], 0, -1.6, { mode: "stand", expr: ate ? "shock" : "grin", facing: i ? -1 : 1, look: i ? -0.7 : 0.7 }));
    for (let i = 0; i < 3; i++) bowl(c, -0.55 + i * 0.5, 0.08 + (i % 2) * 0.1, null, 0.36);
  } else {
    const burp = Math.sin(t * 6);
    actor(c, IRV, 6, 0, 0, -0.75, { mode: "stand", expr: "dazed", cheeks: q(0.85 + 0.15 * burp, 10), headTilt: 4 * Math.sin(t * 2.2), tilt: 2 * Math.sin(t * 2.2), hands: [[-0.12, 0.72], [-0.12, 0.72]], blink: 0 });
    card(c, `stars${q((t * 0.7) % 1, 20)}`, 420, 210, (p) => fxStars(p, q((t * 0.7) % 1, 20)), 0, 1.98, -0.7, 0.85, 0.42);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) bowl(c, (i - 2.5) * 0.36, -0.32 + r * 0.24, null, 0.31);
    [STU[2], STU[5], PAL[0], PAL[2], STU[9]].forEach((o, i) => actor(c, o, 20 + i, [-1.25, 1.3, -2.1, 2.2, -0.7][i], 0, -1.9 - (i % 2) * 0.3, { mode: "stand", expr: i % 2 ? "shock" : "nervous", facing: i % 2 ? -1 : 1, look: i % 2 ? -0.6 : 0.6 }));
  }
};

const room = (id: number, c: Ctx) => {
  const { f, t } = c;
  if (id === 14) {
    const e: Expr = f >= 1262 ? "stern" : "neutral", tap = Math.floor(f / 7) % 2, lid = lidAt(f, 3) || (f >= 1262 ? 0 : 0.5);
    const tq = q(t % 3.14, 12);
    card(c, `brain|${e}|${lid}|${tap}|${tq}`, 1600, 2000, hd(2, (p) => fxBrain(p, tq, e, lid, tap)), 0, 1.0 - 0.1, 0.12, 1.36, 1.7, { yawOnly: true });
    blob(c.out, 0, 0, 0.1, 1.6, 1);
    return;
  }
  const three = id === 16;
  // three volunteers in shot 16; 1 and 2 press the button (two thirds of the men), 3 resists
  (three ? [-1.22, 0, 1.22] : [0]).forEach((x, i) => {
    const who = three ? i : 0, press = three && i < 2 && f >= PRESS - 5, z = three && i < 2 && f >= PRESS;
    const test = !three && f >= 1446, zapT = !three && f >= 1461;
    const o = VOL[three ? who : 0], jit = z || zapT ? 0.02 * (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
    const expr: Expr = z || zapT ? "shock" : three ? (i === 2 ? "nervous" : f > 1498 ? "smile" : "neutral") : f < 1364 ? "smile" : f < 1408 ? "neutral" : "nervous";
    const tapN = 0.04 * Math.abs(Math.sin(t * 7));
    actor(c, o, 4 + who * 3, x + jit, 0.12, -0.62, { mode: "chair", expr, look: three && f > 1484 && f < 1505 ? (Math.floor(f / 9) % 2 ? 0.8 : -0.8) : 0,
      lookY: 0, hands: z || zapT ? [[0.5, -0.5], [0.5, -0.5]] : press || test ? [[0.05, 0.6], [-0.3, 0.42]] : [[0.05, 0.5], [-0.05, 0.42 - tapN]] }, { shadow: 0.7 });
    if ((z || zapT) && f < (three ? PRESS + 20 : 1474)) card(c, `zap${Math.floor(f / 5) % 2}`, 700, 1000, (p) => fxZap(p, Math.floor(f / 5) % 2), x, 1.18, -0.68, 1.5, 1.9);
  });
  if (id === 15) { // scientists walk out, then watch through the window
    const out = f >= 1340, win = f >= 1364;
    if (!win) SCI.forEach((o, i) => {
      const x = 0.95 + i * 0.6 + (out ? (f - 1340) * 0.075 : 0);
      if (out) actor(c, { ...o, dress: undefined }, 8 + i, x, 0, 0.1 - i * 0.5, { mode: "march", phase: (f / 20 + i * 0.4) % 1, expr: "neutral" }, { side: true });
      else actor(c, o, 8 + i, x, 0, 0.1 - i * 0.5, { mode: "stand", facing: -1, look: -0.6, expr: i ? "neutral" : "smile", hands: [i ? [0.35, 0.15] : [-0.1, 0.2], null], hold: [i ? null : "clip", null] });
    });
  }
  if (f >= 1364) SCI.forEach((o, i) => actor(c, o, 8 + i, (i ? 0.62 : -0.62) + 0, 0.55, -3.35, { mode: "stand", look: 0, expr: f >= 1446 ? "smile" : "neutral", hands: [[-0.1, 0.12], null], hold: ["clip", null] }, { shadow: 0 }));
};

/** light state for one frame; other stories call this before placing actors */
export const setLight = (cam: CamInfo) => { SUN.copy(cam.sun); LNAME = cam.light; };
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  SUN.copy(cam.sun); LNAME = cam.light;
  const c: Ctx = { f, t: f / FPS, cam, out: { places: [], fx: [] } };
  if (id === 1 || id === 2 || id === 17) pier(id, c);
  else if (id === 3 || id === 12 || id === 13) street(id, c);
  else if (id <= 8) texas(id, c);
  else if (id <= 11) campus(id, c);
  else room(id, c);
  return c.out;
};
export type { V3 };
