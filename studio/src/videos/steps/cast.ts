// Acting for "Ten Thousand Steps": the 5,000 man (yellow), the 10,000 neighbor (red), a doctor, a 1965 salesman, two researchers.
import { Ctx, CamInfo, Stage, actor, card, lidAt, setLight } from "../bored/cast";
import { Outfit, FrontOpts, Expr, SKINS, fxPuff } from "../bored/toon";
import { FPS, SIT, RISE, SINK, GADGET, PILE, C47, C48, UP, FLAP, BURST, HX, HY, walk1, walk2, aheadZ, seg, smooth } from "./story";
import { podY } from "./sets";

const FIVE: Outfit = { jacket: "#e2b23c", pants: "#3f4a63", boots: "#4f7fc2", hat: "hair", hair: "#2b2222", skin: SKINS[1], buttons: "#fff2cf" };
const TEN: Outfit = { jacket: "#d8402f", pants: "#33384a", boots: "#f4f1ea", hat: "hair", hair: "#c98a3c", skin: SKINS[3], buttons: "#ffe2d4" };
const SOCKS: Outfit = { ...TEN, boots: "#9fc3d8" };
const DOC: Outfit = { jacket: "#f8f8f4", pants: "#4a6f86", boots: "#2a2024", hat: "hair", hair: "#8f8f96", glasses: true, skin: SKINS[0], dress: "#f8f8f4", buttons: "#9aa0a8" };
const SELL: Outfit = { jacket: "#4a5a86", pants: "#33384a", boots: "#2a2024", hat: "hair", hair: "#2b2222", skin: SKINS[1], sash: undefined, buttons: "#e8c45a" };
const SCI: Outfit[] = [{ ...DOC, hair: "#5a3b2a", skin: SKINS[3], glasses: false }, { ...DOC, hair: "#b5553a" }];
const BASE: Outfit = { jacket: "#8a7fc2", pants: "#4a4a5c", boots: "#3a2c2c", hat: "hair", hair: "#8a4a26", skin: SKINS[2], buttons: "#e8e4f4" };
const SEVEN: Outfit = { jacket: "#4f9a6a", pants: "#4a4a5c", boots: "#f4f1ea", hat: "hair", hair: "#3a2c2c", skin: SKINS[0], buttons: "#e4f4e8" };

