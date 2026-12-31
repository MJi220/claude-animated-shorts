// Acting for "Same Order": one man, "then" and "now", plus the twenty people in the park (3 of 20 = 15 %, 8 of 20 = 40 %).
import { Ctx, CamInfo, Stage, actor, card, lidAt, setLight } from "../bored/cast";
import { Outfit, Expr, FrontOpts, SKINS, fxStars } from "../bored/toon";
import { FPS, B700, L1450, DOUBLE, EXTRA, TWICE, C15, C40, SWELL, easeOut, seg, smooth } from "./story";

const THEN: Outfit = { jacket: "#d9772e", pants: "#6b4a2c", boots: "#3a2c2c", hat: "hair", hair: "#6b3f22", skin: SKINS[1], moustache: "#6b3f22", glasses: true, buttons: "#f6e2b0" };
const NOW: Outfit = { jacket: "#3f7f9a", pants: "#3b3f52", boots: "#e8e4dc", hat: "hair", hair: "#6b3f22", skin: SKINS[1], buttons: "#dfe8ee" };
const RIDER: Outfit = { jacket: "#e0402f", pants: "#33384a", boots: "#e8e4dc", hat: "cap", cap: "#e0402f", skin: SKINS[3] };
const HAIR = ["#5a3b2a", "#2b2222", "#c98a3c", "#8a4a26", "#3a2c2c", "#8f8f96"];
const person = (i: number, old: boolean, counted: boolean): Outfit => ({ jacket: counted ? "#f08a2c" : old ? "#b9a888" : "#9fb0c0", pants: old ? "#6b5640" : "#3f4a63", boots: "#3a2c2c", hat: "hair", hair: HAIR[(i * 5 + 1) % 6], skin: SKINS[(i * 3 + (i >> 2)) % 4],
  build: counted ? "stout" : "adult", dress: i % 2 ? (counted ? "#f08a2c" : old ? "#c9b896" : "#b3c1cd") : undefined, moustache: old && i % 4 === 0 ? HAIR[(i * 5 + 1) % 6] : undefined, glasses: i % 7 === 3, buttons: "#f6efdc" });
const CROWD = [true, false].map((old) => [false, true].map((c) => Array.from({ length: 20 }, (_, i) => person(i, old, c))));
const PICK = [9, 14, 7, 16, 4, 2, 11, 19]; // who steps forward; the first three are the 1980 share
const crowd = (c: Ctx, old: boolean) => {
  const n = old ? 3 : 8;
  for (let i = 0; i < 20; i++) {
    const row = Math.floor(i / 4), k = PICK.indexOf(i), counted = k >= 0 && k < n, f0 = old ? C15 + k * 6 : k < 3 ? -99 : C40 + (k - 3) * 3, on = counted && c.f >= f0, u = on ? seg(c.f, f0, f0 + 10) : 0;
    actor(c, CROWD[old ? 0 : 1][on ? 1 : 0][i], i, ((i % 4) - 1.5) * 1.02, 0.32 * Math.sin(Math.PI * u), -5.0 + row * 1.75, { mode: "stand", expr: on ? "smile" : (["neutral", "smile", "smile", "neutral"] as Expr[])[i % 4], look: 0, headTilt: 1.5 * Math.sin(c.t * 1.4 + i) });
  }
};
const at = (c: Ctx, o: Outfit, p: FrontOpts & { x?: number; z?: number }, sh = 0.7) => { const { x = 0, z = -0.62, ...fo } = p; actor(c, o, 4, x, 0.2, z, { mode: "chair", ...fo }, { shadow: sh }); };
const REST: FrontOpts["hands"] = [[0.12, 0.5], [0.12, 0.5]];

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  setLight(cam);
  const c: Ctx = { f, t: f / FPS, cam, out: { places: [], fx: [] } }, t = c.t, chew = 0.35 + 0.25 * Math.abs(Math.sin(t * 9)), sway = Math.sin(t * 1.6);
  const step = (v: number) => Math.round(v * 10) / 10;
  if (id === 1) at(c, THEN, { expr: f < 46 ? "smile" : "smile_closed", hands: REST, headTilt: 2 * sway, look: f < 62 ? -0.6 : f < 80 ? 0 : 0.6 });
  else if (id === 2) at(c, NOW, { expr: f < 110 ? "smile" : "shock", hands: f < 110 ? REST : [[0.35, -0.3], [0.35, -0.3]], tilt: 2 * sway });
  else if (id === 3) {
    const sip = f >= 284, up = smooth(seg(f, 288, 300)) - smooth(seg(f, 326, 338));
    at(c, THEN, { expr: sip ? "smile_closed" : f < 210 ? "smile" : "lick", hands: sip ? [[0.12, 0.5], [0.05 - 0.3 * up, 0.3 - 0.12 * up]] : REST, hold: [null, sip ? "mug" : null], headTilt: 2 * sway });
  } else if (id === 4) at(c, NOW, f < 452 ? { expr: f < 378 ? "smile" : "shock", hands: REST } : { expr: f < B700 + 8 ? "shock" : "pained", cheeks: f >= B700 + 8 ? step(chew + 0.3) : undefined, hands: f >= B700 + 8 ? REST : [[0.35, -0.2], [0.35, -0.2]], headTilt: 2 * sway });
  else if (id === 5) at(c, THEN, f < 590 ? { expr: f < 516 ? "smile" : "lick", hands: REST, headTilt: 2 * sway } : { expr: "smile_closed", cheeks: step(chew), hands: [[0.12, 0.45], [0.12, 0.45]], headTilt: 3 * sway });
  else if (id === 6) at(c, NOW, { expr: f < L1450 ? "smile" : "shock", hands: f < L1450 ? REST : [[0.4, -0.35], [0.4, -0.35]], tilt: f >= L1450 ? 3 * Math.sin(f * 0.8) * Math.exp(-(f - L1450) / 10) : 0 });
  else if (id === 7) at(c, THEN, { expr: f < 736 ? "smile" : "lick", hands: REST, headTilt: 2 * sway });
  else if (id === 8) at(c, NOW, { expr: f < DOUBLE ? "smile" : "shock", hands: f < DOUBLE + 13 ? REST : [[-0.3, -0.02], [-0.3, -0.02]], headTilt: 2 * sway });
  else if (id === 9) { at(c, NOW, { expr: f < 902 ? "dazed" : "nervous", cheeks: f < 902 ? 0.8 : undefined, look: f >= 902 ? step(0.9 * Math.sin((f - 902) * 0.42)) : 0, headTilt: f >= 902 ? step(4 * Math.sin((f - 902) * 0.42)) : 3 * sway, hands: f >= 902 ? [[0.42, -0.25], [0.42, -0.25]] : [[-0.1, 0.5], [-0.1, 0.5]] });
    if (f < 902) { const u = Math.round(((t * 0.7) % 1) * 20) / 20; card(c, `stars${u}`, 420, 210, (p) => fxStars(p, u), 0, 1.86, -0.55, 0.85, 0.42); } }
  else if (id === 10) {
    const hit = f >= EXTRA + 9;
    actor(c, THEN, 4, -0.42, 0, -0.9, { mode: "stand", expr: hit ? "shock" : "smile", look: hit ? 0.8 : 0, lookY: 0, headTilt: 2 * sway }); actor(c, NOW, 5, 0.42, 0, -0.9, { mode: "stand", expr: hit ? "nervous" : "smile", look: hit ? 0 : -0.4, lookY: f >= EXTRA - 4 && !hit ? 0.9 : 0, headTilt: -2 * sway });
  } else if (id === 11) {
    at(c, NOW, { expr: f < TWICE ? "smile" : "grin", look: f < TWICE - 6 ? 0 : 0.8, hands: REST });
    const x = 2.3 - 1.52 * easeOut(seg(f, 1084, TWICE)); if (f < TWICE) actor(c, RIDER, 6, x, 0, -1.0, { mode: "march", phase: (f / 18) % 1, expr: "smile" }, { side: true, mirror: true }); else actor(c, RIDER, 6, 0.78, 0, -1.0, { mode: "stand", facing: -1, look: -0.5, expr: "grin", hands: [[0.35, 0.1 + 0.03 * Math.sin(t * 8)], null] });
  } else if (id === 12) crowd(c, true); else if (id === 13) crowd(c, false);
  else if (id === 14) at(c, NOW, f < 1401 ? { expr: "neutral", lookY: 0.25, look: step(0.8 * Math.sin((f - 1349) * 0.11)), hands: [[0.12, 0.5], [-0.3, 0.02 + 0.03 * Math.sin(t * 7)]], headTilt: 5 } : { x: -0.12, expr: f < 1427 ? "neutral" : "nervous", look: f < 1410 ? 0 : 0.95, facing: f < 1410 ? 0 : 1, hands: REST });
  else if (id === 15) at(c, THEN, { expr: f < SWELL ? "smile_closed" : "shock", hands: f < SWELL ? REST : [[0.4, -0.4], [0.4, -0.4]], headTilt: 2 * sway, blink: f >= SWELL ? lidAt(f, 4) : undefined });
  return c.out;
};