const STEP = 1.6; // metres per walk cycle: feet stay planted
const stroll = (c: Ctx, o: Outfit, seed: number, x: number, y: number, z: number, expr: Expr = "smile", left = false, scale = 1) => actor(c, o, seed, x, y, z, { mode: "march", phase: (((left ? -x : x) / (STEP * scale)) % 1 + 1) % 1, expr }, { side: true, mirror: left, scale });
const puff = (c: Ctx, f0: number, x: number, y: number, z: number, s = 0.9) => { const u = (c.f - f0) / 14; if (u >= 0 && u < 1) card(c, `puff${Math.floor(u * 14)}`, 500, 500, (p) => fxPuff(p, Math.floor(u * 14) / 14), x, y, z, s, s, { soft: true }); };

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  setLight(cam);
  const c: Ctx = { f, t: f / FPS, cam, out: { places: [], fx: [] } }, t = c.t, sway = Math.sin(t * 1.8);
  const stand = (o: Outfit, seed: number, x: number, y: number, z: number, p: FrontOpts = {}, shadow = 1) => actor(c, o, seed, x, y, z, { mode: "stand", expr: "smile", headTilt: 2 * Math.sin(t * 1.8 + seed), ...p }, { shadow });
  const sit = (o: Outfit, seed: number, p: FrontOpts = {}) => actor(c, o, seed, 0, 0.06, -0.62, { mode: "chair", expr: "smile", headTilt: 2 * sway, hands: [[0.12, 0.5], [0.12, 0.5]], ...p }, { shadow: 0.6 });
  if (id === 1) stroll(c, FIVE, 2, walk1(f), 0, 0);
  else if (id === 2) stroll(c, TEN, 3, walk2(f), 0, 0, "grin");
  else if (id === 3) {
    if (f < SIT) stroll(c, FIVE, 2, -0.05 - (SIT - f) * 0.05, 0, -0.45);
    else sit(FIVE, 2, { expr: f < 178 ? "relief" : f < 200 ? "smile" : "neutral", look: f < 180 ? 0 : -0.9 + 1.8 * seg(f, 186, 214) });
    if (f >= 176) stroll(c, TEN, 3, -2.6 + (f - 176) * 0.1, 0, 0.5, "grin");
  } else if (id === 4) {
    const z = aheadZ(f); actor(c, TEN, 3, -0.3, 0, z, { mode: "stroll", phase: ((z / STEP) % 1 + 1) % 1, expr: f < 286 ? "smile" : "grin", headTilt: 2 * sway });
    actor(c, FIVE, 2, 0.95, 0, -26.8 + (f - 222) * 0.05, { mode: "stroll", phase: ((f - 222) * 0.05 / STEP) % 1, expr: "nervous" });
  } else if (id === 5) stroll(c, TEN, 3, 1.45 - 2.9 * seg(f, 326, 392), 0.05, 0.62, "grin", true, 1.0);
  else if (id === 6 || id === 15) {
    const drop = id === 6 && f >= SINK, y0 = podY(0, id, f), y1 = podY(1, id, f), flex = id === 6 && f >= RISE + 8 && f < SINK;
    stand(FIVE, 2, -0.82, y0, 0, { expr: id === 15 ? "smile" : f < RISE + 8 ? "smile" : drop ? (f < SINK + 12 ? "shock" : "smile_closed") : "nervous", look: id === 15 ? 0.7 : flex || drop ? 0.9 : 0, lookY: flex ? 0.7 : 0 }, 0.7);
    stand(TEN, 3, 0.82, y1, 0, { expr: id === 15 ? "grin" : flex ? "grin" : drop ? (f < SINK + 14 ? "shock" : "neutral") : "smile", look: drop && f >= SINK + 14 ? -0.8 : 0, hands: flex ? [[0.42, -0.42 + 0.05 * Math.sin(t * 9)], [0.42, -0.42 - 0.05 * Math.sin(t * 9)]] : drop && f < SINK + 14 ? [[0.55, -0.5], [0.55, -0.5]] : undefined }, 0.7);
    if (drop) { puff(c, SINK + 9, 0.3, 0.3, 0.8); puff(c, SINK + 9, 1.4, 0.3, 0.8); }
  } else if (id === 7) {
    const no = f >= 547, sh = smooth(seg(f, 547, 555)); stand(DOC, 4, 0, 0, -0.7, { expr: no ? "stern" : "smile", look: no ? Math.round(9 * Math.sin((f - 547) * 0.5)) / 10 : 0, headTilt: no ? 0 : 2 * sway, hands: [[0.12 + 0.35 * sh, 0.7 - 0.72 * sh], [0.12 + 0.35 * sh, 0.7 - 0.72 * sh]] });
  } else if (id === 8 || id === 9) {
    const on = f >= GADGET; stand(SELL, 5, -0.42, 0.1, -0.66, { expr: on ? "grin" : "smile", look: on ? 0.8 : 0, hands: [[0.12, 0.5], on ? [0.2, 0.04 + 0.03 * Math.sin(t * 8)] : [0.12, 0.5]], tilt: 2 * sway });
  } else if (id === 10) {
    const deep = f >= PILE + 20; stand(SCI[0], 4, -0.62, 0.12, -0.75, { expr: deep ? "nervous" : "smile", look: 0.4, lookY: deep ? 0.3 : 0 }); stand(SCI[1], 6, 0.62, 0.12, -0.75, { expr: deep ? "shock" : "smile", look: -0.4, hands: deep ? [[0.35, -0.3], [0.35, -0.3]] : undefined });
  } else if (id === 11) {
    if (f < 926) stand(BASE, 1, HX(2) - 0.4, 0.02, 0, { expr: f < 896 ? "smile" : "neutral", look: 0.8, lookY: 0.4 });
    else { const s = 2 + 5 * smooth(seg(f, 926, C47)); if (s < 6.995) stroll(c, SEVEN, 5, HX(s), HY(s) + 0.03, 0, "smile"); else stand(SEVEN, 5, HX(7), HY(7) + 0.03, 0, { expr: "grin", hands: f < 1040 ? [[0.4, -0.55 + 0.05 * Math.sin(t * 10)], [0.4, -0.55 - 0.05 * Math.sin(t * 10)]] : undefined }); }
  } else if (id === 12) {
    stand(SEVEN, 5, HX(7), HY(7) + 0.03, 0, { look: 0.9, expr: "smile" });
    const x = Math.min(HX(10), HX(9.2) + 0.05 * Math.max(0, f - (C48 - 12))), s = x / 0.8 + 6;
    if (f >= C48 - 12 && x < HX(10) - 0.001) stroll(c, TEN, 3, x, HY(s) + 0.03, 0); else stand(TEN, 3, x, HY(s) + 0.03, 0, f < C48 - 12 ? { expr: "grin" } : { expr: f < 1128 ? "smile" : "neutral", look: f < 1128 ? 0 : -0.8 });
  } else if (id === 13) {
    const s = 2.1 + 2.9 * smooth(seg(f, 1147, 1200)), r = 7.2 + 3.4 * seg(f, 1200, 1246);
    if (f < 1200) stroll(c, FIVE, 2, HX(s), HY(s) + 0.03, 0.1, "pained"); else stand(FIVE, 2, HX(5), HY(5) + 0.03, 0.1, { look: 0.8, expr: "relief" });
    if (f >= 1200) stroll(c, TEN, 3, HX(r), HY(r) + 0.03, 0, "smile"); else stand(TEN, 3, HX(7.2), HY(7.2) + 0.03, 0, { look: -0.7 });
  } else if (id === 14) {
    if (f < UP) sit(FIVE, 2, { expr: f < 1290 ? "smile" : "relief", look: f < 1266 ? 0.5 : 0 }); else stroll(c, FIVE, 2, -0.05 + (f - UP) * 0.034, 0, -0.35, "smile");
  } else if (id === 16) {
    const b = f >= BURST; stand(SOCKS, 3, -14.62, 0, -0.45, { expr: b ? "shock" : f >= FLAP + 4 ? "nervous" : "smile", lookY: -0.5, hands: b ? [[0.4, -0.35], [0.4, -0.35]] : undefined });
    stand(FIVE, 2, -13.4, 0, -0.45, { expr: b ? "smile_closed" : "smile", look: f >= FLAP ? -0.9 : 0, blink: lidAt(f, 2) });
    puff(c, BURST, -14.6, 0.4, 1.1, 1.3); puff(c, BURST + 5, -14.3, 0.35, 1.25, 1.1);
  }
  return c.out;
};
